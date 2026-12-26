import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time,json
with sync_playwright() as pw:
 b=pw.chromium.launch(proxy={'server':os.environ.get('HTTPS_PROXY',os.environ.get('https_proxy'))} if 'live' in sys.argv and (os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')) else None,executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--ignore-certificate-errors'])
 pg=b.new_page(viewport=dict(width=844,height=390),has_touch=True,ignore_https_errors=True)
 pg.on('pageerror',lambda e: print('ERROR',e,flush=True));pg.on('response', lambda r:print(r.status,r.url,flush=True) if r.status!=200 else None);pg.set_default_timeout(10000)
 pg.goto('https://faithful-jericho-preview-1226.vitaledanilov.workers.dev/' if 'live' in sys.argv else Path('index.html').resolve().as_uri(),timeout=60000)
 print(pg.title(),pg.evaluate('art.map(i=>i.naturalWidth)'),flush=True)
 def tap(k):
  pg.locator(f'[data-a="{k}"]').last.tap()
 tap('new story');tap('start story');tap('open');pg.wait_for_timeout(800)
 box=pg.locator('[data-a="goods 1"]').bounding_box()
 pg.mouse.move(box['x']+8,box['y']+12);pg.mouse.down();pg.mouse.move(165,239,steps=6);pg.mouse.up();pg.wait_for_timeout(350)
 tap('weight 1')
 print('Drag + tap',pg.evaluate('[s.deal.left,s.deal.right]'),flush=True)
 tap('pause');tap('slots');tap('save 1');tap('close')
 pg.reload(timeout=60000);tap('continue')
 print('restored',pg.evaluate('[s.deal.left,s.deal.right,read(1).deal.left,s.money]'),flush=True)
 pg.wait_for_timeout(1300)
 pg.screenshot(path='live.png')
 if 'all' in sys.argv:
  result=pg.evaluate('''async()=>{
  let press=k=>{let b=Array.from(document.querySelectorAll('[data-a="'+k+'"]')).at(-1); if(!b)throw Error(k+' missing day '+s.d+' '+s.idx);b.click()}
  let logs=[]
  press('pause');press('settings');press('still');press('close')
  for(let d=1;d<=30;d++){
   if(d>1)press('open')
   while(s.phase===1){
    if(visit().id===42&&!visit().follow)for(let k=1;k<=5;k++)press(k===5?'close':'zac '+k)
    if(s.deal){
     let a=s.deal
     if(a.b&&(a.price>s.money||[0,3].includes(a.cause)||s.inv.length>=cap()))press('skip')
     else {
      press('reset')
      for(let j=0;j<(a.b?1:a.w);j++)press('goods 1')
      let m=a.left
      for(let i of [5,2,1])while(m>=i){press('weight '+i);m-=i}
      if(a.price>a.limit&&!a.b){press('haggle');while(a.price>a.limit)press('offer -1');press('suggest')}
      press('wrap');m=a.price
      for(let i of [10,5,1])while(m>=i){press('coin '+i);m-=i}
      press('finish')
     }
    }else{
     let c=current(),i=c.opts.findIndex(o=>o.cost>=-s.money)
     if(c.id===6&&visit().follow)i=s.flags.owner
     press('choice '+Math.max(0,i))
    }
    press('next');while(lock)await new Promise(r=>setTimeout(r,5))
   }
   if(s.flags.cloak)press('cloak');press('sunset');
   if(s.phase===2)press('afterSunset')
   logs.push([s.d,s.money,s.trades,s.history.length]);press('sleep')
  }
  return {logs,phase:s.phase,ending:ending(),saved:read(0).phase}
  }''')
  print(json.dumps(result),flush=True);pg.screenshot(path='end.png')
 if 'bench' in sys.argv:
  for w,h in [(844,390),(390,844),(1280,720)]:
   pg.set_viewport_size(dict(width=w,height=h));pg.wait_for_timeout(900);pg.evaluate('frames=[]');pg.wait_for_timeout(4700);print(w,h,pg.evaluate('''()=>{let a=frames.slice().sort((x,y)=>x-y);return [a.length,1000*a.length/a.reduce((x,y)=>x+y),a[Math.floor(a.length*.95)],a[a.length-1],performance.memory.usedJSHeapSize]}'''),flush=True)
 b.close()
