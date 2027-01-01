import fs from 'node:fs';
const state=i=>fs.readFileSync('/tmp/jstate-'+i+'.json','utf8');
const html=fs.readFileSync('build/index.html','utf8').replace('jerusalem.courts.v8.', 'jerusalem.qa.interactions.');
const prog=`
try{
 let score=0;function test(ok,text){if(!ok)throw Error(text);score++}
 let id=75;
 function tap(e,type,x=0,y=0){e.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,clientX:x,clientY:y}))}
 resize();mode=0;music=false;begin(${state(13)});closeBook();
 canvas.setPointerCapture=()=>{};
 function roadClick(i){
 let x=(stops[i].x-Math.round(G.r.cam)+Math.floor(W/2))*innerWidth/W;
 let y=roadSignY(i)*innerHeight/H;
 for(let k of ['pointerdown','pointerup'])tap(canvas,k,x,y);
 id++
 }
 roadClick(0);
 test(G.r.aim===stops[0].x,'sign');
 for(let i=0;i<180;i++)step(1/60);
 render();test($('do').innerText.includes('Зажечь огонь'),'offer');
 $('do').click();test(G.fires[0]===1,'flame');
 $('book').click();test(menu==='city','city');
 function pick(re){let target=[...$('modal').querySelectorAll('button')].find(e=>re.test(e.innerText));test(target&&!target.disabled,'no button '+re);target.click()}
 pick(/Огни, обоз/);test(menu==='road','road');
 pick(/Караванный двор/);test(G.roadPin===3&&G.r.aim===stops[3].x,'route');
 for(let i=0;i<620;i++)step(1/60);
 test(at(stops[3].x),'market');
 $('near').click();pick(/К цели главы/);test(G.roadPin==null,'back');
 begin(${state(3)});closeBook();
 let house=site('house');for(let j=0;j<600&&!house.job.delivered;j++)step(1/60);
 render();test(house.job.delivered,'materials');
 let before=house.job.progress;tap($('do'),'pointerdown');
 test(press&&house.job.progress>before,'hold');
 let beg=performance.now();mark=beg;for(let i=1;i<=38;i++)advance(beg+i*16.67);
 test(!house.job||house.job.progress-before>=.375,'repeat');
 tap($('do'),'pointerup');test(!press,'release');
 openTab('pause');document.title='PASS '+score+' interactions';
}catch(e){document.title='FAIL '+e.message}
`;
const test=html.replace('resize();cover();requestAnimationFrame(tick);recoverFrames()',()=>prog);
fs.writeFileSync('build/tap-case.html',test);
fs.writeFileSync('build/taps.html','<body style="margin:0"><iframe width="844" height="390" style="border:0" src="tap-case.html"></iframe><script>setInterval(()=>document.title=document.querySelector("iframe").contentDocument.title,150)</script>');
