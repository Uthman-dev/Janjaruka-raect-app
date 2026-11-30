import contextlib
import io
import unittest
from pathlib import Path

from collect_county_laws import VisibleTextParser, is_authorized, load_manifest, main


ROOT = Path(__file__).resolve().parents[1]


class CountyLawCollectorTests(unittest.TestCase):
    def test_inventory_contains_all_counties_and_defaults_to_no_downloads(self):
        rows = load_manifest(ROOT / "data" / "county-law-sources.csv")
        county_ids = {row["county_id"] for row in rows}

        self.assertGreaterEqual(len(rows), 47)
        self.assertEqual(county_ids, {f"{number:03d}" for number in range(1, 48)})
        approved = [row for row in rows if is_authorized(row)]
        self.assertEqual(len(approved), 1)
        self.assertEqual(approved[0]["county_id"], "047")

    def test_authorization_requires_explicit_true_value(self):
        self.assertTrue(is_authorized({"download_authorized": "true"}))
        self.assertTrue(is_authorized({"download_authorized": "YES"}))
        self.assertFalse(is_authorized({"download_authorized": "false"}))
        self.assertFalse(is_authorized({"download_authorized": ""}))

    def test_html_extraction_omits_script_and_style_content(self):
        parser = VisibleTextParser()
        parser.feed("<h1>County Act</h1><script>hidden()</script><p>Section one</p><style>.x{}</style>")

        self.assertEqual(parser.text(), "County Act\nSection one")

    def test_dry_run_never_collects_unapproved_rows(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            result = main(["--manifest", str(ROOT / "data" / "county-law-sources.csv"), "--dry-run"])

        self.assertEqual(result, 0)
        self.assertIn("authorized documents: 1", output.getvalue())
        self.assertIn("047 Nairobi", output.getvalue())
        self.assertNotIn("Extracted", output.getvalue())


if __name__ == "__main__":
    unittest.main()