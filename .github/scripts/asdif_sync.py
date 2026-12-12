#!/usr/bin/env python3
"""ASDIF stage 1: deterministic, offline candidate generation; never deploys or submits URLs."""
import argparse
import datetime as dt
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit
from discovery_coverage import Page

BASE = "https://okbabde-netizen.github.io/"
S = "http://www.sitemaps.org/schemas/sitemap/0.9"
X = "http://www.w3.org/1999/xhtml"
A = "http://www.w3.org/2005/Atom"
CORE = [("", "ar.html"), ("publications.html", "publications-ar.html"),
        ("research-resources.html", "research-resources-ar.html"),
        ("research-topics.html", "research-topics-ar.html")]
ET.register_namespace("", S)
ET.register_namespace("xhtml", X)

def require(ok, message):
    if not ok:
        raise ValueError(message)

def load(root, name):
    return json.loads((root / name).read_text(encoding="utf-8"))

def relative(url):
    p = urlsplit(url)
    require(url.startswith(BASE) and p.scheme == "https" and p.netloc == urlsplit(BASE).netloc
            and not p.query and not p.fragment and "%" not in p.path
            and "\\" not in p.path and all(x not in (".", "..") for x in p.path.split("/")),
            "Invalid local URL: " + str(url))
    path = p.path.lstrip("/") or "index.html"
    require(path.endswith(".html") and path != "404.html" and not any(x.startswith(".") for x in path.split("/"))
            and url == (BASE if path == "index.html" else BASE + path), "Noncanonical URL: " + url)
    return path

def collect(cat, topics, guides):
    pairs = []
    def add(en, ar, kind, record=None):
        relative(en)
        relative(ar)
        require(en != ar, "Identical language URLs")
        pairs.append((en, ar, kind, record or {}))
    for en, ar in CORE:
        add(BASE + en, BASE + ar, "navigation")
    index = {BASE + p["en"]: p for p in topics["publications"]}
    require(len(index) == len(topics["publications"]), "Duplicate topic index")
    require(set(index) == {p["brief"] for p in cat["publications"]}, "Topic/catalogue drift")
    for p in cat["publications"]:
        t = index[p["brief"]]
        ar = BASE + t["ar"]
        require(p.get("arabicBrief", ar) == ar and t["title"] == p["title"]
                and t["official"] == p["official"], "Publication identity mismatch: " + p["brief"])
        require(urlsplit(p["official"]).scheme == "https", "Missing verified source")
        add(p["brief"], ar, "publication", p)
    sec = guides["section"]
    add(sec["enUrl"], sec["arUrl"], "navigation")
    add(guides["series"]["en"], guides["series"]["ar"], "navigation")
    for g in guides["guides"]:
        add(g["en"], g["ar"], "guide", g)
        for field in ("explorer", "comparison"):
            if field in g:
                add(g[field]["en"], g[field]["ar"], "tool")
    for t in guides.get("tools", []):
        add(t["en"], t["ar"], "tool")
        if "comparison" in t:
            add(t["comparison"]["en"], t["comparison"]["ar"], "tool")
    urls = [u for en, ar, _, _ in pairs for u in (en, ar)]
    require(len(urls) == len(set(urls)), "Duplicate registered URL")
    return pairs

def noindex(page):
    return any(re.search(r"\b(?:noindex|none)\b", v, re.I)
               for k in ("robots", "googlebot", "bingbot") for v in page.meta[k])

def inspect(root, pairs):
    pages = {}
    for en, ar, _, _ in pairs:
        for u, lang in ((en, "en"), (ar, "ar")):
            p = Page((root / relative(u)).read_text(encoding="utf-8"))
            require(p.canonicals == [u], "Canonical mismatch: " + u)
            require(not noindex(p), "Registered noindex page: " + u)
            require(p.lang.split("-")[0].lower() == lang, "Language mismatch: " + u)
            require(p.title.strip() and p.graphs and None not in p.graphs, "Missing title/invalid JSON-LD: " + u)
            expected = {"en": [en], "ar": [ar]}
            for k, v in expected.items():
                require(p.alternates.get(k) == v, "Missing or nonreciprocal hreflang: " + u + " " + k)
            require(p.alternates.get("x-default", [en]) == [en], "Invalid x-default: " + u)
            pages[u] = p
    return pages

def inventory(root, pages):
    registered = {relative(u) for u in pages}
    tracked = subprocess.check_output(["git", "ls-files", "-z", "--", "*.html"],
                                      cwd=root).decode().split("\0")
    excluded = []
    for name in sorted(set(tracked) - registered - {""}):
        if name.startswith(".github/"):
            excluded.append((name, "CI fixture"))
            continue
        if name == "404.html" or re.fullmatch(r"google[0-9a-f]+\.html", name):
            excluded.append((name, "technical page"))
            continue
        p = Page((root / name).read_text(encoding="utf-8"))
        if noindex(p):
            excluded.append((name, "noindex"))
            continue
        raise ValueError("Unregistered tracked HTML; explicit editorial decision required: " + name)
    return excluded

def previous_dates(root):
    result = {}
    for n in ET.parse(root / "sitemap.xml").getroot().findall("{%s}url" % S):
        url = n.findtext("{%s}loc" % S)
        date = n.findtext("{%s}lastmod" % S)
        require(url and url not in result, "Duplicate/missing existing sitemap URL")
        if date:
            dt.date.fromisoformat(date)
        result[url] = date
    return result

def date_for(root, url, old):
    # A page's commit date is only a proxy for meaningful change. Never use run date.
    date = subprocess.check_output(["git", "log", "-1", "--format=%cs", "--", relative(url)],
                                   cwd=root, text=True).strip()
    if date:
        dt.date.fromisoformat(date)
    return max(filter(None, [old.get(url), date]), default=None)

