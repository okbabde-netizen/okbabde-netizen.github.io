#!/usr/bin/env python3
"""Verify that thematic navigation stays synchronized with the scholarly catalogue."""
import json
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
ROOT = Path(__file__).resolve().parents[2]
BASE = "https://okbabde-netizen.github.io/"
def read(p):
    return (ROOT / p).read_text(encoding="utf-8")
class Links(HTMLParser):
    def __init__(self, s):
        super().__init__()
        self.urls = set()
        self.feed(s)
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "a" and d.get("href"):
            self.urls.add(urljoin(BASE, d["href"]))
cat = json.loads(read("research-catalogue.json"))
index = json.loads(read("research-topics.json"))
expected = {p["brief"]: p for p in cat["publications"]}
actual = {BASE + p["en"]: p for p in index["publications"]}
assert len(actual) == len(index["publications"]), "duplicate topic record"
assert set(expected) == set(actual), "topic index needs update for catalogue change"
ids = {p["id"] for p in actual.values()}
assigned = {i for t in index["topics"] for i in t["publications"]}
assert assigned == ids, "unmapped or unknown topic record"
urls = {n.text for n in ET.fromstring(read("sitemap.xml")).findall(".//{*}loc")}
llms = read("llms.txt")
for lang in ("en", "ar"):
    path = "research-topics" + ("-ar" if lang == "ar" else "") + ".html"
    library = "publications" + ("-ar" if lang == "ar" else "") + ".html"
    assert BASE + path in urls and BASE + path in Links(read(library)).urls
    targets = Links(read(path)).urls
    for u, p in actual.items():
        src = expected[u]
        assert p["title"] == src["title"], ("title drift", u)
        assert p["methods"] == src.get("methods", []), ("method drift", u)
        assert p["official"] == src["official"], ("source drift", u)
        target = BASE + p[lang]
        assert target in urls and target in targets and target in llms, ("missing discovery link", target)
        assert (ROOT / p[lang]).is_file(), target
        assert p["evidence"] == src.get("evidence"), ("evidence metadata drift", u)
print(json.dumps({"publications":len(expected),"thematic_groups":len(index["topics"]),"languages":2,"topic_catalogue_sync":"pass","static_links_and_llms":"pass"}))
