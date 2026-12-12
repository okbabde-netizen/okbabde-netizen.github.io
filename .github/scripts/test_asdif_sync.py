import unittest
from asdif_sync import BASE, relative, noindex, collect, inspect, make_feed, editorial_dates, A
from discovery_coverage import Page
from pathlib import Path
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET
import json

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
    def test_feed_preserves_metadata(self):
        en, ar = BASE+"a.html", BASE+"a-ar.html"
        with TemporaryDirectory() as d:
            root = Path(d)
            feed = root/"research-feed.xml"
            feed.write_text('<feed xmlns="'+A+'"><updated>2026-01-01T00:00:00Z</updated><entry><id>'+en+'</id><title>Example</title><summary>Evidence</summary><updated>2025-01-01T00:00:00Z</updated></entry></feed>')
            pairs = [(en,ar,"publication",{})]
            xml, added = make_feed(root,pairs)
            self.assertEqual(added,[en])
            entry = ET.fromstring(xml).find("{%s}entry" % A)
            self.assertEqual(entry.findtext("{%s}summary" % A),"Evidence")
            self.assertEqual(entry.findtext("{%s}updated" % A),"2025-01-01T00:00:00Z")
            self.assertEqual(entry.find("{%s}link" % A).get("href"),ar)
            feed.write_bytes(xml)
            self.assertEqual(make_feed(root,pairs),(xml,[]))
            feed.write_bytes(xml.replace(ar.encode(),en.encode()))
            with self.assertRaises(ValueError):
                make_feed(root,pairs)
    def test_editorial_dates(self):
        with TemporaryDirectory() as d:
            root = Path(d)
            (root/".github").mkdir()
            f = root/".github/discovery-dates.json"
            u = BASE+"a.html"
            f.write_text(json.dumps({"lastmod":{u:"2026-01-01"}}))
            self.assertEqual(editorial_dates(root,{u:None}),{u:"2026-01-01"})
            with self.assertRaises(ValueError):
                editorial_dates(root,{})
            f.write_text(json.dumps({"lastmod":{u:"2026-02-30"}}))
            with self.assertRaises(ValueError):
                editorial_dates(root,{u:None})
    def test_new_feed_entry(self):
        en, ar = BASE+"a.html", BASE+"a-ar.html"
        with TemporaryDirectory() as d:
            root = Path(d)
            (root/"research-feed.xml").write_text('<feed xmlns="'+A+'"><updated>2026-01-01T00:00:00Z</updated></feed>')
            pairs=[(en,ar,"publication",{"title":"Research","feedSummary":"Verified summary"})]
            with self.assertRaises(ValueError):
                make_feed(root,pairs)
            xml, added = make_feed(root,pairs,{en:"2026-12-01"})
            tree = ET.fromstring(xml)
            self.assertEqual(tree.findtext("{%s}updated" % A),"2026-12-01T00:00:00Z")
            self.assertEqual(tree.find("{%s}entry" % A).findtext("{%s}summary" % A),"Verified summary")
            self.assertEqual(added,[en])
    def test_public_verification(self):
        from asdif_public_verify import verify, FILES
        with TemporaryDirectory() as d:
            root = Path(d)
            for name in FILES:
                (root/name).write_bytes(b"expected")
            def fetch(url):
                return b"expected",url,200
            self.assertTrue(all(r["match"] for r in verify(root,fetch,lambda n:None)))
            def stale(url):
                return b"stale",url,200
            self.assertTrue(all(not r["match"] and r["attempts"]==4 for r in verify(root,stale,lambda n:None)))
if __name__ == "__main__":
    unittest.main()
