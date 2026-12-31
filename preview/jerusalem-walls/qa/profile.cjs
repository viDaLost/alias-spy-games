// Local integration fixtures only. Run after screens.mjs, vigil.mjs, bounds.mjs.
const {chromium}=require('playwright'),path=require('node:path');
const fs=require('node:fs'),http=require('node:http');
const server=http.createServer((req,res)=>{
 if(!/^\/(tap-case|case|rotate|bench)\.html$/.test(req.url))return res.writeHead(404).end();
 res.setHeader("Content-Type","text/html; charset=utf-8");fs.createReadStream(path.resolve("build",req.url.slice(1))).pipe(res)
});
(async()=>{
 const options=process.env.CHROME?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{};
 const browser=await chromium.launch(options);
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  console.log('Chromium '+browser.version());
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  page.on('pageerror',e=>console.error(e.message));
  for (let file of ['tap-case','rotate','bench']){
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+file+'.html');
   await page.waitForFunction(()=>/^(PASS|FAIL)|Hz, p95/.test(document.title),null,{timeout:60000});
   console.log(file,await page.title());
   if((await page.title()).startsWith('FAIL'))process.exitCode=1
  }
 }finally{server.close();await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)})
