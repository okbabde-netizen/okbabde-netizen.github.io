/* Progressive enhancement: without JavaScript the full navigation remains visible. */
(function(){
 'use strict';
 const nav=document.querySelector('.navbar'), controls=document.querySelector('.mobile-controls'), menu=document.querySelector('#homepage-navigation'), toggle=document.querySelector('.mobile-menu-toggle');
 if(!nav||!controls||!menu||!toggle)return;
 const mobile=matchMedia('(max-width:600px)');
 function close(focus){menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');if(focus)toggle.focus();}
 function sync(){const focused=controls.contains(document.activeElement)||menu.contains(document.activeElement);close(false);nav.classList.toggle('mobile-ready',mobile.matches);controls.hidden=!mobile.matches;if(focused&&mobile.matches)toggle.focus();}
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';if(open)close(false);else{menu.classList.add('is-open');toggle.setAttribute('aria-expanded','true');}});
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();close(true);}});
 menu.addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)close(false);});
 controls.addEventListener('click',e=>{if(e.target.closest('a'))close(false);});
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))close(false);});
 if(mobile.addEventListener)mobile.addEventListener('change',sync);else mobile.addListener(sync);
 sync();
})();
