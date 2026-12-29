// Isolated browser regression. The first part creates a scenario with enough spare materials.
autoKey='forty.qa.restore.';
function checkRestore(ok,msg){if(!ok)throw Error(msg)}
try{
let step=+location.hash.slice(1)||0;
let moveOn=k=>{location.replace(location.pathname+location.search+'#'+k);location.reload()};
if(!step){
 start(4219);storm(3,1);startDay(1);G.pending=[];
 pourNorm();order('fuel',0);order('manna',2,{amount:N()});finishJobs();
 order('build',0,{id:'fence',slot:0,rot:1,action:'create',helpers:[],duration:1,cost:plans.fence.price});finishJobs();evening();startDay(2);G.pending=[];
 G.people[0].skills.tools=1;
 checkRestore(order('build',0,{id:'poles',slot:1,rot:0,action:'create',duration:2,helpers:[],cost:plans.poles.price}),'funds');
 checkRestore(order('scout',1,{route:0,tool:false,helpers:[],duration:2,cost:{water:1,food:1,tools:0},water:1,food:1}),'scout');
 work();G.animation=.45;paused=true;save();save('manual');moveOn(1)
}else if(step===1){
 resume(fetchLocal('auto'));checkRestore(G.stage==='work'&&G.animation>=.45&&has('build')&&has('scout'),'work resume '+G.animation+' '+G.stage+' '+G.queue.length);
 complete();checkRestore(G.building.remaining===1&&G.trip.remaining===1&&!vacant(0)&&!vacant(1),'locked crew');
 save();moveOn(2)
}else if(step===2){
 resume(fetchLocal('auto'));checkRestore(G.phase===1&&G.building.remaining===1&&G.trip.remaining===1,'restore jobs');
 work();complete();checkRestore(page==='finding'&&G.findings.length===1&&power('poles')===1&&!G.trip&&!G.building,'project completion');
 document.querySelector('#overlay .tile').click();checkRestore(F().anchor&&G.chart[0]&&page==='evening','reward');
 let v=fetchLocal('manual');checkRestore(v.stage==='work'&&v.queue.length===2,'manual preserved');
 document.title='PASS save and restore work at 45%, 2 shifts, concurrent scouting, manual slot';
}
}catch(e){document.title='FAIL '+e.message;console.error(e)}
