import os
os.environ["DATE_TEST"]="1"
from browser import *
result={}
for size in [(360,640),(844,390),(1366,768),(412,865)]:
 w,h=size
 p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(200)
 tap("Испытание дня");tap("Начать испытание")
 p.wait_for_timeout(250)
 shot('daily-'+str(w))
 result[str(size)]=p.evaluate('''()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,game.seed,game.start,game.id,game.v]''')
 assert result[str(size)][0]<=w
 if size==(412,865):break
 p.get_by_label('В лагерь').tap()
assert len(set(tuple(row[2:]) for row in result.values()))==1
tool(10);cell(40)
tool(8);cell(40)
p.reload();p.get_by_text('Продолжить',exact=False).first.tap()
assert p.evaluate('game.cells[40].flag&&game.cells[40].scan!=null')
p.get_by_label('В лагерь').tap()
tap('Карта мира');shot('map');p.get_by_label('В лагерь').tap();tap('Мастерская');shot('workshop')
for i,name in enumerate(['Очистка','Поворот фрагментов','Строки свитка','Знаки','Парные осколки','Снятие налёта']):
 tap(name);shot('lab-'+str(i))
 if i==0:rub()
 if i==1:rotate()
 if i==2:
  for x in '◇◐◒◢':
   b=p.locator('.sheet button').filter(has_text=x)
   v=next(b.nth(k) for k in range(b.count()) if b.nth(k).inner_text().startswith(x))
   v.tap()
   if p.locator('.sheet h2').first.inner_text()=='Восстановлено':break
 if i==3:cipher()
 if i==4:
  for i0 in range(3):
   b=p.locator(".sheet .grid button")
   k=b.nth(i0*2).locator(".icon").evaluate('e=>e.outerHTML')
   j=next(j for j in [1,3,5] if b.nth(j).locator(".icon").evaluate('e=>e.outerHTML')==k)
   b.nth(i0*2).tap();b.nth(j).tap()
 if i==5:
  for _ in range(5):
   b=p.locator('.patina button')
   i0=b.evaluate_all("(a)=>a.map((v,i)=>[Number(getComputedStyle(v).backgroundColor.split('(')[1].split(',')[0]),i]).sort((a,b)=>b[0]-a[0])[0][1]")
   b.nth(i0).tap()
 result[name]=p.locator('.sheet h2').first.inner_text()
 assert result[name]=='Восстановлено'
 tap('К другим предметам')
p.get_by_label('В лагерь').tap();tap('Начать экспедицию')
p.locator('.sheet select').nth(0).select_option('2')
p.locator('.sheet select').last.select_option('5')
tap('Отправиться')
assert p.evaluate('game.n===20&&game.mode===2')
tool(0);cell(210);p.evaluate("hide()")
p.locator('.zoom button').last.tap();p.wait_for_timeout(300)
assert p.evaluate("cam.z>1&&game.used>0")
p.evaluate("""()=>{save();save();localStorage.setItem(key,'corrupt')}""")
p.reload();assert p.evaluate('game.n===20&&game.used>0')
result["backup"]="ok"
p.evaluate("game=generate(789137,5,0,12,1);field()")
p.wait_for_timeout(300)
ids=p.evaluate("game.cells.map((c,i)=>c.sign>=5?i:-1).filter(i=>i>=0)")
assert len(ids)==2
for i in ids:
 cell(i)
 p.wait_for_timeout(200)
assert p.evaluate('game.actions===2')
shot('21-range')
devtools=context.new_cdp_session(p)
def touch(what,*points):
 devtools.send("Input.dispatchTouchEvent",dict(type=what,touchPoints=[dict(x=x,y=y,id=k) for k,(x,y) in enumerate(points)]))
box=p.locator('#field').bounding_box()
x,y=[int(box[ax]+box[length]/2) for ax,length in [('x','width'),('y','height')]]
touch('touchStart',(x-30,y),(x+30,y))
for dx in range(35,81,5):touch('touchMove',(x-dx,y),(x+dx,y))
touch('touchEnd')
p.wait_for_timeout(200)
z=p.evaluate("cam.z")
assert z>2 and p.evaluate('game.actions===2')
touch("touchStart",(x,y))
touch("touchMove",(x+34,y-41))
touch("touchEnd")
p.wait_for_timeout(200)
assert p.evaluate("Math.abs(cam.y)>20&&game.actions===2")
shot("22-pinch")
result.update(pinch=z,pan=True)
result["distinctSprites"]=p.evaluate("""()=>{
let c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=72;
let shots=items.filter(Boolean).map(a=>{
 x.clearRect(0,0,72,72);sprite(x,a.pic,0,0,72);
 if(!x.getImageData(0,0,72,72).data.some((v,i)=>i%4===3&&v>150))throw Error(a.name);
 return c.toDataURL()
});
return new Set(shots).size
}""")
assert result["distinctSprites"]==153
p.set_viewport_size(dict(width=1150,height=810))
p.goto(Path('dist/Archaeologist-Catalog.html').resolve().as_uri())
result["catalog"]=[]
for k in range(4):
 p.locator("article button").nth(k).click()
 result["catalog"].append(p.locator("section:not([hidden]) tbody tr").count())
 if k==2:shot('23-catalog')
assert result["catalog"]==[30,92,153,14]
print(result)
Path('ui.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
finish()
