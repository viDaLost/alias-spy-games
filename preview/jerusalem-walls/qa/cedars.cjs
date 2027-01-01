const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const options=process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{};
 const browser=await chromium.launch(options);
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const base='file://'+path.resolve('build')+'/';
 const goto=async file=>{await page.goto(base+file+'.html');await page.waitForFunction(()=>Object.keys(valleySheets).length===12&&Object.keys(plates).length===3)};
 const tap=id=>page.locator('#'+id).tap({timeout:4000});
 const screen=k=>page.screenshot({path:'/tmp/test7-'+k+'.png'});
 await goto('stage5');
 await tap('demo');await page.waitForFunction(()=>watchSeat&&G.people[2].task?.work>.65);
 assert.equal(await page.evaluate(()=>observer().i),2);
 await screen('artisan');
 await page.waitForFunction(()=>G.hammer,null,{timeout:26000});
 assert.ok(await page.evaluate(()=>!!watchSeat&&G.people[2].task==null&&G.hewer==null));
 await tap('watched');await screen('detail');assert.ok(await page.evaluate(()=>!watchSeat&&menu==='person'));
 await page.getByText('Наблюдать',{exact:true}).tap();
 for(let [width,height] of [[390,844],[667,320],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForFunction(()=>Math.abs(W/H-innerWidth/innerHeight)<.01);
  const a=await page.evaluate(()=>['watched','return','where','menu','clock'].map(k=>$(k).getBoundingClientRect()).every(r=>r.x>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=0&&r.width>0));assert.ok(a)
 }
 await tap('return');await tap('book');await page.getByRole('button',{name:'Люди',exact:true}).tap();
 await screen('residents');assert.equal(await page.locator('.personRow').count(),6);
 await page.locator('.personRow').first().tap();await page.getByText('Наблюдать',{exact:true}).tap();
 await page.evaluate(()=>{G.level=5;raiseAlarm(true)});
 await page.waitForFunction(()=>!watchSeat&&!!G.alert);
 await goto('stage16');
 await page.evaluate(()=>{G.alert=null;G.hour=10;followCitizen(G.people[3])});
 await page.waitForFunction(()=>observer()&&Math.abs(watchSeat.camera-observer().x)<45);
 await screen('field');
 await page.evaluate(()=>{persist()});await page.reload();
 assert.ok(await page.evaluate(()=>!watchSeat&&G.people.length===10));
 await goto('index');await page.getByText('Начать путь',{exact:true}).tap();
 await page.evaluate(()=>setZoom(1.7));await screen('zoom');
 assert.equal(await page.evaluate(()=>zoom),1.7);
 await page.evaluate(()=>setZoom(1));await screen('first');
 assert.deepEqual(errors,[]);
 console.log('PASS three observer layouts, worker assist, stock delivered, portrait, restart, alarm, zoom and clean reload')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
