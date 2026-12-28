from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,time
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
Path('dist/screens').mkdir(parents=True,exist_ok=True)
movie=bool(os.getenv('VIDEO'))
context=browser.new_context(viewport={'width':412,'height':865},has_touch=True,device_scale_factor=1,**({'record_video_dir':'dist/vid','record_video_size':{'width':412,'height':864}} if movie else {}))
p=context.new_page()
errors=[]
p.on('pageerror',lambda e: errors.append(e.stack))
p.set_default_timeout(10000)
if os.getenv("DATE_TEST"): p.clock.set_fixed_time("2026-12-27T12:00:00Z")
p.goto(os.environ.get('URL',Path('dist/Archaeologist.html').resolve().as_uri()))
p.wait_for_function('Object.values(imgs).every(x=>x.complete&&x.naturalWidth)')
def shot(name):
 p.wait_for_timeout(330)
 p.screenshot(path='dist/screens/'+name+'.png')
def tap(t):
 p.get_by_text(t,exact=True).last.tap()
def tool(i):
 p.locator('[data-tool="'+str(i)+'"]').tap()
def cell(i):
 x,y=p.evaluate('(i)=>{let b=canvas.getBoundingClientRect();return [b.x+hit.x+(i%game.n+.5)*hit.w,b.y+hit.y+(Math.floor(i/game.n)+.5)*hit.h]}',i)
 p.touchscreen.tap(x,y)
def rub():
 b=p.locator('#dust').bounding_box()
 for i in range(5):
  if not p.locator('#dust').count():break
  y=b['y']+b['height']*(i+.5)/5
  p.mouse.move(b['x']+8,y);p.mouse.down();p.mouse.move(b['x']+b['width']-8,y,steps=15);p.mouse.up()
def rotate():
 for i in range(4):
  n=int(p.locator('.tile>div').nth(i).get_attribute('style').split('rotate(')[1].split('deg')[0])
  for j in range((360-n)//90):
   p.locator('.tile').nth(i).tap();pause(260)
def pause(t=550):
 p.wait_for_timeout(t if movie else 35)
def cipher():
 vals=p.locator('.sheet .paper').inner_text().split()
 code=p.locator('.sheet h2').nth(1).inner_text().split()
 for v in code:tap(dict(a.split('=') for a in vals)[v]);pause()
def finish():
 if p.video:print(p.video.path())
 context.close()
 browser.close()
 assert not errors,errors
 pw.stop()
 print('passed')
