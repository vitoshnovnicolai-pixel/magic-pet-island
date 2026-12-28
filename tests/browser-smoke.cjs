// Optional desktop test: npm install --no-save playwright; npx playwright install chromium.
const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const http=spawn('python',['-m','http.server','8766','--directory','docs'],{stdio:'ignore'});
(async()=>{
 let browser;
 try{
 await new Promise(r=>setTimeout(r,700));
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://telegram.org/**',r=>r.fulfill({contentType:'application/javascript',body:'window.Telegram={WebApp:{ready(){},expand(){}}};'}));
 await page.route('**/config.js?v=040',r=>r.fulfill({contentType:'application/javascript',body:'window.MAGIC_PET_CONFIG={apiUrl:""};'}));
 await page.goto('http://127.0.0.1:8766/');await page.waitForSelector('#feed');
 await page.locator('#hero-pet img').evaluate(img=>img.decode());await page.waitForSelector('.has-art');await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 assert.equal(await page.locator('#coins').innerText(),'100');
 assert.equal(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
 await page.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'magic-pet-preview.png'),fullPage:true});
 await page.locator('#feed').click();assert.equal(await page.locator('#coins').innerText(),'90');assert.equal(await page.locator('#fullness').innerText(),'80%');
 await page.locator('#gather').click();assert.equal(await page.locator('#coins').innerText(),'110');assert.equal(await page.locator('#gather').isDisabled(),true);
 await page.locator('nav [data-tab=collection]').click();assert.equal(await page.locator('.collection-item').count(),12);
 await page.locator('[data-act=unlock][data-pet=dragon]').click();assert.equal(await page.locator('#coins').innerText(),'50');assert.equal(await page.locator('#pet-card h3').innerText(),'Нуби');
 await page.reload();await page.waitForSelector('#feed');assert.equal(await page.locator('#coins').innerText(),'50');assert.equal(await page.locator('#pet-card h3').innerText(),'Нуби');
 await page.locator('nav [data-tab=shop]').click();assert.equal(await page.locator('#shop').isVisible(),true);assert.match(await page.locator('#shop').innerText(),/покупок за реальные деньги нет/);
 for(const width of [320,390,768]){await page.setViewportSize({width,height:844});await page.locator('nav [data-tab=island]').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 assert.deepEqual(errors,[]);
 console.log('PASS: mobile startup, all artwork, feed, gather cooldown, collection, unlock, reload, shop, widths 320/390/768, no JS errors.');
 }finally{await browser?.close();http.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
