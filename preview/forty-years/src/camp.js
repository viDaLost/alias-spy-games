'use strict';
const clamp=(v,l=0,h=100)=>Math.max(l,Math.min(h,v)), sum=a=>a.reduce((x,y)=>x+y,0);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const labels={water:'Вода',food:'Лепёшки',manna:'Манна',cloth:'Ткань',hide:'Кожа',wool:'Шерсть',rope:'Верёвки',wood:'Дрова',tools:'Инструменты',pots:'Сосуды',med:'Травы',goats:'Козы'};
const traits=['Терпение · медленнее устаёт','Наблюдательность · больше хвороста','Решительность · быстрее учится'];
const jobs={
 water:['Принести воду','water',{}, {water:9},'Забрать долю семьи из общего запаса.'],
 fuel:['Собрать хворост','work',{}, {wood:3},'Сухие ветки нужны для очага и обжига.'],
 wool:['Вычёсывать шерсть','goat',{}, {wool:3},'Берём только вылинявшую шерсть.'],
 feed:['Пасти у камней','goat',{}, {},'Улучшить здоровье стада на 19. У сытых коз будет молоко.'],
 pen:['Навес над загоном','goat',{wood:2,rope:1},{},'Защитит коз от ветра и жары до перехода.'],
 rope:['Свить верёвки','work',{wool:2},{rope:2},'Для растяжек и вьюков.'],
 weave:['Соткать полотно','work',{wool:3},{cloth:1},'Шерстяная ткань для шатра.'],
 pot:['Обжечь кувшин','water',{wood:2},{pots:1},'Вместимость запаса вырастет на 5.'],
 seal:['Зашить бурдюк','water',{hide:1},{},'Больше не потеряем воду из-за течи.'],
 tools:['Насадить рукоять','work',{wood:1,rope:1},{tools:1},'Для починки стоек и общего ремонта.'],
 med:['Найти травы','work',{}, {med:1},'Для больных и уставших.'],
 care:['Приготовить настой','fire',{med:1},{},'Восстановить 25 здоровья самому слабому.'],
 teach:['Научить дочь плести','work',{wool:1},{rope:1},'Она запомнит узел и сможет работать сама.'],
 rest:['Отдохнуть в тени','home',{}, {},'Снять 38 усталости, вернуть 8 здоровья.'],
 cook:['Испечь лепёшки из муки','fire',{wood:1},{food:3},'Из дорожной муки. Только один замес за день.'],
 fix:['Починить шатёр','home',{}, {},'Закрыть прореху и проверить растяжки.'],
 track:['Вернуть козлёнка','goat',{}, {},'Довести его до ограды, дать воды.'],
 visit:['Поработать вместе','n0',{}, {},'Помочь семье, узнать её историю.'],
 manna:['Собрать манну','manna',{}, {},'Утром по гомору на человека.']
};
const nightChoices=['Отдать ткань соседям','Позвать их к нам','Чинить вместе','Разбудить соседей','Укрепить свой шатёр'];
const memories=['На их крыше теперь синий лоскут из нашего сундука. Свой шов мы подвязали наспех.','Все уместились под одной крышей. Этой ночью дети спали поперёк циновок.','Две семьи держали стойки до затишья. На деревянной рукояти появилась трещина.','В соседнем шатре нашёлся кусок парусины. Мы договорились об ответной услуге.','Мы закрыли свой шов. До рассвета из-за полога слышались голоса соседей.'];
const chapter={id:'wind',title:'Когда поднимается ветер',days:10,move:8,camps:['Пустыня Син','Дофка']};
function newCamp(seed){
 const r=rng(seed),pick=a=>a[Math.floor(r()*a.length)],q=()=>Math.floor(r()*3);
 let family=[
 ['Надав',37,'Отец','Сын мастера по дереву. Любит запах стружки. Забывает отдыхать.','fuel','#c55a34'],
 ['Тирца',34,'Мать','В Египте ткала вместе с сестрой. Бережёт каждый обрывок нити.','weave','#277891'],
 [pick(['Ада','Ноа','Лия']),11,'Дочь','Хранит в мешочке гладкие камешки. Хочет завязать узел одной рукой.','feed','#ad4660'],
 [pick(['Элиав','Авнер']),65,'Дед','Помнит дорогу от моря. Знает травы, в жару болят ноги.','med','#8965a2']];
 if(r()>.46)family.push(['Йоэль',16,'Сын','Умеет распутывать верёвки. Ходит быстрее всех, побаивается темноты.','water','#617945']);
 let people=family.map(([name,age,role,bio,skill,color],i)=>({name,age,role,bio,color,trait:q(),health:age>60?80:96,fatigue:6+q()*5,mood:66+q()*5,skills:{[skill]:2,[pick(['water','fuel','wool','manna','rope'])]:1+q()},mem:[],bond:2,used:0}));
 let neighbors=[['Яир','С Махлой растят маленького Нира. Яир с трудом просит о помощи.','wool'],['Хагла','Гончар. Учит двух сыновей различать глину на ощупь.','pots'],['Ори','Пастух и вдовец. С дочерью по вечерам считают звёзды.','hide']].map(([name,bio,gives],i)=>({name,bio,gives,want:pick(['wood','rope','wool','food']),trust:0,stock:{[gives]:3+q(),water:7+q(),food:3,cloth:i?1:0},mem:[],last:0,asked:0}));
 let weather=Array.from({length:11},()=>pick(['Ясно','Жара','Ветер','Облачно']));weather[1]='Ясно';weather[6]='Ветер';weather[7]='Ясно';
 return {seed,people,neighbors,weather,layout:q(),day:0,phase:3,stage:'storm',choice:-1,cam:{x:0,y:0,z:1},
 res:{water:10+q(),food:5+q(),manna:0,cloth:1,hide:1+q(),wool:3+q(),rope:2+q(),wood:3+q(),tools:1,pots:3,med:1+q(),goats:3},
 tent:49,herd:78,site:0,flags:{},log:[],queue:[],auto:{},time:0,gifts:0,loss:0,water:[0,0],seen:[],pending:[],due:[],events:[],tasks:0,night:0,animation:0,locked:false};
}
let G=newCamp(1);
const N=()=>G.people.length,F=()=>G.flags,R=()=>G.res,day=()=>G.day,weather=()=>G.weather[day()],isRest=()=>day()===7,cap=()=>waterCap(),need=()=>needs(),target=()=>N()*(day()===6?2:1);
function note(t){G.log.unshift({d:day(),t})}
function remember(i,t){let p=G.people[i];p.mem.unshift(t);p.mem.length=Math.min(8,p.mem.length)}
function relation(i,n,t){let a=G.neighbors[i];a.trust=clamp(a.trust+n,-6,8);a.mem.unshift(t);onRelation(i,n,t);note(a.name+' • '+t)}
function enough(c){return Object.entries(c).every(([k,n])=>R()[k]>=n)}
function add(c,m=1){for(let [k,n] of Object.entries(c))R()[k]=Math.max(0,R()[k]+n*m);R().water=Math.min(cap(),R().water)}
const desc=c=>Object.entries(c).filter(([k,n])=>n).map(([k,n])=>labels[k]+' × '+n).join(' · ');
function has(job){return G.queue.some(j=>j.job===job)}
function eligible(i,job){let p=G.people[i];if(!p||!vacant(i))return false;if(i===2&&has('teach')||G.queue.some(j=>j.i===i)||p.used>=2)return false;
 if(job==='rest')return true;
 if((p.health<40||p.fatigue>81||p.age>60||p.age<14&&!F().taught)&&p.used>=1)return false;
 if(p.age<14&&(['fix','tools','teach','pot','pen','track','seal','visit','care','build','scout','mentor','guard','duty'].includes(job)||job==='rope'&&!F().taught))return false;
 return true}
