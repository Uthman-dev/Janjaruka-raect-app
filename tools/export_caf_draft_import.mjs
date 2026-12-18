import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataRoot = path.resolve(process.env.CAF_OUTPUT || path.join(root, "data", "extracted-county-acts"));
const selectedCounties = new Set((process.env.CAF_COUNTIES || process.env.CAF_COUNTY || "")
  .split(",")
  .map((countyId) => countyId.trim())
  .filter(Boolean));
const batchNumber = Number(process.env.CAF_BATCH || 1);
const batchSize = Math.max(1, Number(process.env.CAF_BATCH_SIZE || 50));
const generateAll = process.env.CAF_GENERATE_ALL === "1";
const skipFirst = Math.max(0, Number(process.env.CAF_SKIP_FIRST || 0));
const maxSqlBytes = Math.max(100000, Number(process.env.CAF_MAX_SQL_BYTES || 650000));
const onlyOcr = process.env.CAF_ONLY_OCR === "1";
const outputPath = path.resolve(process.env.CAF_SQL_OUTPUT || path.join(dataRoot, `supabase-drafts-${String(batchNumber).padStart(3, "0")}.sql`));

function quote(value) {
  return `'${String(value ?? "").replaceAll("'", "''")}'`;
}

async function findMetadataFiles(dir) {
  const found = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "collection-summary.json") continue;
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await findMetadataFiles(target));
    else if (entry.isFile() && entry.name.endsWith(".json") && !entry.name.endsWith(".tmp")) found.push(target);
  }
  return found;
}

async function loadRecords() {
  const files = await findMetadataFiles(dataRoot);
  const records = [];
  for (const metadataPath of files) {
    const metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
    if (selectedCounties.size && !selectedCounties.has(metadata.county_id)) continue;
    if (onlyOcr && !metadata.ocr) continue;
    const text = await fs.readFile(path.join(path.dirname(metadataPath), metadata.text_file), "utf8");
    if (text.trim().length < 500) continue;
    records.push({ metadata, text });
  }
  records.sort((a, b) => a.metadata.county_id.localeCompare(b.metadata.county_id)
    || a.metadata.title.localeCompare(b.metadata.title));
  return records;
}

function makeSql(records, number) {
  const values = records.map(({ metadata, text }) => `  (${[
    quote(metadata.county_id),
    quote(metadata.title),
    quote(metadata.source_url),
    quote(text),
    quote(metadata.sha256),
  ].join(", ")})`).join(",\n");

  return `-- Draft import batch ${number}; ${records.length} extracted official Acts.
-- Does not publish any document. Text is stored as a single review-only provision.
WITH source_rows (county_id, title, source_url, original_text, content_sha256) AS (
VALUES
${values}
), inserted_documents AS (
  INSERT INTO public.bylaw_documents (county_id, title, source_url, status)
  SELECT county_id, title, source_url, 'needs_review'
  FROM source_rows
  WHERE NOT EXISTS (
    SELECT 1 FROM public.bylaw_documents existing
    WHERE existing.county_id = source_rows.county_id
      AND existing.title = source_rows.title
      AND existing.source_url = source_rows.source_url
  )
  RETURNING id, county_id, title, source_url
), target_documents AS (
  SELECT id, county_id, title, source_url FROM inserted_documents
  UNION ALL
  SELECT existing.id, existing.county_id, existing.title, existing.source_url
  FROM public.bylaw_documents existing
  JOIN source_rows ON source_rows.county_id = existing.county_id
    AND source_rows.title = existing.title
    AND source_rows.source_url = existing.source_url
  WHERE NOT EXISTS (
    SELECT 1 FROM inserted_documents created WHERE created.id = existing.id
  )
), inserted_provisions AS (
  INSERT INTO public.provisions (document_id, title, original_text, summary, category, sort_order)
  SELECT target_documents.id, target_documents.title, source_rows.original_text, NULL, 'Source Act', 0
  FROM target_documents
  JOIN source_rows USING (county_id, title, source_url)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.provisions existing
    WHERE existing.document_id = target_documents.id AND existing.category = 'Source Act'
  )
  RETURNING id
)
SELECT count(*) AS inserted_or_existing_documents,
       (SELECT count(*) FROM inserted_provisions) AS inserted_provisions,
       'needs_review' AS status
FROM target_documents;
`;
}

async function main() {
  const allRecords = await loadRecords();
  if (!allRecords.length) throw new Error("No extracted text records are ready for import");
  const pendingRecords = allRecords.slice(skipFirst);
  if (!pendingRecords.length) throw new Error("No records remain after CAF_SKIP_FIRST");

  if (generateAll) {
    const groups = [];
    let group = [];
    for (const record of pendingRecords) {
      const candidate = [...group, record];
      const candidateSql = makeSql(candidate, groups.length + 1);
      if (group.length && (candidate.length > batchSize || Buffer.byteLength(candidateSql) > maxSqlBytes)) {
        groups.push(group);
        group = [record];
      } else {
        group = candidate;
      }
    }
    if (group.length) groups.push(group);

    const batchCount = groups.length;
    const summaries = [];
    for (let index = 0; index < batchCount; index += 1) {
      const number = index + 1;
      const records = groups[index];
      const sql = makeSql(records, number);
      const target = path.join(dataRoot, `supabase-drafts-${String(number).padStart(3, "0")}.sql`);
      if (Buffer.byteLength(sql) > maxSqlBytes && records.length === 1) {
        throw new Error(`Single document exceeds SQL batch size limit: ${records[0].metadata.title}`);
      }
      await fs.writeFile(target, sql, "utf8");
      summaries.push({ batch: number, records: records.length, bytes: Buffer.byteLength(sql), sqlFile: target });
    }
    console.log(JSON.stringify({ extractedRecords: allRecords.length, skipped: skipFirst, pendingRecords: pendingRecords.length, batches: batchCount, batchSize, maxSqlBytes, largestBatchBytes: Math.max(...summaries.map((item) => item.bytes)), firstBatch: summaries[0], lastBatch: summaries.at(-1) }));
    return;
  }

  const offset = (batchNumber - 1) * batchSize;
  const records = allRecords.slice(offset, offset + batchSize);
  if (!records.length) throw new Error(`No records found for batch ${batchNumber}; extracted records available: ${allRecords.length}`);
  const sql = makeSql(records, batchNumber);
  await fs.writeFile(outputPath, sql, "utf8");
  console.log(JSON.stringify({ batch: batchNumber, batchSize, extractedRecords: allRecords.length, included: records.length, counties: [...new Set(records.map((record) => record.metadata.county_id))], sqlFile: outputPath, sqlBytes: Buffer.byteLength(sql) }));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});