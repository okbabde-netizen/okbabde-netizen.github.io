/* Isolated Chromium release tests. External requests blocked or mocked, no analytics transmitted. */
const { chromium }=require('playwright');
const { AxeBuilder }=require('@axe-core/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base='http://127.0.0.1:8765/';
const pages=['index.html','ar.html','publications.html','publications-ar.html','research-resources.html','research-resources-ar.html'];
const expectedPublications=JSON.parse(fs.readFileSync('research-catalogue.json','utf8')).publications.length;
const widths=[320,360,390,430,540,768,1024,1280,1440,1474];
const key='academic_analytics_consent_v1';
const results=[];
const failures=[];
const note=(label,error)=>{failures.push({label,error:String(error)});console.error(label,error)};
async function isolate(context,requests){
  await context.route('**/*',async route=>{
    const url=route.request().url();
    if(url.startsWith(base)||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
    if(url.includes('www.googletagmanager.com/gtm.js')){
      requests.push(url);
      return route.fulfill({status:200,contentType:'application/javascript',body:'/* GTM test stub: no real analytics */'});
    }
    return route.abort();
  });
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 fs.mkdirSync('release-qa/screenshots',{recursive:true});
 try{
  for(const width of widths){
   const context=await browser.newContext({viewport:{width,height:950},reducedMotion:'reduce'});
   const requests=[];await isolate(context,requests);
   await context.addInitScript(k=>localStorage.setItem(k,'denied'),key);
   for(const file of pages){
    const p=await context.newPage();const errors=[];const failed=[];const status=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('requestfailed',r=>{if(r.url().startsWith(base))failed.push(r.url());});
    p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)status.push([r.status(),r.url()]);});
    try{
     const response=await p.goto(base+file,{waitUntil:'load'});assert.equal(response.status(),200);
     await p.evaluate(()=>document.fonts.ready);
     const state=await p.evaluate(async()=>{
       for(const i of document.images){i.loading='eager';try{await i.decode()}catch{}}
       const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id);
       return {overflow:document.documentElement.scrollWidth-innerWidth,missingImages:Array.from(document.images).filter(i=>!i.naturalWidth).map(i=>i.src),duplicateIds:ids.filter((id,i)=>ids.indexOf(id)!==i),h1:document.querySelectorAll('h1').length,rtl:document.documentElement.dir==='rtl',settings:document.querySelectorAll('#privacy-settings').length};
     });
     if(state.overflow>1)console.log('Overflow elements',await p.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).slice(0,15).map(e=>({tag:e.tagName,cls:String(e.className),text:e.textContent.slice(0,65),left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}))));
     assert.ok(state.overflow<=1,'horizontal overflow: '+state.overflow);
     assert.deepEqual(state.missingImages,[]);assert.deepEqual(state.duplicateIds,[]);assert.equal(state.h1,1);assert.equal(state.settings,1);
     assert.equal(state.rtl,file==='ar.html'||file.endsWith('-ar.html'));
     assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(status,[]);
     assert.equal(requests.length,0,'GTM requested with consent denied');
     const row={file,width,...state};
     if((file==='index.html'||file==='ar.html')&&width<=600){
       const m=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();const h=r('.hero'),n=r('.navbar'),photo=r('.portrait'),title=r('.identity-title');const all=[...document.querySelectorAll('.hero .identity h1,.hero .intro,.hero .actions a,.hero .identifiers a')];return {nav:n.height,hero:h.height,sideBySide:photo.bottom>title.top&&title.bottom>photo.top&&(photo.right<=title.left+8||title.right<=photo.left+8),contained:all.every(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=-1&&b.right<=innerWidth+1&&b.top>=h.top-1&&b.bottom<=h.bottom+1}),controls:document.querySelectorAll('.mobile-controls:not([hidden]) a,.mobile-controls:not([hidden]) button').length};});
       assert.ok(m.nav<=76,'mobile navigation too tall: '+m.nav);assert.ok(m.hero<=480,'mobile hero too tall: '+m.hero);assert.ok(m.sideBySide,'mobile portrait/title overlap');assert.ok(m.contained,'mobile hero content clipped');assert.equal(m.controls,3);row.mobileGeometry=m;console.log('Mobile geometry',file,width,JSON.stringify(m));
       assert.ok(!(await p.locator('#homepage-navigation').isVisible()));
       await p.locator('.mobile-menu-toggle').click();assert.ok(await p.locator('#homepage-navigation').isVisible());assert.equal(await p.locator('.mobile-menu-toggle').getAttribute('aria-expanded'),'true');
       await p.keyboard.press('Escape');assert.ok(!(await p.locator('#homepage-navigation').isVisible()));assert.equal(await p.locator('.mobile-menu-toggle').getAttribute('aria-expanded'),'false');
       if(width===390)await p.screenshot({path:'release-qa/screenshots/mobile-first-screen-'+file+'.png'});
     }
     if((file==='index.html'||file==='ar.html')&&width===1474){
       const geometry=await p.evaluate(()=>{const h=document.querySelector('.hero'),n=document.querySelector('.navbar'),i=document.querySelector('.identity'),photo=document.querySelector('.portrait img'),texture=document.querySelector('.economic-texture');return {hero:h.getBoundingClientRect().height,nav:n.getBoundingClientRect().height,identityStart:document.documentElement.dir==='rtl'?innerWidth-i.getBoundingClientRect().right:i.getBoundingClientRect().left,photo:photo.getAttribute('src'),mask:getComputedStyle(photo).maskImage,texture:getComputedStyle(texture).backgroundImage};});
       assert.ok(geometry.hero>=280&&geometry.hero<=320,'approved hero geometry');assert.ok(geometry.nav>=50&&geometry.nav<=70,'approved navigation geometry');assert.ok(Math.abs(geometry.identityStart-1474*.225)<18,'approved identity position');assert.ok(geometry.mask.includes('portrait-mask-v33.png'));assert.ok(geometry.texture.includes('hero-economics-v33.svg'));assert.ok(geometry.photo.includes('academic-portrait-v33.webp'));row.visualGeometry=geometry;console.log('Approved visual geometry',file,JSON.stringify(geometry));
     }
     if(width===390||width===1440||width===1474){
       const axe=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
       row.axeViolations=axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
       if(row.axeViolations.length)note(file+' '+width+' accessibility',JSON.stringify(row.axeViolations));
       await p.screenshot({path:'release-qa/screenshots/'+file+'-'+width+'.png',fullPage:true});
     }
     results.push(row);
    }catch(e){note(file+' '+width,e);try{await p.screenshot({path:'release-qa/screenshots/failure-'+file+'-'+width+'.png',fullPage:true})}catch{}}
    finally{await p.close();}
   }
   await context.close();
  }
  for(const ar of [false,true]){
   const context=await browser.newContext({viewport:{width:390,height:950}});const requests=[];await isolate(context,requests);
   const p=await context.newPage();const label=ar?'ar':'en';
   try{
    await p.goto(base+(ar?'ar.html':'index.html'));
    assert.ok(await p.locator('#privacy-banner').isVisible());assert.equal(requests.length,0);
    await p.locator('#reject-analytics').click();assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'denied');assert.equal(requests.length,0);
    await p.locator('.mobile-controls [data-library]').click();
    assert.ok(await p.locator('#library-dialog').isVisible());
    await p.locator('#pub-search').fill('10.7250/eb-2026-0009');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);
    await p.locator('#pub-search').fill(ar?'النمو الأخضر':'Green Growth');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);
    await p.locator('#pub-search').fill('255703');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);
    await p.locator('#pub-search').fill('256953');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);
    await p.locator('#pub-search').fill('305150');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);assert.equal(await p.locator('.library-item:not([hidden]) h2 a').getAttribute('href'),ar?'institutional-quality-gvc-upgrading-ar.html':'institutional-quality-gvc-upgrading.html');
    await p.locator('#pub-search').fill('386091464');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);assert.equal(await p.locator('.library-item:not([hidden]) h2 a').getAttribute('href'),ar?'ai-us-financial-markets-random-forest-ar.html':'ai-us-financial-markets-random-forest.html');
    await p.locator('#pub-search').fill('386140858');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);assert.equal(await p.locator('.library-item:not([hidden]) h2 a').getAttribute('href'),ar?'imposter-ai-entrepreneurial-intentions-ar.html':'imposter-ai-entrepreneurial-intentions.html');
    await p.locator('#pub-search').fill('10.2991/978-94-6239-743-9_8');assert.equal(await p.locator('.library-item:not([hidden])').count(),1);assert.equal(await p.locator('.library-item:not([hidden]) h2 a').getAttribute('href'),ar?'innovation-renewable-energy-mmqr-ar.html':'innovation-renewable-energy-mmqr.html');
    await p.locator('#pub-search').fill('');await p.locator('#pub-domain').selectOption('Islamic economics');assert.deepEqual((await p.locator('.library-item:not([hidden]) h2 a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))).sort(),[ar?'zakat-development-sudan-ar.html':'zakat-development-sudan.html',ar?'islamic-finance-sudan-ar.html':'islamic-finance-sudan.html',ar?'islamic-economic-model-ar.html':'islamic-economic-model.html',ar?'zakat-policy-matrix-ar.html':'zakat-policy-matrix.html'].sort());await p.locator('#pub-search').fill('no-match-release-test-72941');assert.equal(await p.locator('.library-item:not([hidden])').count(),0);
    assert.ok(await p.locator('#pub-empty').isVisible());await p.keyboard.press('Escape');assert.ok(!(await p.locator('#library-dialog').isVisible()));
    await p.goto(base+(ar?'publications-ar.html':'publications.html')+'?domain=AI%20%26%20machine%20learning');
    assert.deepEqual((await p.locator('.library-item:not([hidden]) h2 a').evaluateAll(a=>a.map(x=>x.getAttribute('href')))).sort(),[ar?'cryptocurrency-random-forest-ar.html':'cryptocurrency-random-forest.html',ar?'green-growth-arab-countries-ar.html':'green-growth-arab-countries.html',ar?'imposter-ai-entrepreneurial-intentions-ar.html':'imposter-ai-entrepreneurial-intentions.html',ar?'ai-us-financial-markets-random-forest-ar.html':'ai-us-financial-markets-random-forest.html'].sort());
    await p.locator('#pub-domain').selectOption('');assert.equal(await p.locator('.library-item:not([hidden])').count(),expectedPublications);
    const readCards=()=>p.locator('.library-item:not([hidden])').evaluateAll(a=>a.map(x=>({date:x.dataset.sortDate,rank:Number(x.dataset.libraryRank),year:x.dataset.publicationDate.slice(0,4),type:x.dataset.publicationType,title:x.querySelector('h2 a').textContent.trim()})));
    const all=await readCards();assert.equal(all.length,expectedPublications);assert.ok(all.every((x,i)=>i===0||all[i-1].date>=x.date));
    await p.locator('#pub-year').selectOption('2026');assert.equal((await readCards()).length,JSON.parse(fs.readFileSync('research-catalogue.json','utf8')).publications.filter(x=>x.publicationDate.startsWith('2026')).length);assert.ok((await readCards()).every(x=>x.year==='2026'));
    await p.locator('#pub-year').selectOption('2024');await p.locator('#pub-type').selectOption('conference-paper');assert.equal((await readCards()).length,2);
    await p.locator('#pub-year').selectOption('');await p.locator('#pub-type').selectOption('');
    await p.locator('#pub-sort').selectOption('oldest');const old=await readCards();assert.ok(old.every((x,i)=>i===0||old[i-1].date<=x.date));
    await p.locator('#pub-sort').selectOption('title');const alpha=await readCards();assert.ok(alpha.every((x,i)=>i===0||alpha[i-1].title.localeCompare(x.title,ar?'ar':'en')<=0));
    await p.locator('#pub-sort').selectOption('newest');assert.deepEqual(await readCards(),all);
    await p.locator('#privacy-settings').click();await p.locator('#accept-analytics').click();
    await p.waitForFunction(()=>!!document.querySelector('script[src*="googletagmanager.com/gtm.js"]'));
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'granted');
    for(let i=0;i<40&&requests.length===0;i++)await p.waitForTimeout(50);
    assert.equal(requests.length,1);
    await p.locator('#privacy-settings').click();
    await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.locator('#reject-analytics').click()]);
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'denied');
    assert.equal(await p.locator('script[src*="googletagmanager.com/gtm.js"]').count(),0);
    assert.equal(requests.length,1);
    results.push({flow:label,search:true,filter:true,dialog:true,consent:true});
   }catch(e){note('interactive '+label,e)}finally{await context.close();}
  }
 }finally{await browser.close();}
 fs.writeFileSync('release-qa/browser-report.json',JSON.stringify({results,failures},null,2));
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
