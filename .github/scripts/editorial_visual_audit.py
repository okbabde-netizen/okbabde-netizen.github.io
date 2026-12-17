import json,re
from pathlib import Path
from urllib.parse import urlparse
cat=json.loads(Path('research-catalogue.json').read_text())
wos='https://www.webofscience.com/wos/author/record/ADW-0029-2022'
def local(url):return Path(urlparse(url).path.lstrip('/'))
def jpeg_dims(b):
 assert b[:2]==bytes([255,216])
 i=2
 while i+4<len(b):
  assert b[i]==255
  while b[i]==255:i+=1
  m=b[i];i+=1
  n=int.from_bytes(b[i:i+2],'big')
  if m in (192,193,194):return int.from_bytes(b[i+5:i+7],'big'),int.from_bytes(b[i+3:i+5],'big')
  i+=n
 raise AssertionError('missing JPEG dimensions')
def raster_dims(b, mime):
 if mime=='image/png':
  assert b[:8]==b'\x89PNG\r\n\x1a\n' and b[12:16]==b'IHDR'
  return int.from_bytes(b[16:20],'big'),int.from_bytes(b[20:24],'big')
 assert mime=='image/jpeg'
 return jpeg_dims(b)
assert cat['researcher']['webOfScience']==wos
assert cat['researcher']['researcherID']=='ADW-0029-2022'
assert len({p['editorialImage']['url'] for p in cat['publications']}) == len(cat['publications']), 'Duplicate editorial images'
for p in cat['publications']:
 e=p['editorialImage']; external=urlparse(e['url']).netloc!='okbabde-netizen.github.io'
 if external:
  assert urlparse(e['url']).scheme=='https' and urlparse(e['url']).netloc=='upload.wikimedia.org'
  assert e.get('credit') and e.get('source') and e.get('license') and e.get('alt',{}).get('ar') and e.get('alt',{}).get('en')
  assert urlparse(e['localFallback']).netloc=='okbabde-netizen.github.io' and local(e['localFallback']).is_file()
  print('External contextual image: provenance metadata and local fallback verified; remote payload not checked:',p['title'])
 else:
  b=local(e['url']).read_bytes()
 mime=e.get('mimeType','image/jpeg')
 if not external and mime=='image/png':
  assert e.get('formatRationale') and len(b)<100000,(p['title'],'PNG must be justified and optimized')
 if not external: assert raster_dims(b,mime)==(1200,630)
 if not external and 'webImage' in e:
  w=e['webImage']; b=local(w['url']).read_bytes()
  assert b[:4]==b'RIFF' and b[8:12]==b'WEBP' and len(b)<100000
  if e.get('sourceDimensions') is None:
   assert e.get('sourceDimensionStatus') and e.get('socialImageResampled') is None
   print('Legacy master dimensions unverified:',p.get('doi') or p['title'])
  else:
   assert e['sourceDimensions']['width']>0 and e['sourceDimensions']['height']>0
   assert e['socialImageResampled']==(e['sourceDimensions']['width']<1200)
 for lang in ('en','ar'):
  assert local(p['graphicalAbstract'][lang]).is_file()
  v=p['interactiveEvidence'][lang]
  s=local(v).read_text()
  assert 'id="'+urlparse(v).fragment+'"' in s
  assert 'property="og:image" content="'+e['url']+'"' in s
  assert 'name="twitter:image" content="'+e['url']+'"' in s
  assert wos in s
  assert local(p['graphicalAbstract'][lang]).name in s
for home in ('index.html','ar.html','publications.html','publications-ar.html','research-resources.html','research-resources-ar.html'):
 s=Path(home).read_text()
 assert wos in s
 if home in ('index.html','ar.html','publications.html','publications-ar.html'):
  assert s.count('class="editorial-thumb"')==len(cat['publications'])
  assert all('aspect-ratio' not in tag for tag in re.findall(r'<img\b[^>]*class="editorial-thumb"[^>]*>', s)), 'Inline thumbnail geometry overrides responsive CSS'
  for p in cat['publications']:
   e=p['editorialImage']
   if urlparse(e['url']).netloc!='okbabde-netizen.github.io':
    assert e['url'] in s and str(local(e['localFallback'])) in s
   elif 'webImage' in e: assert str(local(e['webImage']['url'])) in s
   elif e.get('mimeType')=='image/png': assert str(local(e['url'])) in s
print('Dual-layer visual identity verified:',len(cat['publications']),'editorial images,',2*len(cat['publications']),'bilingual abstracts, interactive links and social metadata.')
