"""From the project directory run python tests/check-jonah.py with Playwright and Chromium."""
import os, http.server, threading
from playwright.sync_api import sync_playwright
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
p=browser.new_page(viewport=dict(width=920,height=530))
errors=[]
p.on("pageerror",lambda e: errors.append(str(e)))
p.add_init_script('window.requestAnimationFrame=f=>window.tick=f')
p.goto('http://127.0.0.1:%s'%server.server_port)
e=p.evaluate
e('async()=>{await menu(0,0);await start(true)}')
for j in range(e('seq.length')):
 report=e("""j=>{
 gotoStage(j);delay=0;age=7;last=0;time=3;hud()
 const sim=scene.simulation,{actors,bodies,open}=sim.debug()
 const bad=new Set(),a=[...actors,...bodies]
 if(!scene.goal)return [scene.id,'movie']
 skip()
 const check=()=>{
 if(!free(px,pz))bad.add("observer")
 for(const b of a)if(!open(b.x,b.z,b.r,b))bad.add(b.i||b.type)
 }
 check()
 for(let n=0;n<1500;n++){
 time+=1/60;sim.step(1/60);check()
 }
 let distances=actors.filter(b=>b.path.length).map(b=>[b.i,Math.round(b.walked*100)/100])
 let reached=0,stuck=[]
 for(let k=0;k<scene.notes.length;k++){
 let [x,z,title,ref]=scene.notes[k]
 if(!verse(book,ref))bad.add(ref)
 let [ox,oz]=[px,pz]
 visit(k)
 for(let n=0;n<900&&auto.length;n++){time+=1/30;move(1/30);sim.step(1/30);check()}
 targets()
 targets()
 if(active!==k)stuck.push([title,active,Math.round(hypot(x-px,z-pz)*10)/10])
 else reached++
 px=ox;pz=oz;auto=[]
 }
 let pass=0
 for(let run=0;run<6;run++){
 ;[px,pz]=scene.spawn
 guide()
 for(let n=0;n<900&&auto.length;n++){time+=1/30;move(1/30);sim.step(1/30);check()}
 targets();if(active===-1)pass++
 }
 return [scene.id,[...bad],distances,reached,stuck,pass]
 }""",j)
 print(report,flush=True)
 if len(report)>2 and (report[1] or report[4] or report[5]!=6):errors.append(report[0])
browser.close();server.shutdown();pw.stop()
assert not errors,errors
