// The ridge road. Coordinates, hit distances and walking speeds are in world pixels.
const ridge=()=>G.ride;
const roadside=[
 ['west',-890,'Западная тропа'],['n1',-691,'Хагла'],['left',-502,'Западный щит'],
 ['water',-342,'Водоносы'],['n0',-185,'Яир и Нир'],['fire',0,'Семейный очаг'],
 ['home',123,'Наш шатёр'],['craft',297,'Мастерская'],['right',477,'Восточный щит'],
 ['goat',617,'Загон'],['n2',749,'Ори'],['east',914,'Восточная тропа']
];
const mile=id=>roadside.find(a=>a[0]===id)[1];
const goods={wood:'Дрова',rope:'Верёвка',water:'Вода',manna:'Манна',wool:'Шерсть',food:'Хлеб',cloth:'Ткань',med:'Травы'};
const wardDays=[[0,0],[1,0],[0,2],[2,1],[0,0],[2,3],[3,1],[0,0],[1,2],[3,3],[5,5]];
const dayCalls=['Ветер рвёт шатёр Яира','Первая защита','Глиняная лампа','Пропавший козлёнок','Самый жаркий день','Узел на ладони','Запас к субботе','День покоя','Снимаем шатры','Камни Дофки','Две стены песка'];
const stepsHeld={left:0,right:0,pay:0};
let holdAfter=0,ridgeSaved=0,ridgeDirty=true;
const rrTime=()=>ridge()?.sec||0;
const nearRoad=(x,dist=51)=>Math.abs(ridge().x-x)<=dist;
function clearRide(){Object.assign(stepsHeld,{left:0,right:0,pay:0});holdAfter=0}
function startRoad(seed,hard=false){
 G=newCamp(seed||Math.floor(Math.random()*4294967294)+1);freshStrategy(hard);G.lesson.on=false;
 G.stage='ride';G.res.wood=hard?3:5;G.res.water=hard?4:7;G.res.rope=hard?1:2;
 G.ride={x:22,cam:20,v:0,dir:-1,walk:0,mode:'first',sec:0,aim:null,age:0,
 lvl:{},paid:{},drops:[],workers:[],family:[],flares:[],gains:[],days:[],jobs:[],volunteers:[],lit:[],path:[],scar:[0,0],seen:{},last:0,blow:[0,0],stamina:100};
 G.people.forEach((p,i)=>G.ride.family.push({x:[109,52,136,-45,72][i],d:i%2?1:-1,stride:i*8}));
 openHearth();clearRide();speed=1;resume(G);note('За плечами Египет и море. В пустыне Син мы идём среди семей Израиля.');save()
}
function flagRoad(text,ttl=3,history=false){
 let r=ridge();r.caption=text;r.until=G.time+ttl;ridgeDirty=true;if(history)note(text)
}
function roadGain(k,n,x=ridge().x){
 let r=ridge(),amount=k==='water'?Math.min(n,cap()-R().water):n;
 if(!amount)return;
 add({[k]:amount});let pair=r.gains.find(v=>v.k===k&&v.n>0&&G.time-v.t<.62);
 if(pair){pair.t=G.time;pair.x=x;pair.n+=amount}else r.gains.push({x,k,n:amount,t:G.time});sfx(k==='water'?'water':'sand');ridgeDirty=true
}
function newSun(d){
 let r=ridge();G.day=d;G.phase=0;G.stage='ride';G.weather[d]=d===4?'Зной':d===10?'Буря':'Ясно';
 Object.assign(r,{sec:0,mode:'day',age:0,aim:null,v:0,orders:0,caption:'',until:0,used:{},drops:[],gains:[],jobs:[],guard:[0,0],last:0,warning:false,fast:false});
 if(d===1){G.tent=Math.max(51,G.tent);r.seen.start=true;r.x=-185;r.cam=-185}
 if(d===2)F().leak=true;
 if(d===3)F().lost=true;
 if(d===9){G.site=2;r.x=-610;r.cam=-655;r.pending=null;r.family.forEach((a,i)=>a.x=-655-i*28);G.tent=Math.min(100,G.tent+(F().toolsPacked?29:15))}
 if(d!==7){
 R().manna=0;
 const west=d===1||d===6||d%2===0;
 for(let j=0;j<N();j++)r.drops.push({x:west?-235-35*j:205+34*j,k:'manna',n:d===6?2:1});
 let q=rng(G.seed+d*7159);
 for(let side of [-1,1])for(let j=0;j<4;j++)r.drops.push({x:side*(382+146*j+Math.floor(q()*45)),k:j===3?'rope':'wood',n:j===3?1:2});
 }
 if(d===6)flagRoad('Сегодня берём по две меры. Завтра на песке манны не будет.',5);
 if(d===2)flagRoad('В «Стане» открыты тропы. За щитами есть ещё одна дорога.',5);
 if(d===7)flagRoad('Суббота. Сегодня можно побыть с близкими.',4);
 if(d===9)flagRoad('Дофка. Проверьте щиты на новой стоянке.',5);
 if(d===10)flagRoad('Последняя буря придёт с двух сторон.',4);
 note('День '+d+' · '+dayCalls[d]);r.ordersLeft=2+Number(!!F().teacher)+Number(friendly()>=2)-Number(G.hard&&G.loss>5);
 r.bundle=null;r.pickTrail=false;r.stamina=100;r.kidX=G.seed%2?-801:832;r.last=Math.floor(r.walk/21);r.blow=[0,0];beginShift();if(activityWeather()&&d!==9)flagRoad(activityWeather(),3.7);save('dawn');roadRefresh()
}
const lv=id=>ridge().lvl[id]||0;
const projectAt=id=>ridge().jobs.find(j=>j.id===id);
const defenseSide=i=>campGuard(i)+lv(i?'right':'left')*2+Number(ridge().lit.includes(i?2:1))+Number(G.site===2&&F().stone===i)+Number(!!F().teacher&&i===0)+Number((ridge().guard||[])[i]||0);
const warningWind=()=>wardDays[day()].map(x=>x+Number(G.hard&&x>0));
function rations(){return N()+(day()===4?(erected('cistern')?2:4):0)+Math.max(0,2-lv('goat'))+(G.hard?1:0)}
const sunset=()=>G.hard?68:98;
function boundedGoal(x,label,id=''){return {x,label,id}}
function roadGoal(){
 let r=ridge(),d=day(),L=(id,label)=>boundedGoal(mile(id),label,id),nearDrops=k=>r.drops.filter(b=>b.k===k).sort((a,b)=>Math.abs(a.x-r.x)-Math.abs(b.x-r.x))[0];
 if(r.mode==='welcome')return L('n0','Ветер стихает');
 if(['final','failed'].includes(r.mode))return L('fire','Семейная летопись');
 if(r.mode==='first')return L('n0','Ветер срывает шатёр Яира');
 if(r.mode==='road')return boundedGoal(925,'Проведите семью за гряду','cross');
 if(r.mode==='storm'){
 let n=r.fronts.find(b=>!b.done&&b.force>defenseSide(b.i));
 if(!n&&r.bundle&&!r.bundle.caught&&Math.abs(r.bundle.x)<940)return boundedGoal(r.bundle.x,'Перехватите узелок на ходу','bundle');
 n=n||r.fronts.find(b=>!b.done);
 return n?L(n.i?'right':'left',n.force<=defenseSide(n.i)?'Щит выдержит · '+(n.i?'восток':'запад'):'Удерживайте щит в порывах'):L('fire','Возвращайтесь к очагу')
 }
 if(r.mode==='night')return L('fire',r.bundle?.caught?'Доставьте узелок к очагу':'Собраться у огня');
 if(d===7)return L('home','Проведите день с семьёй');
 let track=farTarget();if(track)return track;
 let m=nearDrops('manna');
 if(m&&r.sec<sunset()*.58)return boundedGoal(m.x,'Соберите манну · '+R().manna+' / '+target(),'grain');
 let work=planGoal();if(work)return work;
 if(d===3&&F().lost)return boundedGoal(r.kidX,'Верните козлёнка по следам','kid');
 if(d===3&&F().promise)return L('n1','Хагла ждёт обещанной помощи');
 if(d===5&&!F().teacher&&!r.used.lesson)return L('craft','Дочь просит показать узел');
 if(F().leak&&!r.used.leak)return L('water','Вода уходит сквозь шов');
 if((R().water<rations()+(d===1?4:d===3?6:d===6?rations():0))&&!r.used.draw&&R().water<cap())return L('water',d===6?'Вода на два дня':R().water>=rations()?'Наполните кувшины про запас':'Наберите воды · '+R().water+' / '+rations());
 if(d===4&&!r.used.gift)return L('n2','Ори просит пить для стада');
 if(d===8&&!r.used.packed)return L('home','Увяжите поклажу к переходу');
 if((d===3||d===6)&&!lv('water')&&!projectAt('water')&&r.ordersLeft&&R().wood>=1-(r.paid.water||0)){
 if(R().rope)return L('water','Стойка для запаса воды');
 let b=nearDrops('rope');if(b)return boundedGoal(b.x,'Найдите верёвку для стойки')
 }
 if(d===6&&!r.used.bake&&R().manna>=N()*2)return L('fire','Приготовьте манну к субботе');
 let threats=warningWind();
 for(let i of [0,1]){
 let id=i?'right':'left';if(r.ordersLeft&&threats[i]>defenseSide(i)&&lv(id)<3&&!projectAt(id)){
 let c=roadBuild(id),k=c.price[r.paid[id]||0];
 if(k&&!R()[k]){let bundle=nearDrops(k);if(bundle)return boundedGoal(bundle.x,'Подберите '+(k==='wood'?'ветки':'верёвку'));if(k==='rope'&&R().wool&&!r.used.twist)return L('craft','Свить верёвку')}
 else return L(id,lv(id)?'Усильте '+(i?'восточный':'западный')+' щит':'Поставьте '+(i?'восточный':'западный')+' щит')
 }}
 if(d===2&&r.ordersLeft&&!r.lit.includes(0)&&R().wood>=2-(r.paid.n0||0)&&!projectAt('n0'))return L('n0','Ниру нужен огонь у входа');
 if(d===9&&!r.used.duty&&friendly()>=1)return L('fire','Решите, кто будет в дозоре');
 if(r.jobs.length)return L(r.jobs[0].id,'Семья строит · можно ехать дальше');
 if(d===1&&r.ordersLeft&&!lv('water')&&R().wood&&R().rope)return L('water','Запас на завтра · стойка для воды');
 if(d===3&&r.ordersLeft&&!lv('goat')&&R().wood&&R().rope)return L('goat','Укройте стадо от завтрашнего зноя');
 if(d===4&&r.ordersLeft&&!lv('craft')&&R().wood>=2&&R().rope)return L('craft','Поставьте станок для верёвок');
 if(d===6&&R().water<rations()*2&&r.ordersLeft&&lv('water')<2&&R().rope&&R().wood>=2)return L('water','К субботе нужна вода');
 return L('fire',friendly()&&d>=5&&!r.used.duty?'Созовите совет у огня':'К ужину · или откройте «Стан»')
}
function roadBuild(id){
 let level=lv(id);
 if(['left','right'].includes(id)&&level<3)return {label:['Поставить щит','Подпереть щит','Обтянуть щит'][level],price:[['wood','wood'],['wood','rope'],['wood','wood','rope']][level],benefit:'+2 защиты с этой стороны'};
 if(id==='water'&&level<2)return {label:'Стойка для воды',price:level?['wood','wood','rope']:['wood','rope'],benefit:'+3 воды по утрам'};
 if(id==='craft'&&level<2)return {label:level?'Расширить мастерскую':'Поставить станок',price:['wood','wood','rope'],benefit:'+1 верёвка по утрам'};
 if(id==='goat'&&!level)return {label:'Натянуть навес',price:['wood','rope'],benefit:'Козы пьют меньше, дают молоко'};
 if(id==='home'&&level<2)return {label:'Укрепить полог',price:['wood','rope'],benefit:'Ремонт +24 и меньше износ'};
 if(id[0]==='n'&&!level)return {label:'Зажечь светильник',price:['wood','wood'],benefit:['Нир поможет спасти вещи','Запад +1, вода +2 по утрам','Восток +1, дрова +1 по утрам'][+id[1]]};
}
function roadTask(id,label,call,k='talk',hint=''){return {id,label,call,k,hint}}
function needAt(x){
 let r=ridge(),d=day(),basic=(label,fn)=>roadTask('story',label,fn);
 if(r.mode==='first')return [basic('Удержать полог',()=>roadDialog('choice'))];
 if(r.mode==='road')return [basic('Дальше к гряде',()=>driveTo(925))];
 if(r.mode==='storm'&&roadGoal().id==='bundle')return [roadTask(x,'Перехватить',catchRoad,'pin','Выехать навстречу узелку')];
 if(r.mode==='storm'&&r.fronts.find(f=>f.i===Number(x==='right')&&!f.done))return [roadTask(x,'Держать щит',()=>braceRoad(x),'brace','Держите до удара ветра')];
 if(r.mode==='storm')return [];
 if(r.mode==='night')return r.bundle?.caught?[basic('Отдать узелок',()=>roadDialog('bundle'))]:[basic('У огня',()=>roadDialog('supper'))];
 if(d===7)return [basic('День покоя',()=>roadDialog('sabbath'))];
 let a=[],addOption=(...p)=>a.push(roadTask(x,...p));
 if(hearth().plan&&works[hearth().plan][1]===x&&!projectAt(x)&&r.ordersLeft){
 let w=works[hearth().plan];addOption(w[2],placeWork,'project','Держите для постройки')
 }
 if(d===1&&!wildStops.some(b=>b[0]===x)){
 let g=roadGoal();
 if(g.id==='grain')addOption('Собрать манну',()=>driveTo(g.x),'pin','Ослик сам пройдёт вдоль россыпи');
 else if(g.id==='left'&&x!=='left')addOption('К западному щиту',()=>driveTo(g.x),'pin','Слева придёт ветер');
 else if(g.id==='water'&&x!=='water')addOption('К кувшинам',()=>driveTo(g.x),'water');
 else if(g.id==='fire'&&x!=='fire')addOption('К огню',()=>driveTo(0),'sun','Можно ещё осмотреться')
 }
 if(x==='kid')addOption('Подманить козлёнка',()=>{F().lost=false;F().found=true;r.used.kid=true;remember(2,'Нашла козлёнка по парным следам.');sfx('goat');flagRoad('Козлёнок бежит за нами!',3,true)});
 if(x==='water'){
 if(F().leak&&!r.used.leak)addOption('Починить бурдюк',()=>roadDialog('leak'));
 if(!r.used.draw&&R().water<cap())addOption('Наполнить сосуды',()=>{r.used.draw=true;roadGain('water',d===4?5:9);flagRoad('В запасе '+measures(R().water)+'. К ужину нужно '+rations()+'.')},'water','Вода +'+Math.min(cap()-R().water,d===4?5:9))
 }
 if(x==='n1'&&F().promise)addOption(F().late?'Попросить прощения':'Сдержать обещание',()=>{repay();tired(0,18);flagRoad('Вместе успели обжечь посуду.',3,true)});
 if(x==='craft'){
 if(d===5&&!F().teacher&&!r.used.lesson)addOption('Научить дочь',()=>roadDialog('lesson'));
 if(!r.used.twist&&R().wool)addOption('Свить верёвку',()=>{add({wool:-1});roadGain('rope',F().teacher?2:1);r.used.twist=true},'work','Шерсть −1')
 }
 if(x==='goat'&&!r.used.wool&&!F().lost)addOption('Вычесать коз',()=>{r.used.wool=true;roadGain('wool',2);sfx('goat')},'goat','Шерсть +2');
 if(x==='n2'&&d===4&&!r.used.gift)addOption('Помочь Ори',()=>roadDialog('gift'));
 if(x==='home'&&d===8&&!r.used.packed)addOption('Собрать вьюки',()=>roadDialog('pack'));
 if(x==='fire'){
 if(d===6&&!r.used.bake&&R().manna>=2*N())addOption('Испечь на два дня',()=>{r.used.bake=true;F().prepared=true;flagRoad('Половину убрали в корзину на субботу.',4,true)});
 if(d>=5&&!r.used.duty&&friendly()>=1)addOption('Совет у очага',()=>roadDialog('duty'));
 addOption('Позвать к ужину',askDusk,'sun','Закончить день')
 }
 a.push(...farActions(x));
 if(['west','east'].includes(x)&&!r.used[x])addOption('Разведать тропу',()=>roadDialog(x),'pin','Одна вылазка до заката');
 let b=roadBuild(x);
 if(projectAt(x))addOption('Идёт работа',()=>flagRoad('Здесь работает '+G.people[projectAt(x).who].name+'.'));
 else if(b){
 let index=r.paid[x]||0,k=b.price[index];
 let moveFirst=(d===3&&x==='goat'||d===4&&x==='craft'||(d===6||d===3)&&x==='water'&&(r.used.draw||R().water>=cap())&&!F().leak)&&r.ordersLeft;
 if(moveFirst&&a[0]?.k!=='project')a.unshift(roadTask(x,b.label,()=>payRoad(x,b),'pay',b.benefit));else addOption(b.label,()=>payRoad(x,b),'pay',b.benefit);
 }
 if(x[0]==='n'&&!r.used['visit'+x])addOption('Поговорить',()=>roadDialog(x));
 if(['left','right'].includes(x)&&!r.used[x]&&!projectAt(x))addOption('Дежурить здесь',()=>{let i=Number(x==='right');r.guard[i]++;r.used[x]=true;tired(0,10);flagRoad('Дополнительный дозор до заката · защита +1',3,true)},'people','Усталость +10 · защита +1');
 return a
}
function payRoad(id,b){
 let r=ridge(),n=r.paid[id]||0,k=b.price[n];
 let who=chooseHand(id);
 if(who===undefined){flagRoad('Все заняты. Скоро вернётся первый работник.');return}
 if(!R()[k]){flagRoad(k==='wood'?'Нужны дрова. Ищите ветки за щитами.':'Не хватает верёвки. Её можно свить в мастерской справа.');return}
 if(!r.ordersLeft){flagRoad('Свободных смен нет. Продолжим завтра.');return}
 add({[k]:-1});r.paid[id]=++n;sfx('work');
 r.gains.push({x:r.x,k,n:-1,t:G.time});
 if(n===b.price.length){
 r.jobs.push({who,id,progress:0});r.ordersLeft--;r.paid[id]=0;
 flagRoad(G.people[who].name+' берётся за работу. '+b.benefit+'.',3);clearRide()
 }
}
function buildRoad(j){
 if(j.plan)return finishWork(j);
 let r=ridge(),id=j.id;
 r.lvl[id]=lv(id)+1;G.built++;G.tasks++;tired(j.who,13);G.people[j.who].skills.build=(G.people[j.who].skills.build||0)+1;
 let title=roadside.find(x=>x[0]===id)[2];
 if(id[0]==='n'){let n=+id[1];r.lit.push(n);help(n,'У входа в сумерках горит лампа.');title='Огонь · '+title}
 if(id==='home'){F().patch=true;G.tent=Math.min(100,G.tent+24)}
 if(id==='water'){R().pots++;roadGain('water',3,mile(id))}
 if(id==='craft')roadGain('rope',1,mile(id));
 flagRoad(title+' · готово'+(G.built===1?'! Выберите путь развития в меню «Стан».':''),3.7,true);sfx('cloth')
}
function stopList(){
 let r=ridge();
 if(['welcome','final','failed'].includes(r.mode))return [];
 if(r.mode==='first')return [['n0',mile('n0'),'Яир']];
 if(r.mode==='road')return [];
 if(r.mode==='night')return [['fire',0,'Ужин']];
 if(r.mode==='storm')return [['left',-502,'Запад'],['right',477,'Восток']].filter((b,i)=>!r.fronts[i].done);
 if(day()===7)return [['home',123,'Семья']];
 return F().lost&&day()===3?[...roadside,...wildStops,['kid',r.kidX,'Козлёнок']]:[...roadside,...wildStops]
}
function nearbyStop(){
 let r=ridge(),p=stopList().filter(b=>nearRoad(b[1],b[0]==='kid'?39:49)).sort((a,b)=>Math.abs(r.x-a[1])-Math.abs(r.x-b[1]))[0];
 return p
}
function roadRefresh(){clearRide();ridgeDirty=true;show();save()}
function driveTo(x){let r=ridge();r.aim=clamp(x,-trailLimit(),trailLimit());r.fast=true;r.pickTrail=r.drops.some(b=>b.k==='manna'&&b.x===x);ridgeDirty=true}
function roadDialog(id){clearRide();ridge().aim=null;ridge().v=0;show('campTalk',{id})}
function askDusk(){
 let r=ridge();
 if(r.mode!=='day')return;
 if(day()===7)return roadDialog('sabbath');
 roadDialog('dusk')
}
function braceRoad(id){
 let r=ridge(),i=id==='right'?1:0;
 if(!r.guardHold)r.guardHold=[0,0];
 r.guardHold[i]=G.time+1;r.gains=r.gains.filter(g=>g.k!=='щит');r.gains.push({x:r.x,k:'щит',n:2,t:G.time});sfx('work')
}


