// Choices persist across camps. The player places the materials at the actual worksite.
const hearthNames=['Семейный очаг','Хозяйство','Соседние дворы','Совет семей','Общий стан'];
const works={
 cistern:[1,'water','Тенистый двор',['wood','rope'],'Под навесом Тирца собирает ещё 3 меры воды. Во время жары семье нужно на 2 меры меньше.'],
 spindle:[1,'craft','Прядильный двор',['wood','wood'],'Махла передаёт пряжу дочери. Вместе они сдают по 2 верёвки в день.'],
 pens:[2,'goat','Сборный загон',['wood','rope'],'Ори приносит по 2 лепёшки в обмен на молоко. Пастух сам вернёт отбившуюся козу до заката.'],
 kiln:[2,'n1','Гончарный двор',['wood','wood'],'Хагла отдаст два сосуда. На рассвете она приносит по 3 меры воды и чинит течь вместе с Тирцей.'],
 beacons:[3,'left','Сигнальные огни',['wood','wood','rope'],'Два дозорных огня. Предупреждение даёт ещё 4 секунды до порывов и усиливает оба щита на 1.'],
 shelter:[3,'n0','Дом для путников',['wood','rope','rope'],'На рассвете Тирца с Яиром восстанавливают 14% полога. Открывается ещё одна смена.'],
 wagons:[4,'home','Вьючный караван',['wood','wood','rope'],'Быстрее ход и восстановление ослика. Через переход перенесём по одной секции обоих щитов. Если мы уже в Дофке, укрепим их на месте.'],
 brigade:[4,'right','Общий дозор',['wood','rope','rope'],'Постоянные дежурные поддерживают более слабую сторону. До 3 дополнительной защиты. Чем больше семей доверяет нам, тем крепче дозор.']
};
const wildStops=[['ford',-1170,'Сухое русло'],['gate',-1610,'Арка песчаника'],['palm',1190,'Финиковая роща'],['ridge',1620,'Гребень ветров']];
const trailLimit=()=>['day','night','storm'].includes(ridge().mode)&&day()!==7?1730:960;
const hearth=()=>ridge().hearth;
const erected=k=>!!hearth()?.done.includes(k);
const peopleOfRoad=()=>hearth().folk;
const residentInfo=i=>i<N()?G.people[i]:villagers[i-N()];
const atSpot=id=>[...roadside,...wildStops].find(b=>b[0]===id);
const specialJob=()=>ridge().jobs.find(j=>j.plan);
const plotName=id=>atSpot(id)?.[2]||'Дорога';
function openHearth(){
 let r=ridge();
 r.hearth={done:[],plan:'',pick:0,folk:[],changes:[],arrivals:[],discovered:[],visits:{},delivered:{},contacts:0,orders:0,
 busy:{},next:0,priority:'balance',traveller:null,errands:[],meet:null,weather:'',rescues:0,watch:-1};
 for(let i=0;i<N()+8;i++){
 let at=i-N(),p=residentInfo(i),fam=i<N()?-1:p.family;
 let x=i<N()?r.family[i].x:mile('n'+fam)+[-39,3,44,-45,0,38,-30,37][at];
 hearth().folk.push({i,x,to:x,v:0,dir:i%2?1:-1,stride:i*8,act:'idle',goal:'У шатра',why:'Ветер нарастает',pack:'',family:fam,
 fatigue:p.fatigue||7+i,think:0,home:x,chat:'',until:0,tales:[],mood:p.mood||65,completed:0})
 }
}
function hearthRank(){return 1+hearth().done.length}
function unlockNext(){
 let h=hearth(),n=h.done.length,all=G.built-n,trust=friendly(),seen=h.discovered.length;
 return [
 [all>=1,'Постройте первое улучшение',all,1],
 [all>=2&&!!(trust||seen),'Две обычные постройки и доверие семьи или открытое место',all,2],
 [all>=3&&(trust>=2||seen>=2),'Три постройки и доверие двух семей или два открытых места',all,3],
 [all>=4&&!!(F().teacher||h.rescues||seen>=3),'Четыре постройки и обучение дочери, спасение путника или три открытых места',all,4],
 [false,'Все четыре решения приняты',4,4]][n]
}
function hearthNote(t){
 let h=hearth();h.changes.unshift(t);h.changes.length=Math.min(12,h.changes.length);note(t)
}
function selectWork(k){
 let h=hearth(),r=ridge(),w=works[k];
 if(!w||(h.locked&&k!==h.locked)||specialJob()||w[0]!==hearthRank()||(!h.locked&&!unlockNext()[0])||r.mode!=='day'||day()===7)return;
 h.plan=k;driveTo(mile(w[1]));roadRefresh()
}
function placeWork(){
 let h=hearth(),r=ridge(),w=works[h.plan];
 if(!w||!nearRoad(mile(w[1]))||specialJob()||day()===7||r.mode!=='day')return;
 if(projectAt(w[1]))return flagRoad('Площадка занята. Мастер скоро освободится.');
 let i=chooseHand(w[1]);
 if(!r.ordersLeft||i===undefined)return flagRoad(!r.ordersLeft?'Нужна новая смена. Материалы останутся здесь.':'Родные заняты. Скоро освободятся.');
 let k=w[3][h.pick];if(!R()[k])return flagRoad(k==='wood'?'Ветки лежат за щитами.':'Верёвки есть за щитами и у станка.');
 add({[k]:-1});sfx('work');h.pick++;h.locked=h.plan;
 r.gains.push({x:r.x,k,n:-1,t:G.time});
 if(h.pick===w[3].length){
 r.jobs.push({who:i,id:w[1],plan:h.plan,progress:0});r.ordersLeft--;h.plan='';h.pick=0;
 clearRide();flagRoad(G.people[i].name+' строит. Пора заняться другими делами.')
 }
}
function chooseHand(id){
 let list=peopleOfRoad().slice(1,N()).filter(a=>!ridge().jobs.some(j=>j.who===a.i)&&(residentInfo(a.i).age>=14||a.i===2&&F().teacher));
 const cost=a=>Math.abs(a.x-mile(id))*.028+a.fatigue*.56+(a.pack?14:0)-(residentInfo(a.i).skills.build||0)*3;
 return list.sort((a,b)=>cost(a)-cost(b))[0]?.i
}
function finishWork(j){
 let k=j.plan,h=hearth(),r=ridge();
 if(erected(k))return;
 h.done.push(k);h.locked='';G.built++;G.tasks++;tired(j.who,13);G.people[j.who].skills.build=(G.people[j.who].skills.build||0)+1;
 if(k==='kiln')add({pots:2});
 if(k==='shelter'){r.ordersLeft++;help(0,'Под общим навесом принимают путников.')}
 if(k==='pens'){G.herd=clamp(G.herd+15);h.stray=null}
 if(k==='wagons'&&G.site)for(let id of ['left','right'])r.lvl[id]=Math.min(3,lv(id)+1);
 if(k==='brigade')postWatch();
 if(k==='cistern')roadGain('water',3,mile('water'));
 if(k==='spindle')roadGain('rope',2,mile('craft'));
 if(k==='beacons')sfx('crackle');
 flagRoad('Готово · '+works[k][2]+'! '+hearthNames[hearthRank()-1],4);
 hearthNote(hearthNames[hearthRank()-1]+' • '+works[k][2]);sfx('cloth')
}
function postWatch(){
 let h=hearth();h.watch=-1;
 if(erected('brigade')){
 const w=warningWind();
 h.watch=w[0]-defenseSide(0)>w[1]-defenseSide(1)?0:1
 }
}
function campGuard(i){let h=hearth();return +erected('beacons')+(h?.watch===i?Math.max(1,friendly()):0)+(h?.visits.ridge&&i===1?1:0)}
function planGoal(){
 let r=ridge(),h=hearth(),w=works[h.plan];
 if(!w||!r.ordersLeft||projectAt(w[1]))return null;
 let k=w[3][h.pick];
 if(!R()[k]){
 let b=r.drops.find(v=>v.k===k);if(b)return boundedGoal(b.x,'Для стройки · '+goods[k]);
 if(k==='rope'&&R().wool&&!r.used.twist)return boundedGoal(297,'Свить верёвку','craft');
 return null
 }
 return boundedGoal(mile(w[1]),w[2]+' · '+h.pick+' / '+w[3].length,w[1])
}
function tell(a,words,time=2.7){a.chat=words;a.until=G.time+time}
function rememberRoad(a,text){a.tales.unshift(text);a.tales.length=Math.min(4,a.tales.length)}
function beginShift(){
 let h=hearth(),r=ridge(),d=day();
 h.next=0;h.errands=[];h.meet=null;h.traveller=null;h.arrivals=[];h.busy={};h.weather='';h.track='';
 if(erected('shelter')&&d!==7)r.ordersLeft++;
 postWatch();
 if(d===4)h.weather='heat';
 if(d===2||d===5||d===9){
 let v=(G.seed+({2:0,5:1,9:2})[d])%3;h.weather=['gust','herd','dust'][v];
 if(h.weather==='herd'){h.stray={x:d===2?751:-692,side:d===2?1:-1};if(erected('pens'))h.stray=null}
 }
 if(h.weather!=='herd')h.stray=null;
 if(d===9){for(let a of h.folk){a.x=-655-a.i*21;a.to=a.x}}
 for(let a of h.folk){
 a.pack='';a.v=0;a.think=0;a.until=0;
 a.fatigue=a.i<N()?residentInfo(a.i).fatigue:clamp(a.fatigue-28);
 if(a.i>=N())a.mood=clamp(54+G.neighbors[a.family].trust*5-a.fatigue*.3)
 }
 if(d===7)return;
 let offer=(i,from,to,k,n,why,peer=-1)=>{if(n>0)h.errands.push({i,from,to,k,n,why,peer,step:0,time:0})};
 if(lv('water')||erected('cistern'))offer(1,-342,93,'water',lv('water')*3+3*erected('cistern'),'Пополняет семейный запас');
 if(lv('craft')||erected('spindle'))offer(N()+1,297,253,'rope',lv('craft')+2*erected('spindle'),'Показывает дочери, как свить пряди',2);
 if(lv('goat')||erected('pens'))offer(N()+6,617,-28,'food',lv('goat')+2*erected('pens'),'Обменивает молоко на хлеб',3);
 if(lv('n1')||erected('kiln'))offer(N()+3,-691,-342,'water',2*lv('n1')+3*erected('kiln'),'Приносит запасной кувшин');
 if(lv('n2'))offer(N()+7,749,297,'wood',1,'Подобрала ветки для мастерской');
 if(h.stake)offer(N()+4,-1170,-342,'water',2,'Нашёл русло по верёвке на вешке');
 if(erected('shelter')&&G.tent<100)offer(N(),-185,135,'repair',14,'Принёс заплату Тирце',1);
 let rumour=G.rumours.find(v=>v.d<=d);
 if(rumour){G.rumours=G.rumours.filter(v=>v!==rumour);offer(N()+[0,3,6][rumour.i],mile('n'+rumour.i),-60,'news',1,rumour.n>0?'Вспоминают помощь семьи':'Нужно поговорить о ссоре',N()+[3,6,0][rumour.i])}
 if(d===1)offer(3,123,-26,'welcome',1,'Собирает детей у огня',2);
 if(h.priority==='water')offer(3,-342,117,'water',3,'Дежурный набирает воду');
 if(h.priority==='fiber')offer(1,617,297,'spin',1,'Несёт шерсть к станку');
 if(h.priority==='mend')offer(3,297,130,'mend',9,'Заменяет ветхие швы');
}
function activityWeather(){return ({gust:'Боковой ветер · езда против ветра медленнее',herd:hearth().stray?'Коза убежала за щит. Верните её до заката':'Ори присматривает за стадом',dust:'Пыль скрывает россыпи вдали',heat:'Зной. Берегите воду'})[hearth().weather]||''}
function settleGoods(e,a,b){
 let h=hearth(),r=ridge(),k=e.k,p=residentInfo(a.i),text='';
 if(k==='news'||k==='welcome'){
 text=k==='news'?e.why:'Дед показал детям дорогу к очагу.';
 if(k==='news'){
 let good=e.why.startsWith('Вспоминают'),source=G.neighbors[a.family],dest=G.neighbors[b.family];
 text=source.name+' и '+dest.name+(good?' вспоминают, как мы помогли соседям.':' говорят о недавней ссоре.');
 dest.mem.unshift(text);change(good?1:-1,good?-1:1,text);b.mood=clamp(b.mood+(good?8:-5));
 if(good&&source.trust>=2&&!dest.trust){dest.trust=1;text+=' Теперь нам доверяет ещё одна семья.'}
 note(text)
 }
 }else if(k==='repair'||k==='mend'){
 if(k==='mend'&&R().wood<1){tell(a,'Нужна ветка');return}
 if(k==='mend')add({wood:-1});
 G.tent=clamp(G.tent+e.n);text='Укрепили шатёр · '+G.tent+'%'
 }else{
 if(k==='spin'){if(!R().wool){tell(a,'Шерсти нет');return}add({wool:-1});k='rope'}
 let gain=k==='water'?Math.max(0,Math.min(cap()-R().water,e.n)):e.n;
 if(gain){roadGain(k,gain,a.x);h.delivered[k]=(h.delivered[k]||0)+gain}
 if(erected('kiln')&&e.i===N()+3&&F().leak){F().leak=false;r.used.leak=true;text='Хагла помогла зашить бурдюк.'}
 if(!text)text=gain?goods[k]+' +'+gain:'Кувшины полны'
 }
 if(h.stake&&e.from===-1170&&e.k==='water')h.markedDelivery=true;
 a.completed++;a.fatigue=clamp(a.fatigue+10);if(a.i<N())tired(a.i,10);
 h.arrivals.push(p.name+' · '+text);rememberRoad(a,text);tell(a,k==='news'?(e.why.startsWith('Вспоминают')?'Мне помогли':'Давай поговорим') :text);
 if(b){h.contacts++;rememberRoad(b,p.name+' · '+text);b.mood=clamp(b.mood+3);b.dir=-a.dir;tell(b,e.k==='welcome'?'Сюда, Нир!':e.k==='news'?'Я слушаю':'Спасибо!',2);if(k==='rope'&&!F().teacher)G.people[2].skills.rope=Math.min(2,(G.people[2].skills.rope||0)+1)}
}


