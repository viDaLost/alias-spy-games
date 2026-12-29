const onRoad=()=>playing&&!!G.ride;
let roadSignature='',roadStop='',roadIndex=0,rideControl=null;
const svgRoad=(k)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+({
 wood:'M2 14L18 3l3 5L6 19zM2 14l4 5m-2-2L18 7M7 12l11 8 3-4-9-6',rope:'M6 4c18-4 18 18 5 16C-1 18 2 4 12 7c7 2 5 10 0 10-6 0-5-8 1-6l-1 2M8 5L1 3',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',hand:'M7 12V6q2-3 3 0v5-8q2-2 3 0v8-6q2-2 3 0v7-4q2-2 3 0v8l-3 5H8L2 12q1-3 5 0',
 shield:'M12 2l9 4v5c0 5-5 9-9 11-4-2-9-6-9-11V6zM12 7v9',camp:'M4 20L14 3M10 3l10 17M6 17h12M9 19l3-6 3 6'
 }[k]||icons[k]||icons.idea)+'"/></svg>';
function roadBar(){
 hud.innerHTML='<div class="roadHud"><div class="trailHead"><button data-road="clock" class="sunClock" aria-label="Сведения о дне"><span id="rday"></span><span class="timeLine"><i></i></span></button><div class="bag" id="rbag"></div><div class="rtools"><button data-road="tips" aria-label="Как играть">?</button><button data-road="menu" aria-label="Меню">'+ic('menu')+'</button></div></div><div id="frontInfo"></div><button id="compass" data-road="goal"></button><div id="rnote"></div>'+
 '<div class="ridePad"><button class="rideKey" data-road="left" aria-label="Влево">'+svgRoad('left')+'</button><button class="rideKey" data-road="right" aria-label="Вправо">'+svgRoad('right')+'</button></div><div class="rBottom"><button id="rnext" data-road="next" aria-label="Другое действие">···</button><button id="raction" data-road="action"></button></div><button id="skipDay" data-road="dusk">К закату '+ic('sun')+'</button><div id="rprompt"></div></div>';
 roadSignature='';roadIndex=0;ridgeDirty=true;updateRoad()
}
function currentAction(){
 const node=nearbyStop(),id=node?.[0]||'',actions=id?needAt(id):[];
 if(id!==roadStop){roadIndex=0;roadStop=id}
 if(roadIndex>=actions.length)roadIndex=0;
 return {node,id,actions,act:actions[roadIndex]}
}
function updateRoad(){
 if(!onRoad()||page||!$('#rday'))return;
 const r=ridge(),d=day(),g=roadGoal(),{node,id,act,actions}=currentAction(),mode=r.mode,near=g.id==='grain'||g.id==='bundle'?nearRoad(g.x,17):id===g.id&&!!id,dir=g.x-r.x<0?'left':'right';
 const getting=r.aim!=null,isClose=!!act&&!getting,daytime=mode==='day',first=mode==='first',nightfall=mode==='night';
 let shown=mode==='storm'||daytime&&d!==7,wind=warningWind(),protection=[defenseSide(0),defenseSide(1)],n=Math.ceil(Math.abs(g.x-r.x)/10),goalText=g.label;
 r.drawAt=G.time;ridgeDirty=false;
 let label=first||mode==='welcome'?'Ночная буря':mode==='road'?'Переход':mode==='storm'?'Песчаный ветер':nightfall?'У огня':d===7?'Суббота':'День '+d+' / 10';
 let note=r.until>G.time?r.caption:'';
 if(first&&!note)note=getting?'Яир слева. Подъезжаем к шатру…':near?'Нажмите «Удержать полог»':'Зажмите стрелку влево или коснитесь цели';
 if(!note&&d===1&&daytime&&!G.phase&&R().manna<N())note='Проезжайте по светлым россыпям';
 if(!note&&!getting&&daytime&&act?.k==='pay'&&d===1&&near)note='Удерживайте кнопку стройки';
 if(!note&&mode==='night')note=(sum(r.blow)?'Порыв сорвал полог. ':'')+'Прочность шатра '+G.tent+'%';
 let mainText=getting?'Остановиться':g.id==='bundle'&&!act?'Перехватить':act?act.label:mode==='road'?'Вперёд':'Ехать к цели';
 let detail=act?.hint||'',paying=isClose&&act.k==='pay',pay=paying?roadBuild(id):null,index=r.paid[id]||0;
 let cost=paying?'<div class="payments">'+pay.price.map((k,i)=>'<i class="'+(i<index?'settled':i===index?'due':'')+'">'+(i<index?ic('check'):svgRoad(k))+'</i>').join('')+'</div>':'';
 let direction=near&&!getting?ic('pin'):svgRoad(dir);
 let sig=[id,mainText,detail,paying,index,actions.length,label,goalText,near,dir,n,getting,note,mode,G.phase,d,...wind,...protection,G.tent,R().water,R().wood,R().rope,R().manna,r.ordersLeft,r.jumped].join('/');
 $('#rday').parentNode.querySelector('i').style.transform='scaleX('+(daytime?Math.max(0,1-r.sec/sunset()):1)+')';
 if(sig===roadSignature)return;roadSignature=sig;
 $('#rday').textContent=label;
 let stockKey=[first,R().water,R().manna,R().wood,R().rope].join(',');
 if($('#rbag').dataset.mark!==stockKey){
 $('#rbag').dataset.mark=stockKey;
 $('#rbag').innerHTML=first?'<span>'+ic('chest')+'1 отрез ткани</span>':[['water',R().water],['manna',R().manna],['wood',R().wood],['rope',R().rope]].map(([k,v])=>'<button aria-label="'+goods[k]+' '+v+'" data-road="stock">'+svgRoad(k)+v+'</button>').join('');
 }
 let forceKey=[shown,...wind,...protection].join(',');
 if($('#frontInfo').dataset.mark!==forceKey){
 $('#frontInfo').dataset.mark=forceKey;
 $('#frontInfo').innerHTML=shown?wind.map((power,i)=>'<span class="'+(power>protection[i]?'exposed':'')+'">'+svgRoad(i?'right':'left')+svgRoad('shield')+protection[i]+' / '+power+'</span>').join(''):'';
 }
 $('#compass').innerHTML=direction+'<span>'+goalText+'</span>'+(!near?'<i>'+n+' м</i>':'');
 $('#rnote').textContent=note;$('#rnote').hidden=!note;$('#rnext').hidden=getting||actions.length<2;
 $('#raction').className=isClose?'available':'';$('#raction').innerHTML='<b>'+svgRoad(paying?pay.price[index]:act?.k==='brace'?'shield':isClose?'hand':getting?'pause':dir)+mainText+'</b>'+cost;
 $('#skipDay').hidden=!(daytime&&d!==7);
 hud.querySelector('.roadHud').classList.toggle('preface',mode==='welcome');
 let h=$('#rprompt');h.innerHTML=detail&&isClose?detail+(paying?' · смены '+r.ordersLeft:''):'';h.hidden=!h.innerHTML
}
function catchRoad(){
 let r=ridge(),b=r.bundle;if(!b||b.caught)return;
 if(Math.abs(r.x-b.x)<=36){b.reach=G.time+.45;return}
 driveTo(clamp(b.x+b.dir*Math.abs(r.x-b.x)*.34,-940,940))
}
function invokeRoad(repeat=false){
 if(!onRoad()||page||paused||ridge().mode==='welcome')return;
 let r=ridge(),{act}=currentAction();
 if(repeat&&(r.aim!=null||!act||!['pay','brace'].includes(act.k))){stepsHeld.pay=0;return}
 if(r.aim!=null&&!repeat){r.aim=null;r.pickTrail=false;r.v=0}else if(act){r.aim=null;r.pickTrail=false;r.v=0;act.call()}
 else if(!repeat){if(r.aim!=null){r.aim=null;r.pickTrail=false;r.v=0}else if(roadGoal().id==='bundle')catchRoad();else driveTo(roadGoal().x)}
 ridgeDirty=true;updateRoad();save()
}
function rideCommand(k){
 if(!onRoad()||page)return;
 const r=ridge();
 switch(k){
 case 'action':invokeRoad();break;
 case 'next':roadIndex++;sfx('click');break;
 case 'dusk':askDusk();break;
 case 'goal':{let g=roadGoal();if(g.id==='bundle'){catchRoad();break}if(nearbyStop()?.[0]===g.id&&g.id!=='grain'){r.aim=null;roadIndex=0;currentAction();invokeRoad()}else driveTo(g.x);break}
 case 'menu':clearRide();show('menu');break;
 case 'tips':roadDialog('tips');break;
 case 'clock':case 'stock':roadDialog('stock');break;
 }
 ridgeDirty=true;updateRoad()
}
function startRoadKey(k){
 let r=ridge();if(!r)return;
 if(k==='left'||k==='right'){stepsHeld[k]=1;r.aim=null;r.held=0;r.dir=k==='left'?-1:1}
 if(k==='action'){let kind=currentAction().act?.k;stepsHeld.pay=Number(r.aim==null&&(kind==='pay'||kind==='brace'));holdAfter=G.time+.55;invokeRoad()}
}
function endRoadKey(k){
 if(k==='action')stepsHeld.pay=0;
 if(k==='left'||k==='right'){
 stepsHeld[k]=0;
 let r=ridge();if(r&&r.held<.13&&!stepsHeld.left&&!stepsHeld.right&&!page){r.aim=clamp(r.x+(k==='left'?-1:1)*42,-960,960)}
 }
}
const roadPointers=new Map();
document.addEventListener('pointerdown',e=>{
 if(!onRoad()||page)return;
 let b=e.target.closest('[data-road]'),k=b?.dataset.road;
 if(e.target===canvas){
 let x=clamp(ridge().cam+(e.clientX/innerWidth-.5)*W,-960,960),dest=stopList().find(([id,m])=>Math.abs(x-m)<37);
 if(dest&&nearRoad(dest[1])){roadIndex=0;invokeRoad()}else driveTo(dest?dest[1]:x);
 return
 }
 if(!['left','right','action'].includes(k))return;
 e.preventDefault();initSound();roadPointers.set(e.pointerId,k);if(e.isTrusted)b.setPointerCapture?.(e.pointerId);startRoadKey(k)
});
for(let evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,e=>{
 let k=roadPointers.get(e.pointerId);if(k){roadPointers.delete(e.pointerId);endRoadKey(k)}
});
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-road]');if(!b||page||!onRoad())return;
 initSound();let k=b.dataset.road;
 if(['left','right','action'].includes(k)){
 if(!e.detail){startRoadKey(k);endRoadKey(k)}
 }else rideCommand(k)
});
const rideKeys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'action',KeyE:'action',Space:'action',Enter:'action',KeyQ:'next'};
document.addEventListener('keydown',e=>{
 let k=rideKeys[e.code];if(!onRoad()||page||!k)return;
 e.preventDefault();if(!e.repeat){initSound();if(k==='next')rideCommand(k);else startRoadKey(k)}
});
document.addEventListener('keyup',e=>{if(onRoad()&&rideKeys[e.code])endRoadKey(rideKeys[e.code])});
window.addEventListener('blur',clearRide);
document.addEventListener('visibilitychange',clearRide);
function rideTalk(){
 let r=ridge(),d=day(),id=temp.id;
 let finish=()=>{if(id==='cross')r.pending=null;r.aim=null;roadRefresh()},msg='',headline='',body='',closed=true;
 const say=(name,words)=>'<p class="voices"><b>'+name+'</b> «'+words+'»</p>';
 const yes=(label,hint,fn,off=false)=>tile(label,hint,()=>{fn();finish()},'',off);
 const soon=()=>finish();
 switch(id){
 case 'choice':{
 headline='Два шатра, один отрез';msg='Первая ночь';
 body=say(daughter(),'У нас тоже разошёлся шов. А у Яира под крышей малыш…')+
 nightChoices.map((t,i)=>tile(t,['Яир укроет сына. Свой полог придётся перевязать.','Сбережём ткань. Ночью никто не выспится.','Яир подставит плечо. Уйдут инструмент и верёвка.','Хагла даст ткань в обмен на помощь к третьему дню.','Сохраним силы. Яиру придётся справляться самому.'][i],()=>{storm(i,1);G.stage='ride';r.firstAction=i;G.animation=0;r.mode='welcome';r.age=0;flagRoad(F().firstMemory,4);roadRefresh()})).join('');break}
 case 'leak':headline='Под бурдюком лужа';body=say('Тирца','Ещё одна такая ночь, и нам нечего будет взять в дорогу.')+
 yes('Зашить шов','Кожа −1. Течь прекратится.',()=>{F().leak=false;add({hide:-1});note('Тирца зашила бурдюк.')},!R().hide)+
 yes('Перелить в посуду Хаглы','У соседей есть свободный кувшин. До вечера не потеряем воду.',()=>{r.used.leak=true;relation(1,1,'Доверили ей наш бурдюк.')});break;
 case 'lesson':headline='Узел на ладони';body=say(daughter(),'Можно я сделаю сама? Рядом с тобой у меня всегда выходит.')+
 yes('Показать, как держать натяжение','Шерсть −1. Дочь возьмёт ещё одну смену и поможет держать западный щит.',()=>{F().teacher=true;teach();r.ordersLeft++;add({wool:-1});roadGain('rope',1);note(daughter()+' теперь делает растяжки сама.')},!R().wool)+
 yes('Попросить присмотреть за козами','Стадо восстановит силы, шерсть останется.',()=>{G.herd=clamp(G.herd+20);r.used.lesson=true});break;
 case 'gift':headline='Жара в загоне';body=say('Ори','До колодца далеко. Моя коза не встаёт.')+
 yes('Оставить три меры','В запасе '+measures(R().water)+'. На ужин нужно '+rations()+'.',()=>{add({water:-3});help(2,'Поделились в зной.');F().gaveOri=true;r.used.gift=true},R().water<3)+
 yes('Помочь отвести козу в тень','Останется на одну смену меньше.',()=>{r.ordersLeft--;help(2,'Увели козу из-под солнца.');r.used.gift=true},!r.ordersLeft)+
 yes('Поберечь воду для своих','Ори попробует добраться до Хаглы.',()=>{r.used.gift=true;note('В жару Ори пошёл за водой сам.')});break;
 case 'pack':headline='Что уложить поверх шатра?';body=yes('Инструменты','Мастер быстрее укрепит полог на новом месте.',()=>{r.used.packed=true;F().toolsPacked=true;add({tools:1})})+
 yes('Дополнительные сосуды','Возьмём ещё пять мер воды.',()=>{r.used.packed=true;add({pots:1,water:5})})+
 yes('Узелок старика','Деду будет легче в пути.',()=>{r.used.packed=true;F().grandpa=true;rest(3)});break;
 case 'duty':headline='Совет у очага';msg='Доверяют семье · '+friendly()+' из 3';body=say('Яир','Кому дежурить на ветру?')+
 ['Запад','Восток'].map((t,i)=>yes(t+' · поставить дозор','Защита +2 до вечера. Готовим дежурным две лепёшки.',()=>{add({food:-2});r.guard[i]+=2;r.used.duty=true;note('На дежурство вышли соседи • '+t)},R().food<2)).join('')+
 yes('Разделить воду','Три меры из своего запаса. Соседи прикроют оба края стана.',()=>{add({water:-3});r.guard[0]++;r.guard[1]++;r.used.duty=true;change(2,-3,'Помогли собрать воду')},R().water<3)+yes('Дать соседям отдохнуть','Обойдёмся своими силами.',()=>{r.used.duty=true;change(1,-2,'Ночь без дежурств')});break;
 case 'east':case 'west':{
 let i=id==='east'?1:0;headline=i?'Восточный склон':'Русло за камнями';
 let route=(n)=>{r.used.west=r.used.east=true;add({water:-n});G.chart[id]=true};
 body=muted('За день можно разведать одну тропу. Вода в запасе · '+R().water)+
 yes(i?'Собрать хворост':'Зайти к пастухам',i?'Вода −2. Дрова +5.':'Вода −2. Шерсть +3.',()=>{route(2);roadGain(i?'wood':'wool',i?5:3)},R().water<2)+
 yes('Осмотреть подходы к лагерю','Вода −1. На этом краю защита +1 до вечера.',()=>{route(1);r.guard[i]++;note('Обошли край стана.')},!R().water)+
 yes('Проводить отставших','Делимся тремя мерами воды, чтобы довести людей до шатров.',()=>{route(3);help(i?2:1,'Провели семью в лагерь.');F().escorted=true},R().water<3);break}
 case 'n0':case 'n1':case 'n2':{
 let i=+id[1],n=G.neighbors[i];headline=n.name;msg=n.job;
 body=say(n.name,i===0?[ 'Нир укрылся вашей тканью. Он всё спрашивает, чем укрылись вы.', 'Нир узнал вашу циновку. Не хочет уходить.', 'Ветер не сдвинул нашу стойку. Как там ваша?', 'Хорошо, что мы не остались одни.', 'Той ночью я привязал полог собственным поясом.'][G.choice]:i===1?F().kept?'Мне хватило рук у печи. Спасибо.':'В печи ещё осталось место для одного кувшина.':F().gaveOri?'Коза встала. Дина уже ведёт её на пастбище.':'Когда стадо молчит, я начинаю считать коз.')+
 yes('Посидеть вместе','Одна смена. Вспомним дорогу и выслушаем друг друга.',()=>{r.ordersLeft--;relation(i,1,'Задержались ради беседы.');r.used['visit'+id]=true},!r.ordersLeft)+
 yes('Обменять две ветки на верёвку','Дрова −2. Верёвка +1.',()=>{add({wood:-2});roadGain('rope',1);r.used['visit'+id]=true},R().wood<2);break}
 case 'sabbath':headline='Утро без корзин';body=say(daughter(),R().manna>=N()?'Папа, хлеб со вчерашнего дня совсем свежий!':'Сегодня мы разломим лепёшки вместе?')+
 B('Послушать рассказ деда',()=>{rest(3);remember(2,'Дед рассказал о дороге через море.');roadDusk()},'gold')+B('Посидеть рядом с Ниром',()=>{relation(0,1,'Провели вместе день покоя.');roadDusk()});break;
 case 'dusk':headline='Пора к закату?';msg='День '+d+' · '+dayCalls[d];body=roadReport()+
 muted(r.jobs.length?'Мастера закончат работу до первого порыва.':d===6&&!r.used.bake?'Вы ещё не отложили манну на субботу.':'Свободные смены не переносятся на следующий день.')+
 B(warningWind().some(Boolean)?'Встретить ветер':'Закончить день',launchGale,'gold')+B('Ещё поработать',finish);break;
 case 'cross':headline='На тропе отстают люди';closed=false;body=say(G.people[3].name,F().grandpa?'Ты снял с меня ношу. Теперь я и сам могу кого-нибудь поддержать.':'Ты ступай вперёд. Я вас догоню.')+yes('Разделить его ношу','Потеряем время, зато пойдём вместе.',()=>{tired(0,14);rest(3);remember(2,'Шли рядом с дедом.');F().walked=true;note('В пути мы дождались деда.')})+yes('Доверить деду ослика','Сбережём силы старика. За водой придётся идти пешком.',()=>{rest(3);add({water:-2});F().walked=true;note('Дед ехал на ослике.')},R().water<2)+yes('Пойти впереди','Дед дойдёт с обозом.',()=>{tired(3,22);note('Дед прибыл с обозом.');});break;
 case 'place':headline='Где поставить стан?';closed=false;body=['За скалой на западе','У восточной гряды'].map((t,i)=>tile(t,'На этом краю защита +1 до конца главы.',()=>{F().stone=i;newSun(9)})).join('');break;
 case 'bundle':{
 let i=r.bundle.owner,n=G.neighbors[i].name;
 headline='Чей узелок?';msg='У очага';closed=false;
 let give=donate=>{
 help(i,'Наш узелок принесли к огню.');
 if(donate){add({food:-1});relation(i,1,'Внутри была ещё тёплая лепёшка.');remember(2,'Тихонько положили хлеб под завязку.')}
 r.bundle=null;roadDialog('supper')
 };
 body=say(daughter(),'На нём знакомый узел! Помнишь, как такие вяжет '+n+'?')+
 B('Вернуть владельцу',()=>give(false),'gold')+B('Положить внутрь лепёшку и вернуть',()=>give(true),'',!R().food);break}
 case 'supper':{
 let v=r.days.at(-1);headline=v.deficit?'Трудный вечер':'Семья у огня';msg='День '+d+' · '+dayCalls[d];closed=false;
 body=muted('Вода '+v.water+'/'+rations()+' · Еда '+v.bread+'/'+N()+' · Шатёр '+v.tent+'%')+
 (d===3?line(F().found?'За камнями снова звенит колокольчик козлёнка.':'К ограде вернулись не все козы.'):d===6?line(r.used.bake?'Хлеб на субботу отложен.':'Завтра нужно будет делить оставшиеся лепёшки.'):d===1?line(F().firstMemory):'')+
 say(daughter(),questions[d])+answers[d].map((t,i)=>B(t,()=>roadAnswer(i))).join('')+muted(d===10?'Ответьте, чтобы узнать судьбу семьи.':d===8?'После разговора начинаем переход.':'После разговора наступит утро.')+B('Открыть в Писании',()=>show('bible'),'bare');break}
 case 'failed':case 'final':{
 const failed=id==='failed';closed=false;headline=failed?'Семье нужен отдых':ending();msg=failed?'Испытание · день '+d:'Спустя 24 года';
 body=failed?line('У семьи закончились силы. Остаток пути она проведёт под защитой родственников.'):'<p class="quote">'+daughter()+' теперь сама ведёт хозяйство.</p>'+line(F().teacher?'Она вкладывает в ладонь сына две пряди. «Тяни. Видишь, держит?»':F().found?'Она приседает и показывает сыну след копыта. За камнем звенит знакомый колокольчик.':friendly()>1?'У входа в её шатёр всегда лежит циновка для гостя.':'Она учит сына ставить опору с подветренной стороны.')+
 muted(F().firstMemory+' За дорогой к её шатру следят '+(r.lit.length===3?'три огня.':r.lit.length?'соседские огни.':'её дети.'))+line('Построено · '+G.built+'  /  Огни · '+r.lit.length+' из 3  /  Спасли узелков · '+(r.rescued||0)+'  /  Сила прорывов · '+sum(r.scar))+B('Летопись',()=>show('log'));
 body+=B('Пройти иначе',()=>startRoad(G.seed,G.hard),'gold')+B('Новая семья',()=>startRoad(undefined,G.hard));break}
 case 'stock':headline='Сумки и защита';msg=chapter.camps[G.site?1:0];body=roadReport()+roadOutlook()+line(Object.entries(goods).map(([k,t])=>t+' '+R()[k]).join(' · '))+line('Шатёр '+G.tent+'% · Огни '+r.lit.length+' из 3 · Свободные смены '+(r.ordersLeft??0))+
 G.people.map((p,i)=>line(p.name+' · '+p.role+'<small>'+(r.jobs.find(j=>j.who===i)?'Работает • '+roadside.find(b=>b[0]===r.jobs.find(j=>j.who===i).id)[2]:p.craft)+' · Усталость '+p.fatigue+'%</small>')).join('')+B('Летопись',()=>show('log'));break;
 default:headline='Как держать стан';body=line('Зажмите стрелку или коснитесь места на дороге. Верхняя подсказка довезёт к цели. На клавиатуре используйте A и D, действие — E или пробел, смена действия — Q.')+
 line('Подберите манну до полудня. У кувшинов наберите воду. Ветки лежат по обе стороны от стана. У построек удерживайте кнопку, пока не заполнятся все гнёзда. Родные придут на помощь.')+
 line('Числа у щитов показывают защиту и силу ветра. Если защиты мало, встаньте у щита в бурю и держите кнопку. Удар с запада приходит первым.')+
 line('Увидели летящий узелок? Езжайте ему навстречу или коснитесь цели, чтобы вернуть пропажу у костра. Нажмите на день, чтобы узнать прогноз и выбрать место поездки.')+line('На шестой день испеките хлеб на два дня. На восьмой соберите вьюки. Ваша цель — провести близких к Дофке и выдержать десятую ночь.')+B('Вернуться к дороге',finish,'gold')
 }
 panel(headline,body,msg||dayCalls[d],false,closed)
}
function roadReport(){
 let w=warningWind();
 const projected=i=>defenseSide(i)+(projectAt(i?'right':'left')?2:0)+(projectAt(i?'n2':'n1')?1:0);
 return line('Вода '+R().water+'/'+rations()+' · Еда '+(R().manna+R().food)+'/'+N()+'<small>К закату · защита / ветер. Запад '+projected(0)+' / '+w[0]+', восток '+projected(1)+' / '+w[1]+'.</small>')
}
function roadOutlook(){
 let d=day(),r=ridge();
 return line('Впереди'+dayCalls.slice(d+1,d+3).map((t,j)=>{
 let a=d+j+1,w=wardDays[a].map(v=>v+Number(G.hard&&v>0));return '<small>'+a+' · '+t+' · '+(w[0]||w[1]?'ветер слева '+w[0]+', справа '+w[1]:'без порывов')+'</small>'
 }).join('')+(d===10?' последний вечер у огня':''))+
 line('Соседи'+G.neighbors.map((n,i)=>'<small>'+n.name+' · доверие '+n.trust+(r.lit.includes(i)?' · горит огонь':'')+(n.mem[0]?' — '+n.mem[0]:'')+'</small>').join(''))+
 (r.mode==='day'&&d!==7?line('Куда поехать?')+roadside.map(([id,x,title])=>B((x<r.x?'‹ ':'› ')+title+' · '+Math.ceil(Math.abs(x-r.x)/10)+' м',()=>{driveTo(x);show()})).join(''):'')
}
views.campTalk=rideTalk;
views.otherModes=()=>panel('Выберите режим',tile('Всадник · Испытание','Меньше времени на сборы. Семья может сойти с пути.',()=>startRoad(undefined,true))+tile('История семьи','Предыдущая изометрическая версия с подсказками.',()=>startTale())+tile('Свободная стратегия','Полное управление поручениями в изометрии.',()=>show('modes')),'Сорок лет в пустыне');


views.restartRoad=()=>panel('Начать заново?',muted('Будет заменено автосохранение. Ручная запись останется.')+B('Начать путь',()=>startRoad(),'gold')+B('Другие режимы',()=>show('otherModes'))+B('Вернуться',()=>show()),'Новая семья');

