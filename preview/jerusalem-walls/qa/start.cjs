const vm=require('vm'),fs=require('fs');
let main=['math','pixel','mount','data','city','life','guide'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
vm.runInNewContext(main+`
W=610;
const assert=(ok,t)=>{if(!ok)throw Error(t)};
function run(t,fn=()=>{}){for(let i=0;i<60*t;i++){step(1/60);fn()}}
for(let style of ['guided','hold','tap','wait']){
 fresh();
 if(style==='hold')drive=-1;else go(-1330);
 run(2.15);assert(G.esc&&G.esc.members.length===4,'first meeting');
 if(style==='wait'){G.esc.wait=true;go(-1080);run(5);assert(G.esc&&!G.families,'wait');G.esc.wait=false;G.esc.gather=true}
 if(style==='tap')go(-911);
 let last=G.esc.members.map(m=>m.x);restore(G);
 run(8,()=>{if(G.esc){G.esc.members.forEach((m,i)=>{assert(Math.abs(last[i]-m.x)<3,'jump');last[i]=m.x})}});
 assert(!G.esc&&G.families===1&&G.people.length===6,style);
 console.log('PASS',style,G.time.toFixed(2),G.r.x)
}
fresh();
for(let i=0;i<120*60;i++){
 if(i%90===0){
 if(G.story)G.story=0;
 else if(!G.task&&G.r.aim==null){
 let q=command();console.log((i/60).toFixed(1),q.title,q.verb);doOrder(q)
 }
 }
 step(1/60);
 if(count()){console.log('PASS first wall',G.time.toFixed(2));break}
}
assert(G.hammer&&G.shared&&G.era&&count()>=1,'first two minutes');
assert(G.alert?.first,'first encounter');
let alarmSave=JSON.parse(JSON.stringify(G));run(29);
assert(G.alert.retreat&&!G.alert.won,'lost some supplies');
restore(alarmSave);
for(let i=0;i<3;i++){doOrder(command());run(1.35)}
assert(G.alert?.won&&G.guarded===1,'retreat');
console.log('PASS defence and withdrawal at',G.time.toFixed(2),G.alert.actions);
for(let w of [230,360,440,844,2000,4000]){
 W=w;
 for(let dir of [-1,1]){
 fresh();let dest=dir===1?roadMax:roadMin;
 Object.assign(G.r,{x:dest,v:dir*155,cam:NaN,stamina:100,track:4200,aim:4800*dir});
 restore(G);drive=dir;run(2);
 assert(G.r.v===0&&G.r.x===dest&&G.r.distance===0&&G.r.stamina===100&&!G.r.track&&G.r.aim===null&&Number.isFinite(G.r.cam),'edge');
 drive=-dir;step(1/60);assert(dir*G.r.v<0&&(G.r.x-dest)*dir<0,'reverse');
 }
}
console.log('PASS 12 held/reverse and restore cases');
`,{console})
