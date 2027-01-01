function raiseAlarm(first=false){
 if(G.alert||G.level<5&&!first||G.level>=7)return;
 if(first){
 G.scare++;G.alert={first:true,side:-1,x:siteX(0),kind:0,span:28,time:28,need:6,actions:[]};
 G.hints=[];G.r.aim=null;G.speed=1;notify('К воротам Долины идёт отряд!',true);dirty=true;return
 }
 let side=G.scare++%2?-1:1,kind=(G.day+G.scare)%3;
 let span=[34,27,39][kind]+(G.missions?.includes(3)?8:0)+Number(!!built(7))*12+held('guard')*3;
 let target=kind===2?(projects().find(w=>w.wall)?.x??G.walls.find(w=>!w.l)?.x):null;
 let x=target??(side<0?-1080:1296),boost=G.fires[sector(x)];
 span+=boost*6;
 G.alert={kind,side,x,need:Math.min(11,5+Math.floor(count()/3)+kind),actions:[],time:span,span};
 notify('Сигнал трубы • откройте дозор',true);dirty=true
}
const signals=[
 ['Созвать стражу',{},2],['Закрыть ворота',{},3],['Зажечь огни',{wood:1},2],['Собрать заграждение',{beam:1},3],['Укрыть жителей',{},1],['Укрыть обоз',{},2],['Подкрепить пролом',{block:1},3]
];
function readySignal(i){
 let a=G.alert;if(!a||a.retreat||a.actions.includes(i)||lack(signals[i][1]))return false;
 if(i===1&&!built(a.side<0?0:11))return false;
 if(i===5&&!held('cart')&&!G.carriage&&G.trader.phase==='idle')return false;
 return i===0||i===4||i===5||at(a.x,105)
}
function signal(i){
 if(!readySignal(i))return;let a=G.alert;
 paid(signals[i][1]);a.actions.push(i);notify(signals[i][0]+' • выполнено')
}
function protection(){
 let a=G.alert;if(!a)return 0;
 let posted=G.people.filter(p=>p.role==='guard'&&Math.abs(p.x-a.x)<110).length;
 return (a.first?0:G.fires[sector(a.x)])+held('guard')+posted+best('post')*2+Number(!!built(5))*2+G.walls.filter(w=>w.l>1).length+
 a.actions.reduce((n,i)=>n+signals[i][2],0)+Number(at(a.x,108))
}
function raidDistance(a){
 if(a.retreat)return (a.withdraw??85)+(5-a.time)*55;
 let d=73+(a.first?90:242)*Math.max(0,1-(a.span-a.time)/(a.first?9:22));
 // A closed passage holds the column in front of the gate.
 return d-(a.actions.some(i=>i===1||i===3||i===6)?0:54*clamp(1-a.time/10,0,1))
}
function danger(dt){
 if(G.level>=7)return;
 if(!G.alert&&G.level>=5&&G.nextAlarm-G.time<28&&G.hour>15.5&&G.hour<18&&G.omen!==G.day){
 G.omen=G.day;notify('К вечеру ждут отряд. Проверьте огни дозора.',true)
 }
 let a=G.alert;
 if(!a){if(G.level>=5&&G.time>G.nextAlarm&&(G.hour>18||G.hour<5))raiseAlarm();return}
 a.time-=dt;
 if(a.retreat){if(a.time>0)return;G.alert=null;if(a.first){learn(2);G.invite=true}G.nextAlarm=G.time+115+(G.day%3)*26;dirty=true;return}
 if(a.time>0&&!((a.warned||a.span-a.time>=3.2)&&(a.actions.length||(!a.first&&G.fires[sector(a.x)]===2))&&protection()>=a.need))return;
 a.withdraw=raidDistance(a);a.won=protection()>=a.need;a.retreat=true;a.time=5;
 if(protection()>=a.need){G.guarded++;notify('Дозор удержал дорогу. Отряд уходит.',true)}
 else if(a.kind===0){add({bread:-Math.min(G.stock.bread,3)});notify('Утеряно до трёх хлебов. Все вернулись.',true)}
 else if(a.kind===1){G.delay=G.time+13;notify('У работ перерыв на 13 секунд',true)}
 else {projects().forEach(s=>s.job.progress*=.58);notify('Повреждены леса. Мастера восстановят их.',true)}
}
function say(a,text,t=2.8){a.words=text;a.until=G.time+t}
const symbol=t=>({grain:'food',flour:'food',grape:'food',bread:'food',raisin:'food',rock:'stone',block:'stone',water:'water',wood:'wood',beam:'wood',brick:'brick',clay:'brick',oil:'food',straw:'food'})[t]||'food';
function occupied(s,a){
 return G.people.some(b=>b!==a&&b.task?.type===s.t&&b.task.x===s.x&&b.task.phase<2&&!b.task.returning)
}
function releaseOrder(a,j){
 if(j){j.worker=-1;if(!j.delivered)j.loaded=false}
 a.pack='';a.task=null;a.hand=null;a.hold=G.time+5;a.think=a.hold;a.rest=a.hold;a.goal='Поручение снято';a.act='listen';dirty=true
}
function cancelOrder(a){
 let t=a.task;if(!t||t.hewing||t.returning||!t.build&&t.phase===2)return false;
 let j=t.build&&(t.wall?G.walls:G.plots)[t.site].job;
 if(t.phase===1&&(j||Object.keys(t.input).length)){
 t.returning=true;a.hand=null;t.from=j?j.from:t.from;
 a.pack=j?(j.cargo.wood||j.cargo.beam?'wood':'stone'):symbol(Object.keys(t.input)[0]);
 a.goal='Возвращает материалы';dirty=true;return true
 }
 if(!j&&t.phase===0)add(t.input);
 releaseOrder(a,j);return true
}
// One logical parcel. During the handoff the sprite moves while its inventory owner stays fixed.
function handoff(a,dt,kind,pickup=false){
 let h=a.hand??={p:0,kind,pickup};
 a.act='pass';a.moving=false;
 h.p+=dt/.4;if(h.p<1)return false;
 a.hand=null;return true
}
function assign(a){
 if(a.task||a.hold>G.time)return;
 a.blocked='';
 let j=projects().find(s=>s.job.worker===-1&&bestWorker(s)===a);
 if(j){
 let job=j.job;job.worker=a.i;
 a.task={site:j.id,wall:!!j.wall,build:true,phase:job.delivered?2:0};return
 }
 let role=a.role;
 let choices=[...G.country.filter(unlocked),...G.plots].filter(s=>s.l&&recipes[s.t]&&!s.job);
 let fits=choices.filter(s=>{
 let [worker,input,output]=recipes[s.t];
 let own=worker===role&&role!=='free'||role==='cart'&&['clay','quarry','forest','spring'].includes(s.t)||role==='carry'&&s.t==='forest';
 if(!own)return false;
 if(occupied(s,a)){a.blocked='Место занято • '+recipes[s.t][3];return false}
 if(lack(input)){a.blocked='Нет сырья • '+goods[lack(input)];return false}
 let productKey=Object.keys(output)[0];
 if(G.stock[productKey]>=(role==='carry'?18:28)){a.blocked='Запас достаточен • '+goods[productKey];return false}
 if(s.t==='forest'&&role==='saw'&&G.stock.wood>=4)return false;
 if(s.t==='well'&&G.stock.water>=14||s.t==='spring'&&best('well'))return false;
 if(s.t==='quarry'&&G.stock.rock>=9&&G.level<3)return false;
 if(G.level<3&&['cut','kiln','saw'].includes(s.t))return false;
 return true
 });
 let score=s=>G.stock[Object.keys(recipes[s.t][2])[0]]+Math.abs(homeBase(s.x)-s.x)/290-(s.t===a.priority?100:0);
 fits.sort((s,b)=>score(s)-score(b));
 let s=fits[0];if(!s)return;
 let [worker,input,output,verb]=recipes[s.t];
 if(!paid(input))return;
 let cart=Number(role==='cart')*3+best('store')+G.carriage+Math.min(2,Math.floor(a.skill/4));
 a.task={phase:Object.keys(input).length?0:1,from:homeBase(s.x),x:s.x,type:s.t,verb,input,out:product(s,cart),work:0};
}
function work(a,dt,speed){
 let t=a.task;
 function travel(x,msg,act='idle'){
 a.goal=msg;a.act=act;return walk(a,x,speed,dt)
 }
 if(t.returning){
 if(travel(t.from,'Возвращает материалы','pass')&&handoff(a,dt,a.pack)){
 let j=t.build&&(t.wall?G.walls:G.plots)[t.site].job;
 if(!t.build)add(t.input);
 releaseOrder(a,j);say(a,'Вернул груз')
 }
 return
 }
 if(t.build){
 let s=(t.wall?G.walls:G.plots)[t.site],j=s.job;
 if(!j||j.worker!==a.i){a.task=null;a.pack='';return}
 if(t.phase===0){
 let k=j.cargo.beam||j.cargo.wood?'wood':'stone';
 if(travel(j.from,'Идёт за материалами','bend')&&handoff(a,dt,k,true)){j.loaded=true;t.phase=1;a.pack=k}
 }else if(t.phase===1){
 if(travel(s.x-48,'Доставка • '+titleOf(s),'bend')&&handoff(a,dt,a.pack)){j.delivered=true;t.phase=2;a.pack='';j.progress=j.cleared?.39:.17}
 }else if(travel(s.x-48,'Строит • '+titleOf(s),'hammer')){
 a.dir=1;if(G.delay>G.time)return;
 j.progress+=dt*(G.missions?.includes(1)?1.21:1)*(a.trait===3?1.09:1)*(a.role==='chief'?.22:a.role==='build'?.145:.092)*(1+Math.min(6,a.skill)*.07);
 if(j.progress>=1){finish(s);a.task=null;a.skill++;a.fatigue+=11;say(a,'Готово!')}
 }
 return
 }
 if(t.phase===0){
 let k=symbol(Object.keys(t.input)[0]);
 if(travel(t.from,'Получает • '+textCost(t.input),'bend')&&handoff(a,dt,k,true)){t.phase=1;a.pack=k}
 }else if(t.phase===1){
 if(travel(t.x,a.pack?'Несёт • '+textCost(t.input):t.verb,({mill:'weave',cut:'hammer',saw:'hammer',well:'pour',spring:'pour',bake:'pass',kiln:'pass',dry:'weave'})[t.type]||'bend')){
 if(a.pack&&!handoff(a,dt,a.pack))return;
 a.pack='';t.work+=dt*(a.trait===3?1.18:1);if(t.work>3.7/(1+Math.min(14,a.skill)*.035)&&handoff(a,dt,symbol(Object.keys(t.out)[0]),true)){t.phase=2;a.pack=symbol(Object.keys(t.out)[0]);t.to=homeBase(t.x)}
 }
 }else if(travel(t.to,'На склад • '+textCost(t.out),'bend')&&handoff(a,dt,a.pack)){
 add(t.out);if(t.out.raisin&&built(8))sell('raisin',2);
 if(t.out.bread){G.baked=true;learn(3)};if(t.out.flour)G.milled=true;if(t.out.grain)G.harvested=true;if(t.out.grape)G.vintage=true;a.pack='';a.task=null;a.skill++;a.fatigue+=9;a.think=G.time+1.6;
 say(a,'+'+Object.values(t.out)[0]+' '+goods[Object.keys(t.out)[0]].toLowerCase())
 }
}
function inhabitant(a,dt){
 townProfile(a);
 let start=(a.trait===0?5:6)+(a.i%5)*.24,end=19+(a.i%4)*.43,home=siteX(a.home)+[56,85,-35,-62,-90,111,25,-25,54,-58,110,-95][a.i%12];
 let cart=a.role==='cart',speed=(cart?103*(built(9)?1.3:1):a.age<14?66:a.age>60?41:a.task?.build?84:70)*(a.feed?1:.76)*(a.trait===2?1.09:1)*(G.missions?.includes(0)&&Math.abs(a.x)>1340?1.18:1)*(a.pack&&!cart?.83:1);
 let alarm=G.alert&&!G.alert.retreat&&G.alert;
 if(a.relay&&(G.delay>G.time||a.task||a.equip!=null||a.role!=='free'||alarm||a.tutor||a.student||G.prayer>G.time||G.table?.guests.includes(a.i)||G.nightTrip>=0||G.parade||!relaySite(a)))releaseRelay(a);
 if(alarm&&(a.role==='guard'||alarm.actions.includes(0)&&a.role==='build'||alarm.actions.includes(4)||alarm.actions.includes(5)&&cart)){
 let guard=a.role==='guard'||a.role==='build'&&alarm.actions.includes(0);
 if(a.task?.build&&a.task.phase===0&&!a.task.returning){
 let j=(a.task.wall?G.walls:G.plots)[a.task.site].job;
 if(j)j.worker=-1;a.task=null;a.hand=null
 }
 a.hand=null;a.goal=guard?'Собирается на дозор':'Укрывается дома';a.act=guard?'brace':'sit';
 if(walk(a,guard?alarm.x-31+a.i%4*22:home,speed*1.23,dt)&&guard){a.dir=alarm.side;a.goal='Держит дозор у стены'}return
 }
 if(G.nightTrip>=0||G.parade){a.goal='У дома';a.act='sit';walk(a,home,speed,dt);return}
 if(a.arriving){a.goal='Идёт к своему двору';a.act='listen';if(walk(a,siteX(a.home)+[25,-8,56,-47][(a.i-2)%4],speed,dt)){a.arriving=false;say(a,'Мы дома!')}return}
 if(a.task?.hewing){hew(a,dt,speed);return}
 if(a.task&&a.equip==null){work(a,dt,speed);return}
 if(a.tutor||a.student){lesson(a,speed,dt);return}
 if(a.equip!=null){
 if(!a.task&&projects().some(s=>s.job.worker===-1&&bestWorker(s)===a))assign(a);
 a.goal='Забирает инструмент';a.act='pass';
 if(walk(a,a.equip,speed,dt)){a.equip=null;say(a,'За работу!')}return
 }
 if(G.table&&gatherForBread(a,dt,speed))return;
 if(G.prayer>G.time&&!alarm){
 a.act='sit';a.goal='Вместе в молитве';walk(a,siteX(5)+(a.i%8-4)*23,speed,dt);return
 }
 const urgent=projects().some(s=>s.job.worker===-1&&bestWorker(s)===a);
 if(!urgent&&!alarm&&!(G.delay>G.time)&&(a.relay||G.hour>=start&&G.hour<=end)&&teamWork(a,dt,speed))return;
 if(!urgent&&(G.hour<start||G.hour>end)){
 a.act='sit';a.goal='Ночной отдых';a.fatigue=Math.max(0,a.fatigue-dt*3);walk(a,home,speed,dt);return
 }
 if(a.meal!==G.day&&G.hour>=start&&G.hour<=end){
 a.meal=G.day;
 a.feed=a.i%3!==0||paid({bread:1,water:1});if(!a.feed)say(a,'Остался хлеб?');else if(a.i%3===0)say(a,'К столу!');
 a.rest=G.time+2.2
 }
 if(!urgent&&(a.rest>G.time||a.fatigue>=55)){
 if(a.fatigue>=55){a.rest=G.time+(a.trait===1?4:6);a.fatigue=Math.max(0,a.fatigue-28-4*best('house'))}
 a.goal='Отдых в тени';a.act='sit';walk(a,bench(a,home),speed,dt);return
 }
 if(G.time>=a.think||urgent){
 a.think=G.time+1.8+(a.i%3)*.65;assign(a);if(a.task)return;
 let child=a.age<14,guard=a.role==='guard',k=Math.floor(G.time/19+a.i*.3);
 a.visit=bench(a,guard?(a.i%2?siteX(0):siteX(11)):home+(child?sin(k)*94:k%3?15:86));
 a.act=child?'play':guard?'brace':a.age>60?'sit':k%2?'listen':'weave';
 if(a.task?.build&&a.task.phase===0&&!a.task.returning){
 let j=(a.task.wall?G.walls:G.plots)[a.task.site].job;
 if(j)j.worker=-1;a.task=null;a.hand=null
 }
 a.goal=guard?'Наблюдает за дорогой':child?'Играет с друзьями':a.role==='free'?'Ждёт назначения':a.age>60?'У семейного двора':a.blocked||(['build','chief'].includes(a.role)?'Свободен для новой стройки':'Ждёт открытия мастерской или заказа')
 }
 walk(a,a.visit??home,speed,dt)
}
function life(dt){
 if(G.table&&(G.alert||G.table.until<=G.time||G.nightTrip>=0||G.prayer>G.time)){
  for(let id of G.table.guests){
   let a=G.people[id];if(a?.act==='dine'){a.think=0;a.act='listen'}
  }
  G.table=null
 }
 for(let a of G.people){
 let d=a.stride,span=sandalCycle(a);
 let cycle=a.pace??d/span,oldHeading=a.dir;
 inhabitant(a,dt);
 if(a.dir!==oldHeading&&a.moving)cycle=Math.floor(cycle)+((1.5-cycle%1)%1);
 a.pace=cycle+Math.max(0,a.stride-d)/span;
 // Pose weights use the same fixed clock as orders, even off camera.
 const posture=a.posture??={sit:0,carry:0};
 posture.travel=clamp((posture.travel||0)+(a.moving?dt*9:-dt*8),0,1);
 let usingTool=!a.moving&&!a.hand&&!a.pack&&(a.act==='hammer'||a.task?.phase===1&&a.task?.type);
 posture.work=clamp((posture.work||0)+(usingTool?dt*6:-dt*8),0,1);
 let seated=(a.act==='sit'||a.act==='dine')&&!a.moving&&!a.pack&&!a.hand;
 posture.sit=clamp(posture.sit+(seated?dt*4.8:-dt*7),0,1);
 posture.carry=clamp(posture.carry+(a.pack||a.hand?.pickup||a.relay?.phase>0?dt*5:-dt*6),0,1);
 if(a.stride!==d&&Math.floor(2*cycle)!==Math.floor(2*a.pace))cue(a.role==='cart'?'wheel':'step',a.x,.48);
 if(!a.hand&&a.act==='hammer'&&!a.moving){
 let n=Math.floor(blowCycle(G.time,a.i)-.5);
 if(a.hit!==n){cue(a.role==='saw'?'timber':'chisel',a.x);a.hit=n}
 }
 }
 passOnStreet(dt);
 for(let i of gates){
 let s=G.walls[i];if(!s.l)continue;
 let want=!(G.alert?.actions.includes(1)&&Math.abs(G.alert.x-s.x)<111)&&(at(s.x,86)||G.people.some(a=>a.moving&&Math.abs(a.x-s.x)<58));
 if(want!==s.wasOpen&&s.wasOpen!=null)cue('gate',s.x);
 s.wasOpen=want;s.open=clamp((s.open||0)+(want?1:-1)*dt*1.52,0,1)
 }
 if(G.time>(G.meet||0)&&G.nightTrip<0&&!G.alert&&!G.table){
 G.meet=G.time+8;let idle=G.people.filter(a=>!a.moving&&!a.task&&!a.relay);
 for(let a of idle){let b=idle.find(b=>b!==a&&Math.abs(b.x-a.x)<84);if(!b)continue;
 a.dir=b.x>a.x?1:-1;b.dir=-a.dir;bond(a,b);if(a.feed&&!b.feed&&paid({bread:1})){b.feed=true;a.act='pass';say(a,'Разделим хлеб');say(b,'Благодарю!');break}say(a,['Как дорога?','Возьми хлеб','Кладка крепка?'][G.day%3],2.2);
 b.after=G.time+2.2;say(b,['Тихо у ворот','Благодарю!','Ещё ряд!'][G.day%3],4.6);break}
 }
}
// Reaction times belong to the simulation. Clipping a sprite, pausing and
// saving near an animal never restart a flight or flip a running animal.
const roadAnimals=[[-2298,3],[-2100,4],[-1691,3],[-1300,1],[-928,0],[-730,2],[-451,1],[-152,0],[183,1],[418,0],[922,2],[1215,3],[1740,4],[2141,3],[2370,4]];
function wildlife(){
 if(G.hour<5.7||G.hour>18.3)return;
 const x=G.r.x, reactions=G.reactions??={};
 function trigger(home,bird){
  let key=(bird?'b':'h')+home,d=home-x,event=reactions[key],radius=bird?86:104;
  if(!event&&Math.abs(d)<radius)reactions[key]={t:G.time,dir:d>=0?1:-1};
  else if(event&&Math.abs(d)>230&&G.time-event.t>3.5)delete reactions[key]
 }
 let i=Math.round(x/124);
 for(let j=i-1;j<=i+1;j++)if(Math.abs(j)%7===3||Math.abs(j)%7===1)trigger(j*124,true);
 for(let key in reactions)if(key[0]==='b'&&Math.abs(+key.slice(1)-x)>380)delete reactions[key];
 for(let [home,k] of roadAnimals)if(k>2)trigger(home,false)
}
function step(dt){
 if(G.parade){G.parade+=dt;if(G.parade>=16){G.parade=0;G.free=true;G.story=7;notify('Иерусалим • свободный город',true)}return}
 G.time+=dt;
 if(G.nightTrip<0){G.hour+=dt*24/175;if(G.hour>=24){G.hour-=24;G.day++}}
 if(G.task){
 G.task.t-=dt;
 if(G.task.t<=0){G.pack=G.task.load;G.task=null;if(G.recovering)go(siteX(1));notify('Сумки полны. К складу!')}
 }else ride(dt);
 if(G.haul&&at(haulSite().x)){
 let s=haulSite();s.job.worker=-1;s.job.delivered=true;s.job.progress=.18;G.haul=null;notify('Груз на месте. Помогите мастеру.')
 }
 wildlife();follow(dt);life(dt);danger(dt);roadStep(dt);if(emitSound)streetAudio(dt);
 if(G.time>=G.commission){commission();G.commission=G.time+2}

}

