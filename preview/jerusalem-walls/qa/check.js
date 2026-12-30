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
