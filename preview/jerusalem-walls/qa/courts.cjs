// Test the separate sightseeing mode and the campaign storage boundary.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const options=process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{};
 const browser=await chromium.launch(options);
 try{
 const errors=[];
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const base='file://'+path.resolve('build')+'/';
 const tap=id=>page.locator('#'+id).tap({timeout:4500});
 const screen=k=>page.screenshot({path:'/tmp/court-'+k+'.png'});
 await page.goto(base+'index.html');await page.waitForFunction(()=>Object.keys(valleySheets).length===14);
 await screen('cover');
 await page.getByText('Начать путь',{exact:true}).tap();
 await tap('do');await page.waitForFunction(()=>G.esc!==null,null,{timeout:10000});
 await page.evaluate(()=>{persist();cover()});
 let before=await page.evaluate(()=>JSON.stringify(loadGame()));
 await page.getByText('Прогулка по городу',{exact:true}).tap();
 await page.waitForFunction(()=>G.stroll&&G.walls[8].open>=.99);
 await screen('fish');await tap('thenWalk');await page.waitForFunction(()=>!G.walls[8].l);
 await screen('ruins');await tap('thenWalk');await tap('nextWalk');
 await page.waitForFunction(()=>G.r.aim==null&&G.r.x===siteX(9),null,{timeout:15000});
 await tap('hourWalk');await page.waitForFunction(()=>G.hour>17.74);
 await screen('old');await tap('hourWalk');await tap('nextWalk');
 await page.waitForFunction(()=>G.r.aim==null&&G.r.x===siteX(10));await screen('night');
 await tap('hourWalk');await tap('nextWalk');await page.waitForFunction(()=>G.r.aim==null&&G.r.x===siteX(11));
 await screen('horse');
 for(let [width,height] of [[390,844],[320,568],[667,320],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForFunction(()=>Math.abs(W/H-innerWidth/innerHeight)<.015);
  let fits=await page.evaluate(()=>Array.from(document.querySelectorAll('#stroll button')).every(b=>{let r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&r.width>0}));
  assert.ok(fits,'walk buttons '+width);if(width===390)await screen('phone')
 }
 await tap('prevWalk');await tap('leaveWalk');
 assert.equal(await page.evaluate(()=>JSON.stringify(loadGame())),before);
 await page.getByText('Продолжить',{exact:true}).tap();
 assert.ok(await page.evaluate(()=>G.esc&&!G.stroll&&G.level===1));
 await page.goto(base+'index.html?walk=1');
 await page.waitForFunction(()=>G.stroll&&G.time>.4);
 await tap('leaveWalk');assert.deepEqual(errors,[]);
 console.log('PASS touch tour, 4 districts, 4 light phases, before / after, 4 sizes, escape, auto save unchanged, deep link');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
