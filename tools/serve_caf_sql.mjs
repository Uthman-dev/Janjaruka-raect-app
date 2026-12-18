import fs from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "extracted-county-acts");
const port = Number(process.env.CAF_SQL_PORT || 8000);

const server = http.createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Cache-Control", "no-store");

  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }
  if (request.method !== "GET") {
    response.writeHead(405).end("Method not allowed");
    return;
  }

  const match = new URL(request.url, `http://127.0.0.1:${port}`).pathname.match(/^\/sql\/(supabase-drafts-\d{3}\.sql)$/);
  if (!match) {
    response.writeHead(404).end("Not found");
    return;
  }

  try {
    const contents = await fs.readFile(path.join(root, match[1]));
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Content-Length": contents.length });
    response.end(contents);
  } catch {
    response.writeHead(404).end("SQL batch not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving generated SQL batches on http://127.0.0.1:${port}/sql/supabase-drafts-NNN.sql`);
});
