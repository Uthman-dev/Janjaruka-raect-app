import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = process.env.CAF_INVENTORY || path.join(root, "data", "caf-county-acts-catalog.json");
const inventoryPath = path.join(root, "data", "county-source-inventory.csv");
const outputRoot = path.resolve(process.env.CAF_OUTPUT || path.join(root, "data", "extracted-county-acts"));
const maxBytes = 50 * 1024 * 1024;
const concurrency = Math.max(1, Number(process.env.CAF_CONCURRENCY || 2));
const requestDelayMs = Math.max(0, Number(process.env.CAF_DELAY_MS || 1500));
const onlyCounty = process.env.CAF_COUNTY || null;
const maxDocuments = Number(process.env.CAF_LIMIT || 0);

function parseCsvRow(line) {
  return line.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)
    .filter((part) => part.endsWith(",") || part.length)
    .map((part) => {
      const value = part.replace(/,$/, "");
      return value.startsWith('"') && value.endsWith('"')
        ? value.slice(1, -1).replaceAll('""', '"')
        : value;
    });
}

function normalizeCountyName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function slug(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function extractText(pdfPath) {
  const result = spawnSync("pdftotext", ["-layout", pdfPath, "-"], {
    encoding: "utf8",
    maxBuffer: 80 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || `pdftotext exited ${result.status}`);
  return result.stdout.replace(/\f/g, "\n").split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

async function loadCountyIds() {
  const raw = await fs.readFile(inventoryPath, "utf8");
  const lines = raw.trim().split(/\r?\n/);
  const counties = new Map();
  for (const line of lines.slice(1)) {
    const [id, name] = parseCsvRow(line);
    counties.set(normalizeCountyName(name), id);
  }
  counties.set("nairobicity", "047");
  return counties;
}

async function loadDocuments() {
  const source = JSON.parse(await fs.readFile(sourcePath, "utf8"));
  const countyIds = await loadCountyIds();
  let documents = [];
  for (const county of source.counties) {
    if (county.status !== "ok") continue;
    const normalizedName = normalizeCountyName(county.county);
    const countyId = countyIds.get(normalizedName) || countyIds.get(normalizeCountyName(county.slug.replaceAll("-", " ")));
    if (!countyId) throw new Error(`No county_id mapping for ${county.county}`);
    if (onlyCounty && countyId !== onlyCounty && county.slug !== onlyCounty) continue;
    for (const act of county.acts) {
      documents.push({ ...act, county_id: countyId, county_name: county.county, county_page_url: county.county_page_url });
    }
  }
  if (maxDocuments > 0) documents = documents.slice(0, maxDocuments);
  return documents;
}

async function collectOne(document) {
  const baseStem = `${document.county_id}-${slug(document.title)}-${document.year || "undated"}`;
  const dir = path.join(outputRoot, document.county_id);
  let stem = baseStem;
  await fs.mkdir(dir, { recursive: true });

  let metadataPath = path.join(dir, `${stem}.json`);
  let existingMetadata = await fs.readFile(metadataPath, "utf8").catch(() => null);
  if (existingMetadata) {
    const parsedMetadata = JSON.parse(existingMetadata);
    if (parsedMetadata.source_url === document.direct_download_url) return parsedMetadata;
    const urlHash = crypto.createHash("sha256").update(document.direct_download_url).digest("hex").slice(0, 10);
    stem = `${baseStem}-${urlHash}`;
    metadataPath = path.join(dir, `${stem}.json`);
    existingMetadata = await fs.readFile(metadataPath, "utf8").catch(() => null);
    if (existingMetadata) return JSON.parse(existingMetadata);
  }

  const pdfPath = path.join(dir, `${stem}.pdf`);
  const textPath = path.join(dir, `${stem}.txt`);
  const metadataTemp = `${metadataPath}.tmp`;

  let body;
  const existingPdf = await fs.readFile(pdfPath).catch(() => null);
  if (existingPdf) {
    body = existingPdf;
  } else {
    let response;
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      try {
        response = await fetch(document.direct_download_url, {
          headers: { "User-Agent": "JanjarukaCountyLegalResearch/1.0" },
          signal: AbortSignal.timeout(120000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("pdf")) throw new Error(`Unexpected content type: ${contentType}`);
        const contentLength = Number(response.headers.get("content-length") || 0);
        if (contentLength > maxBytes) throw new Error(`PDF exceeds ${maxBytes} bytes`);
        const chunks = [];
        let totalBytes = 0;
        const reader = response.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel();
            throw new Error(`PDF exceeds ${maxBytes} bytes`);
          }
          chunks.push(Buffer.from(value));
        }
        body = Buffer.concat(chunks, totalBytes);
        break;
      } catch (error) {
        if (attempt === 4) throw error;
        console.error(`Retry ${attempt}/3 ${document.county_id} ${document.title}: ${error.message}`);
        await delay(attempt * 3000);
      }
    }
    if (!body.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("Response is not a PDF file");
    await fs.writeFile(pdfPath, body);
  }

  const sha256 = crypto.createHash("sha256").update(body).digest("hex");
  let text;
  try {
    text = extractText(pdfPath);
    await fs.writeFile(textPath, text, "utf8");
  } catch (error) {
    text = "";
    await fs.writeFile(textPath, "", "utf8");
  }
  const metadata = {
    county_id: document.county_id,
    county_name: document.county_name,
    title: document.title,
    year: document.year || null,
    source_url: document.direct_download_url,
    repository_page_url: document.repository_document_page_url,
    county_repository_url: document.county_page_url,
    attribution: "County Assemblies Forum Knowledge Repository",
    sha256,
    pdf_file: path.basename(pdfPath),
    text_file: path.basename(textPath),
    pdf_bytes: body.length,
    text_characters: text.length,
    extraction_status: text.length >= 500 ? "needs_review" : "needs_ocr",
    review_status: "draft",
    supabase_status: "needs_review",
  };
  await fs.writeFile(metadataTemp, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
  await fs.rename(metadataTemp, metadataPath);
  return metadata;
}

async function main() {
  const docs = await loadDocuments();
  console.log(`Documents selected: ${docs.length}; concurrency: ${concurrency}; delay: ${requestDelayMs}ms`);
  await fs.mkdir(outputRoot, { recursive: true });
  const summary = { selected: docs.length, extracted: 0, needsOcr: 0, failed: [] };
  let next = 0;
  async function worker() {
    while (true) {
      const index = next++;
      if (index >= docs.length) return;
      const doc = docs[index];
      try {
        const metadata = await collectOne(doc);
        summary.extracted += 1;
        if (metadata.extraction_status === "needs_ocr") summary.needsOcr += 1;
        if ((summary.extracted % 10) === 0 || summary.extracted === docs.length) {
          console.log(`Progress ${summary.extracted}/${docs.length}: ${metadata.county_name} - ${metadata.title} (${metadata.text_characters} chars)`);
        }
      } catch (error) {
        summary.failed.push({ county_id: doc.county_id, title: doc.title, url: doc.direct_download_url, error: error.message });
        console.error(`FAILED ${doc.county_id} ${doc.title}: ${error.message}`);
      }
      if (requestDelayMs) await delay(requestDelayMs);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  const resultPath = path.join(outputRoot, "collection-summary.json");
  await fs.writeFile(resultPath, `${JSON.stringify(summary, null, 2)}\n`, "utf8");
  console.log(JSON.stringify({ ...summary, report: resultPath }));
  if (summary.failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});