/* English presentation layer for the Scopus guide. */
(function(){
"use strict";
window.__KWB_EN_TRANSLATED_V2__=true;
let english=false;try{english=new URLSearchParams(parent.location.search).get("lang")==="en"}catch{english=new URLSearchParams(location.search).get("lang")==="en"}
if(!english)return;
window.__KWB_EN_TRANSLATED_V2__=true;
document.documentElement.lang="en";document.documentElement.dir="ltr";
document.title="Scopus Diamond Open Access Journal Guide";
const map={
"مختبر المفاضلة • اختيار مبني على بيانات الدليل":"Comparison lab • evidence-based selection",
"مختبر المفاضلة بين المجلات":"Journal comparison lab",
"رشّح المجلات، أضف ما يصل إلى أربع مجلات، ثم قارن حالة التدقيق وبياناتها المسجلة وروابط التحقق.":"Filter journals, add up to four titles, then compare recorded fee status, editorial indicators and sources.",
"أضف حتى أربع مجلات لمقارنة المؤشرات المتاحة. افصل المختبر بين الإفصاحات الرسمية والقياسات المحسوبة من تواريخ المقالات، ويعرض المصدر والعينة عند توفرهما. لا تمثل المؤشرات ترتيبا لجودة المجلات.":"Add up to four journals to compare available indicators. The lab distinguishes official disclosures from measurements calculated from article dates, and shows the source and sample when available. The indicators do not rank journal quality.",
"إزالة من المقارنة":"Remove from comparison",
"إضافة إلى المقارنة":"Add to comparison",
"اختر معيارا":"Select a criterion",
"اسم المجلة":"Journal title",
"حالة التدقيق والرسوم":"Recorded fee status",
"الربع في SCImago 2025":"SCImago 2025 quartile",
"معدل القبول · معلن رسميا":"Acceptance rate · officially reported",
"مدة أول استجابة · معلنة":"Time to first response · reported",
"فترة التحكيم · معلنة":"Peer review period · reported",
"النشر بعد القبول · معلن":"Time from acceptance to publication · reported",
"التقديم إلى النشر · معلن (DOAJ/المجلة)":"Submission to publication · reported (DOAJ/journal)",
"نموذج التحكيم":"Peer review model",
"مدة التحكيم · من المقالات (وسيط | متوسط)":"Review time · from articles (median | mean)",
"النشر بعد القبول · من المقالات (وسيط | متوسط)":"Time from acceptance to publication · from articles (median | mean)",
"الدورة الكلية · من المقالات (وسيط | متوسط)":"Full cycle · from articles (median | mean)",
"عينة المقالات المفحوصة":"Articles reviewed in the sample",
"مؤشرات تحريرية إضافية":"Additional editorial indicators",
"مصدر المؤشرات":"Indicator source",
"روابط مصادر المؤشرات والعينة":"Links to indicator sources and sample",
"اسم المجلة":"Journal title",
"الربع في SCImago 2025":"SCImago 2025 quartile",
"التخصصات":"Subjects",
"المجالات":"Fields",
"الدولة والناشر":"Country and publisher",
"حالة DOAJ":"DOAJ status",
"روابط الفهرسة والتحقق":"Indexing and verification links",

"دليل بحثي تفاعلي • وصول مفتوح ماسي • مراجعة ميدانية":"Scopus Diamond Open Access Journal Guide • 2026 edition",
"دليل المجلات الماسية في سكوبيس":"Scopus Diamond Open Access Journal Guide",
"قائمة قابلة للبحث في الاقتصاد وإدارة الأعمال والمحاسبة والعلوم الاجتماعية. تعرض حالة الرسوم والاستقبال إلى جانب الربع والتخصص وبيانات المجلة، مع فصل المجلات المجانية عن المعلقة والمستبعدة والتي تحتاج إلى استكمال التحقق.":"This guide presents the journals listed in the source files for economics, business, accounting and social sciences. It records fee and submission status alongside quartile, subject and journal information.",
"إجمالي السجلات":"Total records","مجانية مؤكدة":"Confirmed fee-free","تعليق مؤقت":"Temporarily closed","تعليق مؤقت للاستقبال":"Temporarily closed to submissions","رسوم إلزامية":"Mandatory fees","متوقفة / غير نشطة":"Discontinued / inactive","تحتاج تحقق إضافي":"Further verification needed",
"توزيع القوائم حسب المجال والحالة":"Journal records by field and recorded fee status","المجال":"Field","الإجمالي":"Total","مستبعدة بسبب رسوم":"Excluded: fees","مستبعدة بسبب التوقف":"Excluded: discontinued","الاقتصاد وإدارة الأعمال والمحاسبة":"Economics, business and accounting","العلوم الاجتماعية":"Social sciences",
"التوزيع حسب الربع:":"Quartile distribution:","غير مصنفة":"Unranked","تغطية المؤشرات في السجل:":"Metric coverage in the register:","معدل القبول المعلن":"Reported acceptance rate","أول استجابة":"First response","فترة التحكيم المعلنة":"Reported peer review period","النشر بعد القبول المعلن":"Reported time from acceptance to publication","إجمالي المدة المعلن":"Reported total time","التحكيم المقاس من المقالات":"Review time measured from articles","النشر بعد القبول من المقالات":"Time from acceptance to publication, measured from articles","الدورة الكلية المقاسة من المقالات":"Full cycle measured from articles",
"تحصي الأعداد القيم المسجلة التي لا تصرح بأنها غير منشورة أو غير متاحة. تغطية المؤشر لا تعني أن المجلة تضمن هذه المدة.":"Counts include recorded values only; unreported or unavailable values are excluded. Coverage does not mean the journal guarantees a timeframe.",
"ابحث باسم المجلة أو ISSN أو الناشر أو البلد":"Search by journal title, ISSN, publisher or country","موضوع البحث · تصنيفات SCImago":"Research subject · SCImago classifications","كل موضوعات SCImago":"All SCImago subjects","تظهر تصنيفات SCImago لـ":"SCImago classifications are available for ","اختر موضوعا لعرض المجلات المصنفة تحته.":"Choose a subject to show journals classified in it.",
"مجال الدليل":"Guide field","كل المجالات":"All fields","حالة التدقيق":"Recorded fee status","كل الحالات":"All statuses","الربع":"Quartile","كل الأرباع":"All quartiles","الدولة":"Country","كل الدول":"All countries",
"السابق":"Previous","التالي":"Next","انتقل إلى المفاضلة":"Open comparison lab","العودة إلى المستكشف":"Back to explorer","مستكشف الدليل":"Journal explorer","مختبر المفاضلة":"Comparison lab",
"حالة التدقيق والرسوم":"Recorded fee status","الربع في SCImago 2025":"SCImago 2025 quartile","معدل القبول · معلن رسميا":"Acceptance rate · officially reported","مدة أول استجابة · معلنة":"Time to first response · reported","فترة التحكيم · معلنة":"Peer review period · reported","النشر بعد القبول · معلن":"Time from acceptance to publication · reported","التقديم إلى النشر · معلن (DOAJ/المجلة)":"Submission to publication · reported (DOAJ/journal)","نموذج التحكيم":"Peer review model","مدة التحكيم · من المقالات (وسيط | متوسط)":"Review time · from articles (median | mean)","النشر بعد القبول · من المقالات (وسيط | متوسط)":"Time from acceptance to publication · from articles (median | mean)","الدورة الكلية · من المقالات (وسيط | متوسط)":"Full cycle · from articles (median | mean)","عينة المقالات المفحوصة":"Articles reviewed in the sample","مؤشرات تحريرية إضافية":"Additional editorial indicators","مصدر المؤشرات":"Indicator source","روابط مصادر المؤشرات والعينة":"Links to indicator sources and sample","التخصصات":"Subjects","المجالات":"Fields","الدولة والناشر":"Country and publisher","حالة DOAJ":"DOAJ status","روابط الفهرسة والتحقق":"Indexing and verification links","غير مسجل في الملف المرفق":"Not recorded in the supplied file","غير متاحة":"Not available","الموقع الرسمي":"Official journal website","مرجع الرسوم والسياسات":"Fee and policy reference","سجل DOAJ":"DOAJ record","سجل Scopus":"Scopus record","سجل SCImago":"SCImago record","لا يوجد رابط مصدر مباشر مسجل":"No direct source link recorded","لم يرفق رابط مباشر للمجلة في المصدر المتاح":"No direct journal link was included in the available source",
"مؤشرات القبول والتحكيم والنشر":"Acceptance, review and publication indicators","إفصاحات رسمية":"Official disclosures","قياس من تواريخ المقالات المنشورة":"Measurements from published article dates","روابط المصدر والعينة:":"Source and sample links:","قيد أو توصيف وارد بالقائمة:":"Source-list note:","التخصصات:":"Subjects:","حالة DOAJ كما وردت:":"DOAJ status as reported:",
"إزالة من المفاضلة":"Remove from comparison","إضافة":"Add","إزالة":"Remove","من المفاضلة":"from comparison","إلى المفاضلة":"to comparison","مختارة للمفاضلة":"Selected for comparison","اختر للمفاضلة":"Select for comparison","يمكن اختيار أربع مجلات كحد أقصى للمفاضلة.":"You can compare up to four journals.","لا توجد نتائج مطابقة. جرّب تغيير عبارة البحث أو المرشحات.":"No matching results. Try changing the search term or filters.",
"منهجية القراءة وحدود البيانات":"How to read the data and its limits","تستند التصنيفات إلى القوائم المدققة المرفقة، التي جمعت بيانات SCImago 2025 ومراجعة الرسوم وحالة الاستقبال. حالات الدليل الخمس هي: مجانية مؤكدة، تعليق مؤقت للاستقبال، رسوم إلزامية، توقف أو عدم نشاط، وتحتاج تحقق إضافي.":"This edition organizes the journal records by SCImago 2025 quartile and the fee and submission status recorded in the source lists: confirmed fee-free, temporarily closed to submissions, mandatory fees, discontinued or inactive, and further verification needed.",
"تغير سياسات الرسوم أو فتح الاستقبال قد يحدث بعد تاريخ التدقيق. راجع موقع المجلة وصفحة الرسوم قبل الإرسال. رابط الموقع أو سجل الفهرس لا يعادل رابط صفحة الرسوم التي استند إليها التحقق.":"Fee and submission policies can change. The dated source links identify the evidence recorded for this edition; the journal’s current policy remains authoritative.",
"نسخة تفاعلية مبنية على ملفات هذا الإصدار • بيانات الترتيب الربعي مأخوذة من SCImago 2025":"Interactive edition • Quartile data from SCImago 2025",
"المجلة":"Journal","اختر مجلة":"Choose a journal","مساحة متاحة للمقارنة":"Available comparison slot","اختر معيارا":"Choose a criterion","اختر معيارا لعرض القيم المقابلة، أو استخدم قائمة اختيار المعيار للانتقال مباشرة. الألوان لتمييز المجلات فقط ولا تعبر عن ترتيبها.":"Choose a criterion to display its values, or use the menu to jump to a specific criterion. Colours distinguish journals and do not indicate rank.",
"اختيار معيار محدد":"Choose a specific criterion","اختيار معيار المقارنة":"Choose comparison criterion",
"ملخص الدليل":"Guide summary","بحث وتصفية":"Search and filters","موقع المجلة":"Journal website","المجلة 1":"Journal 1","المجلة 2":"Journal 2","المجلة 3":"Journal 3","المجلة 4":"Journal 4","اختر مجلة للمقارنة":"Select a journal to compare","مسح المقارنة":"Clear comparison","تنزيل المقارنة CSV":"Download comparison CSV","تنزيل النتائج المعروضة CSV":"Download displayed results as CSV","طباعة / حفظ PDF":"Print / save PDF","توزيع القوائم حسب المجال والحالة":"Journal records by field and recorded fee status","حالة التدقيق والرسوم":"Recorded fee status","كل الحالات":"All statuses","كل المجالات":"All fields","كل الدول":"All countries","كل الأرباع":"All quartiles","تاريخ لقطة القوائم: 13 ديسمبر 2026":"Source-list snapshot: 13 December 2026","الإصدار 1.1 • 2026-12-14":"Version 1.1 • 14 December 2026","بيانات SCImago لعام 2025":"SCImago 2025 data","المصدر كما ورد في القائمة":"Source note as recorded in the audited list","أدلة التحقق":"Verification evidence","سياسة الرسوم":"Fee policy","لا توجد نتائج مطابقة. جرّب تغيير عبارة البحث أو المرشحات.":"No matching journals. Try another search term or adjust the filters.","تظهر تصنيفات SCImago لـ":"SCImago classifications are available for ","من أصل":"of ","مجلة":"journals","تخصصات فرعية":"subject categories","مؤشر معلن":"Reported indicator","قياس تجريبي":"Empirical measurement","تواريخ الاستلام/القبول غير منشورة في المقالات":"Received/accepted dates are not published in the articles","غير منشور":"Not reported","غير متوفر":"Unavailable","لا تتوفر بيانات":"No data available","البيانات غير متاحة":"Data unavailable","لا توجد بيانات":"No data reported","غير محدد":"Not specified","غير معروف":"Unknown","بحسب الموقع الرسمي":"According to the official website","حسب الموقع الرسمي":"According to the official website","وفق الموقع الرسمي":"According to the official website","وفق صفحة المجلة":"According to the journal page","وفق سياسة المجلة":"According to the journal policy","وفق DOAJ":"According to DOAJ","مراجعة DOAJ":"DOAJ record checked","مدرج في DOAJ":"Listed in DOAJ","مفهرسة في DOAJ":"Listed in DOAJ","موجودة في DOAJ":"Listed in DOAJ","مجانية للمؤلفين":"Free for authors","مجانية بالكامل للمؤلفين":"Free of charge for authors","لا يتحمل المؤلفون أي تكاليف":"Authors incur no costs","لا يتحمل المؤلف أي تكاليف":"Authors incur no costs","لا تفرض رسوما على المؤلفين":"No fees are charged to authors","لا تفرض المجلة رسوما":"The journal charges no fees","لا تفرض رسوم نشر":"No publication fees are charged","لا توجد رسوم نشر":"No publication fees","لا توجد رسوم على المؤلفين":"No fees for authors","بدون رسوم على المؤلفين":"No fees for authors","لا رسوم على المؤلفين":"No author fees","لا توجد رسوم إلزامية":"No mandatory fees","لا تفرض رسوم تقديم":"No submission fee","لا تفرض رسوم معالجة":"No processing fee","تغطي الجامعة تكاليف النشر":"Publication costs are covered by the university","تمول الجامعة النشر":"Publication is funded by the university","بتمويل من الجامعة":"Funded by the university","بتمويل مؤسسي":"Institutionally funded","ممول من الجامعة":"Funded by the university","ممولة من الجامعة":"Funded by the university","تمولها الجامعة":"Funded by the university","تغطية كاملة من الجامعة":"Fully funded by the university","الوصول المفتوح الماسي":"Diamond open access","وصول مفتوح ماسي":"Diamond open access","تعمل بنموذج الوصول المفتوح الماسي":"Operates under a Diamond open-access model","رسوم اختيارية":"Optional fees","رسوم إلزامية":"Mandatory fees","رسوم النشر":"Publication fees","رسوم التقديم":"Submission fees","رسوم معالجة المقالات":"Article processing charges","لا تفرض أي رسوم":"charges no fees","لا يفرض أي رسوم":"charges no fees","خالية تماما من الرسوم":"entirely fee-free","خالية من الرسوم":"fee-free","مجانية تماما":"fully fee-free","مجانية بالكامل":"fully fee-free","مجانية":"fee-free","مفتوحة الوصول":"open access","نشطة في":"active in ","آخر عدد":"latest issue","آخر الأعداد":"latest issues","آخر تحديث":"last updated","تاريخ آخر مراجعة":"last review date","تاريخ التحديث":"updated on","تحديث":"updated","تم التحقق":"verified","جرى التحقق":"verified","أكدت":"confirmed","أكد":"confirmed","تؤكد":"confirms","مؤكد":"confirmed","مؤكدة":"confirmed","الناشر":"publisher","الجامعة":"university","الجمعية":"society","تمويل":"funded by","بدعم":"supported by","تدعم":"supports","ترجمة إلزامية":"mandatory translation","دون رسوم":"at no charge","رسوم معالجة إلزامية":"mandatory processing fees","رسوم إدارية":"administrative fees","لا رسوم":"no fees","رسوم":"fees"};
const parts={"لا يفرض أي رسوم":"charges no fees","لا تفرض أي رسوم":"charges no fees","لا توجد أي رسوم":"No fees are charged","مجانية بالكامل":"fully fee-free","مجانية تماما":"fully fee-free","مجاني تماما":"fully fee-free","بدون أي رسوم":"with no fees","دون أي رسوم":"with no fees","بدون رسوم":"with no fees","دون رسوم":"with no fees","رسوم معالجة":"processing fees","رسوم نشر":"publication fees","رسوم تقديم":"submission fees","رسوم إلزامية":"mandatory fees","مفهرسة في DOAJ":"listed in DOAJ","مؤكدة في DOAJ":"confirmed in DOAJ"};
const extraParts={
"المجلات المصنفة":"classified journals","المجلات المجانية":"fee-free journals","المستبعدة والمعلقة":"excluded and pending verification",
"غير مصنفة":"Unranked","الربع ":"Quartile ","معدل القبول المعلن":"Reported acceptance rate","أول استجابة":"First response","فترة التحكيم المعلنة":"Reported review period","النشر بعد القبول المعلن":"Reported time from acceptance to publication","إجمالي المدة المعلن":"Reported total time","التحكيم المقاس من المقالات":"Review time measured from articles","النشر بعد القبول من المقالات":"Time from acceptance to publication, measured from articles","الدورة الكلية المقاسة من المقالات":"Full cycle measured from articles",
"الوسيط:":"Median:","المتوسط:":"Mean:","غير منشور رسميا":"Not officially reported","غير متاح في المقالات":"Not available in the sampled articles","غير متاح":"Not available","غير مكتمل":"Incomplete","غير منشورة":"not published","تواريخ الاستلام/القبول غير منشورة في المقالات":"Received/accepted dates are not published in the sampled articles","تواريخ الاستلام/القبول غير مكتملة":"Received/accepted dates are incomplete",
"مقالة":"article","مقالات":"articles","مقالتان":"two articles","مقالان":"two articles","مقالات بحثية":"research articles","مراجعات كتب":"book reviews","الأعداد الأقدم":"earlier issues","تنشر":"published","النشر الإلكتروني":"online publication","تاريخ النشر اليومي غير محدد":"exact publication day unavailable","في ملفات PDF":"in PDF files","من الاستلام":"from submission","من التقديم":"from submission","من القبول":"from acceptance","من النشر":"from publication",
"يوما":"days","يومًا":"days","يوم":"days","أيام":"days","أسبوعا":"weeks","أسبوعًا":"weeks","أسابيع":"weeks","أسبوع":"week","شهرا":"months","شهرًا":"months","أشهر":"months","شهرين":"two months","شهر":"month","عاما":"years","عامًا":"years","سنوات":"years","عام":"year",
"حسب DOAJ":"according to DOAJ","وفق DOAJ":"according to DOAJ","سجل DOAJ":"DOAJ record","مدرجة في DOAJ":"Listed in DOAJ","مفهرسة في DOAJ":"Indexed in DOAJ","غير مدرجة في DOAJ":"Not listed in DOAJ","غير مفهرسة في DOAJ":"Not indexed in DOAJ","غير مؤكد حاليا في DOAJ":"Currently unconfirmed in DOAJ","غير متاح في DOAJ":"Unavailable in DOAJ",
"لا تفرض رسوم معالجة":"Charges no processing fees","لا تفرض أي رسوم نشر أو معالجة":"Charges no publication or processing fees","لا تفرض أي رسوم للتقديم أو التحكيم أو النشر":"Charges no submission, review or publication fees","لا تفرض رسوم تقديم أو تحكيم":"Charges no submission or review fees","بدون رسوم نشر":"with no publication fees","بدون رسوم":"with no fees","دون رسوم":"with no fees","بلا رسوم":"with no fees","مجانية بالكامل":"fully fee-free","مجانية تماما":"fully fee-free","مجانية":"fee-free","رسوم معالجة":"processing fees","رسوم إدارية":"administrative fee","رسم إداري":"administrative fee","عند مخالفة التنسيق":"if formatting requirements are not met","للأبحاث الملتزمة بالقالب":"for submissions that follow the template","الأبحاث الملتزمة بالقالب":"submissions that follow the template","بتمويل":"funded by","بدعم":"supported by","ومفهرسة في":"and indexed in","ومؤكدة في":"and confirmed in","مؤكدة في":"confirmed in","محدثة":"updated","محدث":"updated","يورو":"EUR","الناشر":"publisher","المؤلفين":"authors","على المؤلفين":"for authors","تكاليف":"costs","تكاليف النشر":"publication costs",
"تحكيم مزدوج التعمية":"Double-anonymous peer review","تحكيم أحادي التعمية":"Single-anonymous peer review","تحكيم أقران":"Peer review","غير منشور":"Not reported","رسم":"fee","رسوم":"fees","العلوم الاجتماعية":"Social sciences","الاقتصاد وإدارة الأعمال والمحاسبة":"Economics, business and accounting",
};
const completePhrases={
"Quartile distribution: Q1: 423 • Q2: 614 • Q3: 630 • Q4: 401 • غير مصنفة: 4":"Quartile distribution: Q1: 423 • Q2: 614 • Q3: 630 • Q4: 401 • Unranked: 4",
"معدل القبول المعلن: 171 · أول استجابة: 231 · فترة التحكيم المعلنة: 337 · النشر بعد القبول المعلن: 98 · إجمالي المدة المعلن: 896 · التحكيم المقاس من المقالات: 1,249 · النشر بعد القبول من المقالات: 600 · الدورة الكلية المقاسة من المقالات: 599 · تحصي الأعداد القيم المسجلة التي لا تصرح بأنها غير منشورة أو غير متاحة. تغطية المؤشر لا تعني أن المجلة تضمن هذه المدة.":"Reported acceptance rate: 171 · First response: 231 · Reported review period: 337 · Reported time from acceptance to publication: 98 · Reported total time: 896 · Review time measured from articles: 1,249 · Time from acceptance to publication, measured from articles: 600 · Full cycle measured from articles: 599. Counts include recorded values only; unreported or unavailable values are excluded. Indicator coverage does not mean the journal guarantees a timeframe.",
"تظهر تصنيفات SCImago لـ1,897 من 2,072 مجلة. اختر موضوعا لعرض المجلات المصنفة تحته.":"SCImago subjects are available for 1,897 of 2,072 journals. Select a subject to see matching journals."
};
const wordMap={"لا تفرض أي رسوم نشر أو معالجة":"No publication or processing fees","رسوم النشر":"publication fees","رسوم معالجة":"processing fees","رسوم تقديم":"submission fees","رسوم إدارية":"administrative fee","رسم إداري":"administrative fee","الأبحاث الملتزمة بالقالب":"submissions that follow the template","للأبحاث الملتزمة بالقالب":"for submissions that follow the template","عند مخالفة التنسيق":"if formatting requirements are not met","الربع":"Quartile","غير مصنفة":"Unranked","غير منشور":"not reported","غير منشورة":"not published","غير متاح":"not available","غير متاحة":"not available","تواريخ الاستلام/القبول غير منشورة في المقالات":"Received/accepted dates are not published in the articles","الوسيط":"Median","المتوسط":"Mean","يوما":"days","يوم":"day","أيام":"days","أسبوعا":"weeks","أسبوعًا":"weeks","أسابيع":"weeks","أسبوع":"week","شهرا":"months","شهرًا":"months","أشهر":"months","شهرين":"two months","شهر":"month","ديسمبر":"December","يناير":"January","فبراير":"February","مارس":"March","أبريل":"April","مايو":"May","يونيو":"June","يوليو":"July","أغسطس":"August","سبتمبر":"September","أكتوبر":"October","نوفمبر":"November","مؤكدة":"confirmed","مؤكد":"confirmed","بجامعة":"at the University of","جامعة":"University","ومفهرسة":"and indexed","مفهرسة":"indexed","وفق":"according to","حسب":"according to","بتمويل":"funded by","بدعم":"supported by","تغطي":"covers","تنص":"states","يؤكد":"confirms","الموقع":"website","الرسمية":"official","صفحة":"page","سجل":"record","المجلة":"the journal","المؤلفين":"authors","تكاليف":"costs","النشر":"publication","التقديم":"submission","التحكيم":"peer review","الأبحاث":"submissions","المقالات":"articles","الوسيط":"Median","المتوسط":"Mean","القيم":"values","الأعداد":"issues","المجلد":"volume","العدد":"issue","رسوم":"fees","نشر":"publication","معالجة":"processing","تقديم":"submission","أي":"any","في":"in","أو":"or","على":"for","دون":"without","بدون":"without","بالكامل":"fully","مجانية":"fee-free","نشطة":"active","ونشطة":"and active","وصول":"open access","مفتوح":"open access","ماسي":"Diamond","فقط":"only","حتى":"until","منذ":"since","لدى":"at","إلى":"to","مع":"with","و":"and","لا":"no","عن":"by","إضافة":"Add","انتقل":"Open","المفاضلة":"comparison","اختر":"Select","موضوعا":"a subject","منها":"of which","تقريبا":"approximately","خلال":"within","بعد":"after","قبل":"before","تواريخ":"dates","تاريخ":"date","الشهر":"month","اليوم":"day","السنة":"year","يورو":"EUR","دولار":"USD","مثال":"Example","فيينا":"Vienna","أوسترافا":"Ostrava","إشبيلية":"Seville","سالامانكا":"Salamanca","برشلونة":"Barcelona","إكستريمادورا":"Extremadura","ليوبليانا":"Ljubljana","ماساريك":"Masaryk","بوينس آيرس":"Buenos Aires","إضافة":"Add","إزالة":"Remove","مجانية بالكامل":"fully fee-free","محدثة":"updated","نشر أو معالجة":"for publication or processing","التقديم أو الترجمة أو المعالجة أو النشر":"submission, translation, processing or publication","جمعية":"Society","عن":"by","SCImago":"SCImago","تصنيفات":"classifications","تظهر":"show","مجلة":"journal","من":"of","كل":"All","موضوعات":"subjects","موضوعا":"a subject","لـ":"for","لـ":"for","التخصصات":"subjects","الربع":"Quartile","المجالات":"fields","الحالات":"statuses","الدول":"countries","الرسوم":"fees","المعلنة":"reported","المقاسة":"measured","المتاحة":"available","تصرح":"report","تضمن":"guarantees","أرقام":"figures","فقط":"only","أو":"or","أي":"any","لا":"no","يورو":"EUR","مجانية بالكامل (0 APC) بجامعة أوسترافا (محدثة يوليو 2026) ومفهرسة في DOAJ":"Fully fee-free (0 APC) at the University of Ostrava (updated July 2026) and indexed in DOAJ",
"لا تفرض رسوم معالجة (0 APC) لدى ZRC SAZU ومفهرسة في DOAJ":"No processing fees (0 APC); indexed in DOAJ by ZRC SAZU",
"لا تفرض أي رسوم نشر أو معالجة (0 APC) وفق DOAJ (أبريل 2026)":"No publication or processing fees (0 APC), according to DOAJ (April 2026)",
"مجانية (0 APC) للأبحاث الملتزمة بالقالب (رسم إداري 1,500 يورو فقط عند مخالفة التنسيق)":"Fee-free (0 APC) for submissions that follow the template; an administrative fee of EUR 1,500 applies only when formatting requirements are not met",
"وصول مفتوح عن جمعية SEAS بجامعة فيينا بدون رسوم (0 APC)":"Diamond open access by the SEAS Society at the University of Vienna, with no fees (0 APC)",
"وصول مفتوح ماسي/بلاتيني لدى SAGE بدون رسوم (0 APC) بتمويل معهد GIGA":"Diamond/Platinum open access at SAGE, with no fees (0 APC), funded by the GIGA Institute",
"تموّل ASIL وCambridge University Press النشر بالكامل بدون رسوم (0 APC؛ DOAJ مارس 2026)":"Publication is fully funded by ASIL and Cambridge University Press, with no fees (0 APC; DOAJ, March 2026)",
"الجامعة المستقلة جميع التكاليف":"the Autonomous University covers all costs",
"لا يتحمل المؤلفون أي تكاليف للمعالجة أو النشر":"Authors incur no processing or publication costs",
"لا تفرض أي رسوم للتقديم أو التحكيم أو النشر":"No submission, peer review or publication fees",
"لا توجد أي رسوم نشر":"No publication fees",
"مفهرسة في DOAJ":"indexed in DOAJ",
"ومفهرسة في DOAJ":"and indexed in DOAJ",
"مؤكدة في DOAJ":"confirmed in DOAJ",
"رسوم إدارية":"administrative fee",
"رسم إداري":"administrative fee",
"دون رسوم":"with no fees",
"بدون رسوم":"with no fees",
"بلا رسوم":"with no fees",
"تغطي":"covers",
"تكاليف":"costs",
"للمؤلفين":"for authors",
"على المؤلفين":"for authors",
"الأكاديمية":"Academy",
"العلوم":"Sciences",
"الإسباني":"Spanish",
"الأوكرانية":"Ukrainian",
"الوصول المفتوح الماسي":"Diamond open access",
"وصول مفتوح ماسي":"Diamond open access",
"وصول مفتوح":"open access",
"الماسي":"Diamond",
"بلاتيني":"Platinum",
"تموّل":"funds",
"تمول":"funds",
"النشر بالكامل":"publication in full",
"جمعية":"Society",
"معهد":"Institute",
"الأكاديمية البولندية للعلوم":"Polish Academy of Sciences",
"جامعة أوسترافا":"University of Ostrava",
"جامعة سالامانكا":"University of Salamanca",
"جامعة برشلونة المستقلة":"Autonomous University of Barcelona",
"جامعة إكستريمادورا":"University of Extremadura",
"جامعة ليوبليانا":"University of Ljubljana",
"جامعة ماساريك":"Masaryk University",
"جامعة بوينس آيرس":"University of Buenos Aires",
"جامعة فيينا":"University of Vienna",
"فيينا":"Vienna",
"أوسترافا":"Ostrava",
"إكستريمادورا":"Extremadura",
"ليوبليانا":"Ljubljana",
"سالامانكا":"Salamanca",
"برشلونة":"Barcelona",
"إشبيلية":"Seville",
"ماساريك":"Masaryk",
"بوينس آيرس":"Buenos Aires",
"التنسيق":"formatting",
"مخالفة":"failure to comply with",
"تقديم":"submission",
"التحكيم":"peer review",
"إلزامي":"mandatory",
"إلزامية":"mandatory",
"المؤلفون":"authors",
"المؤلفين":"authors",
"رسوم":"fees",
"معالجة":"processing",
"النشر":"publication",
"التقديم":"submission",
"محدثة":"updated",
"يورو":"EUR",
"فقط":"only",
"حسب":"according to",
"وفق":"according to",
"لدى":"at",
"بتمويل":"funded by",
"ومفهرسة":"and indexed",
"مفهرسة":"indexed",
"ومؤكدة":"and confirmed",
"مؤكدة":"confirmed",
"نشطة":"active",
"ونشطة":"and active",
"المجلة":"the journal",
"المؤلف":"author",
"الأبحاث":"submissions",
"يوليو":"July",
"أبريل":"April",
"مارس":"March",
"أكتوبر":"October",
"ديسمبر":"December",
"تحديث":"updated",
"مذكورة":"listed",
"حسب الموقع الرسمي":"according to the official website",
"رسوم إلزامية":"mandatory fees",
"رسوم معالجة":"processing fees",
"المؤشر":"indicator",
"التحقق":"verification",
"محتمل":"potential",
"تحتاج":"requires",
"مجانية":"fee-free",
"مفتوح":"open access",
"ماسي":"Diamond",
};
const phraseOverrides={"مجانية بالكامل (0 APC) بجامعة أوسترافا (محدثة يوليو 2026) ومفهرسة في DOAJ":"Fully fee-free (0 APC) at the University of Ostrava (updated July 2026); indexed in DOAJ","لا تفرض رسوم معالجة (0 APC) لدى ZRC SAZU ومفهرسة في DOAJ":"No processing fees (0 APC) at ZRC SAZU; indexed in DOAJ","لا تفرض أي رسوم نشر أو معالجة (0 APC) وفق DOAJ (أبريل 2026)":"No publication or processing fees (0 APC), according to DOAJ (April 2026)","مجانية (0 APC) للأبحاث الملتزمة بالقالب (رسم إداري 1,500 يورو فقط عند مخالفة التنسيق)":"Fee-free (0 APC) for submissions that follow the template; a EUR 1,500 administrative fee applies only if formatting requirements are not met","وصول مفتوح عن جمعية SEAS بجامعة فيينا بدون رسوم (0 APC)":"Diamond open access through the SEAS Society at the University of Vienna, with no fees (0 APC)","وصول مفتوح ماسي/بلاتيني لدى SAGE بدون رسوم (0 APC) بتمويل معهد GIGA":"Diamond/Platinum open access at SAGE, with no fees (0 APC), funded by the GIGA Institute","تموّل ASIL وCambridge University Press النشر بالكامل بدون رسوم (0 APC؛ DOAJ مارس 2026)":"Publication is fully funded by ASIL and Cambridge University Press, with no fees (0 APC; DOAJ, March 2026)","مجانية بالكامل (0 APC) لدى جامعة سالامانكا؛ مؤكدة في DOAJ":"Fully fee-free (0 APC) at the University of Salamanca; confirmed in DOAJ","تغطي جامعة برشلونة المستقلة جميع التكاليف بدون رسوم (0 APC)":"The Autonomous University of Barcelona covers all publication costs (0 APC)","تعمل بنموذج S2O عبر Berghahn Open Anthro بدون أي رسوم معالجة (0 APC)":"Operates under the S2O model through Berghahn Open Anthro, with no processing fees (0 APC)","مجانية تماما بدون تكاليف على المؤلفين بتمويل CSIC الإسباني ونشطة في 2026":"Fully fee-free for authors, funded by Spain's CSIC, and active in 2026","لا توجد أي رسوم نشر بجامعة إكستريمادورا؛ DOAJ ديسمبر 2025":"No publication fees at the University of Extremadura; DOAJ, December 2025","لا يتحمل المؤلفون أي تكاليف للمعالجة أو النشر (0 APC) وفق الناشر COP Madrid":"Authors incur no processing or publication costs (0 APC), according to publisher COP Madrid","مجانية بالكامل (0 APC) بجامعة برشلونة المستقلة ومؤكدة في DOAJ":"Fully fee-free (0 APC) at the Autonomous University of Barcelona; confirmed in DOAJ","مجانية بالكامل دون أي رسوم للتقديم أو الترجمة أو المعالجة أو النشر":"Fully fee-free, with no submission, translation, processing or publication fees","مجانية بالكامل (0 APC) بجامعة إشبيلية (أكتوبر 2026) ومؤكدة في DOAJ":"Fully fee-free (0 APC) at the University of Seville (October 2026); confirmed in DOAJ","مجانية بالكامل (0 APC و0 ASC) بجامعة ماساريك ومفهرسة في DOAJ":"Fully fee-free (0 APC and 0 ASC) at Masaryk University; indexed in DOAJ","خالية تماما من الرسوم (0 APC) بدعم CSIC الإسباني ومؤكدة في DOAJ":"Completely fee-free (0 APC), supported by Spain's CSIC; confirmed in DOAJ","لا تتقاضى أي رسوم مقابل النشر (0 APC) وفق صفحة التقديم الرسمية":"No publication fees (0 APC), according to the official submission page","وصول مفتوح ماسي ممولة حكوميا بالأكاديمية الوطنية الأوكرانية (0 APC)":"Government-funded Diamond open access through the National Academy of Sciences of Ukraine (0 APC)","النشر مجاني تماما دون أي رسوم (0 APC)؛ مؤكدة في DOAJ":"Publication is fully fee-free (0 APC); confirmed in DOAJ","وصول مفتوح بجامعة بوينس آيرس بدون رسوم (0 APC)؛ DOAJ أغسطس 2026":"Open access at the University of Buenos Aires, with no fees (0 APC); DOAJ, August 2026","وصول مفتوح ماسي (0 APC) تغطي UOC تكاليفها؛ DOAJ أكتوبر 2025":"Diamond open access (0 APC); costs are covered by UOC; DOAJ, October 2025","وصول مفتوح ماسي عبر Emerald بدون أي رسوم (0 APC)؛ مؤكدة في DOAJ":"Diamond open access through Emerald, with no fees (0 APC); confirmed in DOAJ","لا تفرض رسوم معالجة أو نشر (0 APC) بتمويل جامعة Nanzan":"No processing or publication fees (0 APC), funded by Nanzan University","معفاة بالكامل من رسوم APC (0$) لجميع الأبحاث المقدمة قبل 31 ديسمبر 2027 بدعم جامعة تيانجين":"Fully exempt from APCs ($0) for all submissions received before 31 December 2027, supported by Tianjin University","مجانية تماما دون أي رسوم نشر أو تقديم أو عضوية (0 APC) بجامعة ليوبليانا":"Fully fee-free, with no publication, submission or membership fees (0 APC) at the University of Ljubljana","موثقة في DOAJ بدون أي رسوم (0 APC) ونشطة في صيف 2026":"Listed in DOAJ with no fees (0 APC) and active in summer 2026","وصول مفتوح ماسي (0 APC) بجامعة إشبيلية ومفهرسة في DOAJ":"Diamond open access (0 APC) at the University of Seville; indexed in DOAJ","لا تفرض أي رسوم على المؤلفين أو القراء (ASCILITE)؛ مؤكدة في DOAJ":"No fees for authors or readers (ASCILITE); confirmed in DOAJ","لا تفرض processing fees (0 APC) لدى ZRC SAZU ومفهرسة في DOAJ":"No processing fees (0 APC) at ZRC SAZU; indexed in DOAJ","لا تفرض رسوم معالجة (0 APC) لدى ZRC SAZU ومفهرسة في DOAJ":"No processing fees (0 APC) at ZRC SAZU; indexed in DOAJ","لا تفرض أي رسوم نشر أو معالجة (0 APC) وفق DOAJ (أبريل 2026)":"No publication or processing fees (0 APC), according to DOAJ (April 2026)","لا يتحمل المؤلفون أي تكاليف للمعالجة أو النشر":"Authors incur no processing or publication costs","وصول مفتوح عن جمعية SEAS بجامعة فيينا بدون رسوم (0 APC)":"Diamond open access by the SEAS Society at the University of Vienna, with no fees (0 APC)","وصول مفتوح ماسي/بلاتيني لدى SAGE بدون رسوم (0 APC) بتمويل معهد GIGA":"Diamond/Platinum open access at SAGE, with no fees (0 APC), funded by the GIGA Institute","تموّل ASIL وCambridge University Press النشر بالكامل بدون رسوم (0 APC؛ DOAJ مارس 2026)":"Publication is fully funded by ASIL and Cambridge University Press, with no fees (0 APC; DOAJ, March 2026)","تغطي جامعة برشلونة المستقلة جميع التكاليف بدون رسوم (0 APC)":"The Autonomous University of Barcelona covers all publication costs (0 APC)","لا تفرض أي رسوم للتقديم أو التحكيم أو النشر":"No submission, peer review or publication fees","لا توجد أي رسوم نشر بجامعة إكستريمادورا؛ DOAJ ديسمبر 2025":"No publication fees at the University of Extremadura; DOAJ, December 2025","لا يتحمل المؤلفون أي تكاليف للمعالجة أو النشر (0 APC) وفق الناشر COP Madrid":"Authors incur no processing or publication costs (0 APC), according to COP Madrid","لا تتقاضى أي رسوم مقابل النشر (0 APC) وفق صفحة التقديم الرسمية":"No publication fees (0 APC), according to the official submission page","وصول مفتوح ماسي ممولة حكوميا بالأكاديمية الوطنية الأوكرانية (0 APC)":"Government-funded Diamond open access by the National Academy of Sciences of Ukraine (0 APC)","معفاة بالكامل من رسوم APC (0$) لجميع الأبحاث المقدمة قبل 31 ديسمبر 2027 بدعم جامعة تيانجين":"Fully exempt from APCs ($0) for all submissions received before 31 December 2027, supported by Tianjin University","التقديم والنشر مجانيان تماما (0 APC) بدعم جامعة James Cook":"Submission and publication are fully fee-free (0 APC), supported by James Cook University","لا تفرض أي رسوم للتقديم أو التحكيم أو النشر (الأكاديمية البولندية للعلوم)":"No submission, peer review or publication fees (Polish Academy of Sciences)"};
function translate(s){const t=String(s||"").trim().replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬،]/g,",");if(t==="Journal-specific details are available in the linked verification sources.")return "Journal record and source links.";if(Object.prototype.hasOwnProperty.call(map,t))return map[t];if(Object.prototype.hasOwnProperty.call(completePhrases,t))return completePhrases[t];if(t.startsWith("انتقل إلى المفاضلة"))return "Open comparison lab";if(t.startsWith("الإصدار ")){const v=t.match(/^الإصدار\s+([\d.]+)\s*[•·]\s*(\d{4})-(\d{2})-(\d{2})$/);if(v)return `Version ${v[1]} • ${v[2]}-${v[3]}-${v[4]}`}if(t.includes("تاريخ التدقيق الوارد في القوائم"))return t.replace("تاريخ التدقيق الوارد في القوائم:","Audit date in source lists:").replace("ديسمبر","December");if(t.startsWith("يعرض ")){const m=t.match(/^يعرض\s+([0-9٠-٩٬,]+)\s+من\s+([0-9٠-٩٬,]+)\s+مجلة$/);if(m)return `Showing ${m[1].replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬،]/g,",")} of ${m[2].replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬،]/g,",")} journals`; }if(t.startsWith("تظهر تصنيفات SCImago لـ"))return t.replace("تظهر تصنيفات SCImago لـ","SCImago subject classifications are available for ").replace(" من "," of ").replace(" مجلة. اختر موضوعا لعرض المجلات المصنفة تحته."," journals. Select a subject to display matching journals.");let v=t.replace(/^يعرض\\s+([\\d,]+)\\s+من\\s+([\\d,]+)\\s+مجلة$/,"Showing $1 of $2 journals").replace(/^صفحة\\s+([\\d,]+)\\s+من\\s+([\\d,]+)$/,"Page $1 of $2").replace(/^مصدر مؤشر (\\d+)$/,"Indicator source $1").replace(/^مقال\/عدد العينة (\\d+)$/,"Sample article/issue $1").replace(/^تاريخ التدقيق الوارد في القوائم:\\s*/,"Audit date in source lists: ").replace(/^تاريخ التدقيق:\\s*/,"Audit date: ").replace(/^المجلة (\\d+)$/,"Journal $1").replace(/^مصدر مؤشر (\\d+)$/,"Indicator source $1");const subject=v.match(/^.+ — (.+) \\(([\\d,]+)\\)$/);if(subject)return subject[1]+" ("+subject[2]+")";for(const [a,b] of Object.entries(phraseOverrides).sort((x,y)=>y[0].length-x[0].length))v=v.split(a).join(b);for(const [a,b] of Object.entries(parts))v=v.split(a).join(b);v=v.split("انتقل إلى المفاضلة").join("Open comparison lab");v=v.split("من المفاضلة").join("from comparison");v=v.split("إلى المفاضلة").join("to comparison");for(const [a,b] of Object.entries(phraseOverrides).sort((x,y)=>y[0].length-x[0].length))v=v.split(a).join(b);for(const [a,b] of Object.entries(wordMap).sort((x,y)=>y[0].length-x[0].length))v=v.split(a).join(b);for(const [a,b] of Object.entries(extraParts))v=v.split(a).join(b);for(const [a,b] of Object.entries(parts))v=v.split(a).join(b);v=v.replace(/^إضافة (.+) إلى المفاضلة$/,"Add $1 to comparison").replace(/^إزالة (.+) من المفاضلة$/,"Remove $1 from comparison").replace(/^انتقل إلى المفاضلة.*$/,"Open comparison lab");v=v.replace(/[؀-ۿ]+/g,token=>wordMap[token]||"");v=v.replace(/\s{2,}/g," ").replace(/\s+([,.;:])/g,"$1").trim();if(/[؀-ۿ]/.test(v)||v.includes("[see linked source]")){if(/القبول|التحكيم|النشر|الاستجابة|المقالات/.test(t))return "The recorded source note is in Arabic; the linked journal policy provides its original wording.";return "Journal record and source links."}return v}
function translateRecords(){try{if(typeof JOURNALS!=="undefined"){for(const r of JOURNALS){for(const k of ["status_detail","status_label_source","doaj_status","review_model","editorial_indicators","article_sample","empirical_review_time","empirical_post_acceptance_time","empirical_total_cycle","metric_source_type"]){if(typeof r[k]==="string"&&r[k])r[k]=translate(r[k])}}}}catch(e){}}
function translateNode(node){if(node.nodeType===Node.TEXT_NODE){const next=translate(node.nodeValue);if(next!==node.nodeValue)node.nodeValue=next;return}if(node.nodeType!==Node.ELEMENT_NODE)return;if(node.id==="metricCoverage"&&node.textContent.trim()&&node.dataset.enTranslated!=="1"){const n=Array.from(node.textContent.matchAll(/[0-9٠-٩٬,]+/g),m=>m[0].replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬،]/g,",")).slice(0,8);const v=i=>n[i]||"—";node.innerHTML=`<strong>Metric coverage in the register:</strong> Reported acceptance rate: ${v(0)} · First response: ${v(1)} · Reported review period: ${v(2)} · Reported time from acceptance to publication: ${v(3)} · Reported total time: ${v(4)} · Review time measured from articles: ${v(5)} · Time from acceptance to publication, measured from articles: ${v(6)} · Full cycle measured from articles: ${v(7)}. Counts include recorded values only; unreported or unavailable values are excluded. Indicator coverage does not mean a journal guarantees a timeframe.`;node.dataset.enTranslated="1";return} for(const name of ["placeholder","aria-label","title"]){const value=node.getAttribute(name);if(value){const next=translate(value);if(next!==value)node.setAttribute(name,next)}}const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),all=[];while(w.nextNode())all.push(w.currentNode);all.forEach(translateNode)}
function translateTree(root){if(root.nodeType===Node.TEXT_NODE){translateNode(root);return}translateNode(root);if(root.querySelectorAll)root.querySelectorAll("*").forEach(translateNode)}
document.head.insertAdjacentHTML("beforeend",'<style>html[lang="en"] body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.75}html[lang="en"] .notes ul{padding-left:20px;padding-right:0}html[lang="en"] .notes .important{border-right:0;border-left:3px solid #d39b30}html[lang="en"] .top{text-align:left}html[lang="en"] .summary-table{direction:ltr}</style>');
translateRecords();try{if(typeof render==="function")render()}catch(e){}translateTree(document.body);
new MutationObserver(records=>records.forEach(r=>{if(r.type==="characterData")translateNode(r.target);if(r.target&&r.target.id==="metricCoverage")translateNode(r.target);for(const n of r.addedNodes||[])translateTree(n)})).observe(document.body,{subtree:true,childList:true,characterData:true});
if(window.KWBComparison&&typeof window.KWBComparison.render==="function"){const render=window.KWBComparison.render;const labels=["Journal title","ISSN / eISSN","Recorded fee status","SCImago 2025 quartile","SJR 2025","H-Index","Acceptance rate · officially reported","Time to first response · reported","Peer review period · reported","Time from acceptance to publication · reported","Submission to publication · reported (DOAJ/journal)","Peer review model","Review time · from articles (median | mean)","Time from acceptance to publication · from articles (median | mean)","Full cycle · from articles (median | mean)","Articles reviewed in the sample","Additional editorial indicators","Indicator source","Links to indicator sources and sample","Subjects","Fields","Country and publisher","DOAJ status","Indexing and verification links"];window.KWBComparison.render=function(mount,list,rows,options={}){const enRows=rows.map((row,i)=>Array.isArray(row)?[labels[i]||translate(row[0]),row[1]]:row);return render.call(this,mount,list,enRows,{...options,ar:false})};if(typeof window.renderComparison==="function")window.renderComparison()}

