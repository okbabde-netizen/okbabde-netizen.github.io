#!/usr/bin/env python3
"""Import only unmodified, approved openly licensed versions, with DOI and PDF validation."""
import concurrent.futures, hashlib, json, pathlib, re, subprocess, tempfile, urllib.request
root=pathlib.Path(__file__).resolve().parents[2]
manifest=root/'research-pdf-archive.json'
state=json.loads(manifest.read_text())
entries=json.loads((root/'.github/pdf-import-allowlist.json').read_text())
def retrieve(entry):
    slug=entry['slug']
    try:
        request=urllib.request.Request(entry['source'],headers={'User-Agent':'AcademicRepository/1.0 (open-access archival)','Accept':'application/pdf'})
        with urllib.request.urlopen(request,timeout=30) as response:
            data=response.read(30*1024*1024+1)
            final=response.geturl()
        if len(data)>30*1024*1024 or len(data)<2048 or not data.startswith(b'%PDF-'): raise ValueError('not a valid PDF payload')
        with tempfile.TemporaryDirectory() as td:
            p=pathlib.Path(td)/'article.pdf'; p.write_bytes(data)
            meta=subprocess.run(['pdfinfo',str(p)],capture_output=True,text=True,check=True,timeout=20).stdout
            if not re.search(r'^Pages:\s+[1-9]\d*',meta,re.M): raise ValueError('invalid page count')
            text=subprocess.run(['pdftotext','-f','1','-l','3',str(p),'-'],capture_output=True,text=True,check=True,timeout=25).stdout
            compact=re.sub(r'\s+','',text).lower().translate(str.maketrans({'–':'-','—':'-','−':'-'}))
            if entry['doi'].lower() not in compact:
                # The BEL issue prints a typographical DOI variant. Require its full title and authors instead.
                normalized=lambda s: re.sub(r'[^a-z0-9]','',s.lower())
                if slug!='corruption-economic-growth' or normalized(entry['title']) not in normalized(text) or not all(n in normalized(text) for n in ('djouadi','zakane','abdellaoui')):
                    raise ValueError('DOI not confirmed in first pages')
        relative=f'pdf/articles/{slug}.pdf'
        target=root/relative; target.parent.mkdir(parents=True,exist_ok=True); target.write_bytes(data)
        return slug,dict(path=relative,source=entry['source'],resolvedSource=final,doi=entry['doi'],title=entry['title'],license=entry['license'],sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),version='Publisher PDF, unmodified'),None
    except Exception as e:
        return slug,None,str(e)
entries=[e for e in entries if e['slug'] not in state['files']]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for slug, record, error in pool.map(retrieve,entries):
        if record:
            state['files'][slug]=record
            print(f'ARCHIVED {slug}: {record["bytes"]} bytes')
        else: print(f'SKIPPED {slug}: {error}')
manifest.write_text(json.dumps(state,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
