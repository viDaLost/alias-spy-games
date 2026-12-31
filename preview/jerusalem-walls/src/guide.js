// The same command objects drive touch, keyboard, in-world hints and campaign tests.
const order=(x,title,verb,fn,hint='',icon='pin')=>({x,title,verb,fn,hint,icon});
const doOrder=o=>{if(!o||G.task||G.parade)return;if(o.x!=null&&!at(o.x)){go(o.x);return}G.r.aim=null;G.r.v=0;o.fn?.();dirty=true};
function supplies(k){
 let candidates=[...G.country.filter(unlocked),...G.plots].filter(s=>s.l&&recipes[s.t]?.[2][k]);
 let s=nearest(G.r.x,candidates);
 if(!s){
 let t={block:'cut',beam:'saw',brick:'kiln',flour:'mill',bread:'bake'}[k];
 let a=t&&site(t);
 if(a)return jobGoal(a);
 return supplies('grain')
 }
 let r=recipes[s.t],m=lack(r[1]);if(m)return supplies(m);
 return order(s.x,s.name||titleOf(s),r[3],()=>harvest(s),textCost(product(s,best('store'))),'wheat')
}
function jobGoal(s,t=s.t){
 let j=s.job,title=titleOf(s)||forms[t][0];
 if(j){
 if(j.worker<0&&j.worker!==-2&&!j.delivered&&!bestWorker(s))return order(j.from,'Самостоятельная доставка','Взять материалы',()=>helpBuild(s),'Нужен носильщик или ваша помощь','box');
 if(!j.delivered&&!j.cleared&&j.worker>=0&&at(s.x))return order(s.x,title,'Расчистить место',()=>helpBuild(s),'До доставки • быстрее на одну стадию','hammer');
 return order(s.x,title+' · '+Math.floor(100*j.progress)+'%',j.delivered?'Помочь строить':'Идёт доставка',()=>j.delivered?helpBuild(s):notify('Нажмите на часы слева вверху, чтобы ускорить время.'),j.delivered?'Удерживайте для кладки':j.worker>=0?G.people[j.worker].name+' в пути':'Рабочие готовятся','hammer')
 }
 let cost=priceOf(s,t),k=lack(cost);
 if(k)return supplies(k);
 return order(s.x,s.wall?zones[s.id][0]:forms[t][0],s.l?'Улучшить':s.wall?'Восстановить':'Начать стройку',()=>commit(s,t),textCost(cost),'hammer')
}
function saleGoal(){
 let key=['grain','oil','grape','flour','bread','wood','straw','rock','water'].find(k=>G.stock[k]>(k==='bread'?3:1));if(!key)return supplies('grain');
 let n=Math.min(G.stock[key],4);
 return order(site('market').x,'Заработайте монеты','Продать • '+goods[key],()=>sell(key,n),n+' мер за '+unit(key)*n+' мон.','coin')
}
function familyGoal(){
 let e=G.esc;
 if(e){
 if(e.wait||Math.abs(e.x-G.r.x)>180&&!e.enter)return order(e.x,'Семья отстала','За мной',()=>{e.wait=false;e.gather=true;go(e.base)},'Подождите людей у дороги','people');
 return order(e.base,'За вами идут четверо','Встретить у ворот',()=>{e.enter=true;e.gather=true;e.wait=false},'Семья сама войдёт в город','people')
 }
 let s=nearest(G.r.x,G.country.filter(b=>b.t==='family'&&!b.done&&unlocked(b)));
 if(!s)return null;
 if(s.id===7&&G.stock.wood<2)return supplies('wood');
 if(s.id===9&&G.stock.water<2)return supplies('water');
 return order(s.x,G.families?s.name:'Верните семью в город',s.id===7?'Починить и повести':s.id===9?'Напоить и повести':G.families?'За мной':'Встретить семью',()=>escort(s),s.id===7?'Дерево ×2':s.id===9?'Вода ×2':'Возвращение бесплатно','people')
}
function command(){
 let r=G.r,a=G.alert;
 if(a?.first){
 if(a.retreat)return order(a.x,a.won?'Отряд отступает':'Опасность миновала','К воротам',()=>go(a.x),a.won?'Все в безопасности':'Проверьте запасы','shield');
 if(!at(a.x,98))return order(a.x,'Отряд у ворот Долины','К воротам',()=>openTab('watch'),'Подойдите к воротам','shield');
 let i=[1,4,0,2,3,6].find(readySignal);
 if(i!=null&&protection()<a.need)return order(null,'Защитите город · '+protection()+' / '+a.need,signals[i][0],()=>signal(i),['Мастера встанут в дозор','Преградите путь отряду','','','Верните семьи домой'][i]||'Усильте защиту','shield');
 return order(null,'Дозор на месте','Подать сигнал',()=>{cue('horn',a.x);a.warned=true},'Предупредите отряд','shield')
 }
 if(G.task)return order(G.task.x,'Работа • '+Math.ceil(G.task.t)+' с','Работаем…',null,'Скоро сумки будут полны','wheat');
 if(G.haul)return order(haulSite().x,'Доставить на площадку','Разгрузка',null,'Груз сойдёт у места работ','box');
 if(G.pack)return order(homeBase(r.x),'Доставьте груз на склад','Разгрузить',()=>{deliver(G.pack);G.pack=null},textCost(G.pack),'box');
 if(G.nightTrip>=0)return order(siteX(survey[G.nightTrip]),marks[G.nightTrip],G.nightTrip===3?'Созвать семьи':'Осмотреть',inspect,'Ночной объезд · '+(G.nightTrip+1)+' / 4','lamp');
 if(G.esc||!G.families)return familyGoal();
 if(G.delivery!=null&&(!a||a.retreat||protection()>=a.need)){let [n,x,c,r]=wants[G.delivery];return order(x,n,'Передать заказ',()=>unloadWagon(),textCost(r),'box')}
 if(G.aid&&!G.relief){
 let cost={beam:2,brick:3};if(lack(cost))return supplies(lack(cost));
 return order(-2310,'Двор у западной тропы','Помочь семье',()=>{if(paid(cost)){G.relief=true;G.aid=false;notify('У семьи вновь есть кров и поле.',true)}},textCost(cost),'people')
 }
 if(G.roadPin!=null&&(!a||a.retreat)&&roadOpen(G.roadPin))return roadOrder(G.roadPin);
 if(a&&!a.retreat&&protection()<a.need){
 let i=[0,4,1,2,6,3,5].find(readySignal);
 if(i!=null)return order(null,'Дозор • '+protection()+' / '+a.need,signals[i][0],()=>signal(i),textCost(signals[i][1])||'Подготовьтесь к тревоге','shield');
 if(!at(a.x,100))return order(a.x,'Дозор • '+protection()+' / '+a.need,'К пролому',()=>openTab('watch'),'Поспешите к знаку трубы','shield')
 }
 if(G.manual){
 let m=G.manual,s=m.kind==='plot'||m.kind==='visit'?G.plots[m.id]:m.kind==='wall'?G.walls[m.id]:G.country[m.id];
 if(s.t==='family'&&!s.done&&s.id===7&&G.stock.wood<2)return supplies('wood');
 if(s.t==='family'&&!s.done&&s.id===9&&G.stock.water<2)return supplies('water');
 if(s.t==='family'&&!s.done)return order(s.x,s.name,'За мной',()=>{G.manual=null;escort(s)},'Проводите семью к ближайшим воротам','people');
 if(m.kind!=='trip'&&(!s.l||s.job||m.t)&&!s.job&&(!s.t&&!s.wall||s.l<(m.target||1))&&available(s,m.t||s.t))return jobGoal(s,m.t||s.t);
 if(s.job)return jobGoal(s);
 if((m.kind==='trip'||m.kind==='visit')&&recipes[s.t])return order(s.x,s.name||titleOf(s),recipes[s.t][3],()=>{G.manual=null;harvest(s)},textCost(product(s)),'wheat');
 G.manual=null
 }
 if(!G.era){
 if(!site('house').l)return jobGoal(site('house'));
 if(!G.salvaged)return order(-1025,'Разберите завал у ворот','Собрать камень',()=>harvest(G.country[12]),'9 камней и 2 балки → на склад','box');
 if(!G.hammer){
 if(G.hewer!=null){
 let p=G.people[G.hewer];return order(p.task?.phase===1?-964:siteX(1),p.name+' • '+p.goal,'Работа каменщика',()=>{if(p.task?.phase===1&&at(p.x))p.task.work+=.75},'Груз поступит на склад после доставки','hammer')
 }
 if(G.stock.wood<1)return supplies('wood');
 if(G.stock.rock<4)return supplies('rock');
 let helper=G.people.find(a=>a.role==='free'&&!a.task&&!a.tutor&&!a.student);
 if(!helper)return order(null,'Нужен помощник','Освободить жителя',()=>openTab('folk'),'Временно снимите одного с работы','people');
 return order(siteX(1),'Инструмент для мастера','Выдать зубило',issueChisel,helper.name+' • 4 камня и дерево','hammer')
 }
 if(!G.shared){
 if(G.stock.bread<2)return supplies('bread');
 return order(site('house').x,'Общий стол во дворе','Разделить хлеб',share,'Два хлеба на всю семью','wheat')
 }
 return jobGoal(site('temple'))
 }
 if(count()&&!G.provisioned&&(!a||a.retreat)){
 for(let t of ['house','mill','bake']){
 let s=site(t);if(!s.l)return jobGoal(s);
 if(t==='house'&&!G.harvested)return supplies('grain');
 if(t==='mill'&&!G.milled)return supplies('flour')
 }
 if(!G.baked)return supplies('bread');
 if(!G.sold)return saleGoal();
 if(!G.farmer&&!held('farm')){
 if(G.stock.coin<3)return saleGoal();
 let p=G.people.find(a=>a.role==='free');
 if(p)return order(p.home===1?siteX(1):siteX(10),'Дайте работу • '+p.name,'Оснастить земледельца',()=>{if(hire(p,'farm'))G.farmer=true},'3 монеты • другие занятия в книге','people')
 }
 G.provisioned=true
 }
 if(G.free)return order(null,'Иерусалим • свободный город','Открыть книгу',()=>openTab('city'),'Новые семьи, мастерские и дозоры','book');
 if(!count()&&!G.walls[0].job)return jobGoal(G.walls[0]);
 if(G.level>=4&&G.families<2)return familyGoal();
 if(G.level>=5&&!held('guard')&&!G.trainedGuard){
 let p=G.people.find(a=>a.role==='free');
 if(p){if(G.stock.coin<5)return saleGoal();return order(siteX(p.home),'Нужен дозорный','Обучить стражника',()=>hire(p,'guard'),'5 монет • наблюдение за дорогой','shield')}
 }
 if(G.level>=4&&!G.vintage&&G.level<7)return supplies('grape');
 if(G.level===7)return order(site('temple').x,'Посвящение стены','Начать шествие',()=>{G.parade=.01;G.r.v=0;G.r.aim=null;G.hour=17.4},'Два хора • Неем. 12','lamp');
 let next=G.walls[G.focus];
 if(!next||next.l)next=[0,2,4,1,3,5,6,7,8,9,10,11].map(i=>G.walls[i]).find(s=>!s.l);
 return jobGoal(next)
}
function localOptions(){
 let list=[];
 if(G.nightTrip>=0||G.parade||G.task||G.haul)return list;
 if(G.delivery!=null)return [['Вернуть заказ',textCost(wants[G.delivery][2]),()=>unloadWagon(true)]];
 if(G.esc){
 let e=G.esc;
 list.push([e.wait?'За мной':'Подождать','Семья на дороге',()=>{e.wait=!e.wait;e.gather=false}],['Собраться','Подойти ко всаднику',()=>{e.wait=false;e.gather=true}])
 }
 stops.forEach((s,i)=>{if(roadOpen(i)&&at(s.x)&&!G.pack&&!G.esc){let a=roadOrder(i);list.push([a.verb,a.hint,a.fn])}});
 for(let s of [...G.country.filter(unlocked),...G.plots,...G.walls]){
 if(!at(s.x,90))continue;
 let t=s.t;
 if(t==='family'&&!s.done&&!G.esc)list.push(['За мной',s.name+(s.id===7?' · дерево ×2':s.id===9?' · вода ×2':''),()=>escort(s)]);
 if(s.l&&recipes[t]&&!G.pack)list.push([recipes[t][3],(textCost(recipes[t][1])||s.name||titleOf(s))+' → '+textCost(product(s,best('store'))),()=>harvest(s)]);
 if(t==='market'&&G.level>=2)list.push(['Дорожные заказы','Отвезти припасы и наладить связи',()=>openTab('routes')]);
 if(t==='market'&&G.level>=2)list.push(['Продать товары','Местные торговцы',()=>openTab('sell')]);
 if(s.job)list.push([titleOf(s),jobGoal(s).verb+' • '+Math.floor(s.job.progress*100)+'%',()=>doOrder(jobGoal(s))]);
 else if(available(s)&&t!=='family')list.push([(s.l?'Улучшить · ':'')+titleOf(s),textCost(priceOf(s)),()=>choose(s)]);
 if(!s.wall&&t===''&&G.level>=2)list.push(['Занять свободный двор','Выбор места',()=>openTab('city')]);
 }
 return list
}
function choose(s,t){
 if(!available(s,t||s.t))return;
 G.manual={kind:s.wall?'wall':'plot',id:s.id,t:t||s.t,target:s.l+1};
 if(!s.wall&&!s.t)G.plan={id:s.id,t};if(s.wall)G.focus=s.id;
 go(command().x)
}

