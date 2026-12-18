import {chromium} from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir=process.argv[2]||'steps';
fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
const url='http://127.0.0.1:8787';
let errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().slice(0,100))});
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,125));console.log(m.text().slice(0,125))}});
await page.addInitScript(()=>{const Native=Date,start=+new Native('2026-10-13T08:00:00Z')-Native.now();window.Date=class extends Native{constructor(...a){super(...(a.length?a:[Native.now()+start]))}static now(){return Native.now()+start}}});
await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
await page.route('**/app/time',r=>r.fulfill({json:{now:Date.parse('2026-10-13T08:00:00Z')}}));
await page.goto(url);await page.waitForSelector('#atlas [data-play]');
page.setDefaultTimeout(4500);
const delay=n=>page.waitForTimeout(n);
const shot=async n=>{await delay(400);await page.screenshot({path:dir+'/'+n+'.png',timeout:8500})};
let frame=page;
const click=selector=>frame.locator(selector).first().click();
const steps={
 alias:async()=>{await click('.alias-buttons button');await page.fill('#timerValue','3');await click('[onclick^=startAliasTimer]');await click('.btn-good');await shot('alias-round');await page.waitForSelector('[onclick^=aliasEditResult]',{timeout:8000});await shot('alias-result');await click('[onclick^=startAliasGame]')},
 coimaginarium:async()=>{await click('[onclick^=changeCoimaginarium]');await click('[onclick^=nextCoimaginarium]')},
 guess:()=>click('[onclick^=revealCharacter]'),describe:async()=>{await click('.a-stepper button');assert.equal(await page.inputValue('#playerCount'),'3');await click('[onclick^=startDescribe]')},
 spy:()=>click('[data-spy-mode=single]'),
 quartet:()=>click('[data-action=start-practice]'),
 'twelve-tribes':()=>click('[data-start]'),
 'promised-land':async()=>{await click('.mode-card[data-mode=solo]');await shot('land-setup');await click('#start-btn');await delay(900)},
 'bible-sketch':()=>click('[data-action=create-room]'),
 'bible-wow':()=>click('#wow-classic-open'),
 'bible-azbuka':async()=>{await click('#close-rules');await click('label:has(input[value=solo])');await click('#create')},
 'bible-wordsearch':()=>click('#ws-hint'),
 'sacred-word':()=>click('.sw-kb-key[data-letter=А]'),
 'bible-geography':()=>click('.geo-mode--multi'),
 'bible-world':async()=>{await click('#level-easy');await shot('locations');await click('#locationNumbers button');await frame.waitForSelector('#loading',{state:'hidden',timeout:17000});assert.ok(!/Не удалось загрузить панораму/.test(await frame.locator('body').innerText()))},
 'kids-ark-pairs':async()=>{
  await click('.kids-difficulty-card');await page.waitForSelector('.kids-card');
  await shot('pairs-board');await delay(1800);
  const pairs=[...new Set(await page.locator('.kids-card').evaluateAll(a=>a.map(c=>c.dataset.label)))];
  for(const name of pairs){const cards=page.locator('.kids-card[data-label="'+name+'"]');for(let i=0;i<await cards.count();i++)await cards.nth(i).click();await delay(550);if(pairs.indexOf(name)===4)await shot('animals')}
  await page.waitForFunction(()=>JSON.parse(localStorage.kids_ark_pairs_stats_v2||'{}').games>0,undefined,{timeout:3500})
 },
 'biblical-match-three':async()=>{await click('.bmt-v13-resume button');await shot('treasure-start');await click('.bmt-prelevel .bmt-primary--large');await page.waitForSelector('.bmt-board');await delay(400);if(await page.locator('.bmt-tutorial [data-skip]').isVisible())await click('.bmt-tutorial [data-skip]')},
 'moses-nile':async()=>{await frame.locator('#start-btn').click({timeout:34000});await delay(1100);await shot('nile-guide');if(await frame.locator('#tut-skip').isVisible())await click('#tut-skip');await delay(1300)}
};
try{
 await click('#a-dock [data-tab=games]');await click('[data-scope=company]');await click('#atlas [data-save=alias]');await page.reload();await page.waitForSelector('#atlas [data-play]');assert.ok(await page.evaluate(()=>Atlas.saved.includes('alias')));await click('[data-scope=company]');
 await page.evaluate(()=>scrollTo(0,400));await delay(300);const initial=await page.evaluate(()=>scrollY);await page.evaluate(()=>Atlas.play('alias'));await page.waitForSelector('.alias-buttons');await page.goBack();await delay(420);
 console.log('back',initial,await page.evaluate(()=>[scrollY,Atlas.tab,document.querySelector('[data-scope][aria-pressed=true]')?.dataset.scope,location.href]));
 assert.deepEqual(await page.evaluate(()=>[scrollY,Atlas.tab,document.querySelector('[data-scope][aria-pressed=true]')?.dataset.scope]),[initial,'games','company']);await click('[data-scope=all]');await shot('catalog');
 for(const [k,fn] of Object.entries(steps)){
  if(process.argv[3]&&!process.argv.slice(3).includes(k))continue;
  try{
   if(['moses-nile','promised-land','bible-sketch','twelve-tribes'].includes(k))await page.setViewportSize({width:844,height:390});
   await page.evaluate(k=>Atlas.play(k),k);await delay(650);
   frame=page.frames().at(-1);await fn();await delay(420);await shot(k);
   console.log('PASS',k,(await frame.locator('body').innerText()).slice(0,115).replaceAll('\n',' '));
  }catch(e){console.log('FAIL',k,e.message.slice(0,190));errors.push(k);await shot(k+'-fail').catch(()=>{})}
  await page.evaluate(()=>window.appGoToMainMenu());await page.setViewportSize({width:390,height:844});await delay(230);frame=page;
 }
 await page.reload();await page.waitForSelector('#atlas [data-play]');await click('#a-dock [data-tab=profile]');await shot('profile');
 await click('#atlas [data-act=support]');await page.fill('#a-ticket textarea','Локальная проверка');await click('#a-ticket button');await delay(320);
 await click('#atlas [data-act=support]');await page.waitForSelector('#a-tickets p');await click('#a-dialog [data-act=close]');await click('#atlas [data-act=settings]');await shot('settings');await page.locator('#a-eco').check();await delay(200);assert.equal(await page.evaluate(()=>AtlasLife.fps()),30);
}finally{await b.close()}
console.log('errors',errors);
if(errors.length)process.exitCode=1;
