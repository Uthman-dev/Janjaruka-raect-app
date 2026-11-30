#!/usr/bin/env python3
"""Download explicitly authorized county law documents and extract review drafts."""

import argparse
import csv
import hashlib
import importlib.util
import json
import re
import shutil
import sys
import subprocess
import tempfile
import time
import urllib.error
import urllib.robotparser
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
from urllib.parse import urlparse

USER_AGENT = "JanjarukaCountyLawResearch/1.0 (contact: project maintainers)"
MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024
REQUEST_TIMEOUT_SECONDS = 30
REQUEST_DELAY_SECONDS = 2
HIDDEN_TAGS = {"script", "style", "noscript", "svg"}


class VisibleTextParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.hidden_depth = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() in HIDDEN_TAGS:
            self.hidden_depth += 1
        elif tag.lower() in {"p", "br", "div", "li", "h1", "h2", "h3", "tr"}:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag.lower() in HIDDEN_TAGS and self.hidden_depth:
            self.hidden_depth -= 1
        elif tag.lower() in {"p", "div", "li", "h1", "h2", "h3", "tr"}:
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.hidden_depth:
            text = data.strip()
            if text:
                self.parts.append(text)

    def text(self):
        return clean_text("\n".join(self.parts))


def clean_text(text):
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if line)


def load_manifest(path):
    with path.open(newline="", encoding="utf-8-sig") as handle:
        rows = list(csv.DictReader(handle))
    required = {"county_id", "county_name", "document_url", "title", "download_authorized"}
    if not rows or not required.issubset(rows[0]):
        raise ValueError(f"Manifest must contain columns: {', '.join(sorted(required))}")
    return rows


def is_authorized(row):
    return row.get("download_authorized", "").strip().lower() in {"yes", "true", "1"}


def validate_source(row):
    county_id = row.get("county_id", "").strip()
    if not re.fullmatch(r"\d{3}", county_id) or not 1 <= int(county_id) <= 47:
        raise ValueError("county_id must be a county code from 001 through 047")
    url = row.get("document_url", "").strip()
    parsed = urlparse(url)
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError("document_url must be an HTTPS URL")
    if not row.get("title", "").strip():
        raise ValueError("title is required")
    return url


def robots_allows(url):
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    parser = urllib.robotparser.RobotFileParser()
    parser.set_url(robots_url)
    try:
        parser.read()
    except Exception as error:
        raise RuntimeError(f"Could not check robots.txt ({robots_url}): {error}") from error
    if not parser.can_fetch(USER_AGENT, url):
        raise PermissionError(f"robots.txt disallows this document URL: {url}")


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
        body = response.read(MAX_DOWNLOAD_BYTES + 1)
        if len(body) > MAX_DOWNLOAD_BYTES:
            raise ValueError("Document exceeds the 50 MB download limit")
        return body, response.headers.get("Content-Type", "").lower()


def extract(body, content_type, url):
    if body.startswith(b"%PDF") or "application/pdf" in content_type or url.lower().endswith(".pdf"):
        if importlib.util.find_spec("pypdf"):
            from pypdf import PdfReader

            reader = PdfReader(BytesIO(body))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        elif shutil.which("pdftotext"):
            with tempfile.TemporaryDirectory() as temp_dir:
                pdf_path = Path(temp_dir) / "source.pdf"
                pdf_path.write_bytes(body)
                result = subprocess.run(
                    ["pdftotext", "-layout", str(pdf_path), "-"],
                    check=True,
                    capture_output=True,
                    text=True,
                )
                text = result.stdout
        else:
            raise RuntimeError("Install pypdf or Poppler's pdftotext to extract PDF text")
        text = clean_text(text)
        return text, "pdf"
    if "text/html" in content_type or "application/xhtml" in content_type or "html" in url.lower():
        parser = VisibleTextParser()
        parser.feed(body.decode("utf-8", errors="replace"))
        return parser.text(), "html"
    raise ValueError(f"Unsupported content type: {content_type or 'unknown'}")


def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "document"


def collect_row(row, output_dir):
    url = validate_source(row)
    robots_allows(url)
    time.sleep(REQUEST_DELAY_SECONDS)
    body, content_type = download(url)
    text, document_type = extract(body, content_type, url)
    county_id = row["county_id"].strip()
    stem = f"{county_id}-{slug(row['title'])}"
    text_path = output_dir / f"{stem}.txt"
    metadata_path = output_dir / f"{stem}.json"
    text_path.write_text(text, encoding="utf-8")
    metadata = {
        "county_id": county_id,
        "county_name": row["county_name"].strip(),
        "title": row["title"].strip(),
        "source_url": url,
        "sha256": hashlib.sha256(body).hexdigest(),
        "document_type": document_type,
        "downloaded_at": datetime.now(timezone.utc).isoformat(),
        "extraction_status": "needs_review" if text else "needs_ocr",
        "review_status": "draft",
        "text_file": text_path.name,
        "text_characters": len(text),
        "supabase_status": "draft",
    }
    metadata_path.write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
    return {"county_id": county_id, "title": metadata["title"], "status": metadata["extraction_status"]}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=Path("data/county-law-sources.csv"))
    parser.add_argument("--output", type=Path, default=Path("data/extracted-laws"))
    parser.add_argument("--dry-run", action="store_true", help="List approved documents without making requests")
    args = parser.parse_args(argv)

    rows = load_manifest(args.manifest)
    approved = [row for row in rows if is_authorized(row) and row.get("document_url", "").strip()]
    skipped = len(rows) - len(approved)
    print(f"Manifest rows: {len(rows)}; authorized documents: {len(approved)}; not authorized or missing URLs: {skipped}")
    if args.dry_run:
        for row in approved:
            print(f"{row['county_id']} {row['county_name']}: {row['title']} - {row['document_url']}")
        return 0

    args.output.mkdir(parents=True, exist_ok=True)
    results = []
    for row in approved:
        try:
            result = collect_row(row, args.output)
            print(f"Extracted {result['county_id']} {result['title']}: {result['status']}")
            results.append(result)
        except (OSError, ValueError, RuntimeError, PermissionError, urllib.error.URLError) as error:
            print(f"Skipped {row.get('county_id', '?')} {row.get('title', '?')}: {error}", file=sys.stderr)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())