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
 return order(s.x,title+' · '+Math.floor(100*j.progress)+'%',j.delivered?'Помочь строить':'Идёт доставка',()=>j.delivered?helpBuild(s):notify('Нажмите на часы слева вверху, чтобы ускорить время.'),j.delivered?'Каждое нажатие ускоряет работу':j.worker>=0?G.people[j.worker].name+' в пути':'Рабочие готовятся','hammer')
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
 if(e.wait||Math.abs(e.x-G.r.x)>180)return order(e.x,'Семья отстала','За мной',()=>{e.wait=false;e.gather=true;go(e.base)},'Подождите людей у дороги','people');
 return order(e.base,'Проводите семью к воротам','Собраться',()=>{e.gather=true;e.wait=false},'Следите за расстоянием до семьи','people')
 }
 let s=nearest(G.r.x,G.country.filter(b=>b.t==='family'&&!b.done&&unlocked(b)));
 if(!s)return null;
 if(s.id===7&&G.stock.wood<2)return supplies('wood');
 if(s.id===9&&G.stock.water<2)return supplies('water');
 return order(s.x,s.name,s.id===7?'Починить и повести':s.id===9?'Напоить и повести':'За мной',()=>escort(s),s.id===7?'Дерево ×2':s.id===9?'Вода ×2':'Возвращение бесплатно','people')
}
function command(){
 let r=G.r,a=G.alert;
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
 for(let t of ['house','mill','bake']){
 let s=site(t);if(!s.l)return jobGoal(s);
 if(t==='house'&&!G.harvested)return supplies('grain');
 if(t==='mill'&&!G.milled)return supplies('flour')
 }
 if(!G.shared||!G.baked){
 if(G.stock.bread<2||!G.baked)return supplies('bread');
 return order(site('house').x,'Хлеб для вернувшихся','Поделиться',share,'Два хлеба на общий стол','wheat')
 }
 if(!G.sold)return saleGoal();
 if(!G.hired){
 if(G.stock.coin<3)return saleGoal();
 let p=G.people.find(a=>a.role==='free');
 if(p)return order(p.home===1?siteX(1):siteX(10),'Дайте работу • '+p.name,'Нанять земледельца',()=>hire(p,'farm'),'3 монеты • другие занятия в книге','people')
 }
 return jobGoal(site('temple'))
 }
 if(G.free)return order(null,'Иерусалим • свободный город','Открыть книгу',()=>openTab('city'),'Новые семьи, мастерские и дозоры','book');
 if(a&&!a.retreat&&protection()<a.need){
 let i=[0,4,1,2,6,3,5].find(readySignal);
 if(i===undefined&&!at(a.x,100))return order(a.x,'Дозор • '+protection()+' / '+a.need,'К пролому',()=>openTab('watch'),'Поспешите к знаку трубы','shield');
 if(i!=null)return order(null,'Дозор • '+protection()+' / '+a.need,signals[i][0],()=>signal(i),textCost(signals[i][1])||'Подготовьтесь к тревоге','shield')
 }
 if(!count()&&!best('cut'))return jobGoal(site('cut'));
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
