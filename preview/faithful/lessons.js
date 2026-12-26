// The same state machine reads both the practice counter and actual deals.
function measureWord(n){return n%10===1&&n!==11?'мера':n%10>=2&&n%10<=4&&!(n>=12&&n<=14)?'меры':'мер'}
function tally(n){return n+' '+measureWord(n)}
function even(a){return a.left>0&&a.left===a.right&&(a.b||a.nominal===a.w)}
function coinStep(n){return n>=10?10:n>=5?5:1}
function advice(a){
 let diff=a.price-a.coins
 if(a.wrap){
  if(diff<0)return [4,'Отсчитано лишних монет — '+(-diff)+'. Отмени последнее действие.','undo']
  if(diff)return [4,(a.b?'Отдай':'Прими')+' ещё '+diff+' м. Нажми «+'+coinStep(diff)+'».','coin '+coinStep(diff)]
  return [5,a.b?'Сверь цену. Эта сумма уйдёт из сундука.':'Сумма точная. Деньги поступят в сундук.','finish']
 }
 if(!a.left)return [1,a.b?'Положи партию на левую чашу. Узнаем, сколько она весит.':'Положи товар слева. Одно касание добавляет одну меру.','goods 1']
 if(!a.b&&a.left<a.w&&!(a.bad&&even(a))){
  let n=a.w-a.left
  return [1,(a.right===a.left?'Чаши ровно, но ':'')+'в заказе '+tally(a.w)+'. Добавь ещё '+n+'.','goods 1']
 }
 if(a.right>a.left)return [2,'Гири перевесили. Сними последнюю и попробуй меньшую.',a.steps?.length?'undo':'reset']
 if(a.bad&&!even(a))return [2,'Гиря с точкой легче отметки. Убери её и перепроверь вес.','reset']
 if(!even(a)){
  let m=a.b?a.w-a.nominal:a.left-a.right
  let k=m>=5?5:m>=2?2:1
  return [2,(a.b?'Сравни с накладной. ':'Слева '+a.left+', справа '+a.nominal+'. ')+'Положи гирю «'+k+'» справа.','weight '+k]
 }
 if(a.bad)return [3,'Сверь число на гирях с количеством товара.','']
 if(a.b){
  if(!a.doc)return [3,'Чаши ровно. Теперь сверь вес и печать со свитком.','doc']
  if(!a.inspected)return [3,'Осмотри клеймо на товаре. Сравни его с печатью в свитке.','inspect']
  if((a.sides||0)!==7)return [3,'Поверни товар. Осмотри оборот и торец.','inspect']
  return [3,'По гирям '+tally(a.nominal)+', в свитке '+a.w+'. Для покупки упакуй товар или откажись.','']
 }
 return [3,'Вес совпал с заказом. Упакуй товар, затем прими оплату.','wrap']
}
function assist(a){
 let [n,txt]=advice(a)
 return '<div class="cue" role="status"><div class="progress">'+[1,2,3,4,5].map(k=>'<i class="'+(k<=n?'lit':'')+'"></i>').join('')+'</div><div><b>'+['','Товар','Гири','Сверка','Расчёт','Сделка'][n]+' · '+n+'/5</b> '+txt+'</div></div>'
}
function guideEnabled(){return !!s.practice||!prefs.noTips&&(s.d<=2||prefs.tutor)}
function highlight(a){
 if(!a||!guideEnabled())return
 let action=advice(a)[2]
 if(action)ui.querySelector('[data-a="'+action+'"]')?.classList.add('point')
}
function rememberStep(a){
 let list=a.steps??=[]
 list.push([a.left,a.right,a.nominal,a.bad,a.wrap,a.coins,a.weights?.slice()||null])
 if(list.length>50)list.shift()
}
function counterAction(k,i){
 let a=s.deal
 if(k==='undo'){
  if(!a.steps?.length)return toast('Пока нечего отменять.')
  ;[a.left,a.right,a.nominal,a.bad,a.wrap,a.coins,a.weights]=a.steps.pop()
 }else{
  if(k==='wrap'&&s.practice&&a.b&&!readyToJudge(a))return toast(advice(a)[1])
  if(k==='wrap'&&!even(a))return toast(advice(a)[1])
  if(k==='coin'&&a.coins+i>100)return toast('Монеты не помещаются. Сбрось счёт.')
  if(k==='goods'&&a.left>=(a.b?a.actual:a.w))return toast('Вся партия уже на чаше.')
  if(k==='weight'&&a.nominal+i>12)return toast('Места для гири нет. Сними лишнее.')
  rememberStep(a)
  if(k==='wrap')a.wrap=true
  else if(k==='unpack'){a.wrap=false;a.coins=0}
  else if(k==='coin')a.coins=i?a.coins+i:0
  else {
   const before=a.nominal;weigh(k,k==='goods'&&a.b?a.actual:i)
   if(k==='reset')a.weights=[]
   if(a.nominal>before)(a.weights??=[]).push(a.nominal-before)
  }
 }
 a.poured=k==='goods';anim=performance.now();render()
}
let suspended=null
function train(){
 suspended={s,sceneMode}
 fresh(53);openShop();s.practice=true;s.queue=[{p:4,kind:'trade',buy:false}];s.idx=0
 s.deal=makeDeal(s.queue[0]);s.deal.price=7;s.deal.limit=7
 arrive=performance.now();render()
}
function exitTraining(){
 let old=suspended;suspended=null;s=old.s
 if(old.sceneMode==='home')home();else render()
}
function practiceFinish(){
 if(!s.deal.wrap||s.deal.price!==s.deal.coins)return toast(advice(s.deal)[1])
 if(!s.deal.b){
  let a=s.deal=makeDeal({p:4,buy:true})
  Object.assign(a,{b:true,x:lot(19,45),w:8,actual:7,cause:3,mark:0,price:5,limit:4})
  modal('Теперь ты покупаешь',p('Илай забрал учебный мешок. Теперь он предлагает амфору. В свитке указано восемь мер. Научись проверять поставку и реши, принимать ли её.')+go('Проверить поставку','close'),'')
 }else thinkAboutSupply(false)
}
function readyToJudge(a){return even(a)&&a.doc&&a.sides===7}
function thinkAboutSupply(skip){
 let a=s.deal
 if(!readyToJudge(a))return toast(advice(a)[1])
 a.refused=skip
 modal('Наедине с Илаем',row(face(4),p('«Если мастер спросит, почему мы задержали товар, что я ему скажу?»'))+
 btn('В накладной восемь мер, а мы взвесили семь. Покажи ему оба знака.','answer 0')+
 btn('Скажи, что поставщик хотел нас обмануть.','answer 1')+
 btn('Цена была низкой, я сразу заподозрил неладное.','answer 2')+
 btn('Взглянуть ещё раз','close'),'')
}
function lessonResult(i){
 let skip=s.deal.refused
 let reply=['«Тогда возьму с собой свиток. Вдруг мастер дал мне чужую амфору?»','«Он сам нёс её на рынок или только передал мне? Этого я не знаю».','«А вчера мы уступили вдове два медяка. Ей тоже следовало насторожиться?»'][i]
 modal('Разбор поставки',row(face(4),p(reply))+tag(skip?'Ты отказался от покупки':'Ты принял поставку')+p('Вес амфоры — семь мер, в свитке указано восемь. На самой амфоре рыба, а на печати пальма. На обороте видна трещина.')+p('Недостача и разные клейма дают повод задать вопрос. По ним ещё нельзя судить о намерениях продавца.')+small('Учебные деньги и предметы остались в тренировке.')+go('Закончить тренировку','exitLesson'),'')
}
function fieldGuide(){
 modal('Как вести дела',row(...(s?.practice?[]:[go('Попробовать без риска','train')]),small('Подсказки у прилавка'))+row(...['Без подсказок','Первые два дня','Каждый день'].map((l,i)=>btn(l,'tutor '+i,i===(prefs.noTips?0:prefs.tutor?2:1)?'dark':'')))+grid([
 ['Продажа','Покупатель платит тебе. Набери слева заказанное количество, затем уравновесь его гирями. Для шести мер подойдут 5 и 1 либо три гири по 2.'],
 ['Закупка','Платишь ты. Касание кладёт всю партию. Найди вес гирями, проверь клеймо, свиток, следы повреждений и показания. Можно отказаться.'],
 ['Оплата','После упаковки нажимай на номиналы до точной суммы. Ошибся — отмени последнее действие. Для торга сначала разверни тюк.'],
 ['Дела города','Утром и вечером доступны три городские работы в сумме. Принятый заказ нужно доставить до заката. Место указано в письме.'],
 ['Книга','В разделе обязательств можно отыскать человека и сверить долг. В конце дня перечитай, что он запомнил.'],
 ['Время','Утром открой лавку. День закончится после последнего гостя. Вечером проверь обещания. Ночь подводит итог без таймера.']
 ].map(([l,t])=>card('<h3>'+l+'</h3>'+p(t))).join('')))
}
