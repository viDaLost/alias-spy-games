import fs from 'node:fs';
let page=fs.readFileSync('build/index.html','utf8').replace('jerusalem.courts.v8.', 'jerusalem.qa.edge.');
let test=`
resize(); music=false; begin();mode=0;let asserts=0;
function check(v,m){if(!v)throw Error(m);asserts++}
function input(id,type,x=0,y=0){
 $(id).dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:986,clientX:x,clientY:y}))
}
$('world').setPointerCapture=$('left').setPointerCapture=$('right').setPointerCapture=()=>{};
window.caseTest=(dir,first)=>{
 const x=dir>0?roadMax:roadMin,key=dir>0?'right':'left',other=dir>0?'left':'right';
 if(first){fresh();G.families=1;G.r.x=x-dir*115;G.r.cam=G.r.x}
 resize();fraction=1;
 input(key,'pointerdown');
 for(let i=0;i<120;i++)step(1/60);
 let d=G.r.distance;
 for(let i=0;i<120;i++)step(1/60);
 input(key,'pointerup');render();check(G.r.v===0&&G.r.x===x&&G.r.distance===d,'held edge');
 check(Math.abs(G.r.cam-x)<W/2-36,'camera');check(!G.r.aim,'stale target');
 let sx=round(x-Math.round(G.r.cam)+Math.floor(W/2));
 let colors=new Set(ctx.getImageData(sx-20,Y-38,42,50).data);check(colors.size>42,'blank rider');
 for(let k of [3,W-6])check(new Set(ctx.getImageData(k,0,3,H).data).size>30,'blank overscan');
 check(persist(),'store');restore(loadGame());check(G.r.x===x,'restore');
 let px=dir>0?innerWidth-1:1;
 input('world','pointerdown',px,innerHeight*.44);input('world','pointerup',px,innerHeight*.44);
 step(1/60);check(!G.r.aim&&G.r.v===0,'tap beyond edge');
 input(other,'pointerdown');step(1/60);check(dir*G.r.v<0,'reverse');input(other,'pointercancel');
 G.r.x=x;G.r.v=0;normaliseRoad(true);render();return asserts
};
`;
fs.writeFileSync('build/case.html',page.replace('resize();cover();requestAnimationFrame(tick);recoverFrames()',()=>test));
fs.writeFileSync('build/rotate.html',`<body style="margin:0"><iframe src="case.html" width=844 height=390 style="border:0"></iframe><script>
let s=document.querySelector('iframe');
s.onload=async()=>{try{let n=0;for(let dir of [1,-1])for(let [w,h,first] of [[844,390,true],[375,715,false],[667,320,false]]){
 s.width=w;s.height=h;
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 n=s.contentWindow.caseTest(dir,first)
}document.title="PASS "+n+" checks"}catch(e){document.title="FAIL "+e.message}}
</script>`)
