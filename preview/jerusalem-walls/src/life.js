function raiseAlarm(){
 if(G.alert||G.level<5||G.level>=7)return;
 let side=G.scare++%2?-1:1,kind=(G.day+G.scare)%3;
 let span=34+(G.missions?.includes(3)?8:0)+Number(!!built(7))*12+held('guard')*3;
 let target=kind===2?G.walls.find(w=>!w.l)?.x:null;
 G.alert={kind,side,x:target??(side<0?-1080:1296),need:Math.min(11,5+Math.floor(count()/3)+kind),actions:[],time:span,span};
 notify('Сигнал трубы • откройте дозор',true);dirty=true
}
const signals=[
 ['Созвать стражу',{},2],['Закрыть ворота',{},3],['Зажечь огни',{wood:1},2],['Собрать заграждение',{beam:1},3],['Отозвать людей с полей',{},1],['Укрыть обоз',{},2],['Подкрепить пролом',{block:1},3]
];
function readySignal(i){
 let a=G.alert;if(!a||a.retreat||a.actions.includes(i)||lack(signals[i][1]))return false;
 if(i===1&&!built(a.side<0?0:11))return false;
 if(i===5&&!held('cart')&&!G.carriage)return false;
 return i===0||i===4||at(a.x,105)
}
function signal(i){
 if(!readySignal(i))return;let a=G.alert;
 paid(signals[i][1]);a.actions.push(i);notify(signals[i][0]+' • выполнено')
}
function protection(){
 let a=G.alert;if(!a)return 0;
 return held('guard')*2+best('post')*2+Number(!!built(5))*2+G.walls.filter(w=>w.l>1).length+
 a.actions.reduce((n,i)=>n+signals[i][2],0)+Number(at(a.x,108))
}
function danger(dt){
 if(G.level<5||G.level>=7)return;
 let a=G.alert;
 if(!a){if(G.time>G.nextAlarm)raiseAlarm();return}
 a.time-=dt;if(a.time>0)return;
 if(a.retreat){G.alert=null;G.nextAlarm=G.time+115+(G.day%3)*26;dirty=true;return}
 a.retreat=true;a.time=6;
 if(protection()>=a.need){G.guarded++;notify('Дозор удержал дорогу. Отряд уходит.',true)}
 else if(a.kind===0){add({bread:-Math.min(G.stock.bread,3)});notify('Утеряно до трёх хлебов. Все вернулись.',true)}
 else if(a.kind===1){G.delay=G.time+13;notify('У работ перерыв на 13 секунд',true)}
 else {projects().forEach(s=>s.job.progress*=.58);notify('Повреждены леса. Мастера восстановят их.',true)}
}
function say(a,text,t=2.8){a.words=text;a.until=G.time+t}
const symbol=t=>({grain:'food',flour:'food',grape:'food',bread:'food',raisin:'food',rock:'stone',block:'stone',water:'water',wood:'wood',beam:'wood',brick:'brick',clay:'brick',oil:'food',straw:'food'})[t]||'food';
function assign(a){
 let j=projects().find(s=>s.job.worker===-1&&bestWorker(s)===a);
 if(j){
 let job=j.job;job.worker=a.i;
 a.task={site:j.id,wall:!!j.wall,build:true,phase:job.delivered?2:0};return
 }
 let role=a.role;
 let choices=[...G.country.filter(unlocked),...G.plots].filter(s=>s.l&&recipes[s.t]&&!s.job);
 let fits=choices.filter(s=>{
 let [worker,input,output]=recipes[s.t];
 if(lack(input))return false;
 let own=worker===role&&role!=='free'||role==='cart'&&['clay','quarry','forest','spring'].includes(s.t)||role==='carry'&&s.t==='forest';
 if(!own||G.stock[Object.keys(output)[0]]>=(role==='carry'?18:28))return false;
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
 if(t.build){
 let s=(t.wall?G.walls:G.plots)[t.site],j=s.job;
 if(!j||j.worker!==a.i){a.task=null;a.pack='';return}
 if(t.phase===0){
 if(travel(j.from,'Идёт за материалами','bend')){j.loaded=true;t.phase=1;a.pack=j.cargo.beam||j.cargo.wood?'wood':'stone'}
 }else if(t.phase===1){
 if(travel(s.x-48,'Доставка • '+titleOf(s),'bend')){j.delivered=true;t.phase=2;a.pack='';j.progress=j.cleared?.39:.17}
 }else if(travel(s.x-48,'Строит • '+titleOf(s),'hammer')){
 a.dir=1;if(G.delay>G.time)return;
 j.progress+=dt*(G.missions?.includes(1)?1.21:1)*(a.trait===3?1.09:1)*(a.role==='chief'?.22:a.role==='build'?.145:.092)*(1+Math.min(6,a.skill)*.07);
 if(j.progress>=1){finish(s);a.task=null;a.skill++;a.fatigue+=11;say(a,'Готово!')}
 }
 return
 }
 if(t.phase===0){
 if(travel(t.from,'Получает припасы','bend')){t.phase=1;a.pack=symbol(Object.keys(t.input)[0])}
 }else if(t.phase===1){
 if(travel(t.x,t.verb,({mill:'weave',cut:'hammer',saw:'hammer',well:'pour',spring:'pour',bake:'pass',kiln:'pass',dry:'weave'})[t.type]||'bend')){
 a.pack='';t.work+=dt*(a.trait===3?1.18:1);if(t.work>3.7/(1+Math.min(14,a.skill)*.035)){t.phase=2;a.pack=symbol(Object.keys(t.out)[0]);t.to=homeBase(t.x)}
 }
 }else if(travel(t.to,'На склад • '+textCost(t.out),'bend')){
 add(t.out);if(t.out.raisin&&built(8))sell('raisin',2);
 if(t.out.bread)G.baked=true;if(t.out.flour)G.milled=true;if(t.out.grain)G.harvested=true;if(t.out.grape)G.vintage=true;a.pack='';a.task=null;a.skill++;a.fatigue+=9;a.think=G.time+1.6;
 say(a,'+'+Object.values(t.out)[0]+' '+goods[Object.keys(t.out)[0]].toLowerCase())
 }
}
function inhabitant(a,dt){
 townProfile(a);
 let start=(a.trait===0?5:6)+(a.i%5)*.24,end=19+(a.i%4)*.43,home=siteX(a.home)+[56,85,-35,-62,-90,111,25,-25,54,-58,110,-95][a.i%12];
 let cart=a.role==='cart',speed=(cart?103*(built(9)?1.3:1):a.age<14?66:a.age>60?41:a.task?.build?84:70)*(a.feed?1:.76)*(a.trait===2?1.09:1)*(G.missions?.includes(0)&&Math.abs(a.x)>1340?1.18:1)*(a.pack&&!cart?.83:1);
 let alarm=G.alert&&!G.alert.retreat&&G.alert;
 if(alarm&&(a.role==='guard'||alarm.actions.includes(0)&&a.role==='build'||alarm.actions.includes(4)&&Math.abs(a.x)>1300||alarm.actions.includes(5)&&cart)){
 let guard=a.role==='guard'||a.role==='build';
 if(a.task?.build&&a.task.phase===0){
 let j=(a.task.wall?G.walls:G.plots)[a.task.site].job;
 if(j)j.worker=-1;a.task=null
 }
 a.goal=guard?'Собирается на дозор':'Укрывается у ворот';a.act=guard?'brace':'sit';
 walk(a,guard?alarm.x-31+a.i%4*22:home,speed*1.23,dt);return
 }
 if(G.nightTrip>=0||G.parade){a.goal='У дома';a.act='sit';walk(a,home,speed,dt);return}
 if(a.task&&a.equip==null){work(a,dt,speed);return}
 if(a.tutor||a.student){lesson(a,speed,dt);return}
 if(a.equip!=null){
 if(!a.task&&projects().some(s=>s.job.worker===-1&&bestWorker(s)===a))assign(a);
 a.goal='Забирает инструмент';a.act='pass';
 if(walk(a,a.equip,speed,dt)){a.equip=null;say(a,'За работу!')}return
 }
 if(G.prayer>G.time&&!alarm){
 a.act='sit';a.goal='Вместе в молитве';walk(a,siteX(5)+(a.i%8-4)*23,speed,dt);return
 }
 const urgent=projects().some(s=>s.job.worker===-1&&bestWorker(s)===a);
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
 a.goal='Отдых в тени';a.act='sit';walk(a,home,speed,dt);return
 }
 if(G.time>=a.think||urgent){
 a.think=G.time+1.8+(a.i%3)*.65;assign(a);if(a.task)return;
 let nearby=G.people.find(b=>b.task?.build&&b.act==='hammer'&&!b.moving&&Math.abs(b.x-a.x)<145);
 if(nearby&&a.role==='free'){
 a.visit=nearby.x+29;a.act='pass';a.goal='Помогает • '+nearby.name;
 if(Math.abs(a.x-a.visit)<5){
 let u=nearby.task,job=(u.wall?G.walls:G.plots)[u.site].job;
 if(job){job.progress=Math.min(.99,job.progress+.07);bond(a,nearby)}
 }
 walk(a,a.visit,speed,dt);return
 }
 let child=a.age<14,guard=a.role==='guard',k=Math.floor(G.time/19+a.i*.3);
 a.visit=guard?(a.i%2?siteX(0):siteX(11)):home+(child?sin(k)*94:k%3?15:86);
 a.act=child?'play':guard?'brace':a.age>60?'sit':k%2?'listen':'weave';
 if(a.task?.build&&a.task.phase===0){
 let j=(a.task.wall?G.walls:G.plots)[a.task.site].job;
 if(j)j.worker=-1;a.task=null
 }
 a.goal=guard?'Наблюдает за дорогой':child?'Играет с друзьями':a.role==='free'?'Ждёт назначения':a.age>60?'У семейного двора':'Ждёт сырья или свободного места на складе'
 }
 walk(a,a.visit??home,speed,dt)
}
function life(dt){
 for(let a of G.people){
 let d=a.stride;inhabitant(a,dt);
 if(a.stride!==d&&Math.floor(d/16)!==Math.floor(a.stride/16))cue(a.role==='cart'?'wheel':'step',a.x,.48);
 if(a.act==='hammer'&&!a.moving){
 let n=Math.floor((G.time*5.7+a.i*2.7-PI/2)/(2*PI));
 if(a.hit!==n){cue(a.role==='saw'?'timber':'chisel',a.x);a.hit=n}
 }
 }
 for(let i of gates){
 let s=G.walls[i];if(!s.l)continue;
 let want=!(G.alert?.actions.includes(1)&&Math.abs(G.alert.x-s.x)<111)&&(at(s.x,86)||G.people.some(a=>a.moving&&Math.abs(a.x-s.x)<58));
 if(want!==s.wasOpen&&s.wasOpen!=null)cue('gate',s.x);
 s.wasOpen=want;s.open=clamp((s.open||0)+(want?1:-1)*dt*1.52,0,1)
 }
 if(G.time>(G.meet||0)&&G.nightTrip<0&&!G.alert){
 G.meet=G.time+8;let idle=G.people.filter(a=>!a.moving&&!a.task);
 for(let a of idle){let b=idle.find(b=>b!==a&&Math.abs(b.x-a.x)<84);if(!b)continue;
 a.dir=b.x>a.x?1:-1;b.dir=-a.dir;bond(a,b);if(a.feed&&!b.feed&&paid({bread:1})){b.feed=true;a.act='pass';say(a,'Разделим хлеб');say(b,'Благодарю!');break}say(a,['Как дорога?','Возьми хлеб','Кладка крепка?'][G.day%3],2.2);
 b.after=G.time+2.2;say(b,['Тихо у ворот','Благодарю!','Ещё ряд!'][G.day%3],4.6);break}
 }
}
function step(dt){
 if(G.parade){G.parade+=dt;if(G.parade>=16){G.parade=0;G.free=true;G.story=7;notify('Иерусалим • свободный город',true)}return}
 G.time+=dt;
 if(G.nightTrip<0){G.hour+=dt*24/175;if(G.hour>=24){G.hour-=24;G.day++}}
 if(G.task){
 G.task.t-=dt;
 if(G.task.t<=0){G.pack=G.task.load;G.task=null;notify('Сумки полны. К складу!')}
 }else ride(dt);
 if(G.haul&&at(haulSite().x)){
 let s=haulSite();s.job.worker=-1;s.job.delivered=true;s.job.progress=.18;G.haul=null;notify('Груз на месте. Помогите мастеру.')
 }
 follow(dt);life(dt);danger(dt);if(emitSound)streetAudio(dt);
 if(G.time>=G.commission){commission();G.commission=G.time+2}

}
