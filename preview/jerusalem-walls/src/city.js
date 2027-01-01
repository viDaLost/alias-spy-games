let G,drive=0,dirty=true;
const textCost=o=>Object.entries(o||{}).map(([k,v])=>goods[k]+' ×'+v).join(' · ');
const add=(o,m=1)=>{for(let k in o)G.stock[k]+=o[k]*m;dirty=true};
const lack=o=>Object.keys(o).find(k=>G.stock[k]<o[k]);
const paid=o=>{if(lack(o))return false;add(o,-1);return true};
const at=(x,d=44)=>Math.abs(G.r.x-x)<d;
const count=()=>G.walls.filter(w=>w.l).length;
const built=i=>G.walls[i].l;
const unlocked=s=>s.stage<=G.level&&(!['rubble','salvage'].includes(s.t)||G.level<3);
const site=t=>G.plots.find(s=>s.t===t&&s.l)||G.plots.find(s=>s.t===t);
const best=t=>Math.max(0,...G.plots.filter(s=>s.t===t).map(s=>s.l));
const nearest=(x,a)=>a.reduce((b,v)=>!b||Math.abs(x-v.x)<Math.abs(x-b.x)?v:b,null);
const held=t=>G.people.filter(a=>a.role===t).length;
const records=()=>[...G.walls,...G.plots];
const projects=()=>records().filter(s=>s.job);
const deposits=()=>[{x:siteX(1)},...G.plots.filter(s=>s.l&&['house','market','store'].includes(s.t)),...G.walls.filter(w=>w.l&&[0,11].includes(w.id))];
const homeBase=x=>nearest(x,deposits()).x;
const titleOf=s=>s.wall?zones[s.id][0]:s.t?forms[s.t]?.[0]||s.name:'Свободный двор';
const notify=(t,log=false)=>{G.tip=t;G.until=G.time+3.4;dirty=true;if(log){G.log.unshift('День '+G.day+' · '+t);G.log.length=Math.min(48,G.log.length)}};
const learn=i=>{if(!G.seen.includes(i)){G.seen.push(i);if(G.coach)G.hints.push(i);dirty=true}};
const localName=i=>names[(i+(G.era?7:0))%names.length];
function personIn(x,role,home){
 let i=G.people.length;
 G.people.push({i,x,to:x,v:0,dir:i%2?1:-1,act:'idle',stride:i*4,role,home,age:role==='child'?9:role==='elder'?66:21+i*7%27,
 name:localName(i),color:paints[i%7],goal:'У двора',task:null,skill:0,fatigue:i%5,rest:0,think:0,pack:'',feed:true,words:'',until:0})
}
function fresh(coach=true){
 drive=0;dirty=true;
 G={id:1,era:0,level:1,day:1,time:0,hour:7.8,coach,seen:[],hints:[],stock:Object.fromEntries(Object.keys(goods).map(k=>[k,0])),sold:0,gifts:0,log:[],
 r:{stamina:100,x:-1162,cam:-1162,v:0,dir:-1,aim:null,held:0},pack:null,people:[],families:0,esc:null,task:null,focus:-1,plan:'',auto:false,nightTrip:-1,
 plots:['','house','mill','bake','market','temple','cut','saw','kiln','well','',''].map((t,i)=>({x:siteX(i)+(t?22:0),id:i,t,l:['market','well'].includes(t)?1:0})),
 walls:zones.map((z,id)=>({x:siteX(id),wall:true,id,l:0})),country:rural.map(([x,t,name,stage],id)=>({x,t,name,stage,id,l:1})),guarded:0,scare:0,alert:null,nextAlarm:0,carriage:0,commission:0,route:0,stories:[],jobs:0,speed:1};
 roadState();G.opening=1;add({coin:5,wood:12,rock:8,water:10,bread:8,straw:2});
 personIn(-900,'build',1);personIn(-807,'carry',1);
 learn(0);notify('Найдите семью за воротами Долины',true)
}
function restore(v){
 G=JSON.parse(JSON.stringify(v));roadState();drive=0;dirty=true;normaliseRoad();
}
const maxLevel=s=>s.wall?2:s.t==='temple'?1:s.t==='bake'?4:3;
function priceOf(s,t=s.t){
 if(s.l)return s.wall?{beam:2,block:3}:{brick:2*s.l,beam:s.l+1};
 return s.wall?zones[s.id][4]:forms[t][2]
}
function available(s,t=s.t){
 if(!G.era&&t==='house'&&s.id!==1&&!best('house'))return false;
 if(!s.t&&!s.wall&&G.plots.includes(s)&&G.level<2)return false;
 if(t==='temple'&&!(G.hammer&&G.shared&&G.salvaged))return false;
 return (s.wall||G.plots.includes(s))&&!s.job&&s.l<maxLevel(s)&&G.nightTrip<0&&!G.parade&&(s.wall?G.era&&G.level>=3:t&&G.level>=forms[t][1]&&(t!=='house'||G.families))
}
function commit(s,t=s.t){
 if(!available(s,t))return false;
 let cost=priceOf(s,t);
 if(!paid(cost)){notify('Не хватает • '+goods[lack(cost)]);return false}
 if(!s.wall)s.t=t;
 s.job={progress:0,cargo:cost,from:homeBase(s.x),worker:-1,loaded:false,delivered:false};
 G.plan='';G.jobs++;notify(titleOf(s)+' • припасы выделены',true);return true
}
function finish(s){
 let worker=G.people[s.job?.worker];
 if(worker?.task?.build&&worker.task.site===s.id&&worker.task.wall===!!s.wall){worker.task=null;worker.pack='';worker.transfer=null}
 for(let a of G.people)if(a.relay?.site===s.id&&a.relay.wall===!!s.wall)releaseRelay(a);
 delete s.job;s.l++;
 if(s.wall){G.focus=-1;if(s.l===1)notify(zones[s.id][0]+' • '+zones[s.id][2],true);else notify('Дозор усилен • '+titleOf(s),true)}
 else notify(titleOf(s)+' • ступень '+s.l,true);
 progress()
}
function progress(){
 if(!G.era&&G.level===1&&best('house')){G.level=2;learn(10)}
 if(G.level===2&&G.shared&&G.hammer)learn(11);
 if(!G.era&&best('temple')){
 if(G.delivery!=null)unloadWagon(true);
 G.era=1;G.nightTrip=0;G.hour=22;G.level=3;G.story=1;G.day=1;
 normaliseRoad(true);learn(4);
 G.people.forEach((a,i)=>{a.name=names[(i+7)%names.length];a.words='';a.until=0});
 notify('Спустя поколения • Неемия в Иерусалиме',true)
 }
 if(G.nightTrip>=0)return;
 if(count()>=1&&G.level===3){G.level=4;G.hour=19.65;raiseAlarm(true)}
 if(count()>=3&&G.level===4){G.level=5;learn(7);G.nextAlarm=G.time+10}
 if(count()>=6&&G.level===5){G.level=6;learn(8)}
 if(count()===12&&G.level===6){G.level=7;learn(9);G.alert=null;G.auto=false}
}
function inspect(){
 if(G.nightTrip<0)return;
 G.story=0;notify(['Проезд открыт. Впереди сгоревшие ворота.','Створки выгорели. К водоёму ведёт лощина.','Дальше не проехать. Возвращаемся.','У ворот собрались мастера.'][G.nightTrip],true);
 G.nightTrip++;normaliseRoad(true);dirty=true;
 if(G.nightTrip===4){
 G.nightTrip=-1;normaliseRoad(true);G.hour=6.9;learn(5);notify('Семьи договорились восстанавливать стену вместе',true)
 }
}
function go(x){
 G.r.aim=Number.isFinite(x)?clamp(x,roadMin,limitRoad()):null;if(G.r.aim!=null&&at(G.r.aim,.3))G.r.aim=null;dirty=true
}
// Wait on the far side of the fire, facing the approaching rider. These
// coordinates are shared by the road scene and the simulation at pickup.
const caravanLine=(s,i)=>s.x+(s.x<0?-1:1)*(19+23*i);
function escort(s){
 if(G.delivery!=null||s.t!=='family'||s.done||!unlocked(s)||G.esc||G.nightTrip>=0)return;
 if(s.id===7&&!paid({wood:2}))return notify('Для повозки нужны 2 дерева');
 if(s.id===9&&!paid({water:2}))return notify('Семья просит 2 меры воды');
 let dir=s.x<0?1:-1;
 G.esc={id:s.id,x:caravanLine(s,0),wait:false,dir,base:s.x<0?siteX(0):siteX(11),v:0,stride:0,
 members:[0,1,2,3].map(i=>({x:caravanLine(s,i),v:0,dir,stride:i*8}))};
 G.manual=null;G.hints=[];
 if(!G.families&&!drive&&(G.r.aim==null||Math.abs(G.r.aim-s.x)<50)){G.r.aim=null;G.r.v=0;G.esc.depart=G.time+1.35}
 else if(!G.families&&drive<0)G.esc.manualArrival=true
 notify('Мы с вами!  •  Четверо идут в город',true);cue('pay',s.x,.9,3)
}
function follow(dt){
 let r=G.r;
 if(!G.esc&&!G.families&&!G.pack&&!G.task&&at(G.country[4].x,32))escort(G.country[4]);
 let e=G.esc;if(!e)return;
 if(e.manualArrival&&!drive){e.manualArrival=false;if(at(G.country[e.id].x,80)&&r.aim==null)e.depart=G.time+.65}
 if(e.depart&&(drive||e.wait||r.aim!=null))e.depart=0;
 if(e.depart&&G.time>=e.depart){e.depart=0;go(e.base)}
 let sign=G.country[e.id].x<0?1:-1;
 if((r.x-e.base)*sign>=-10)e.enter=true;
 if(e.wait)e.enter=false;
 let dest=e.enter?e.base:r.x-sign*52,d=dest-e.x;
 if(e.gather&&Math.abs(d)<20)e.gather=false;
 let speed=e.gather||Math.abs(d)>102?115:e.id===7?75:89;
 walk(e,e.wait?e.x:dest,speed,dt);
 e.members??=Array.from({length:4},(_,i)=>({x:e.x-22*i*sign,v:0,dir:sign,stride:i*8}));
 for(let i=0;i<4;i++){
 let a=e.members[i];
 walk(a,e.wait?a.x:clamp(e.x-sign*23*i,roadMin,roadMax),speed+6+i*2,dt)
 }
 if(!e.wait&&e.enter&&e.members.every(m=>Math.abs(m.x-e.base)<80)){
 G.country[e.id].done=true;G.families++;
 let home=G.families===1?1:e.x<0?3:10;
 for(let j=0;j<4;j++){
 let m=e.members[j];personIn(m.x,j<2?'free':j===2?'child':'elder',home);
 Object.assign(G.people.at(-1),{traveller:j,age:[47,34,8,66][j],color:paints[6-j],dir:m.dir,stride:m.stride,v:m.v,lane:m.lane,laneY:m.laneY,arriving:true})
 }
 G.esc=null;G.hints=[];notify('Все четверо у ворот. Им нужен дом.',true);learn(1);
 if(G.families===1&&!drive&&Math.abs(r.x-e.base)<90)go(G.plots[1].x)
 }
}
function limitRoad(){return G.nightTrip===3?siteX(2):roadMax}
function cameraLimits(w=W||550){
 let hi=limitRoad(),border=clamp(w/2-92,0,Math.max(0,(hi-roadMin)/2-1));
 return [roadMin+border,hi-border]
}
function normaliseRoad(reset=false){
 let r=G.r,hi=limitRoad(),before=r.x;
 r.x=clamp(Number.isFinite(r.x)?r.x:siteX(0),roadMin,hi);
 if(!Number.isFinite(r.v)||r.x!==before||r.x===hi&&r.v>0||r.x===roadMin&&r.v<0)r.v=0;
 if(!Number.isFinite(r.aim)||r.aim>hi||r.aim<roadMin||Math.abs(r.x-r.aim)<.2||reset)r.aim=null;
 if(reset){r.v=0;r.held=0;r.turn=0;drive=0}
 delete r.track;delete G.track;
 let [l,h]=cameraLimits();
 if(!Number.isFinite(r.cam)||Math.abs(r.x-r.cam)>Math.max(1,(W||550)/2-40)||reset){r.cam=r.x;r.lead=r.camV=0}
 r.cam=clamp(r.cam,l,h);
 if(!Number.isFinite(r.camV))r.camV=0
}
function walk(a,x,speed,dt){
 let d=x-a.x;a.to=x;
 let v=Math.sign(d)*Math.min(speed,Math.sqrt(Math.abs(d)*510));
 a.v+=clamp(v-a.v,-dt*280,dt*280);
 let step=a.v*dt;if(Math.abs(d)<.15||a.v*d>0&&Math.abs(step)>=Math.abs(d)){step=d;a.v=0}
 a.x+=step;a.stride+=Math.abs(step);a.moving=Math.abs(step)>.008;if(a.moving)a.dir=Math.sign(step);
 return Math.abs(a.x-x)<2
}
function ride(dt){
 let r=G.r,before=r.v;
 let hi=limitRoad();if(!Number.isFinite(r.cam)||r.x>hi||r.x<roadMin||r.aim!=null&&(!Number.isFinite(r.aim)||r.aim>hi||r.aim<roadMin))normaliseRoad();
 let was=r.x;
 if(r.x>=hi&&r.v>0||r.x<=roadMin&&r.v<0)r.v=0;
 if(drive){r.aim=null;G.roam=true;G.roadPin=null}
 r.stamina??=100;
 if(r.stamina<=1)r.winded=true;
 if(r.stamina>35)r.winded=false;
 let gap=r.aim==null?0:r.aim-r.x,sign=drive||Math.sign(gap);
 if(r.aim!=null&&Math.abs(gap)<.12){r.x=r.aim;r.aim=null;r.v=0;sign=drive;dirty=true}
 if(sign>0&&r.x>=hi||sign<0&&r.x<=roadMin){sign=0;r.aim=null}
 r.held=sign?r.held+dt:0;
 let sprint=r.aim!=null||r.boost||r.held>1.8;
 let velocity=sign*(sprint&&(!r.winded||r.aim!=null)?119:67);
 if(r.aim!=null)velocity=sign*Math.min(Math.abs(velocity),Math.sqrt(674*Math.abs(gap)));
 let e=G.esc;
 if(e&&!e.enter&&!e.wait&&sign===Math.sign(e.base-G.country[e.id].x)&&sign*(r.x-e.x)>40)velocity=sign*Math.min(Math.abs(velocity),e.id===7?69:94);
 if(G.nightTrip===3&&velocity>0&&r.x>=siteX(2)){r.aim=null;velocity=0}
 let braking=velocity*r.v<=0||Math.abs(velocity)<Math.abs(r.v);
 r.braking=braking&&Math.abs(r.v)>14;
 let rate=braking?445:280;
 r.v+=clamp(velocity-r.v,-dt*rate,dt*rate);
 r.lean=(r.lean||0)*Math.exp(-dt*9)+(r.v-before)*r.dir*.024;
 r.x=clamp(r.x+r.v*dt,roadMin,hi);
 r.turn=Math.max(0,(r.turn||0)-dt);
 if(Math.abs(r.v)>1&&r.dir!==Math.sign(r.v)){r.dir=Math.sign(r.v);r.turn=.203;r.held=0}
 if(r.aim!=null&&(r.aim-r.x)*gap<=0){r.x=r.aim;r.aim=null;r.v=0;dirty=true}
 if(r.x===hi||r.x===roadMin){r.v=0;r.aim=null;r.held=0;if(was!==r.x)notify('Тропа кончается. Поверните к городу.')}
 let travel=Math.abs(r.x-was);r.actual=dt?(r.x-was)/dt:0;r.distance=(r.distance||0)+travel;
 r.restTime=travel?0:(r.restTime||0)+dt;
 let pasture=Math.abs(r.x)>1350||at(site('well').x,86);
 r.graze=clamp((r.graze||0)+((pasture&&r.restTime>1.25&&!G.alert&&!G.task)?1.7:-5)*dt,0,1);
 if(travel&&Math.abs(r.actual)>85)r.stamina=Math.max(0,r.stamina-travel*(drive?.032:.009));
 else r.stamina=Math.min(100,r.stamina+dt*(travel?5:r.graze>.8?41:15));
 gait(r,travel,dt);
 let width=W||550,[left,right]=cameraLimits(width);
 let lead=clamp(r.actual*.36,-width*.145,width*.145);
 if(G.alert&&at(G.alert.x,92)&&width<455)lead+=G.alert.side*Math.min(width*.235,85);
 if(!G.families&&!G.esc&&at(G.country[4].x,200)&&width<405)lead-=Math.min(width*.19,60);
 r.lead=(r.lead||0)+(lead-(r.lead||0))*(1-Math.exp(-dt*5));
 // Analytic critically damped spring, independent of display refresh rate.
 let goal=clamp(r.x+r.lead,left,right),error=r.cam-goal;
 let c=(r.camV||0)+error*10,k=Math.exp(-10*dt);
 r.cam=clamp(goal+(error+c*dt)*k,left,right);
 r.camV=((r.camV||0)-10*c*dt)*k;
 if(G.pack&&deposits().some(v=>at(v.x,40))){
 let load=G.pack;G.pack=null;deliver(load)
 }
}
function product(s,cart=0){
 let out={...recipes[s.t][2]},boost=s.l-1+cart;
 for(let k in out)out[k]+=boost;
 if(s.t==='vine'&&G.missions?.includes(2))out.grape+=2;
 if(s.t==='field'&&G.relief)out.grain+=3;
 if(s.t==='bake'&&built(3))out.bread+=3;
 if(s.t==='cut'&&built(6))out.block+=2;
 if(s.t==='clay'&&built(1))out.clay+=3;
 if(s.t==='well'&&built(2))out.water+=4;
 if(s.t==='vine'&&built(10))out.grape+=3;
 if(s.t==='field'&&built(10))out.grain+=3;
 return out
}
function deliver(load){
 if(G.recovering){G.salvaged=true;G.recovering=false}
 if(load.grain)G.harvested=true;if(load.flour)G.milled=true;if(load.grape)G.vintage=true;add(load);notify('На складе • '+textCost(load));
 if(load.raisin&&built(8))sell('raisin',Math.min(2,load.raisin));
 if(load.bread){G.baked=true;learn(3)}
}
function harvest(s){
 if(G.delivery!=null||G.pack||G.task||!s.l||s.stage&&!unlocked(s)||G.nightTrip>=0)return;
 let recipe=recipes[s.t];if(!recipe||!paid(recipe[1]))return notify('Нужно • '+textCost(recipe?.[1]));
 G.task={x:s.x,t:1.55,load:product(s,best('store')),type:s.t};if(s.t==='rubble'&&!G.salvaged){G.task.load={rock:9,beam:2};G.recovering=true}G.r.v=0;G.r.aim=null;notify(recipe[3]+'…')
}
const unit=k=>price[k]+Number(!!built(4))+Math.max(0,best('market')-1);
function sell(k,n){
 if(!price[k]||n<=0||!paid({[k]:n}))return;
 let coins=unit(k)*n;add({coin:coins});G.sold+=coins;notify('Продано • '+goods[k]+'   +'+coins+' мон.',true)
}
function share(){
 if(G.table&&G.table.until>G.time)return notify('Стол уже накрыт');
 if(G.alert||G.nightTrip>=0)return notify('Соберёмся во дворе, когда дорога будет свободна');
 if(!paid({bread:2}))return notify('Нужны два хлеба');
 G.gifts++;G.shared=true;
 // Distribute the loaves once. The rest and bond belong to the people
 // who actually reach the courtyard, not to the render or the save.
 let here=site('house'),x=(here?.l?here.x:siteX(1))-127;
 let visitors=G.people.filter(p=>!p.task&&!p.arriving&&!p.tutor&&!p.student&&p.equip==null&&
  !['guard','build','cart','chief','carry'].includes(p.role)&&Math.abs(p.x-x)<398);
 visitors.sort((a,b)=>Number(a.feed)-Number(b.feed)||Math.abs(a.x-x)-Math.abs(b.x-x));
 let group=visitors.slice(0,4).sort((a,b)=>a.x-b.x);
 G.table={x,at:G.time,until:G.time+11,guests:group.map(p=>p.i),met:[]};
 for(let p of G.people)if(!p.feed||p.role==='free'||p.role==='elder')p.feed=true;
 notify('Хлеб разделили во дворе',true);progress()
}
const atTable=a=>G.table?.guests.includes(a.i)&&a.act==='dine'&&!a.moving;
function gatherForBread(a,dt,speed){
 let table=G.table,index=table.guests.indexOf(a.i);
 if(index<0||a.task||a.equip!=null||a.student||a.tutor||G.alert||G.nightTrip>=0)return false;
 let gap=[0,0,19,29,43][table.guests.length],x=table.x-gap+(table.guests.length===2?38:29)*index;
 a.goal='Идёт к общему столу';a.act='listen';
 if(walk(a,x,speed,dt)){
  a.dir=x>table.x?-1:1;a.goal='Делит хлеб с семьёй';a.act='dine';
  if(!table.met.includes(a.i)){
   for(let id of table.met)if(atTable(G.people[id]))bond(a,G.people[id]);
   a.fatigue=Math.max(0,a.fatigue-6);
   table.met.push(a.i);
   say(a,['Хлеб ещё тёплый','Иди к нам!','Спасибо за хлеб','Хватит всем'][table.met.length-1],2);
   cue('people',x,.47)
  }
 }
 return true
}
const fee=k=>({free:0,chief:8,cart:6,guard:5})[k]??3;
const jobLevel=k=>['farm','mill','bake','carry','build','free'].includes(k)?2:['cut','saw','kiln'].includes(k)?3:['cart','vine'].includes(k)?4:k==='guard'?5:6;
function hire(a,k){
 if(!a||a.student||a.tutor||['elder','child'].includes(a.role)||a.task||k===a.role||jobLevel(k)>G.level||!paid({coin:fee(k)}))return false;
 if(a.relay)releaseRelay(a);
 if(k==='guard')G.trainedGuard=true;a.role=k;a.equip=homeBase(a.x);a.skill=0;a.think=0;a.rest=0;a.pack='';a.goal='Ищет работу';G.hired=true;notify(a.name+' • '+roles[k],true);return true
}
function helpBuild(s){
 let j=s.job;if(!j)return;
 if(!j.delivered){
 if(at(s.x,64)&&j.worker!==-1&&j.worker!==-2){
 if(!j.cleared){j.cleared=true;j.progress=.135;cue('timber',s.x);notify('Двор расчищен. По прибытии груза можно сразу ставить леса.')}
 return
 }
 if(j.worker<0&&!G.pack&&!G.haul&&at(j.from)){j.loaded=true;G.haul={wall:s.wall||false,id:s.id};j.worker=-2;notify('Доставьте материалы на площадку')}
 return
 }
 G.strike={x:s.x,t:G.time};cue('chisel',s.x,.8);j.progress=Math.min(1,j.progress+.19);if(j.progress>=1)finish(s)
}
function haulSite(){return G.haul&&(G.haul.wall?G.walls:G.plots)[G.haul.id]}
function bestWorker(s){
 return nearest(s.x,G.people.filter(a=>!a.task&&!(a.hold>G.time)&&!a.student&&!a.tutor&&!(G.alert&&!G.alert.retreat&&G.alert.actions.includes(0)&&a.role==='build')&&['build','chief','guard','carry','cart'].includes(a.role)&&!(a.role==='guard'&&G.alert)))
}
function commission(){
 if(G.level<6||!G.auto||!held('chief')||projects().length>=2)return;
 let w=G.walls.find(w=>!w.l&&!w.job&&!lack(priceOf(w)));if(w)commit(w)
}

