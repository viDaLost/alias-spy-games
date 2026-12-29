// The household and its neighbours share one shift clock. Wall time never consumes goods.
const phases=['','Дом','Хозяйство','Соседи','Совет семей','Община'];
const paths=['Вода','Защита','Мастерская','Стадо','Здоровье','Община'];
const plans={};
function design(id,name,branch,level,skill,price,duration,weight,parent,where,effect){
 plans[id]={id,name,branch,level,skill,price,duration,weight,parent,where,effect}
}
design('yoke','Коромысло',0,2,'fuel',{wood:1,rope:1},1,1,'','water','Носильщик приносит на 2 меры больше. Ещё одна, если стойка у воды.');
design('cool','Крытые кувшины',0,2,'pot',{wood:2,wool:2},1,2,'yoke','water','Дополнительно 6 мер вместимости. Доступна утренняя раздача. Вблизи сосудов экономит воду в зной.');
design('fence','Щит от ветра',1,2,'fuel',{wood:2,rope:1},1,2,'','home','На ветру износ меньше на 7. Защита в бурю +12, у шатра ещё +6. Ставьте поперёк ветра.');
design('poles','Сдвоенные опоры',1,2,'tools',{wood:3,tools:1},2,3,'fence','home','Защита в бурю +20. Ночью полог теряет на 3 меньше. У входа ещё +6 защиты.');
design('loom','Ткацкая рама',2,2,'weave',{wood:2,wool:1},1,2,'','work','Полотно обходится в 2 шерсти. Рядом с мастерской из тех же нитей выходит ещё один отрез.');
design('bench','Стол мастера',2,2,'rope',{wood:2,hide:1},2,2,'loom','work','Дополнительная верёвка за смену. Вблизи рамы ещё один инструмент при сборке рукояти.');
design('rack','Кормушки',3,2,'feed',{wood:2},1,2,'','goat','Стадо теряет на 4 здоровья меньше за ночь. У ограды выпас восстанавливает ещё 8.');
design('packs','Парные вьюки',3,3,'rope',{hide:1,rope:2},1,1,'rack','goat','Вьюк несёт ещё 4 веса, у загона ещё 2. Усталость на дороге уменьшается на 6.');
design('bed','Лежанка с травами',4,2,'med',{wool:2,med:1},1,1,'','home','За ночь каждый возвращает 5 здоровья. У дома усталость снижается ещё на 8.');
design('kitchen','Общая кухня',4,3,'cook',{wood:2,pots:1},2,3,'bed','fire','Выпечка даёт ещё 2 лепёшки. У очага после трапезы уходит на 3 напряжения больше.');
design('awning','Общий навес',5,4,'weave',{cloth:1,rope:1,wood:2},2,3,'','water','У воды уменьшает жажду людей, у загона прикрывает коз. Даёт соседям +14 защиты в бурю.');
design('watch','Сборный двор',5,4,'visit',{wood:2,rope:1},2,2,'','fire','Помогает собрать семьи перед бурей. Даёт +10 защиты всем. Рядом с огнём снижает напряжение на 3.');
const routes=[
 {name:'Каменная гряда',label:'Крепления и опоры',risk:'Осыпь',turns:2,skill:'fuel',x:22,y:28},
 {name:'Сухое русло',label:'Короткая тропа к воде',risk:'Открытое солнце',turns:1,skill:'water',x:48,y:74},
 {name:'Дальние шатры',label:'Пропавший обоз',risk:'Усталость в пути',turns:2,skill:'visit',x:78,y:33}
];
Object.assign(jobs,{
 build:['Строительство','work',{}, {},'Доставить материалы и закрепить детали.'],
 scout:['Разведка','manna',{}, {},'Обследовать подходы к стану.'],
 mentor:['Ученичество','work',{}, {},'Одна смена у мастера и ученика.'],
 guard:['Обойти стан','n0',{}, {},'Проверить чужие крепления. Защита соседей +8, напряжение ниже.'],
 duty:['Нести воду соседям','water',{water:2},{},'Пополнить общий запас и снять напряжение.']
});
function freshStrategy(hard){
 G.locals=[];G.hard=!!hard;G.rank=1;G.sites=[];G.known={};G.unlocked=[];G.chart={};G.plan={};G.rumours=[];G.social={stress:hard?28:15,accord:48,pool:0,defence:0,reason:[]};
 G.lesson={on:true,done:{}};G.units={};G.trip=null;G.findings=[];G.built=0;G.clock=0;G.warning=0;G.labor=0;G.history=[];G.weather[4]='Зной';G.weather[5]='Ветер';G.weather[9]='Ветер';G.weather[10]='Песчаная буря';
 G.weather[2]=G.seed%2?'Облачно':'Ясно';G.weather[3]='Ясно';G.weather[8]='Ясно';
 G.people[0].skills.rope=2;G.people[1].skills.pot=1;G.people[1].skills.cook=2;G.people[0].skills.tools=1;
 G.people.forEach((p,i)=>{p.skills[p.role==='Отец'?'fuel':i===1?'weave':i===2?'feed':i===3?'med':'water']=2;p.craft=['Плотник','Ткачиха','Помощница','Травник','Погонщик'][i]});
 if(hard){G.res.water-=3;G.res.food-=3;G.res.wood=3;G.res.pots=2}
 G.neighbors.forEach((n,i)=>{n.health=84;n.faithful=0;n.strain=10;n.want=n.want===n.gives?'wood':n.want;n.job=['Крепления','Посуда','Выпас'][i]})
}
const hasPlan=id=>G.sites?.find(b=>b.id===id&&b.hp>0&&!b.stowed);
const power=id=>hasPlan(id)?.quality||0;
const closeTo=(id,k)=>{let b=hasPlan(id);return !!b&&distance(plots()[b.slot],landmarks()[k||plans[id].where])<79};
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function landmarks(){return G.site?{home:[-46,16],goat:[-176,103],water:[80,49],work:[-63,105],fire:[11,65]}:{home:[-65,16],goat:[-153,96],water:[80,49],work:[139,101],fire:[11,65]}}
function plots(){
 return G.site?[[-132,36],[-69,56],[39,13],[117,42],[86,100],[-116,102],[8,109],[159,102],[-200,52]]:[[-140,32],[-99,57],[32,11],[120,45],[82,103],[-72,106],[2,112],[180,99],[-193,34]]
}
const lotNames=['Запад','Полог','Проход','Кувшины','Восток','Юг','Очаг','Край','Ограда'];
const isHeat=(d=day())=>['Жара','Зной'].includes(G.weather[d]);
const sheltered=()=>F().shade||closeTo('awning','goat');
const waterCap=()=>4+5*R().pots+6*power('cool');
function needs(d=day()){
 let extra=d===4?3:+isHeat(d),shade=Number(closeTo('cool')||closeTo('awning','water'));
 return [N()+Math.max(0,extra-shade)+(G.hard&&d!==7?1:0),Math.ceil(R().goats/2)+(!sheltered()&&isHeat(d)?(d===4?2:1):0)]
}
const hands=()=>G.people.map((p,i)=>i).filter(i=>eligible(i,'water'));
const friendly=()=>G.neighbors.filter(n=>n.trust>=1).length;
const trustSum=()=>sum(G.neighbors.map(n=>n.trust));
const counseled=()=>Object.keys(G.plan).length;
const unlocked=job=>G.rank>=({weave:2,tools:2,rope:2,pen:2,pot:2,mentor:2,teach:2,build:2,scout:2,visit:3,duty:4,guard:5}[job]||1);
const grant=(k)=>{G.lesson.done[k]=true};
function progress(){
 if(!G.rank||!day())return;
 let n=Object.keys(G.known).length,f=friendly(),rank=G.rank;
 if(rank===1&&G.tasks>0&&(F().poured||n>=2))rank=2;
 if(rank===2&&(G.built||n>=4||F().kept&&n>=2))rank=3;
 if(rank===3&&((f>=2&&(G.known.visit||G.gifts>=2||G.built>=2))||F().kept&&f>0||G.known.visit>=2&&trustSum()>=1))rank=4;
 if(rank===4&&counseled()&&(F().common||G.known.duty>=2||f>=2&&Object.keys(G.chart).length>=2))rank=5;
 if(rank>G.rank){G.rank=rank;G.unlocked.push(rank);F().newRank=rank;note('Теперь доступно • '+phases[rank]+'.')}
}
const gates=['','Поручение и раздача воды или два разных дела','Одна постройка или четыре разных дела','Два дружественных дома и совместная смена, две помощи или две постройки. Также подойдёт сдержанное слово Хагле при доверии одного дома.','Договорённость и общий проект, две доставки соседям или две вылазки при доверии двух домов','Укройте четыре дома к вечеру 10-го дня'];
function change(a,t,why){
 let s=G.social;s.accord=clamp(s.accord+a);s.stress=clamp(s.stress+t);
 if(a||t){s.reason.unshift(day()+' • '+why+' · согласие '+(a>0?'+':'')+a+' · напряжение '+(t>0?'+':'')+t);s.reason.length=Math.min(10,s.reason.length)}
}
function onRelation(i,n,t){
 if(!n)return;change(n*3,-n*2,t);
 if(Math.abs(n)>0&&day()<10&&!G.rumours.some(v=>v.i===i))G.rumours.push({i,d:day()+1,n:Math.sign(n)})
}
function morning(){
 if(typeof neighboursAtWork==='function')neighboursAtWork(true);G.labor=+!!F().recover;F().recover=false;G.weather[10]='Песчаная буря';G.sites.forEach(b=>b.today='');G.people.forEach(p=>{p.acting=null});
 for(let r of G.rumours.filter(v=>v.d<=day())){
 let dest=G.neighbors[(r.i+1)%3],n=G.neighbors[r.i];
 let t='У соседей говорят о том, как мы '+(r.n>0?'поддержали дом':'задели близких')+' • '+n.name+'.';
 dest.mem.unshift(t);note(dest.name+' • '+t);change(r.n*2,-r.n,'Новости из шатра • '+n.name);
 if(r.n>0&&n.trust>=2&&dest.trust===0)dest.trust=1
 }
 G.rumours=G.rumours.filter(v=>v.d>day());
 if(day()===9){G.units={};for(let b of G.sites)b.stowed=false}
 if(!isRest()){
 if(G.plan.water===1){add({water:2});G.social.pool+=2;change(1,2,'Воду несут сообща')}
 if(F().pourAuto&&power('cool'))pourNorm();
 if(G.plan.dinner===1&&R().food){add({food:-1});change(3,-4,'Угощение для соседей');G.neighbors.forEach(n=>n.strain=clamp(n.strain-4))}
 }
 if(day()===9){for(let b of G.sites){b.hp=clamp(b.hp-5)}if(F().savedPath)G.tent=clamp(G.tent+9)}
 if(day()===7)change(3,-12,'День покоя');
 progress()
}
function pourNorm(){let needsNow=need();for(let i=0;i<2;i++){let q=Math.min(R().water,Math.max(0,needsNow[i]-G.water[i]));add({water:-q});G.water[i]+=q}if(!forecast().thirst&&!forecast().animals)F().poured=true}
function waterYield(i,d=day()){
 let base=7+(G.people[i]?.skills.water>=2?2:0)-(G.hard?1:0)-(d===4?4:0)-(G.site===2?2:0);
 return Math.max(2,base+power('yoke')*2+Number(closeTo('yoke'))+Number(!!F().shortcut)*2+Number(G.plan.water===1))
}
function bonus(job,i,out){
 const extra=(id,k,n)=>{out[k]=(out[k]||0)+n};
 if(job==='water')out.water=Math.min(cap()-R().water,waterYield(i));
 if(job==='weave'&&closeTo('loom'))extra('loom','cloth',power('loom'));
 if(job==='rope')extra('bench','rope',power('bench'));
 if(job==='tools'&&closeTo('bench'))extra('bench','tools',1);
 if(job==='cook')extra('kitchen','food',2*power('kitchen'));
 return out
}
function readyProject(id){
 let b=plans[id];
 if(G.rank<b.level)return 'Нужен этап «'+phases[b.level]+'»';
 if(b.level===4&&!counseled())return 'Сначала обсудите условия на совете';
 if(b.parent&&!power(b.parent))return 'Сначала • '+plans[b.parent].name;
 if(['loom','bench'].includes(id)&&Object.keys(G.known).length<2)return 'Освойте два разных дела';
 if(G.sites.some(v=>v.id===id))return 'Уже построено';
 if(G.built>=7)return 'Семь комплектов креплений израсходованы до конца главы.';
 return ''
}
function budget(){return Math.max(0,(G.plan.hours===1?4:G.plan.hours===-1?2:3)-G.labor-(G.hard&&day()===4?1:0)-(G.trip?.crew.length||0)-(G.building?.crew.length||0))}
const heavy=j=>!['manna','rest','care','track'].includes(j);
function reserved(){return sum(G.queue.map(q=>heavy(q.job)?1+(q.data.helpers?.length||0):0))}
function vacant(i){return !G.queue.some(q=>q.i===i||q.data.helpers?.includes(i))&&!G.trip?.crew.includes(i)&&!G.building?.crew.includes(i)}
function restrict(job){
 if(!unlocked(job))return 'Откроется на следующем этапе';
 if(heavy(job)&&reserved()>=budget())return 'Нет свободного времени для тяжёлых работ';
 if(job==='build'&&G.building)return 'Завершите начатую стройку';
 if(job==='scout'&&G.trip)return 'Группа уже в пути';
 if(job==='scout'&&day()===10&&G.phase)return 'До бури слишком мало времени';
 if(job==='mentor'&&has('teach')||job==='teach'&&has('mentor'))return 'Занятие уже назначено';
 return ''
}
function shiftCost(job,i){
 let p=G.people[i];if(job==='rest')return -40;
 return 12+Number(isHeat())*(day()===4?11:6)+Number(G.plan.hours===1)*8-Number(G.plan.hours===-1)*6+(p.age>60?4:0)+(G.site===2&&['water','feed'].includes(job)?6:0)+(G.hard?3:0)
}
function delivery(slot){return Math.ceil(distance(plots()[slot],[-48,46])/30)}
function startProject(q){
 let d=q.data;
 G.building={...d,crew:[q.i,...(d.helpers||[])],remaining:d.duration,paid:q.c};
 for(let i of G.building.crew.slice(1)){G.people[i].used++;tired(i,shiftCost('build',i))}
}
function buildStep(started=false){
 let b=G.building;if(!b||isRest())return;
 if(!started)b.crew.forEach(i=>{tired(i,shiftCost('build',i));G.people[i].used++});
 if(--b.remaining>0){note(plans[b.id].name+' • материалы доставлены, нужна ещё смена.');return}
 let exist=G.sites.find(v=>v.id===b.id),plan=plans[b.id];
 if(b.action==='remove'){G.sites=G.sites.filter(v=>v!==exist);for(let [k,n] of Object.entries(plan.price))add({[k]:Math.floor(n/2)});R().water=Math.min(cap(),R().water);note('Разобрали • '+plan.name)}
 else {
 let site=exist||{id:b.id,quality:1,today:''};
 Object.assign(site,{slot:b.slot,rot:b.rot,hp:100});
 if(!exist){G.sites.push(site);G.built++;grant('build');if(plan.level>=4)F().common=true}
 if(b.action==='upgrade')site.quality=2;
 b.crew.forEach(i=>{tired(i,delivery(b.slot));remember(i,'Завершили • '+plan.name)});
 note('Готово • '+plan.name+' · '+lotNames[b.slot]+'. '+plan.effect)
 }
 G.building=null
}
function sendTrip(q){
 let d=q.data;G.trip={...d,crew:[q.i,...d.helpers],remaining:d.duration};
 G.trip.crew.slice(1).forEach(i=>{G.people[i].used++;tired(i,15)});
 note('Вышли на разведку • '+routes[d.route].name)
}
function travelStep(first=false){
 let t=G.trip;if(!t||isRest())return;
 if(!first)t.crew.forEach(i=>{G.people[i].used++;tired(i,11)});
 if(--t.remaining>0)return;
 t.crew.forEach(i=>{let p=G.people[i];p.skills.scout=(p.skills.scout||0)+1;tired(i,Math.max(0,21-t.water*5-(t.crew.length-1)*4-t.food*3));remember(i,'Вернулись • '+routes[t.route].name)});
 if(t.tool)add({tools:1});G.trip=null;G.findings.push(t);G.chart[t.route]=true;note('Вернулись из разведки • '+routes[t.route].name);grant('scout');
}
function afterOrder(q){
 let {job,i,data}=q;G.known[job]=(G.known[job]||0)+1;grant('work');
 if(job==='manna')grant('manna');
 if(job==='water'&&power('yoke'))hasPlan('yoke').today='Ёмкость ходки выше на '+(2*power('yoke')+Number(closeTo('yoke')));
 if(job==='weave'&&power('loom'))hasPlan('loom').today='Сбережена одна охапка шерсти';
 if(job==='build')startProject(q);
 if(job==='scout')sendTrip(q);
 if(job==='feed'&&closeTo('rack'))G.herd=clamp(G.herd+8);
 if(job==='mentor'){if(data.skill==='rope')F().thread=false;let k=data.helpers[0],p=G.people[k];p.used++;tired(k,10);p.skills[data.skill]=Math.max(2,p.skills[data.skill]||0);p.bond++;remember(k,'Наставник • '+G.people[i].name+'. '+jobs[data.skill][0]);note(p.name+' теперь умеет • '+jobs[data.skill][0]);F().graduate=true;grant('mentor');if(k===2&&data.skill==='rope')teach()}
 if(job==='duty'){G.social.pool+=4;change(4,-4,'Доставка в общий запас');let low=[...G.neighbors].sort((a,b)=>a.stock.water-b.stock.water)[0];low.trust=clamp(low.trust+1,-6,8)}
 if(job==='guard'){G.social.defence=Math.min(24,G.social.defence+8);change(2,-4,'Проверка креплений')}
}
function finishShift(){
 buildStep(has('build'));travelStep(has('scout'));G.clock++;if(typeof neighboursAtWork==='function')neighboursAtWork(false);
 if(G.plan.hours===1)change(0,4,'Удлинённая смена');
 if(G.plan.hours===-1)change(0,-2,'Перерыв в тени');
 if(G.rank===5&&G.plan.duty!=null){let n=G.neighbors[G.plan.duty];n.strain=clamp(n.strain+5);if(n.strain<82)G.social.defence=Math.min(24,G.social.defence+2)}
 progress()
}
function hazardPower(){
 let fence=hasPlan('fence'),base=G.site===2?16:G.site===3?10:0;
 return base+power('fence')*12+(closeTo('fence')?6:0)+(fence&&fence.rot===G.seed%2?6:0)+20*power('poles')+(closeTo('poles')?6:0)+power('watch')*10+(F().anchor?10:0)+(F().joint?4:0)
}
function defence(){return (F().lastHands?.[0]||0)*12+Math.round(G.tent*.55)+hazardPower()+Math.round(G.herd*.12)+(F().taught?6:0)+(G.social.pool>=3?4:0)}
function neighbourGuard(n){return (F().lastHands?.[1+G.neighbors.indexOf(n)]||0)*12+20+Math.floor(n.health*.24)+Math.max(-8,n.trust*3)+G.social.defence+14*power('awning')+10*power('watch')+(G.site===3?10:0)+Math.floor(G.social.accord/8)-Math.floor(G.social.stress/6)+Math.min(10,G.social.pool)}
function riskLevel(){return G.hard?78:65}
function solveGale(){
 if(F().stormResult)return;
 const base=riskLevel(),self=defence(),others=G.neighbors.map(n=>neighbourGuard(n));
 let lost=others.filter(z=>z<base-9).length,damage=Math.max(2,base+14-self);
 G.tent=clamp(G.tent-damage);G.herd=clamp(G.herd-Math.max(0,18-6*power('rack')-12*Number(sheltered())));
 G.neighbors.forEach((n,i)=>{n.health=clamp(n.health-Math.max(0,base-others[i]));n.mem.unshift(others[i]>=base-9?'Удержали полог в Дофке.':'Пришлось искать укрытие в Дофке.')});
 G.people.forEach((p,i)=>{if(self<base)hurt(i,Math.min(22,base-self))});
 change(4-4*lost,5*lost-3,'Буря у Дофки');F().stormResult={self,base,others,lost,damage};note(galeText());
}
function galeText(){let r=F().stormResult;return r?(r.self>=r.base?'Наши опоры устояли.':'Порыв сорвал край нашего полога.')+' Урон шатру '+r.damage+'%. Под своей крышей остались '+(3-r.lost)+' из трёх соседних семей.':''}
function duskStrategy(f){
 let s=G.social,d=day(),short=f.thirst+f.missing,wear=Number(weather()==='Ветер');
 if(!isRest()){
 G.sites.forEach(b=>{b.hp=clamp(b.hp-3-7*wear-(d===10?22:0)-(wear&&b.slot===7?15:0));if(!b.hp)note(plans[b.id].name+' требует ремонта.')});
 R().water=Math.min(cap(),R().water);if(power('bed'))G.people.forEach((p,i)=>{p.health=clamp(p.health+5*power('bed'));if(closeTo('bed'))tired(i,-8)});
 if(closeTo('kitchen')||closeTo('watch'))change(1,-3,'Близость общего очага');
 let stress=0;
 for(let [i,n] of G.neighbors.entries()){
 let use=(d===4?6:2)+(G.plan.water===1?0:1);n.stock.water=Math.min(13,n.stock.water+1+(G.plan.water===1?2:0));
 if(n.stock.water<use&&s.pool>0){let a=Math.min(s.pool,use-n.stock.water);s.pool-=a;n.stock.water+=a;n.mem.unshift('Из общей воды получили '+a+' мер.')}
 let miss=Math.max(0,use-n.stock.water);n.stock.water=Math.max(0,n.stock.water-use);
 n.strain=clamp(n.strain+(miss?8:-4)+(G.plan.hours===1?7:0));n.health=clamp(n.health+(miss?-6:3));stress+=miss
 }
 if(stress)change(-2,Math.min(8,stress),'У соседей пересохли кувшины');
 if(d===4){F().heatOK=!short&&!f.animals;note(F().heatOK?'Пережили зной. Воды хватило даже стаду.':'Зной истощил запасы. Кому-то не хватило воды.')}
 if(short)change(-4,7,'Ужин без полной порции');else change(1,-2,'Семья обеспечена')
 }
 let mean=sum(G.people.map(p=>p.health))/N();
 let danger=short>=Math.ceil(N()/2)||mean<31||s.stress>=90||G.tent<=6;
 G.warning=danger?G.warning+1:0;
 if(danger)note('Семья на пределе. Нужны вода, еда и устойчивый шатёр.');
 if(G.warning>=2&&G.hard){G.stage='failed';G.reason=s.stress>=90?'У семей больше нет сил работать вместе.':'Близкие не выдерживают лишений.'}
 else if(danger&&!G.hard){add({water:5,food:2});G.tent=Math.max(30,G.tent);G.people.forEach(p=>p.health=Math.max(p.health,38));F().recover=true;change(2,-12,'Восстановление у соседей');note('Соседи дали пять мер воды и хлеб. Завтра одна тяжёлая работа уйдёт на восстановление.')}
 G.history.push({d,tent:G.tent,water:R().water,loss:short,rank:G.rank})
}
