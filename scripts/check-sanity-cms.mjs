import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sanitySettings,querySanity,CASE_STUDIES_QUERY,validSanityImage} from '../src/sanity-content.mjs';
import {validateCaseStudiesContent,caseAssetUrl} from '../src/case-studies-content.mjs';
const settings=JSON.parse(await readFile(new URL('../src/content/cms-settings.json',import.meta.url),'utf8'));
assert(settings.enabled);
const connection=sanitySettings(settings);
const projects=validateCaseStudiesContent({version:1,projects:await querySanity(connection,CASE_STUDIES_QUERY)});
assert.equal(projects.length,10);
assert(projects.every(p=>validSanityImage(p.image)&&validSanityImage(p.logo)));
assert.equal(caseAssetUrl(projects[0].image,'/BrandShip.Demo/'),projects[0].image);
assert(!validSanityImage('https://cdn.sanity.io.evil.test/images/x/production/a.png'));
let request;
await querySanity(connection,CASE_STUDIES_QUERY,{fetcher:async(url,options)=>{request={url,options};return new Response('{"result":[]}')}});
assert.equal(request.url.searchParams.get('perspective'),'published');
assert.equal(request.options.credentials,'omit');assert.equal(request.options.cache,'no-store');
await assert.rejects(()=>querySanity(connection,'test',{fetcher:async()=>new Response('{"error":"failure"}',{status:503})}));
console.log('Live project import, hosted images, published-only query and safe public API settings passed.');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
const base=process.env.RESPONSIVE_BASE_URL || 'http://localhost:5173/';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const path of ['index.html','work.html','case-study.html?project=king-salman-gate','careers.html','admin/']){
   await page.goto(new URL(path,base).href);await page.waitForLoadState('networkidle');
   if(path==='work.html'){assert.equal(await page.locator('.archive-card').count(),10);assert(await page.locator('.archive-card img').first().evaluate(i=>i.complete&&i.naturalWidth>0));}
   if(path==='index.html')assert.equal(await page.locator('.home-project').count(),3);
   if(path.startsWith('case-study')){assert.equal(await page.locator('.cs-hero h1').textContent(),projects[0].name);await page.locator('.cs-client-mark').scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const i=document.querySelector('.cs-client-mark img');return i?.complete&&i.naturalWidth>0;});}
   if(path==='careers.html')assert.equal(await page.locator('.job-board').getAttribute('data-jobs-state'),'ready');
   if(path==='admin/')assert(await page.locator('#hr-open-editor').isEnabled());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);
  await page.goto(new URL('work.html',base).href);await page.waitForLoadState('networkidle');
  await page.route('**/*.api.sanity.io/**',route=>route.fulfill({status:503,contentType:'application/json',body:'{}'}));
  await page.reload();await page.waitForLoadState('networkidle');assert.equal(await page.locator('.archive-card').count(),0);
  assert.match(await page.locator('body').innerText(),/Projects are temporarily unavailable/i);
  await page.close();
  console.log(`${width}px live site, images, admin and unavailable-state checks passed.`);
 }
 const studio=await browser.newPage();await studio.goto(settings.studioUrl);await studio.waitForFunction(()=>/google/i.test(document.body.innerText)&&/email/i.test(document.body.innerText),{},{timeout:30000});
 assert.match(await studio.locator('body').innerText(),/Google/);
 await studio.screenshot({path:'/tmp/brandship-readiness/sanity-login.png',fullPage:true});
 await studio.close();console.log('Hosted Studio offers email and Google sign-in. No login, content change or invitation performed by this test.');
}finally{await browser.close()}
