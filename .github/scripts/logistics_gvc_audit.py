import json,csv,math
from pathlib import Path
from xml.etree import ElementTree as ET
s='logistics-gvc-arab-countries'
d=json.loads(Path(s+'-evidence.json').read_text()); r=d['records']; c=list(csv.DictReader(open(s+'-evidence.csv')))
assert len(r)==len(c)==14
assert len({(x['model'],x['variable']) for x in r})==14
for x,y in zip(r,c):
 assert x['model']==y['model'] and x['variable']==y['variable'] and x['printed']==y['printed']
 a=list(map(float,x['printed'].split()))
 assert a==[x['coefficient'],x['robust_se'],x['z'],float(x['p_reported']),x['ci95_lower'],x['ci95_upper']]
 assert abs(x['coefficient']/x['robust_se']-x['z'])<.011
 assert x['ci95_lower']<=x['coefficient']<=x['ci95_upper']
 assert abs((x['ci95_upper']-x['ci95_lower'])/2-1.959964*x['robust_se'])<.00002
 for k in ['coefficient','robust_se','z','ci95_lower','ci95_upper']: assert float(y[k])==x[k]
 assert y['p_reported']==x['p_reported']
 assert x['page']==107
for m in d['derived']['models']:
 rows=[x for x in r if x['model']==m['model']]
 rho=rows[0]['coefficient'];assert 0<rho<1 and abs(m['half_life']-math.log(.5)/math.log(rho))<1e-12
 for v in m['multipliers']:
  beta=next(x['coefficient'] for x in rows if x['variable']==v['variable'])
  assert abs(v['long_run']-beta/(1-rho))<1e-12
for lang in ['', '-ar']:
 h=Path(s+lang+'.html').read_text()
 assert 'citation_doi' not in h and 'ADW-0029-2022' in h
 assert 'citation_pdf_url' in h and '256953' in h
 assert ET.parse(s+'-graphical-abstract'+lang+'.svg').getroot().tag.endswith('svg')
 for x in r:
  a=x['printed'].split()
  for v in a[:4]:assert '<td dir="ltr">'+v+'</td>' in h
  assert '<td dir="ltr">['+a[4]+', '+a[5]+']</td>' in h
print('14 published rows, 84 numerical fields, both source tables, 10 conditional multipliers, bilingual metadata and SVG verified.')
