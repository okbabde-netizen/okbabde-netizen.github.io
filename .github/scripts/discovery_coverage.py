#!/usr/bin/env python3
"""Inventory and audit every sitemap URL. Read-only; no indexing submissions."""
import argparse
import collections
import concurrent.futures
import json
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote, urldefrag
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET

BASE = "https://okbabde-netizen.github.io/"
ROOT = Path(__file__).resolve().parents[2]
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
BOTS = ["Googlebot", "bingbot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"]

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.lang = ""
        self.meta = collections.defaultdict(list)
        self.canonicals = []
        self.alternates = collections.defaultdict(list)
        self.links = []
        self.graphs = []
        self.title = ""
        self.in_title = False
        self.buf = None
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "html":
            self.lang = d.get("lang", "")
        elif tag == "meta":
            self.meta[(d.get("name") or d.get("property") or "").lower()].append(d.get("content") or "")
        elif tag == "link":
            rel = (d.get("rel") or "").lower().split()
            if "canonical" in rel:
                self.canonicals.append(d.get("href"))
            if "alternate" in rel and d.get("hreflang"):
                self.alternates[d["hreflang"].lower()].append(d.get("href"))
        elif tag == "a" and d.get("href"):
            self.links.append(d["href"])
        elif tag == "title":
            self.in_title = True
        elif tag == "script" and d.get("type") == "application/ld+json":
            self.buf = []

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.buf is not None:
            self.buf.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.buf is not None:
            try:
                self.graphs.append(json.loads("".join(self.buf)))
            except ValueError:
                self.graphs.append(None)
            self.buf = None

def local_path(url):
    if not url.startswith(BASE):
        raise ValueError("URL outside canonical host")
    p = (ROOT / (unquote(urlsplit(url).path).lstrip("/") or "index.html")).resolve()
    if not p.is_relative_to(ROOT):
        raise ValueError("Path outside repository")
    return p

def read(url, live):
    if not live:
        return local_path(url).read_text(encoding="utf-8"), "", url
    req = Request(url, headers={"User-Agent": "AcademicDiscoveryAudit/3.0"})
    with urlopen(req, timeout=25) as response:
        if response.status != 200:
            raise ValueError("HTTP " + str(response.status))
        return response.read().decode("utf-8"), response.headers.get("X-Robots-Tag", ""), response.geturl()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", action="store_true")
    ap.add_argument("--output", required=True)
    args = ap.parse_args()
    errors, warnings = [], []
    pages = {}
    def issue(target, url, code, detail=""):
        target.append(dict(url=url, code=code, detail=detail))
    try:
        xml, _, _ = read(BASE + "sitemap.xml", args.live)
        urls = [n.text.strip() for n in ET.fromstring(xml).findall("s:url/s:loc", NS) if n.text]
        if not urls or len(urls) != len(set(urls)):
            issue(errors, BASE, "empty_or_duplicate_sitemap")
        urls = sorted(set(urls))
        if BASE not in urls or BASE + "ar.html" not in urls:
            issue(errors, BASE, "missing_homepage")
    except Exception as exc:
        urls = []
        issue(errors, BASE + "sitemap.xml", "sitemap_read_error", str(exc))
    try:
        robot = RobotFileParser()
        robot.parse(read(BASE + "robots.txt", args.live)[0].splitlines())
        if BASE + "sitemap.xml" not in (robot.site_maps() or []):
            issue(errors, BASE, "robots_missing_sitemap")
        for u in urls:
            for bot in BOTS:
                if not robot.can_fetch(bot, u):
                    issue(warnings, u, "crawler_disallowed", bot)
    except Exception as exc:
        issue(errors, BASE, "robots_read_error", str(exc))

    def inspect(u):
        try:
            if not u.startswith(BASE):
                raise ValueError("URL outside canonical host")
            source, header, final = read(u, args.live)
            return u, Page(source), header, final, None
        except Exception as exc:
            return u, None, "", "", str(exc)

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for u, p, header, final, failure in pool.map(inspect, urls):
            if failure:
                issue(errors, u, "unreadable", failure)
                continue
            pages[u] = p
            if final != u:
                issue(errors, u, "redirect", final)
            if p.canonicals != [u]:
                issue(errors, u, "canonical_mismatch", str(p.canonicals))
            if any("noindex" in v.lower() for v in [header] + p.meta["robots"] + p.meta["googlebot"] + p.meta["bingbot"]):
                issue(errors, u, "noindex")
            if p.lang.split("-")[0] not in ("en", "ar"):
                issue(warnings, u, "language_missing_or_unexpected", p.lang)
            if not p.title.strip():
                issue(errors, u, "missing_title")
            if not any(x.strip() for x in p.meta["description"]):
                issue(warnings, u, "missing_description")
            if None in p.graphs:
                issue(errors, u, "invalid_json_ld")
            elif not p.graphs:
                issue(warnings, u, "missing_json_ld")
            if not all(len(v) == 1 for v in p.alternates.values()):
                issue(errors, u, "duplicate_hreflang")
            for lang in ("en", "ar"):
                if lang not in p.alternates:
                    issue(warnings, u, "missing_hreflang", lang)
            own = p.lang.split("-")[0]
            if own in p.alternates and p.alternates[own] != [u]:
                issue(errors, u, "hreflang_self_mismatch", own)

    for u, p in pages.items():
        for lang, values in p.alternates.items():
            for target in values:
                if target not in urls:
                    issue(warnings, u, "hreflang_target_not_in_sitemap", str(target))
                    continue
                if target in pages and lang != "x-default":
                    other = pages[target]
                    if other.lang.split("-")[0] != lang:
                        issue(errors, u, "hreflang_target_language", str(target))
                    own = p.lang.split("-")[0]
                    if u not in other.alternates.get(own, []):
                        issue(errors, u, "hreflang_not_reciprocal", str(target))

    for field in ("title", "description"):
        groups = collections.defaultdict(list)
        for u, p in pages.items():
            value = p.title if field == "title" else " ".join(p.meta["description"])
            if value.strip():
                groups[" ".join(value.casefold().split())].append(u)
        for group in groups.values():
            if len(group) > 1:
                issue(warnings, group[0], "duplicate_" + field, group)

    reached = set()
    queue = collections.deque([BASE, BASE + "ar.html"])
    while queue:
        u = queue.popleft()
        if u in reached or u not in pages:
            continue
        reached.add(u)
        for href in pages[u].links:
            target = urldefrag(urljoin(u, href))[0]
            if target == BASE + "index.html":
                target = BASE
            if target in pages and target not in reached:
                queue.append(target)
    for u in sorted(set(pages) - reached):
        issue(warnings, u, "not_reachable_via_static_homepage_links")

    report = dict(mode="public HTTP" if args.live else "repository",
                  sitemap_urls=len(urls), readable_pages=len(pages),
                  static_navigation_reachable=len(reached), errors=errors,
                  warnings=warnings, urls=urls,
                  limitation="Eligibility and technical checks only; not Google indexing, crawler visits or AI citations.")
    Path(args.output).write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k not in ("urls", "errors", "warnings")} | {"errors": len(errors), "warnings": len(warnings)}, indent=2))
    for finding in errors + warnings:
        print(json.dumps(finding, ensure_ascii=False))
    return int(bool(errors))

if __name__ == "__main__":
    raise SystemExit(main())
