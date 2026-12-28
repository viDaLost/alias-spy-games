import os
os.environ["DATE_TEST"]="1"
from browser import *
pause(1000);tap('Испытание дня');pause();tap('Начать испытание');pause();shot('13-site')
steps=p.evaluate('verify(game).steps')
print(len(steps),p.evaluate('game.v'),flush=True)
seen=[]
for idx,(i,k) in enumerate(steps):
 if p.locator('.sheet').count():tap('На раскоп')
 if p.locator('.toolbelt .on').get_attribute('data-tool')!=str(k):tool(k);pause(220)
 cell(i);pause(270)
 if p.locator('.sheet').count():
  seen.append(p.locator('.sheet h2').inner_text())
  pause()
  if len(seen)==2:shot('14-found')
  tap('На раскоп')
 if idx==len(steps)//2:shot('15-trench')
shot('16-deep');print(seen,flush=True)
p.locator('#actions button').first.tap();pause();shot('17-board')
p.locator('section.card').filter(has_text='Схема семи обходов').get_by_text('Осмотр').tap()
tap('Очистить в мастерской');pause();rub();pause();shot('18-inscription')
cipher()
tap('На раскоп');pause();tap('Я знаю ответ');pause();tap('Падение стен Иерихона')
tap('Схема семи обходов • цель');tap('Обрушенная кладка')
for i,name in enumerate(['Иисус Навин','Иисус Навин','Иерихон']):p.locator('.sheet select').nth(i).select_option(label=name);pause(350)
tap('Проверить версию');shot('19-jericho');assert p.locator('.film').count()
print(p.inner_text('.story')[:230])
pause(10500);tap('В музей');pause();p.locator('.case').first.tap();pause(1600);shot('20-hall')
finish()
