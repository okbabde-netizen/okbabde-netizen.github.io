// Resolve canonical authors for new article pages. Usage:
// node scripts/resolve-authors.mjs "Okba Abdellaoui" "Samiha Djedidi"
import fs from 'node:fs';
const registry=JSON.parse(fs.readFileSync(new URL('../author-registry.json',import.meta.url),'utf8'));
const normalize=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\\s+/g,' ');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function resolveAuthors(names){return names.map(name=>{const matches=registry.authors.filter(a=>[a.id,a.name.en,a.name.ar,...a.aliases].filter(Boolean).some(n=>normalize(n)===normalize(name)));if(matches.length!==1)throw new Error('Unresolved or ambiguous author: '+name);return matches[0];});}
export function authorMarkup(names,lang='en'){const a=resolveAuthors(names);return {authorRefs:a.map(x=>x.id),authors:a.map(x=>x.name.en),byline:a.map(x=>{const name=esc(x.name[lang]||x.name.en);return '<span class="scholarly-author" data-author-id="'+esc(x.id)+'">'+(x.orcid?'<a href="'+esc(x.orcid)+'" title="ORCID: '+esc(x.orcid.split('/').pop())+'">'+name+'<span class="orcid-mark" aria-hidden="true">iD</span></a>':name)+'</span>';}).join(''),citationMeta:a.map(x=>'<meta name="citation_author" content="'+esc(x.name.en)+'">'+(x.orcid?'<meta name="citation_author_orcid" content="'+esc(x.orcid)+'">':'')).join(''),schemaAuthors:a.map(x=>({'@type':'Person',name:x.name.en,alternateName:[x.name.ar,...x.aliases].filter(Boolean),...(x.orcid?{'@id':x.orcid,sameAs:x.orcid}:{})}))};}
if(process.argv.length>2){const names=process.argv.slice(2);console.log(JSON.stringify({en:authorMarkup(names,'en'),ar:authorMarkup(names,'ar')},null,2));}