// Caravans make offers at the market. Each consignment occupies both saddle bags.
const wants=[
 ['Путники у родника',-1760,{bread:2,water:1},{coin:6,wood:4},'Место отдыха для носильщиков. По грунту идут быстрее.'],
 ['Плотники на востоке',1660,{grain:3,water:2},{beam:5,coin:4},'Соседи научат быстро собирать леса. Стройки ускорятся.'],
 ['Сборщики маслин',-2170,{raisin:2,brick:2},{oil:8,coin:9},'Общий погреб добавит две меры к урожаю винограда.'],
 ['Дозор на холме',2420,{oil:3,bread:2},{block:6,coin:8},'Путники предупреждают дозорных на восемь секунд раньше.']
];
function contracts(){
 let progress=G.missions||[];
 return wants.map(([n,x,c,r,h],i)=>({i,n,x,c,r,h,done:progress.includes(i)})).filter(a=>G.level>=[2,3,4,5][a.i])
}
function loadWagon(i){
 let s=contracts().find(a=>a.i===i&&!a.done);
 if(!s||G.delivery!=null||G.haul||G.pack||G.esc||G.task||G.nightTrip>=0||!at(site('market').x,90)||!paid(s.c))return false;
 G.delivery=i;go(s.x);notify('Вьюки приняты • '+s.n,true);return true
}
function unloadWagon(cancel=false){
 let i=G.delivery;if(i==null)return;
 let [name,x,c,r]=wants[i];
 if(!cancel&&!at(x,66))return;
 G.delivery=null;G.r.aim=null;
 if(cancel){add(c);notify('Припасы возвращены');return}
 (G.missions??=[]).push(i);add(r);notify(name+' • '+textCost(r),true);cue('pay',G.r.x,.8,3)
}
function townProfile(a){
 a.kin??=a.i<2?0:1+Math.floor((a.i-2)/4);
 a.trait??=a.i%4;
 a.links??={};a.trained??=0;
 return a
}
const traits=['Ранний подъём','Бережёт силы','Быстрый шаг','Старательность'];
function bond(a,b){
 townProfile(a);townProfile(b);
 a.links[b.i]=(a.links[b.i]||0)+1;b.links[a.i]=(b.links[a.i]||0)+1
}
function mentorFor(a){
 return G.people.find(b=>b!==a&&a.role==='free'&&!a.task&&b.skill>=1&&!['free','child','elder'].includes(b.role)&&jobLevel(b.role)<=G.level&&!b.student&&!b.tutor&&(!b.task||!b.task.build))
}
function teach(a,b){
 if(!a||!b||a.task||a.role!=='free'||b.student||a.tutor||!paid({coin:1}))return false;
 a.tutor=b.i+1;b.student=a.i+1;a.practice=0;notify(a.name+' • ученичество у '+b.name,true);return true
}
function endLesson(a,b,cancel){
 if(!a.tutor)return;if(b)b.student=0;a.tutor=0;
 if(cancel){add({coin:1});return}
 a.role=b.role;a.skill=1;a.think=0;a.trained=(a.trained||0)+1;G.hired=true;bond(a,b);
 if(a.role==='guard')G.trainedGuard=true;
 say(b,'Теперь попробуй сам');say(a,'Получилось!',4);notify(a.name+' • '+roles[a.role],true)
}
function lesson(a,speed,dt){
 let tutor=!!a.tutor,b=G.people[(a.tutor||a.student)-1];
 if(!b){a.student=a.tutor=0;return}
 let x=siteX(b.home),tx=siteX(a.home);
 if(tutor){a.goal='Учится • '+roles[b.role];a.act='listen';a.dir=1;
 if(walk(a,x-14,speed,dt)&&Math.abs(b.x-x-12)<3){
 a.practice+=dt;a.act=a.practice>2?'weave':'listen';
 if(a.practice>4)endLesson(a,b,false)
 }
 }else{a.goal='Наставник • '+b.name;a.act='pass';a.dir=-1;walk(a,tx+12,speed,dt)}
}