function worker(job){return G.people.map((p,i)=>i).filter(i=>eligible(i,job)).sort((i,j)=>(G.people[j].skills[job]||0)-(G.people[i].skills[job]||0)||G.people[i].fatigue-G.people[j].fatigue)[0]}
function result(job,i){let out={...jobs[job][3]},sk=G.people[i]?.skills[job]||0;
 if(job==='water')out.water=Math.min(cap()-R().water,9+(sk>=2?3:0)-(G.site===2?2:0));
 if(job==='fuel'&&G.people[i]?.trait===1)out.wood++;if(['fuel','wool','rope'].includes(job)&&sk>=2)out[Object.keys(out)[0]]++;
 return bonus(job,i,out)}
function cost(job,data={}){return data.cost||(job==='weave'&&power('loom')?{wool:2}:jobs[job][2])}
function can(job,data={}){
 if(G.stage!=='camp'||isRest()||G.phase>1)return 'Сегодня время отдыха';
 if(restrict(job))return restrict(job);
 if(!enough(cost(job,data)))return 'Нужно • '+desc(cost(job,data));
 if(has(job)&&!['rest','fuel','wool','care','rope'].includes(job))return 'Уже назначено';
 if(job==='manna'&&(G.phase||F().collected))return 'Манна растаяла';
 if(job==='cook'&&F().cooked)return 'Мука на сегодня кончилась';
 if(job==='teach'&&(F().taught||G.pending.includes('lesson')||G.pending.includes('knot')||!eligible(2,'feed')))return 'Дочь уже училась или занята';
 if(job==='pen'&&F().shade)return 'Навес готов';
 if(job==='seal'&&!F().leak)return 'Бурдюк цел';
 if(job==='track'&&!F().lost)return 'Все на месте';
 if(job==='water'&&R().water===cap())return 'Сосуды полны';
 if(worker(job)==null)return 'Нет свободных рук';
 return ''}
