#!/usr/bin/env python3
"""Read-only publication discovery audit. No credentials or external Python dependencies."""
import json, pathlib, re, sys, urllib.request, urllib.robotparser, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
BASE="https://okbabde-netizen.github.io/"
ROOT=pathlib.Path(__file__).resolve().parents[2]
LIVE="--live" in sys.argv
class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(); self.links=[]; self.meta={}; self.ids=set(); self.graphs=[]; self.graph=False; self.buf=[]; self.feed(s)
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if d.get("id"): self.ids.add(d["id"])
        if tag=="link": self.links.append(d)
        if tag=="meta": self.meta.setdefault(d.get("name",d.get("property","")),[]).append(d.get("content",""))
        if tag=="script" and d.get("type")=="application/ld+json": self.graph=True; self.buf=[]
    def handle_data(self,s):
        if self.graph: self.buf.append(s)
    def handle_endtag(self,tag):
        if tag=="script" and self.graph: self.graphs.append(json.loads("".join(self.buf))); self.graph=False
def read(path):
    if LIVE:
        req=urllib.request.Request(BASE+path,headers={"User-Agent":"AcademicDiscoveryAudit/1.0"})
        with urllib.request.urlopen(req,timeout=30) as f:
            assert f.status==200,(path,f.status)
            assert "noindex" not in f.headers.get("X-Robots-Tag","").lower(),path
            return f.read().decode("utf-8")
    return (ROOT/(path or "index.html")).read_text(encoding="utf-8")
def nodes(p):
    return [n for g in p.graphs for n in g.get("@graph",[g])]
def local(url):
    assert url.startswith(BASE),url
    return url[len(BASE):].split("#")[0]
def main():
    ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    sitemap=ET.fromstring(read("sitemap.xml"))
    urls=[x.text for x in sitemap.findall("s:url/s:loc",ns)]
    assert len(urls)==len(set(urls)) and BASE in urls and BASE+"ar.html" in urls
    robot=urllib.robotparser.RobotFileParser(); robot.parse(read("robots.txt").splitlines())
    assert BASE+"sitemap.xml" in robot.site_maps()
    cat=json.loads(read("research-catalogue.json"))
    feed=ET.fromstring(read("research-feed.xml"))
    pages={}
    for u in urls:
        path=local(u); p=Page(read(path)); pages[u]=p
        assert [l.get("href") for l in p.links if l.get("rel")=="canonical"]==[u],u
        assert not any("noindex" in x.lower() for x in p.meta.get("robots",[])),u
        for bot in ["Googlebot","bingbot","OAI-SearchBot","PerplexityBot","Claude-SearchBot"]:
            assert robot.can_fetch(bot,u),(bot,u)
        assert p.graphs,u
    for u in [BASE,BASE+"ar.html"]:
        al={l.get("hreflang"):l.get("href") for l in pages[u].links if l.get("rel")=="alternate" and l.get("hreflang")}
        assert al=={"en":BASE,"ar":BASE+"ar.html","x-default":BASE},(u,al)
    for pub in cat["publications"]:
        u=pub["brief"]; p=pages[u]; doi=pub["doi"]
        assert p.meta["citation_doi"]==[doi],u
        assert p.meta["citation_pdf_url"]==[pub["fullText"]],u
        assert any(n.get("@id")=="https://doi.org/"+doi and n.get("@type")=="ScholarlyArticle" for n in nodes(p)),u
        assert any(n.get("@id")==BASE+"#person" for n in nodes(p)),u
        assert any(n.get("@type")=="Dataset" for n in nodes(p)),u
        d=json.loads(read(local(pub["evidence"]["json"])))
        assert len(d["records"])==pub["evidence"].get("records",pub["evidence"].get("regressionDiagnosticRecords")),u
        assert read(local(pub["evidence"]["csv"])).strip()
        assert ET.fromstring(read(local(pub["visual"]))).tag.endswith("svg")
    atom={"a":"http://www.w3.org/2005/Atom"}
    assert {n.text for n in feed.findall("a:entry/a:id",atom)}=={p["brief"] for p in cat["publications"]}
    print(json.dumps({"mode":"public HTTP" if LIVE else "repository","pages":len(urls),"publications":len(cat["publications"]),"canonical_and_robots":"pass","citation_and_evidence":"pass","feed_and_language":"pass"},indent=2))
if __name__=="__main__": main()
