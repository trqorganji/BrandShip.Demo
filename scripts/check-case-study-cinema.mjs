import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
const base=process.env.RESPONSIVE_BASE_URL || 'http://localhost:5173/';
const selectors=['.cs-hero h1','.cs-overview','.cs-facts','.cs-challenge','.cs-research','.cs-strategy','.cs-work-intro','.cs-scope','.cs-results'];
try{
 const before=await browser.newPage();await before.route('**/src/case-study-cinema.js*',r=>r.fulfill({contentType:'application/javascript',body:'export function initCaseCinema(){}'}));
 await before.goto(base+'case-study.html?project=king-salman-gate');await before.locator('.cs-hero h1').waitFor();
 const original=await before.evaluate(ss=>ss.map(s=>document.querySelector(s)?.textContent.trim()),selectors);await before.close();
 for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{sessionStorage.setItem('brandship-intro-seen','1');sessionStorage.setItem('brandship-arrival-seen','1')});
 await page.goto(base+'case-study.html?project=king-salman-gate');await page.locator('.cs-cinema').waitFor();
 assert.deepEqual(await page.evaluate(ss=>ss.map(s=>document.querySelector(s)?.textContent.trim()),selectors),original);
 assert.equal(await page.locator('.cs-client-mark').count(),1);assert.equal(await page.locator('.cs-hero-copy .cs-client-mark').count(),1);
 await page.waitForTimeout(1000);
 assert.equal(await page.locator('.cs-scene').count(),9);
 assert.equal(await page.locator('.cs-scene-slate').count(),7);
 assert.equal(await page.locator('.cs-hero h1').textContent(),'King Salman Gate');
 assert(await page.locator('.cs-title-word').count()>1);
 const region=page.locator('.cs-credits-scroll');assert(await region.evaluate(e=>e.scrollHeight>e.clientHeight));
 assert.equal(await page.evaluate(()=>scrollY),0);
 if(width===1440){
   await page.evaluate(()=>{const r=document.querySelector('.cs-credits-scroll'),s=document.querySelector('.cs-scene-art');r.scrollTop+=s.getBoundingClientRect().top-r.getBoundingClientRect().top+s.querySelector('.cs-scene-stage').offsetTop-28;});
   await page.waitForTimeout(200);
   const stage=page.locator('.cs-scene-art .cs-scene-stage');
   assert.equal(await page.locator('.cs-scene-art').evaluate(e=>e.classList.contains('cs-scene-held')),true);
   const heldY=(await stage.boundingBox()).y;await region.evaluate(e=>e.scrollTop+=60);await page.waitForTimeout(200);
   assert(Math.abs((await stage.boundingBox()).y-heldY)<2,'Artwork stage holds while the story scrolls');
   await region.evaluate(e=>e.scrollTop=0);
 }
 const bg=await page.locator('.cs-film-backdrop').boundingBox();
 await region.hover();await page.mouse.wheel(0,900);await page.waitForTimeout(600);
 assert(await region.evaluate(e=>e.scrollTop>0));assert.equal(await page.evaluate(()=>scrollY),0);
 assert.deepEqual(await page.locator('.cs-film-backdrop').boundingBox(),bg);
 assert(await page.locator('.cs-scene-current').count()===1);
 assert(await page.locator('.cs-scene-readout').textContent());
 await page.getByRole('link',{name:'The idea',exact:false}).click();await page.waitForFunction(()=>document.querySelector('.cs-chapter-nav a[aria-current]')?.getAttribute('href')==='#cs-idea');
 await page.waitForTimeout(600);
 assert.equal(await page.locator('.cs-chapter-nav a[aria-current]').getAttribute('href'),'#cs-idea');
 await page.getByRole('button',{name:'Play flow'}).click();const start=await region.evaluate(e=>e.scrollTop);await page.waitForTimeout(600);assert(await region.evaluate(e=>e.scrollTop)>start+10);
 await region.hover();await page.mouse.wheel(0,200);await page.waitForFunction(()=>document.querySelector('.cs-film-play').getAttribute('aria-pressed')==='false');
 await region.focus();await page.keyboard.press('End');await page.waitForTimeout(1200);
 assert(await region.evaluate(e=>e.scrollTop>=e.scrollHeight-e.clientHeight-10));
 assert.equal(await page.locator('.cs-credits-flow footer').count(),1);
 await page.locator('#to-top').click();await page.waitForFunction(()=>document.querySelector('.cs-credits-scroll').scrollTop<5,null,{timeout:3500});
 for(const selector of selectors){await page.locator(selector).scrollIntoViewIfNeeded();assert(await region.evaluate(e=>e.scrollWidth<=e.clientWidth+1));}
 await region.evaluate(e=>e.scrollTop=0);await page.waitForTimeout(1200);
 await page.locator('#cs-brief').scrollIntoViewIfNeeded();await page.waitForTimeout(1200);
 assert.deepEqual(errors,[]);await page.close();console.log(width,'content preserved, fixed backdrop, internal scroll, chapters, playback, keyboard and footer passed');
 }
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});await page.goto(base+'case-study.html?project=masar#cs-idea');await page.locator('.cs-cinema').waitFor();await page.waitForTimeout(700);
 assert.equal(await page.locator('.cs-film-play').isVisible(),false);assert.equal(await page.locator('.cs-scene-held').count(),0);assert(await page.locator('.cs-credits-scroll').evaluate(e=>e.scrollTop>0));
 assert.equal(await page.evaluate(()=>scrollY),0);assert.equal(await page.locator('.cs-hero-image').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.close();console.log('Deep link and reduced motion passed');
}finally{await browser.close()}
