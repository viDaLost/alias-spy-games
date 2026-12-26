from pathlib import Path
src=Path('tests/browser.py').read_text()
exec(src[:src.index(" tap('new story')")]+"""
 import time
 wait=pg.wait_for_timeout
 def touch(k):
  tap(k);wait(90)
 def shot(k):
  wait(370);pg.screenshot(path=k+'.png')
 touch('new story');touch('start story');shot('dawn')
 before=pg.evaluate('localStorage.getItem(key+0)')
 touch('pause');touch('guide');touch('train');wait(490);shot('start')
 for j in range(6):touch('goods 1')
 touch('weight 5');touch('weight 2');shot('wrong');touch('undo');touch('weight 1');shot('correct');touch('wrap')
 touch('coin 5');touch('coin 1');touch('coin 1');shot('counted');touch('finish');touch('close')
 touch('skip');assert pg.locator('[data-a="answer 0"]').count()==0
 touch('goods 1');touch('weight 5');touch('weight 2');touch('doc');shot('invoice');touch('inspect');shot('look');touch('rotate');shot('crack');touch('rotate');touch('close');assert pg.evaluate('s.deal.b && s.deal.doc && s.deal.sides===7 && even(s.deal)')
 if 'accept' in sys.argv:touch('wrap');touch('coin 5');touch('finish')
 else:touch('skip')
 shot('why');touch('answer 0');shot('summary')
 assert before==pg.evaluate('localStorage.getItem(key+0)')
 touch('exitLesson')
 assert before==pg.evaluate('localStorage.getItem(key+0)')
 touch('city');shot('map');touch('place 11');shot('room');touch('clue 11')
 for l in [13,6,4]:
  touch('place '+str(l));touch('clue '+str(l))
 shot('claim')
 who=pg.evaluate('claimants[(s.thread.owner+1)%3]')
 touch('chooseClaim '+str(who));touch('assignClaim '+str(who));touch('close')
 touch('open');wait(550);shot('counter')
 while pg.evaluate("s.phase===1"):
  if pg.evaluate("!!s.deal"):touch("skip")
  else:touch("choice 0")
  touch("next");wait(460)
 shot("evening")
 touch('place 2') if pg.locator('[data-a="place 2"]').count() else touch('city')
 shot('pasture')
 touch('cloak');touch('sunset');shot('nightview');touch('sleep')
 assert pg.evaluate("s.thread.stage==='mistake'")
 touch('city');touch('thread');touch('place '+str(pg.evaluate('where(s.thread.named)')));touch('recoverClaim');touch('place '+str(pg.evaluate('where(claimants[s.thread.owner])')))
 for j in range(3):touch('fix 0')
 assert pg.evaluate("s.thread.stage==='corrected'")
 touch('thread');shot('recovered')
 print('PASS training, overshoot, undo, seals, intact saved state, claim, next morning and recovery')
 b.close()
""")
