import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8').replace('jerusalem.walls.v1.', 'jerusalem.qa.v1.');
const frame=(file,w,h)=>'<body style="margin:0"><iframe width="'+w+'" height="'+h+'" style="border:0" src="'+file+'"></iframe>';
for(let i=1;i<=15;i++){
 let data=fs.readFileSync('/tmp/jstate-'+i+'.json','utf8');
 fs.writeFileSync('build/stage'+i+'.html',html.replace('</script>',()=>';music=false;begin('+data+');</script>'));
 fs.writeFileSync('build/phone'+i+'.html',frame('stage'+i+'.html',844,390))
}
fs.writeFileSync('build/mobile.html',frame('index.html',667,320));
fs.writeFileSync('build/portrait.html',frame('index.html',375,715));
let perf=`
music=false;begin(${fs.readFileSync('/tmp/jstate-14.json','utf8')});
G.r.x=-835;G.r.cam=-835;
for(let i=0;i<8;i++)personIn(-950+i*36,i%2?'free':'guard',1);
let timer=performance.now(),p0=painted;
setTimeout(()=>{let fps=(painted-p0)*1000/(performance.now()-timer);document.title='18 жителей • '+fps.toFixed(1)+' fps';openTab('pause')},9000)
`;
fs.writeFileSync('build/perf.html',html.replace('</script>',()=>perf+'</script>'));
fs.writeFileSync('build/test.html',html.replace('resize();cover();requestAnimationFrame(tick);recoverFrames()',()=> 'resize();'+fs.readFileSync('qa/browser.js','utf8')));

const bench=html.replace('resize();cover();requestAnimationFrame(tick);recoverFrames()',()=>`
resize();
let metrics=[],startTime,prevTime,frames=0,ms=[],ix=0,spans=[];
let cases=[['город',${fs.readFileSync('/tmp/jstate-14.json','utf8')},1],['ночь',${fs.readFileSync('/tmp/jstate-7.json','utf8')},1.32],['дозор',${fs.readFileSync('/tmp/jstate-13.json','utf8')},.8]];
function testSet(){
 let [tag,game,z]=cases[ix];
 mode=0;music=false;zoom=z;resize();
 begin(game);closeBook();G.coach=false;
 if(ix===0){G.r.x=-835;G.r.cam=-835;while(G.people.length<18)personIn(-950+(G.people.length-10)*36,G.people.length%2?'free':'guard',1)}
 if(ix===1)drive=1;
 if(ix===2){G.r.x=G.alert?.x??0;G.r.cam=G.r.x}
 let base=painted;startTime=performance.now();prevTime=null;ms=[];spans=[];
 document.title='RUN '+tag;
 let h=setInterval(()=>{
 let now=performance.now();if(now-startTime<5500)return;
 clearInterval(h);let fps=(painted-base)*1000/(now-startTime);
 let p95=a=>a.sort((a,b)=>a-b)[Math.floor(a.length*.95)]?.toFixed(1);
 metrics.push(tag+' '+W+'x'+H+': '+fps.toFixed(1)+' fps, p95 '+p95(ms)+' ms, paint '+p95(spans));
 if(++ix<cases.length)testSet();
 else{document.title=metrics.join(' / ');openTab('pause')}
 },200)
}
let original=advance;
advance=function(now){
 let n=painted,t=performance.now();original(now);
 if(painted>n){if(prevTime)ms.push(now-prevTime);prevTime=now;spans.push(performance.now()-t)}
};
testSet();requestAnimationFrame(tick);recoverFrames();
`);
fs.writeFileSync('build/bench.html',bench);

