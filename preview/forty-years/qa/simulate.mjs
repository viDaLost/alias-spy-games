import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const sim=`
let endings=new Set(),visited=new Set(),births=new Set();
for(let seed=1;seed<=200;seed++){
 for(let choice=0;choice<5;choice++){
 G=newCamp(seed*71029);freshStrategy(false);
 const rand=rng(seed*581+choice*154),pick=a=>a[Math.floor(rand()*a.length)];
 births.add(N());storm(choice,seed%2+1);
 assert.ok(G.tent>0);assert.ok(R().cloth===(choice===0||choice===4?0:1));
 const saved=JSON.stringify(G);G=JSON.parse(saved);
 for(let d=1;d<=10;d++){
 startDay(d);
 if(d===1){
 let a=R().med;assert(order('care',0));assert.equal(R().med,a-1);cancel(0);assert.equal(R().med,a);
 }
 if(d===4&&choice===4&&seed%2===0&&G.neighbors[1].stock.water>=2){G.neighbors[1].stock.water-=2;add({water:2});relation(1,-1,'Одолжили воду.')}
 while(G.pending.length){
 let id=G.pending[0];visited.add(id);
 let choices=stories[id]().choices.map((a,i)=>enough(a.cost)?i:-1).filter(i=>i>=0);
 assert.ok(choices.length,'unavailable '+id);decide(pick(choices));
 }
 if(d===3)assert.equal(G.events.filter(e=>e[1]==='wind'+choice).length,1);
 if(d!==7){
 if(seed%4!==0)order('manna',worker('manna'),{amount:target()+(d===2?1:0)});
 for(let t=0;t<2;t++){
 let pool=['water','care','rope','teach','rest','pen','feed','med','seal','tools','cook','wool','fuel','weave','pot','track'];
 for(let i=0;i<5;i++){let j=pick(pool);if(!can(j))order(j,worker(j))}
 G=JSON.parse(JSON.stringify(G));finishJobs();
 }
 }else{assert.ok(can('manna'));assert.equal(R().manna,seed%4===0?0:N())}
 if(d===6)F().prepared=true;
 if(seed%3!==0){let a=need();for(let i=0;i<2;i++){let n=Math.min(a[i],R().water);G.water[i]=n;R().water-=n}}
 if(d===10)solveGale();evening();
 if(d!==6)assert.equal(R().manna,0);
 assert(Object.values(R()).every(n=>Number.isFinite(n)&&n>=0));
 assert(R().water<=cap());assert(G.people.every(p=>p.health>0&&p.fatigue>=0&&p.fatigue<=100));assert(G.neighbors.every(n=>Object.values(n.stock).every(v=>v>=0)));
 if(d===8)G.site=seed%2+1;
 }
 skipNight();assert.equal(G.stage,'end');endings.add(ending())
 }
}
console.log({runs:1000,visited:visited.size,available:Object.keys(stories).length,endings:[...endings],familySizes:[...births]});assert.equal(endings.size,4)
`;
vm.runInNewContext(['camp','stories','strategy','chains'].map(s=>fs.readFileSync('src/'+s+'.js','utf8')).join('\n')+sim,{console,assert});