function order(job,i,data={}){
 if(can(job,data)||!eligible(i,job)||i===2&&has('teach'))return false;
 if(data.helpers?.some(k=>k===i||!eligible(k,job==='mentor'?'feed':job))||heavy(job)&&reserved()+1+(data.helpers?.length||0)>budget())return false;
 let c={...cost(job,data)};grant('assign');add(c,-1);G.queue.push({job,i,data,c});return true}
function cancel(i){let j=G.queue.splice(i,1)[0];if(j){add(j.c);grant('cancel')}}
function teach(){if(F().taught)return;F().taught=true;G.people[2].skills.rope=3;G.people[2].bond++;remember(2,'Научилась держать натяжение и вязать петлю.');note(G.people[2].name+' теперь сама вяжет завязки.')}
function finishJobs(){
 for(let {job,i,data} of G.queue){let p=G.people[i],out=result(job,i);add(out);p.used++;G.tasks++;
 p.fatigue=clamp(p.fatigue+shiftCost(job,i));
 if(p.trait===0)p.fatigue=clamp(p.fatigue-3);
 p.skills[job]=(p.skills[job]||0)+(p.trait===2?2:1);
 if(i===2&&job==='manna'&&p.bond>=5)p.mood=clamp(p.mood+4);
 switch(job){
 case 'rest':p.health=clamp(p.health+8);p.mood=clamp(p.mood+9);break;
 case 'pen':F().shade=true;break;
 case 'feed':G.herd=clamp(G.herd+19);F().fed=true;break;
 case 'care':{let h=[...G.people].sort((a,b)=>a.health-b.health)[0];h.health=clamp(h.health+25);break}
 case 'teach':teach();G.people[2].used++;break;
 case 'seal':F().leak=false;break;
 case 'cook':F().cooked=true;break;
 case 'fix':G.tent=clamp(G.tent+data.power+(R().tools?6:0));F().patch=true;F().fixed=(F().fixed||0)+1;break;
 case 'track':F().lost=false;F().found=true;G.herd=clamp(G.herd+8);remember(2,'За плоской скалой отозвался козлёнок.');break;
 case 'visit':relation(data.n,1,'Вместе справились с работой.');if(data.n===1&&F().promise)repay();break;
 case 'manna':add({manna:data.amount});F().collected=true;note('В корзине '+data.amount+' гом. манны. Норма на '+(day()===6?'два дня':'день')+' — '+target()+'.');break;
 }
 afterOrder({job,i,data,c:cost(job,data)});if(p.skills[job]===2)remember(i,'Освоено дело «'+jobs[job][0]+'».');
 }
 finishShift();G.queue=[];G.phase++;G.stage='camp';G.animation=0;
 if(G.phase===2)G.stage=day()===10?'gale':'evening';
}
function repay(){F().promise=false;F().kept=true;relation(1,2,'Обещание исполнено. Хагла снова доверяет нам.')}
function defer(id,d){if(!G.due.some(e=>e.id===id))G.due.push({id,d})}
function storm(c,deal){
 if(G.choice!==-1)return;grant('decision');G.choice=c;G.stage='rescue';G.animation=0;
 let memory=c===3&&deal===2?'За две охапки шерсти Ори нашёл кусок парусины.':memories[c];note(nightChoices[c]+'. '+memory);remember(2,memory);F().firstMemory=memory;
 if(c===0){add({cloth:-1});F().blue=true;G.tent=42;relation(0,2,'Синяя ткань удержала ветер.')}
 if(c===1){G.people.forEach(p=>p.fatigue+=19);F().guests=true;relation(0,2,'Вспоминает ночь под общей крышей.')}
 if(c===2){F().joint=true;add({rope:-1,tools:-1});G.tent=84;G.people.slice(0,2).forEach(p=>p.fatigue+=27);F().patch=true;relation(0,1,'Держали стойки плечом к плечу.')}
 if(c===3){let n=deal||1;F().helper=n;G.neighbors[n].stock.cloth--;if(n===1){F().promise=true;note('Хагле обещали помочь с обжигом до вечера третьего дня.')}else {add({wool:-2});G.neighbors[2].stock.wool=2;note('Отдали Ори две охапки шерсти за ткань.')}relation(0,1,'Вместе нашли полотно.')}
 if(c===4){add({cloth:-1});G.tent=98;F().patch=true;relation(0,-1,'Разговор не состоялся. Яир связал полотно собственным поясом.')}
 defer('wind'+c,3);defer('clasp',5);defer('lesson',2);defer('road',6);
}
function startDay(d){
 G.day=d;G.phase=0;G.stage='camp';G.animation=0;G.water=[0,0];G.people.forEach(p=>p.used=0);
 Object.assign(F(),{collected:false,fed:false,cooked:false,prepared:false,visited:false,asked:false,met:false,chores:0});
 if(d===2){F().leak=true;note('Под бурдюком тёмное пятно. До починки ночью теряем 2 воды.')}
 if(d===3&&G.tale?.returned){add({water:G.tale.returned});note('Хагла вернула воду.');G.tale.returned=0}
 if(d===3){F().lost=true;note('Не хватает козлёнка. Следы начинаются у ограды.')}
 if(d===4&&G.neighbors[0].trust>=2)defer('nirsvisit',4)
 if(d===5&&G.neighbors[1].trust<0&&!F().promise)defer('kiln',5);
 if(d===9&&G.neighbors[2].trust>0)defer('trailgift',9);
 if(d===7)note('Суббота. В корзине со вчера осталось '+R().manna+' гом. На земле сегодня манны нет.');
 if(d===9){F().shade=false;G.cam={x:0,y:0,z:1};note('Первая заря в Дофке. '+(G.site===1?'Ветер бьёт прямо в полог.':G.site===2?'Путь к воде теперь длиннее.':'Мы рядом с обозом.'))}
 G.neighbors.forEach(a=>{a.stock.water=Math.min(12,a.stock.water+1);a.stock[a.gives]=Math.min(6,a.stock[a.gives]+Number(d%2===0))});
 G.pending=G.due.filter(v=>v.d===d).map(v=>v.id);G.due=G.due.filter(v=>v.d!==d);
 let r=rng(G.seed+d*11351);
 let pool=Object.keys(stories).filter(k=>stories[k].random&&!G.seen.includes(k)&&(!stories[k].when||stories[k].when()));
 if(!isRest()&&pool.length){let k=pool[Math.floor(r()*pool.length)];G.pending.push(k);G.seen.push(k)}
 if(d===1)G.pending.unshift('first');
 if(d===2)G.pending.unshift('leak');
 if(d===3)G.pending.push('kid');
 if(d===7)G.pending.unshift('quiet');
 if(d===8)G.pending.unshift('packday');
 if(d===10)G.pending.push('last');
 morning();startChains(d);
 if(!isRest())for(let [job,i] of Object.entries(G.auto)){if(job==='manna'&&d===6)continue;
 if(!order(job,i,job==='manna'?{amount:N()}:{}))note('Без поручения • '+jobs[job][0]+'. Проверьте занятость и материалы.')}
 if(typeof save==='function'&&!G.tale)save('dawn');
}
function forecast(){
 let a=need(),missing=Math.max(0,N()-R().manna-R().food),thirst=Math.max(0,a[0]-G.water[0]),animals=Math.max(0,a[1]-G.water[1]);
 return {missing,thirst,animals}}
