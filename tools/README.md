# County law collection

`data/county-source-inventory.csv` records the County Assemblies Forum (CAF) repository page for every county, executive links listed in Parliament's county directory, and Kenya Law's county legislation catalog. These are discovery sources, not proof of complete or current law coverage. CAF is a coordinating-body repository rather than a county-owned assembly portal. Bills and Acts are separate categories there; only enacted Acts should be evaluated as law, and gazettement/current status still need verification. Individual assembly-owned portals remain unverified in this inventory.

`data/county-law-sources.csv` is the document collection manifest. Kenya Law links are discovery references only. The collector does not visit catalogue pages or crawl links; it downloads only direct document URLs marked `download_authorized=true`. The Nairobi Trade Licensing Act URL is marked authorized based on the user's permission. Collection is currently blocked in this environment because its TLS trust store rejects the Nairobi server certificate; certificate checks remain enabled.

Kenya Law's current terms prohibit scraping, unauthorized bots, and bulk downloading. They direct bulk/API access requests to the National Council for Law Reporting (NCLR) at `info@kenyalaw.org`. Raw documents published by NCLR are under CC BY-NC 4.0; obtain appropriate written permission/licensing before bulk use or redistribution, especially for a commercial app. Check each county government's own terms and `robots.txt` too. The CAF repository's robots.txt and conventional terms pages returned 404 during this research; that is not permission to bulk download. A public URL alone is not permission to bulk download.

## Use

1. Contact NCLR for an approved API or bulk data agreement. Use the CAF repository and each county's official executive site to discover further documents, then verify the enacted text against the relevant Gazette.
2. Add one row per specific law document to the CSV. Fill in the official direct `document_url`, title, and `download_authorized=true` only after confirming the source's terms and permission.
3. Ensure PDF extraction support is available: install `pypdf` with `python3 -m pip install -r tools/requirements.txt`, or use a system with Poppler's `pdftotext` installed.
4. Preview eligible rows without network requests: `python3 tools/collect_county_laws.py --dry-run`.
5. Collect approved documents: `python3 tools/collect_county_laws.py`.

The collector checks robots.txt, downloads only the exact manifest URLs over HTTPS, waits between requests, and limits each file to 50 MB. It supports text PDFs and direct HTML documents; it does not crawl a site or follow links. PDF extraction uses `pypdf` or Poppler's `pdftotext`. Scanned PDFs with no selectable text are marked `needs_ocr`.

Each source produces a `.txt` extraction and a `.json` provenance record under `data/extracted-laws/`. All outputs stay in draft/review status. Verify every extracted passage against the original document, check amendments and effective dates, and write plain-language summaries with human review before creating Supabase `provisions` or publishing. The collector does not upload data to Supabase or invent section summaries.

This process builds a verified corpus incrementally; it does not imply that every county has complete or current coverage. Keep the original URL, checksum, extraction date, and review status with each record.