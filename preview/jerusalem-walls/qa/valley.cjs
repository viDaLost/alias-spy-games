const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const options=process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{};
 const browser=await chromium.launch(options);
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 page.on('pageerror',e=>errors.push(e.message));
 let base='file://'+path.resolve('build')+'/';
 await page.goto(base+'index.html');await page.waitForFunction(()=>Object.keys(valleySheets).length===14&&Object.keys(plates).length===3);
 const stages=await page.evaluate(()=>{
  let steps=new Set();
  for(let i=0;i<1000;i++)steps.add(strikeFrame(i/1000));
  const result={frames:steps.size,contact:strikeFrame(0),sheets:Object.keys(valleySheets).length+Object.keys(plates).length};
  const b=document.createElement('canvas');b.width=640;b.height=330;
  const out=b.getContext('2d',{willReadFrequently:true});let seen=new Set();
  const level=G.walls[0],x=G.r.cam=G.r.x=-1080;
  for(let p=0;p<=8;p++){
   level.job=p<8?{progress:p/8,delivered:true}:null;level.l=+(p===8);
   paint(out,b.width,b.height);
   const pixels=out.getImageData(220,48,200,163).data;
   let h=0;for(let i=0;i<pixels.length;i+=4)h=((h*33)^pixels[i])|0;seen.add(h)
  }
  result.views=seen.size;
  G.walls[0].job=null;
  for(let h of [6,12,17.75,22]){
   G.hour=h;G.time+=2;
   for(let x of [-2510,-1360,-1080,-630,0,635,1230,1700,2390]){
    G.r.x=G.r.cam=x;paint(out,640,330);
    if(out.getImageData(10,80,5,5).data[3]!==255)throw Error('sky gap')
   }
  }
  cover();return result
 });
 console.log(stages);assert.deepEqual(stages,{frames:8,contact:7,sheets:17,views:9});
 await page.getByText('Начать путь',{exact:true}).tap();await page.locator('#do').tap();
 await page.waitForFunction(()=>G.esc||G.families>0,null,{timeout:15000});
 await page.waitForFunction(()=>G.families===1,null,{timeout:25000});
 assert.equal(await page.evaluate(()=>G.people.filter(a=>a.traveller!=null).length),4);
 await page.evaluate(()=>persist());
 for(let [width,height] of [[390,844],[667,320],[844,390],[1280,720]]){
  await page.setViewportSize({width,height});await page.waitForFunction(()=>Math.abs(W/H-innerWidth/innerHeight)<.01);
  const invalid=await page.evaluate(()=>['do','menu','compass','left','right'].filter(k=>{
   const r=$(k).getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||!r.width
  }));assert.deepEqual(invalid,[]);
 }
 await page.reload();await page.getByText('Продолжить',{exact:true}).tap();assert.equal(await page.evaluate(()=>G.families),1);
 await page.goto(base+'test.html');await page.waitForFunction(()=>/^(PASS|FAIL)/.test(document.title),null,{timeout:140000});
 console.log(await page.title());assert.match(await page.title(),/^PASS/);assert.deepEqual(errors,[]);
 console.log('PASS touch escort, 4 layouts, save and full campaign');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