// Public works on the road. No reservations outside G: a sale always lives
// in exactly one of stock, outbound load, returning purse or the market chest.
const stops=[
 {x:-1214,label:'Западный огонь',cover:'Запад',icon:'lamp'},
 {x:116,label:'Огонь на холме',cover:'Средняя стена',icon:'lamp'},
 {x:1390,label:'Восточный огонь',cover:'Восток',icon:'lamp'},
 {x:-194,label:'Караванный двор',icon:'coin'},
 {x:-737,label:'Стойка инструментов',icon:'hammer'},
 {x:975,label:'Восточный дозор',icon:'shield'}
];
const kits=['farm','build','carry','cut','saw','mill','bake','vine','cart','guard','chief'];
function roadState(){
 G.fires??=[0,0,0];G.tool??='build';G.shipKey??='grain';
 G.trader??={x:stops[3].x,dir:-1,stride:0,phase:'idle',purse:0,box:0,repeat:false}
}
function roadOpen(i){return count()>0&&G.nightTrip<0&&(i!==5||G.level>=5)}
function sector(x){return x<-510?0:x>690?2:1}
function lightCost(i){return G.fires[i]?{oil:2}:{wood:2}}
function lightPost(i){
 if(!roadOpen(i)||!at(stops[i].x)||G.fires[i]>=2)return;
 let v=lightCost(i);if(lack(v)){notify('Не хватает • '+goods[lack(v)]);return}
 paid(v);G.fires[i]++;G.spark={t:G.time,x:stops[i].x};cue('fire',stops[i].x);
 notify(stops[i].label+(G.fires[i]===1?' • виден с дороги':' • двойной дозор'),true)
}
const exportsList=['grain','grape','raisin','oil','bread','brick'];
const reserve=k=>k==='bread'?6:k==='grain'?4:2;
function tripQuote(k){
 let n=Math.min(4,Math.max(0,G.stock[k]-reserve(k)));
 return {k,n,amount:n*(unit(k)+1)}
}
function sendCart(manual=false){
 let t=G.trader;if(t.phase!=='idle'||G.alert&&!G.alert.retreat)return;
 let load=tripQuote(G.shipKey);
 if(!load.n){if(manual)notify('Нужны излишки • '+goods[load.k]);return}
 add({[load.k]:-load.n});
 t.load=load;t.phase='out';t.dir=-1;t.purse=0;
 if(manual)notify('Обоз идёт к западным воротам.',true)
}
function takePurse(){
 let t=G.trader;if(!t.box||!at(stops[3].x))return;
 let n=t.box;t.box=0;add({coin:n});G.sold+=n;G.spark={t:G.time,x:t.x,coins:true};
 cue('pay',G.r.x);notify('Выручка за обоз • +'+n+' мон.',true)
}
function roadStep(dt){
 roadState();
 let t=G.trader;
 if(t.phase==='idle'){
 t.moving=false;
 if(t.box&&at(stops[3].x,34))takePurse();
 if(t.repeat&&G.time>(t.next||0)&&G.hour>5&&G.hour<19&&!t.box){sendCart();t.next=G.time+3}
 return
 }
 let alert=G.alert&&!G.alert.retreat;
 if(alert&&G.alert.actions.includes(5)){t.moving=false;t.shelter=true;return}
 t.shelter=false;
 if(t.phase==='sell'){
 t.moving=false;t.wait-=dt;
 if(t.wait<=0){t.purse=t.load.amount;t.load=null;t.phase='back';t.dir=1;cue('pay',t.x)}
 return
 }
 let to=t.phase==='out'?-1118:stops[3].x;
 let speed=74+held('cart')*12+G.fires[0]*9+(built(9)?17:0);
 let ds=Math.min(Math.abs(t.x-to),dt*speed*(alert?.45:1));
 let wheel=Math.floor(t.stride/82);t.moving=true;t.stride+=ds;t.x+=ds*t.dir;
 if(Math.floor(t.stride/82)!==wheel)cue('wheel',t.x,.52);
 if(Math.abs(t.x-to)<.01){
 t.x=to;t.moving=false;
 if(t.phase==='out'){t.phase='sell';t.wait=1.6}
 else{t.phase='idle';t.box+=t.purse;t.purse=0;t.next=G.time+6;notify('Купец вернулся. Заберите монеты на рынке.',true)}
 }
}
function routeStop(i){
 G.roadPin=i;G.manual=null;G.plan='';go(stops[i].x)
}
function roadOrder(i){
 roadState();
 let s=stops[i],t=G.trader,k=i===5?'guard':G.tool;
 let make=(v,tip,fn,cost)=>({...order(s.x,s.label,v,()=>{G.roadPin=null;G.invite=false;G.roam=false;fn()},tip,s.icon),cost,road:i});
 let guide=()=>openTab('road');
 if(i<3){
 let n=G.fires[i],c=lightCost(i);
 if(n===2)return make('Осмотреть огни',s.cover+' • полная защита поста',guide);
 if(lack(c))return make('Найти припасы','Нужно • '+textCost(c),()=>{G.manual=null;let src=G.country.find(p=>recipes[p.t]?.[2][lack(c)]&&unlocked(p));if(src){G.manual={kind:'trip',id:src.id};go(src.x)}},c);
 return make(n?'Разжечь сильнее':'Зажечь огонь',textCost(c)+' • +1 к дозору',()=>lightPost(i),c)
 }
 if(i===3){
 if(t.box)return make('Забрать выручку','+'+t.box+' мон.',takePurse);
 let o=tripQuote(G.shipKey);
 if(t.phase!=='idle'||!o.n)return make('Торговый путь',t.phase==='idle'?'Выберите товар':'Обоз в пути',guide);
 return make('Отправить обоз',goods[o.k]+' ×'+o.n+' → '+o.amount+' мон.',()=>sendCart(true),{[o.k]:o.n})
 }
 let a=G.people.find(a=>a.role==='free'&&!a.task&&!a.tutor&&!a.student&&!a.arriving);
 if(!a||G.stock.coin<fee(k))return make('Выбрать работника',!a?'Нет свободных рук':'Нужно '+fee(k)+' мон.',guide);
 return make('Выдать инструмент',roles[k]+' • '+fee(k)+' мон.',()=>{
 if(hire(a,k)){a.equip=s.x;a.goal='Идёт за инструментом';G.spark={x:s.x,t:G.time};cue('timber',s.x);say(a,'За инструментом!')}
 },{coin:fee(k)})
}
function streetOrder(q){
 if(G.r.aim!=null||G.task||G.esc||G.haul||G.pack||G.delivery!=null||G.nightTrip>=0||G.parade||G.alert&&!G.alert.retreat||!G.era||!count())return q;
 if(G.roadPin!=null)return q;
 if(G.manual||q.x!=null&&at(q.x)||!G.roam)return q;
 let i=stops.findIndex((s,i)=>roadOpen(i)&&at(s.x));
 if(i>=0)return roadOrder(i);
 let v=nearest(G.r.x,[...G.country.filter(unlocked),...G.plots,...G.walls].filter(s=>at(s.x)&&(
 s.job||s.l&&recipes[s.t]||s.t==='family'&&!s.done||!s.l&&available(s))));
 if(!v)return q;
 if(v.job||!v.l)return jobGoal(v);
 if(v.t==='family')return order(v.x,v.name,'За мной',()=>escort(v),'Помогите вернуться домой','people');
 let z=recipes[v.t],missing=lack(z[1]);
 if(missing)return supplies(missing);
 return order(v.x,titleOf(v),z[3],()=>harvest(v),textCost(product(v,best('store'))),'wheat')
}
