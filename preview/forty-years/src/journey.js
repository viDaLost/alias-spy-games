function nightView(){
 const d=day(),p=G.people[2];panel('Разговор у огня','<p class="quote">«'+questions[d]+'»</p>'+muted(p.name+' · '+p.age+' лет')+
 (G.night?line('«'+G.night+'»')+muted('Дочь ещё немного греет ладони над углями.'):answers[d].map((s,i)=>B(s,()=>{G.night=s;p.bond++;p.mood=clamp(p.mood+4);remember(2,s);note('У огня • «'+s+'»');show()})).join(''))+
 B(d===10?'Спустя годы':d===8?'Начать сборы':'Встретить утро',()=>{skipNight();show()},'gold')+
 B(ic('book')+'Открыть в Писании',()=>show('bible'),'bare'),'Ночь · день '+d,false,false)
}
function supper(){
 let d=day(),f=forecast(),r=R();
 let warn=f.missing+f.thirst+f.animals;
 panel(isRest()?'Субботняя трапеза':'Семья за ужином',(G.warning?line(G.hard?'Семья на пределе. Второй опасный вечер завершит историю.':'Соседи помогли восстановить силы.'):'')+(d===10?line(galeText()):'')+forecastView()+
 (f.thirst+f.animals?B('Распределить воду',()=>show('water'),'brand'):'')+
 (d===6?(F().prepared?line('Отложено для субботы · '+Math.max(0,r.manna-N())+' гом.'):tile('Испечь и отложить на субботу','После ужина останется '+Math.max(0,r.manna-N())+' гом. манны. Без приготовления всё разделим сегодня.',()=>{F().prepared=true;note('Приготовили двойную порцию перед субботой.');show()},'brand',r.manna<=N())):'')+
 (r.manna>N()&&d!==6?muted('Сверх порции осталось '+(r.manna-N())+' гом. Обычная манна до утра испортится.'):'')+
 (warn?muted('Из-за нехватки запасов семья или стадо потеряют силы.'):'')+
 (f.missing&&!F().supperHelp&&G.neighbors.some(n=>n.stock.food&&n.trust>=0)?B('Попросить хлеба у родных',()=>{let n=G.neighbors.find(n=>n.stock.food&&n.trust>=0),qty=Math.min(f.missing,n.stock.food);n.stock.food-=qty;add({food:qty});F().supperHelp=true;relation(G.neighbors.indexOf(n),-1,'Поделились хлебом.');show()}):'')+
 B('Разделить ужин',()=>{if(d===6&&!F().prepared&&r.manna>N())return show('confirm',{title:'Не откладывать на субботу?',text:'Завтра манны на поле не будет. Сейчас ещё можно вернуться и приготовить двойную порцию.',fn:()=>{evening();show()}});evening();show()},'gold')+B('Летопись',()=>show('log'),'bare'),'Вечер · день '+d,false,false)
}
const luggage={tent:['Шатёр',4],water:['Вода',3],food:['Хлеб',2],tools:['Мастерская',3],wool:['Пряжа',2],wood:['Дрова',2],med:['Травы',1],hide:['Кожа',1]};
function bags(){
 let p=G.pack,slots=['Надав','Тирца','Вьюк','Оставить'],limits=[5+(F().strap?2:0),4,(p.support?8:6)+(p.more||0),99],loads=[0,0,0,0];
 let things=Object.entries(luggage).filter(([k])=>k==='tent'||R()[k]>0);
 if(!p.step)return panel('Снять лагерь','<p>Сначала убираем циновки, связываем стойки и скатываем полотнище. Без широкой лямки Надав понесёт меньше.</p>'+line(F().strap?'Лямка готова.':F().taught?'Дочь умеет плести лямки.':'Нужна ткань или две верёвки.')+
 (!F().strap?B(F().taught?'Доверить лямку дочери':R().cloth?'Выкроить из ткани':'Связать две верёвки',()=>{if(!F().taught)add(R().cloth?{cloth:-1}:{rope:-2});F().strap=true;show()},'',!F().taught&&!R().cloth&&R().rope<2):'')+
 packPlans(p),'Сборы · 1 из 3',false,false);
 if(p.step===2)return panel('Кто пойдёт с дедом?',muted('Переход займёт немало сил. Старшему трудно идти в одиночку.')+tile('Дочь пойдёт рядом','Возьмёт деда за руку. Устанет на 18.',()=>{p.escort=true;tired(2,18);remember(2,'Дед учил меня шагать в его ритме.');depart()})+tile('Остановимся на полпути','Всем потребуется ещё две меры воды.',()=>{add({water:-2});rest(3);depart()},'',R().water<2)+tile('Держаться общего шага','Дед устанет на 26.',()=>{tired(3,26);depart()}),'Сборы · 3 из 3',false,false);
 for(let [k,[t,w]] of things)if(p.bags[k]!=null)loads[p.bags[k]]+=w;
 let key=temp.sel||things.find(([k])=>p.bags[k]==null)?.[0],w=key?luggage[key][1]:0;
 let over=loads.some((n,i)=>n>limits[i]);
 panel('Распределите вес',muted('Коснитесь вещи, затем выберите, кто понесёт её. Личное и верёвки уже при нас.')+
 '<div class="three">'+things.map(([k,[t,w]])=>tile(t+' · '+w,slots[p.bags[k]]||'Не собрано',()=>show('pack',{sel:k,scroll:true}),key===k?'selected':'')).join('')+'</div>'+
 (key?'<b>'+luggage[key][0]+' · вес '+w+'</b>':'')+
 grid(slots.map((s,i)=>B(s+(i===3?'':' '+loads[i]+'/'+limits[i]),()=>{p.bags[key]=i;show('pack',{scroll:true})},'',!key||i===3&&['tent','water'].includes(key)||i!==3&&loads[i]+w>limits[i])).join(''))+
 (!p.support?tile('Попросить Ори о помощи','Добавит 2 места во вьюке, если доверяет нам.',()=>{p.support=true;relation(2,-1,'Ори взял часть поклажи.');show('pack',{scroll:true})},'',G.neighbors[2].trust<0):'')+
 (loads[3]?muted('Останется в стане • '+things.filter(([k])=>p.bags[k]===3).map(([k,[t]])=>t).join(', ')):'')+
 B('Закрепить поклажу',()=>{for(let [k] of things)if(p.bags[k]===3){R()[k]=0;note('Оставили в стане • '+luggage[k][0]+'.')}p.step=2;show()},'gold',over||things.some(([k])=>p.bags[k]===undefined)),'Сборы · 2 из 3',true,false)
}
function depart(){
 G.stage='route';G.phase=1;G.cam={x:0,y:0,z:1};note('Сняли шатёр и вышли из пустыни Син.');show()
}
function route(){
 let text=['Яир шагает рядом. На его узле виднеется знакомая синяя ткань.','Нир узнал нашу циновку и просит идти рядом.','Яир замечает перекос стойки. Вдвоём вы уже чинили её в бурю.',F().kept?'Хагла окликает нас и предлагает идти вместе.':F().helper===2?'Ори показывает, как поправить лямку.':'Хагла молча проходит мимо.','Собственный полог цел, но верёвка Яира снова распустилась.'][G.choice];
 function go(i){G.people.forEach((p,k)=>{tired(k,(F().strap?7:15)-(G.pack.padded?6:0)+(i===1?10:0))});if(i===0){help(0,'Поддержали друг друга в пути.');tired(0,14)}if(i===2){add({water:-2});rest(3)}G.stage='walk';G.animation=0;show()}
 panel('На каменной тропе','<p>'+text+'</p>'+muted(F().strap?'Широкая лямка бережёт плечи.':'Тонкие верёвки врезаются в плечи.')+
 tile('Увязать вещи вместе','Надав устанет сильнее, семьи пойдут рядом.',()=>go(0))+tile('Идти без остановки','Сбережём воду, но каждый устанет ещё на 10.',()=>go(1))+tile('Переждать жару в тени','Израсходуем две меры воды.',()=>go(2),'',R().water<2),'Переход в Дофку',false,false)
}
function site(){
 const place=i=>{G.site=i;G.tent=clamp(G.tent+(i===2?24:12),35);if(G.tale)storyDay(9);else{startDay(9);show('today')}};
 panel('Где поставить шатёр?',muted('Дофка. Впереди ещё два полных дня. Выберите место, пока есть свет.')+
 tile('На открытом песке','Ближе к воде. Ветер каждую ночь снимает ещё 6% прочности.',()=>place(1))+
 (F().savedPath?tile('У дальнего обоза','Ближе к семьям, защита всех домов +10.',()=>place(3)):'')+tile('За каменной грядой','Полог защищён. За ходку принесём на 2 воды меньше. До стада идти дальше.',()=>place(2)),'Новая стоянка',false,false)
}
function finale(){
 const p=G.people[2],story=F().taught?'Она свивает две пряди, кладёт узел на раскрытую ладонь сына. «Теперь отпусти. Видишь, держит?»':G.gifts>=2||G.choice===1||F().kept?'Она берёт маленького сына за руку. Вместе они отодвигают сундук и стелют у входа ещё одну циновку для путников.':F().found?'Она приседает, показывает сыну след копыт. За длинной тенью камня уже слышен тихий ответ козлёнка.':'Она проверяет шкуры и стойки. Её сын придерживает полог. Теперь, когда ветер стучит в их шатёр, она знает, с чего начать.';
 panel(ending(),'<p class="quote">'+p.name+' теперь сама ведёт хозяйство.</p><p>'+story+'</p>'+line('Она помнит ту ночь. '+F().firstMemory+(G.tale?.replies?.[1]?'<small>И ваши слова у огня. «'+G.tale.replies[1]+'».</small>':''))+line(galeText()+'<small>'+phases[G.rank]+' · построек '+G.built+' · маршрутов '+Object.keys(G.chart).length+' · согласие '+G.social.accord+'</small>')+
 muted('Семья прожила десять дней. Завершено дел · '+G.tasks+'. Записей · '+G.log.length+'. '+(F().kept?'Слово, данное Хагле, сдержали.':F().promise?'Хагла так и не дождалась помощи.':'')+(F().found?' Уцелел и козлёнок.':'')+' '+(G.loss?'Бывали дни, когда приходилось ложиться спать голодными или без воды.':'Каждый день всем в семье хватало еды и воды.')+' '+(p.bond>8?'Те вечера у очага она часто вспоминает в разговорах с сыном.':''))+
 B('Моя летопись',()=>show('log'),'brand')+grid(B('Пройти иначе',()=>askStart(true))+B('Новая семья',()=>askStart(false))),'Спустя 24 года · '+(p.age+24)+' лет',false,false)
}
Object.assign(views,{night:nightView,evening:supper,pack:bags,route,site,end:finale});

