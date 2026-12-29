import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const test=`
function setup(hard=false){
 G=newCamp(2421881);freshStrategy(hard);storm(3,1);startDay(1);G.pending=[];
}
function stock(){assert(Object.entries(R()).every(([k,n])=>n>=0&&Number.isFinite(n)),JSON.stringify(R()));assert(R().water<=cap())}
setup();assert(!unlocked('scout'));assert(!unlocked('weave'));assert.equal(G.rank,1);
assert(order('fuel',0));pourNorm();finishJobs();assert.equal(G.rank,2);
assert(order('build',0,{id:'yoke',action:'create',slot:3,rot:1,duration:1,cost:plans.yoke.price,helpers:[]}));
finishJobs();assert.equal(G.rank,3);assert.equal(power('yoke'),1);
assert.equal(closeTo('yoke'),true);
repay();progress();assert.equal(G.rank,4);
G.plan.hours=1;startDay(2);G.pending=[];
for(let i=0;i<2;i++){if(!enough({water:2})){assert(order('water',0));finishJobs();startDay(3)}assert(order('duty',0));finishJobs()}
assert.equal(G.rank,5);
for(let id of Object.keys(plans)){
 setup();G.rank=5;G.known={fuel:2,water:2};G.plan.hours=1;
 for(let k in R())if(!['water','manna','goats'].includes(k))R()[k]=15;
 let b=plans[id];if(b.parent){assert(readyProject(id));G.sites.push({id:b.parent,slot:0,hp:100,quality:1})}
 assert(!readyProject(id));
 for(let [action,slot] of [['create',3],['repair',3],['upgrade',3],['move',4],['remove',4]]){
 startDay(2);G.pending=[];let duration=action==='create'?b.duration:1;
 let before=JSON.stringify(R()),q={action,id,slot,rot:0,cost:fees(b,action),duration,helpers:[]};
 assert(order('build',0,q));cancel(0);assert.equal(JSON.stringify(R()),before);
 assert(order('build',0,q));finishJobs();stock();
 if(duration>1){assert.equal(G.building.remaining,1);assert(!eligible(0,'water'));G=JSON.parse(JSON.stringify(G));finishJobs()}
 if(action==='remove'){assert(!hasPlan(id));continue}
 assert.equal(hasPlan(id).slot,slot);assert.equal(power(id),['upgrade','move'].includes(action)?2:1);assert.equal(hasPlan(id).hp,100);
 if(action==='create')hasPlan(id).hp=40
 }
}
for(let route=0;route<3;route++){
 setup();G.rank=3;let turns=routes[route].turns,before=R().tools;
 let q={route,tool:true,water:2,food:1,duration:turns,helpers:[1],cost:{water:2,food:1,tools:1}};
 assert(order('scout',0,q));assert(!eligible(1,'feed'));assert.equal(R().tools,before-1);finishJobs();
 if(turns===2){assert(G.trip);assert(!eligible(1,'water'));G=JSON.parse(JSON.stringify(G));finishJobs()}
 assert.equal(R().tools,before);assert(!G.trip);assert(G.chart[route]);assert.equal(G.findings.length,1);stock()
}
setup();G.rank=2;assert(order('mentor',0,{skill:'rope',helpers:[2],cost:{wool:1}}));assert(!eligible(2,'manna'));finishJobs();assert(F().taught);assert(G.people[2].skills.rope===3);
setup(true);evening();assert.equal(G.warning,1);startDay(2);evening();assert.equal(G.stage,'failed');stock();
setup();evening();startDay(2);assert.equal(budget(),2);evening();assert.equal(G.stage,'night');stock();
console.log('PASS 5 stages, 12 project lifecycles, 3 scouting routes, team reservation, mentoring, recovery, early ending');
`;
const read=s=>fs.readFileSync('src/'+s+'.js','utf8');
vm.runInNewContext(['camp','stories','strategy','chains'].map(read).join('\n')+'\n'+read('develop').split('function selectProject')[0]+test,{console,assert});
