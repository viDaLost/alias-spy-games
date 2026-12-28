"""Seeded integration fixtures. The route follows public observations. Answers
are known to the harness. No completion or item flags are edited."""
from browser import *
p.set_viewport_size(dict(width=960,height=770))
report=[]
p.evaluate(r"""()=>{
window.press=(q,scope=document)=>{let b=Array.from(scope.querySelectorAll('button')).find(b=>b.textContent.trim()===q);if(!b)throw Error('Missing button '+q);b.click()}
window.go=(id,v,mode)=>{
 let n=mode===5?12:mode===6||mode===3?9:7;
 game=generate(9200+id*251+v,id,v,n,mode,[0,8]);game.day='2026-12-27';field()
 for(let [i,k] of verify(game).steps){
  if(game.tool!==k)document.querySelector('[data-tool="'+k+'"]').click()
  tap(i); if(document.querySelector('.sheet'))press('На раскоп')
 }
 if(found(game).length!==game.objects.length)throw Error('Not all found')
 if(v===3){pick(6);tap(game.objects[0].parts[0]);tap(game.objects[1].parts[0])}
 board()
 if(v===4||mode===6)for(let o of game.objects.filter(o=>items[o.key].story!==game.id)){
   let row=[...document.querySelectorAll('section.card')].find(x=>x.querySelector('b').textContent===items[o.key].name)
   press(mode===6?'Во вторую группу':'Исключить',row)
 }
 press('Осмотр',[...document.querySelectorAll('section.card')].find(row=>row.querySelector('b').textContent===items[game.objects[0].key].name))
 press('Очистить в мастерской')
}
window.solve=()=>{
 let g=game,s=stories[g.id],v=g.v;
 if(v===0)for(let x of '◇◐◒◢'){
   let b=Array.from(document.querySelectorAll('.sheet button')).find(e=>e.innerText.startsWith(x));if(!b)break;b.click()
 }
 if(v===1)for(let i=0;i<4;i++){let b=document.querySelectorAll('.tile')[i];if(!b)break;let rot=parseInt(b.firstChild.style.transform.split('(')[1]);for(let k=rot;k<360;k+=90)b.click()}
 if(v===2){
 let vals=Object.fromEntries(document.querySelector('.sheet .paper').innerText.split(/\s+/).map(x=>x.split('=')));
 for(let c of document.querySelectorAll('.sheet h2')[1].innerText.split(/\s+/))press(vals[c],document.querySelector('.sheet'))
 }
 if(v===3)for(let i=0;i<3;i++){
 let b=[...document.querySelectorAll('.sheet .grid button')],st=j=>b[j].querySelector('.icon').outerHTML,m=[1,3,5].find(j=>st(j)===st(2*i));b[i*2].click();b[m].click()
 }
 if(!g.objects[0].done)throw Error('workshop '+v+' '+document.querySelector('.sheet').innerText)
 press('На раскоп');press('Я знаю ответ')
 if(g.mode!==5)press('Написать своими словами')
 let f=document.querySelector('.sheet input');f.value='нет такого события';f.dispatchEvent(new Event('input'));press('Проверить версию')
 if(!document.querySelector('#verdict').innerText)throw Error('wrong accepted')
 f.value=s.title;f.dispatchEvent(new Event('input'))
 for(let o of g.objects.slice(0,needed(g)))press(items[o.key].name+(o===g.objects[0]?' • цель':''),document.querySelector('.sheet'))
 let values=[s.who,s.book,s.site];if(g.mode===6)values.push(stories[g.other].title,g.id<20?'Основное событие':'Второе событие')
 document.querySelectorAll('.sheet select').forEach((el,k)=>{el.value=values[k];el.dispatchEvent(new Event('change'))})
 if(g.n>=12)for(let e of s.events)press(e,document.querySelector('.sheet'))
 press('Проверить версию')
 if(!document.querySelector('.film'))throw Error('verdict '+document.querySelector('#verdict')?.innerText)
 if(g.mode===4&&game.run!==2)throw Error('series')
 if(g.mode===6&&!state.won.includes(g.other))throw Error('second')
 return [s.id,v,g.mode,g.used]
}
}""")
paths=p.evaluate("stories.flatMap(s=>s.variants.map((v,j)=>[s.id,j]))")
for k,(i,j) in enumerate(paths+[[5,4],[5,3],[5,0],[5,1],[5,2]]):
 m=[1,2,4,5,6][k%5] if k<92 else 6
 print('case',k,i,j,m,flush=True)
 p.evaluate('([a,b,c])=>go(a,b,c)',[i,j,m])
 b=p.locator('#dust').bounding_box()
 p.mouse.move(b['x']+8,b['y']+12);p.mouse.down()
 p.evaluate(r"""()=>{let e=document.querySelector('#dust'),b=e.getBoundingClientRect();for(let x=10;x<b.width&&e.isConnected;x+=21)for(let y=8;y<b.height&&e.isConnected;y+=20)e.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,buttons:1,clientX:b.left+x,clientY:b.top+y}))}""")
 p.mouse.up()
 if p.locator('#dust').count():rub()
 report.append(p.evaluate("solve()"))
 assert not errors,errors[:1]
Path('matrix.json').write_text(json.dumps(report))
print('Passed',len(report),'including variant replay')
finish()
