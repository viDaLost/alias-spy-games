const aromas=[
 'Между лозами пахнет тёплым соком. У дальней изгороди кто-то оставил корзины.',
 'Вода в канаве едва шевелит тень пальм. По тропе везут финики к рынку.',
 'Колокольчики слышны издалека. Здесь встречаются пастухи перед возвращением домой.',
 'Караванщики пересчитывают вьюки. За разгрузку платят до ухода верблюдов.',
 'У писца на столе лежат вчерашние списки. Остановись, если ищешь след сделки.',
 'У печи стоят две квашни. Хозяйка определяет время по цвету корки.',
 'Ведро скрипит, меняются голоса. У колодца узнают, кто пришёл и кто ушёл.',
 'Крона смоковницы собирает под собой полгорода. Кто-то читает объявления.',
 'Между рядами протянули яркую ткань. Названная утром цена завтра может измениться.',
 'Путникам подали воду. На кухне ждут свежую лепёшку.',
 'У порога стоит кувшин. В доме больного заканчивается мёд.',
 'В комнате всё по-прежнему. На крышке старого ларца виден след от ногтя.',
 'Полосатый навес виден за два переулка. Здесь начинается дорога домой.',
 'Мешки у дальней стены закрывают старую кладку. На балке сохранились зарубки.',
 'Между ударами молота слышно, как ученик свивает пеньку.'
]
function panorama(l){
 return '<div class="location view'+l+'"><i style="background-position:'+l%3*50+'% '+Math.floor(l/3)*25+'%"></i></div>'
}
function canTravel(){
 return sceneMode==='game'&&[0,2].includes(s.phase)&&s.mode!=='daily'
}
function caseButton(){
 return s.mode==='daily'?'':btn('Под дощечкой','thread')
}
function caseBoard(){
 let t=thread(),active=canTravel(),b=tag('Семейное дело · Иерихон')
 if(t.stage==='hidden'){
  b+=row(icon(33),p('Я помню, как отец прятал под дощечкой мелкие вещи. Теперь в ларце что-то перекатывается.'))
  if(active)b+=go('Пойти домой','place 11')
 }
 b+=join(t.record,([d,x])=>card(tag('День '+d)+p(x)))
 if(t.stage==='search'){
  if(t.found.includes(13))b+=row(seal(t.sign),'Оттиск на ярлыке')
  if(active)b+=row(...[13,6,4].filter(l=>!t.found.includes(l)).map(l=>btn(places[l],'place '+l)))
  if(t.found.includes(4)){
   b+=p('Три заявки. Кто оставил деньги? Можно продолжить поиски до передачи вклада.')
   b+=grid(join(threadChoices(),o=>card(row(face(o.p),title(who(o.p)))+row(seal(o.sign),marks[o.sign]+' · '+(o.knots===1?'один узел':'два узла'))+(active?btn('Передать вклад','chooseClaim '+o.p):''))))
  }
 }
 if(t.stage==='mistake'&&active)b+=row(btn('Найти получательницу','place '+where(t.named)),btn('Встретить вкладчицу','place '+where(claimants[t.owner])))
 if(t.stage==='recovered'&&active)b+=go('Отнести вклад','place '+where(claimants[t.owner]))
 if(!active&&s.phase!==4)b+=small('Поиски доступны утром и вечером в игре.')
 if(['done','corrected','mistake','recovered'].includes(t.stage))b+=card(verse(3)+p('Как далеко я пойду, чтобы исправить ошибку, о которой знает только один человек?'))
 modal('Под дощечкой',b)
}
function townMap(){
 let o=order(),x='<div class="scroll"><div class="map">'+join(sites,([x,y],i)=>{
  let due=s.issues.some(j=>j.step<3&&where(j.p)===i)||s.order==='taken'&&o.l===i
  return btn(places[i],'place '+i,'pin '+(i===s.map?'here ':'')+(due?'mark':canTravel()&&clueName(i)?'trail':''),'style="left:'+x+'%;top:'+y+'%"')
 })+'</div></div>'
 modal('Иерихон',x+row(small('Золото · обязательство　Бирюза · след в деле'),caseButton(),btn('Кого найти','issues')))
 if(mobile){let el=ov.querySelector('.scroll');el.scrollLeft=sites[s.map][0]*5.5-el.clientWidth/2}
}
function city(l=s.map){
 s.map=l
 let list=people.map((_,i)=>i).filter(i=>where(i)===l),o=order(),can=canTravel(),t=thread()
 let right=row(btn('К карте','city'),small('Дела '+s.work.length+'/3'))+
  (can&&s.order==='taken'&&l===o.l?go('Доставить • '+goods[o.i][0]+' · '+o.fee+' м.','deliver'):'')+
  (can&&s.flags.cloak&&l===2&&s.phase===2?go('Отдать плащ Иораму','cloak'):'')+
  (can&&clueName(l)?go(clueName(l),'clue '+l):'')+
  (can&&t.stage==='mistake'&&where(t.named)===l?go('Показать копию и попросить мешочек','recoverClaim'):'')+
  (l===8?btn('К торговцам','market'):l===12?btn('За прилавок','close'):!can?small('Дела доступны утром и вечером в игре'):s.work.includes(l)?small('Сегодня здесь уже помогли'):btn(jobs[l],'job '+l))+
  row(...list.map(i=>btn(face(i)+who(i),'person '+i)))+(can?issuesAt(l):'')+
  row(caseButton(),btn('Обязательства','issues'))
 modal(places[l],'<div class="spread2 visit">'+stack(panorama(l)+p(aromas[l]))+stack(right)+'</div>')
}
function actionsOfTown(k,i){
 if(k==='city'){townMap();return true}
 if(k==='place'){city(i);return true}
 if(k==='thread'){caseBoard();return true}
 if(!canTravel())return false
 if(k==='clue'){clue(i);caseBoard();return true}
 if(k==='chooseClaim'){
  modal('Передать под расписку?',row(face(i),title(who(i)))+p('Вклад хранился отдельно. Из выручки ничего не вычитается. Писец проверит запись завтра утром.')+row(btn('Проверить ещё раз','thread'),btn('Отдать 12 монет','assignClaim '+i)))
  return true
 }
 if(k==='assignClaim'){assignClaim(i);caseBoard();return true}
 if(k==='recoverClaim'){recoverClaim();caseBoard();return true}
 return false
}
function dusk(){
 let due=[s.flags.cloak?'Плащ Иорама · пастбище':'',s.wages?'Оплата труда · '+s.wages+' м.':'',s.order==='taken'?'Доставка · '+places[order().l]:''].filter(Boolean)
 let summary=due.length?card(tag('Осталось до заката')+join(due,p)):p('За воротами стихли шаги. Можно зайти к соседям или проверить старые счета.')
 return tag('Вечер · день '+s.d)+title('Перед закатом')+summary+
 (s.flags.cloak?row(btn('К Иораму','place 2'),btn('Передать плащ','cloak')):'')+
 (s.wages?btn('Выдать плату · '+s.wages+' м.','wages'):'')+
 row(btn('Карта','city'),btn('Обязательства','issues'),btn('Письмо','letter'),btn('Лавка','kit'),btn('Внести '+Math.min(8,s.loan,s.money)+' из '+s.loan,'repay'))+
 caseButton()+dark('Закончить вечер','sunset')
}
function nightReview(){
 let z=s.history.length-1
 while(z>=0&&(s.history[z].d!==s.d||s.history[z].follow||s.history[z].id%2))z--
 if(z<0)z=s.history.length-1
 let h=s.history[z]
 if(!h)return ''
 let echo=h.after?.at(-1)?.msg||h.result
 let q=cases[h.id].q
 if(h.id===0)q=h.i===0?(s.flags.lateCloak?'О чём я думал, закрывая дверь, пока Иорам ждал меня у пастбища?':'Что изменилось для Иорама, хотя долг остался прежним?'):h.i===1?'Что я потеряю, если Иорам не сможет сдержать слово?':'Узнаю ли я завтра, нашёл ли Иорам лекарство?'
 if(h.id===42){let debt=s.issues.find(j=>j.step<3);if(debt)echo+=' Открытая запись — «'+debt.t+'» ('+who(debt.p)+').'}
 return card(tag('Наедине с собой · '+h.title)+small(echo)+p(q)+row(btn('Перечитать встречу','page '+z),btn(verses[cases[h.id].v][0],'verse '+cases[h.id].v)))
}