// A helper can move one item WITHIN an already delivered batch. Stock never changes
// here. The foreman owns the work order, and completion invalidates any loose cues.
function relaySite(a){
 let h=a.relay;if(!h)return null;
 let s=(h.wall?G.walls:G.plots)[h.site],j=s?.job,b=G.people[h.mason];
 if(!j||!j.delivered||j.worker!==h.mason||j.assisted||!b?.task?.build||b.task.site!==h.site||b.task.wall!==h.wall)return null;
 return s
}
function releaseRelay(a){
 if(!a.relay)return;
 a.relay=null;a.think=0;a.act='listen';
 a.goal='Ищет новое дело';a.visit=a.x
}
function teamWork(a,dt,speed){
 if(a.role!=='free'||a.hold>G.time||a.fatigue>51)return false;
 if(!a.relay){
  if(G.time<(a.nextRelay||0))return false;
  // Only volunteer if there is time to walk there and finish the handoff.
  const s=projects().find(s=>{
   let j=s.job,b=G.people[j.worker];
   return j.delivered&&!j.assisted&&j.progress<.68&&b?.task?.build&&b.task.phase===2&&
    Math.abs(s.x+20-a.x)<145&&!G.people.some(p=>p.relay?.mason===b.i)
  });
  if(!s)return false;
  let j=s.job;
  a.relay={mason:j.worker,site:s.id,wall:!!s.wall,kind:j.cargo.brick?'brick':j.cargo.block||j.cargo.rock?'stone':'wood',phase:0,p:0}
 }
 let h=a.relay,s=relaySite(a);
 if(!s){releaseRelay(a);return false}
 let b=G.people[h.mason],x=s.x+(h.phase===0?20:-15);
 a.goal=['Идёт к разгруженной партии','Подносит материал','Передаёт материал'][h.phase]+' • '+b.name;
 a.act=h.phase===0?'bend':'pass';
 if(!walk(a,x,speed*(h.phase===1?.79:1),dt))return true;
 a.dir=-1;
 if(h.phase===1){h.phase=2;return true}
 h.p=clamp(h.p+dt/(h.phase===0?.37:.5),0,1);
 if(h.p<1)return true;
 if(h.phase===0){h.phase=1;h.p=0;return true}
 if(Math.abs(b.x-a.x)>36||b.moving||G.delay>G.time)return true;
 s.job.assisted=true;s.job.progress=Math.min(.99,s.job.progress+.085);
 bond(a,b);a.fatigue+=2;a.nextRelay=G.time+6;
 a.helped=(a.helped||0)+1;G.teamwork=(G.teamwork||0)+1;
 say(a,'Держи!',1.15);say(b,'Благодарю!',2.6);b.after=G.time+1.15;
 cue(h.kind==='wood'?'timber':'chisel',x,.48);releaseRelay(a);return true
}

