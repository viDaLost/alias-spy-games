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
const wait=sel=>frame.locator(sel).first().waitFor({state:'visible',timeout:6000});
async function drag(points){
 for(const [i,p] of points.entries()){await page.mouse.move(p.x,p.y);if(!i)await page.mouse.down()}
 await page.mouse.up();await delay(200)
}
const actions={
 'twelve-tribes':async()=>{
  await click('[data-foes] [data-value="1"]');await click('[data-value="0"]');await click('[data-start]');await wait('.tt-play');
  for(let i=0;i<470;i++){
   const r=await page.evaluate(()=>{
    const $=s=>Array.from(document.querySelectorAll(s)).find(b=>!b.disabled&&b.offsetHeight&&!b.hidden);
    if($('.tt-results [data-next]'))return 'done';
    const b=$('button[data-camp]')||$('[data-catch]')||$('[data-shabbat]:not([aria-pressed=true])')||$('.tt-play button.is-live')||$('[data-pass]')||$('[data-draw]');
    if(b)b.click();return b?.getAttribute('class')||'-';
   });
   if(r==='done')break;
   if(i%70===0)console.log('tribes',i,r,(await page.locator('#game-container').innerText()).slice(-110).replaceAll('\n',' '));
   await delay(240)
  }
  await wait('.tt-results [data-next]');await shot('tribes-result');await click('.tt-results [data-next]');await wait('.tt-play')
 },
 quartet:async()=>{
  await click('[data-action=start-practice]');await wait('.qt-groups');
  for(let i=0;i<520;i++){
   const r=await page.evaluate(()=>{
    const $=s=>document.querySelector(s);
    if($('[data-action=restart-game]'))return 'done';
    const card=$('[data-action=table-card]:enabled');if(!card)return 'bot';
    if(card.getAttribute('aria-expanded')!=='true')card.click();
    const targets=document.querySelectorAll('[data-action=table-ask]');
    if(!targets.length)return 'none';
    const id=card.dataset.cardId;window.testAsk||={};window.testAsk[id]=(window.testAsk[id]||0)+1;
    targets[window.testAsk[id]%targets.length].click();return 'play';
   });
   if(r==='done')break;
   if(i%90===0)console.log('quartet',i,r,(await page.locator('#game-container').innerText()).slice(0,128).replaceAll('\n',' '));
   await delay(300);
  }
  await wait('[data-action=restart-game]');await shot('quartet-result');await click('[data-action=restart-game]');await wait('.qt-groups')
 },
 'biblical-match-three':async()=>{
  await click('.bmt-v13-resume button');await click('.bmt-prelevel .bmt-primary--large');await wait('.bmt-board');await delay(400);if(await page.locator('.bmt-tutorial [data-skip]').isVisible())await click('.bmt-tutorial [data-skip]');
  for(let move=0;move<48;move++){
   await page.waitForSelector('.bmt-result-card,.bmt-shell:not(.is-busy) .bmt-tile',{timeout:15000});
   if(await page.locator('.bmt-result-card').count())break;
   const r=await page.evaluate(()=>{
    const t=[...document.querySelectorAll('.bmt-tile')],w=Number(document.querySelector('.bmt-board').style.getPropertyValue('--bmt-cols'))||Math.sqrt(t.length);
    const a=t.map(o=>o.querySelector('.bmt-piece')?.getAttribute('src')||null),pairs=[];
    for(let i=0;i<a.length;i++)for(let d of [1,w]){
      const j=i+d;if(!a[i]||!a[j]||a[i]===a[j]||d===1&&(j%w===0))continue;
      [a[i],a[j]]=[a[j],a[i]];let value=0;
      for(let c of [i,j])for(let dir of [1,w]){
       let n=1;
       for(let s of [-dir,dir])for(let x=c+s;a[x]===a[c]&&(dir!==1||Math.floor(x/w)===Math.floor(c/w));x+=s)n++;
       if(n>=3)value+=n+(a[c]?.includes('bible.')?5:0);
      }
      [a[i],a[j]]=[a[j],a[i]];if(value>0)pairs.push({i,j,value})
    }
    const p=pairs.sort((p,q)=>q.value-p.value)[0];
    if(!p)return [false,a.length,w,a[0]];
    t[p.i].click();t[p.j].click();return [true,p.i,p.j,document.querySelector('#bmt-moves').textContent];
   });
   if(move%6===0)console.log('treasures',move,r);if(!r[0]){const hint=page.locator('.bmt-tile.is-hint');await hint.first().waitFor({timeout:14500});await hint.evaluateAll(ns=>ns.forEach(n=>n.click()))}
   await delay(400)
  }
  await wait('.bmt-result-card');await shot('treasures-result');console.log((await page.locator('.bmt-result-card').innerText()).slice(0,152));
  await click('.bmt-result-actions button')
 },
 'guess':async()=>{for(let i=0;i<2;i++){await click('[onclick^=revealCharacter]');await click('[onclick^=nextGuessPlayer]')}
 await wait('[onclick^=startGuessCharacterGame]');await shot('guess-result');await click('[onclick^=startGuessCharacterGame]');await wait('[onclick^=revealCharacter]')},
 'describe':async()=>{await page.fill('#playerCount','3');await click('[onclick^=startDescribeNewGame]');
 for(let i=0;i<3;i++){await click('[onclick^=revealDescribeCard]');await click('[onclick^=nextDescribePlayer]')}
 await wait('[onclick^=startDescribeCharacterGame]');await shot('describe-result');await click('[onclick^=startDescribeCharacterGame]');await wait('#playerCount')},
 'coimaginarium':async()=>{await wait('[onclick^=nextCoimaginarium]');const n=await page.evaluate(()=>{let i=0;while(i<100&&document.querySelector('[onclick^=nextCoimaginarium]')){document.querySelector('[onclick^=nextCoimaginarium]').click();i++}return i});assert.equal(n,65);await shot('coimaginarium-result');await click('[onclick^=startCoimaginarium]');await wait('[onclick^=nextCoimaginarium]')},
 'spy':async()=>{await click('[data-spy-mode=single]');await page.fill('#playerCount','3');await click('[onclick^=handleStartGame]');
 for(let i=0;i<3;i++){await click('#spy-reveal-btn');if(!i)await shot('spy-card');await click('#spy-next-btn')}
 await click('[onclick^=showFinalScreen]');await click('[onclick^=submitVote]');await wait('[onclick^=startSpyGame]');await shot('spy-result');await click('[onclick^=startSpyGame]');await wait('#playerCount')},
 'sacred-word':async()=>{await wait('.sw-kb-key');
 const word=await page.evaluate(()=>JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('sacred_word_levels_v4_'))]).word);
 for(const ch of new Set(word))if(/[А-ЯЁ]/.test(ch))await click('.sw-kb-key[data-letter="'+ch+'"]');
 await wait('#sw-next-level');await shot('sacred-win');await click('#sw-next-level');
 await page.evaluate(()=>{const w=JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('sacred_word_levels_v4_'))]).word;for(const c of 'АБВГДЕЖЗИКЛМН')if(!w.includes(c))document.querySelector('[data-letter='+c+']')?.click()});
 await page.getByText('Светильник угас',{exact:false}).first().waitFor();await shot('sacred-loss');await click('#sw-reset-btn');await wait('.sw-kb-key:not(.used)')},
 'bible-geography':async()=>{await click('.geo-mode--multi');for(let i=0;i<8;i++){await click('.geo-option');await click('.geo-check');await click('.geo-next')}await wait('[data-act=again]');await shot('geography-result');await click('[data-act=again]');await wait('.geo-option')},
 'bible-world':async()=>{await click('#level-easy');await click('#locationNumbers button');await frame.locator('#openAnswers:enabled').waitFor({timeout:18000});await click('#openAnswers');
 for(const k of ['regions','events','epochs']){await click('#'+k+' .choice')}
 await click('#submitGuess');await wait('#resultDialog[open]');await shot('world-result')},
 'bible-azbuka':async()=>{await click('#close-rules');await click('label:has(input[value=solo])');await click('#create');await wait('#playing');
 const cats=JSON.parse(fs.readFileSync(new URL('../cloudflare/bible-azbuka-online/synodal-dictionary.json',import.meta.url))).categories;
 const letter=(await page.locator('#letter').innerText()).trim().toLowerCase();
 let n=0;for(let i=0;i<5;i++){const word=Object.keys(cats[i].answers).find(v=>v[0]===letter&&v.length>2&&!v.includes(' '));if(word){await page.locator('#entry-'+i+' input').first().fill(word);n++}else await click('#skip-'+i)}
 assert.ok(n>0);await click('#check');await wait('#stop:enabled');await click('#stop');await wait('#results');await shot('azbuka-result');await click('#next-round');await wait('#playing')},
 'bible-wordsearch':async()=>{await wait('.ws-cell');await delay(500);
 const a=await page.evaluate(async()=>{
  const level=(await window.loadJSON('/web/data/bible_wordsearch_levels.json')).levels[0];
  const saved=Object.keys(localStorage).filter(k=>k.startsWith('bible_wordsearch_progress_v2_')).map(k=>JSON.parse(localStorage[k]).state?.[0]?.generatedWords).find(Boolean);
  return (saved||level.words).map(w=>w.path.map(([r,c])=>{const b=document.querySelector('.ws-cell[data-r="'+r+'"][data-c="'+c+'"]').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}}))
 });
 const balance=await page.evaluate(()=>GameWallet.balance());for(const path of a)await drag(path);
 await wait('#ws-win-next');const earned=await page.evaluate(()=>GameWallet.balance());assert.ok(earned>balance);console.log('STARS',balance,earned);await shot('search-result');await click('#ws-win-next');await wait('.ws-cell');
 await page.reload();await wait('.ws-cell');assert.equal(await page.evaluate(()=>GameWallet.balance()),earned)},
 'bible-wow':async()=>{await click('#wow-classic-open');await wait('.wow-btn-let');await delay(550);
 const words=JSON.parse(fs.readFileSync(new URL('../web/data/bible_wow_levels.json',import.meta.url))).levels[0].words;
 for(const word of words){
  const pts=await page.evaluate(w=>[...w].map(c=>{const b=document.querySelector('.wow-btn-let[data-letter='+c+']').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}}),word);
  await drag(pts);await delay(350)
 }
 await page.waitForFunction(()=>JSON.parse(localStorage.bibleWowCompleted||'[]').includes(1),undefined,{timeout:3500});await shot('wow-result')}
};
try{
 for(const [k,fn] of Object.entries(actions)){
 if(process.argv[3]&&!process.argv.slice(3).includes(k))continue;
 try{await page.evaluate(k=>Atlas.play(k),k);await delay(670);frame=page.frames().at(-1);await fn();console.log('PASS',k)}
 catch(e){console.log('FAIL',k,e.message.slice(0,250),(await page.locator('body').innerText()).slice(0,130));errors.push(k);await shot(k+'-error').catch(()=>{})}
 frame=page;await page.evaluate(()=>{if(document.body.dataset.mode)appGoToMainMenu()});await delay(280)
 }
}finally{await b.close()}
console.log('errors',errors);if(errors.length)process.exitCode=1;