def make_sitemap(root, pairs, pages, old):
    tree = ET.Element("{%s}urlset" % S)
    for en, ar, _, _ in pairs:
        for u in (en, ar):
            n = ET.SubElement(tree, "{%s}url" % S)
            ET.SubElement(n, "{%s}loc" % S).text = u
            date = date_for(root, u, old)
            if date:
                ET.SubElement(n, "{%s}lastmod" % S).text = date
            for lang, value in sorted(pages[u].alternates.items()):
                if lang in ("ar", "en", "x-default"):
                    ET.SubElement(n, "{%s}link" % X, rel="alternate", hreflang=lang, href=value[0])
    ET.indent(tree, space="  ")
    return ET.tostring(tree, encoding="utf-8", xml_declaration=True) + b"\n"

def label(value):
    return " ".join(str(value).split()).replace("[", r"\[").replace("]", r"\]")

def link(title, url):
    return "[" + label(title) + "](" + url.replace("(", "%28").replace(")", "%29") + ")"

def make_llms(cat, pairs, pages):
    lines = ["# Okba Abdelaoui — Academic Research & Publications",
             "> Selected research briefs and evidence extracts by a Professor of Economics, University of El Oued, Algeria. Not a complete bibliography or independent replication.",
             "", "Original publications and publisher records take precedence. Research summaries distinguish association, prediction and causation. Check source tables before quoting estimates.",
             "", "## Navigation"]
    def row(en, ar, title=None):
        return "- " + link(title or pages[en].title, en) + " — " + link("Arabic", ar)
    for en, ar, kind, p in pairs:
        if kind == "navigation":
            lines.append(row(en, ar))
    for title, path in [("Research catalogue (JSON)", "research-catalogue.json"),
                        ("Topic index (JSON)", "research-topics.json"),
                        ("Research feed", "research-feed.xml"), ("Sitemap", "sitemap.xml")]:
        lines.append("- " + link(title, BASE + path))
    lines.append("- " + link("ORCID", cat["researcher"]["orcid"]))
    lines += ["", "## Selected publications"]
    for en, ar, kind, p in pairs:
        if kind == "publication":
            # Preserve the canonical source URL exactly (including DOI parentheses).
            lines.append(row(en, ar, p["title"]) + " · [Original source](<" + p["official"] + ">)")
    lines += ["", "## Scholarly guides and tools"]
    for en, ar, kind, p in pairs:
        if kind in ("guide", "tool"):
            lines.append(row(en, ar, p.get("title", {}).get("en")))
    lines += ["", "## Scope", "Optional navigation aid; no claims about indexing, AI recommendations or content licensing. Consult the original source and each resource's applicable terms.", ""]
    return "\n".join(lines)

def make_feed(root, pairs):
    expected = {en: ar for en, ar, kind, _ in pairs if kind == "publication"}
    tree = ET.parse(root / "research-feed.xml").getroot()
    entries = tree.findall("{%s}entry" % A)
    ids = [n.findtext("{%s}id" % A) for n in entries]
    require(len(ids) == len(set(ids)) and set(ids) == set(expected), "Atom/catalogue drift")
    added = []
    for n, u in zip(entries, ids):
        alts = [l for l in n.findall("{%s}link" % A) if l.get("hreflang") == "ar"]
        if alts:
            require(len(alts) == 1 and alts[0].get("href") == expected[u]
                    and alts[0].get("rel", "alternate") == "alternate", "Incorrect Arabic Atom link: " + u)
        else:
            ET.SubElement(n, "{%s}link" % A, rel="alternate", hreflang="ar", href=expected[u])
            added.append(u)
    ET.register_namespace("", A)
    try:
        xml = ET.tostring(tree, encoding="utf-8", xml_declaration=True) + b"\n"
    finally:
        ET.register_namespace("", S)
    return xml, added


def run(root, output):
    require(not output.resolve().is_relative_to(root.resolve()), "Output must be outside repository")
    cat, topics, guides = [load(root, x) for x in ("research-catalogue.json", "research-topics.json", "guides-catalogue.json")]
    pairs = collect(cat, topics, guides)
    pages = inspect(root, pairs)
    excluded = inventory(root, pages)
    old = previous_dates(root)
    removed = sorted(set(old) - set(pages))
    require(not removed, "Existing sitemap URLs removed; explicit review required: " + str(removed))
    feed, missing_atom = make_feed(root, pairs)
    xml = make_sitemap(root, pairs, pages, old)
    llms = make_llms(cat, pairs, pages)
    require(all(u in llms for u in pages), "llms coverage mismatch")
    require(len(ET.fromstring(xml).findall("{%s}url" % S)) == len(pages), "Sitemap coverage mismatch")
    output.mkdir(parents=True, exist_ok=True)
    (output / "sitemap.xml").write_bytes(xml)
    (output / "llms.txt").write_text(llms, encoding="utf-8")
    (output / "research-feed.xml").write_bytes(feed)
    report = {"mode": "offline candidate only", "registered_pages": len(pages),
              "bilingual_pairs": len(pairs), "publications": len(cat["publications"]),
              "new_sitemap_urls": sorted(set(pages) - set(old)), "removed_sitemap_urls": removed,
              "excluded_html": excluded, "atom_arabic_alternates_added": missing_atom,
              "scope": "No live HTTP checks, publication, notifications or indexing claims."}
    (output / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    ap.add_argument("--output", type=Path, required=True)
    args = ap.parse_args()
    run(args.root.resolve(), args.output.resolve())
