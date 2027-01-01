const $=id=>document.getElementById(id);
let menu='',handlers=[],running=false,mark=0;
const line=t=>'<p class="info">'+t+'</p>',head=t=>'<div class="section">'+t+'</div>',row=s=>'<div class="two">'+s+'</div>';
function button(t,f,cls='',off=false){
 let i=handlers.push(f)-1;return '<button class="'+cls+'" data-b="'+i+'" '+(off?'disabled':'')+'>'+t+'</button>'
}
const tile=(t,s,f,off=false)=>button(t+'<small>'+s+'</small>',f,'item',off);
const action=f=>()=>{closeBook();f();persist()};
const refresh=(f,k)=>()=>{f();persist();openTab(k)};
function panel(title,body,nav='',lock=false){
 drive=0;press=null;$('modal').hidden=false;
 $('modal').innerHTML='<article><div class="bar"><h2>'+title+'</h2>'+(lock?'':button('×',closeBook))+'</div>'+nav+'<div class="inner">'+body+'</div></article>';
 let selected=$('modal').querySelector('.selected');if(selected)selected.scrollIntoView({block:'nearest',inline:'center'})
}
function closeBook(){
 menu='';$('modal').hidden=true;$('modal').innerHTML='';drive=0;dirty=true;mark=performance.now()
}
function storytelling(){
 let i=G.story,[name,msg,cite]=[
 [],
 ['Спустя поколения','Семьи положили основание храма. Позднее храм был завершён. Прошли десятилетия. Теперь вы — Неемия. После трёх дней в Иерусалиме вы отправляетесь осмотреть стены.','Езд. 3:8–13, 6:14–15 • Неем. 2:11–12'],
 ['Ворота Долины','Западный проезд открыт. В свете фонаря за опалёнными створками виден путь к источнику Драконову и Навозным воротам.','Неем. 2:13'],
 ['Сгоревшие створки','Дальше лежит обрушившаяся кладка. Езжайте вдоль стены до ворот Источника и царского водоёма.','Неем. 2:13–14'],
 ['У царского водоёма','Камни перекрыли путь. Даже ослику здесь не пройти. Вернитесь по лощине к воротам Долины.','Неем. 2:14–15'],
 ['Общее дело','Неемия рассказал жителям о бедственном положении города. Семьи согласились приступить к работе. Сначала наладьте тёску камня.','Неем. 2:16–18 • 3:1–32'],
 [],
 ['Иерусалим • стена завершена','Два хора встретились у дома Божия. За этими стенами снова звучат голоса детей. Теперь можно свободно строить, принимать семьи и обустраивать дворы.','Неем. 12:27–43']
 ][i];
 handlers=[];menu='story';
 panel(name,'<p class="note">'+msg+'</p>'+line(cite)+(i===1?line('В игре новые жители наследуют мастерство прежних. Запасы и дворы сохраняются как условность кампании.'):i===7?line('Семей встречено — '+G.families+'. Строек начато — '+G.jobs+'. Общих трапез — '+G.gifts+'.'):'' )+button(i===1?'Выехать ночью':i===7?'Развивать город':'Продолжить',action(()=>G.story=0),'gold'),'',true)
}
function resident(a){
 menu='person';handlers=[];townProfile(a);
 let distance=Math.ceil(Math.abs(a.x-a.to)/10);
 let msg='<div class="bio">'+badge(a)+'<div>'+head(roles[a.role]+' • '+a.age+' лет')+line(reportJob(a)+(distance&&a.moving?' · ещё '+distance+' м':''))+'</div></div>'+
 row(button('Наблюдать',()=>followCitizen(a),'gold',!canObserve(a))+button('Поехать к жителю',action(()=>go(a.x))))+
 (a.task||a.relay?line(workDetail(a)):'')+
 (a.helped?line('Совместные стройки • '+a.helped):'')+
 line('Дом • '+zones[a.home][0]+'. '+(a.feed?'Сегодня сыт.':'Нужны вода и хлеб. Трудится медленнее.')+'<br>Опыт '+a.skill+' · Усталость '+round(a.fatigue)+'%');
 if(a.task&&!a.task.hewing&&!a.task.returning&&(a.task.build||a.task.phase<2))msg+=button(a.task.build?'Передать стройку другому':'Отменить поручение',action(()=>{cancelOrder(a);notify(a.task?.returning?'Груз вернётся на склад вместе с работником':'Поручение снято')}));
 let f=G.people.filter(b=>townProfile(b).kin===a.kin&&b!==a);
 let friends=Object.entries(a.links).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([i,n])=>G.people[i].name+' ×'+n);
 msg+=head(traits[a.trait])+line('Близкие • '+f.map(b=>b.name).join(', ')+(friends.length?'<br>Встречи и работа вместе • '+friends.join(', '):''));
 let b=mentorFor(a);
 if(a.tutor)msg+=line('Урок • '+Math.floor(a.practice*25)+'%')+button('Отменить урок и вернуть монету',action(()=>endLesson(a,G.people[a.tutor-1],true)));
 else if(b)msg+=tile('Стать учеником • 1 монета',b.name+' • '+roles[b.role]+'. Встретятся у дома после смены и поработают вместе.',action(()=>teach(a,b)),G.stock.coin<1);
 if(!a.student&&!a.tutor&&!['elder','child'].includes(a.role)){
 msg+=head('Обучение • '+G.stock.coin+' мон.')+line(a.task?'Сначала житель завершит поручение.':'Разовая плата за обучение и инструменты. Жильё бесплатно.')+
 row(Object.keys(roles).filter(k=>!['child','elder'].includes(k)&&jobLevel(k)<=G.level&&k!==a.role).map(k=>button(roles[k]+' · '+fee(k),action(()=>hire(a,k)),'',!!a.task||G.stock.coin<fee(k))).join(''))
 }
 let priority=Object.keys(recipes).filter(k=>[...G.country.filter(unlocked),...G.plots].some(s=>s.t===k&&s.l)&&(recipes[k][0]===a.role&&a.role!=='free'||a.role==='cart'&&['clay','quarry','forest','spring'].includes(k)||a.role==='carry'&&k==='forest'));
 if(priority.length>1)msg+=head('Что делать в первую очередь')+row(priority.map(t=>button((a.priority===t?'✓ ':'')+recipes[t][3],action(()=>{a.priority=a.priority===t?'':t;notify('Приоритет на следующую смену сохранён')}))).join(''));
 panel(a.name,msg+button('Все жители',()=>openTab('folk')))
}
function selectPlot(s){
 menu='choose';handlers=[];
 let road=round(Math.abs(s.x-homeBase(s.x))/10);
 panel('Двор у участка № '+(s.id+1),line('Дорога открыта. До ближайшего склада '+road+' м. Выберите силуэт и подъезжайте к месту. Материалы спишутся при начале стройки.')+
 Object.keys(forms).filter(t=>t!=='temple'&&available(s,t)).map(t=>tile(forms[t][0]+' · '+textCost(priceOf(s,t)),forms[t][3],action(()=>choose(s,t)))).join('')+button('Другие дворы',()=>openTab('city')))
}
function openTab(key){
 handlers=[];menu=key;
 let q=command(),tabs={city:'Дворы',folk:'Люди',map:'Карта',store:'Запасы',...(G.era?{wall:'Стена'}:{}),...(G.level>=4?{road:'Дорога',watch:'Дозор'}:{}),book:'История',help:'Обучение'};
 let nav=tabs[key]?'<nav>'+Object.entries(tabs).map(([k,t])=>button(t,()=>openTab(k),k===key?'selected':'')).join('')+'</nav>':'';
 let txt='',title=tabs[key]||'Иерусалим';
 if(key==='intro'){
 title='Возвращение • Зоровавель';
 txt='<p class="note">У западных ворот вас ждёт семья, вернувшаяся из плена. Сопроводите её в город, устройте жильё и разделите первый хлеб.</p>'+
 line('Затем помогите положить основание храма. Спустя поколения вы вернётесь сюда с Неемией, чтобы восстановить 12 участков стены.')+
 tile('1. Найти семью','Коснитесь верхней цели для поездки. Вручную — зажмите ‹ или ›. У костра люди пойдут за вами сами.',action(()=>{G.intro=false;go(-1330)}))+
 button('Начать с подсказками',action(()=>{G.intro=false}),'gold')+button('Пропустить обучение',action(()=>{G.intro=false;G.coach=false;G.hints=[]}))
 }else if(key==='near'){
 title='Рядом со всадником';
 txt=localOptions().map(([n,h,f])=>tile(n,h,action(f))).join('')||line('Здесь проходит дорога. Подъезжайте к дворам или выберите место на карте.');
 if(G.roadPin!=null)txt+=button('К цели главы',action(()=>{G.roadPin=null;G.roam=false;G.r.aim=null}));
 if(G.level>=4)txt+=button('Огни, обоз и инструменты',()=>openTab('road'));
 if(G.manual)txt+=button('Вернуться к цели главы',action(()=>{G.manual=null;G.plan='';G.focus=-1;G.r.aim=null}));
 txt+=button('Открыть карту',()=>openTab('map'))
 }else if(key==='city'){
 title=G.level+' • '+titles[G.level-1];
 txt=(G.level>=4?button('Огни, обоз и инструменты',()=>openTab('road'),'gold'):'')+(G.level>=2?button('Заказы на дорогах',()=>openTab('routes')):'')+head('Сейчас • '+q.title)+line(q.verb+' · '+q.hint)+
 button('К текущей цели',action(()=>{if(q.x!=null&&!at(q.x))go(q.x)}),'gold')+
 line('Сначала выберите двор. Дорога до склада влияет на срок доставки. На месте нажмите золотую кнопку.')+
 (G.manual?button('Отложить выбранную цель',action(()=>{G.manual=null;G.plan='';G.focus=-1;G.r.aim=null})): '')+
 row(G.plots.map(s=>{
 let d=Math.ceil(Math.abs(s.x-homeBase(s.x))/10),t=s.t,p=s.job;
 let name=t?titleOf(s)+' · '+s.l:'Свободный двор';
 let info='№ '+(s.id+1)+' · '+zones[s.id][0]+' · '+d+' м до склада';
 let tip=!t?G.level<2?'После первого двора':'Выбрать постройку':p?phaseNames[Math.floor(p.progress*8)]+' · '+Math.floor(100*p.progress)+'%':s.l===maxLevel(s)?'Готово':s.t==='temple'&&!G.hired?'После первого найма':G.level<forms[t][1]?'Ступень '+forms[t][1]:textCost(priceOf(s));
 return tile(name,info+'<br>'+tip+ (t?'<br>'+forms[t][3]:''),!t?()=>selectPlot(s):action(()=>{if(p)go(s.x);else choose(s)}),!t?G.level<2:!p&&(!available(s)||t==='temple'&&!G.hired))
 }).join(''));
 if(G.level>=4)txt+=head('Мастерские и дорога')+button('Оснастить перевозчиков • 2 балки',action(()=>{if(paid({beam:2}))G.carriage++}),'',G.stock.beam<2||G.carriage>=3)+line('Оснащение '+G.carriage+' / 3. С каждой ступенью груз работников растёт на одну меру.');
 for(let j of [0,10,11]){
 let s=G.plots[j];
 if(s.l&&!s.job)txt+=button('Разобрать • '+titleOf(s)+' № '+(j+1),()=>{
 handlers=[];panel('Освободить двор?',line('Постройка и улучшения будут разобраны. Две меры дерева вернутся на склад.')+button('Разобрать',action(()=>{s.t='';s.l=0;add({wood:2});G.manual=null;G.plan=''})) +button('Отмена',()=>openTab('city')))
 },'',!!G.people.find(a=>a.task?.x===s.x)||s.t==='store'&&!!projects().length||s.t==='house')
 }
 if(G.level>=6&&!G.free)txt+=button(G.auto?'Остановить автоматическую кладку':'Поручить стену старшему мастеру',action(()=>G.auto=!G.auto),'',!held('chief'))
 }else if(key==='folk'){
 title='Жители • '+G.people.length+'   /   Монеты • '+G.stock.coin;
 txt=button('Найти следующую семью',action(()=>{let o=familyGoal();if(o)doOrder(o);else notify('На открытых тропах все семьи в городе.')}))+
 button(G.table?'Стол накрыт • к семье':'Общий стол • 2 хлеба',action(G.table?()=>go(G.table.x):share),'',!G.table&&(G.stock.bread<2||G.nightTrip>=0||!!G.alert))+
 (G.level>=4&&!G.relief?tile(G.aid?'Отложить помощь':'Вернуть семье хозяйство','Западный двор • 2 балки и 3 кирпича. Дополнительно 3 меры зерна за урожай.',action(()=>{G.aid=!G.aid;if(G.aid)go(command().x)})):'')+
 line('Выберите жителя и нажмите «Наблюдать», чтобы увидеть его работу вблизи.')+
 row(G.people.map(a=>button(badge(a)+'<span>'+a.name+' • '+roles[a.role]+'<small>'+reportJob(a)+'</small></span>',()=>resident(a),'personRow')).join(''))
 }else if(key==='wall'){
 title='Кольцо стен • '+count()+' / 12';
 txt=line('Выберите участок, и указатель приведёт к нужным материалам. Второй ярус на готовой стене даёт +1 к дозору.')+
 row(G.walls.map(s=>{
 let j=s.job,[n,f,benefit]=zones[s.id];
 return tile((s.l?'✓ ':'')+(s.id+1)+'. '+n,f+'<br>'+benefit+'<br>'+(j?phaseNames[Math.floor(8*j.progress)]:s.l===2?'Усилено':(s.l?'Дозор • ':'')+textCost(priceOf(s))),action(()=>{if(!j)choose(s);else go(s.x)}),s.l===2||G.nightTrip>=0)
 }).join(''))
 }else if(key==='map'){
 title='От западных холмов к восточным';
 txt=line('Подъезжайте и нажмите «···» для действий на месте.')+
 row([...G.country.filter(s=>unlocked(s)&&!s.done),...G.plots.filter(s=>s.t)].sort((a,b)=>a.x-b.x).map(s=>tile((s.x<G.r.x?'‹ ':'› ')+(s.name||titleOf(s)),Math.ceil(Math.abs(s.x-G.r.x)/10)+' м'+(s.l&&recipes[s.t]?' · '+recipes[s.t][3]:''),action(()=>{
 if(s.l&&recipes[s.t]&&!G.pack)G.manual=G.plots.includes(s)?{kind:'visit',id:s.id}:{kind:'trip',id:s.id};
 if(s.t==='family'&&!G.esc)G.manual={kind:'trip',id:s.id};go(s.x)
 }))).join(''))
 }else if(key==='routes'){
 let market=site('market'),here=at(market.x,90);
 title='Заказы на дорогах';
 txt=line('Подъезжайте к рынку с пустыми сумками. Возьмите припасы со склада и передайте их у места назначения. Отменить доставку можно через «···».')+
 (!here?button('К рынку',action(()=>go(market.x)),'gold'):'')+
 contracts().map(({i,n,x,c,r,h,done})=>head((done?'✓ ':'')+n)+line(textCost(c)+' → '+textCost(r)+'<br>'+h)+
 (done?'':G.delivery===i?button('Продолжить поездку',action(()=>go(x))):button(lack(c)?'Нужно • '+goods[lack(c)]:'Взять заказ',action(()=>loadWagon(i)),'',!here||!!lack(c)||!!G.pack||!!G.task||!!G.haul||!!G.esc||G.delivery!=null||G.nightTrip>=0))).join('')+button('К дворам',()=>openTab('city'))
 }else if(key==='road'){
 roadState();
 let t=G.trader;
 title='Вдоль стены';
 let post=i=>{let s=stops[i],o=roadOrder(i);
 return tile(s.label+'  '+(at(s.x)?'• здесь':(s.x<G.r.x?'← ':'→ ')+Math.ceil(Math.abs(G.r.x-s.x)/10)+' м'),(i<3?G.fires[i]+'/2 · ':'')+o.verb+' · '+o.hint,action(()=>{if(at(s.x)){G.roadPin=i;G.roam=true;G.r.aim=null}else routeStop(i)}),!!(G.task||G.esc||G.haul||G.pack||G.delivery!=null||G.alert&&!G.alert.retreat))};
 txt=line('Выберите место, затем действуйте у знака на дороге. На время доставки и тревоги маршрут занят.')+
 (G.roadPin!=null?button('Вернуться к главе',action(()=>{G.roam=false;G.roadPin=null;G.r.aim=null})):'')+
 head('Сигнальные огни')+line('Каждая ступень даёт своему району 6 секунд на сбор и 1 к защите. При двух огнях стража может справиться сама. Западный огонь ускоряет обоз.')+post(0)+post(1)+post(2)+
 head('Обоз до ворот Долины')+post(3)+
 line(t.box?'В кассе '+t.box+' мон. Подъезжайте к рынку.':t.load?'В пути • '+textCost({[t.load.k]:t.load.n}):t.purse?'Везёт '+t.purse+' мон.':'За каждую меру купец даёт на монету больше рынка. Выберите товар, затем отправьте обоз на месте.')+
 row(exportsList.map(k=>{let p=tripQuote(k);return tile((k===G.shipKey?'✓ ':'')+goods[k]+' • '+G.stock[k],p.n?'Отдать '+p.n+' за '+p.amount+' мон.':'Оставляем '+reserve(k)+' на складе',refresh(()=>G.shipKey=k,'road'))}).join(''))+
 button(t.repeat?'Остановить новые рейсы':'Автоматические рейсы днём',refresh(()=>t.repeat=!t.repeat,'road'))+
 head('Оплата работы и снаряжения')+line('Выберите инструмент. На месте свободный житель возьмёт его со стойки. В книге можно освободить занятого мастера.')+post(4)+(roadOpen(5)?post(5):'')+
 row(kits.filter(k=>jobLevel(k)<=G.level).map(k=>button((G.tool===k?'✓ ':'')+roles[k]+' · '+fee(k),refresh(()=>G.tool=k,'road'))).join(''))+button('Открыть список жителей',()=>openTab('folk'))
 }else if(key==='watch'){
 let a=G.alert;title='Дозор • '+held('guard')+' стражников';
 txt=a?head(['Движение у ворот','Пыль на дороге','Силуэты у пролома'][a.kind]+' • '+protection()+' / '+a.need)+line(a.retreat?'Отряд уходит':'Осталось '+Math.ceil(a.time)+' с игрового времени. Часть действий доступна прямо у опасного места.')+button('К месту тревоги',action(()=>go(a.x)))+
 signals.map(([t,c,n],i)=>tile((a.actions.includes(i)?'✓ ':'')+t+' • +'+n,textCost(c)||(i===1?'Нужны восстановленные ворота':i===5?'Возчик или тележка':'Без затрат'),action(()=>signal(i)),!readySignal(i))).join(''):line('На дороге тихо. Труба предупредит об опасности. Стражник даёт 1 защиты и ещё 1, когда доберётся до места тревоги. Каждый ярус поста даёт 2.');
 txt+=button('Огни дозора · '+G.fires.join(' / '),()=>openTab('road'))+button('Назначить дозорных',()=>openTab('folk'))
 }else if(key==='store'||key==='sell'){
 title=key==='sell'?'Торговля':'Склад города';
 txt=head('Монеты • '+G.stock.coin)+(G.pack?line('На ослике • '+textCost(G.pack)):'');
 let s=site('market');
 txt+=key==='sell'?line('Продажа с городского склада по одной мере.')+row(Object.keys(price).map(k=>tile(goods[k]+' • '+G.stock[k],'Продать за '+unit(k),refresh(()=>sell(k,1),'sell'),!G.stock[k])).join('')):
 row(Object.entries(G.stock).filter(([k])=>k!=='coin').map(([k,v])=>'<div>'+goods[k]+' <b>'+v+'</b></div>').join(''))+button(at(s.x,90)?'Открыть рынок':'Поехать на рынок',at(s.x,90)?()=>openTab('sell'):action(()=>go(s.x)),'gold',G.level<2)
 }else if(key==='book'){
 title='Летопись города';
 txt=line('Сюжетные опоры • Синодальный перевод. События изложены в пересказе. Улица, игровые сроки, семейные истории, хозяйство и тревоги — художественные дополнения.')+
 button('Собраться для молитвы',()=>openTab('pray'))+
 reference.map(([n,ref,url,body])=>head(n)+line(body)+'<a href="https://bible.by/syn/'+url+'/" target="_blank" rel="noopener">'+ref+' ↗</a>').join('')+
 head('Путь города')+G.log.map(line).join('')
 }else if(key==='pray'){
 title='Общая молитва';
 txt='<p class="note">Сделаем паузу, чтобы вместе поблагодарить Бога за тех, кто трудится рядом. Вспомним и тех, кому сегодня нечего поставить на стол.</p>'+line('Личная пауза для молитвы • Неем. 4:9')+button('Аминь',action(()=>{G.prayer=G.time+18;notify('Жители собираются для общей молитвы.',true)}),'gold')
 }else if(key==='help'){
 title='Как продолжить';
 txt=head(q.title)+line(q.verb+' • '+q.hint)+button('Показать на дороге',action(()=>{if(q.x!=null)go(q.x)}),'gold')+
 button(G.coach?'Выключить обучение':'Включить обучение',action(()=>{G.coach=!G.coach;G.hideStep=false;G.hints=G.coach?[G.seen.at(-1)]:[]}))+
 line('Касание дороги — поездка. Стрелки или A/D — шаг, два нажатия с удержанием или Shift — рысь. Нажмите E или золотую кнопку для дела рядом, удерживайте для кладки. Верхняя цель или R возвращает к заданию. Нажатие на знак ведёт к месту работы. «···» — выбор рядом. Нажмите на жителя, чтобы увидеть его дело. Касание часов меняет скорость.')+
 G.seen.map(i=>tile(learning[i][0],learning[i][1],action(()=>{G.coach=true;G.hideStep=false;G.hints=[i]}))).join('')
 }else if(key==='settings'){
 title='Управление и звук';txt=settingsMenu()
 }else if(key==='reset'){
 txt=line('Начать заново? Автосохранение будет заменено. Ручная запись останется.')+button('Новая кампания',()=>begin(),'gold')+button('Продолжить',closeBook)
 }else{
 title='Пауза';
 txt=button('Продолжить',closeBook,'gold')+button('Что делать дальше?',()=>openTab('help'))+
 button('Записать вручную',action(()=>notify(persist('manual')?'Игра записана':'Браузер запретил запись')))+button('Загрузить ручную запись',()=>begin(loadGame('manual')),'',!loadGame('manual'))+
 button('Управление и звук',()=>openTab('settings'))+
 button(music?'Выключить звук':'Включить звук',refresh(()=>setMusic(!music),'pause'))+
 button('Новая кампания',()=>openTab('reset'))+button('На заставку',()=>{persist();cover()})
 }
 panel(title,txt,nav,key==='intro')
}
