import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8').replace('jerusalem.arches.v6.', 'jerusalem.qa.v3.');
const frame=(file,w,h)=>'<body style="margin:0"><iframe width="'+w+'" height="'+h+'" style="border:0" src="'+file+'"></iframe>';
const state=i=>fs.readFileSync('/tmp/jstate-'+i+'.json','utf8');
for(let i=1;i<=20;i++){
 let data=state(i);
 fs.writeFileSync('build/stage'+i+'.html',html.replace('</script>',()=>';music=false;begin('+data+');</script>'));
 fs.writeFileSync('build/phone'+i+'.html',frame('stage'+i+'.html',844,390))
}
fs.writeFileSync('build/mobile.html',frame('index.html',667,320));
fs.writeFileSync('build/portrait.html',frame('index.html',375,715));
const init='resize();cover();requestAnimationFrame(tick);recoverFrames()';
if(!html.includes(init))throw Error('Missing clock');
fs.writeFileSync('build/test.html',html.replace(init,()=> 'resize();'+fs.readFileSync('qa/browser.js','utf8')));
let bench=html.replace(init,()=>`
resize();
let metrics=[],startTime,prevTime,ms=[],ix=0,spans=[];
let cases=[['контроль',${state(1)},1],['город',${state(19)},1],['ночь',${state(8)},1.32],['дозор',${state(11)},.8]];
function testSet(){
 let [tag,game,z]=cases[ix];
 mode=0;music=false;zoom=z;resize();
 begin(game);closeBook();G.coach=false;
 if(ix===1){G.r.x=-835;G.r.cam=-835;G.hour=10;G.r.aim=null;
 while(G.people.length<18)personIn(-950+(G.people.length-10)*36,G.people.length%2?'free':'guard',1)}
 if(ix===2)drive=1;
 if(ix===3){G.r.x=G.alert.x;G.r.cam=G.r.x}
 startTime=performance.now();prevTime=null;ms=[];spans=[];
 document.title='RUN '+tag;
}
function probe(stamp){
 if(document.hidden){document.title="INVALID hidden";return}
 const t=performance.now();lastNative=t;if(ix)advance(t);
 if(prevTime!=null){ms.push(stamp-prevTime);spans.push(performance.now()-t)}
 prevTime=stamp;
 if(t-startTime>=(ix?6000:3500)){
 let p95=a=>a.toSorted((a,b)=>a-b)[Math.ceil(a.length*.95)-1]?.toFixed(1);
 metrics.push(cases[ix][0]+' '+W+'x'+H+' '+ms.length+' RAF / '+(ms.length*1000/sum(ms)).toFixed(1)+' Hz, p95 '+p95(ms)+' ms, CPU '+p95(spans));
 if(++ix<cases.length)testSet();
 else{document.title=metrics.join(' / ');openTab('pause');return}
 }
 requestAnimationFrame(probe)
}
testSet();requestAnimationFrame(probe);recoverFrames()
`);
fs.writeFileSync('build/bench.html',bench);
fs.writeFileSync('build/small.html',frame('stage11.html',667,320));
fs.writeFileSync('build/profile.html',frame('bench.html',844,390)+'<script>setInterval(()=>document.title=document.querySelector("iframe").contentDocument.title,200)</script>');

