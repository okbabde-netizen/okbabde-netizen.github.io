const { chromium }=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const manifest=JSON.parse(fs.readFileSync('research-pdf-archive.json'));
const topics=JSON.parse(fs.readFileSync('research-topics.json'));
const catalogue=JSON.parse(fs.readFileSync('research-catalogue.json'));
for(const [slug,r] of Object.entries(manifest.files)){
  const b=fs.readFileSync(r.path);assert.ok(b.subarray(0,5).toString()==='%PDF-');assert.equal(crypto.createHash('sha256').update(b).digest('hex'),r.sha256);assert.equal(b.length,r.bytes);assert.ok(r.license.startsWith('https://creativecommons.org/') || (r.rightsBasis==='authorAuthorizedDeposit' && r.version==='Author-supplied conference manuscript, unmodified'));
}
const base='http://127.0.0.1:8765/';
(async()=>{const browser=await chromium.launch();let count=0;const failures=[];
for(const width of [390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850},permissions:['clipboard-read','clipboard-write']});await ctx.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('data:')?r.continue():r.abort());
  const p=await ctx.newPage();
  for(const topic of topics.publications)for(const file of [topic.en,topic.ar]){
    const slug=topic.en.replace('.html','');const item=catalogue.publications.find(x=>x.brief.endsWith('/'+topic.en));
    try{await p.goto(base+file,{waitUntil:'domcontentloaded'});const bar=p.locator('#article-access');await bar.waitFor();await bar.locator(manifest.files[slug]?'[data-role="repository-pdf"]':'[data-role="repository-status"]').waitFor();
      assert.equal(await bar.count(),1);assert.equal(await bar.locator('[data-role="publisher"]').count(),1);assert.equal(await bar.locator('.access-doi').count(),item.doi?1:0);
      assert.equal(await bar.locator('[data-role="repository-pdf"]').count(),manifest.files[slug]?1:0);
      assert.equal(await bar.locator('.doi-chip-copy').count(),item.doi?1:0);
      if(item.doi){const copy=bar.locator('.doi-chip-copy');await copy.waitFor({state:'visible'});assert.equal(await bar.locator('.access-doi').getAttribute('href'),'https://doi.org/'+item.doi);await copy.click();await p.waitForFunction(()=>document.querySelector('.doi-chip-copy').classList.contains('is-copied'));assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),item.doi);assert.ok((await bar.locator('.doi-copy-status').textContent()).trim());}
      const oldCount=await p.evaluate(()=>{const b=document.querySelector('#article-access'),pub=document.querySelector('.scholarly-publication'),root=pub.closest('.article-hero')||pub.parentElement;return [...root.querySelectorAll('a[href*="doi.org/"]')].filter(a=>!b.contains(a)).length});assert.equal(oldCount,0,'duplicate DOI in masthead');

      if(manifest.files[slug])assert.equal(await bar.locator('[data-role="repository-pdf"]').getAttribute('href'),manifest.files[slug].path);
      const geom=await bar.evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,overflow:e.scrollWidth-e.clientWidth,position:e.previousElementSibling?.classList.contains('scholarly-publication'),display:getComputedStyle(e).display,doi:e.querySelector('.access-doi')?getComputedStyle(e.querySelector('.access-doi')).backgroundColor:null}});
      assert.ok(geom.left>=-1&&geom.right<=width+1&&geom.overflow<=1,JSON.stringify(geom));assert.equal(geom.position,true);assert.equal(geom.display,'grid');if(item.doi)assert.equal(geom.doi,'rgb(35, 75, 85)');
      if(['zakat-development-sudan','renewable-energy','islamic-finance-sudan'].includes(slug)){fs.mkdirSync('article-access-qa',{recursive:true});await bar.screenshot({path:'article-access-qa/'+file+'-'+width+'.png'});}
      count++;
    }catch(e){failures.push({file,width,error:String(e)});console.log('FAIL',file,width,String(e));}
  }await ctx.close();
}const plain=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:850}});const nojs=await plain.newPage();await nojs.goto(base+'islamic-finance-sudan-ar.html');assert.equal(await nojs.locator('#article-access .access-doi').getAttribute('href'),'https://doi.org/10.55188/ijifarabic.v11i1.255');assert.ok(await nojs.locator('#article-access .access-doi').isVisible());await plain.close();await browser.close();console.log(JSON.stringify({pages:count,expected:topics.publications.length*4,archived:Object.keys(manifest.files).length,failures}));if(failures.length)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});