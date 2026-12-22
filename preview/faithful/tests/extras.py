from pathlib import Path
src=Path('tests/browser.py').read_text()
src=src[:src.index(" tap('new story')")]+"""
 print(pg.evaluate('''()=>{
 const must=(v,t)=>{if(!v)throw Error(t)}
 for(let i=0;i<10;i++){
  fresh(i);let o=order();s.order='taken';s.map=o.l;add(o.i);let n=count(o.i),m=s.money;deliver();deliver();must(s.money===m+o.fee&&n-count(o.i)===1,'order')
  fresh(i);s.order='taken';s.phase=2;sunset();must(s.issues.length===1,'late');let j=s.issues[0];s.map=where(j.p);for(let z=0;z<4;z++)fix(0);must(j.step===3,'repair')
 }
 for(let i=0;i<60;i++){
  fresh(114);s.inv=[];add(i);openShop();let a=s.deal;must(a.x.i===i,'wrong lot')
  weigh('goods',a.w);weigh('weight',a.w);a.wrap=true;a.coins=a.price;must(!!settle().t,'sale');must(s.inv.length===0,'sale count')
 }
 fresh(115);openShop();s.pending=settle();s.pending=null;let d=s.deal;weigh('goods',1);weigh('weight',1);save();weigh('goods',1);save();localStorage.setItem(key+'0','broken');must(read(0).deal.left===1,'backup failed')
 return 'PASS: 10 orders × twice, 10 missed and corrected, 60 goods, backup'
 }'''))
 tap('new story');tap('start story');tap('letter');tap('take');tap('close');tap('open');tap('goods 1');tap('weight 1')
 pg.wait_for_timeout(700)
 pg.screenshot(path='09-landscape.png')
 pg.set_viewport_size(dict(width=390,height=844));pg.wait_for_timeout(450);pg.screenshot(path='10-portrait.png')
 tap('stock');tap('close')
 print(pg.evaluate('s.order'))
 b.close()
"""
exec(src)