// A persistent depth lane, reserved before the crossing, shared by observation,
// picking and painting. No order, cargo distance or worker x is affected.
function passOnStreet(dt){
 let residents=G.people, group=G.esc?.members;
 if(group)residents=residents.concat(group);
 let rider=G.r;
 for(let i=0;i<residents.length;i++){
  const a=residents[i],v=a.moving?a.v||0:0;
  let foot=a.laneY??(a.i==null?0:4),prev=a.lane??4;
  let meet=Math.abs(a.x-rider.x+(v-rider.v)*.21)<51||Math.abs(a.x-rider.x)<41;
  let seat=atTable(a),base=seat?6:a.i==null?0:meet?-5:4;
  const hand=a.relay?.phase>0?G.people[a.relay.mason]:null;
  let conflicts=0;
  // Stable resident IDs break ties. One crossing can't switch both walkers.
  for(let k=0;k<i;k++){
   let b=residents[k],dx=b.x-a.x;
   if(Math.abs(dx)>95)continue;
   let transit=b.role==='cart'||a.role==='cart'?39:23;
   let dv=(b.moving?b.v||0:0)-v;
   if(Math.abs(dx)>transit&&Math.abs(dx+dv*.265)>transit&&dx*(dx+dv*.265)>0)continue;
   let n=b.lane??4;
   if(n>=2)conflicts|=1;else if(n>=-7)conflicts|=2;else if(n>=-16)conflicts|=4;else conflicts|=8
  }
  let choices=meet?[-5,-14,-21,4]:[4,-5,-14,-21];
  let slot=y=>y>=2?1:y>=-7?2:y>=-16?4:8;
  let target=base;
  if(!seat&&conflicts){
   if(!(slot(prev)&conflicts)&&(!meet||prev<0))target=prev;
   else target=choices.find(y=>!(slot(y)&conflicts))??-5;
   a.passUntil=G.time+.27
  }else if(!seat&&a.passUntil>G.time&&(!meet||prev<0))target=prev;
  if(hand)target=hand.lane??4;
  a.lane=target;
  const delta=target-foot;
  a.sway=(a.sway||0)+clamp(delta*13-(a.sway||0),-590*dt,590*dt);
  a.sway=clamp(a.sway,-43,43);
  a.laneY=Math.abs(delta)<.045||delta*a.sway>0&&Math.abs(a.sway*dt)>=Math.abs(delta)?target:foot+a.sway*dt;
  if(a.laneY===target)a.sway=0
 }
}

// Residents reserve a place in the shade until their next decision. Never
// displace a worker from the service point or move a seated guest for a passer-by.
function bench(a,wish){
 if(a.seat?.at===wish&&a.seat.until>G.time)return a.seat.x;
 let sign=a.i%2?-1:1;
 let x=wish;
 for(let d of [0,24,-24,48,-48,72,-72]){
  x=wish+sign*d;
  if(G.people.some(b=>a!==b&&Math.abs((b.seat?.until>G.time&&!b.task?b.seat.x:b.to)-x)<21))continue;
  if(projects().some(s=>Math.abs(s.x-40-x)<37))continue;
  break
 }
 a.seat={x,at:wish,until:G.time+4.5};return x
}
