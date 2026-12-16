/* Arabic authorial copy for the Scopus journal guide. */
(function(){
"use strict";
if(document.documentElement.lang!=="ar")return;
function applyAuthorialCopy(){
 if(!document.getElementById("metricCoverage"))return;
 const eyebrow=document.querySelector(".eyebrow");
 if(eyebrow)eyebrow.textContent="2026 • وصول مفتوح ماسي • دليل تفاعلي للمجلات";
 const intro=document.querySelector(".top p");
 if(intro)intro.textContent="يضم هذا الدليل سجلات 2,072 مجلة في الاقتصاد وإدارة الأعمال والمحاسبة والعلوم الاجتماعية. ويعرض حالة الرسوم والاستقبال المسجلة إلى جانب الربع والتخصص، مع روابط المجلات والفهارس ومؤشرات القبول والتحكيم والنشر.";
 const summaryTitle=document.querySelector("#areaSummary h2");
 if(summaryTitle&&summaryTitle.textContent!=="سجلات المجلات حسب المجال وحالة الرسوم")summaryTitle.textContent="سجلات المجلات حسب المجال وحالة الرسوم";
 const statusLabel=document.querySelector('label[for="status"]');
 if(statusLabel&&statusLabel.textContent.trim()!=="حالة الرسوم والاستقبال")statusLabel.textContent="حالة الرسوم والاستقبال";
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
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyAuthorialCopy,{once:true});else applyAuthorialCopy();
})();