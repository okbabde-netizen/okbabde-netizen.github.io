import csv,json,re
from pathlib import Path
from xml.etree import ElementTree as ET
s='environmental-regulation-trade-flows'
d=json.loads(Path(s+'-evidence.json').read_text()); r=d['records']; c=list(csv.DictReader(open(s+'-evidence.csv')))
assert len(r)==len(c)==200
assert len({(x['outcome'],x['inference'],x['variable'],x['quantile']) for x in r})==200
assert all(x['observations']==1056 and all(x[k] is None for k in ['standard_error','p_value','ci_lower','ci_upper']) for x in r)
for a,b in zip(c,r):
 for k,v in b.items():assert a[k]==('' if v is None else str(v)) or (isinstance(v,(float,int)) and float(a[k])==v),(k,a[k],v)
for o in ['imports','exports']:
 a=[x for x in r if x['outcome']==o and x['inference']=='conventional'];b=[x for x in r if x['outcome']==o and x['inference']=='bootstrap']
 assert len(a)==len(b)==50
 assert [x['coefficient'] for x in a]==[x['coefficient'] for x in b]
 assert sum(x['stars']!=y['stars'] for x,y in zip(a,b))==(10 if o=='imports' else 12)
for lang in ['', '-ar']:
 html=Path(s+lang+'.html').read_text()
 assert 'citation_doi' not in html
 assert 'ADW-0029-2022' in html
 assert 'citation_pdf_url' in html
 assert ET.parse(s+'-graphical-abstract'+lang+'.svg').getroot().tag.endswith('svg')
 for x in r:
  assert '<td dir="ltr">'+x['reported']+'</td>' in html
print('200 evidence cells; 100 identical point estimates across inference variants; 22 changes in reported significance categories; bilingual metadata and SVG verified.')
