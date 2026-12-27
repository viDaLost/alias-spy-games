'use strict';
const $=q=>document.querySelector(q),app=$('#app'),overlay=$('#overlay'),seq=n=>Array.from({length:n},(_,i)=>i),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),key='dig.preview.v1';
const paths={home:'M3 11 12 3 21 11V21H15V14H9V21H3Z',back:'M19 12H5M12 5 5 12 12 19',x:'M5 5 19 19M19 5 5 19',map:'M3 5 9 2 15 5 21 2V19L15 22 9 19 3 22ZM9 2V19M15 5V22',day:'M3 6H21V21H3ZM7 3V8M17 3V8M3 10H21M9 15 11 17 15 13',hall:'M2 9 12 3 22 9ZM5 12V18M12 12V18M19 12V18M2 21H22',lab:'M3 21 15 9M9 5Q15 0 22 13L20 15 9 5ZM4 8 16 20 20 16 8 4 4 8',bag:'M4 8H20V21H4ZM9 8V4H15V8M4 13H20M12 11V15',book:'M12 6Q8 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q16 3 12 6V21',star:'M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',gear:'M4 6H20M4 12H20M4 18H20M8 4V8M16 10V14M10 16V20',play:'M7 4 20 12 7 20Z',help:'M8 9A4 4 0 1 1 14 12Q12 13 12 15M12 18V18.2M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12',bolt:'M14 2 4 14H11L10 22 20 9H13Z',pin:'M12 22Q-3 5 12 3Q27 5 12 22ZM10 10A2 2 0 1 0 14 10 2 2 0 1 0 10 10'}
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`;
const icon=(i,size=44)=>`<i aria-hidden="true" class="icon ${i>=36?'extra':''}" style="--sz:${size}px;background-position:${i%6*20}% ${Math.floor(i%36/6)*20}%"></i>`;
const btn=(label,fn,cl='',attrs='')=>`<button class="${cl}" onclick="${esc(fn)}" ${attrs}>${label}</button>`,bar=f=>`<div class="bar"><i style="width:${Math.min(1,f)*100}%"></i></div>`,vista=(r,label='')=>`<div class="vista" style="background-position:${r%3*50}% ${Math.floor(r/3)*100/3}%">${label}</div>`;
function sparks(){return seq(22).map(i=>`<i class="spark" style="left:${i*37%98}%;top:${30+i*51%80}%;animation-delay:-${i*.73}s"></i>`).join('')}
let state,game,screen,toastTimer,closeAction,ctx,music,wind,ambient,ambientTimer;
const ranks=['Ученик археолога','Полевой исследователь','Археолог','Реставратор','Исследователь древностей','Хранитель музея','Руководитель экспедиции','Знаток библейской истории'],threshold=[0,80,240,500,950,1600,2600,4200],rank=()=>threshold.filter(t=>state.xp>=t).length-1;
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',2900)}
function hide(){overlay.innerHTML='';closeAction=null}
function closeSheet(){let f=closeAction;hide();if(f)f()}
function sheet(title,body,cb){closeAction=cb;overlay.innerHTML=`<div class="sheetBack"><section role="dialog" aria-modal="true" class="sheet"><header><h2>${title}</h2>${btn(svg('x'),'closeSheet()','round','aria-label="Закрыть"')}</header>${body}</section></div>`}
function page(id,title,body,back='home()'){hide();screen=id;app.innerHTML=`<div class="page"><header>${btn(svg('back'),back,'round','aria-label="Назад"')}<h2>${title}</h2>${btn(svg('home'),'home()','round','aria-label="В лагерь"')}</header>${body}</div>`;scrollTo(0,0)}
function checksum(s){let h=17;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return h}
function read(k){try{let [h,s]=JSON.parse(localStorage.getItem(k)),v=JSON.parse(s);if(h===checksum(s)&&v.version===1&&v.items&&Array.isArray(v.won)&&v.options)return v}catch{}}
function save(){try{state.game=game;let s=JSON.stringify(state);if(read(key))localStorage.setItem(key+'.bak',localStorage.getItem(key));localStorage.setItem(key,JSON.stringify([checksum(s),s]))}catch{toast('Хранилище недоступно. Прогресс останется только до закрытия страницы.')}}
function boot(){
state=read(key)||read(key+'.bak')||{version:1,xp:0,won:[],items:{},halls:{},notes:{},marks:[],recent:[],best:{},options:{music:24,sound:55,air:20,still:false},record:0,repairs:0}
game=state.game;document.body.classList.toggle('still',state.options.still);home()
document.addEventListener('pointerdown',audioInit,{passive:true});document.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.innerHTML?closeSheet():home()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();music?.pause();ctx?.suspend()}else if(ctx)audioInit()})
addEventListener('pagehide',save)
}
function home(){hide();screen='home';let n=rank(),next=threshold[n+1];app.innerHTML=`<div class="page home"><header><div class="flex grow">${icon(47,48)}<div class="grow"><strong>${ranks[n]}</strong> <small>• ${state.xp} XP</small>${bar(next?(state.xp-threshold[n])/(next-threshold[n]):1)}</div></div>${btn(svg('gear'),'settings()','round','aria-label="Настройки"')}</header>
<div class="dashboard"><section class="hero">${sparks()}<div class="brand"><div class="eyebrow" style="color:#ffebbf">Библейские игры &nbsp; / &nbsp; Preview</div><h1>Библейский<span>археолог</span></h1></div></section>
<div class="col">${game?btn(svg('play')+'Продолжить · '+game.n+' × '+game.n,'field()','gold start'):''}
${btn(icon(36,32)+'Начать экспедицию','setup()',game?'start soft':'start primary')}
${!state.taught?btn(svg('help')+'Первые раскопки · обучение','tutorial()','gold'):''}
<div class="grid menu">${[['map','Карта мира','atlas()'],['day','Испытание дня','daily()'],['hall','Мой музей','museum()'],['lab','Мастерская','workshop()'],['bag','Коллекции','collection()'],['book','Мои открытия','journal()'],['star','Достижения','badges()'],['help',state.taught?'Обучение':'Как играть','guide()']].map(([i,n,f])=>btn(svg(i)+n,f)).join('')}</div>
<div class="row"><small>Истории &nbsp; ${state.won.length} / 30</small><small>Коллекция &nbsp; ${Object.keys(state.items).length} / ${items.filter(Boolean).length}</small></div></div></div></div>`;scrollTo(0,0)}
function settings(){sheet('Настройки',Object.entries({music:'Музыка',sound:'Звуки действий',air:'Звуки природы'}).map(([k,t])=>`<label>${t}<input type="range" min="0" max="100" value="${state.options[k]}" oninput="volume('${k}',this.value)"></label>`).join('')+`<label><input type="checkbox" ${state.options.still?'checked':''} onchange="state.options.still=this.checked;document.body.classList.toggle('still',this.checked);save()"> Меньше движения</label><p class="muted">Автосохранение в этом браузере. Очистка данных сайта удалит и коллекцию.</p>`+btn('Повторить обучение','tutorial()','wide')+btn('Источники и условности','sources()','wide'))}
function volume(k,v){state.options[k]=+v;levels();save();if(k==='sound')sound(1)}
function levels(){if(music)music.volume=state.options.music/100;if(ambient)ambient.gain.value=state.options.air*.00052}
function audioInit(){try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();music=new Audio('assets/score.mp3');music.loop=true;ambient=ctx.createGain();ambient.connect(ctx.destination);let b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;wind=b;let src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=b;src.loop=true;f.frequency.value=670;src.connect(f).connect(ambient);src.start();levels()
ambientTimer=setInterval(()=>{if(document.hidden||!game||screen!=='field')return;let r=stories[game.id].region;f.frequency.linearRampToValueAtTime(250+r*80+Math.random()*230,ctx.currentTime+3);if([2,3,5,7,11].includes(r))tone(1750+r*50,.24,.14,ambient,1.3)},5300)}
if(ctx.state==='suspended')ctx.resume();if(music.paused)music.play().catch(()=>{})}catch{}}
function tone(hz,len,vol,out,ratio=.83){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*ratio,t+len);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start();o.stop(t+len)}
function sound(i){if(!ctx||!state.options.sound)return;let v=state.options.sound/100,t=ctx.currentTime;let len=[.35,.2,.17,.22,.46,.13,.12,.27,.39,.22,.14][i]||.3;
if([3,5,7,8,9,10,11,12].includes(i))tone(({3:320,5:820,7:540,8:880,9:1250,10:390,11:1600,12:665})[i],len*1.5,v*.105,ctx.destination,i===8?1.5:.985)
if(i>=11)return;let s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=wind;f.type='bandpass';f.frequency.value=[480,820,3200,240,4500,1600,3400,700,780,1800,780][i];g.gain.value=v*(i===2?.07:.32);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(ctx.destination);s.start(t,Math.random()*2,len)}

let plan;
function setup(region=-1){plan={region,mode:1,size:1,extras:[0,8],code:''};showPlan()}
function showPlan(){
let p=plan;sheet('Новая экспедиция',`<label>Режим<select onchange="changeMode(+this.value)">${[1,2,4,5].map(i=>`<option value="${i}" ${i===p.mode?'selected':''}>${modes[i]}</option>`).join('')}</select></label>
<p class="muted">${({1:'Ищите следы и берегите энергию.',2:'Без лимита энергии и износа. Доступны все инструменты.',4:'Серия без повторов подряд. Поле растёт через два участка.',5:'Свободный ответ, три улики, герой, место, книга и хронология.'})[p.mode]}</p>
${p.mode!==4?`<div class="grid"><label>Район<select onchange="plan.region=+this.value"><option value="-1">Любой</option>${regions.map((n,i)=>`<option value="${i}" ${p.region===i?'selected':''}>${n}</option>`).join('')}</select></label><label>Поле<select onchange="plan.size=+this.value">${sizes.map((n,i)=>i>=(p.mode===5?3:1)?`<option value="${i}" ${i===p.size?'selected':''}>${n} × ${n}</option>`:'').join('')}</select></label></div>`:''}
${![2,4].includes(p.mode)?`<b>Дополнительно · ${p.extras.length} / ${rank()>=2?3:2}</b><p class="muted">Совок, кирка, кисть, лупа, набор для ремонта и нужный по заданию инструмент выдаются всегда.</p><div class="flex wrap">${[0,4,6,7,8].map(i=>btn(icon(i+36,25)+tools[i],'toggleKit('+i+')','small '+(p.extras.includes(i)?'on':''))).join('')}</div>`:''}
${game?'<p class="tag">При старте текущая попытка будет заменена.</p>':''}
${btn('Отправиться','launch()','primary wide')}${btn('Пройти обучение','tutorial()','wide')}`)
}
function changeMode(m){plan.mode=m;if(m===5)plan.size=Math.max(3,plan.size);showPlan()}
function toggleKit(i){let a=plan.extras;if(a.includes(i))a.splice(a.indexOf(i),1);else{if(a.length>=(rank()>=2?3:2))a.shift();a.push(i)}showPlan()}
function newGame(mode,reg,size,run=1){
let seed=Math.floor(Math.random()*2147483647),r=random(seed),allowed=stories.filter(s=>reg<0||s.region===reg),avoid=state.recent.slice(-Math.min(18,allowed.length-1||0)).map(x=>x[0]),pick=shuffle(allowed.filter(s=>!avoid.includes(s.id)),r)[0]||allowed[0];
let done=state.recent.filter(x=>x[0]===pick.id).slice(-(pick.variants.length-1)).map(x=>x[1]),v=shuffle(seq(pick.variants.length).filter(i=>!done.includes(i)),r)[0];
state.recent.push([pick.id,v]);state.recent=state.recent.slice(-120);return generate(seed,pick.id,v,sizes[size],mode,mode===4?shuffle([0,8,7,6,4],r).slice(0,2):plan.extras,run)
}
function launch(){game=newGame(plan.mode,plan.mode===4?-1:plan.region,plan.mode===4?1:plan.size);save();field()}
function daily(start=false){let day=new Date().toISOString().slice(0,10),seed=checksum(day)>>>0,r=random(seed);
if(!start)return sheet('Испытание дня',`<span class="chip">${day} · UTC</span><p>Общий участок 9 × 9. Всем доступны одинаковые ресурсы. Новый участок в полночь UTC.</p><p>Из 2 000 очков вычитаются действия × 4, энергия × 3, подсказки × 100 и ошибки × 150.</p><b>Ваш рекорд · ${state.best[day]||0}</b>${game?'<p>Новый старт заменит текущую попытку.</p>':''}`+btn('Начать испытание','daily(true)','wide primary'))
let id=~~(r()*30);game=generate(seed,id,~~(r()*stories[id].variants.length),9,3,[0,8]);game.day=day;save();field()}
function tutorial(start=false){
if(game&&!start)return sheet('Повторить обучение?',`<p>Обучение заменит текущую попытку. Музей и открытия сохранятся.</p>`+btn('Пройти обучение','tutorial(true)','primary wide'))
game=generate(370024,5,1,5,0,[0,8]);save();field()}
function skip(){state.taught=true;abandon();setup()}
function guide(){sheet('Как играть',`<p>Ищите синие осколки, тёмные провалы и медные вкрапления под светлой искрой. Часть следов окажется пустой.</p><p>Копайте совком до находки. Серый камень разбивайте киркой. Число на земле показывает, сколько из восьми соседних клеток занято, включая открытые части. Жёлтая рамка показывает продолжение предмета.</p><p>На доске откройте осмотр находки, восстановите её и соедините с другими. Затем нажмите «Я знаю ответ». Ошибочную версию можно изменить.</p>`+btn('Обучение по шагам','tutorial()','wide primary')+tools.map((n,i)=>`<p class="flex">${icon(36+i)}<span><b>${n}</b><br><small>${helpTools[i]}</small></span></p>`).join('')+btn('Источники','sources()','wide'))}
function atlas(){
let coords=[[79,13],[83,35],[46,39],[22,76],[40,85],[61,54],[56,65],[40,66],[86,53],[26,36],[44,54],[55,29],[62,37],[17,14]];
page('atlas','Карта мира',`<div class="mapscroll"><div class="map"><svg viewBox="0 0 760 490" preserveAspectRatio="none"><path fill="#86cde1" d="M0 0H760V490H0Z"/><path fill="#e2bb79" d="M0 0H760V490H430L295 371 320 470 206 336 0 320ZM0 324L182 333 276 490H0"/><path fill="#70bad6" d="M0 60L98 91 104 129 135 120 208 103 273 132 324 110 348 137 286 199 269 268 202 328 0 313Z"/><path stroke="#53abc7" stroke-width="9" fill="none" d="M83 490L113 409 148 344 161 299 M145 354L98 313M488 29Q514 204 722 280M572 8Q593 138 751 243M417 162L431 233 417 300"/><path fill="none" stroke="#996137" stroke-width="3" stroke-dasharray="6 6" d="M155 364L302 418 397 295 345 272 419 183 496 87 628 143 654 253"/></svg>${coords.map(([x,y],i)=>btn(regions[i],'setup('+i+')','small '+(state.won.some(k=>stories[k].region===i)?'gold':''),`style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%)"`)).join('')}</div></div><p class="muted">Схема маршрутов без масштаба. Положения условны, особенно для ранних повествований, гор и переходов. Передвигайте карту пальцем. Золотом отмечены посещённые районы.</p><div class="grid">${regions.map((n,i)=>`<button class="vista" style="background-position:${scene(i)%3*50}% ${Math.floor(scene(i)/3)*100/3}%;background-image:url(assets/places.webp)" onclick="setup(${i})">${n} · ${state.won.filter(k=>stories[k].region===i).length}/${stories.filter(s=>s.region===i).length}</button>`).join('')}</div>`)}

