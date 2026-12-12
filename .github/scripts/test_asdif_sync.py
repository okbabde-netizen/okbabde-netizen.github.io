import unittest
from types import SimpleNamespace
from asdif_sync import BASE, relative, noindex, collect, inspect
from discovery_coverage import Page
from pathlib import Path
from tempfile import TemporaryDirectory

class TestSync(unittest.TestCase):
    def test_urls(self):
        self.assertEqual(relative(BASE), "index.html")
        self.assertEqual(relative(BASE+"nested/p.html"), "nested/p.html")
        for path in ("../a.html", "index.html", "a.html?x=1", "a.html#x", "%2e%2e/a.html", "404.html"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                relative(BASE+path)
        with self.assertRaises(ValueError):
            relative("https://example.org/a.html")
    def test_noindex(self):
        for value in ("noindex,follow", "none", "NOINDEX"):
            self.assertTrue(noindex(Page('<meta name="robots" content="'+value+'">')))
        self.assertFalse(noindex(Page('<meta name="robots" content="index,follow">')))
    def test_catalogue_drift(self):
        with self.assertRaises(ValueError):
            collect({"publications":[{"brief":BASE+"a.html"}]}, {"publications":[]}, {})
    def test_registered_pair(self):
        en, ar = BASE+"a.html", BASE+"a-ar.html"
        def html(url, lang):
            return ('<html lang="'+lang+'"><head><title>Test</title>'
                    '<link rel="canonical" href="'+url+'">'
                    '<link rel="alternate" hreflang="en" href="'+en+'">'
                    '<link rel="alternate" hreflang="ar" href="'+ar+'">'
                    '<script type="application/ld+json">{}</script></head></html>')
        with TemporaryDirectory() as d:
            root = Path(d)
            (root/"a.html").write_text(html(en,"en"))
            (root/"a-ar.html").write_text(html(ar,"ar"))
            self.assertEqual(len(inspect(root,[(en,ar,"test",{})])),2)
            (root/"a-ar.html").write_text(html(ar,"ar").replace('hreflang="en"', 'hreflang="fr"'))
            with self.assertRaises(ValueError):
                inspect(root,[(en,ar,"test",{})])
if __name__ == "__main__":
    unittest.main()
