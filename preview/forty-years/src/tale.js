// A guided, playable short story. Shares the simulation and the original strategy's save format.
const S=()=>G.tale;
function measures(n,genitive=false){
 const k=n%100>=11&&n%100<=14?0:n%10;
 return n+' '+(k===1?(genitive?'меры':'мера'):k>=2&&k<=4?(genitive?'мер':'меры'):'мер')
}
const inTale=()=>!!G.tale&&!['end','failed','site','route'].includes(G.stage);
const dayTitles=['Ночная буря','Хлеб с неба','Последние капли','Тропа за оградой','Зной','Первый узел','Хлеб на два дня','День покоя','Что взять с собой','Под новой крышей','Четыре шатра'];
const nextMorning=['','На рассвете Тирца заметит лужицу в сухом песке.','Наутро пастух недосчитается одного козлёнка.','Завтра в зной за водой придётся ходить дважды.','Завтра дочь попросит научить её ремеслу.','Завтра надо собрать манну на два дня.','Утром на песке не будет манны.','Завтра собираем стан в дорогу.','Впереди переход в Дофку.','Завтра буря испытает все четыре дома.','Спустя годы дочь вспомнит, чему научилась у вас.'];
const advices=['','Накормить семью и выбрать первое улучшение.','Уберечь воду и сделать запас.','Вернуть козлёнка, пока следы не занесло.','Решить, как разделить воду в зной.','Научить дочь плести или попросить её помочь у коз.','Заготовить еду к субботе.','Провести день с близкими.','Собрать груз и помочь отстающим.','Выбрать, чьи шатры укрепить раньше.','Помочь четырём семьям пережить бурю.'];
function startTale(seed){
 G=newCamp(seed||Math.floor(Math.random()*4294967294)+1);freshStrategy(false);
 G.lesson.on=false;G.tale={step:'rope',grabbed:[],path:[],days:[],wins:[],before:{},pace:1};
 speed=1;resume(G)
}
function storyGo(step,extra={}){
 Object.assign(S(),{step},extra);if(step==='sitePlan')G.cam={x:0,y:0,z:1};show();save()
}
function familyStock(){return {water:R().water,food:R().food,manna:R().manna,tent:G.tent,herd:G.herd,defence:defence(),wood:R().wood,trust:trustSum(),gifts:G.gifts,rope:R().rope}}
function recordWin(t){if(!S().wins.includes(t))S().wins.push(t);note(t)}
function storyDay(d,already=false){
 if(!already)startDay(d);
 const s=S();
 Object.assign(s,{step:['','grain','sew','tracks','heat','braid','grain','rest','helpPack','protect','stormPlan'][d],grabbed:[],path:[],wins:[],before:familyStock(),piece:'',outcome:'',scout:false,action:'',team:[],missteps:0,target:0,aid:[0,0,0,0],result:null});
 // The short route uses a curated set of encounters instead of a mandatory backlog.
 G.pending=[];G.due=[];G.cam={x:0,y:0,z:1};save('dawn');show();save();
}
function storyComplete(){
 let s=S();
 if(G.stage==='after'){s.step='saved';return}
 if(G.stage==='site')return;
 if(G.stage==='gale'){s.step='weather';return}
 if(G.stage==='evening'){
  if(day()===6&&!F().prepared){s.step='bake';return}
  storyDinner();return
 }
 if(G.stage==='camp'&&G.phase===1){
  s.step=({1:'pour',2:'wells',3:'echo',4:'divide',5:'belt',6:'share',8:'supply',9:'brace',10:'lastChoice'})[day()];
  if(day()!==1&&day()!==4)pourNorm();
  if(day()===6&&G.rank>=4)s.step='vote';
  if(day()===3)G.pending=['wind'+G.choice];
 }
}
function storyDinner(){
 const s=S();pourNorm();
 let f=forecast(),r={water:sum(G.water),needed:sum(need()),food:Math.min(N(),R().manna+R().food),thirst:f.thirst,milk:f.animals,miss:f.missing};
 if(day()===10&&!F().stormResult)solveGale();
 evening();s.step='dinner';r.tent=G.tent;r.day=day();r.wins=s.wins.slice();s.result=r;s.days.push(r)
}
function storyNight(idx){
 const d=day(),reply=answers[d][idx];(S().replies??={})[d]=reply;remember(2,reply);note('У огня • «'+reply+'»');G.people[2].bond++;G.night=reply;
 if(d===10){skipNight();return show()}
 if(d===8){skipNight();storyGo('bags',{drop:[]});return}
 storyDay(d+1)
}
function storyJob(j,data={},preferred=[]){
 if(can(j,data))return false;
 let i=preferred.find(n=>eligible(n,j)&&!data.helpers?.includes(n));
 if(i==null)i=worker(j);
 if(i==null)return false;
 return order(j,i,data)
}
function routine(){
 if(isRest())return;
 // Preserve two separate priorities. The young apprentice and her teacher need a common free shift.
 if(!has('manna'))storyJob('manna',{amount:target()},[3,4,2,1,0]);
 if(R().water<cap()&&!has('water'))storyJob('water',{},[4,1,0,3]);
 if(day()===1&&G.tent<64&&!has('fix'))storyMend();
 if(day()!==1&&G.herd<74&&!has('feed'))storyJob('feed',{},[2,4,3]);
 if(day()===2&&R().wood<4)storyJob('fuel',{},[0,4])
}
function storyMend(){
 let [cost,power]=R().cloth?[{cloth:1},68]:R().hide&&R().rope>1?[{hide:1,rope:1},52]:R().wool>=2?[{wool:2},32]:[{wood:1},21];
 return storyJob('fix',{cost,power},[0,1])
}
function runStoryShift(label,auto=true){
 if(!G.phase&&auto)routine();
 if(G.phase&&auto&&day()!==4){
  let required=forecast().animals+forecast().thirst;
  if(!has('water')&&R().water<required+(day()===6||day()===3?sum(needs(day()+1)):0))storyJob('water',{},[4,1,0]);
  if(!has('feed')&&G.herd<66)storyJob('feed',{},[2,4,3]);
 }
 let s=S();s.action=label;s.team=G.queue.map(q=>crewNames([q.i,...(q.data.helpers||[])])+' · '+jobs[q.job][0]);
 s.step='busy';G.cam={x:0,y:0,z:1};work();save()
}
function doWork(j,opts,label,preferred=[]){
 if(!storyJob(j,opts,preferred)){toast(can(j,opts)||'Сейчас все заняты. Проверьте поручения.');return}
 runStoryShift(label)
}
function makeProject(id,slot){
 let b=plans[id],reason=readyProject(id)||can('build',{cost:b.price});
 if(reason){toast(reason);return}
 let rot=id==='fence'?G.seed%2:0;
 if(storyJob('build',{id,slot,rot,action:'create',helpers:[],cost:b.price,duration:1},[0,1,4])){
 const near=distance(plots()[slot],landmarks()[b.where])<79;
 if(!near&&id==='yoke'){add({rope:1});note('Коромысло повесили у сундука на старую петлю. Сберегли верёвку.')}
 if(!near&&id==='fence'){G.social.defence+=4;note('Щит на краю стана прикрыл и соседей.')}
 recordWin(b.name+' · '+(id==='yoke'?(near?'+3 к каждой ходке за водой':'+2 за ходку, сберегли верёвку'):(near?'+24 защиты дома':'+18 защиты дома, +4 соседям')));
 runStoryShift('Ставим постройку')
 }
}
function visitStory(id,next){
 let encounter=stories[id]();
 return storyCard(encounter.title,encounter.body,encounter.choices.map((a,i)=>choice(a.title,[desc(a.cost),a.hint].filter(Boolean).join(' · '),()=>{
 G.pending=[id];decide(i);recordWin(a.title);next(i)
 },!enough(a.cost))).join(''),true)
}
const storyMain=(t,fn,k='')=>B(t,fn,'gold lead '+k);
const choice=(t,desc,fn,off=false)=>B(sub(t,desc),fn,'option',off);
function storyCard(title,body,controls='',room=false,tag=''){
 return '<article class="storycard '+(room?'tall':'')+'">'+(tag?'<div class="overline">'+tag+'</div>':'')+'<h2>'+title+'</h2>'+(body?'<p>'+body+'</p>':'')+'<div class="choices">'+controls+'</div></article>'
}
const speak=(text,name=daughter())=>'<span class="speech"><b>'+name+'</b> «'+text+'»</span>';
function storyScreen(){
 const s=S(),d=day(),a=s.step,working=['work','gale','rescue','walk'].includes(G.stage);
 let field=['rope','grain','sew','tracks','braid','pour','divide','sitePlan'].includes(a);
 if(working)field=false;
 let top='<div class="storytop"><div class="chapterbadge"><b>'+(d?'День '+d+' из 10':'Первая ночь')+'</b><strong>'+dayTitles[d]+'</strong>'+(d?'<span class="dayline" style="--pct:'+d*10+'%"></span>':'')+'</div>'+
 (d&&d!==7&&!field&&!working&&G.stage==='camp'?B(ic('water')+R().water+' '+ic('home')+G.tent+'%',()=>show('goals'),'statbtn',false,'aria-label="Запасы и цели"'):'')+
 '<div class="rightTools">'+(d&&G.stage==='camp'&&!field?B('Мой план',()=>show('talePlan'),'planbtn'):'')+
 (working?I('pause','Пауза',()=>{paused=true;show()}):B('?',()=>show('taleHelp'),'icon',false,'aria-label="Что делать?"'))+I('menu','Меню',()=>show('menu'))+'</div></div>';
 let content='';
 if(working){
 let msgs={gale:'Песок накрыл Дофку',walk:'Переход в Дофку',work:s.action,rescue:nightChoices[G.choice]};
 content='<div class="watching"><div><b>'+msgs[G.stage]+'</b><small>'+(G.stage==='work'?s.team.join('　 '):G.stage==='rescue'?'Ветер стихает…':G.stage==='walk'?'Семьи идут вместе':'Проверяем крепления четырёх шатров')+'</small><div class="prompt">'+meter(G.animation*100)+'</div></div>'+B('Пропустить',complete,'ghost')+'</div>';
 }else content=field?storyField(a):storyStep(a);
 hud.innerHTML='<div class="storyhud '+(field?'fieldplay':'')+'">'+top+content+'</div>';
 if(field)mountField(a);
}
function storyStep(a){
 let d=day(),s=S(),name=daughter(),f=forecast(),pr=R(),lead=storyMain;
 switch(a){
 case 'dilemma':return storyCard('Один отрез на два шатра',speak('Наш шов тоже разошёлся. Кому отдадим ткань?'),
 choice('Отдать соседям','Нир будет в тепле. Наш шов придётся перевязать.',()=>stormAnswer(0))+
 choice('Забрать соседей к себе','Ткань останется, но ночью никто не выспится.',()=>stormAnswer(1))+
 choice('Зашить свой шатёр','Сохраним силы. Яиру придётся справляться самому.',()=>stormAnswer(4))+
 B('Ещё два способа',()=>storyGo('other'),'quiet'),true);
 case 'other':return storyCard('Кто может помочь?','Можно разделить работу или позвать соседей.',choice('Вместе укрепить оба шатра','Нужны инструмент и верёвка. Родители устанут.',()=>stormAnswer(2))+choice('Разбудить соседей','Попросить ткань взамен на услугу или шерсть.',()=>storyGo('allies'))+B('Назад',()=>storyGo('dilemma'),'quiet'));
 case 'allies':return storyCard('У кого попросить ткань?','У соседей есть лишний отрез.',choice('Пойти к Хагле','Обещаем помочь с обжигом к третьему дню.',()=>stormAnswer(3,1))+choice('Пойти к Ори','Оставим пастуху две охапки шерсти.',()=>stormAnswer(3,2))+B('Назад',()=>storyGo('other'),'quiet'));
 case 'saved':return storyCard('До рассвета продержимся',F().firstMemory+' За десять дней нужно подготовить к новой буре свой дом и три соседних шатра.',lead('Встретить утро',()=>storyDay(1)),false,'Ветер стихает');
 case 'picker':{
 let double=d===6;
 return storyCard(double?'Собрано на два дня':'Кому доверим корзину?',double?'Сегодня '+target()+' мер. Половину нужно приготовить к субботе.':'В корзине '+measures(N())+' на всю семью. Пока один несёт манну, остальные принесут воду'+(G.tent<64?' и залатают шатёр.':'.'),
 [2,3].filter(i=>eligible(i,'manna')).map(i=>B(portrait(G.people[i])+sub(G.people[i].name,i===2?'Дочь научится отмерять манну':'Дед покажет меру детям'),()=>{storyJob('manna',{amount:target()},[i]);G.people[i].skills.manna=Math.max(2,G.people[i].skills.manna||0);recordWin('Манна для семьи · '+measures(target()));runStoryShift('Несём манну в шатёр')},'option face')).join('')+(!eligible(2,'manna')&&!eligible(3,'manna')?lead('Начать работу',()=>runStoryShift('За работу')):'')
 ,false,'Солнце поднимается')}
 case 'workshop':return firstBuild();
 case 'sewn':return storyCard('Проверим, держится ли шов',pr.hide?'Кожа нужна и для вьюков. Если оставить течь, каждую ночь будем терять до двух мер воды.':'Кожи на ремонт нет. Попробуем перелить воду соседям.',
 choice('Пусть Тирца зашьёт бурдюк','Один кусок кожи. Больше не будет потерь.',()=>{if(storyJob('seal',{},[1,0])){recordWin('Тирца устранила течь');runStoryShift('Зашиваем бурдюк')}},!pr.hide||!!can('seal'))+
 choice('Попросить Хаглу сберечь воду','Она вернёт до двух мер перед завтрашним поиском.',()=>{let q=Math.min(2,R().water);add({water:-q});s.returned=q;relation(1,1,'Доверили ей наш запас.');runStoryShift('Несём воду соседям')}));
 case 'wells':return storyCard('Как подготовиться к зною?','Через два дня понадобится '+sum(needs(4))+' мер воды. Сейчас в запасе '+pr.water+'.',
 choice('Разведать сухое русло','Потратим меру воды. Можно найти короткий путь.',()=>{doWork('scout',{route:1,tool:false,helpers:[],food:0,water:1,cost:{water:1},duration:1},'Ищем тропу к воде')},!!can('scout',{cost:{water:1}}))+
 choice('Обжечь ещё один кувшин','Две охапки дров. Сможем хранить ещё пять мер.',()=>doWork('pot',{},'Обжигаем глину'),!!can('pot'))+
 choice('Набрать воды сейчас','Оставить материалы на потом.',()=>waterOrRest()));
 case 'kidFound':return storyCard('Вот он, за камнем!',speak('Слышишь? Он отзывается! Я запомню этот след.'),lead('Отвести козлёнка домой',()=>{if(storyJob('track',{},[0,1]))recordWin('Козлёнок снова в загоне');runStoryShift('Ведём козлёнка домой')}));
 case 'echo':return visitStory('wind'+G.choice,()=>storyGo('heatPrep'));
 case 'heatPrep':return storyCard('Завтра зной','Нужно '+sum(needs(4))+' мер. Сейчас в кувшинах '+pr.water+'. Завтра носильщик принесёт на четыре меры меньше.',
 (F().promise?choice('Сдержать слово и помочь Хагле','Обжиг займёт всю смену. Подготовку к зною придётся отложить.',()=>{if(storyJob('visit',{n:1},[0,1])){recordWin('Успели к печи Хаглы');runStoryShift('У печи Хаглы')}},!!can('visit',{n:1})):'')+
 choice('Поставить навес для коз','Две охапки дров и верёвка. Стадо будет меньше пить.',()=>doWork('pen',{},'Закрепляем навес'),!!can('pen'))+
 choice('Донести воду к утру','Пополнить запас, пока ещё прохладно.',waterOrRest)+
 (F().leak&&!can('seal')?choice('Починить бурдюк','Сбережём две меры за ночь.',()=>doWork('seal',{},'Чиним бурдюк')):''));
 case 'heat':return storyCard('Кому достанется вода?',speak('Козы не встают. А у Ори и вовсе на всё стадо один кувшин.','Тирца')+' Нам нужно '+sum(need())+' мер. Сейчас есть '+pr.water+'. До полудня успеем сделать одну ходку.',
 choice('Поделиться с Ори','Отдать три меры. За новой водой пойдёт семья.',()=>{add({water:-3});F().gaveOri=true;G.neighbors[2].stock.water+=3;help(2,'Напоили коз Ори в зной.');recordWin('Ори получил три меры');runStoryShift('Несём воду в жару')},pr.water<3)+
 choice('Сначала напоить своих','Сохраним запас. Проверим, хватит ли воды к вечеру.',()=>runStoryShift('Семья идёт к воде')));
 case 'hotPlan':return storyCard(f.thirst+f.animals?'Нужна ещё вода':'Все напились',f.thirst+f.animals?'До ужина не хватает '+measures(f.thirst+f.animals,true)+'. Ещё можно сделать ходку.':'Осталось '+pr.water+' мер. Выберите, кому помочь до заката.',
 (f.thirst+f.animals?lead('Принести воду',waterOrRest):'')+jointWork(1)+choice('Дать работникам отдых','Семья восстановит силы в тени.',restWork));
 case 'braided':return storyCard('Узел держится!',speak('А если взять сразу две пряди, у меня получится лямка?')+' Вместе с дочерью должен остаться один взрослый.',
 choice('Надав научит дочь','Одна шерсть. Дочь сможет плести сама.',()=>{if(storyJob('mentor',{skill:'rope',cost:{wool:1},helpers:[2]},[0])){recordWin(name+' научилась плести');runStoryShift('Делаем первую лямку')}},!pr.wool||!eligible(2,'feed')||!eligible(0,'mentor')||!!can('mentor',{cost:{wool:1}}))+
 choice('Сначала помочь пастуху','Сбережём шерсть. Займёмся ослабевшими козами.',()=>doWork('feed',{},'Уводим коз к пастбищу',[2,4])));
 case 'belt':return visitStory('clasp',()=>runStoryShift('Готовим вьюки к переходу'));
 case 'vote':return storyCard('Кто принесёт воду?',speak('Сегодня ещё можно наполнить кувшины. Завтра отдых.','Хагла')+' Соседи пригласили вас на совет. В доме '+measures(pr.water)+'.',
 choice('Носить по очереди','Внести три меры. По рабочим утрам семья и соседи получат по две, но дежурные устанут.',()=>{familyVote('water',1,0);storyGo('share')},pr.water<3)+
 choice('Каждый носит для своих','Вода останется дома. Соседи рассчитывали на нас.',()=>{familyVote('water',-1,0);storyGo('share')}),false,'Совет семей');
 case 'share':return storyCard('На завтра нужен хлеб',speak('А если завтра манны не будет?')+' Сегодня в корзине '+pr.manna+' мер на '+N()+' человек. Вечером отложим половину. Ещё нужна вода на день покоя.',
 sendWater()+choice('Наполнить сосуды','Наш запас — '+measures(pr.water)+', на завтра нужно '+sum(needs(7))+'.',waterOrRest)+jointWork(0)+choice('Беречь силы','До ужина можно посидеть в тени.',restWork));
 case 'bake':return storyCard('Оставим на субботу?',speak('Я сосчитала. Всем хватит и сегодня, и завтра!')+' Сегодня особый день. Приготовленная вторая порция сохранится до утра.',
 lead('Запас на субботу · '+measures(N()),()=>{F().prepared=true;recordWin('Сохранили хлеб на субботу');storyDinner();show()})+
 B('Разделить всё сегодня',()=>{storyDinner();show()},'ghost'));
 case 'rest':return visitStory('quiet',()=>{pourNorm();G.phase=2;storyDinner();show()});
 case 'helpPack':return visitStory('packday',()=>runStoryShift('Готовимся к переходу'));
 case 'supply':return storyCard('До выхода одна смена','Деду будет легче идти, если успеем собрать воду. А в Дофке понадобятся дрова и верёвки.',
 sendWater()+choice('Собрать дрова','Пригодятся для ремонта после перехода.',()=>doWork('fuel',{},'Собираем хворост'))+
 choice('Свить верёвки','Понадобятся два мотка шерсти.',()=>doWork('rope',{},'Вяжем растяжки'),!!can('rope'))+choice('Проверить запас воды','Наш запас — '+measures(pr.water)+'.',waterOrRest));
 case 'bags':return chooseLoad();
 case 'protect':return storyCard('Завтра поднимется буря','Каждый дом встретит ветер по-своему. Прочность нашего полога '+G.tent+'%. Яир просит помочь натянуть чужие верёвки.',
 choice('Взяться за свой шатёр','Заделать повреждения, пока есть время.',()=>{if(storyMend())recordWin('Укрепили семейный шатёр');runStoryShift('Проверяем полог')},!pr.wood&&!pr.cloth&&(!pr.hide||pr.rope<2)&&pr.wool<2)+jointWork(0)+choice('Помочь всем трём семьям','Проверить опоры вместе, усталость родителей +14.',()=>{G.social.defence+=9;tired(0,14);tired(1,14);change(3,-2,'Обход стана');runStoryShift('Проверяем опоры')})); 
 case 'brace':return extraShield();
 case 'stormPlan':return visitStory('last',()=>runStoryShift('До бури осталось полдня'));
 case 'lastChoice':return saveFour();
 case 'dinner':return supperStory()
 }
 return storyCard('У семейного очага','Продолжим путь вместе.',lead('Вернуться к семье',()=>storyDay(Math.max(1,d))))
}
function stormAnswer(i,j){storm(i,j);S().step='action';sfx('cloth');show()}
function sendWater(){
 return G.rank>=4&&G.plan.water===1?choice('Отнести воду в общий запас','Две меры от нас и две от соседей. Доставок до общего дозора · '+Math.max(0,2-(G.known.duty||0)),()=>doWork('duty',{},'Пополняем общий запас'),!!can('duty')):''
}
function waterOrRest(){if(!storyJob('water',{},[4,1,0]))return restWork();runStoryShift('Наполняем сосуды')}
function restWork(){storyJob('rest',{},[0,1]);runStoryShift('Восстанавливаем силы',false)}
function jointWork(i){return G.rank>=3?choice('Помочь соседям · '+G.neighbors[i].name,'Один взрослый займётся чужим шатром.',()=>{if(storyJob('visit',{n:i},[0,1]))recordWin('Совместная работа · '+G.neighbors[i].name);runStoryShift('Работаем вместе')},!!can('visit',{n:i})):''}
function firstBuild(){
 let choose=(id,desc)=>{let b=plans[id],why=readyProject(id)||can('build',{cost:b.price});
 return B(drawing(id)+sub(b.name,why||desc),()=>storyGo('sitePlan',{piece:id}),'option face',!!why)};
 return storyCard('Что построим до заката?','Вода и еда есть. Осталась одна смена. Через три дня придёт зной, а в конце пути — буря.',
 choose('yoke','За одну ходку принесём на 2–3 меры больше.')+choose('fence','Шатёр будет терять меньше прочности.')+
 B('Пока соберём дрова',()=>doWork('fuel',{},'Собираем хворост'),'quiet'),false,'Первое улучшение')
}
function extraShield(){
 let s=S(),b=plans.fence;
 return storyCard('Что укрепить перед бурей?', 'У нас '+defence()+' защиты из '+riskLevel()+'. Соседям нужно по '+(riskLevel()-9)+'. Слабее всех защищены '+({Яир:'Яир и Махла',Ори:'Ори и его дочь',Хагла:'Хагла и её сыновья'})[weakest().name]+'.',
 (G.rank===5?choice('Доверить дозор семье Ори','Вместе усилим защиту всех шатров. Пастуху придётся отложить выпас.',()=>{G.plan.duty=2;G.social.defence+=8;F().anchor=true;G.herd=clamp(G.herd-10);recordWin('Ори собрал дозор');runStoryShift('Выходим в дозор')}):'')+
 (!power('fence')&&!readyProject('fence')&&!can('build',{cost:b.price})?choice('Собрать щит','Усилит наш шатёр. Понадобятся две охапки и верёвка.',()=>storyGo('sitePlan',{piece:'fence'})):'')+
 choice('Разделить дозор между семьями','По восемь защиты соседям. Надав устанет на 18.',()=>{G.social.defence+=8;tired(0,18);change(3,3,'Ночной дозор');recordWin('Организовали дозор');runStoryShift('Обходим стан')})+
 choice('Укрепить свои растяжки','Потратить верёвку. Защита дома вырастет на 10.',()=>{add({rope:-1});F().anchor=true;runStoryShift('Проверяем крепления')},!R().rope||!!F().anchor));
}
const weakest=()=>[...G.neighbors].sort((a,b)=>neighbourGuard(a)-neighbourGuard(b))[0];
function saveFour(){
 let s=S(),a=s.aid,qty=sum(a),limit=2+Number(!!F().taught)+Number(friendly()>=2),houses=['Наш дом',...G.neighbors.map(n=>n.name)],strength=[defence(),...G.neighbors.map(neighbourGuard)];
 let score=i=>strength[i]+a[i]*12;
 return storyCard('Куда отправить помощников?',(F().taught?daughter()+' умеет вязать узлы и тоже поможет. ':'')+'Нажмите на шатёр, чтобы дать ему +12 защиты. Назначено '+qty+' из '+limit+'.',
 '<div class="homes">'+houses.map((h,i)=>B(sub(h,score(i)+' / '+(riskLevel()-(i?9:0))+(a[i]?'  ·  +'+a[i]*12:''))+meter(score(i)/(riskLevel()-(i?9:0))*100),()=>{if(qty<limit)a[i]++;else if(a[i])a[i]--;show()},'shelter '+(a[i]?'picked':''),qty===limit&&!a[i])).join('')+'</div>'+
 row(B('Сбросить',()=>{s.aid=[0,0,0,0];show()},'quiet',!qty)+storyMain('Встретить бурю',()=>{F().lastHands=a.slice();note('Последний обход • '+houses.map((h,i)=>h+' '+a[i]).join(', ')+'.');runStoryShift('Ведём семьи к укрытиям')})),true,'Последняя смена')
}
function chooseLoad(){
 let p=G.pack,s=S(),r=R();
 let bags=[['wood','Дрова',2],['tools','Инструменты',3],['wool','Пряжа',2],['med','Травы',1],['hide','Кожа',1]].filter(([k])=>r[k]>0),capBag=(F().strap?7:5)+(F().walk?1:0);
 let weight=sum(bags.filter(([k])=>!s.drop.includes(k)).map(b=>b[2]));
 return storyCard('Что оставим в стане?', 'Вода, еда и шатёр уже во вьюке. '+(F().strap?'Лямка дала ещё два места. ':'')+'Нажмите на вещь, чтобы снять её или вернуть.',
 '<strong class="cargo">Вес '+weight+' / '+capBag+' · '+(weight>capBag?'снимите ещё '+(weight-capBag):'можно идти')+'</strong><div class="homes">'+bags.map(([k,t,w])=>B((s.drop.includes(k)?'Оставляем · ':'✓ ')+t+' · '+w,()=>{s.drop=s.drop.includes(k)?s.drop.filter(v=>v!==k):[...s.drop,k];show()},s.drop.includes(k)?'':'picked')).join('')+'</div>'+
 B('Свернуть шатёр и выйти',()=>{for(let k of s.drop){r[k]=0;note('В стане остались • '+labels[k])}for(let b of G.sites){b.stowed=true;tired(0,plans[b.id].weight)}p.step=2;p.escort=true;depart()},'gold lead',weight>capBag),true,'Переход в Дофку')
}
function supperStory(){
 let s=S(),r=s.result,d=day(),ok=!r.thirst&&!r.miss&&!r.milk;
 let lead=ok?'Все сыты и напоены':'Трудный вечер',result=ok?'':'Не хватило '+[r.thirst?'воды для семьи · '+r.thirst:'',r.milk?'воды для коз · '+r.milk:'',r.miss?'еды · '+r.miss:''].filter(Boolean).join(', ')+'. ';
 if(d===10){lead=F().stormResult.self>=riskLevel()?'Шатёр устоял':'Буря утихла';result=galeText()+' '+result}
 let body='<div class="receipts"><span>'+ic('manna')+'Еда '+r.food+'/'+N()+'</span><span>'+ic('water')+'Вода '+r.water+'/'+r.needed+'</span><span>'+ic('home')+r.tent+'%</span></div>';
 let memory=s.wins.at(-1)||'';
 if(!result&&d===3&&F().late)result='Хагла обожгла посуду одна. Завтра ещё можно помочь ей. ';
 if(!result&&d===2&&F().leak)result='К утру из бурдюка вытекут две меры. Хагла вернёт воду, которую мы отнесли ей. ';
 if(!result&&d===6)result=F().prepared?'К утру останется запас манны на всех. ':'Завтра придётся открыть запас лепёшек. ';
 if(!result&&d===4&&F().gaveOri)result='Ори передаёт, что козы снова встали на ноги. ';
 return storyCard(lead,body+result+(memory&&!result?memory+'. ':'')+'<span class="tomorrow">'+nextMorning[d]+'</span>',speak(questions[d])+
 '<div class="reply">'+answers[d].map((t,i)=>B(t,()=>storyNight(i),'option')).join('')+'</div><small>Ответьте и '+(d===10?'узнайте судьбу дочери':d===8?'переходите к сборам':'встретьте утро')+'</small>',true,'У семейного огня')
}
views.talePlan=()=>{
 let d=day(),f=forecast(),r=R();
 panel('Сегодня у нас',line(advices[d])+forecastView()+line('В кувшинах '+measures(r.water)+' · козы '+G.herd+'% · защита дома '+defence()+' / '+riskLevel()+'<small>Когда вы выбираете главное дело, родные сами собирают еду, носят воду и поят стадо. В конце дня увидите, всем ли хватило.</small>')+
 (G.queue.length?G.queue.map((q,i)=>row(sub(G.people[q.i].name,jobs[q.job][0])+B('Отменить',()=>{cancel(i);show('talePlan')}),'spread')).join(''):'')+
 grid(B('Летопись',()=>show('log'))+B('Цели',()=>show('goals'))+B('Семья',()=>show('family'))+B('Запасы',()=>show('chest')))+
 B('К главному делу',()=>show(),'gold')+B('Управлять всем самому',()=>show('takeOver'),'ghost'),phases[G.rank]+' · день '+d)
};
views.takeOver=()=>panel('Перейти к стратегии?',muted('С этого момента вы сами распределяете воду, собираете манну и запускаете смены. День и все решения сохранятся. Останется ручная запись истории, к ней можно вернуться через меню. Она заменит предыдущую ручную запись.')+
 B('Продолжить в стратегии',()=>{if(!save('manual'))return;let d=day();if(d<3)defer('wind'+G.choice,3);if(d<5)defer('clasp',5);if(d<6)defer('road',6);delete G.tale;G.lesson.on=true;G.cam={x:0,y:0,z:1};show('today')},'gold')+B('Остаться в истории',()=>show()),'Полное управление');
