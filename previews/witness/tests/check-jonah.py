"""Regression test of physical routes and interaction choices in Chromium/WebGL2."""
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
e('async()=>{await menu(0,0);await start(true);K.data().welcome=true}')
for j in range(e('seq.length')):
 report=e("""j=>{
 closeModal();gotoStage(j);delay=0;age=7;last=0;time=3;hud()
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
 ;[px,pz]=scene.spawn;sim.placeObserver();visit(k)
 for(let n=0;n<900&&auto.length;n++){time+=1/30;move(1/30);sim.step(1/30);check()}
 targets();targets()
 if(active!==k||auto.length)stuck.push([title,active,Math.round(hypot(x-px,z-pz)*10)/10])
 else reached++
 }
 let pass=0
 for(let run=0;run<6;run++){
 ;[px,pz]=scene.spawn;sim.placeObserver();guide()
 for(let n=0;n<900&&auto.length;n++){time+=1/30;move(1/30);sim.step(1/30);check()}
 targets();if(active===-1)pass++
 }
 return [scene.id,[...bad],distances,reached,stuck,pass]
 }""",j)
 print(report,flush=True)
 if len(report)>2 and (report[1] or report[4] or report[5]!=6):errors.append(report[0])
p.reload()
e('async()=>{await start(true)}')
for j in range(e('seq.length')):
 report=e("""j=>{
 const key=scene.id
 if(idx!==j)return ['wrong',idx,j]
 if(key==='prayer'){
 for(let n=0;n<3;n++){skip();document.querySelector('.ink .heroBtn').click()}
 document.querySelector('.ink .heroBtn').click()
 }else{
 skip()
 if(mode==='game'&&idx===j){
 if(modal)closeModal()
 for(let run=0;run<5;run++){
 let need=K.missing().length
 K.walk()
 for(let n=0;n<900&&auto.length;n++){time+=1/30;move(1/30);scene.simulation.step(1/30)}
 targets();K.draw()
 if(need&&active===null||!need&&active!==-1||auto.length)return ['blocked',key,px,pz,active,K.goal(),auto.length]
 $('action').click()
 if(need){if(K.watching())$('action').click();closeModal();continue}
 break
 }
 const a=K.entries[key]
 if(a[5]){
 let i=0
 while(document.querySelector('[onclick="K.pick('+i+')"]'))document.querySelector('[onclick="K.pick('+(i++)+')"]').click()
 }
 const next=document.querySelector('[onclick="K.next()"]')
 if(!next)return ['no-next',key,document.querySelector('.sheet')?.innerText.slice(0,130)]
 next.click()
 }}
 return [key,mode,idx,K.data().pages.length]
 }""",j)
 print('PLAY',report,flush=True)
 if report[1] not in ('game','end'):errors.append(report);break
print('RESULT',e("[mode,K.data().pages,K.data().fragments,state().found.length]"))
if e("mode!=='end'||K.data().pages.length!==15||K.data().fragments.length!==3"):errors.append('incomplete')
# Walk through all book panels on a new run, checking wrong choices too.
e("start(true)")
results=e("""()=>{
 K.data().welcome=true;let clicks=0,sections=0
 for(let j=0;j<seq.length;j++){
  closeModal();gotoStage(j);if(!scene.goal)continue;skip();closeModal()
  for(let k=0;k<3;k++){K.hint(k);if(!document.querySelector('.sheet').innerText.includes('Подсказка '+(k+1)))throw Error('hint '+j);clicks++;closeModal()}
  for(let k=scene.notes.length-1;k>=0;k--) {note(k);closeModal()}
  K.task()
  if(document.querySelector('[onclick="K.pick(1)"]')){K.pick(1);if(!$('feedback').textContent)throw Error('feedback '+j)}
  closeModal()
 }
 for(let k=0;k<10;k++){K.open(k);sections++;closeModal()}
 for(let k=0;k<8;k++){K.trace(k);if(document.querySelector('.sheet').innerText.includes('Найдите обе детали'))throw Error('pair '+k);closeModal()}
 return [state().found.length,clicks,sections,8,gl.getError()]
}""")
print('Book, reverse discovery and hints',results)
if results != [64,39,10,8,0]:errors.append(results)
browser.close();server.shutdown();pw.stop()
assert not errors,errors
