import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.RESPONSIVE_BASE_URL || 'http://localhost:5173/';
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:width===320?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{sessionStorage.setItem('brandship-intro-seen','1');sessionStorage.setItem('brandship-arrival-seen','1')});
  await page.goto(new URL('work.html',base).href);await page.locator('.work-editorial-opening').waitFor();
  assert.equal(await page.locator('main h1').count(),1);
  assert.equal(await page.locator('.work-film-stage,.work-film-choices,.work-opening-mosaic').count(),0);
  assert.equal(await page.locator('.archive-card').count(),10);
  assert.equal(await page.locator('.work-gallery-item').count(),10);
  assert.equal(await page.locator('.work-gallery-wide').count(),0);
  if(width<800)await page.locator('.archive-mobile-sector select').selectOption({label:'Retail & Consumer'});
  else await page.locator('.filters [data-filter=retail]').click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.work-gallery-item:not([hidden])').count(),await page.locator('.archive-card:not(.hidden)').count());
  assert(await page.locator('.work-gallery-item:not([hidden])').count()>0);
  await page.locator('.archive-reset').click();await page.waitForTimeout(400);
  assert.equal(await page.locator('.work-gallery-item:not([hidden])').count(),10);
  await page.locator('.work-project-scope summary').first().focus();await page.keyboard.press('Enter');
  assert(await page.locator('.work-project-scope[open] p').first().isVisible());
  const first=page.locator('.archive-card').first();await first.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const figures=await page.locator('.archive-card figure').evaluateAll(items=>items.map(e=>({w:e.offsetWidth,h:e.offsetHeight})));
  assert(figures.every(box=>Math.abs(box.w/box.h-(width<800?1.4:1.5))<.02));
  await first.click();await page.waitForURL('**/case-study.html?project=*');await page.locator('.cs-cinema').waitFor();
  assert.deepEqual(errors,[]);console.log(width,'editorial layout, filters, scope, case navigation passed');await page.close();
 }
}finally{await browser.close()}
