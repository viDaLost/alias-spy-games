const ok=(b,w)=>{if(!b)throw Error(w)};
for(let i=0;i<3;i++)play(i);
ok(G.free&&count()===12,'dedication');
function run(n){for(let i=0;i<n*25;i++)step(.04)}
const s=JSON.stringify(G);
for(let job of Object.keys(roles).filter(k=>!['free','child','elder'].includes(k))){
 restore(JSON.parse(s));G.hour=7;G.stock.coin=300;
 for(let k in G.stock)if(k!=='coin')G.stock[k]=6;
 G.plots[10].l=1;G.plots[10].t='dry';
 let p=G.people.find(a=>a.role==='free');ok(hire(p,job),job);
 if(['chief','guard','build'].includes(job)){
 for(let a of G.people)if(a!==p)a.role='free';
 G.stock.beam=10;G.stock.block=10;commit(G.walls[0]);run(2);
 ok(G.walls[0].job.worker===p.i,'assignment '+job);
 }
 run(140);ok(p.skill>0,job+' '+p.goal)
}
console.log('PASS 12 professions');
restore(JSON.parse(s));for(let k in G.stock)G.stock[k]=250;
for(let [n,t] of [[0,'store'],[10,'post'],[11,'dry']]){
 let z=G.plots[n];choose(z,t);
 ok(G.plan.t===t,'ghost '+t);run(42);doOrder(command());ok(z.job,'job '+t);run(115);
 ok(z.l===1,'done '+t);
 choose(z);run(51);doOrder(command());run(110);
 ok(z.l===2,'upgrade '+t);
}
console.log('PASS placement and upgrades');
fresh();run(1);go(-1330);run(3);escort(G.country[4]);G.esc.wait=true;go(-1080);run(5);ok(G.esc&&G.esc.x<-1300,'wait');
G.esc.wait=false;G.esc.gather=true;run(5);ok(G.families===1,'gather');
for(let a of G.people)a.role='free';
commit(G.plots[1]);go(homeBase(G.plots[1].x));run(4);doOrder(command());run(1);
for(let j=0;j<7;j++){doOrder(command());run(1)}
ok(G.plots[1].l===1,'solo');
console.log('PASS manual delivery, escort and construction');

restore(JSON.parse(s));G.hour=8;
for(let k in G.stock)G.stock[k]=55;
for(let order of contracts()){
 G.r.x=site('market').x;
 let before=JSON.stringify(G.stock);
 ok(loadWagon(order.i),'load '+order.i);
 unloadWagon(true);ok(before===JSON.stringify(G.stock),'cancellation');
 ok(loadWagon(order.i),'load repeat');restore(G);
 run(30);ok(at(order.x),'arrived');doOrder(command());
 ok(G.delivery==null&&G.missions.includes(order.i),'delivery '+order.i);
 ok(!loadWagon(order.i),'no repeat')
}
console.log('PASS 4 routes, refund, save, arrival and exchange');
fresh();G.level=3;G.hour=8;
personIn(-760,'free',1);let worker=G.people[0],student=G.people[2];worker.skill=2;
ok(mentorFor(student)===worker,'mentor');
ok(teach(student,worker),'apprentice');endLesson(student,worker,true);endLesson(student,worker,true);ok(G.stock.coin===5,'refund once');
teach(student,worker);run(1);restore(G);run(16);
ok(G.people[2].role==='build'&&G.people[2].trained===1&&G.people[2].links[0],'graduate');
console.log('PASS appointment, tutor, shared work and bond');
fresh();let pairs=0,steps=0,maxErr=0;emitSound=()=>steps++;
for(let rate of [30,60,90,120]){
 for(let v of [56,121]){
 let r={x:0,v,dir:1,weight:1,trot:v>60?1:0};
 for(let i=0;i<rate*4;i++){
 let prev=r.feet?.map(f=>!f.air?r.x+f.dx:null);
 r.x+=v/rate;gait(r,v/rate,1/rate);
 ok(r.feet.every(f=>Math.abs(f.dx)<15.6),'joint limit');
 if(!prev)continue;
 for(let j=0;j<4;j++)if(!r.feet[j].air&&prev[j]!=null){
 pairs++;maxErr=Math.max(maxErr,Math.abs(prev[j]-r.x-r.feet[j].dx))
 }
 }
 }
}
ok(pairs>1000&&maxErr<1e-8,'planted feet');
console.log('PASS planted pairs',pairs,'max drift in world units',maxErr,'impacts',steps);emitSound=null;


{
 fresh();G.era=1;G.level=4;G.plots[2].l=1;G.stock.grain=4;
 let a=G.people[0],b=G.people[1];
 a.role=b.role='mill';assign(a);assign(b);
 ok(a.task&&!b.task&&G.stock.grain===2,'unique mill order');
 ok(cancelOrder(a)&&G.stock.grain===4&&!cancelOrder(a),'cancel before loading');
 assign(b);ok(b.task&&G.stock.grain===2,'next worker');
 for(let i=0;i<600&&!b.pack;i++)work(b,1/60,64);
 ok(b.pack,'load arrived');for(let i=0;i<86;i++)work(b,1/60,64);
 ok(cancelOrder(b)&&!cancelOrder(b)&&G.stock.grain===2,'in transit');
 restore(G);b=G.people[1];for(let i=0;b.task&&i<640;i++)work(b,1/60,64);
 ok(!b.task&&G.stock.grain===4&&G.stock.flour===0,'restored and refunded');
 b.hold=0;assign(b);for(let i=0;i<1550&&b.task.phase!==2;i++)work(b,1/60,75);
 ok(b.pack&&G.stock.flour===0&&!cancelOrder(b),'no early product');
 restore(G);b=G.people[1];for(let i=0;i<700&&b.task;i++)work(b,1/60,75);
 ok(G.stock.flour===4&&!b.task,'arrived once');
 fresh();G.families=1;let house=G.plots[1];commit(house);a=bestWorker(house);assign(a);
 for(let i=0;i<440&&!a.pack;i++)work(a,1/60,72);
 ok(cancelOrder(a)&&a.task.returning,'material return');
 restore(G);house=G.plots[1];a=G.people[a.i];
 for(let i=0;a.task&&i<440;i++)work(a,1/60,72);
 ok(house.job.worker===-1&&!house.job.loaded&&G.stock.wood===10,'still reserved');
 run(24);ok(house.l===1&&!house.job,'replacement completed');
 console.log('PASS exclusive workplace, return trip, saved handoff, replacement builder and stock')
}


{
 fresh();let limit=0,hops=0;
 for(let f=0;f<3400;f++){
 drive=[0,1,-1,0,1,1,-1][Math.floor(f/61)%7];
 let old=G.r.feet?.map(a=>a.dx);step(1/60);
 G.r.feet.forEach((a,i)=>{
 limit=Math.max(limit,Math.abs(a.dx));
 if(old&&Math.abs(old[i]-a.dx)>10&&G.r.clip!=='turn')hops++
 })
 }
 ok(limit<13.2&&!hops,'foot reach during direction changes');
 console.log('PASS 3400 transitions, max reach',limit,'large offsets outside turns',hops)
}

