import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from './lib/playwright-app-fixture.mjs';
import { serveSabbathTestAsset } from './lib/sabbath-test-assets.mjs';

const root = path.resolve('web/games/moses-nile-v7');
const types = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.mp3':'audio/mpeg'};
const server = http.createServer((req,res) => {
  if (serveSabbathTestAsset(req,res)) return;
  const url = new URL(req.url,'http://localhost');
  const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'});
  res.end(fs.readFileSync(file));
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || '/usr/bin/google-chrome',args:['--disable-webgl','--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(16000);
  await page.route('https://telegram.org/**', route => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('moses-nile-best-v2', JSON.stringify({score:912,distance:340,lotuses:43}));
    window.addEventListener('playing',event => {
      if(event.target instanceof HTMLAudioElement) window.lastClip=event.target.src.split('/').pop().split('?')[0];
    },true);
    const Audio = window.Audio;
    window.Audio = class extends Audio {
      constructor() {
        super();
        this.addEventListener('playing',()=>window.lastClip=this.src.split('/').pop().split('?')[0]);
      }
    };
  });
  const url = process.env.STORY_PREVIEW || 'http://127.0.0.1:'+server.address().port+'/';
  await page.goto(url);
  const clip = n => page.waitForFunction(n => window.lastClip===n+'.mp3', n).catch(async e=>{throw new Error('Expected clip '+n+' got '+await page.evaluate(()=>window.lastClip),{cause:e});});
  const tap = selector => page.locator(selector).first().tap();
  const next = () => tap('#next');
  const progress = () => page.evaluate(() => Number(localStorage.getItem('moses-nile-exodus-v1')));
  await tap('#story-start');
  await clip(0);
  await tap('#story-mute');
  assert.equal(await page.evaluate(()=>window.gameAudio.enabled),false);
  await tap('#repeat');
  assert.equal(await page.evaluate(()=>window.gameAudio.enabled),true);
  await tap('#sample');
  await page.locator('#activity .little-hand').waitFor();
  await page.locator('#activity').tap({position:{x:8,y:8}});
  assert.equal(await progress(),0);
  const weave = async () => {
    for(let i=0;i<3;i++) await tap('.reed-row:enabled');
  };
  const scenes = [
    weave,
    async () => {await tap('.side0'); await tap('.side1');},
    async () => {await tap('.hit:enabled'); await clip(25); await tap('.hit:enabled');},
    async () => {await tap('.lid'); await clip(26); assert.equal(await progress(),3); await tap('.hit');},
    async () => {for(let j=0;j<4;j++) await tap('.step-stone:enabled');},
    async () => {await tap('.piece:enabled'); await tap('.piece:enabled:not(.picked)');},
  ];
  const rivers = [[],[0,1,2],[2,1,0],[0,1,2,3,4],[0,1,2,1,0]];
  for(const [i,play] of scenes.entries()) {
    await clip(i*2);
    await play();
    await clip(i*2+1);
    assert.equal(await progress(),i+1);
    await next();
    if(i===5) break;
    await page.waitForFunction(()=>window.__mosesV75State.playing);
    assert.ok(await page.evaluate(()=>window.__mosesV75State.items.every(item=>item.type==='lotus')));
    if(i===0) {
      await clip(12);
      await page.waitForFunction(()=>window.__mosesV75State.runTime>2.65);
      await page.locator('#guide').tap({force:true});
      await page.waitForFunction(()=>window.__mosesV75State.lane===0);
      await tap('#btn-pause');
      const distance = () => page.evaluate(()=>window.__mosesV75State.distance);
      const paused = await distance();
      await page.waitForTimeout(300);
      assert.equal(await distance(),paused);
      await tap('#resume-btn');
      if(!process.env.STORY_FULL) await page.evaluate(()=>{window.__mosesV75State.runTime=12.95;});
    } else {
      await clip(20+i);
      if(i===3 || i===4) {
        await tap('.actor2');
        assert.equal(await page.locator('.blooms .lit').count(),0);
      }
      for(const actor of rivers[i]) await tap(i===4 ? '.actor.lit' : '.actor'+actor);
      assert.equal(await page.locator('.blooms .lit').count(),rivers[i].length);
    }
    await page.locator('#story').waitFor({state:'visible'});
    if(i===1) {
      await page.reload();
      await tap('#story-start');
      await clip(4);
      await tap('#pages');
      await clip(28);
      assert.equal(await page.locator('#album button:enabled').count(),2);
      await tap('#album button:enabled');
      await clip(0);
      await weave();
      await clip(1);
      assert.equal(await progress(),2);
      await next();
      await clip(28);
      await next();
    }
  }
  for(const [i,answer] of ['Корзинка','Сестра','Дочь фараона'].entries()) {
    await clip(13+i);
    await tap('#recall button:not([aria-label="'+answer+'"])');
    await clip(17);
    assert.equal(await progress(),6+i);
    await tap('#recall button[aria-label="'+answer+'"]');
    await clip(18+i);
    await next();
  }
  await clip(16);
  await next();
  await clip(28);
  assert.equal(await page.locator('#album button:enabled').count(),6);
  await next();
  assert.equal(await progress(),9);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('moses-nile-best-v2'))),{score:912,distance:340,lotuses:43});
  await tap('#story-start');
  await clip(0);
  await tap('#story-home');
  await tap('#start-btn');
  await tap('#tut-skip');
  await page.waitForFunction(()=>window.__mosesV75State.playing && window.__mosesV75State.studyDeck.length===100);
  assert.equal(await page.evaluate(()=>window.__mosesV75FrameError),undefined);
  assert.deepEqual(errors,[]);
  console.log('OK: 6 interactive scenes, 5 river games, album, 28 clips, wrong taps, hint, sound, bird steering, pause, reload, 3 recall questions, replay, classic record and deck.');
} finally {
  await browser.close();
  server.close();
}
