import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright-core';
const [phase='before',dir='../'+phase,port='']=process.argv.slice(2);
fs.mkdirSync(dir,{recursive:true});
const base=phase==='before',root=path.resolve(base?'.':'preview-dist/atlas');
const server=http.createServer((r,s)=>{
 const url=new URL(r.url,'http://localhost'),file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){s.writeHead(404).end();return}
 s.setHeader('content-type',({js:'application/javascript',mjs:'application/javascript',css:'text/css',html:'text/html; charset=utf-8',json:'application/json',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2'})[file.split('.').pop()]||'application/octet-stream');
 if(base&&url.pathname==='/')return s.end(fs.readFileSync(file,'utf8').replace(/(<meta name="promised-land-app" content=")[^"]+/, '$1/cloudflare/promised-land-preview/public/index.html'));
 fs.createReadStream(file).pipe(s)
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+(port||server.address().port);
const b=await chromium.launch({executablePath:process.env.CHROME_BIN || chromium.executablePath().replace(/chromium-(\d+).*/, 'chromium_headless_shell-$1/chrome-linux/headless_shell'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info']});
const result={phase,browser:b.version(),runs:[],games:{},memory:[],errors:[],external:[]};
async function create(width=390,height=844){
 const c=await b.newContext({viewport:{width,height},isMobile:width<800,hasTouch:true,serviceWorkers:'block'});
 await c.addInitScript(()=>{window.__APP_TELEMETRY_DISABLED__=true;localStorage.setItem('game_rules_seen_v1',JSON.stringify(Object.fromEntries('alias coimaginarium guess describe spy quartet twelve-tribes promised-land bible-sketch bible-wow bible-azbuka bible-wordsearch sacred-word bible-geography bible-world kids-ark-pairs moses-nile biblical-match-three'.split(' ').map(k=>[k,true]))));const Native=Date,start=+new Native('2026-10-13T08:00:00Z')-Native.now(); window.Date=class extends Native{constructor(...a){super(...(a.length?a:[Native.now()+start]))}static now(){return Native.now()+start}}});
 const p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.message));
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()), same=u.origin===url;
  if(u.host==='telegram.org')return r.fulfill({contentType:'application/javascript',body:'window.Telegram={WebApp:{initData:"",ready(){},expand(){},HapticFeedback:{impactOccurred(){},selectionChanged(){}}}}'});
  if(u.pathname.endsWith('/app/time'))return r.fulfill({json:{now:+new Date('2026-10-13T08:00:00Z')}});
  if(u.pathname.endsWith('/app/access'))return r.fulfill({json:{ok:true,success:true,allowed:true,botDialogStarted:true,userId:'17617578'}});
  if(u.pathname.endsWith('/bible-world/access'))return r.fulfill({status:204});
  if(base&&u.pathname.endsWith('standalone-app-access.js'))return r.fulfill({contentType:'application/javascript',body:`(async()=>{window.StandaloneAppProof={testUserId:'17617578'};document.documentElement.classList.add('standalone-access-allowed');for(const n of document.querySelectorAll('script[data-app-access-src]')){const s=document.createElement('script');s.src=n.dataset.appAccessSrc;await new Promise((ok,fail)=>{s.onload=ok;s.onerror=fail;n.after(s)})}})()`});
  if(same)return r.continue();
  result.external.push(u.host+u.pathname.slice(0,45));return r.abort()
 });
 await p.routeWebSocket('**/*',ws=>ws.close());
 await p.goto(url,{waitUntil:'commit'});
 try{await p.waitForFunction(base=>!document.documentElement.matches('.app-booting,.app-menu-preparing')&&document.querySelector(base?'#catalog-games [data-launch]':'#atlas [data-play]'),base,{timeout:6000,polling:'raf'})}catch(e){console.log(await p.locator('body').innerText(),result.errors,result.external.slice(-8));throw e}
 const ready=await p.evaluate(()=>performance.now());
 await p.waitForTimeout(1000);
 const m=await p.evaluate(()=>{let a=performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation'));return {fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,bytes:a.reduce((n,x)=>n+x.encodedBodySize,0),requests:a.length,heap:performance.memory.usedJSHeapSize}});
 console.log(width,height,ready,m);if(width===390) result.runs.push({...m,ready});
 await p.screenshot({path:dir+'/home-'+width+'.png'});
 return p
}
async function memory(p,i){
 const session=await p.context().newCDPSession(p);await session.send('HeapProfiler.collectGarbage');const usage=await session.send('Runtime.getHeapUsage');result.memory.push({i,heap:usage.usedSize,...await session.send('Memory.getDOMCounters')});await session.detach()
}
async function fps(p){return p.evaluate(()=>new Promise(ok=>{let frames=[];function run(t){frames.push(t);if(frames.length<61)return requestAnimationFrame(run);let times=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b);ok([60000/(t-frames[0]),times[56],times.at(-1)])}requestAnimationFrame(run)}))}
try{
 const p=await create(),games=await p.evaluate(base=>base?[...new Set(Array.from(document.querySelectorAll('#catalog-games [data-launch]'),x=>x.dataset.launch))]:window.Atlas.games.map(x=>x.key),base);
 console.log(games,await p.locator('body').innerText().then(x=>x.slice(0,240)));
 if(process.env.TRANSITIONS){
  const route=['alias','guess','coimaginarium','describe','spy','alias','guess','coimaginarium','describe','spy','alias'];
  result.switches=[];
  for(const [i,key] of route.entries()){
   if(i){
    await p.evaluate(()=>{window.t0=performance.now();window.goToMainMenu()});
    await p.waitForFunction(base=>!document.body.dataset.mode&&document.querySelector(base?'#catalog-games [data-launch]':'#atlas [data-play]')?.getClientRects().length,base,{timeout:3500});
    await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res()))));
   }
   await p.evaluate(k=>{window.Atlas?window.Atlas.play(k):window.showGame(k)},key);
   await p.waitForFunction(k=>document.body.dataset.currentGame===k&&Array.from(document.querySelectorAll('#game-container button:enabled')).some(b=>b.getClientRects().length),key,{timeout:4000});
   if(i)result.switches.push({from:route[i-1],to:key,ms:await p.evaluate(()=>performance.now()-window.t0)});
   await p.waitForTimeout(380)
  }
  console.log(result.switches,result.errors);
  fs.writeFileSync(dir+'/transitions.json',JSON.stringify({switches:result.switches,errors:result.errors},null,2));
 }else{
 result.menuFPS=await fps(p);await memory(p,0);
 for(let i=0;i<30;i++){
 const key=games[i%games.length],first=i<games.length;
 try{
 await p.evaluate(k=>{window.t0=performance.now();window.Atlas?window.Atlas.play(k):window.showGame(k)},key);
 await p.waitForFunction(k=>document.body.dataset.currentGame===k&&document.querySelector('#game-container')?.children.length&&!document.querySelector('#game-container .app-game-loading')&&[...document.querySelectorAll('#game-container iframe')].every(f=>f.contentDocument?.body?.innerText.trim().length),key,{timeout:4000});
 let ms=await p.evaluate(()=>performance.now()-window.t0);
 await p.waitForTimeout(first?650:180);
 if(first){
 const fr=p.frames().at(-1);const body=await fr.locator('body').innerText({timeout:1500});
 console.log(key,Math.round(ms),body.slice(0,95).replaceAll('\n',' '));
 const html=await fr.evaluate(()=>(document.querySelector('#game-container')||document.body).innerHTML);
 fs.writeFileSync(dir+'/'+key+'.html',html);await p.screenshot({path:dir+'/'+key+'.png',timeout:4500});result.games[key]={ms,text:body.slice(0,120),fps:i<2?await fps(p):null}
 }
 }catch(e){console.log(key,e.message.slice(0,100));result.errors.push(key+': '+e.message.slice(0,100));await p.screenshot({path:dir+'/error-'+key+'.png'})}
 await p.evaluate(()=>{document.querySelector('[data-sheet-close]')?.click();window.goToMainMenu()}); await p.waitForTimeout(220);
 if([5,10,18,20,25,30].includes(i+1))await memory(p,i+1);
 fs.writeFileSync(dir+'/report.json',JSON.stringify(result,null,2))
 }
 await p.context().close();
 for(const [w,h] of [[320,568],[360,800],[430,932],[768,1024],[1024,768],[1920,1080],[390,844],[390,844]]){
 let t=await create(w,h);await t.context().close()
 }
 console.log(result.memory,result.errors,result.external.slice(0,10));fs.writeFileSync(dir+'/report.json',JSON.stringify(result,null,2))
 }
}finally{await b.close();server.close()}
