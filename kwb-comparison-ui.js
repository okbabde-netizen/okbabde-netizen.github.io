/* Shared criterion-by-criterion journal comparison; no ranking or score. */
(function(){
'use strict';
const states=new WeakMap();
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyph='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5zM16 3v4h3M8 11h8M8 15h8M8 18h5"/></svg>';
window.KWBComparison={render(mount,list,rows,options={}){
 if(!mount)return;const ar=options.ar??document.documentElement.lang==='ar',t=(a,b)=>ar?a:b;if(kwbEnglishMode){const labels=['Journal title','ISSN / eISSN','Audit and fee status','SCImago 2025 quartile','SJR 2025','H-Index','Acceptance rate · officially reported','Time to first response · reported','Peer review period · reported','Time from acceptance to publication · reported','Submission to publication · reported (DOAJ/journal)','Peer review model','Review time · from articles (median | mean)','Time from acceptance to publication · from articles (median | mean)','Full cycle · from articles (median | mean)','Articles reviewed in the sample','Additional editorial indicators','Indicator source','Links to indicator sources and sample','Subjects','Fields','Country and publisher','DOAJ status','Indexing and verification links'];rows=rows.map((r,i)=>Array.isArray(r)?[labels[i]||r[0],r[1]]:r)}const state=states.get(mount)||{at:0};states.set(mount,state);state.at=Math.min(state.at,Math.max(0,rows.length-1));
 const slots=Array.from({length:4},(_,i)=>list[i]||null);
 mount.classList.add('kwb-compare-ui');
 mount.innerHTML=`<div class="kwb-journal-grid" aria-label="${t('المجلات المختارة','Selected journals')}">${slots.map((j,i)=>`<article class="kwb-journal-card kwb-tone-${i+1}${j?'':' kwb-empty'}"><div class="kwb-card-marker">${glyph}<b>${String(i+1).padStart(2,'0')}</b></div><span class="kwb-card-kicker">${t('المجلة','Journal')} ${i+1}</span><h3 dir="${j?'ltr':'auto'}">${safe(j?.title||t('اختر مجلة','Choose a journal'))}</h3>${j?`<small dir="ltr">${safe((j.issn||[]).join(' / '))}</small>${options.badges?options.badges(j):''}${options.actions?options.actions(j,i):''}`:`<small>${t('مساحة متاحة للمقارنة','Available comparison slot')}</small>`}</article>`).join('')}</div><p class="kwb-criteria-note">${t('اختر معيارا لعرض القيم المقابلة، أو استخدم قائمة اختيار المعيار للانتقال مباشرة. الألوان لتمييز المجلات فقط ولا تعبر عن ترتيبها.','Select a criterion, or use the criterion menu to jump directly to it. Colours identify journals only; they do not indicate rank.')}</p><label class="kwb-criterion-select"><span>${t('اختيار معيار محدد','Choose a specific criterion')}</span><select data-criterion-select aria-label="${t('اختيار معيار المقارنة','Choose comparison criterion')}"><option value="">${t('اختر معيارا','Select a criterion')}</option>${rows.map(([label],i)=>`<option value="${i}">${String(i+1).padStart(2,'0')} · ${safe(label)}</option>`).join('')}</select></label><div class="kwb-criterion-buttons" role="group" aria-label="${t('معايير المفاضلة','Comparison criteria')}">${rows.map(([label],i)=>`<button type="button" class="kwb-criterion" data-criterion="${i}" aria-pressed="${i===state.at}"><span class="kwb-criterion-no">${String(i+1).padStart(2,'0')}</span>${glyph}<span>${safe(label)}</span></button>`).join('')}</div><div class="kwb-step-bar"><button class="kwb-step" type="button" data-step="-1">${t('السابق','Previous')}</button><output class="kwb-step-count" aria-live="polite"></output><button class="kwb-step" type="button" data-step="1">${t('التالي','Next')}</button></div><section class="kwb-active-criterion" aria-live="polite"><h3></h3><div class="kwb-value-grid"></div></section>`;
 const show=()=>{const [label,fn]=rows[state.at]||['',()=> ''];mount.querySelectorAll('[data-criterion]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.criterion)===state.at)));mount.querySelector('[data-criterion-select]').value=String(state.at);mount.querySelector('.kwb-step-count').textContent=`${state.at+1} / ${rows.length}`;mount.querySelector('[data-step="-1"]').disabled=state.at===0;mount.querySelector('[data-step="1"]').disabled=state.at===rows.length-1;mount.querySelector('.kwb-active-criterion h3').textContent=label;mount.querySelector('.kwb-value-grid').innerHTML=slots.map((j,i)=>`<article class="kwb-value-card kwb-tone-${i+1}${j?'':' kwb-empty'}"><span class="kwb-value-name" dir="${j?'ltr':'auto'}">${String(i+1).padStart(2,'0')} · ${safe(j?.title||t('غير مختارة','Not selected'))}</span><div class="kwb-value">${j?fn(j):'—'}</div></article>`).join('');};
 mount.onclick=e=>{const b=e.target.closest('[data-criterion],[data-step]');if(!b||!mount.contains(b))return;state.at=b.hasAttribute('data-criterion')?Number(b.dataset.criterion):Math.max(0,Math.min(rows.length-1,state.at+Number(b.dataset.step)));show();const active=mount.querySelector('[data-criterion][aria-pressed=true]'),strip=mount.querySelector('.kwb-criterion-buttons');if(active){const a=active.getBoundingClientRect(),b=strip.getBoundingClientRect();if(a.left<b.left)strip.scrollBy({left:a.left-b.left-8,behavior:'auto'});else if(a.right>b.right)strip.scrollBy({left:a.right-b.right+8,behavior:'auto'});}};mount.onchange=e=>{if(e.target.matches('[data-criterion-select]')&&e.target.value!==''){state.at=Number(e.target.value);show();}};show();
}};

/* English locale for the standalone Scopus tools, selected by ?lang=en. */
const kwbEnglishMode=(()=>{try{return new URLSearchParams(parent.location.search).get("lang")==="en"}catch{return new URLSearchParams(location.search).get("lang")==="en"}})();
if(kwbEnglishMode){
 document.documentElement.lang="en";document.documentElement.dir="ltr";
 document.title="Scopus Diamond Open Access Journal Guide";
 const kwbEn={
 "دليل بحثي تفاعلي • وصول مفتوح ماسي • مراجعة ميدانية":"Interactive research guide • Diamond open access • Field audit",
 "دليل المجلات الماسية في سكوبيس":"Scopus Diamond Open Access Journal Guide",
 "قائمة قابلة للبحث في الاقتصاد وإدارة الأعمال والمحاسبة والعلوم الاجتماعية. تعرض حالة الرسوم والاستقبال إلى جانب الربع والتخصص وبيانات المجلة، مع فصل المجلات المجانية عن المعلقة والمستبعدة والتي تحتاج إلى استكمال التحقق.":"Searchable register of journals in economics, business, accounting and social sciences. Review fee and submission status alongside quartile, subject and journal details.",
 "إجمالي السجلات":"Total records","مجانية مؤكدة":"Confirmed fee-free","تعليق مؤقت":"Temporarily closed","تعليق مؤقت للاستقبال":"Temporarily closed to submissions","رسوم إلزامية":"Mandatory fees","متوقفة / غير نشطة":"Discontinued / inactive","تحتاج تحقق إضافي":"Further verification needed",
 "توزيع القوائم حسب المجال والحالة":"Journal records by field and audit status","المجال":"Field","الإجمالي":"Total","مستبعدة بسبب رسوم":"Excluded: fees","مستبعدة بسبب التوقف":"Excluded: discontinued","الاقتصاد وإدارة الأعمال والمحاسبة":"Economics, business and accounting","العلوم الاجتماعية":"Social sciences",
 "التوزيع حسب الربع:":"Quartile distribution:","غير مصنفة":"Unranked","تغطية المؤشرات في السجل:":"Metric coverage in the register:","معدل القبول المعلن":"Reported acceptance rate","أول استجابة":"First response","فترة التحكيم المعلنة":"Reported peer review period","النشر بعد القبول المعلن":"Reported time from acceptance to publication","إجمالي المدة المعلن":"Reported total time","التحكيم المقاس من المقالات":"Review time measured from articles","النشر بعد القبول من المقالات":"Time from acceptance to publication, measured from articles","الدورة الكلية المقاسة من المقالات":"Full cycle measured from articles",
 "تحصي الأعداد القيم المسجلة التي لا تصرح بأنها غير منشورة أو غير متاحة. تغطية المؤشر لا تعني أن المجلة تضمن هذه المدة.":"Counts include recorded values only; unreported or unavailable values are excluded. Coverage does not mean the journal guarantees a timeframe.",
 "ابحث باسم المجلة أو ISSN أو الناشر أو البلد":"Search by journal title, ISSN, publisher or country","موضوع البحث · تصنيفات SCImago":"Research subject · SCImago classifications","كل موضوعات SCImago":"All SCImago subjects","تظهر تصنيفات SCImago لـ":"SCImago classifications are available for ","اختر موضوعا لعرض المجلات المصنفة تحته.":"Choose a subject to show journals classified in it.",
 "مجال الدليل":"Guide field","كل المجالات":"All fields","حالة التدقيق":"Audit status","كل الحالات":"All statuses","الربع":"Quartile","كل الأرباع":"All quartiles","الدولة":"Country","كل الدول":"All countries",
 "السابق":"Previous","التالي":"Next","انتقل إلى المفاضلة":"Open comparison lab","العودة إلى المستكشف":"Back to explorer","مستكشف الدليل":"Journal explorer","مختبر المفاضلة":"Comparison lab",
 "حالة التدقيق والرسوم":"Audit and fee status","الربع في SCImago 2025":"SCImago 2025 quartile","معدل القبول · معلن رسميا":"Acceptance rate · officially reported","مدة أول استجابة · معلنة":"Time to first response · reported","فترة التحكيم · معلنة":"Peer review period · reported","النشر بعد القبول · معلن":"Time from acceptance to publication · reported","التقديم إلى النشر · معلن (DOAJ/المجلة)":"Submission to publication · reported (DOAJ/journal)","نموذج التحكيم":"Peer review model","مدة التحكيم · من المقالات (وسيط | متوسط)":"Review time · from articles (median | mean)","النشر بعد القبول · من المقالات (وسيط | متوسط)":"Time from acceptance to publication · from articles (median | mean)","الدورة الكلية · من المقالات (وسيط | متوسط)":"Full cycle · from articles (median | mean)","عينة المقالات المفحوصة":"Articles reviewed in the sample","مؤشرات تحريرية إضافية":"Additional editorial indicators","مصدر المؤشرات":"Indicator source","روابط مصادر المؤشرات والعينة":"Links to indicator sources and sample","التخصصات":"Subjects","المجالات":"Fields","الدولة والناشر":"Country and publisher","حالة DOAJ":"DOAJ status","روابط الفهرسة والتحقق":"Indexing and verification links","غير مسجل في الملف المرفق":"Not recorded in the supplied file","غير متاحة":"Not available","الموقع الرسمي":"Official journal website","مرجع الرسوم والسياسات":"Fee and policy reference","سجل DOAJ":"DOAJ record","سجل Scopus":"Scopus record","سجل SCImago":"SCImago record","لا يوجد رابط مصدر مباشر مسجل":"No direct source link recorded","لم يرفق رابط مباشر للمجلة في المصدر المتاح":"No direct journal link was included in the available source",
 "مؤشرات القبول والتحكيم والنشر":"Acceptance, review and publication indicators","إفصاحات رسمية":"Official disclosures","قياس من تواريخ المقالات المنشورة":"Measurements from published article dates","روابط المصدر والعينة:":"Source and sample links:","قيد أو توصيف وارد بالقائمة:":"Source-list note:","التخصصات:":"Subjects:","حالة DOAJ كما وردت:":"DOAJ status as reported:",
 "إزالة من المفاضلة":"Remove from comparison","إضافة":"Add","إزالة":"Remove","من المفاضلة":"from comparison","إلى المفاضلة":"to comparison","مختارة للمفاضلة":"Selected for comparison","اختر للمفاضلة":"Select for comparison","يمكن اختيار أربع مجلات كحد أقصى للمفاضلة.":"You can compare up to four journals.","لا توجد نتائج مطابقة. جرّب تغيير عبارة البحث أو المرشحات.":"No matching results. Try changing the search term or filters.",
 "منهجية القراءة وحدود البيانات":"How to read the data and its limits","تستند التصنيفات إلى القوائم المدققة المرفقة، التي جمعت بيانات SCImago 2025 ومراجعة الرسوم وحالة الاستقبال. حالات الدليل الخمس هي: مجانية مؤكدة، تعليق مؤقت للاستقبال، رسوم إلزامية، توقف أو عدم نشاط، وتحتاج تحقق إضافي.":"Classifications use the supplied audited lists, combining SCImago 2025 data with fee and submission-status checks. The five statuses are confirmed fee-free, temporarily closed, fees, discontinued or inactive, and further verification needed.",
 "تغير سياسات الرسوم أو فتح الاستقبال قد يحدث بعد تاريخ التدقيق. راجع موقع المجلة وصفحة الرسوم قبل الإرسال. رابط الموقع أو سجل الفهرس لا يعادل رابط صفحة الرسوم التي استند إليها التحقق.":"Fee policies and submission availability may change after the audit date. Check the journal website and fee policy before submitting. A journal website or index record is not a substitute for the fee-policy page used for verification.",
 "نسخة تفاعلية مستقلة قابلة للتحديث من ملفات التدقيق • بيانات الترتيب الربعي مأخوذة من SCImago 2025":"Standalone interactive edition, updated from the audit files • Quartile data are from SCImago 2025",
 "المجلة":"Journal","اختر مجلة":"Choose a journal","مساحة متاحة للمقارنة":"Available comparison slot","اختر معيارا":"Choose a criterion","رشّح المجلات، أضف ما يصل إلى أربع مجلات، ثم قارن حالة التدقيق وبياناتها المسجلة وروابط التحقق.":"Filter journals, add up to four titles, then compare audit status, recorded indicators and verification links.","أضف حتى أربع مجلات لمقارنة المؤشرات المتاحة. افصل المختبر بين الإفصاحات الرسمية والقياسات المحسوبة من تواريخ المقالات، ويعرض المصدر والعينة عند توفرهما. لا تمثل المؤشرات ترتيبا لجودة المجلات.":"Add up to four journals to compare available indicators. Official disclosures are kept separate from measurements calculated from article dates. Sources and samples are shown where available. These indicators do not rank journal quality.","اختر معيارا لعرض القيم المقابلة، أو استخدم قائمة اختيار المعيار للانتقال مباشرة. الألوان لتمييز المجلات فقط ولا تعبر عن ترتيبها.":"Choose a criterion to display its values, or use the menu to jump to a specific criterion. Colours distinguish journals and do not indicate rank.",
 "اختيار معيار محدد":"Choose a specific criterion","اختيار معيار المقارنة":"Choose comparison criterion"
 };
 const kwbParts={"لا يفرض أي رسوم":"charges no fees","لا تفرض أي رسوم":"charges no fees","لا توجد أي رسوم":"No fees are charged","مجانية بالكامل":"fully fee-free","مجانية تماما":"fully fee-free","مجاني تماما":"fully fee-free","بدون أي رسوم":"with no fees","دون أي رسوم":"with no fees","بدون رسوم":"with no fees","دون رسوم":"with no fees","رسوم معالجة":"processing fees","رسوم نشر":"publication fees","رسوم تقديم":"submission fees","رسوم إلزامية":"mandatory fees","مفهرسة في DOAJ":"listed in DOAJ","مؤكدة في DOAJ":"confirmed in DOAJ"};
 function kwbTranslateText(value){
  const original=String(value||""),trimmed=original.trim();
  if(Object.prototype.hasOwnProperty.call(kwbEn,trimmed))return kwbEn[trimmed];
  let s=trimmed.replace(/^يعرض\s+([\d,]+)\s+من\s+([\d,]+)\s+مجلة$/,"Showing $1 of $2 journals").replace(/^صفحة\s+([\d,]+)\s+من\s+([\d,]+)$/,"Page $1 of $2").replace(/^مصدر مؤشر (\d+)$/,"Indicator source $1").replace(/^مقال\/عدد العينة (\d+)$/,"Sample article/issue $1");
  const subject=s.match(/^.+ — (.+) \(([\d,]+)\)$/);if(subject)return subject[1]+" ("+subject[2]+")";
  for(const pair of Object.entries(kwbParts))s=s.split(pair[0]).join(pair[1]);
  if(/[؀-ۿ]/.test(s))return "Journal-specific details are available in the linked verification sources.";
  return s;
 }
 function kwbTranslateNode(node){
  if(node.nodeType===Node.TEXT_NODE){const after=kwbTranslateText(node.nodeValue);if(after!==node.nodeValue)node.nodeValue=after;return}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  for(const attr of ["placeholder","aria-label","title"]){const value=node.getAttribute(attr);if(value){const after=kwbTranslateText(value);if(after!==value)node.setAttribute(attr,after)}}
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),items=[];while(walker.nextNode())items.push(walker.currentNode);for(const item of items)kwbTranslateNode(item);
 }
 function kwbTranslateTree(root){if(root.nodeType===Node.TEXT_NODE){kwbTranslateNode(root);return}kwbTranslateNode(root);if(root.querySelectorAll)root.querySelectorAll("*").forEach(kwbTranslateNode)}
 function kwbFixSummary(){
  if(!kwbEnglishMode)return;
  const q=document.getElementById("quartileSummary"),qText="Quartile distribution: Q1: 423 • Q2: 614 • Q3: 630 • Q4: 401 • Unranked: 4";
  if(q&&q.textContent!==qText)q.textContent=qText;
  const m=document.getElementById("metricCoverage");
  if(m&&!m.textContent.startsWith("Metric coverage in the register:"))m.innerHTML="<strong>Metric coverage in the register:</strong> Reported acceptance rate: 171 · First response: 231 · Reported review period: 337 · Time from acceptance to publication (reported): 98 · Total time (reported): 896 · Review time measured from articles: 1,249 · Time from acceptance to publication (from articles): 600 · Full cycle measured from articles: 599. Counts include recorded values only; unreported or unavailable values are excluded. Indicator coverage does not mean a journal guarantees a timeframe.";
 }
 function kwbStartEnglish(){
  if(!document.body)return;
  const style=document.createElement("style");style.textContent='html[lang="en"] body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.75}html[lang="en"] .notes ul{padding-left:20px;padding-right:0}html[lang="en"] .notes .important{border-right:0;border-left:3px solid #d39b30}html[lang="en"] .top{text-align:left}html[lang="en"] .summary-table{direction:ltr}';document.head.appendChild(style);
  kwbTranslateTree(document.body);kwbFixSummary();
  new MutationObserver(records=>{for(const record of records){if(record.type==="characterData")kwbTranslateNode(record.target);for(const node of record.addedNodes||[])kwbTranslateTree(node)}kwbFixSummary()}).observe(document.body,{subtree:true,childList:true,characterData:true});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",kwbStartEnglish,{once:true});else kwbStartEnglish();
 if(window.KWBComparison&&typeof window.KWBComparison.render==="function"){const render=window.KWBComparison.render;window.KWBComparison.render=function(mount,list,rows,options={}){return render.call(this,mount,list,rows,{...options,ar:false})}}
}


function kwbScopusAuthorialCopy(){
 if(!document.getElementById("metricCoverage")||document.documentElement.lang!=="ar")return;
 const eyebrow=document.querySelector(".eyebrow");
 if(eyebrow)eyebrow.textContent="2026 • وصول مفتوح ماسي • دليل تفاعلي للمجلات";
 const intro=document.querySelector(".top p");
 if(intro)intro.textContent="يضم هذا الدليل سجلات 2,072 مجلة في الاقتصاد وإدارة الأعمال والمحاسبة والعلوم الاجتماعية. ويعرض حالة الرسوم والاستقبال المسجلة إلى جانب الربع والتخصص، مع روابط المجلات والفهارس ومؤشرات القبول والتحكيم والنشر.";
 const summaryTitle=document.querySelector("#areaSummary h2");
 if(summaryTitle)summaryTitle.textContent="سجلات المجلات حسب المجال وحالة الرسوم";
 const notes=document.getElementById("notes");
 if(notes){
  const paragraphs=notes.querySelectorAll("p");
  if(paragraphs[0])paragraphs[0].textContent="تستند بيانات المجلات إلى سجلات SCImago 2025، وإلى حالة الرسوم والاستقبال المثبتة في هذا الإصدار. وتندرج المجلات ضمن خمس حالات: مجانية مؤكدة، تعليق مؤقت للاستقبال، رسوم إلزامية، متوقفة أو غير نشطة، وتحتاج إلى تحقق إضافي.";
  if(paragraphs[1])paragraphs[1].textContent="يعرض هذا الإصدار المصادر المتاحة عند تاريخ اللقطة. وقد تتغير سياسات المجلات وحالة استقبالها، لذلك ينبغي الرجوع إلى السياسة السارية للمجلة قبل الإرسال.";
 }
 const footer=document.querySelector(".footer");
 if(footer)footer.textContent="لقطة البيانات: 13 ديسمبر 2026 • بيانات الأرباع: SCImago 2025";
 document.querySelectorAll("body *").forEach(n=>{
  if(n.children.length===0&&n.textContent.trim()==="تاريخ التدقيق الوارد في القوائم: 13 ديسمبر 2026")n.textContent="لقطة البيانات: 13 ديسمبر 2026";
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",kwbScopusAuthorialCopy,{once:true});else kwbScopusAuthorialCopy();

})();

