/* Shared consent gate: no GTM network request until an affirmative choice. */
(function () {
  'use strict';
  const key='academic_analytics_consent_v1';
  const banner=document.getElementById('privacy-banner');
  const accept=document.getElementById('accept-analytics');
  const reject=document.getElementById('reject-analytics');
  const settings=document.getElementById('privacy-settings');
  if(!banner||!accept||!reject||!settings||typeof window.gtag!=='function')return;
  let loaded=false, granted=false, openedFromSettings=false;
  function read(){try{return localStorage.getItem(key);}catch(e){return null;}}
  function save(value){try{localStorage.setItem(key,value);}catch(e){}}
  function apply(value){
    granted=value;
    window.gtag('consent','update',{
      analytics_storage:value?'granted':'denied',ad_storage:'denied',
      ad_user_data:'denied',ad_personalization:'denied'
    });
    if(value&&!loaded){
      loaded=true;
      window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      window.dataLayer.push({event:'analytics_consent_granted'});
      const tag=document.createElement('script');
      tag.async=true;
      tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-K55XBTFS';
      document.head.appendChild(tag);
    }
  }
  function set(value){
    const wasGranted=granted;
    save(value?'granted':'denied');
    apply(value);
    banner.hidden=true;
    if(openedFromSettings){settings.focus({preventScroll:true});openedFromSettings=false;}
    else {const main=document.getElementById('main-content');if(main){main.tabIndex=-1;main.focus({preventScroll:true});}}
    if(!value&&wasGranted)window.location.reload();
  }
  accept.addEventListener('click',()=>set(true));
  reject.addEventListener('click',()=>set(false));
  settings.addEventListener('click',()=>{openedFromSettings=true;banner.hidden=false;accept.focus();});
  const stored=read();
  if(stored==='granted'||stored==='denied'){
    apply(stored==='granted');banner.hidden=true;
  }else{banner.hidden=false;}
  window.addEventListener('storage',e=>{
    if((e.key===key||e.key===null)&&read()!=='granted'&&granted){
      apply(false);window.location.reload();
    }
  });
})();
