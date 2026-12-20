#!/usr/bin/env python3
"""ASDIF: deterministic discovery generation and validation; never deploys or submits URLs."""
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
        ("research-topics.html", "research-topics-ar.html"),
        ("academic-profile.html", "academic-profile-ar.html"),
        ("academic-library.html", "academic-library-ar.html"),
        ("macroeconomic-analysis-book.html", "macroeconomic-analysis-book-ar.html"),
        ("macroeconomic-analysis-introduction.html", "macroeconomic-analysis-introduction-ar.html")]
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
        # Shared interactive implementation; editorial landing pages are registered.
        if name == "scopus-diamond-oa-2026-guide.html":
            require({"scopus-diamond-oa-2026.html", "scopus-diamond-oa-2026-ar.html"} <= registered,
                    "Missing registered Scopus guide landing pages")
            excluded.append((name, "Shared interactive guide implementation; bilingual landing pages registered"))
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

def editorial_dates(root, pages):
    dates = load(root, ".github/discovery-dates.json")["lastmod"]
    require(isinstance(dates, dict), "Invalid editorial date registry")
    for u, date in dates.items():
        require(u in pages, "Date for unregistered page: " + u)
        require(isinstance(date, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", date), "Invalid lastmod format")
        dt.date.fromisoformat(date)
    return dates

def make_sitemap(root, pairs, pages, dates):
    tree = ET.Element("{%s}urlset" % S)
    for en, ar, _, _ in pairs:
        for u in (en, ar):
            n = ET.SubElement(tree, "{%s}url" % S)
            ET.SubElement(n, "{%s}loc" % S).text = u
            date = dates.get(u)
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

def make_feed(root, pairs, dates=None):
    expected = {en: ar for en, ar, kind, _ in pairs if kind == "publication"}
    tree = ET.parse(root / "research-feed.xml").getroot()
    entries = tree.findall("{%s}entry" % A)
    ids = [n.findtext("{%s}id" % A) for n in entries]
    require(len(ids) == len(set(ids)) and set(ids) <= set(expected), "Atom/catalogue drift")
    added = []
    dates = dates or {}
    for en, ar, kind, p in reversed(pairs):
        if kind != "publication" or en in ids:
            continue
        require(dates.get(en), "New Atom entry needs an editorial page date: " + en)
        summary = p.get("feedSummary") or p.get("interpretation")
        require(isinstance(summary, str) and summary.strip(), "New Atom entry needs a verified editorial summary: " + en)
        n = ET.Element("{%s}entry" % A)
        ET.SubElement(n, "{%s}id" % A).text = en
        ET.SubElement(n, "{%s}title" % A).text = p["title"]
        ET.SubElement(n, "{%s}link" % A, href=en)
        ET.SubElement(n, "{%s}updated" % A).text = dates[en] + "T00:00:00Z"
        ET.SubElement(n, "{%s}summary" % A).text = summary
        first = next((i for i, child in enumerate(tree) if child.tag == "{%s}entry" % A), len(tree))
        tree.insert(first, n)
    entries = tree.findall("{%s}entry" % A)
    ids = [n.findtext("{%s}id" % A) for n in entries]
    # Preserve the existing entry dates, titles and summaries. Feed update may advance
    # to an explicitly supplied new entry date, never to the current build time.
    if entries:
        updated = tree.find("{%s}updated" % A)
        require(updated is not None and updated.text, "Missing feed update timestamp")
        updated.text = max([updated.text] + [n.findtext("{%s}updated" % A) for n in entries])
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


def run(root, output, apply=False, check=False):
    require(not output.resolve().is_relative_to(root.resolve()), "Output must be outside repository")
    cat, topics, guides = [load(root, x) for x in ("research-catalogue.json", "research-topics.json", "guides-catalogue.json")]
    pairs = collect(cat, topics, guides)
    pages = inspect(root, pairs)
    excluded = inventory(root, pages)
    old = previous_dates(root)
    removed = sorted(set(old) - set(pages))
    require(not removed, "Existing sitemap URLs removed; explicit review required: " + str(removed))
    dates = editorial_dates(root, pages)
    feed, missing_atom = make_feed(root, pairs, dates)
    xml = make_sitemap(root, pairs, pages, dates)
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
              "pages_without_editorial_lastmod": sorted(set(pages) - set(dates)),
              "scope": "No live HTTP checks, publication, notifications or indexing claims."}
    (output / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    names = ("sitemap.xml", "llms.txt", "research-feed.xml")
    drift = [name for name in names if (root / name).read_bytes() != (output / name).read_bytes()]
    if check:
        require(not drift, "Discovery outputs out of sync; regenerate before release: " + ", ".join(drift))
    if apply:
        for name in drift:
            (root / name).write_bytes((output / name).read_bytes())
        print("Updated locally (not committed or published):", drift)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    ap.add_argument("--output", type=Path, required=True)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="Explicitly update the three local discovery files")
    mode.add_argument("--check", action="store_true", help="Fail on byte drift without changing files")
    args = ap.parse_args()
    run(args.root.resolve(), args.output.resolve(), args.apply, args.check)
