const canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),storage='jerusalem.walls.v1.',song=$('song');
let music=true,sound,painted=0,lastPaint=0,lastSave=0,lastTap=0,lastHint=-1,hintTime=0,hot='',lastHorn=0;
function loadGame(k='auto'){
 try{let s=JSON.parse(localStorage.getItem(storage+k));return s?.id===1&&s.r&&s.walls?.length===12?s:null}catch{return null}
}
function persist(k='auto'){
 if(!running)return false;try{localStorage.setItem(storage+k,JSON.stringify(G));return true}catch{return false}
}
let master,musicBus;
const controlSets=['Смешанное','Жесты','Кнопки','Клавиатура'];
const tips=[
 'Коснитесь дороги или держите стрелку. Золотая кнопка выполняет цель.',
 'Ведите пальцем вбок для езды. Смахните вниз для цели, вверх для действий рядом. Два пальца меняют масштаб.',
 'Удерживайте стрелки. Короткое нажатие даёт один шаг. Золотая кнопка выполняет цель.',
 'A и D или стрелки — движение. Е или пробел — цель. Q — рядом, B — город, M — карта, Esc — пауза. Плюс и минус — масштаб.'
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
 row([.8,1,1.15,1.32].map(v=>button(round(v*100)+'%',refresh(()=>setZoom(v),'settings'))).join(''))+
 head('Громкость')+button(music?'Выключить звук':'Включить звук',refresh(()=>setMusic(!music),'settings'))+
 ['Музыка','Окружение','Действия','Интерфейс'].map((t,i)=>'<label class="volume">'+t+'<input type="range" min="0" max="100" value="'+round(volumes[i]*100)+'" data-vol="'+i+'"></label>').join('')+button('К паузе',()=>openTab('pause'))
}
document.addEventListener('input',e=>{
 let i=e.target.dataset.vol;
 if(i!=null){volumes[i]=Number(e.target.value)/100;setMusic(music)}
});
function setZoom(v){zoom=clamp(v,.8,1.32);resize();saveSettings()}
function soundFx(){cue('tap',G.r.x,.75,3)}
function resize(){
 let a=innerWidth/innerHeight;H=round(clamp(a<1?486:610/a,257,505)/zoom);W=round(H*a);$('game').dataset.mode=mode;canvas.width=W;canvas.height=H;
 for(let k of art.keys())if(k.startsWith('sky'))art.delete(k);if(art.size>220)art.clear();cacheY=0;dirty=true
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
 running=false;closeBook();fresh(false);G.hour=16.95;G.r.x=-270;G.r.cam=-260;G.r.dir=1;G.people[0].x=-93;G.people[1].x=-283;
 G.walls[4].l=1;G.plots[3].l=2;G.plots[5].l=1;$('game').hidden=true;$('cover').hidden=false;
 let old=loadGame();
 handlers=[];$('cover').innerHTML='<div class="kicker">Библейские игры</div><h1>Иерусалим</h1><h2>Камень за камнем</h2><div class="row">'+(old?button('Продолжить',()=>begin(old),'gold'):'')+button(old?'Начать заново':'Начать путь',()=>{if(old){begin(old);openTab('reset')}else begin()},old?'':'gold')+'</div>';
}
function begin(s){
 closeBook();running=true;lastHint=-1;hot='';lastHorn=0;
 if(s)restore(s);else{fresh();G.intro=true}
 $('cover').hidden=true;$('game').hidden=false;setMusic(music);persist();
 if(G.intro)openTab('intro');else if(G.story)storytelling();
 render()
}
function html(id,v){let a=$(id);if(a.memo!==v){a.innerHTML=v;a.memo=v}}
function updateHud(){
 if(!running||menu)return;
 let r=G.r,q=command(),near=q.x==null||at(q.x),dist=near?0:Math.ceil(Math.abs(q.x-r.x)/10),dir=q.x<r.x?'←':'→',going=r.aim!=null;
 let hh=String(Math.floor(G.hour)).padStart(2,'0'),mm=String(Math.floor(G.hour%1*6)*10).padStart(2,'0');
 html('clock',hh+':'+mm+'  ×'+G.speed);
 html('book',icon('book')+'Город '+G.level);
 html('stock',['coin','bread','water','people','wall'].map(k=>'<span>'+icon(k)+(k==='people'?G.people.length:k==='wall'?count()+'/12':G.stock[k])+'</span>').join(''));
 html('compass',icon(q.icon)+q.title+(near?'':'<span>'+dir+' '+dist+' м</span>'));
 let top=going?'Остановиться':near?q.verb:dir+' Поехать';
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
 $('hint').hidden=true;$('game').classList.toggle('coaching',showHint);
 let msg=G.time<G.until?G.tip:'';
 if(showHint){
 let [name,body]=learning[i];
 if(i===0)body=G.esc?'Езжайте к воротам. Команды для семьи — в «···».':at(-1330)?'Нажмите «За мной». Никто не платит за вход в город.':'Коснитесь цели, чтобы ехать. Или зажмите ‹ слева.';
 if(!i&&mode&&!at(-1330)&&!G.esc)body=tips[mode];
 if(i===1)body='Внесите материалы. Пока мастер в пути, расчистите место. Затем помогите с кладкой.';
 if(i===2)body='Соберите зерно и проедьте мимо склада. Сами смелите муку и испеките хлеб.';
 if(i===5)body='Выберите участок в книге. Цель приведёт к нужному сырью и мастерской.';
 html('hint','<strong>'+name+' · ×</strong>'+body);$('hint').hidden=false;msg=''
 }
 if(!msg&&!showHint&&G.coach&&G.esc)msg=G.esc.wait?'Семья ждёт. Откройте «···».':'Семья идёт следом · '+Math.ceil(Math.abs(G.esc.x-r.x)/10)+' м';
 if(!msg&&!showHint&&!going&&!r.v&&!G.esc&&G.nightTrip<0&&G.level>=2&&!G.task){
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
let lastNative=0;
function tick(){
 requestAnimationFrame(tick);lastNative=performance.now();advance(lastNative)
}
// Some embedded WebViews throttle RAF even while a game is visible.
function recoverFrames(){
 let now=performance.now(),due=running&&!menu&&!document.hidden&&now-lastNative>96;
 setTimeout(recoverFrames,due?16:82);
 if(due&&now-mark>13)advance(now)
}
function advance(now){
 if(now-mark<5)return;
 let elapsed=clamp((now-mark)*.001,0,.24);mark=now;
 if(document.hidden)return;
 if(menu){if(dirty){paint(ctx,W,H);dirty=false}return}
 if(!running){
 if(now-lastPaint<40)return;
 G.time=now*.001;G.r.cam=-247+sin(G.time*.16)*72;paint(ctx,W,H);lastPaint=now;return
 }
 let dt=elapsed*G.speed;
 while(dt>0&&!menu){let d=Math.min(dt,.033);step(d);dt-=d;
 if(G.story){$('game').hidden=false;persist();storytelling();break}}
 paint(ctx,W,H);painted++;
 if(dirty||now-lastPaint>95){updateHud();lastPaint=now}
 if(now-lastSave>2300){persist();lastSave=now}
}
function execute(stop=true){
 if(!running||menu||G.parade)return;
 if(G.r.aim!=null&&stop){G.r.aim=null;G.r.v=0}
 else doOrder(command());
 soundFx(516);persist();dirty=true
}
document.addEventListener('click',e=>{
 let item=e.target.closest('button[data-b]');if(item){cue('tap',G.r.x,.65,3);handlers[item.dataset.b]?.();return}
 if(!running||menu||G.parade)return;
 let id=e.target.closest('button')?.id;
 if(id==='do'&&mode!==3)execute();
 if(id==='compass')execute(false);
 if(id==='clock'){G.speed=G.speed===1?2:G.speed===2?3:1;dirty=true}
 if(id==='hint'){G.hints.shift();dirty=true}
 if(id==='menu')openTab('pause');
 if(id==='near')openTab('near');
 if(id==='stock')openTab('store');
 if(id==='book')openTab('city');
 if(id==='alarm')openTab('watch')
});
let pointer=-1,pinch=null;
const touches=new Map();
function spacing(){
 let [p,q]=touches.values();return Math.max(12,Math.hypot(p.x-q.x,p.y-q.y))
}
document.addEventListener('pointerdown',e=>{
 if(!running||menu||G.parade||mode===3)return;
 if(e.target===canvas){
 e.preventDefault();canvas.setPointerCapture?.(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
 if(touches.size>=2&&mode!==2){drive=0;pinch={d:spacing(),z:zoom}}
 return
 }
 let s=e.target.id==='left'?-1:e.target.id==='right'?1:0;
 if(s&&mode!==1){e.preventDefault();e.target.setPointerCapture?.(e.pointerId);pointer=e.pointerId;drive=s;G.r.aim=null;G.r.held=0;lastTap=performance.now()}
});
document.addEventListener('pointermove',e=>{
 let s=touches.get(e.pointerId);if(!s||menu)return;
 s.x=e.clientX;s.y=e.clientY;
 if(pinch&&touches.size>=2){
 let z=clamp(round(pinch.z*spacing()/pinch.d*10)*.1,.8,1.32);
 if(Math.abs(z-zoom)>.07)setZoom(z);return
 }
 let dx=s.x-s.ox,dy=s.y-s.oy;
 if(mode===1&&!pinch&&Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)){s.ride=true;drive=Math.sign(dx);G.r.aim=null}else if(s.ride&&Math.abs(dx)<9)drive=0;
});
for(let evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,e=>{
 if(e.pointerId===pointer){if(!menu&&evt==='pointerup'&&performance.now()-lastTap<140)go(G.r.x+drive*43);drive=0;pointer=-1}
 let t=touches.get(e.pointerId);if(!t)return;
 touches.delete(e.pointerId);
 if(pinch){if(!touches.size)pinch=null;return}
 if(t.ride){if(evt==='pointerup'&&drive&&G.r.held<.14)go(G.r.x+drive*43);drive=0;return}
 if(evt!=='pointerup'||menu||G.parade)return;
 let dx=e.clientX-t.ox,dy=e.clientY-t.oy;
 if(mode===1&&Math.abs(dy)>29&&Math.abs(dx)<Math.abs(dy)){if(dy>0)execute();else openTab('near');return}
 let x=G.r.cam+(e.clientX/innerWidth-.5)*W,y=e.clientY/innerHeight*H;
 let a=nearest(x,G.people.filter(onStreet));
 if(y>Y-43&&y<Y+7&&a&&Math.abs(a.x-x)<12&&Math.abs(x-G.r.x)>13){resident(a);return}
 if(mode===2)return;
 if(at(x,23)&&y>Y-72&&y<Y+30)openTab('near');else go(x)
});
document.addEventListener('keydown',e=>{
 if(e.repeat||!running)return;
 if(e.key==='Escape'){if(menu&&!G.story&&!G.intro)closeBook();else if(!menu)openTab('pause');return}
 if(menu||G.parade||mode===1||mode===2)return;
 if(e.code==='KeyB')openTab('city');if(e.code==='KeyM')openTab('map');
 if(e.code==='Equal'||e.code==='Minus')setZoom(zoom+(e.code==='Equal'?.1:-.1));
 if(['ArrowLeft','KeyA'].includes(e.code))drive=-1;if(['ArrowRight','KeyD'].includes(e.code))drive=1;
 if(['Space','KeyE'].includes(e.code)){e.preventDefault();execute()}
 if(e.code==='KeyQ')openTab('near')
});
document.addEventListener('keyup',e=>{if(['ArrowRight','KeyD','ArrowLeft','KeyA'].includes(e.code))drive=0});
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>{drive=0;touches.clear();pointer=-1;pinch=null;persist()});
window.addEventListener('pagehide',()=>persist());
document.addEventListener('visibilitychange',()=>{drive=0;persist();if(document.hidden)song.pause();else if(running)setMusic(music)});
resize();cover();requestAnimationFrame(tick);recoverFrames()