function issueChisel(){
 if(G.hammer||G.hewer!=null||G.era||!G.salvaged||!paid({rock:4,wood:1}))return;
 let a=G.people.find(a=>a.role==='free'&&!a.task&&!a.tutor&&!a.student);
 if(!a){add({rock:4,wood:1});return notify('Освободите жителя у двора')}
 G.hewer=a.i;a.task={hewing:true,phase:0,work:0,input:{rock:4,wood:1},out:{block:4},from:siteX(1),x:-964};
 a.equip=null;a.role='cut';a.goal='Идёт за зубилом';G.hired=true;G.hints=[];
 notify(a.name+' берёт зубило и камень со склада',true)
}
function hew(a,dt,speed){
 let t=a.task,phase=t.phase,x=[t.from,t.x,t.from][phase];
 a.goal=['Забирает камень и зубило','Тешет камни для двора','Несёт блоки на склад'][phase];a.act=phase===1?'hammer':'pass';
 if(!walk(a,x,speed,dt))return;
 t.work+=dt;
 // Lift, place, work and lift again. The reserved parcel never enters
 // stock until the final lowering is complete at the store.
 if(phase===1){
  a.dir=1;
  if(t.work<.36){a.hand={p:t.work/.36,kind:'stone',pickup:false};return}
  a.pack='';a.hand=t.work>2.82?{p:clamp((t.work-2.82)/.38,0,1),kind:'block',pickup:true}:null;
  if(t.work<3.2)return
 }else{
  let span=phase===0?.52:.48;
  if(t.work<span){a.hand={p:t.work/span,kind:phase===0?'stone':'block',pickup:phase===0};return}
 }
 a.hand=null;
 if(phase===2){
 a.pack='';add(t.out);a.task=null;a.skill++;G.hewer=null;G.hammer=true;
 notify(a.name+' доставил четыре блока. Теперь можно помочь у храма.',true);say(a,'Камни готовы');return
 }
 t.phase++;t.work=0;a.pack=phase===0?'stone':'block'
}
