import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataRoot = path.resolve(process.env.CAF_OUTPUT || path.join(root, "data", "extracted-county-acts"));
const dpi = Math.min(300, Math.max(100, Number(process.env.CAF_OCR_DPI || 180)));
const pageLimit = Math.max(1, Number(process.env.CAF_OCR_PAGE_LIMIT || 160));

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || `${command} exited ${result.status}`);
  return result.stdout;
}

async function findMetadataFiles(dir) {
  const results = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...await findMetadataFiles(target));
    else if (entry.isFile() && entry.name.endsWith(".json") && !entry.name.endsWith(".tmp")) results.push(target);
  }
  return results;
}

async function main() {
  const metadataFiles = await findMetadataFiles(dataRoot);
  let processed = 0;
  let recovered = 0;
  let stillScanned = 0;

  for (const metadataPath of metadataFiles) {
    const metadata = JSON.parse(await fs.readFile(metadataPath, "utf8"));
    if (metadata.extraction_status !== "needs_ocr") continue;

    const dir = path.dirname(metadataPath);
    const pdfPath = path.join(dir, metadata.pdf_file);
    const textPath = path.join(dir, metadata.text_file);
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "janjaruka-ocr-"));
    try {
      const info = run("pdfinfo", [pdfPath]);
      const pageMatch = info.match(/^Pages:\s+(\d+)/m);
      const pageCount = Number(pageMatch?.[1] || 0);
      if (!pageCount) throw new Error("Unable to read PDF page count");
      if (pageCount > pageLimit) throw new Error(`PDF has ${pageCount} pages; OCR limit is ${pageLimit}`);

      const prefix = path.join(tempDir, "page");
      run("pdftoppm", ["-r", String(dpi), "-jpeg", "-jpegopt", "quality=82", pdfPath, prefix]);
      const images = (await fs.readdir(tempDir)).filter((name) => name.endsWith(".jpg")).sort();
      const textParts = [];
      for (const image of images) {
        textParts.push(run("tesseract", [path.join(tempDir, image), "stdout", "-l", "eng", "--psm", "3"]));
      }
      const text = textParts.join("\n").replace(/\f/g, "\n").split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
      await fs.writeFile(textPath, text, "utf8");
      metadata.text_characters = text.length;
      metadata.extraction_status = text.length >= 500 ? "needs_review" : "needs_ocr";
      metadata.ocr = { engine: "tesseract", dpi, page_count: pageCount, processed_at: new Date().toISOString() };
      const tempMetadataPath = `${metadataPath}.tmp`;
      await fs.writeFile(tempMetadataPath, `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
      await fs.rename(tempMetadataPath, metadataPath);
      processed += 1;
      if (text.length >= 500) recovered += 1;
      else stillScanned += 1;
      console.log(`${metadata.county_id} ${metadata.title}: OCR ${text.length} chars (${pageCount} pages)`);
    } catch (error) {
      console.error(`OCR failed ${metadata.county_id} ${metadata.title}: ${error.message}`);
      stillScanned += 1;
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  }
  console.log(JSON.stringify({ processed, recovered, stillScanned }));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});