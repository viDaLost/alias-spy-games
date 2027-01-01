const canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),storage='jerusalem.courts.v8.',song=$('song');
let music=true,sound,painted=0,lastPaint=0,lastSave=0,lastTap=0,lastHint=-1,hintTime=0,hot='',lastHorn=0;
function loadGame(k='auto'){
 try{let s=JSON.parse(localStorage.getItem(storage+k));return s?.id===1&&s.r&&s.walls?.length===12?s:null}catch{return null}
}
function persist(k='auto'){
 if(!running||G.stroll)return false;try{localStorage.setItem(storage+k,JSON.stringify(G));return true}catch{return false}
}
let master,musicBus;
const controlSets=['Смешанное','Жесты','Кнопки','Клавиатура'];
const tips=[
 'Касание дороги или стрелка — шаг. Два нажатия с удержанием — рысь. Верхняя цель ведёт по сюжету. Золотая кнопка — дело рядом.',
 'Ведите пальцем вбок для езды. Смахните вниз для цели, вверх для действий рядом. Два пальца меняют масштаб.',
 'Удерживайте стрелки. Короткое нажатие даёт один шаг. Золотая кнопка выполняет цель.',
 'A и D или стрелки — движение. Е или пробел — дело рядом. R — цель, Shift — рысь. Q — рядом, B — город, M — карта, Esc — пауза. Плюс и минус — масштаб.'
];
let mode=0,zoom=1;
try{let v=JSON.parse(localStorage.getItem('lantern.settings'));if(v){mode=v.mode;zoom=v.zoom;music=v.music;v.volumes.forEach((v,i)=>volumes[i]=v)}}catch{}
function saveSettings(){
 try{localStorage.setItem('lantern.settings',JSON.stringify({mode,zoom,music,volumes}))}catch{}
}
function setMusic(v){
 music=v;song.volume=1;if(musicBus)musicBus.gain.value=volumes[0]*.52;song.muted=!v||!volumes[0];
 if(v){
 try{
 sound??=new (window.AudioContext||window.webkitAudioContext)();
 if(!master){master=sound.createGain();master.connect(sound.destination);
 if(sound.createMediaElementSource){try{let track=sound.createMediaElementSource(song);musicBus=sound.createGain();musicBus.gain.value=volumes[0]*.52;track.connect(musicBus);musicBus.connect(master)}catch{}}}
 sound.resume().catch(()=>{});master.gain.value=1;emitSound=outputSound
 }catch{}
 if(!musicBus)song.volume=volumes[0]*.52;
 song.play().catch(()=>{})
 }else{song.pause();emitSound=null;if(master)master.gain.value=0}
 saveSettings()
}
function settingsMenu(){
 return head('Управление')+row(controlSets.map((t,i)=>button((mode===i?'✓ ':'')+t,refresh(()=>{mode=i;resize();saveSettings()},'settings'))).join(''))+
 line(tips[mode])+head('Масштаб • '+round(zoom*100)+'%')+
 row([.8,1,1.32,1.5,1.7].map(v=>button(round(v*100)+'%',refresh(()=>setZoom(v),'settings'))).join(''))+
 head('Громкость')+button(music?'Выключить звук':'Включить звук',refresh(()=>setMusic(!music),'settings'))+
 ['Музыка','Окружение','Действия','Интерфейс'].map((t,i)=>'<label class="volume">'+t+'<input type="range" min="0" max="100" value="'+round(volumes[i]*100)+'" data-vol="'+i+'"></label>').join('')+button('К паузе',()=>openTab('pause'))
}
document.addEventListener('input',e=>{
 let i=e.target.dataset.vol;
 if(i!=null){volumes[i]=Number(e.target.value)/100;setMusic(music)}
});
function setZoom(v){zoom=clamp(v,.8,1.7);resize();saveSettings()}
function soundFx(){cue('tap',G.r.x,.75,3)}
function resize(){
 let a=innerWidth/innerHeight;
 H=G?.stroll?round(a<1?clamp(276/a,400,656):Math.max(302,Math.min(435,766/a))):watchSeat?round(a<1?Math.max(230,136/a):176):round(clamp(a<1?530:Math.min(766,Math.max(620,innerWidth))/a,327,552)/zoom);
 W=round(H*a);$('game').dataset.mode=mode;canvas.width=W;canvas.height=H;
 for(let k of art.keys())if(k.startsWith('sky'))art.delete(k);if(art.size>220)art.clear();cacheY=0;dirty=true;if(G)normaliseRoad()
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+({
 coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7l4 5-4 5-4-5z',bread:'M3 16C-1 5 20 1 22 12v5L4 19zM7 8l3 5M13 6l3 5',
 water:'M12 2C7 9 5 12 5 15a7 7 0 0014 0c0-3-3-7-7-13M8 15q0 3 3 3',
 people:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-9 8-9t8 9z',book:'M3 3h7l2 2 2-2h7v17h-7l-2 2-2-2H3zM12 5v17',wall:'M2 5h4v4h4V5h4v4h4V5h4v15h-8v-5h-4v5H2z',
 lamp:'M6 9h12v10H6zM9 8V5a3 3 0 016 0v3M5 21h14M12 12v4',shield:'M12 2l9 4v5q0 6-9 11-9-5-9-11V6zM12 7v9',pin:'M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13M15 9a3 3 0 11-6 0 3 3 0 116 0',
 wheat:'M3 21L19 5M16 8V4l5-2-1 6zM11 13L9 6l4 1 1 3M7 17l-3-6 4 1 2 3M8 17l6 3 1-4-4-1M13 12l6 3 1-4-4-1',
 hammer:'M3 21l9-12 3 3-9 10zM6 6l5-4 10 8-4 5z',box:'M2 8l10-6 10 6v10l-10 5-10-5zM2 8l10 5 10-5M12 13v10'
 }[k]||'M4 12h16M14 6l6 6-6 6')+'"/></svg>';
function cover(){
 $('stroll').hidden=true;
 endView();running=false;closeBook();fresh(false);G.title=true;G.hour=17.98;G.r.x=-1190;G.r.cam=-1148;G.r.dir=1;G.people[0].x=-1074;G.people[1].x=-1016;G.walls[0].l=1;G.plots[1].l=2;
 G.walls[4].l=1;G.plots[3].l=2;G.plots[5].l=1;$('game').hidden=true;$('cover').hidden=false;
 let old=loadGame();
 handlers=[];$('cover').innerHTML='<svg class="seal" viewBox="0 0 100 50" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 45h90M22 44V23h5v5h5v-5h5v12h5V17h6v4h5v-4h5v18h5V23h5v5h5v-5h5v21M46 44v-6a4 4 0 0 1 8 0v6M32 20Q50 1 68 20M50 0v8M28 5l5 8M72 5l-5 8M85 17l-5 2M15 17l5 2"/></svg><div class="kicker">Библейские игры · Город мастеров</div><h1>Иерусалим</h1><h2>Камень за камнем</h2><div class="row">'+(old?button('Продолжить',()=>begin(old),'gold'):'')+button(old?'Начать заново':'Начать путь',()=>{if(old){begin(old);openTab('reset')}else begin()},old?'':'gold')+button('Прогулка по городу',startWalk)+'</div>';
}
function begin(s){
 endView();closeBook();running=true;fraction=1;lag=0;mark=performance.now();lastHint=-1;hot='';lastHorn=0;
 if(s)restore(s);else{fresh();G.intro=false}
 $('cover').hidden=true;$('game').hidden=false;setMusic(music);persist();
 if(G.story)storytelling();
 render()
}
function html(id,v){let a=$(id);if(a.memo!==v){a.innerHTML=v;a.memo=v}}
function updateHud(){
 if(!running||menu)return;
 if(G.stroll){walkInfo();return}
 let r=G.r,story=command(),q=streetOrder(story),near=q.x==null||at(q.x),dist=story.x==null||at(story.x)?0:Math.ceil(Math.abs(story.x-r.x)/10),dir=q.x<r.x?'←':'→',going=r.aim!=null;
 let hh=String(Math.floor(G.hour)).padStart(2,'0'),mm=String(Math.floor(G.hour%1*6)*10).padStart(2,'0');
 html('clock',hh+':'+mm+'  ×'+G.speed);
 let guest=G.table?.guests.find(i=>canObserve(G.people[i]));
 let volunteer=G.people.find(a=>a.relay&&canObserve(a));
 $('demo').hidden=G.hewer==null&&guest==null&&!volunteer||!!watchSeat||!!G.alert;
 html('demo',G.hewer!=null?'Рассмотреть работу':guest!=null?'За общий стол':'Вместе с мастером');
 if(watchSeat){observeHud();return}
 html('book',icon('book')+'Город '+G.level);
 html('stock',['coin','bread','water','people','wall'].map(k=>'<span>'+icon(k)+(k==='people'?G.people.length:k==='wall'?count()+'/12':G.stock[k])+'</span>').join(''));
 html('compass',icon(story.icon)+story.title+(!dist?'':'<span>'+(story.x<r.x?'←':'→')+' '+dist+' м</span>'));
 let top=going?'Остановиться':near?q.verb:!G.families&&!G.esc?'К семье ←':dir+' Поехать';
 if(mode===1)top=going?'↓ Остановиться':near?'↓ '+top:'↓ К цели';if(mode===3)top='E · '+top;
 html('do',top+'<small>'+(going?'В пути':near?q.hint:q.verb)+'</small>');
 $('do').disabled=!!G.task;
 let a=G.alert;
 $('alarm').hidden=!a;if(a){html('alarm',a.retreat?'Отбой':icon('shield')+protection()+'/'+a.need+' · '+Math.ceil(a.time)+' с');if(G.scare!==lastHorn){lastHorn=G.scare}}
 if(G.parade){$('game').hidden=true;return}
 $('game').hidden=false;
 let i=G.hints[0],showHint=G.coach&&i!=null;
 if(i!==lastHint){hintTime=G.time;lastHint=i}
 if(showHint&&G.time-hintTime>12){G.hints.shift();showHint=false}
 $('game').classList.toggle('coaching',showHint);
 let msg=G.time<G.until?G.tip:'';
 let lesson=q===story||G.roadPin!=null?firstHint(q):null;
 if(q!==story&&G.roadPin==null){msg=msg||'Задание главы ↑';showHint=false}
 if(r.winded&&!msg)msg='Ослик устал. Дайте ему передохнуть.';
 $('hint').hidden=!(lesson&&G.coach&&!G.hideStep||showHint&&!lesson);
 if(lesson&&G.coach&&!G.hideStep){
 html('hint','<strong>'+lesson[0]+' · ×</strong>'+lesson[1]);msg='';showHint=true
 }else if(showHint&&!lesson){
 let [name,body]=learning[i];
 if(i===0)body=G.esc?'Езжайте к воротам. Команды для семьи — в «···».':at(-1330)?'Семья сама последует за вами.':'Коснитесь цели, чтобы ехать. Или зажмите ‹ слева.';
 if(!i&&mode&&!at(-1330)&&!G.esc)body=tips[mode];
 if(i===1)body='Внесите материалы. Пока мастер в пути, расчистите место. Затем помогите с кладкой.';
 if(i===2)body='Езжайте к полю. Разгрузите зерно у склада, постройте мельницу и пекарню.';
 if(i===5)body='Выберите участок в книге. Цель приведёт к нужному сырью и мастерской.';
 html('hint','<strong>'+name+' · ×</strong>'+body);msg=''
 }
 if(!msg&&!showHint&&G.coach&&G.esc)msg=G.esc.wait?'Семья ждёт. Откройте «···».':'Семья идёт следом · '+Math.ceil(Math.abs(G.esc.x-r.x)/10)+' м';
 if(q===story&&!lesson&&!msg&&!showHint&&!going&&!r.v&&!G.esc&&G.nightTrip<0&&G.level>=2&&!G.task){
 let opt=localOptions()[0];
 if(opt&&(!near||q.verb!==opt[0]))msg=(mode===3?'Q':mode===1?'↑':'···')+'   '+opt[0]+' • '+opt[1]
 }
 $('game').classList.toggle('travelling',!!(r.v||going)&&!showHint&&!G.alert);
 html('toast',msg);dirty=false
}
function render(){
 paint(ctx,W,H);
 if(running)updateHud()
}
let lastNative=0,lag=0;
const quantum=1/60;
function tick(){
 requestAnimationFrame(tick);lastNative=performance.now();advance(lastNative)
}
// Some embedded WebViews throttle RAF even while a game is visible.
function recoverFrames(){
 let now=performance.now(),due=running&&!menu&&!document.hidden&&now-lastNative>240;
 setTimeout(recoverFrames,due?16:82);
 if(due&&now-mark>13)advance(now)
}
function advance(now){
 if(now-mark<5)return;
 let elapsed=clamp((now-mark)*.001,0,.24);mark=now;
 if(document.hidden){lag=0;return}
 if(menu){if(dirty){paint(ctx,W,H);dirty=false}return}
 if(!running){
 if(now-lastPaint<40)return;
 G.time=now*.001;G.r.cam=-1148+sin(G.time*.16)*26;paint(ctx,W,H);lastPaint=now;return
 }
 // RAF and the visible-WebView wakeup both consume this single elapsed-time budget.
 lag=Math.min(.48,lag+elapsed*G.speed);
 while(lag>=quantum&&!menu){
 remember(G.r);for(let p of G.people)remember(p);
 if(G.esc?.members)for(let p of G.esc.members)remember(p);
 step(quantum);lag-=quantum;
 if(G.stroll)walkSky(quantum);
 if(press&&G.time>=press.next){
 let j=press.site.job;
 if(!j||!at(press.site.x)||G.r.aim!=null||G.alert&&!G.alert.retreat){press=null}
 else if(j.delivered){helpBuild(press.site);press.next=G.time+.47;dirty=true}
 }
 if(G.story){endView();lag=0;$('game').hidden=false;persist();storytelling();break}
 }
 fraction=menu?1:lag/quantum;
 if(watchSeat){
  if(!canObserve(observer()))endView();
  else followView(elapsed)
 }
 paint(ctx,W,H);painted++;
 if(dirty||now-lastPaint>95){updateHud();lastPaint=now}
 if(now-lastSave>2300){persist();lastSave=now}
}
function canObserve(a){
 return a&&onStreet(a)&&!G.parade&&!G.story&&G.nightTrip<0&&!G.alert
}
function followCitizen(a){
 if(!canObserve(a))return;
 closeBook();drive=0;press=null;touches.clear();pinch=null;pointer=-1;
 watchSeat={id:a.i,camera:a.x};
 $('game').classList.add('observing');$('observe').hidden=false;
 html('watched',badge(a)+'<span>'+a.name+'<small>'+roles[a.role]+'</small></span>');
 resize();followView(1);render();mark=performance.now()
}
function endView(){
 if(!watchSeat)return;
 watchSeat=null;$('game').classList.remove('observing');$('observe').hidden=true;resize();dirty=true
}
function observeHud(){
 const a=observer();if(!a)return;
 html('purpose',reportJob(a));
 let t=a.task,km=Math.ceil(Math.abs(a.x-a.to)/10);
 html('route',(km&&a.moving?'Ещё '+km+' м · ':'')+workDetail(a));
 let k=null;
 if(a.relay)k=(a.relay.phase+(a.relay.phase===1?clamp(1-Math.abs(a.to-a.x)/35,0,1):a.relay.p))/3;
 else if(a.hand)k=a.hand.p;
 else if(t?.build){let j=(t.wall?G.walls:G.plots)[t.site].job;k=j?.progress}
 else if(t?.hewing&&t.phase===1)k=t.work/3.2;
 else if(t&&t.work>0&&t.phase===1)k=t.work*(1+Math.min(14,a.skill)*.035)/3.7;
 $('pace').parentNode.hidden=k==null;
 if(k!=null)$('pace').style.width=clamp(round(k*100),0,100)+'%';
 dirty=false
}
function execute(stop=true){
 if(!running||menu||G.parade)return;
 if(G.r.aim!=null&&stop){G.r.aim=null;G.r.v=0}
 else{
 let q=command();
 if(!stop){G.roam=false;doOrder(q)}
 else doOrder(streetOrder(q))
 }
 soundFx(516);persist();dirty=true
}
document.addEventListener('click',e=>{
 let item=e.target.closest('button[data-b]');if(item){cue('tap',G.r.x,.65,3);handlers[item.dataset.b]?.();return}
 if(!running||menu||G.parade)return;
 let id=e.target.closest('button')?.id;
 if(G.stroll){walkClick(id);return}
 if(id==='demo'){
  let p=G.people[G.hewer??G.table?.guests.find(i=>canObserve(G.people[i]))]||G.people.find(a=>a.relay&&canObserve(a));
  if(p)followCitizen(p);return
 }
 if(watchSeat){
  if(id==='return'){endView();render()}
  else if(id==='watched'){let a=observer();endView();resident(a)}
  else if(id==='menu'){endView();openTab('pause')}
  else if(id==='clock'){G.speed=G.speed===1?2:G.speed===2?3:1;dirty=true}
  return
 }
 if(id==='do'&&mode!==3&&(e.detail===0||performance.now()>ignoreClick))execute();
 if(id==='compass')execute(false);
 if(id==='clock'){G.speed=G.speed===1?2:G.speed===2?3:1;dirty=true}
 if(id==='hint'){G.hints.shift();G.hideStep=true;dirty=true}
 if(id==='menu')openTab('pause');
 if(id==='near')openTab('near');
 if(id==='stock')openTab('store');
 if(id==='book')openTab('city');
 if(id==='alarm')openTab('watch')
});
let pointer=-1,pinch=null,press=null,pressId=null,lastSide=0,lastRide=-1000,ignoreClick=0;
function pressBuild(id){
 let q=streetOrder(command()),site=projects().find(s=>s.x===q.x&&at(s.x));
 if(q.verb!=='Помочь строить'||!site?.job.delivered||G.r.aim!=null)return false;
 press={site,next:G.time+.49};pressId=id;execute();return true
}
function startDrive(d,fast=false){
 let t=performance.now();
 G.r.boost=fast||d===lastSide&&t-lastRide<380;
 lastRide=t;lastSide=d;drive=d;G.r.held=0;G.r.aim=null
}
const touches=new Map();
function spacing(){
 let [p,q]=touches.values();return Math.max(12,Math.hypot(p.x-q.x,p.y-q.y))
}
document.addEventListener('pointerdown',e=>{
 if(!running||menu||G.parade||mode===3&&!G.stroll||watchSeat)return;
 if(e.target.closest('#do')&&mode!==1&&pressBuild(e.pointerId)){e.preventDefault();ignoreClick=Infinity;return}
 if(e.target===canvas){
 e.preventDefault();canvas.setPointerCapture?.(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
 if(touches.size>=2&&mode!==2){drive=0;pinch={d:spacing(),z:zoom}}
 return
 }
 let s=e.target.id==='left'?-1:e.target.id==='right'?1:0;
 if(s&&mode!==1){e.preventDefault();e.target.setPointerCapture?.(e.pointerId);pointer=e.pointerId;startDrive(s);lastTap=performance.now()}
});
document.addEventListener('pointermove',e=>{
 let s=touches.get(e.pointerId);if(!s||menu)return;
 s.x=e.clientX;s.y=e.clientY;
 if(G.stroll)return;
 if(pinch&&touches.size>=2){
 let z=clamp(round(pinch.z*spacing()/pinch.d*10)*.1,.8,1.7);
 if(Math.abs(z-zoom)>.07)setZoom(z);return
 }
 let dx=s.x-s.ox,dy=s.y-s.oy;
 if(mode===1&&!pinch&&Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)){if(!s.ride||drive!==Math.sign(dx))startDrive(Math.sign(dx));s.ride=true;G.r.boost=Math.abs(dx)>65}else if(s.ride&&Math.abs(dx)<9)drive=0;
});
for(let evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,e=>{
 if(e.pointerId===pressId){press=null;pressId=null;ignoreClick=performance.now()+240;return}
 if(e.pointerId===pointer){if(drive&&!menu&&evt==='pointerup'&&performance.now()-lastTap<140)go(G.r.x+drive*43);drive=0;pointer=-1}
 let t=touches.get(e.pointerId);if(!t)return;
 touches.delete(e.pointerId);
 if(pinch){if(!touches.size)pinch=null;return}
 if(t.ride){if(evt==='pointerup'&&drive&&G.r.held<.14)go(G.r.x+drive*43);drive=0;return}
 if(evt!=='pointerup'||menu||G.parade)return;
 let dx=e.clientX-t.ox,dy=e.clientY-t.oy;
 if(G.stroll){
  if(Math.abs(dx)>34){walkTo(dx<0?1:-1);return}
  let x=G.r.x+(e.clientX/innerWidth-.5)*W;
  let wall=nearest(x,G.walls);walkTarget(wall.id);return
 }
 if(mode===1&&Math.abs(dy)>29&&Math.abs(dx)<Math.abs(dy)){if(dy>0)execute();else openTab('near');return}
 let rect=canvas.getBoundingClientRect(),x=Math.round(atFrame(G.r,'cam'))-Math.floor(W/2)+(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
 // Decorative margins are not hit targets. Clamp only the destination, never the pick ray.
 if(x<roadMin||x>limitRoad()){
 if(mode!==2)go(clamp(x,roadMin,limitRoad()));return
 }
 if(mode!==2&&G.level>=4&&!G.esc&&!G.pack&&!G.task&&!G.haul&&G.delivery==null&&(!G.alert||G.alert.retreat)){
 let i=stops.findIndex((s,i)=>roadOpen(i)&&Math.abs(s.x-x)<23&&Math.abs(y-roadSignY(i))<22);
 if(i>=0){if(at(stops[i].x))doOrder(roadOrder(i));else routeStop(i);persist();return}
 }
 if(mode!==2&&!G.families&&!G.esc&&Math.abs(x-G.country[4].x)<82){go(G.country[4].x);return}
 let a=pickResident(x,y);
 if(a&&Math.abs(x-G.r.x)>13){resident(a);return}
 if(mode===2)return;
 if(at(x,23)&&y>Y-72&&y<Y+30)openTab('near');else{G.roam=true;G.roadPin=null;go(x)}
});
document.addEventListener('keydown',e=>{
 if(e.repeat||!running)return;
 if(G.stroll){
  if(e.code==='Escape')walkClick('leaveWalk');
  if(['KeyD','ArrowRight'].includes(e.code))walkTo(1);
  if(['KeyA','ArrowLeft'].includes(e.code))walkTo(-1);
  return
 }
 if(watchSeat){if(['Escape','Space','KeyE'].includes(e.code)){e.preventDefault();endView();render()}return}
 if(e.key==='Escape'){if(menu&&!G.story&&!G.intro)closeBook();else if(!menu)openTab('pause');return}
 if(menu||G.parade||mode===1||mode===2)return;
 if(e.code==='KeyB')openTab('city');if(e.code==='KeyM')openTab('map');
 if(e.code==='Equal'||e.code==='Minus')setZoom(zoom+(e.code==='Equal'?.1:-.1));
 if(['ArrowLeft','KeyA'].includes(e.code))startDrive(-1,e.shiftKey);if(['ArrowRight','KeyD'].includes(e.code))startDrive(1,e.shiftKey);
 if(e.key==='Shift')G.r.boost=true;
 if(e.code==='KeyR')execute(false);
 if(['Space','KeyE'].includes(e.code)){e.preventDefault();if(!pressBuild(e.code))execute()}
 if(e.code==='KeyQ')openTab('near')
});
document.addEventListener('keyup',e=>{if(e.code===pressId){press=null;pressId=null}if(e.key==='Shift')G.r.boost=false;if(['ArrowRight','KeyD','ArrowLeft','KeyA'].includes(e.code))drive=0});
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>{drive=0;press=null;pressId=null;ignoreClick=0;touches.clear();pointer=-1;pinch=null;persist()});
window.addEventListener('pagehide',()=>persist());
document.addEventListener('visibilitychange',()=>{mark=performance.now();lag=0;drive=0;press=null;pressId=null;ignoreClick=0;persist();if(document.hidden)song.pause();else if(running)setMusic(music)});
resize();cover();requestAnimationFrame(tick);recoverFrames();
if(new URLSearchParams(location.search).get('walk')==='1')startWalk()



function firstHint(q){
 let h;
 if(G.alert?.first){
 let a=G.alert;
 return a.retreat?['Ворота Долины',a.won?'Отряд уходит. Теперь городу понадобится хлеб.':'Отряд ушёл с припасами. Пополните запасы.']:['Труба дозора','Слева приближается отряд. Закройте ворота, укройте людей и созовите стражу.']
 }
 if(G.alert||G.manual||G.free||G.delivery!=null)return;
 if(G.roadPin!=null)return ['Дорога · '+stops[G.roadPin].label,'У знака нажмите золотую кнопку. Для возврата к главе откройте «···».'];
 if(G.invite&&G.coach&&!G.harvested&&!G.pack&&!G.task)return ['Открылись дороги','Коснитесь знака огня над столбом или продолжайте к полю. Все места — в книге города.'];
 if(!G.era){
 if(!G.esc&&!G.families&&G.r.aim!=null)h=['1 / 5 · Костёр слева','Едем к костру. Семья пойдёт следом сама.'];
 else if(!G.esc&&!G.families)h=['1 / 5 · Зоровавель',mode===1?'Смахните вниз, чтобы встретить семью.':mode===3?'Нажмите E, чтобы встретить семью.':'Нажмите «К семье». Люди у костра пойдут с вами бесплатно.'];
 else if(G.esc)h=['1 / 5 · Все четверо с вами',G.esc.wait?'Семья ждёт. Нажмите «За мной».':G.r.aim!=null||G.esc.depart?'Все идут к воротам. Следующая остановка — двор.':'Ведите их вправо через разрушенные ворота.'];
 else if(!best('house'))h=['2 / 5 · Поселите семью',site('house').job?.delivered?'Удерживайте золотую кнопку для кладки.':site('house').job?'Расчистите двор, пока несут материалы.':'У двора нажмите «Начать стройку».'];
 else if(!G.salvaged)h=['3 / 5 · Камень у ворот',G.pack?'Отвезите груз во двор.':G.task?'Погрузка. Затем вернитесь к складу.':'Слева лежат обломки. Разберите завал.'];
 else if(!G.hammer)h=['4 / 5 · Каменщик',G.hewer!=null?'Мастер сам отвезёт блоки на склад.':'У склада дайте мастеру зубило и четыре камня.'];
 else h=['5 / 5 · Основание храма',G.shared?'Езжайте к храму и помогите строителям.':'Прежде чем отправиться к храму, разделите хлеб.']
 }else if(G.nightTrip>=0)h=['Неемия · Объезд '+(G.nightTrip+1)+'/4',marks[G.nightTrip]+'. Следуйте за огнём.'];
 else if(count()&&!G.provisioned)h=!G.harvested?['Поля и хлеб','Соберите зерно слева от города и довезите его до склада.']:!G.milled?['Мельница','Постройте мельницу, смелите зерно и верните муку на склад.']:!G.baked?['Пекарня','Испеките хлеб из муки и воды. Разгрузите хлеб у склада.']:['Рынок','Продайте излишки и обучите земледельца.'];
 else if(!count())h=['Восстановите ворота',q.hint||'Соберите первую бригаду.'];
 if(G.lastLesson!==h?.[0]){G.hideStep=false;G.lastLesson=h?.[0];if(h)G.hints=[]}
 return h
}

// The walk lives in memory and never enters a campaign slot. Reuse the same
// rider, doors, production and sun as the campaign, with a choice of lighting.
function startWalk(){
 endView();closeBook();fresh(false);
 let i=8;
 Object.assign(G,{stroll:{to:i,then:false,light:1},era:1,level:7,free:true,families:4,hour:11.2,shared:true,hired:true,hammer:true,carriage:1,relief:true,opening:0,log:[],hints:[]});
 add({oil:10,grain:16,grape:9,rock:11,wood:12,clay:12,water:23,flour:16,bread:26,beam:6,brick:10,coin:14});
 for(let s of G.country)if(s.t==='family')s.done=true;
 for(let s of G.plots)if(s.t)s.l=s.t==='temple'?1:2;
 for(let s of G.walls){s.l=1;s.open=0}
 Object.assign(G.r,{dir:1,x:siteX(i),cam:siteX(i),v:0,aim:null});
 G.people=[];
 for(let [j,role] of ['build','carry','cut','farm','vine','bake','guard','cart','mill','kiln','child','elder','saw','guard','free','chief','child','free'].entries()){
  let home=[1,1,6,2,9,3,7,10,2,8,8,9,7,11,8,5,4,0][j];
  personIn(siteX(home)+[32,-52,83,-19][j%4],role,home);
  let a=G.people[j];a.meal=G.day;a.skill=j%4;a.rest=0
 }
 fraction=1;lag=0;mark=performance.now();press=null;drive=0;touches.clear();pinch=null;
 $('cover').hidden=true;$('game').hidden=true;$('stroll').hidden=false;
 running=true;resize();setMusic(music);render()
}
function walkInfo(){
 let t=G.stroll,i=nearest(G.r.x,G.walls).id;
 html('walkIndex','Участок '+(i+1)+' из 12');
 html('hereWalk',zones[i][0]);
 html('walkHint',G.r.aim!=null?'Едем дальше · '+zones[t.to][0]:t.then?'Здесь трудились · '+zones[i][1]:zones[i][2]);
 html('thenWalk',t.then?'Восстановить':'До стройки');
 html('hourWalk','Свет · '+['Рассвет','День','Закат','Ночь'][t.light]);
 $('prevWalk').disabled=t.to===0;$('nextWalk').disabled=t.to===11;
 dirty=false
}
function walkSky(dt){
 let desired=[6.05,11.2,17.8,21.5][G.stroll.light];
 let delta=(desired-G.hour+36)%24-12;
 G.hour=(G.hour+24+clamp(delta,-dt*9,dt*9))%24
}
function walkClick(id){
 if(id==='leaveWalk'){
  running=false;press=null;touches.clear();pinch=null;song.pause();G.stroll=null;cover();resize();paint(ctx,W,H);return
 }
 if(id==='prevWalk'||id==='nextWalk')walkTo(id==='nextWalk'?1:-1);
 if(id==='hourWalk')G.stroll.light=(G.stroll.light+1)%4;
 if(id==='thenWalk'){
  G.stroll.then=!G.stroll.then;
  for(let s of G.walls)s.l=G.stroll.then?0:1;
  cue('timber',G.r.x,.7);backplate=null
 }
 dirty=true
}
function walkTarget(i){
 let t=G.stroll;t.to=clamp(i,0,11);
 go(siteX(t.to));cue('tap',G.r.x,.65,3);dirty=true
}
function walkTo(d){walkTarget(G.stroll.to+d)}