function launchGale(){
 let r=ridge();r.mode='storm';r.age=0;r.aim=null;r.guardHold=[0,0];r.blow=[0,0];G.phase=2;
 if(hearth().stray){G.herd=clamp(G.herd-16);if(R().goats>1)R().goats--;hearthNote('За оградой потерялась коза.');hearth().stray=null}
 if(hearth().traveller){hearthNote('Ветер разлучил нас у арки. Попробуем снова.');hearth().traveller=null}
 hearth().track='';hearth().weather='';postWatch();
 r.bundle=null;
 if([2,5,8,10].includes(day())){
 let dir=day()===2?-1:day()===5?1:day()===8?-1:G.seed%2?1:-1;
 r.bundle={dir,x:-dir*680,owner:dir===1?1:2,caught:false}
 }
 r.fronts=warningWind().map((force,i)=>({force,i,delay:i*3.2+4*erected('beacons'),done:!force,x:i?960:-960}));
 if(!r.fronts.some(f=>!f.done)){r.jobs.forEach(buildRoad);r.jobs=[];return roadDusk()}
 flagRoad(r.bundle?'Поклажа летит! Езжайте ей навстречу.':'Ветер с запада. Встаньте рядом со щитом.',2.6);roadRefresh()
}
function strike(f){
 let r=ridge(),i=f.i,full=defenseSide(i),hands=Number(r.guardHold[i]>G.time&&nearRoad(i?477:-502,55)),hit=Math.max(0,f.force-full-hands*2);
 f.done=true;f.hit=hit;r.blow[i]=hit;r.scar[i]+=hit;
 if(hit){
 let damage=hit*Math.max(4,9-lv('home')*2);
 G.tent=clamp(G.tent-damage);r.dustHit=G.time;let safe=r.lit.includes(0)&&R().wood>0;add({wood:-Math.min(hit-Number(safe),R().wood)});if(safe)note('Нир унёс охапку дров под полог.');
 let n=G.neighbors[i?2:1];n.health=clamp(n.health-hit*6);n.mem.unshift('Полог не выдержал порыва.');r.guard[i]=0;
 if(hit>1&&lv(i?'right':'left')>0)r.lvl[i?'right':'left']--;
 flagRoad((i?'Восток':'Запад')+' · прошёл песок. Прочность −'+damage+'%.',3,true)
 }else{
 flagRoad((i?'Восток':'Запад')+' · щит выдержал'+(hands?' вместе с вами':'')+'!',2.6,true);
 if(hands)r.saved=(r.saved||0)+1;
 }
}
function roadDusk(){
 let r=ridge(),d=day();
 if(r.jobs.length){
 for(let j of r.jobs){buildRoad(j);note('Мастер закончил после порыва.')}
 }
 r.mode='night';r.age=0;r.aim=null;r.jobs=[];r.v=0;r.caption='';G.phase=3;
 let water=Math.min(R().water,rations()),bread=Math.min(R().food+R().manna,N()),deficit=rations()-water+N()-bread;
 let manna=Math.min(R().manna,N());add({water:-water,manna:-manna,food:-(bread-manna)});
 if(d!==6||!r.used.bake)R().manna=0;
 if(F().leak&&!r.used.leak)add({water:-2});
 if(d===3&&F().lost){F().lost=false;R().goats=Math.max(1,R().goats-1);note('Пёстрый козлёнок не вернулся к ночи.')}
 if(d===3&&F().promise){F().late=true;relation(1,-2,'Хагла одна работала у печи.')}
 if(d===6&&!r.used.bake)note('Завтра придётся делить оставшиеся лепёшки.');
 if(d===4&&!R().water&&deficit)G.herd=clamp(G.herd-20);
 G.people.forEach(p=>{p.health=clamp(p.health+3-deficit*3);p.fatigue=clamp(p.fatigue-23+deficit*4);p.mood=clamp(p.mood+2-deficit*2)});
 G.loss+=deficit;
 let damage=sum(r.blow);
 r.days.push({d,water,bread,deficit,damage,tent:G.tent,lights:r.lit.length});
 note('Вечер • вода '+water+'/'+rations()+', хлеб '+bread+'/'+N()+', шатёр '+G.tent+'%.');
 if(G.hard&&(!G.tent||G.loss>=15)){r.mode='failed';return roadDialog('failed')}
 if(!G.hard&&(G.tent<20||deficit>=3)){G.tent=Math.max(G.tent,30);add({water:3,wood:2});note('Семьи помогли пережить трудный вечер.')}
 r.drops=[];roadRefresh()
}
function roadAnswer(i){
 let r=ridge(),d=day();r.days.at(-1).answer=i;remember(2,answers[d][i]);note('У огня • «'+answers[d][i]+'»');
 if(i===1)G.people[2].bond++;
 if(d===10){r.mode='final';r.cam=0;G.phase=2;note('Спустя 24 года • '+ending());return roadDialog('final')}
 if(d===8){
 r.mode='road';G.phase=0;r.x=-880;r.cam=-855;r.v=0;r.age=0;r.aim=null;
 for(let id of ['left','right']){
 let n=lv(id),keep=erected('wagons')?Math.min(n,1):0;add({wood:Math.floor((n-keep)*1.5),rope:Math.max(n-1,0)});r.lvl[id]=keep
 }
 if(!r.used.packed){add({rope:-1,wood:-2});tired(3,19)}
 peopleOfRoad().forEach((a,i)=>a.x=r.x-32-i*32);
 r.roadDone=false;r.drops=[{x:-470,n:1,k:'rope'},{x:-250,n:1,k:'wood'},{x:464,n:1,k:'wood'}];
 flagRoad('В путь! Ведите караван вправо. Дед отстаёт.',4);roadRefresh();return
 }
 newSun(d+1)
}
function rideStep(dt){
 let r=ridge();r.age+=dt;
 if(['final','failed'].includes(r.mode))return;
 if(r.mode==='welcome'){
 workFolk(r,dt);if(r.age>3.7)return newSun(1);
 r.cam+=(((G.choice===4||G.choice===1)&&r.age<2.8?101:-185)-r.cam)*(1-Math.exp(-dt*2.7));
 return
 }
 let arrow=Number(!!stepsHeld.right)-Number(!!stepsHeld.left);
 let gap=r.aim==null?0:r.aim-r.x;
 if(arrow){r.aim=null;r.pickTrail=false;hearth().track=''}
 if(!arrow&&r.aim!=null&&Math.abs(gap)<3){r.aim=null;r.v=0;ridgeDirty=true}
 let sign=arrow||(r.aim!=null?Math.sign(gap):0);
 if(sign)r.dir=sign;
 let dash=sign&&(r.aim!=null||r.held>.54)&&r.stamina>0;
 r.held=sign?(r.held||0)+dt:0;
 if(dash)r.stamina=clamp(r.stamina-dt*7);
 else if(!sign)r.stamina=clamp(r.stamina+dt*(erected('wagons')?34:21));
 let speed=(dash?155:89)*(day()===4?.9:1)*(hearth().weather==='gust'&&sign<0?.78:1)*(erected('wagons')?1.19:1);
 if(hearth().traveller&&r.aim===-185&&r.x-hearth().traveller.x<160)speed=73;
 let was=r.x;
 r.v+=clamp(sign*speed-r.v,-dt*535,dt*535);
 if(!sign&&Math.abs(r.v)<.1)r.v=0;
 r.x=clamp(r.x+r.v*dt,-trailLimit(),trailLimit());
 if(r.aim!=null&&(r.aim-r.x)*gap<=0){r.x=r.aim;r.aim=null;r.v=0;ridgeDirty=true}
 r.walk+=Math.abs(r.x-was);
 if(Math.floor(r.walk/21)!==r.last&&sign){r.last=Math.floor(r.walk/21);sfx('step')}
 r.cam+=((r.x+clamp(r.v*.29,-W*.15,W*.15))-r.cam)*(1-Math.exp(-dt*5.8));
 let viewLimit=Math.max(0,trailLimit()+160-W/2);
 r.cam=clamp(r.cam,-viewLimit,viewLimit);
 workFolk(r,dt);farStep(r,dt);
 for(let q of r.jobs.filter(j=>j.progress>=1)){buildRoad(q);r.jobs=r.jobs.filter(j=>j!==q);ridgeDirty=true}
 r.gains=r.gains.filter(g=>G.time-g.t<1.35);
 if(r.mode==='day'||r.mode==='road'){
 for(let j=r.drops.length-1;j>=0;j--){
 let b=r.drops[j];if(Math.abs(r.x-b.x)<17){r.drops.splice(j,1);roadGain(b.k,b.n,b.x)}
 }
 }
 if(r.mode==='day'&&r.pickTrail&&r.aim==null&&!arrow){
 let next=roadGoal();if(next.id==='grain')r.aim=next.x;else r.pickTrail=false
 }
 if(r.mode==='road'){
 if(r.x>=0&&!r.roadDone){r.roadDone=true;r.pending='cross';return roadDialog('cross')}
 if(r.x>=915){r.pending='place';return roadDialog('place')}
 }
 if(r.mode==='day'&&day()!==7){
 r.sec+=dt;
 if(!r.warning&&r.sec>sunset()-19){r.warning=true;flagRoad('До заката 19 секунд. Проверьте путь домой.',4)}
 if(r.sec>=sunset()*.58&&G.phase===0){
 G.phase=1;r.drops=r.drops.filter(b=>b.k!=='manna');flagRoad(R().manna>=target()?'Полдень. Проверьте запас воды.':'Солнце высоко. Оставшаяся манна растаяла.',3);ridgeDirty=true
 }
 if(r.sec>=sunset()*.8&&G.phase===1){G.phase=2;flagRoad('Смеркается. Проверьте оба края стана.',4);ridgeDirty=true}
 if(r.sec>=sunset())return launchGale()
 }
 if(r.mode==='storm'){
 let bag=r.bundle;
 if(bag&&!bag.caught){
 bag.x+=dt*bag.dir*153;
 if(Math.abs(r.x-bag.x)<26&&(Math.abs(r.v)>12||stepsHeld.left||stepsHeld.right||bag.reach>G.time)){
 bag.caught=true;r.aim=null;r.v=0;r.rescued=(r.rescued||0)+1;
 sfx('cloth');flagRoad('Успели! Отнесите узелок к огню.',2.7,true)
 }else if(Math.abs(bag.x)>968)r.bundle=null
 }
 for(let f of r.fronts){if(f.done)continue;let age=r.age-f.delay,side=f.i?1:-1;
 if(age<0)continue;
 f.x=side*960-side*80*age;
 if(f.x*side<=mile(f.i?'right':'left')*side)strike(f)
 }
 if(r.fronts.every(f=>f.done)){r.endAt??=r.age+2.2;if(r.age>=r.endAt){delete r.endAt;return roadDusk()}}
 }
 if(stepsHeld.pay&&G.time>=holdAfter){holdAfter=G.time+.44;if(heldPayment)heldPayment.paid++;invokeRoad(true)}
 if(G.time-ridgeSaved>2||G.time<ridgeSaved){ridgeSaved=G.time;save()}
 if(ridgeDirty||G.time-(r.drawAt||0)>.16)updateRoad()
}

