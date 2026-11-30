const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const sourcePath = path.join(root, "data", "nairobiBylaws.json");
const outputPath = path.resolve(
  process.argv[2] || path.join(root, "data", "nairobi-draft-import.sql")
);

const source = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
const seed = Object.entries(source).map(([category, bylaw]) => ({
  category,
  title: bylaw.title,
  source: bylaw.source,
  url: bylaw.url,
  rules: bylaw.rules,
}));
const seedJson = JSON.stringify(seed, null, 2).replaceAll("'", "''");

const sql = `-- Generated from data/nairobiBylaws.json.
-- All imported content is review-only; this script never publishes it.
DO $import$
DECLARE
  seed jsonb := '${seedJson}'::jsonb;
  item jsonb;
  selected_document_id uuid;
  rule_record record;
BEGIN
  FOR item IN SELECT jsonb_array_elements(seed)
  LOOP
    selected_document_id := NULL;

    INSERT INTO public.bylaw_documents (county_id, title, source_url, status)
    SELECT '047', item->>'source', item->>'url', 'needs_review'
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.bylaw_documents
      WHERE county_id = '047'
        AND title = item->>'source'
        AND source_url = item->>'url'
    )
    RETURNING id INTO selected_document_id;

    IF selected_document_id IS NULL THEN
      SELECT id INTO selected_document_id
      FROM public.bylaw_documents
      WHERE county_id = '047'
        AND title = item->>'source'
        AND source_url = item->>'url'
      ORDER BY created_at DESC
      LIMIT 1;
    END IF;

    FOR rule_record IN
      SELECT value, ordinality
      FROM jsonb_array_elements_text(item->'rules') WITH ORDINALITY
    LOOP
      INSERT INTO public.provisions (
        document_id,
        section_ref,
        title,
        original_text,
        summary,
        category,
        sort_order
      )
      SELECT
        selected_document_id,
        NULL,
        (item->>'category') || ' - Summary ' || rule_record.ordinality,
        NULL,
        rule_record.value,
        item->>'category',
        rule_record.ordinality - 1
      WHERE NOT EXISTS (
        SELECT 1
        FROM public.provisions
        WHERE document_id = selected_document_id
          AND category = item->>'category'
          AND sort_order = rule_record.ordinality - 1
      );
    END LOOP;
  END LOOP;
END
$import$;

SELECT status, count(*) AS document_count
FROM public.bylaw_documents
WHERE county_id = '047'
GROUP BY status
ORDER BY status;
`;

fs.writeFileSync(outputPath, sql, "utf8");
console.log(`Wrote review-only SQL for ${seed.length} Nairobi topics to ${outputPath}`);