import fs from 'node:fs';
import vm from 'node:vm';
const read=n=>fs.readFileSync(n,'utf8');
const prep=`
let views={},buttons=[],page='',temp={},paused=false,playing=true,speed=1,W=650,H=300,innerWidth=844,innerHeight=390;
const B=(t,fn,k='',disabled=false)=>{if(!disabled)buttons.push({t,fn,k});return t},tile=(t,s,fn,k,disabled)=>B(t,fn,k,disabled);
const panel=()=>{},muted=t=>t,line=t=>t,sfx=()=>{},save=()=>{},document={addEventListener(){}},window=document,measures=t=>t;
function show(k='',x={}){page=k;temp=x;roadIndex=0;clearRide();if(!k)currentAction()}
function resume(g){G=g;show()}
`;
const player=read('qa/ride-player.js');
const code=['camp','stories','strategy','chains','caravan','settlement','hearth'].map(f=>read('src/'+f+'.js')).join('\n')+prep+read('src/village.js').split('const targets=')[0]+read('src/roadUI.js')+'\n'+player+`
updateRoad=()=>{};
let report=[];
for(let n=0;n<100;n++)for(let route of ['direct','skip','explore']){
 const res=playRide((n+11)*156719,(n%5),!!(n%2),route);
 report.push(res)
}
if(!report.some(x=>x.bundles>0)||report.some(x=>x.route==='skip'&&x.bundles>0))throw Error('stationary interception');console.table(report.slice(0,6));console.log('rescued',report.reduce((s,x)=>x.bundles+s,0));
console.log('PASS',report.length,'endings',new Set(report.map(x=>x.ending)),'failed',report.filter(r=>r.days<10).length)
`;
const fixture=`
(()=>{
 const number=Number(new URLSearchParams(location.search).get('case')||0);
 autoKey='qa.ride.'+number+'.';sfx=()=>{};initSound=()=>{};
 const out=document.createElement('output');document.body.appendChild(out);
 function report(msg){document.title=msg;out.innerText=msg}
 window.addEventListener('error',e=>report('FAIL '+e.message+' '+e.lineno));
 try{let run=playRide((number+11)*156719,number%5,!!(number%2),['direct','explore','direct','skip','skip'][number%5],true);
 report('PASS '+JSON.stringify(run))}
 catch(e){report('FAIL '+e+' '+e.stack.slice(0,270))}
})();`;
fs.writeFileSync('build/roadtest.html',read('build/index.html').replace('</body>',()=>'<script>'+player+fixture+'</script></body>'));
fs.writeFileSync('build/roadtests.html',read('build/suite.html').replace('stop=+testcase.get(\'end\')||10','stop=+testcase.get(\'end\')||5').replace(/frame.src=.*;clock=/,"frame.src='roadtest.html?case='+n;clock="));
fs.writeFileSync('build/portrait.html',read('build/try.html').replace('844','390').replace('390" src','844" src'));
vm.runInNewContext(code,{console},{timeout:480000})