views.restartTale=()=>panel('Начать заново?',muted('Автосохранение будет заменено после запуска. Ручная запись останется.')+B('Начать историю',()=>startTale(),'gold')+B('Свободная стратегия',()=>show('modes'))+B('Вернуться',()=>show()),'Новая семья');
views.taleHelp=()=>{
 let a=S().step,tips={rope:'Потяните золотую петлю к колышку. Можно просто нажать на колышек.',grain:'Проведите пальцем по светлым россыпям. Можно собирать по одной.',pour:'Коснитесь семьи и загона в любом порядке. Семья отмерит нужные порции.',divide:'Выберите, кому сначала выдать воду. Если воды мало, вечером можно принести ещё.',tracks:'Идите за парными следами копыт от ворот. Другие следы оставили птицы.',sew:'Найдите место, откуда капает вода. Коснитесь мокрого шва.',braid:'Коснитесь концов нитей в порядке, показанном на поясе. Ошибку можно исправить.',sitePlan:'Выберите светлый значок на песке. Учитывайте, кому нужна постройка.'};
 panel('Что делать?',line(tips[a]||advices[day()]||'У двух шатров порвалась ткань. Решите, кому помочь первым.')+muted('За десять дней подготовьте семью и соседей к буре. Вы решаете, на что потратить время. Повседневные дела родные берут на себя. Читать и выбирать можно без спешки.')+
 B('Продолжить',()=>show(),'gold')+B('Летопись и Писание',()=>show('log'))+(day()&&G.stage==='camp'?B('Открыть мой план',()=>show('talePlan')):''),'Когда поднимается ветер')
};
