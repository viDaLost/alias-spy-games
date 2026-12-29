import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8');
const test=html.replace('</body>',()=>'<script>'+fs.readFileSync('qa/tale-player.js','utf8')+'</script></body>');
fs.writeFileSync('build/storytest.html',test);
const frame=(url,w,h)=>'<iframe style="border:0;display:block" width="'+w+'" height="'+h+'" src="'+url+'"></iframe>';
const make=(path,body)=>fs.writeFileSync('build/'+path+'.html','<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#111527}</style>'+body);
make('stories',[[844,390],[667,375],[390,844],[812,375],[320,568]].map(([w,h],i)=>frame('storytest.html?case='+i,w,h)).join(''));
for(let s of ['rope','grain','picker','dilemma','sew','tracks','braid','lastChoice','pour','sitePlan','workshop','dinner'])make('show-'+s,frame('storytest.html?case=0&stop='+s,844,390)+frame('storytest.html?case=1&stop='+s,390,844));
make('try',frame('./',844,390));
;[[844,390],[667,375],[390,844],[812,375],[320,568]].forEach(([w,h],i)=>make('daytest-'+i,frame('storytest.html?case='+i,w,h)));
make('suite',`<style>body{color:white;font-family:monospace}p{overflow-wrap:anywhere}</style><main></main><script>
 const slots=[[844,390],[667,375],[390,844],[812,375],[320,568]],testcase=new URLSearchParams(location.search);
 let n=+testcase.get('from')||0,stop=+testcase.get('end')||10,frame,clock;
 function loadRun(){
 if(n>=stop){document.title="Finished";return}
 document.title="Run "+n;frame=document.createElement('iframe');frame.width=slots[n%5][0];frame.height=slots[n%5][1];
 document.body.appendChild(frame);frame.src=n<5?'storytest.html?case='+n:'test.html?run='+(n-5);clock=Date.now();
 }
 loadRun();
 let ticktest=setInterval(()=>{
 if(n>=stop)return clearInterval(ticktest);
 let r=frame.contentDocument?.querySelector('output')?.innerText||'';
 if(!/^(PASS|FAIL)/.test(r)&&Date.now()-clock<75000)return;
 let v=document.createElement('p');v.innerText=n+' • '+(r||'Timeout');document.querySelector('main').appendChild(v);frame.remove();n++;loadRun()
 },150);
</script>`);
