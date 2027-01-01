// Smoke test for the offline frame viewer.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const options=process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{};
 const browser=await chromium.launch(options);
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:375,height:720},reducedMotion:'reduce',hasTouch:true,isMobile:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+path.resolve('build/Cedars-Study.html'));
 await page.waitForFunction(()=>document.querySelector('#num').textContent.includes('/ 480'));
 assert.equal(await page.locator('canvas').count(),2);
 for(let [state,frame] of [['Шаг',36],['Рысь',146],['Торможение',182],['Разворот',202],['Покой',318],['У травы',410]]){
  await page.getByText(state,{exact:true}).tap();
  assert.ok((await page.locator('#pose').innerText()).includes(state));
  await page.locator('#next').tap();assert.equal(await page.locator('#cursor').inputValue(),String(frame+1));
  await page.locator('#prev').tap();assert.equal(await page.locator('#cursor').inputValue(),String(frame))
 }
 await page.locator('#speed').selectOption('.125');await page.locator('#play').tap();
 await page.waitForFunction(()=>Number(document.querySelector('#cursor').value)>411);
 await page.locator('#play').tap();
 assert.deepEqual(errors,[]);console.log('PASS two framesheets, 6 clips, stepping, slow playback at 1/8')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
