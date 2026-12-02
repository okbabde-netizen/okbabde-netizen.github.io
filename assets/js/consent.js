/* Shared opt-in analytics; no Google requests before acceptance. */
(function () {
  'use strict';
  const key = 'academic_analytics_consent_v1';
  const ar = document.documentElement.lang.toLowerCase().startsWith('ar');
  let loaded = false;
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  window.gtag = gtag;
  const denied = {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
  gtag('consent','default',denied);
  function read(){try{return localStorage.getItem(key);}catch(e){return null;}}
  function grant(){
    if(loaded)return;
    loaded=true;
    gtag('consent','update',Object.assign({},denied,{analytics_storage:'granted'}));
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    window.dataLayer.push({event:'analytics_consent_granted'});
    const s=document.createElement('script');
    s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=GTM-K55XBTFS';
    document.head.appendChild(s);
  }
  if(read()==='granted')grant();
  function mount(){
    const panel=document.createElement('section');
    panel.className='academic-consent';panel.setAttribute('aria-label',ar?'تفضيلات الخصوصية':'Privacy preferences');
    panel.dir=ar?'rtl':'ltr';
    const p=document.createElement('p');
    p.textContent=ar?'التحليلات اختيارية لقياس التفاعل مع الأبحاث. الإعلانات معطلة.':'Optional analytics measure research engagement. Advertising is disabled.';
    panel.appendChild(p);
    function button(label,fn,parent){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);parent.appendChild(b);return b;}
    function choose(value){
      try{localStorage.setItem(key,value);}catch(e){if(value==='denied'&&loaded){gtag('consent','update',denied);location.reload();return;}}
      panel.hidden=true;
      if(value==='granted')grant();
      else if(loaded){gtag('consent','update',denied);location.reload();}
    }
    button(ar?'قبول التحليلات':'Accept analytics',()=>choose('granted'),panel);
    button(ar?'رفض التحليلات':'Reject analytics',()=>choose('denied'),panel);
    document.body.appendChild(panel);
    const settings=button(ar?'تفضيلات الخصوصية':'Privacy preferences',()=>{panel.hidden=!panel.hidden;},document.body);
    settings.className='academic-consent-settings';
    panel.hidden=['granted','denied'].includes(read());
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