function evening(){
 let {missing,thirst,animals}=forecast(),ate=Math.min(N(),R().manna);add({manna:-ate,food:-(N()-ate)});
 if(day()===6&&F().prepared){R().manna=Math.min(N(),R().manna);note('Отложили к субботе '+R().manna+' гом. приготовленной манны.')}
 else if(R().manna){if(day()!==7&&day()!==6)note('К утру в остатке манны завелись черви. Пришлось выбросить '+R().manna+' гом.');else note('Остаток разделили за вечерней трапезой.');R().manna=0}
 if(F().leak)add({water:-2});
 let wear=(isRest()?0:4)+(weather()==='Ветер'?13:0)+(G.site===1?6:0);G.tent=clamp(G.tent-Math.max(0,wear-3*power('poles')-(weather()==='Ветер'?7*power('fence'):0)));
 G.herd=clamp(G.herd-(isRest()?0:Math.max(0,6-4*power('rack')))-animals*9-(F().lost?8:0)-(weather()==='Ветер'&&!sheltered()?8:0));
 if(G.herd>=68&&F().fed){add({food:1});note('Козье молоко сберегло одну лепёшку.')}
 if(G.herd<17&&R().goats>(F().lost?2:1)){R().goats--;G.herd=42;note('Ослабевшую козу передали пастухам. Стадо стало меньше.')}
 G.loss+=missing+thirst;
 G.people.forEach((p,i)=>{p.fatigue=clamp(p.fatigue-(G.tent<35?13:30)-(isRest()?20:0)+thirst*5+missing*4);
 p.health=clamp(p.health+4-thirst*5-missing*4-(G.tent<25?7:0)-(p.fatigue>75?5:0),12,100);
 p.mood=clamp(p.mood+(G.tent>=40?4:-6)-missing*4-thirst*5+(p.used===0?2:0));});
 if(missing+thirst+animals)note('Не хватило • еда '+missing+', питьё '+thirst+', стаду '+animals+'.');
 if(day()===3&&F().promise){F().late=true;relation(1,-2,'Обжиг окончен без нас. Обещание осталось в силе.')}
 if(day()===4&&F().lost){F().lost=false;R().goats=Math.max(1,R().goats-1);note('За два дня козлёнка не нашли.')}
 if(day()===1)F().guests=false;
 
 
 
 G.phase=3;G.stage='night';G.night=0;G.water=[0,0];G.cam={x:0,y:0,z:1};duskStrategy({missing,thirst,animals});
}
function ending(){
 if(G.ride?.hearth)return familyLegacy[inheritedStory()][0];
 return F().taught?'Узел на ладони':G.gifts>=2||G.choice===1||F().kept?'Место для гостя':F().found?'Знакомый след':'Дом на ветру'}
function skipNight(){if(day()===chapter.days){G.stage='end';G.phase=2;G.cam={x:ending()==='Знакомый след'?-92:-21,y:36,z:1.5};note('Спустя годы • '+ending());return}
 if(day()===chapter.move){G.stage='pack';G.phase=0;G.pack={step:0,bags:{},path:'',support:false};return}
 startDay(day()+1)}

