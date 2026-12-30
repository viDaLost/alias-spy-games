function play(style=0,frame=()=>{}){
 fresh();G.story=0;
 if(style===1)Object.keys(G.stock).forEach(k=>G.stock[k]=0);
 let slice=0,clicked=0,t=0,last='',start=0,flags={},history=[],phase='',lastsave=0;
 const pass=n=>{for(let j=0;j<n;j++){
 if(G.story){G.story=0}
 if(G.hints.length)G.hints.shift();
 for(let n=0;n<Math.floor((slice+1)*12/5)-Math.floor(slice*12/5);n++)step(1/60);
 slice++;frame();
 if(t-lastsave>11){restore(G);lastsave=t}
 t+=.04;
 if(Object.values(G.stock).some(n=>!Number.isFinite(n)||n<0)||!Number.isFinite(G.r.x))throw Error('invalid '+t+JSON.stringify([G.stock,G.r,history.slice(-6)]))
 }};
 while(!G.free&&t<3000){
 let q=command(),key=q.x+q.title.split(' · ')[0]+q.verb;
 if(key!==last){
 history.push(round(t)+' '+key);
 start=t;last=key
 }
 if(style===2&&G.level>=4&&!flags.farm){flags.farm=true;hire(G.people.find(a=>a.role==='free'),'cut')}
 if(style===2&&G.level>=6&&!held('chief')&&!flags.chief&&G.stock.coin>=8){
 let p=G.people.find(a=>a.role==='free'||a.role==='farm'&&!a.task);if(p){hire(p,'chief');G.auto=true;flags.chief=true}}
 if(G.r.aim==null&&!G.task&&!G.parade&&(!at(q.x)||q.verb!=='Идёт доставка')){doOrder(q);clicked++}
 pass(10);
 if(t-start>115||t>=3000){
 console.error(history.slice(-14),G.stock,G.people.map(a=>[a.role,a.x,a.goal]),G.r,projects().map(s=>s.job),G.level,G.manual);throw Error('progress '+style)
 }
 }
 console.log('PASS',style,round(t)+'s',count(),G.free,G.guarded+' signals',clicked+' controls',G.families+' families');
 return {history,t}
}
