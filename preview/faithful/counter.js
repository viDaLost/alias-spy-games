function trading(v,a,last){
 let i=a.x.i,b=a.b
 const info=guideEnabled()?assist(a):small(last?'Помнит • '+last[1]:'«'+people[v.p][5]+'»')
 let t='<div class="summary">'+item(i)+'<div>'+tag(b?'Ты покупаешь':'Ты продаёшь')+title(goods[i][0])+'</div><strong>'+a.price+' м.</strong></div>'
 t+=small('Заказ · '+tally(a.w)+'　/　Рынок '+market(i)+' м.　/　'+a.x.from)
 t+=info
 let tools=''
 if(!a.wrap){
  t+=row(btn('Осмотр','inspect'),btn('Свиток','doc'),s.practice?'':btn('Торг','haggle'))
  t+=row(btn('Назад','undo'),btn('Снять всё','reset'),go('Упаковать','wrap'))
  const buttons=[[item(i),b?'Партия':liquid(i)?'Налить':'+1 мера','goods 1'],[icon(31),'1','weight 1'],[icon(31),'2','weight 2'],[icon(31),'5','weight 5'],...(s.flags.light?[[icon(31),'2 •','light']]:[])]
  tools='<div class="table row">'+join(buttons,([ic,l,k])=>btn(ic+l,k,'dark drag'))+(s.practice?'':dark(icon(32)+'Склад','stock'))+'</div>'
 }else{
  t+=row(title(coin(a.coins)+' / '+a.price),btn('Назад','undo'),btn('Сброс','coin 0'))
  t+=row(btn('Развернуть','unpack'),go('Завершить сделку','finish'))
  tools='<div class="table row">'+[1,5,10].map(n=>dark(icon(35,true)+'+'+n,'coin '+n)).join('')+'</div>'
 }
 t+=row(s.practice&&!b?'':btn('Отказаться','skip'),btn('Как играть','guide'))
 return [t,tools]
}
const emblems=[
 'M20 33V14 M10 34H30 M20 15Q8 11 5 21 Q10 5 20 12 Q13 2 7 9 M20 15Q32 11 35 21Q30 5 20 12 Q27 2 33 9 M20 11V5',
 'M5 20Q16 5 29 20Q16 35 5 20 M27 20L35 13V27L27 20 M12 19h1',
 'M20 4L24 15L36 15L26 23L30 35L20 28L10 35L14 23L4 15L16 15Z',
 'M20 36V4M20 30Q11 29 10 21L20 27L30 21Q29 29 20 30M20 21Q11 20 10 12L20 18L30 12Q29 20 20 21M20 12L17 8L20 3L23 8Z']
function seal(k){
 return '<svg class="seal" viewBox="0 0 40 40" aria-label="'+marks[k]+'"><circle cx="20" cy="20" r="19" fill="#912f25" stroke="#682019"/><circle cx="20" cy="20" r="16.5" fill="#b13d24" stroke="#ee9c54"/><path d="'+emblems[k]+'" fill="none" stroke="#ffcb73" stroke-width="2.1" stroke-linecap="round"/></svg>'
}
function defect(i){
 // Some flaws are sensory only. The texture must correspond to the commodity.
 if([9,11,39,41].includes(i))return ''
 const trace={
  19:'M66 14L54 37 60 41 44 66 48 73 38 88',20:'M27 33L33 41 37 38 39 42 46 33',23:'M51 47L48 55 55 62 52 68',24:'M37 32L40 40 48 34',
  15:'M25 42Q37 62 43 47T67 56',16:'M37 54l8 -6 5 7 -8 3Z',17:'M38 52l14 -4 -10 8Z',18:'M48 54L56 61M54 52L50 61',26:'M38 46H62M44 50H55',
  27:'M34 61l-7 12m10 -10l1 14',28:'M39 46l9 -3 8 3 8 -4',47:'M35 41l20 19M40 43l15 12',49:'M38 47h21v19H38Z',53:'M43 32l10 8 -9 16 6 13',58:'M34 38L39 49 48 43'
 }[i]
 let svg=trace?'<path d="'+trace+'" stroke="#501d17" fill="none" stroke-width="2.5"/>':''
 if(!trace)for(let k=0;k<11;k++){
  let x=33+(13*k+i)%31,y=43+(19*k+i)%23
  svg+='<rect x="'+x+'" y="'+y+'" width="'+(3+k%4)+'" height="'+(2+k%3)+'" fill="'+['#603823','#fcd590','#866c38'][(k+i)%3]+'" opacity=".82"/>'
 }
 return '<svg viewBox="0 0 100 100">'+svg+'</svg>'
}
function examine(a,doc=false){
 let i=a.x.i,ev=evidence(a),idx=a.side,k=(a.mark+(a.cause===3?1:0))%4
 if(doc)a.doc=true
 else {a.inspected=true;a.sides=(a.sides||0)|(1<<idx)}
 let left=doc?'<div class="invoice">'+tag(a.b?'Свиток поставщика':'Из книги лавки')+title(goods[i][0])+
 p('Вес по записи • '+tally(a.w))+p('Откуда • '+a.x.from)+row(seal(a.mark),'<b>'+marks[a.mark]+'</b>')+'</div>':
 '<div class="specimen '+(a.zoom?'enlarged':'')+'" data-a="zoom"><span style="transform:'+['rotate(-6deg)','scaleX(-1) rotate(12deg)','rotate(70deg)'][idx]+'">'+item(i)+'</span>'+(idx===0?seal(k):idx===1&&(a.cause===3||a.x.q<100)?defect(i):'')+'</div>'
 let right=doc?p(ev[3]):tag(['Лицевая сторона','Оборот','Торец'][idx]+' · '+(idx+1)+'/3')+title(ev[idx])+small(details[i])+row(go('Повернуть','rotate'),btn(a.zoom?'Отдалить':'Приблизить','zoom'))
 if(a.b&&a.doc&&a.inspected)right+=row(seal(a.mark),'Свиток',seal(k),'Товар')
 if(a.b&&guideEnabled())right+=small(advice(a)[1])
 right+=row(doc?btn('Осмотреть товар','inspect'):btn('Свиток','doc'),a.b?btn('Спросить у ворот','testimony'):'',!doc&&idx===2&&s.kit.includes(2)?btn('Сделать пробу','probe'):'')
 modal(doc?'Накладная':goods[i][0],'<div class="spread2">'+left+stack(right)+'</div>')
}
