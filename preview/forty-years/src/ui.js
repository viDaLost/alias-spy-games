const $=q=>document.querySelector(q),hud=$('#hud'),overlay=$('#overlay'),song=$('#song');
let page='',temp={},timer,actions={},counter=0,playing=false,paused=false,speed=1,lastStage='',autoKey='forty.hearth.v1.',sound=null,wind=null,noise=null;
const icons={
 book:'M12 6Q6 2 2 5V20Q7 17 12 20Q17 17 22 20V5Q18 2 12 6V20',
 home:'M2 19L12 5 22 19H2M12 5V2M9 19L12 13 15 19M5 10L2 17M19 10L22 17',
 fire:'M12 2C14 9 8 8 9 14Q6 13 7 8C-5 25 27 28 19 9Q18 7 17 7Q18 12 15 12Q17 7 12 2ZM12 21Q8 19 12 15Q16 19 12 21',
 water:'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0C19 11 14 6 12 2ZM8 15q0 3 3 3',
 people:'M5 20V18Q5 13 10 13Q15 13 15 18V20M14 7A4 4 0 1 1 6 7A4 4 0 1 1 14 7M17 5a3 3 0 0 1 0 6M17 14Q22 14 21 20',
 manna:'M3 11H21L18 20H6ZM6 10L10 4M18 10L14 4M9 14V17M15 14V17',
 chest:'M3 10V7Q3 4 7 4H17Q21 4 21 7V20H3ZM3 11H21M10 10V14H14V10M7 5V19M17 5V19',
 work:'M4 20L15 9M12 6L17 2 22 7 18 11ZM5 3L3 6 9 11M14 14L20 20',
 goat:'M8 9Q2 8 3 3Q4 7 10 6H14Q20 7 21 3Q22 8 16 9L18 14 14 20H10L6 14ZM6 10H2L5 13M18 10H22L19 13M10 12V13M14 12V13M11 17H13',
 menu:'M4 6H20M4 12H20M4 18H20',play:'M7 4L20 12 7 20Z',pause:'M8 5V19M16 5V19',close:'M5 5L19 19M19 5L5 19',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
 moon:'M19 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 21 15ZM17 3V9M14 6H20',
 idea:'M12 4L15 10 21 12 15 14 12 20 9 14 3 12 9 10Z',tasks:'M9 5H20M9 12H20M9 19H20M2 4L4 6 6 3M2 11L4 13 6 10M2 18L4 20 6 17',
 pin:'M2 12H7M17 12H22M12 2V7M12 17V22M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12',
 check:'M4 12L10 18 20 6',audio:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19'
};
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[k]||icons.idea)+'"/></svg>';
function fetchLocal(slot){try{let v=JSON.parse(localStorage.getItem(autoKey+slot));return v}catch(e){return null}}
const prefs={music:32,amb:40,sfx:50,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,pins:true,...fetchLocal('prefs')};
function save(slot='auto'){if(!playing&&slot!=='prefs')return;try{localStorage.setItem(autoKey+slot,JSON.stringify(slot==='prefs'?prefs:G));return true}catch(e){toast('Хранилище недоступно. Оставьте вкладку открытой.');return false}}
function toast(t){clearTimeout(timer);let el=$('#toast');el.innerText=t;el.style.opacity=1;timer=setTimeout(()=>el.style.opacity=0,2800)}
function B(t,fn,k='',disabled=false,extra=''){let id=++counter;actions[id]=fn;return '<button data-id="'+id+'" class="'+k+'" '+(disabled?'disabled':'')+' '+extra+'>'+t+'</button>'}
const I=(k,label,fn,cls='')=>B(ic(k),fn,'icon '+cls,false,'aria-label="'+label+'" title="'+label+'"');
const sub=(t,s)=>'<span>'+t+(s?'<small>'+s+'</small>':'')+'</span>';
const tile=(t,s,fn,k='',disabled=false)=>B(sub(t,s),fn,'tile '+k,disabled);
const meter=(v)=>'<div class="meter"><div style="width:'+clamp(v)+'%"></div></div>';
const row=(s,k='')=>'<div class="row '+k+'">'+s+'</div>';
const vlist=s=>'<div class="v">'+s+'</div>',grid=s=>'<div class="grid">'+s+'</div>',line=s=>'<div class="line">'+s+'</div>',muted=t=>'<p class="muted">'+t+'</p>';
function bindings(){actions={};counter=0}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-id]');if(!b||b.disabled)return;let fn=actions[b.dataset.id];if(fn){initSound();sfx('click');fn();if(playing)save()}});
function panel(title,body,tag='',wide=false,close=true,center=false){
 overlay.innerHTML='<div class="shade '+(center?'center':'')+'"><section role="dialog" aria-modal="true" class="panel '+(wide?'wide':'')+'"><header><div>'+(tag?'<div class="tag">'+tag+'</div>':'')+'<h2>'+title+'</h2></div>'+(close?I('close','Закрыть',()=>show()):playing&&page!=='confirm'&&page!=='pause'?I('menu','Сохранения и звук',()=>show('menu')):'')+'</header><div class="body">'+body+'</div></section></div>';
}
function previewList(){overlay.innerHTML='<div class="landing"><div class="book"><div class="kicker">'+ic('book')+'Библейские игры · Preview</div><h2 style="margin:32px 0">Одиночные игры</h2>'+B('<span><b>Сорок лет в пустыне</b><small>Когда поднимается ветер · 10 дней</small></span>',()=>location.assign('./'),'brand')+'</div></div>'}
function landing(){
 if(location.pathname==='/menu'){previewList();return}
 let a=fetchLocal('auto'),m=fetchLocal('manual');playing=false;hud.innerHTML='';overlay.innerHTML='<div class="landing"><div class="book"><div class="kicker">'+ic('book')+'Библейские игры</div><h1>Сорок лет<br><em>в пустыне</em></h1><div class="chapter">Когда поднимается ветер</div><div class="launch">'+
 B(ic('play')+(a?(a.stage==='end'?'Эпилог':'Продолжить'):'Начать путь'),()=>a?resume(a):startRoad(),'gold')+
 (a?B('Новая семья',()=>show('restartRoad'),'ghost'):B('Другие режимы',()=>show('otherModes'),'ghost'))+'</div>'+
 (a?'<small>Автосохранение · '+(a.day?'день '+a.day:'первая ночь')+'</small>':'')+
 '<div class="turn">Для обзора лагеря поверните телефон</div></div><div class="edge"><span class="preview">Библейские игры · Preview 5</span>'+I('menu','Настройки и сохранения',()=>show('menu'),'plate')+'</div></div>';
}
function start(seed,hard=false,skip=false){G=newCamp(seed||Math.floor(Math.random()*4294967294)+1);freshStrategy(hard);G.lesson.on=!skip;resume(G)}
function resume(s){lastRoadPhase='';roadFade=null;page='';G=JSON.parse(JSON.stringify(s));paused=false;playing=true;lightPhase=-1;dissolve=null;sceneKey='';resize();show();save();if(!prefs.reduce&&G.stage==='storm')sfx('cloth')}
function askStart(same){if(!same)return show('restartTale');show('confirm',{title:'Прожить эти дни иначе?',text:'Автосохранение будет заменено. Ручная запись останется.',fn:()=>G.tale?startTale(G.seed):start(G.seed,G.hard,!G.lesson.on)})}
function turnName(){return ['Утро','Полдень','Вечер','Ночь'][G.phase]}
function status(){
 let f=forecast(),r=R();
 let msg=G.stage==='storm'?['Буря у шатра Яира','Один отрез ткани на две семьи','storm']:
 G.pending.length? [stories[G.pending[0]]().title,'События в стане · '+G.pending.length,'event']:
 G.phase===0&&!isRest()&&!has('manna')?['Манна на песке','Соберите до полудня · '+target()+' гом.','manna']:
 f.thirst+f.animals?['Напоите семью и стадо','Ещё '+f.thirst+' для близких и '+f.animals+' для коз','water']:
 G.day===6&&G.phase===1?['Готовьтесь к субботе','Отложите хлеб за ужином','fire']:
 F().lost?['Не хватает козлёнка','Найдите следы у ограды','goat']:
 F().leak?['Бурдюк протекает','Потеря 2 воды за ночь','water']:
 G.tent<50?['На пологе разрыв','Нужна починка · прочность '+G.tent+'%','home']:
 isRest()?['Субботний покой','Время для семьи','family']:
 ['Дела семьи',G.queue.length?'Назначено поручений · '+G.queue.length:'Коснитесь шатра или предмета','tasks'];
 return msg
}
function drawHUD(){
 if(inTale()){if(!page&&!paused&&!G.findings.length)return storyScreen();hud.innerHTML='';return}
 let storm=G.stage==='storm',busy=['work','walk','rescue','gale'].includes(G.stage),msg=nextHint(status()),stage=G.stage;
 let top='<div class="top">'+B(ic(G.phase===3?'moon':'sun')+sub(storm||stage==='rescue'?'Первая ночь':'День '+day()+' / 10 · '+turnName(),chapter.camps[G.site?1:0]+' · '+(!day()?'Буря':isRest()?'Суббота':weather())),()=>busy?show('guide'):show('today'),'day plate')+
 '<div class="stats plate">'+[['water',R().water,'water','Вода'],['manna',R().manna,'manna','Манна'],['chest',R().food,'chest','Лепёшки'],['home',G.tent+'%','home','Прочность']].map(([k,n,p,l])=>B(ic(k)+n,()=>inspect(p),'',false,'aria-label="'+l+' '+n+'"')).join('')+'</div><div class="topright">'+
 B('×'+speed,()=>{speed=speed===1?2:speed===2?4:1;show()},'icon plate')+I(paused?'play':'pause',paused?'Продолжить':'Пауза',()=>{paused=!paused;show()},'plate')+I('menu','Меню',()=>show('menu'),'plate')+'</div></div>';
 let links=[['people','Семья','family'],['tasks','Дела'+(G.queue.length?' · '+G.queue.length:''),'tasks'],['chest','Запасы','chest'],day()?['book','Цели','goals']:['book','Летопись','log']];
 let bottom='<div class="bottom"><div class="links plate">'+(busy?[]:links).map(([k,t,p])=>B(ic(k)+t,()=>show(p))).join('')+'</div>'+
 (busy?'<div class="prompt plate flex">'+({gale:'Песчаная буря · держите полог',work:'Семья за делом',rescue:nightChoices[G.choice],walk:'По дороге в Дофку'})[stage]+meter(G.animation*100)+'</div>':B(ic('idea')+sub(msg[0],msg[1]),()=>inspect(msg[2]),'plate prompt'))+
 B(busy?'Завершить':storm?'Решить':G.pending.length?'К событию':G.phase?'К ужину':'К полудню',()=>busy?complete():storm?show('storm'):advance(),'gold next')+'</div>';
 let pins='<div id="pins">';
 if(prefs.pins&&!busy&&['camp','storm'].includes(stage)){
 for(let [id,[x,y]] of Object.entries(map)){
 if(storm&&!['home','n0','chest','n1','n2'].includes(id)||id==='manna'&&(G.phase||isRest()))continue;
 let dy={home:-60,n0:-53,n1:-39,n2:-38,manna:-6,chest:-20,goat:-21,fire:-22,water:-23,work:-29}[id];
 let name={home:'Шатёр',fire:'Очаг',goat:'Стадо',chest:'Сундук',work:'Ремесло',water:'Вода',manna:'Сбор манны'}[id]||'Соседи';
 let px=50+(x-G.cam.x)*zoom*100/W,py=50+(y+dy-G.cam.y)*zoom*100/H;
 if(innerWidth<innerHeight&&['goat','work'].includes(id)&&(px<8||px>92||py>73||py<40)){
  let left=id==='goat';
  pins+=B(ic(id)+name,()=>inspect(id),'pin edgePin '+(msg[2]===id?'pick':''),false,'aria-label="'+name+'" style="'+(left?'left:var(--x)':'right:var(--r)')+';bottom:max(144px,26%);"');
  continue
 }
 if(px<3||px>95||py<14||py>83)continue;
 pins+=B(ic(id[0]==='n'?'people':id),()=>inspect(id),'pin '+(msg[2]===id||storm&&id==='n0'&&msg[2]==='storm'?'pick':''),false,'aria-label="'+name+'" style="left:'+px+'%;top:'+py+'%"')
 }}
 hud.innerHTML=top+strategyBar()+pins+'</div><div class="strip plate">'+B('+',()=>{adjust(G.cam.z+.28);show()},'',false,'aria-label="Приблизить"')+I('pin','Вернуть камеру',()=>{adjust(1,0,0);show()})+B('−',()=>{adjust(G.cam.z-.28);show()},'',false,'aria-label="Отдалить"')+'</div>'+bottom;
}
function inspect(id){
 if(!playing)return;
 if(inTale())return;
 if(['work','gale'].includes(G.stage)&&/^[pv][0-9]$/.test(id)){if(id[0]==='p')show('person',{i:+id[1]});else show('resident',{id});return}
 if(!['storm','camp'].includes(G.stage))return toast('Идёт работа. Можно завершить её сразу.');
 if(id[0]==='@')return show('project',{id:id.slice(1)});
 if(id[0]==='v')return show('resident',{id});
 if(/^p[0-4]$/.test(id)){show('person',{i:+id[1]});return}
 if(/^n[012]$/.test(id)){if(G.stage==='storm')show(id==='n0'?'storm':'allies');else show('neighbor',{i:+id[1]});return}
 if(G.stage==='storm'&&['manna','goat','water','work','fire'].includes(id)){show('storm');return}
 if(id==='manna'&&G.stage==='camp'&&can('manna')){toast(has('manna')?'Сбор уже в плане':isRest()?'Сегодня манны на поле нет':can('manna'));return}
 show(id)
}
function show(k='',x={}){
 if(onRoad()){
  clearRide();bindings();temp=x;page=k;overlay.innerHTML='';hud.innerHTML='';drawRider();
  if(!page&&['final','failed'].includes(ridge().mode)){page='campTalk';temp={id:ridge().mode}}
  if(!page&&ridge().mode==='road'&&ridge().pending){page='campTalk';temp={id:ridge().pending}}
  if(page){if(views[page])views[page]();else{page='';roadBar()}}
  else roadBar();
  return
 }
 if(playing&&k==='goals'&&day())grant('forecast');
 clearTimeout(timer);$('#toast').style.opacity=0;
 let sy=x.scroll?$('.body')?.scrollTop:0;
 if(['builders','place'].includes(page)&&!['place','builders'].includes(k)&&temp.back)G.cam=temp.back;
 if(playing&&G.stage==='storm'&&k==='home')grant('look');
 if(playing&&G.stage==='storm'&&k==='chest')grant('chest');
 if(playing&&day()){progress();if(G.tale&&['tasks','scout','tree','mentor','assign','water','manna','home','goat','neighbor','neighbors','council','lessons','meet','work'].includes(k)){x={};k='takeOver'}if(G.rank<3&&['neighbor','neighbors'].includes(k)&&!(k==='neighbor'&&x.i===1&&F().promise)){x={};k='meet'}}
 bindings();page=k;temp=x;overlay.innerHTML='';
 if(!playing){landing();if(!k)return}
 else{
 draw();drawHUD();
 if(!k&&paused)page='pause';if(!page&&inTale()&&!G.findings.length)return;
 if(!page&&G.findings.length)page='finding';if(!page&&['failed','evening','night','pack','route','site','end','after'].includes(G.stage))page=G.stage;
 if(!page){if(F().newRank&&G.stage==='camp'){toast('Открыт этап • '+phases[F().newRank]+' · загляните в цели');delete F().newRank}return}
 }
 if(['failed','night','end','pack','site','route','evening','after'].includes(G.stage))hud.innerHTML='';
 let render=views[page];if(render)render();highlightLesson();if(sy&&$('.body'))$('.body').scrollTop=sy;
}
function advance(){
 if(G.pending.length)return show('event');
 if(day()===3&&G.phase&&!F().checkedHeat){F().checkedHeat=true;show('alert');return}
 if(day()===9&&G.phase&&!F().checkedStorm){F().checkedStorm=true;show('alert');return}
 if(isRest()){if(!G.phase){G.phase=1;show();return}G.stage='evening';show();return}
 let t=!G.phase&&!has('manna')?'В полдень манна растает. Сбор ещё не назначен.':G.queue.length===0&&!G.trip&&!G.building?'У семьи нет поручений на эту часть дня.':'';
 if(t)show('confirm',{title:'Сменить время суток?',text:t,fn:work});else work()
}
function work(){G.stage='work';G.animation=0;show();if(!G.queue.length&&!G.building&&!G.trip)complete()}
function complete(){
 paused=false;
 if(G.stage==='rescue'){G.stage='after';G.animation=1}
 else if(G.stage==='work'){let results=G.queue.map(j=>G.people[j.i].name+' · '+jobs[j.job][0]);finishJobs();if(results.length)toast('Завершено поручений · '+results.length)}
 else if(G.stage==='gale'){solveGale();G.stage='evening';G.animation=0}
 else if(G.stage==='walk'){G.stage='site';G.animation=0}
 if(inTale())storyComplete();show();save()
}
function inspectAfter(){startDay(1);show('today')}
function settings(){
 return ['music','amb','sfx'].map((k,i)=>'<label>'+['Музыка','Окружение','Действия'][i]+' <span class="yellow" id="'+k+'">'+prefs[k]+'</span><input aria-label="'+k+'" type="range" min="0" max="100" value="'+prefs[k]+'" oninput="volume(\''+k+'\',+this.value)"></label>').join('')
}
function volume(k,n){prefs[k]=n;if(k==='music'&&n>0)initSound();$('#'+k).textContent=n;levels();save('prefs')}
const views={
 pause:()=>panel('Время остановлено',B('Продолжить',()=>{paused=false;show()},'gold')+B('Сохранения и звук',()=>show('menu')),'Пауза',false,false,true),
 confirm:()=>panel(temp.title,muted(temp.text)+grid(B('Отмена',()=>show())+B('Продолжить',temp.fn,'gold')),'',false,false,true),
 menu:()=>{let m=fetchLocal('manual');panel('У костра',(playing?B('Вернуться в игру',()=>{paused=false;show()},'gold')+B('Сохранить вручную',()=>{let ok=save('manual');show('menu');if(ok)toast('Игра сохранена')}):'')+
 (m?tile('Загрузить запись · '+(m.day?'день '+m.day:'буря'),turnNameOf(m)+' · '+m.people[2].name,()=>show('confirm',{title:'Загрузить запись?',text:'Текущий автопрогресс заменится ручной записью.',fn:()=>resume(m)})):'')+settings()+
 B('Уменьшить движение · '+(prefs.reduce?'да':'нет'),()=>{prefs.reduce=!prefs.reduce;save('prefs');show('menu',{scroll:true})})+
 B('Метки предметов · '+(prefs.pins?'видны':'скрыты'),()=>{prefs.pins=!prefs.pins;save('prefs');show('menu',{scroll:true})})+
 (playing?(G.ride?B('Как управлять всадником',()=>roadDialog('tips')):G.tale?B('Как играть в историю',()=>show('taleHelp')):B('Что делать дальше?',()=>show('lessons')))+B('Летопись',()=>show('log'))+B('Новая семья',()=>show('restartRoad'))+B('К заставке',()=>{save();playing=false;show()}):'')+muted('Только на этом устройстве и в этом браузере. Вне сети работают все игровые действия. Ссылки на Библию требуют интернета.'),'Игра и звук')},
 guide:()=>panel('Как играть',[
 'В «Целях» есть прогноз и условия следующего этапа. Слева от лагеря расположены чертежи, разведка и совет. Знак вопроса открывает уроки.',
 'Для стройки откройте «Дела», затем «Улучшения». Нажмите на свободный участок, выберите мастера и запустите смену. Чтобы перенести или разобрать постройку, коснитесь её на карте.',
 'Перед бурей на десятый день сравните защиту всех домов с целью. Не забывайте про соседей. Два вечера подряд без половины дневных порций, со средним здоровьем ниже 31, напряжением от 90 или прочностью до 6% завершат «Испытание».',
 'Перемещайте лагерь пальцем, масштабируйте двумя пальцами или кнопками. Приблизьте шатёр, чтобы увидеть его изнутри.',
 'Утром соберите манну и распланируйте дела. В полдень назначьте оставшиеся поручения. До ужина разлейте воду. Выберите событие в нижней подсказке.',
 'Чтобы начать работу, нажмите «К полудню» или «К ужину». Время чтения не ограничено. Ускорение меняет скорость работы и ходьбы.',
 'Здоровые взрослые берут по одному делу утром и днём. Старшим, детям и уставшим нужен отдых. Для обмена нажмите соседний шатёр.',
 'У очага есть дневной прогноз. Проверьте долги в летописи и подготовьте две порции в шестой день.'
 ].map(t=>'<p>'+t+'</p>').join(''),'Семейный уклад'),
 storm:()=>panel('Ветер рвёт полог','<p>Яир держит стойку. Махла ловит разлетевшиеся вещи, Нир жмётся к ней. У нас тоже расходится шов. В сундуке один большой отрез.</p>'+
 nightChoices.map((t,i)=>tile(t,['Яир закроет разрыв. Наш шов останется открытым.','Семьям будет тесно, утром мы устанем сильнее.','Два взрослых, верёвка и инструмент.','Договориться о помощи с Хаглой или Ори.','Потратим ткань на наш шов.'][i],()=>i===3?show('allies'):choose(i))).join(''),'Первая ночь · у Яира'),
 allies:()=>panel('У кого есть ткань?',tile('Попросить Хаглу','Обещать помощь с обжигом до вечера третьего дня.',()=>choose(3,1))+tile('Предложить Ори обмен','Отдать две охапки шерсти за отрез.',()=>choose(3,2))+B('К другим решениям',()=>show('storm'),'bare'),'Соседи'),
 after:()=>panel(nightChoices[G.choice],'<p>'+(F().firstMemory||memories[G.choice])+'</p>'+B('Встретить рассвет',inspectAfter,'gold'),'Буря стихает',false,false),
 event:()=>{if(!G.pending.length)return show();let s=stories[G.pending[0]]();panel(s.title,'<p>'+s.body+'</p>'+s.choices.map((a,i)=>tile(a.title,[desc(a.cost),a.hint].filter(Boolean).join(' · '),()=>{decide(i);show();toast(G.log[0].t)},'',!enough(a.cost))).join(''),'День '+day()+' · голоса стана')},
 today:()=>panel(day()?'День '+day()+' · '+turnName():'Первая ночь',!day()?muted('Осмотрите шатёр, сундук и соседей. Поговорите с родными.'):forecastView()+muted(headlines[day()]+' '+(day()===1?'Соберите манну и распределите воду. В списке дел назначьте помощников. Нажмите «К полудню», чтобы они приступили к работе.':isRest()?'Сегодня отдыхаем в шатре. Время побыть с близкими.':day()===6?'Соберите двойную порцию и приготовьте её вечером.':day()===8?'Проверьте запасы воды и верёвок. После ночлега выступаем.':'Начните с ближайших нужд семьи.'))+
 (G.pending.length?B(stories[G.pending[0]]().title,()=>show('event'),'brand'):'')+
 (G.stage==='camp'&&!can('manna')?B('Собрать манну',()=>show('manna'),'gold'):'')+B('Как играть',()=>show('guide'),'bare'),chapter.camps[G.site?1:0]),
 log:()=>panel('Семейная летопись',B(ic('book')+'Открыть в Писании',()=>show('bible'),'brand')+(F().promise?line('Обещание Хагле · до вечера 3-го дня. '+(F().late?'Срок прошёл. Можно вернуться с извинением.':'')):'')+
 (G.log.length?G.log.map(e=>'<div class="sep"><div class="tag">'+(e.d?'День '+e.d:'Буря')+'</div>'+e.t+'</div>').join(''):muted('Здесь останутся воспоминания вашей семьи.')),'Дом Надава'),
 bible:()=>panel('Открыть в Писании',muted('Краткий пересказ. По ссылкам откроется Синодальный перевод. Семья, её разговоры и десять дней главы вымышлены.')+scripture.map(([t,s,url])=>line('<a target="_blank" rel="noopener noreferrer" href="https://bible.by/syn/'+url+'">'+t+'</a>'+s)).join('')+B('К летописи',()=>show('log')),'Библейская основа')
};
function turnNameOf(s){return ['Утро','Полдень','Вечер','Ночь'][s.phase]}
function choose(i,d){storm(i,d);sfx('cloth');show()}
function forecastView(){let f=forecast();return line('<b>К ужину</b><small>Манна '+R().manna+' · лепёшки '+R().food+' · едоков '+N()+'</small><small>Вода семье '+G.water[0]+'/'+need()[0]+' · козам '+G.water[1]+'/'+need()[1]+'</small><small>'+(f.missing+f.thirst+f.animals?'Ещё нужно еды '+f.missing+', воды '+(f.thirst+f.animals)+'.':'На всех хватает.')+'</small>')}