// Whose example does the daughter remember? Use specific completed events, never a morality score.
const familyLegacy={
 guest:['У огня есть место','Сын замечает на дороге одинокую фигуру. Мать расправляет циновку у входа. «Пойдём навстречу. По песку тяжело идти одному».','shelter','pass','food'],
 water:['Вешка у русла','На колышке выцвела верёвка. Она меняет её и зовёт сына к воде. «По такой метке Эли находил дорогу. Завтра здесь пройдут другие».','cistern','pour','water'],
 shepherd:['Звон в сумерках','Она даёт сыну медный колокольчик. «А теперь закрой глаза. С какой стороны идёт последняя коза?» Дети у ограды затихают.','pens','bend',''],
 kiln:['Чашка с неровным краем','Мальчик прячет за спиной свою первую чашку. Мать наливает в неё воду. «Держит. Моя первая у Хаглы треснула ещё в печи».','kiln','pour','water'],
 guard:['Огонь на гребне','Она поднимает светильник. На другом конце стана зажигают ответный огонь. «Теперь и последние увидят, куда идти».','beacons','brace',''],
 crew:['Смена у щита','У стойки клонится в сон молодой пастух. Она берёт у него молоток. «Отдыхай. Утром сменишь меня». Сын молча подаёт ей колышек.','brigade','hammer',''],
 camp:['Циновка у входа','Сын стелет циновку для гостя и нерешительно смотрит на маму. «А если не хватит места?» Она подвигает свою. «Теперь хватит».','shelter','sit',''],
 craft:['Узел на ладони','Она вкладывает в ладонь сына две пряди. «Потяни. Видишь, держит?» Мальчик пробует снова, и на этот раз она не поправляет его пальцы.','spindle','weave',''],
 trace:['Знакомый след','Она приседает и показывает сыну след копыта. За камнем звенит знакомый колокольчик.','','bend',''],
 home:['Дом на ветру','Она учит сына ставить опору с подветренной стороны. Под последним ударом дерево едва слышно поёт.','','hammer',''],
 welcome:['Место для гостя','Мальчик слышит голоса за пологом и без напоминания выносит ещё одну миску.','','pass','food']
};
function inheritedStory(){
 const h=hearth();
 if(h.rescues)return 'guest';
 if(h.stake&&h.markedDelivery)return 'water';
 if(erected('beacons')&&(h.visits.ridge||ridge().rescued))return 'guard';
 if(erected('brigade')&&friendly()>=2)return 'crew';
 if(erected('shelter')&&G.gifts>=2)return 'camp';
 if(erected('pens')&&F().found&&h.delivered.food)return 'shepherd';
 if(erected('kiln')&&h.delivered.water)return 'kiln';
 return F().taught?'craft':G.gifts>=2||G.choice===1||F().kept?'welcome':F().found?'trace':'home'
}
function legacyMemory(){
 let h=hearth();
 if(h.rescues)return 'Накидка путника до сих пор висит у входа. Дочь помнит, как вы замедлили шаг, чтобы он не отстал.';
 if(erected('wagons')&&F().walked)return 'Перед выходом она меряет шаг по самому тихому в обозе. Когда-то так ждали её деда.';
 if(erected('spindle')&&h.delivered.rope)return 'Она бережёт деревянное веретено Махлы. На нём до сих пор видны следы детских пальцев.';
 if(erected('cistern'))return 'Во дворе, как у Тирцы, всегда оставляют кувшин в тени.';
 return 'На закате она зовёт детей к огню.'
}
