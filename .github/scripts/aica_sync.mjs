// AICA static bilingual profile generator. Run from repository root.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
function fail(message){throw Error(message)}

function escapeHTML(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}

function validate(d){
 const ensure=(v,msg)=>{if(!v)fail(msg)};
 const bilingual=(v,label)=>{ensure(v&&typeof v.en==="string"&&v.en.trim()&&typeof v.ar==="string"&&v.ar.trim(),label+" needs EN and AR")};
 const key=/^[a-z0-9][a-z0-9-]*$/;
 const types=["career","domains","methods","supervision","teaching","books","leadership","projects","engagement","collaboration"];
 ensure(/^\d{4}-\d{2}-\d{2}$/.test(d.asOf)&&!isNaN(Date.parse(d.asOf)),"Invalid asOf");
 const allIds=new Set();
 for(const k of types){
   ensure(Array.isArray(d[k])&&d[k].length>0,k+" must be a non-empty list");
   for(const item of d[k]){
     ensure(key.test(item.id)&&!allIds.has(item.id),"Missing or duplicate id in "+k+": "+item.id);allIds.add(item.id);
     bilingual(item.title,item.id);
     if(["career","supervision","teaching","books","leadership","projects","engagement"].includes(k))ensure(typeof item.source==="string"&&item.source.trim(),"Missing provenance: "+item.id);
     if(["career","supervision","leadership","projects","engagement"].includes(k)){
       ensure((k==="supervision"&&item.date===null)||(typeof item.date==="string"&&/^\d{4}(?:-\d{2})?(?:-\d{2})?(?: – \d{4}(?:-\d{2})?(?:-\d{2})?)?$/.test(item.date)),"Invalid date or precision: "+item.id)
     }
     if(["career","supervision","leadership","projects"].includes(k))ensure(typeof item.group==="string"&&/^[A-Za-z0-9-]+$/.test(item.group),"Invalid group: "+item.id);
     if(k==="career")ensure(["career","education"].includes(item.group),"Unexpected career group");
     if(k==="supervision")ensure(item.group==="doctoral","Unexpected supervision group");
     if(["domains","collaboration"].includes(k))bilingual(item.question,item.id+" question");
     if(k==="collaboration")bilingual(item.output,item.id+" output");
     if(["teaching","engagement"].includes(k))bilingual(item.detail,item.id+" detail");
     if(k==="methods")ensure(typeof item.detail==="string"&&item.detail.trim(),"Missing method labels");
     if(k==="books"){
       ensure(Number.isInteger(item.year)&&item.year>=1900&&item.year<=Number(d.asOf.slice(0,4)),"Invalid book year");
       if(item.detail&&typeof item.detail!=="string")bilingual(item.detail,item.id+" detail");
       if(item.url)ensure(/^https:\/\/[a-z0-9.-]+(?:\/[^\s"<>]*)?$/i.test(item.url),"Invalid book URL");
     }
     if(["domains","methods","engagement"].includes(k)){
       ensure(Array.isArray(item.works)&&new Set(item.works).size===item.works.length,"Duplicate/missing works: "+item.id);
       for(const id of item.works)ensure(Object.hasOwn(d.researchReferences,id),"Unknown research reference "+id)
     }
   }
 }
 const urls=new Set();
 for(const [id,r] of Object.entries(d.researchReferences)){
   ensure(key.test(id),"Invalid reference id "+id);
   ensure(typeof r.titleEn==="string"&&r.titleEn.trim()&&typeof r.titleAr==="string"&&r.titleAr.trim(),"Missing bilingual title "+id);
   ensure(Number.isInteger(r.year)&&r.year>=1900&&r.year<=Number(d.asOf.slice(0,4)),"Invalid reference year "+id);
   ensure(typeof r.source==="string"&&r.source.trim(),"Missing research provenance "+id);
   for(const url of [r.urlEn,r.urlAr]){
     ensure(/^https:\/\/okbabde-netizen\.github\.io\/[a-z0-9-]+\.html$/.test(url)&&!urls.has(url),"Invalid or duplicate internal URL "+url);urls.add(url);
   }
   ensure(d.domains.some(x=>x.works.includes(id)),"Unclassified research reference "+id);
 }
 for(const x of d.collaboration)ensure(x.domain==="methods"||d.domains.some(y=>y.id===x.domain),"Unknown collaboration domain "+x.domain);
}

function render(html,d,lang){
 const ar=lang==="ar",E=escapeHTML,L=v=>E(v[lang]),label=(a,b)=>ar?b:a;
 const date=x=>`<bdi class="ap-date">${E(x??label("Defense date not recorded","تاريخ المناقشة غير مدون"))}</bdi>`;
 const works=(ids,summary)=>ids.length?`<details class="ap-detail"><summary>${E(summary)}</summary><ul class="ap-works">${ids.map(id=>{const r=d.researchReferences[id];return `<li><a href="${E(ar?r.urlAr:r.urlEn)}">${E(ar?r.titleAr:r.titleEn)}</a> <small><bdi>${r.year}</bdi></small></li>`}).join("")}</ul></details>`:"";
 const timeline=xs=>`<ol class="ap-timeline">${xs.map(x=>`<li data-kind="${E(x.group)}">${date(x.date)}<span>${L(x.title)}</span></li>`).join("")}</ol>`;
 const card=(inner,id)=>`<article class="ap-card"${id?` id="${E(id)}"`:""}>${inner}</article>`;
 function section(id,fn){
   const start=`<section class="ap-section" id="${id}">`,i=html.indexOf(start),j=html.indexOf("</section>",i);
   if(i<0||j<0||html.indexOf(start,i+1)>=0)fail("Unexpected section "+id);
   const original=html.slice(i,j);
   html=html.slice(0,i)+fn(original)+html.slice(j);
 }
 function lists(s,xs){
   let i=0;const out=s.replace(/<ol class="ap-timeline">[\s\S]*?<\/ol>/g,()=>{if(i>=xs.length)fail("Too many timeline blocks");return timeline(xs[i++])});
   if(i!==xs.length)fail("Missing timeline block");return out;
 }
 function cards(s,replacement){
   const matches=[...s.matchAll(/<article class="ap-card"[^>]*>[\s\S]*?<\/article>/g)];
   if(!matches.length)fail("Missing card region");
   const i=matches[0].index,last=matches[matches.length-1],j=last.index+last[0].length;
   if(s.slice(i,j)!==matches.map(x=>x[0]).join(""))fail("Unexpected content between cards");
   return s.slice(0,i)+replacement.join("")+s.slice(j);
 }
 function one(s,re,replacement){const matches=[...s.matchAll(new RegExp(re.source,"g"))];if(matches.length!==1)fail("Expected exactly one block: "+re.source);return s.replace(re,()=>replacement)}
 section("career",s=>lists(s,[d.career.filter(x=>x.group==="education"),d.career.filter(x=>x.group==="career")]));
 section("research",s=>{
   s=one(s,/<div><h2>[^<]+<\/h2><p>[^<]+<\/p><\/div>/,`<div><h2>${label("Research agenda","المسار البحثي والإسهام العلمي")}</h2><p>${label("Connected research directions, organised around questions rather than a list of disciplines.","مسارات مترابطة، تنتظم حول الإشكاليات البحثية لا مجرد قائمة تخصصات.")}</p></div>`);
   return cards(s,d.domains.map((x,i)=>card(`<span class="ap-kicker">${String(i+1).padStart(2,"0")}</span><h3>${L(x.title)}</h3><p>${L(x.question)}</p>${works(x.works,label("Selected research","دراسات مختارة"))}`,"domain-"+x.id)));
 });
 section("methods",s=>cards(s,d.methods.map(x=>card(`<h3>${L(x.title)}</h3><p class="ap-method" dir="ltr">${E(x.detail)}</p>${works(x.works,label("Evidence & applications","الأدلة والتطبيقات"))}`))));
 section("training",s=>{
   s=cards(s,d.teaching.map(x=>card(`<h3>${L(x.title)}</h3><p>${L(x.detail)}</p>`)));
   s=one(s,/<ul class="ap-records">[\s\S]*?<\/ul>/,`<ul class="ap-records">${d.books.map(x=>{const t=L(x.title),title=x.url?`<a href="${E(x.url)}">${t}</a>`:t;return `<li>${date(x.year)}<strong>${title}</strong>${x.detail?`<p>${typeof x.detail==="string"?E(x.detail):L(x.detail)}</p>`:""}</li>`}).join("")}</ul>`);
   const count=d.supervision.length,dated=d.supervision.filter(x=>x.date!==null).length;
   s=one(s,/<h3>(?:Doctoral supervision|الإشراف على الدكتوراه)<\/h3><p>[^<]+<\/p>/,`<h3>${label("Doctoral supervision","الإشراف على الدكتوراه")}</h3><p>${label(`The selected academic record contains ${count} doctoral supervision topics, of which ${dated} have recorded defense dates.`,`يتضمن السجل الأكاديمي المختار ${count} موضوعات مؤطرة في الدكتوراه، منها ${dated} بتواريخ مناقشة مدونة.`)}</p>`);
   return lists(s,[d.supervision]);
 });
 section("service",s=>lists(s,[d.leadership,d.projects]));
 section("engagement",s=>cards(s,d.engagement.map(x=>card(`${date(x.date)}<h3>${L(x.title)}</h3><p>${L(x.detail)}</p>${works(x.works,label("Related publications","الأعمال المرتبطة"))}`))));
 section("collaboration",s=>cards(s,d.collaboration.map(x=>card(`<h3>${L(x.title)}</h3><p>${L(x.question)}</p><p class="ap-output">${L(x.output)}</p><a href="#${x.domain==="methods"?"methods":"domain-"+E(x.domain)}">${label("Related expertise","الخبرة المرتبطة")}</a>`))));
 const last=`<p class="ap-updated">${label("Academic record updated","آخر تحديث للسجل الأكاديمي")}: <time datetime="${E(d.asOf)}">${E(d.asOf)}</time></p>`;
 if(html.includes('class="ap-updated"'))html=one(html,/<p class="ap-updated">[\s\S]*?<\/p>/,last);
 else html=one(html,/<footer class="ap-provenance">/,`<footer class="ap-provenance">${last}`);
 return html;
}

function selfTest(d,en,ar){
 const test=JSON.parse(JSON.stringify(d)),id="test-record-not-published";
 test.supervision.push({id,date:null,title:{en:"Temporary test topic",ar:"موضوع اختبار مؤقت"},group:"doctoral",source:"Test fixture only"});
 validate(test);
 for(const [html,lang] of [[en,"en"],[ar,"ar"]]){
   const output=render(html,test,lang);
   if(!output.includes(lang==="en"?"Temporary test topic":"موضوع اختبار مؤقت"))fail("New record failed to render");
   if(render(output,test,lang)!==output)fail("Render not idempotent");
 }
 test.supervision.push(test.supervision[0]);let rejected=false;try{validate(test)}catch{rejected=true}if(!rejected)fail("Duplicate test record not rejected");
}
const d=JSON.parse(readFileSync('academic-profile-data.json','utf8'));
validate(d);
for(const r of Object.values(d.researchReferences))for(const url of [r.urlEn,r.urlAr])if(!existsSync(new URL(url).pathname.slice(1)))fail("Missing research page: "+url);
const en=readFileSync('academic-profile.html','utf8'),ar=readFileSync('academic-profile-ar.html','utf8');
selfTest(d,en,ar);
for(const [path,html,lang] of [['academic-profile.html',en,'en'],['academic-profile-ar.html',ar,'ar']]){
 const next=render(html,d,lang);
 if(process.argv.includes('--check')){if(next!==html)fail(path+' is stale; run node .github/scripts/aica_sync.mjs');}
 else if(next!==html)writeFileSync(path,next);
}
console.log('AICA bilingual records, references, incremental update and generated HTML verified');