function repairEnglishCopy(){
 const eyebrow=document.querySelector(".eyebrow");
 if(eyebrow&&eyebrow.textContent!=="2026 • Diamond open access • Journal directory")eyebrow.textContent="2026 • Diamond open access • Journal directory";
 const intro=document.querySelector(".top p");
 const introCopy="This guide brings together 2,072 journal records in economics, business, accounting and the social sciences. It presents recorded fee and submission status alongside SCImago 2025 quartile and subject information, with links to journal and indexing sources.";
 if(intro&&intro.textContent!==introCopy)intro.textContent=introCopy;
 const summaryTitle=document.querySelector("#areaSummary h2");
 if(summaryTitle&&summaryTitle.textContent!=="Journal records by field and fee status")summaryTitle.textContent="Journal records by field and fee status";
 const statusLabel=document.querySelector('label[for="status"]');
 if(statusLabel&&statusLabel.textContent.trim()!=="Recorded fee status")statusLabel.textContent="Recorded fee status";
 const notes=document.getElementById("notes");
 if(notes){
  const paragraphs=notes.querySelectorAll("p");
  if(paragraphs[0])paragraphs[0].textContent="The records are organized by SCImago 2025 quartile and the fee and submission status recorded for this edition: confirmed fee-free, temporarily closed to submissions, mandatory fees, discontinued or inactive, and further verification needed.";
  if(paragraphs[1])paragraphs[1].textContent="This edition records the sources available at the stated snapshot. Journal policies and submission status can change; authors should consult the journal’s current policy before submitting.";
 }
 const footer=document.querySelector(".footer");
 if(footer&&footer.textContent!=="Source-list snapshot: 13 December 2026 • Quartile data: SCImago 2025")footer.textContent="Source-list snapshot: 13 December 2026 • Quartile data: SCImago 2025";
 document.querySelectorAll("[aria-label],[title]").forEach(n=>{
  for(const attr of ["aria-label","title"]){
   if(n.getAttribute(attr)==="Journal-specific details are available in the linked verification sources.")n.removeAttribute(attr);
  }
 });
 const guideHeading=document.querySelector(".top h1");
 if(guideHeading)guideHeading.textContent=tool==="compare"?"Journal comparison lab":"Scopus Diamond Open Access Journal Guide";
 document.querySelectorAll("body *").forEach(n=>{
  if(n.children.length===0&&n.textContent.startsWith("Source-list note:"))n.textContent=n.textContent.replace(/^Source-list note:/,"Recorded fee evidence:");
 });
 const quart=document.getElementById("quartileSummary");
 if(quart)quart.textContent="Quartile distribution: Q1: 423 • Q2: 614 • Q3: 630 • Q4: 401 • Unranked: 4";
 const coverage=document.getElementById("metricCoverage");
 if(coverage)coverage.textContent="Metric coverage in the register: Reported acceptance rate: 171 · First response: 231 · Reported review period: 337 · Time from acceptance to publication (reported): 98 · Total time (reported): 896 · Review time measured from articles: 1,249 · Time from acceptance to publication (from articles): 600 · Full cycle measured from articles: 599. Counts include recorded values only; unreported or unavailable values are excluded. Indicator coverage does not mean a journal guarantees a timeframe.";
 const version=document.getElementById("version");if(version)version.textContent="Version 1.1 • 14 December 2026";
 document.querySelectorAll("body *").forEach(n=>{
  if(n.children.length===0){
   const t=n.textContent.trim();
   if(t==="غير مصنفة")n.textContent="Unranked";
   else if(t==="تاريخ لقطة القوائم: 13 ديسمبر 2026")n.textContent="Source-list snapshot: 13 December 2026";
   else if(t==="انتقل إلى المفاضلة")n.textContent="Open comparison lab";
   else if(t==="تنزيل النتائج المعروضة CSV")n.textContent="Download displayed results CSV";
   else if(t==="طباعة / حفظ PDF")n.textContent="Print / save PDF";
  }
 });
 let tool="";try{tool=new URLSearchParams(parent.location.search).get("tool")||new URLSearchParams(location.search).get("tool")}catch{tool=new URLSearchParams(location.search).get("tool")}
 if(tool==="compare"){
  const p=document.querySelector(".top p");
  if(p&&p.textContent!=="Filter journals, add up to four titles, then compare recorded fee status, editorial indicators and sources.")p.textContent="Filter journals, add up to four titles, then compare recorded fee status, editorial indicators and sources.";
  document.querySelectorAll(".compare-help").forEach(n=>{const v="Add up to four journals to compare the available indicators. Official disclosures are kept separate from measurements calculated from article dates. Sources and samples are shown where available. These indicators do not rank journal quality.";if(n.textContent!==v)n.textContent=v});
  document.querySelectorAll(".kwb-criteria-note").forEach(n=>{const v="Choose a criterion to display its values, or use the menu to jump to a specific criterion. Colours distinguish journals and do not indicate rank.";if(n.textContent!==v)n.textContent=v});
 }
 document.querySelectorAll("body *").forEach(n=>{
  if(n.children.length===0&&n.textContent.includes("[see linked source]"))n.textContent="No specific value is recorded here; source links provide the journal’s published details.";
 });
}
repairEnglishCopy();

})();