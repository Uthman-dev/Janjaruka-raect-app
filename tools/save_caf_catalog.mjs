import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = process.env.CAF_INVENTORY || "/tmp/caf-kenya-county-acts.json";
const output = path.join(root, "data", "caf-county-acts-catalog.json");
const catalog = JSON.parse(await fs.readFile(input, "utf8"));

catalog.collection_note = "Discovery catalog only. Acts entries are repository classifications, not independently verified enactment or current-force status. Every extracted item remains needs_review.";
await fs.writeFile(output, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(`Saved ${catalog.included_act_records_after_bill_exclusions} Act records across ${catalog.county_count} county pages to ${output}`);