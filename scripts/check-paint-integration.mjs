import { JSDOM } from 'jsdom';
import { readFileSync as read } from 'node:fs';
import assert from 'node:assert/strict';
import { gamePresence } from '../cloudflare/app-observability-worker/src/game-presence.js';

// No external requests or live user data. Exercise the real card, frame and wallet.
const source = path => read(path, 'utf8');
const { window: host } = new JSDOM(source('index.html'), {
  url: 'https://app.test/alias-spy-games/', runScripts: 'outside-only', pretendToBeVisual:true,
});
try {
  const page = host.document;
  const $ = sel => page.querySelector(sel);
  host.fetch = async () => ({ ok: true, json: async () => ({}) });
  host.scrollTo = () => {};
  host.GameDisplay = { staticMenu: () => true, reducedMotion: () => true };
  host.CatalogSystem = { icon: () => '', refresh() {}, setRoomGames() {} };
  host.CatalogCarousel = { mount: () => ({updateGames(){}}) };
  host.AppAccess = { allowed: () => true, state: () => ({}) };
  host.WebSession = { userId: () => '90001' };
  const shared = 'cloudflare/full-preview/public/';
  for (const file of ['web/js/game-card-details.js', shared+'game-wallet.js',shared+'catalog.js','web/js/app.js']) host.eval(source(file));
  host.renderMainMenu();
  const link = '#catalog-games [data-launch="paint"]';
  assert.match($(link).textContent, /Краски Писания/);
  assert.match($(link+' img').src, /catalog-v1\/paint\.webp$/);
  $('[data-filter="company"]').click();
  assert.equal($(link),null);
  $('[data-filter="solo"]').click();
  $('[data-favorite="paint"]').click();
  assert.ok($('#favorites-dialog-games [data-launch="paint"]'));
  host.GameWallet.set(40);
  host.AppAccess.allowed = () => false;
  $(link).click();
  assert.equal($('iframe.game-frame'),null);
  host.AppAccess.allowed = () => true;
  const messages = [];
  host.WebSession.token = () => 'test';
  host.fetch = async () => ({ok:true,json:async()=>({ok:true,token:'test'})});
  host.WebSocket = class extends host.EventTarget {
    static OPEN = 1;
    readyState = 1;
    constructor(){super();queueMicrotask(()=>this.dispatchEvent(new host.Event('open')))}
    send(data){messages.push(JSON.parse(data))}
    close(){}
  };
  host.eval(source('web/js/presence-identity.js'));
  await new Promise(resolve=>setImmediate(resolve));
  $(link).click();
  const frame = $('#game-container iframe.game-frame');
  assert.match(frame.src,/web\/games\/paint\/index.html/);
  const win = frame.contentWindow;
  const html = source('web/games/paint/index.html');
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.scrollTo = () => {};
  win.ResizeObserver = class { observe(){} };
  win.requestAnimationFrame = () => 1;
  win.HTMLCanvasElement.prototype.getContext = () => ({fillRect(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}});
  win.HTMLDialogElement.prototype.showModal = function(){this.open=true};
  win.HTMLDialogElement.prototype.close = function(){this.open=false};
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>source('web/games/paint/'+m[1]));
  win.eval(scripts.join('\n') + `
    if(!sharedStars || paintPlayer!=='90001')throw Error('Missing host wallet');
    window.subjects=paintings.map(p=>[p.id,p.title]);
    switchMode(true);
    openGame(childById.get('grapes'),false);
    for(let i=0;i<8;i++){
      for(let j=0;j<pic.cells.length;j++)if(valid(j))paint(j);
      finishStroke();
    }
    if(!finished(pic)||balance()!==50||award(pic)!==0)throw Error('Incorrect credit');
    modal.close();
    openGame(childById.get('lilies'),false);
    offerHint();modal.close();buyHint();
    if(balance()!==50)throw Error('Charged for cancellation');
    offerHint();buyHint();buyHint();
    if(!valid(focusCell)||balance()!==40)throw Error('Incorrect debit');
    paintHost.WebSession.userId=()=>'90002';
    if(playerCurrent()||award(childById.get('grapes'))!==0)throw Error('Player isolation');
  `);
  for (const [subject,title] of win.subjects) {
    assert.equal(gamePresence('paint',{phase:'playing',subject}).title,title);
  }
  const states=messages.filter(m=>m.game==='paint' && m.gameState).map(m=>m.gameState);
  assert.ok(states.some(s=>s.phase==='menu' && !s.kids && s.completed===0));
  assert.ok(states.some(s=>s.phase==='menu' && s.kids && s.completed===0));
  assert.deepEqual(states.filter(s=>s.subject==='grapes').map(s=>s.phase),['playing','finished']);
  const finished=states.find(s=>s.phase==='finished');
  assert.deepEqual(finished,{phase:'finished',kids:true,subject:'grapes',percent:100,completed:1});
  assert.equal(states.at(-1).subject,'lilies');
  assert.equal(states.at(-1).completed,1);
  assert.equal(host.GameWallet.balance(),20);
  host.WebSession.userId = () => '90001';
  assert.equal(host.GameWallet.balance(),40);
  assert.equal($('[data-game-wallet]').textContent,'40');
  assert.equal(JSON.parse(host.localStorage.getItem('last_games_history'))[0],'Краски Писания');
  host.appGoToMainMenu();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(messages.at(-1).game,'');
  assert.equal(messages.at(-1).gameState,null);
  assert.equal($('iframe.game-frame'),null);
  assert.equal($('#menu-container').classList.contains('hidden'),false);
  assert.equal(new URL(host.location.href).searchParams.has('game'),false);
  host.Telegram={WebApp:{initData:'test'}};
  const user={id:'90001',game:'paint',gameState:gamePresence('paint',finished)};
  host.fetch=async url=>({ok:true,json:async()=>url.endsWith('/admin/live')
    ? {ok:true,onlineUsers:[user],currentGames:{paint:1}} : {ok:true,token:'test'}});
  page.body.innerHTML='<section class="admin-page"></section>';
  host.eval(source('web/js/admin-live-v3.js'));
  const card='[data-live-user="90001"]';
  for(let i=0;i<50&&!$(card);i++)await new Promise(resolve=>setTimeout(resolve,20));
  assert.match($('.admin-live-v3__games .is-active').textContent,/1Краски Писания/);
  assert.match($(card).textContent,/Краски Писания.*Детский режим.*Виноград Есхола.*Мини.*100%.*Готово 1\/30/s);
  user.gameState=gamePresence('paint',states[0]);
  await host.AdminLiveV3.refresh();
  assert.match($(card).textContent,/Обычный режим.*Выбирает картину.*Готово 0\/30/s);
  assert.doesNotMatch($(card).textContent,/Виноград Есхола/);
  console.log('PASS paint catalog, access, favorite, frame, history, shared stars, account isolation, live admin, exit');
} finally {host.close()}
