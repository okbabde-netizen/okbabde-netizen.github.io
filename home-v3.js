(function(){'use strict';
const isArabic=document.documentElement.lang==='ar';
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا');
const year=new Date().getFullYear();document.querySelectorAll('[data-year]').forEach(x=>x.textContent=year);
const domains=document.querySelectorAll('.domain');const dt=document.getElementById('domain-total');if(dt)dt.textContent=domains.length;
const catalogue=document.querySelectorAll('.library-item');const total=document.getElementById('publication-total');if(total&&catalogue.length)total.textContent=catalogue.length;
const search=document.getElementById('pub-search'),select=document.getElementById('pub-domain'),count=document.getElementById('pub-count'),empty=document.getElementById('pub-empty');
function apply(){if(!search||!select)return;const q=normalize(search.value.trim()),d=select.value;let n=0;catalogue.forEach(x=>{const ok=(!q||normalize(x.textContent+' '+(x.dataset.search||'')).includes(q))&&(!d||x.dataset.domain.split('|').includes(d));x.hidden=!ok;if(ok)n++});count.textContent=isArabic?'عرض '+n+' من '+catalogue.length+' دراسات':n+' of '+catalogue.length+' publications displayed';empty.hidden=n!==0;}
if(search){search.addEventListener('input',apply);select.addEventListener('change',apply);const qp=new URLSearchParams(location.search);if(qp.has('domain')&&Array.from(select.options).some(x=>x.value===qp.get('domain')))select.value=qp.get('domain');apply();if(qp.has('search'))search.focus();}
const dlg=document.getElementById('library-dialog');if(dlg&&typeof dlg.showModal==='function'){document.querySelectorAll('a[data-library]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();search.value='';select.value=a.dataset.domain||'';apply();dlg.showModal();search.focus();}));document.getElementById('close-library').addEventListener('click',()=>dlg.close());dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dlg.close();}});}
})();
(function(){document.querySelectorAll('[data-privacy]').forEach(function(el){el.addEventListener('click',function(){document.getElementById('privacy-settings').click();});});})();