const fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readFileSync('article-reading.js','utf8'), records=JSON.parse(js.match(/const records=(\{.*?\});\nconst slug=/s)[1]);
const topics=JSON.parse(fs.readFileSync('research-topics.json')),manifest=JSON.parse(fs.readFileSync('research-pdf-archive.json'));
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const icons={copy:['M8 8h12v12H8z','M16 8V4H4v12h4'],external:['M14 3h7v7','M21 3l-9 9','M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5'],pdf:['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z','M14 2v6h6','M12 11v7','M9 15l3 3 3-3'],archive:['M3 4h18v4H3z','M5 8v12h14V8','M10 12h4']};
const svg=k=>'<svg viewBox="0 0 24 24" class="access-icon" aria-hidden="true">'+icons[k].map(d=>'<path d="'+d+'"></path>').join('')+'</svg>';
const norm=s=>s.replace(/&amp;/g,'&').replace(/\/$/,'');
let count=0,doiCount=0;
for(const p of topics.publications)for(const file of [p.en,p.ar]){
 const slug=p.en.replace(/\.html$/,''),d=records[slug],ar=file.endsWith('-ar.html'),t=(en,arabic)=>ar?arabic:en;
 assert.ok(d,'Missing config: '+file);
 let h=fs.readFileSync(file,'utf8');
 // Remove a previously generated bar, for deterministic re-runs.
 h=h.replace(/<nav\b[^>]*id="article-access"[^>]*>[\s\S]*?<\/nav>\s*/g,'');
 const pub=/<p\b[^>]*class="[^"]*\bscholarly-publication\b[^"]*"[^>]*>[\s\S]*?<\/p>/.exec(h);
 assert.ok(pub,'Missing publication header: '+file);
 const end=pub.index+pub[0].length;
 const rest=h.slice(end),layout=/<(?:div|section)\b[^>]*class="[^"]*\barticle-layout\b[^"]*"[^>]*>/.exec(rest);
 assert.ok(layout,'Missing article layout: '+file);
 let tail=rest.slice(0,layout.index);
 const dup=new Set([...d.old,d.publisher,d.pdf,d.other?.url,d.doi?'https://doi.org/'+d.doi:null].filter(Boolean).map(norm));
 // Remove duplicate access anchors in the masthead only; preserve all research and navigation links.
 tail=tail.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>(?:\s*[·|•]\s*)?/gi,(full,attrs,body)=>{
  const url=attrs.match(/\bhref=["']([^"']+)["']/i)?.[1];
  if((url&&dup.has(norm(url)))||/\bclass=["'][^"']*\bscholarly-doi\b/.test(attrs))return '';
  return full;
 });
 tail=tail.replace(/<p\b[^>]*>[\s·|•]*<\/p>/g,'').replace(/<div\b[^>]*class="[^"]*\baction-group\b[^"]*"[^>]*>[\s·|•]*<\/div>/g,'');
 // Remove separator-only text immediately adjacent to masthead container boundaries.
 tail=tail.replace(/(<(?:p|div)\b[^>]*>)\s*[·|•]\s*/g,'$1').replace(/\s*[·|•]\s*(<\/(?:p|div)>)/g,'$1').replace(/^\s*[·|•]\s*/,'');
 const a=(url,label,role,k,format,extra='')=>'<a class="access-link" href="'+escape(url)+'" data-role="'+role+'"'+extra+'>'+svg(k)+'<span>'+escape(label)+'</span>'+(format?'<span class="access-format">'+format+'</span>':'')+'</a>';
 let bar='<nav class="article-access" id="article-access" aria-label="'+t('Publication identifiers and full text','معرف المقال والوصول إلى النص الكامل')+'">';
 if(d.doi){doiCount++;bar+='<div class="access-identifier"><div class="doi-chip" dir="ltr"><a class="access-doi" href="https://doi.org/'+escape(d.doi)+'" dir="ltr" aria-label="'+escape(t('Open DOI ','فتح معرف DOI ')+d.doi)+'"><strong>DOI</strong><bdi class="doi-chip-value">'+escape(d.doi)+'</bdi></a><button type="button" class="doi-chip-copy" data-copy-doi="'+escape(d.doi)+'" title="'+t('Copy DOI','نسخ DOI')+'" aria-label="'+t('Copy DOI','نسخ DOI')+'" hidden>'+svg('copy')+'</button></div><span class="doi-copy-status" role="status" aria-live="polite"></span></div>';}
 bar+='<div class="access-actions">'+a(d.publisher,t(d.kind==='conferenceManuscript'?'Conference record':d.kind==='archive'?'Publisher archive':'Publisher page',d.kind==='conferenceManuscript'?'سجل المؤتمر':d.kind==='archive'?'أرشيف الناشر':'صفحة الناشر'),'publisher','external');
 if(d.pdf)bar+=a(d.pdf,d.kind==='abstract'?t('Official abstract','الملخص الرسمي'):t('Publisher PDF','تحميل من الناشر'),'publisher-pdf','pdf','PDF');
 if(d.other){const o=d.other;bar+=a(o.url,o.kind==='externalPdf'?t('Full text · ','النص الكامل · ')+o.label:o.kind==='fullPaper'?t('Full paper · ','البحث الكامل · ')+o.label:t('Bibliographic record','السجل الببليوغرافي'),'external-copy',o.kind==='externalPdf'?'pdf':'external',o.kind==='externalPdf'?'PDF':'');}
 const f=manifest.files[slug];
 if(f){assert.ok(fs.existsSync(f.path));bar+=a(f.path,t('Repository PDF','تحميل من المستودع'),'repository-pdf','archive','PDF',' download="'+escape(slug+'.pdf')+'" title="'+escape(t('Archived unmodified version · ','نسخة مؤرشفة دون تعديل · ')+f.license)+'"');}
 else bar+='<span class="access-unavailable" data-role="repository-status">'+svg('archive')+'<span>'+t('Repository copy unavailable','نسخة المستودع غير متاحة')+'</span></span>';
 bar+='</div>';
 const note=d.kind==='abstract'?t('The publisher file contains the conference abstract; the full paper has a separate access page.','يتضمن ملف الناشر ملخص المؤتمر؛ وللبحث الكامل صفحة وصول مستقلة.'):d.kind==='archive'?t('Consult the journal archive for the published issue.','يمكن الرجوع إلى أرشيف المجلة للوصول إلى العدد المنشور.'):d.kind==='conferenceManuscript'?t('The supplied DOI links to the deposit record; consult the conference record for event details.','يربط DOI المقدم بسجل الإيداع، ويربط سجل المؤتمر بتفاصيل الفعالية.'):!d.pdf?t('Full text is available through the linked external source; use the publisher page for official access.','يتاح النص الكامل عبر المصدر الخارجي المبين؛ وتتيح صفحة الناشر الوصول الرسمي.'):'';
 if(note)bar+='<p class="access-note">'+note+'</p>';
 bar+='</nav>';
 h=h.slice(0,end)+'\n'+bar+'\n'+tail+rest.slice(layout.index);
 // Force refresh of shared assets; static DOI links remain functional without JavaScript.
 h=h.replace(/href="academic-research-v3\.css(?:\?[^"]*)?"/g,'href="academic-research-v3.css?v=20261213-doi-chip"').replace(/src="article-reading\.js(?:\?[^"]*)?"/g,'src="article-reading.js?v=20261213-doi-chip"');
 assert.ok(h.includes('academic-research-v3.css?v=20261213-doi-chip')&&h.includes('article-reading.js?v=20261213-doi-chip'),file);
 assert.equal((h.match(/id="article-access"/g)||[]).length,1,file);
 fs.writeFileSync(file,h);count++;
}
console.log(JSON.stringify({pages:count,doiPages:doiCount,archive:Object.keys(manifest.files).length}));
