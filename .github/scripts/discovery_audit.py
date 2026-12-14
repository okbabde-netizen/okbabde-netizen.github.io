#!/usr/bin/env python3
"""Read-only publication discovery audit. No credentials or external Python dependencies."""
import json, pathlib, re, sys, urllib.request, urllib.robotparser, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
BASE="https://okbabde-netizen.github.io/"
ROOT=pathlib.Path(__file__).resolve().parents[2]
LIVE="--live" in sys.argv
class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(); self.links=[]; self.anchors=[]; self.images=[]; self.meta={}; self.ids=set(); self.graphs=[]; self.graph=False; self.buf=[]; self.feed(s)
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if d.get("id"): self.ids.add(d["id"])
        if tag=="link": self.links.append(d)
        if tag=="a" and d.get("href"): self.anchors.append(d["href"])
        if tag=="img": self.images.append(d)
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
        assert all("alt" in im for im in p.images),u
        assert any(l.get("rel")=="icon" for l in p.links),u
    for u in [BASE,BASE+"ar.html"]:
        al={l.get("hreflang"):l.get("href") for l in pages[u].links if l.get("rel")=="alternate" and l.get("hreflang")}
        assert al=={"en":BASE,"ar":BASE+"ar.html","x-default":BASE},(u,al)
    for pub in cat["publications"]:
        u=pub["brief"]; p=pages[u]; doi=pub.get("doi")
        article_id="https://doi.org/"+doi if doi else pub.get("publicationIdentifier")
        if doi:
            assert p.meta["citation_doi"]==[doi],u
        else:
            assert article_id and article_id.startswith("https://"),u
            if pub.get("publicationType")=="conferencePaper":
                assert article_id==pub["fullText"] and pub.get("conferenceAbstract")==pub["official"] and pub["official"]!=article_id,u
                assert pub.get("fullTextKind")=="landingPage" and pub.get("conferenceAbstractPage"),u
            else:
                assert article_id==pub["official"],u
            assert not p.meta.get("citation_doi"),(u,"unverified DOI must not be fabricated")
        venue_fields = ["citation_journal_title"]
        if pub.get("publicationType") == "conferenceChapter":
            venue_fields = ["citation_conference_title", "citation_inbook_title", "citation_isbn"]
        pagination_fields = ["citation_firstpage", "citation_lastpage"]
        if pub.get("articleNumber"):
            assert p.meta.get("citation_article_number")==[pub["articleNumber"]],u
            pagination_fields = ["citation_article_number"]
        if pub.get("publicationType")=="conferenceManuscript":
            required_fields=["citation_title","citation_author","citation_publication_date","citation_conference_title"]
            assert pub.get("doiVerification") and pub.get("fullTextKind") in ("landingPage","authorManuscriptPdf"),u
            assert not any(p.meta.get(k) for k in ["citation_volume","citation_firstpage","citation_lastpage","citation_isbn"]),u
        elif pub.get("publicationType")=="conferencePaper":
            required_fields=["citation_title","citation_author","citation_publication_date","citation_conference_title"]
            assert not any(p.meta.get(k) for k in ["citation_doi","citation_volume","citation_firstpage","citation_lastpage","citation_isbn"]),u
        else:
            required_fields=["citation_title","citation_author","citation_publication_date","citation_volume", *pagination_fields, *venue_fields]
        for field in required_fields:
            assert p.meta.get(field) and all(p.meta[field]),(u,field)
        assert p.meta["citation_title"]==[pub["title"]],u
        article=next(n for n in nodes(p) if n.get("@id")==article_id and "ScholarlyArticle" in ([n.get("@type")] if isinstance(n.get("@type"), str) else n.get("@type", [])))
        assert len(p.meta["citation_author"])==len(article["author"]),u
        if pub.get("authors"):
            assert p.meta["citation_author"]==pub["authors"],u
        for home in [BASE,BASE+"ar.html"]:
            targets = {u}
            if home == BASE+"ar.html":
                arabic_url = pub.get("arabicBrief", u.removesuffix(".html")+"-ar.html")
                if arabic_url in pages: targets.add(arabic_url)
            # A publication may be linked via the bilingual publications hub.
            # Verify a short, crawlable HTML link path without requiring homepage duplication.
            reached={home}
            frontier={home}
            for _ in range(3):
                candidates={urllib.parse.urldefrag(urllib.parse.urljoin(v,a))[0]
                            for v in frontier if v in pages for a in pages[v].anchors}
                frontier=(candidates & set(pages))-reached
                reached.update(frontier)
            assert targets & reached,(home,u,"missing catalogue link within three static hops")
        for key in ["json","csv"]:
            assert pub["evidence"][key] in {urllib.parse.urljoin(u,a).split("#")[0] for a in p.anchors},(u,key,"missing evidence link")
        if pub.get("fullTextKind")=="landingPage":
            assert not p.meta.get("citation_pdf_url") and pub["fullText"] in p.anchors and pub["official"] in p.anchors,u
        else:
            assert p.meta["citation_pdf_url"]==[pub["fullText"]],u
        assert any(n.get("@id")==article_id and "ScholarlyArticle" in ([n.get("@type")] if isinstance(n.get("@type"), str) else n.get("@type", [])) for n in nodes(p)),u
        assert any(n.get("@id")==BASE+"#person" for n in nodes(p)),u
        assert any(n.get("@type")=="Dataset" for n in nodes(p)),u
        d=json.loads(read(local(pub["evidence"]["json"])))
        spec=pub["evidence"]
        arrays=spec.get("recordArrays") or [spec.get("recordArray","records")]
        count=0
        for field in arrays:
            value=d
            for key in field.split("."):
                value=value[key]
            assert isinstance(value,list),(u,field)
            count+=len(value)
        assert count==spec.get("records",spec.get("regressionDiagnosticRecords")),(u,count)
        assert read(local(pub["evidence"]["csv"])).strip()
        assert ET.fromstring(read(local(pub["visual"]))).tag.endswith("svg")
    atom={"a":"http://www.w3.org/2005/Atom"}
    assert {n.text for n in feed.findall("a:entry/a:id",atom)}=={p["brief"] for p in cat["publications"]}
    print(json.dumps({"mode":"public HTTP" if LIVE else "repository","pages":len(urls),"publications":len(cat["publications"]),"canonical_and_robots":"pass","citation_and_evidence":"pass","feed_and_language":"pass","human_navigation_and_citation_fields":"pass","favicon_and_image_alt":"pass","crawler_scope":"robots.txt policy checked; not proof of actual bot visits"},indent=2))
if __name__=="__main__": main()
