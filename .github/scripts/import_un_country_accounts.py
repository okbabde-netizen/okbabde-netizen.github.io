import urllib.request, pathlib, json, hashlib, re, math, datetime, tempfile, sys
from openpyxl import load_workbook
URL="https://unstats.un.org/unsd/amaapi/api/file/6"
ROOT=pathlib.Path(__file__).resolve().parents[2]
def norm(x): return re.sub(r"[^a-z0-9]+"," ",str(x or "").lower()).strip()
def variable(x):
 s=norm(x)
 if s in ("gross domestic product gdp","gross domestic product","gdp"): return "Y"
 if s.startswith("household consumption expenditure") or s.startswith("household final consumption expenditure"): return "C"
 if s=="general government final consumption expenditure": return "G"
 if s=="gross capital formation": return "I"
 if s=="exports of goods and services": return "X"
 if s=="imports of goods and services": return "M"
 return None
def year(v):
 try:
  y=int(v)
  return y if 1970<=y<=2026 and str(v).strip() in (str(y),str(y)+".0") else None
 except (ValueError,TypeError): return None
def num(v):
 try:
  x=float(str(v).replace(",",""))
  return x if math.isfinite(x) else None
 except (ValueError,TypeError): return None
def parse(wb):
 groups={}; labels=set()
 for ws in wb:
  if 'footnote' in ws.title.lower():continue
  it=iter(ws.values); header=None
  for row in it:
   keys=[norm(x) for x in row]
   yi={i:year(x) for i,x in enumerate(row) if year(x)}
   ci=next((i for i,x in enumerate(keys) if x in ("country","country or area","country area","country name","countryname","countryorarea")),None)
   vi=next((i for i,x in enumerate(keys) if x in ("item","indicator","item name","indicator name","series","transaction","itemname","indicatorname","seriesname")),None)
   if len(yi)>=10:
    print('DATA HEADER',ws.title,repr(row[:12]))
    if ci is None:ci=1
    if vi is None:vi=2
    header=(ci,vi,yi);break
  if not header: continue
  ci,vi,yi=header
  print('HEADER',ws.title,header)
  inspected=0
  for row in it:
   if len(row)<=max(ci,vi):continue
   name=str(row[ci] or "").strip();labels.add(str(row[vi]));v=variable(row[vi])
   if not name or not v:continue
   if inspected<4:
    print('RAW',name,v,repr(row[:12]),repr([(idx,y,row[idx] if idx<len(row) else None) for idx,y in list(yi.items())[:6]]));inspected+=1
   g=groups.setdefault(name,{})
   for idx,y in yi.items():
    x=num(row[idx]) if idx<len(row) else None
    if x is None:continue
    rec=g.setdefault(y,{})
    if v in rec and rec[v]!=x:raise ValueError(f"conflicting series {name} {y} {v}")
    rec[v]=x
 print('SERIES',sorted(labels)[:100]);print('SAMPLE',[(k,list(v.items())[:1]) for k,v in list(groups.items())[:2]])
 if not groups:raise ValueError("UN workbook layout not recognized; no data written")
 out={}
 for country,g in groups.items():
  rows=[[y]+[r[k] for k in ("Y","C","I","G","X","M")] for y,r in sorted(g.items()) if all(k in r for k in ("Y","C","I","G","X","M")) and r["Y"]>0]
  if len(rows)>=12:out[country]=rows
 return out
if __name__=="__main__":
 req=urllib.request.Request(URL,headers={"User-Agent":"Research national accounts data import"})
 with urllib.request.urlopen(req,timeout=90) as f: raw=f.read(100*1024*1024+1)
 if len(raw)>100*1024*1024 or not raw.startswith(b"PK"):raise ValueError("Expected XLSX")
 with tempfile.TemporaryDirectory() as d:
  p=pathlib.Path(d)/"source.xlsx";p.write_bytes(raw)
  countries=parse(load_workbook(p,read_only=True,data_only=True))
 if len(countries)<100:raise ValueError(f"Unexpected coverage: {len(countries)}")
 result={"source":"United Nations Statistics Division, National Accounts Main Aggregates Database (UNdata)","sourceUrl":URL,"sourcePage":"https://unstats.un.org/unsd/snaama/Downloads","terms":"https://data.un.org/Host.aspx?Content=UNdataUse","retrievedUtc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"sha256":hashlib.sha256(raw).hexdigest(),"units":"constant 2020 US dollars","columns":["year","Y","C","I","G","X","M"],"countries":countries}
 (ROOT/"islamic-economic-model-country-data.json").write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n")
 print("COUNTRIES",len(countries),"COMPLETE_ROWS",sum(map(len,countries.values())))
