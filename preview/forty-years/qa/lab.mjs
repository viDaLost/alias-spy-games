import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8');
let src=html.replace('</body>',()=>`<script>
let lab=new URLSearchParams(location.search).get("lab")||'camp';
autoKey='forty.qa.lab.'+lab+'.';
let statusLab=v=>{document.title=String(v);parent.postMessage(String(v),location.origin)};
addEventListener('error',e=>statusLab(e.message+' at '+e.lineno));
start(19347);storm(0);startDay(1);G.tent=86;F().patch=true;
for(let [id,slot] of [['yoke',3],['fence',0],['rack',5],['bed',1],['loom',4],['watch',6]]){
 G.sites.push({id,slot,hp:86,quality:1,today:'',rot:0});G.built++;
}
G.rank=5;G.known={fuel:2,water:3,feed:2};G.tasks=17;G.gifts=4;G.neighbors.forEach(a=>a.trust=2);G.pending=[];G.day=5;G.lesson.on=false;G.social.pool=6;F().poured=true;R().water=16;G.phase=1;G.units={};show();
if(lab==='council'||lab==='tree'||lab==='scout'||lab==='goals')show(lab);
if(lab==='home'){adjust(2.15,map.home[0],-12);show()}
if(lab==='place'){G.cam={x:0,y:34,z:Math.min(1,W/463,H/310)};show('place',{id:'awning',action:'create',slot:2,rot:1,crew:[],back:{x:0,y:0,z:1}})}
if(lab==='night'){G.phase=3;G.stage='night';show()}
if(lab==='gale'){G.day=10;G.site=2;G.stage='gale';show()}
if(lab==='perf'||lab==='baseline'){if(lab==='baseline'){draw=()=>{};simulate=()=>{}}
 let render=draw,step=simulate,paintMs=0,moveMs=0,countMs=0;draw=function(){let n=performance.now();render();paintMs+=performance.now()-n;countMs++};simulate=function(dt){let n=performance.now();step(dt);moveMs+=performance.now()-n};
 let report=[],framesLab=[],begin=performance.now(),index=0,labelsLab=['crowd','zoom','work','gale'];
 let goLab=now=>{
 if(now-begin>500)framesLab.push(now);
 if(now-begin>=4000){
 report.push(labelsLab[index]+' '+((framesLab.length-1)*1000/(framesLab.at(-1)-framesLab[0])).toFixed(1)+' fps · draw '+(paintMs/countMs).toFixed(1)+'ms sim '+(moveMs/countMs).toFixed(1)+'ms');paintMs=moveMs=countMs=0;statusLab(innerWidth+"×"+innerHeight+" "+report.join(' / '));framesLab=[];begin=now;index++;
 if(index===1){adjust(3.8,-25,48);show()}
 if(index===2){adjust(1,0,0);order('fuel',0);order('weave',1);order('feed',2);order('rest',3);work()}
 if(index===3){G.site=2;G.day=10;G.stage='gale';G.animation=0;show()}
 if(index===4){let done=document.createElement("output");done.innerText="Прогон окончен";document.body.appendChild(done);return}
 }
 requestAnimationFrame(goLab)};
 requestAnimationFrame(goLab)
}
</script></body>`);
fs.writeFileSync('build/lab.html',src);
for(let lab of ['home','camp','gale','tree','place','scout','council','goals','night','perf']){
 fs.writeFileSync('build/'+lab+'.html',`<!doctype html><style>body{margin:0}iframe{display:block;border:none}</style><iframe src="./lab.html?lab=${lab}" width="${lab==='perf'?844:1024}" height="${lab==='perf'?390:576}"></iframe><script>window.onmessage=e=>document.title=e.data</script>`)
}
