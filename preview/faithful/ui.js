let prefs={vol:[27,30,40,47],hz:60,low:false,still:false,size:100,touch:false}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(key+'prefs')))}catch{}
const ui=$('ui'),ov=$('overlay'),row=(...x)=>'<div class="row">'+x.join('')+'</div>',btn=(label,action,cl='',ex='')=>'<button class="'+cl+'" data-a="'+action+'" '+ex+'>'+label+'</button>',go=(l,a)=>btn(l,a,'primary'),dark=(l,a)=>btn(l,a,'dark'),tag=t=>'<div class="tag">'+t+'</div>',title=t=>'<h2>'+t+'</h2>',p=t=>'<p>'+t+'</p>',small=t=>'<small>'+t+'</small>',stack=t=>'<div class="stack">'+t+'</div>',grid=t=>'<div class="grid">'+t+'</div>',card=t=>'<article class="stack">'+t+'</article>',join=(a,f)=>a.map(f).join(''),coin=n=>icon(30)+n,face=i=>'<span class="face" style="background-position:'+i%5*25+'% '+Math.floor(i/5)*25+'%"></span>',icon=(i,variant=false)=>'<i class="sprite" style="background-position:'+i%6*20+'% '+Math.floor(i/6)*20+'%;'+(variant?'background-image:url(goods2.webp)':'')+'"></i>',item=i=>icon(i%30,i>=30),chapterTitle=()=>tag('Глава '+(chapter()+1)+' / 10')+title(chapters[chapter()])
let timer,lock=false,tab='',catalogPage=0,fromHome=true
function toast(t){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=t;timer=setTimeout(()=>$('toast').hidden=true,2900)}
function modal(t,b,close='close',retain=false){
 let y=retain?ov.firstChild?.scrollTop||0:0;ov.innerHTML='<div class="paper modal stack"><header>'+title(t)+(close?dark('Закрыть',close):'')+'</header>'+b+'</div>';ov.hidden=false;ov.firstChild.scrollTop=y
}
function hide(){ov.hidden=true;ov.innerHTML=''}
function apply(){document.documentElement.style.setProperty('--factor',prefs.size/100);resize();volume();try{localStorage.setItem(key+'prefs',JSON.stringify(prefs))}catch{}}
function home(){
 hide();sceneMode='home';ui.className='home';s=read(0)
 ui.innerHTML='<nav>'+dark('Библейские игры','campaigns')+dark('Настройки','settings')+'</nav><div class="hero stack">'+tag('Иерихон   /   Верная мера')+'<h1>Верный<br>в малом</h1>'+p('«Верный в малом и во многом верен…»')+grid((s?go('Продолжить · '+s.d+' д.','continue'):'')+btn('Новая игра','new story','indigo')+btn('Кампании','campaigns')+btn('Свободная игра','new free')+btn('Испытание дня','new daily')+btn('Книга пути','book')+btn('Писание','verses')+btn('Достижения','badges')+(!s?btn('Сохранения','slots'):''))+'</div>'+small('PREVIEW  ·  Локальное сохранение  ·  '+(mobile?'Для широкого обзора поверните телефон':'Лк. 16:10'))
}
function newGame(mode){
 modal(mode==='daily'?'Испытание дня':mode==='free'?'Свободная игра':'Наследство',p(mode==='daily'?'Одна история, одинаковая для всех сегодня.':mode==='free'?'Без финального дня. Через 30 дней истории повторятся, а хозяйство останется у тебя.':'Отец оставил тебе лавку у пальмовой дороги. В сундуке 68 монет, в книге — долг на 48. Под крышкой лежат две одинаковые с виду гири. Почему одна легче?')+p('В спокойном режиме время движется только после твоих решений. Монеты и меры условны. Лавка и её жители вымышлены. Библейские события отмечены отдельно.')+(s?card('Новая игра заменит автосохранение. '+btn('Сохранить прежнюю в слот','slots')):'')+go('Начать','start '+mode))
}
function toolbarHTML(){return '<nav><div class="hud">День '+s.d+' · '+phases[s.phase]+' '+coin(s.money)+'</div>'+row(dark('Книга','book'),s.phase<3?dark('Город','city'):'',dark('Меню','pause'))+'</nav>'}
function render(){
 hide();sceneMode='game';ui.className=s.phase===1?'play':'cover'
 if(s.phase===4){finale();return}
 let t='',a=s.deal,extra=''
 if(s.phase===0)t=chapterTitle()+p(arc[chapter()])+card(tag('Утренние вести')+p(weather[s.weather]+' · '+events[s.event])+join(s.news,p))+small('Еда и содержание от 4 м. · Семейный долг '+s.loan+' м.')+row(btn('Товар и цены','stock'),btn('Рынок','market'),btn('Лавка','kit'),btn('Прочитать','verse 0'),btn(s.order==='taken'?'Мой заказ':'Письмо','letter'))+go('Открыть лавку','open')
 if(s.phase===1){
 let v=visit(),whois=people[v.p],last=s.mem[v.p]?.list.at(-1)
 t=row(tag(whois[0]+' · '+whois[2]),small((s.idx+1)+' / '+s.queue.length))
 if(a){
 let i=a.x.i,b=a.b
 t+=title(goods[i][0])+p((b?'«Отдам за ':'«Куплю за ')+a.price+' м. '+(b?'Всё по описи.':'Завернёшь с собой?')+'»')+small('Заявлено '+a.w+' мер · Рынок '+market(i)+' м. · '+a.x.from)
 if(!a.wrap){
 t+=row(btn('Осмотр','inspect'),btn('Свиток','doc'),btn('Торг','haggle'))+row(btn('Снять всё','reset'),go('Упаковать','wrap'))
 if(s.d>=3)t+=small(last?'Помнит • '+last[1]:'«'+whois[5]+'»');if(s.d<3)t+=small(b?'Положи партию на левую чашу. Определи её вес гирями справа. Проверь свиток и клеймо.':'Слева набери товар по одной мере. Справа сложи гири до заявленного веса. Чаши должны сравняться.')
 extra='<button class="hit" aria-label="Осмотреть весы" data-a="guide"></button><div class="table row">'+join([[item(i),b?'Партия':liquid(i)?'Налить':'Мера','goods 1'],[icon(31),'1','weight 1'],[icon(31),'2','weight 2'],[icon(31),'5','weight 5'],...(s.flags.light?[[icon(31),'2 •','light']]:[]),[icon(32),'Склад','stock']],([ic,l,k])=>btn(ic+l,k,'dark drag'))+'</div>'
 }else t+=p('Тюк перевязан. '+(b?'Отдай':'Прими')+' '+a.price+' м.')+row(title(coin(a.coins)+' / '+a.price),btn('+1','coin 1'),btn('+5','coin 5'),btn('+10','coin 10'),btn('Сброс','coin 0'))+go('Завершить сделку','finish')+btn('Развернуть','unpack')
 t+=row(btn('Отказаться','skip'),btn('Как играть','guide'))
 }else{
 let c=current()
 t+=title(c.title)+(v.follow?small('Раньше • '+previous(c.id).label):'')+p(c.text)
 if(c.id===42&&!v.follow)t+=go('Лука 19 · у дерева','zac 0')
 if(c.id===6&&v.follow)t+=btn('Осмотреть подкладку','lining')
 t+=join(c.opts,(o,i)=>btn(o.label+(o.cost?'<span>'+cash(o.cost)+'</span>':''),'choice '+i,'choice'))
 if(last)t+=small('Из памяти • '+last[1])
 }
 }else if(s.phase===2)t=tag('До заката')+title('Вечерние дела')+p('Улица стихает. Можно обойти дома, рассчитаться с работниками и проверить склад.')+(s.flags.cloak?go('Вернуть плащ Иораму','cloak'):'')+(s.wages?go('Выдать плату · '+s.wages+' м.','wages'):'')+row(btn('Карта','city'),btn('Обязательства','issues'),btn('Письмо','letter'),btn('Лавка','kit'),btn('Внести '+Math.min(8,s.loan,s.money)+' из '+s.loan,'repay'))+dark('Закончить вечер','sunset')
 else if(s.phase===3)t=tag('День '+s.d+' · Итог')+title(cash(s.money-s.start))+p('В сундуке '+s.money+' м. · Долг '+s.loan+' м.')+join(s.log.filter(x=>x[0]===s.d).slice(-8),x=>small(x[1]))+row(btn('Книга пути','book'),btn('Сохранить','slots'))+go(s.d===30&&s.mode==='story'||s.mode==='daily'?'К эпилогу':'Встретить утро','sleep')
 ui.innerHTML=toolbarHTML()+extra+'<section class="paper stack side">'+t+'</section>'
}
function nextGuest(){if(lock)return;delete s.pending;advance();save();leaving=performance.now();lock=true;setTimeout(()=>{leaving=0;arrive=performance.now();lock=false;render();if(s.phase===1&&visit().id===42&&!visit().follow)act('zac 0')},prefs.still?0:340)}
function outcome(t,b){modal(t,p(b)+go('Дальше','next'),'')}
function book(){
 if(!s)return modal('Книга жизненного пути',p('Здесь появятся твои решения и судьбы жителей после первой встречи.')+btn('Открыть Писание','verses'))
 modal('Книга жизненного пути',row(btn('Люди','people'),btn('Обязательства','issues'),btn('Письмо','letter'),btn('Касса','ledger'),btn('Закладки','stars'),btn('Отрывки','verses'))+(s.history.length?grid(join([...s.history].reverse(),(h,j)=>btn(tag('День '+h.d)+(h.follow?'Продолжение · ':'')+h.title,'page '+(s.history.length-1-j)))):p('Первый лист ещё пуст.')))
}
function verse(i){let [r,t,c,url,n]=verses[i];return stack(tag(r+' · стих '+n)+p(t)+small('Синодальный перевод')+p(c)+'<a href="'+url+'" rel="noopener noreferrer" target="_blank">Читать главу целиком</a>')}
function page(i){
 let h=s.history[i],c=cases[h.id];modal(h.title,'<div class="page">'+stack(tag('День '+h.d+' · '+who(h.p))+p(h.text)+tag('Моё решение')+p(h.label)+p(h.result)+p(h.later||'')+btn(s.stars.includes(i)?'Снять закладку':'Заложить страницу','star '+i))+stack(verse(c.v)+tag('Для размышления')+p(c.q))+'</div>'+btn('К оглавлению','book'))
}
function city(l=s.map){
 s.map=l;let list=people.map((_,i)=>i).filter(i=>where(i)===l)
 let o=order();let x='<div class="scroll"><div class="map">'+join(sites,([x,y],i)=>btn(places[i],'place '+i,'pin '+(i===l?'here ':'')+(s.issues.some(j=>j.step<3&&where(j.p)===i)||s.order==='taken'&&o.l===i?'mark':''),'style="left:'+x+'%;top:'+y+'%"'))+'</div></div>'
 modal('Иерихон · '+places[l],x+(s.order==='taken'&&l===o.l&&[0,2].includes(s.phase)?go('Доставить • '+goods[o.i][0]+' · '+o.fee+' м.','deliver'):'')+row(l===8?go('Рынок','market'):l===12?go('В лавку','close'):![0,2].includes(s.phase)?small('Работы доступны утром и вечером'):btn(jobs[l],'job '+l),small('Дела '+s.work.length+'/3'),btn('Кого найти','issues'))+row(...list.map(i=>btn(face(i)+who(i),'person '+i)))+issuesAt(l),'close',true)
 if(mobile){let el=ov.querySelector('.scroll');el.scrollLeft=sites[l][0]*5.5-el.clientWidth/2}
}
function issueRow(j,i,local=false){return card(tag(who(j.p)+' · '+find(j.p))+p(j.t+' · '+j.c+' м.')+(j.step===3?small('Дело закрыто'):local?go(['Заговорить','Сверить запись',j.type][j.step],'fix '+i):btn('Найти на карте','place '+where(j.p))))}
function issuesAt(l){return join(s.issues,(j,i)=>where(j.p)===l&&j.step<3?issueRow(j,i,true):'')}
function listGoods(shop=false){
 let ids=shop?goods.map((_,i)=>i).filter(i=>i<30||s.kit.includes(5)||i%3===s.d%3):[...new Set(s.inv.map(x=>x.i))]
 let b=join(ids,i=>{let [name,base,w,life,flaw]=goods[i],x=s.inv.find(x=>x.i===i)
 return card(row(item(i),'<b>'+name+' × '+count(i)+'</b>')+small('Вес '+w+' · База '+base+' · Рынок '+market(i)+' м.')+small(details[i])+small('Проверить • '+flaw+(life?' · хранение '+life+' д.':''))+(shop?row(go('Купить · '+wholesale(i),'buy '+i),s.kit.includes(5)&&!s.ship?btn('Заказать 2 · '+Math.max(3,2*wholesale(i)-2),'ship '+i):''):small(join(s.inv.filter(y=>y.i===i),y=>y.from+' · '+y.q+'%'+(life?' до д. '+y.end:'')+'<br>'))+row(btn('−','price '+i+' -5'),(s.prices[i]||100)+'%',btn('+','price '+i+' 5'),btn(s.hidden.includes(i)?'Выставить':'Убрать','hide '+i))))})
 modal((shop?'Рынок':'Склад')+' · '+s.money+' м.',row(btn(shop?'На склад':'На рынок',shop?'stock':'market'),small('Мест '+s.inv.length+' / '+cap()),btn('Развитие','kit'))+grid(b),'close',true)
}
function inspect(){
 let a=s.deal,i=a.x.i,ev=evidence(a)
 modal(goods[i][0],'<div style="text-align:center;font-size:'+(a.zoom?4:2.5)+'rem;transform:scaleX('+(a.side===1?-1:1)+') rotate('+[0,0,85][a.side]+'deg);align-self:center">'+item(i)+'</div>'+tag(['Лицевая сторона','Оборот','Торец'][a.side])+title(ev[a.side])+p(details[i])+p('Возможный дефект • '+goods[i][4])+row(go('Повернуть','rotate'),btn(a.zoom?'Отдалить':'Приблизить','zoom'),btn('Свиток','doc'),a.b?btn('Спросить у ворот','testimony'):'',a.side===2&&s.kit.includes(2)?btn('Сделать пробу','probe'):'')) 
}
function settings(){
 modal('Настройки',join(['Музыка','Окружение','Интерфейс','Действия'],(l,i)=>row(l,'<input type="range" min="0" max="100" value="'+prefs.vol[i]+'" data-vol="'+i+'">'))+row(btn('Частота · '+prefs.hz,'hz'),btn(prefs.low?'Экономия · 30':'Детальная графика','low'),btn('Текст · '+prefs.size+'%','size'),btn(prefs.still?'Без движения':'Анимация','still'),btn(prefs.touch?'Только кнопки':'Касание и перенос','touch'))+p('Настройка частоты задаёт верхний предел.'))
}
function finale(){let [t,b]=endings[ending()];ui.innerHTML='<div></div><section class="paper stack side">'+tag('Эпилог · Что осталось после тебя')+title(s.mode==='daily'?'Сегодняшнее решение':t)+p(s.mode==='daily'?s.history[0].result:b)+p('Сделок '+s.trades+' · Закрыто дел '+s.issues.filter(j=>j.step===3).length+' из '+s.issues.length)+join(s.history.filter(h=>[0,6,14,18,24,26,30,38,42].includes(h.id)&&h.follow),h=>card(tag(who(h.p))+p(h.result)))+row(go('Книга','book'),btn('Сохранить','slots'),btn('В меню','home'))+'</section>'}
function act(cmd){
 if(lock)return
 let [k,v,w]=cmd.split(' '),i=+v,a=s?.deal,redraw=()=>sceneMode==='home'?home():render()
 if(k==='home')return home()
 if(k==='close'){if(sceneMode==='game'){s.map=12;render()}else hide();return}
 if(k==='new')return newGame(v)
 if(k==='start'){fresh(v==='daily'?Math.floor((Date.now()+10800000)/86400000):Math.floor(Math.random()*1e8),v);render();return}
 if(k==='continue'){arrive=performance.now();render();if(s.pending)outcome(s.pending.title,s.pending.result);return}
 if(k==='pause')return modal('Верный в малом',grid(go('К игре','close')+btn('Сохранения','slots')+btn('Настройки','settings')+btn('Достижения','badges')+btn('Как играть','guide')+btn('Главное меню','home')))
 if(k==='slots')return modal('Сохранения',join([1,2,3],n=>{let x=read(n);return card(row('Слот '+n+(x?' · День '+x.d+' · '+x.money+' м.':' · Пусто'),s?btn('Записать',(x?'confirm ':'save ')+n):'',x?btn('Загрузить','load '+n):''))}))
 if(k==='confirm')return modal('Заменить запись?',go('Записать в слот '+v,'save '+v))
 if(k==='save'){toast(save(i)?'Запись сохранена':'Не удалось записать');return act('slots')}
 if(k==='load'){s=read(i);return act('continue')}
 if(k==='campaigns')return modal('Кампании',grid(join(campaigns,(t,j)=>j?card(tag('План')+t):go(t,'new story'))))
 if(k==='badges')return modal('Достижения',grid(join([['Первые десять сделок',s?.trades>=10],['Знакомство со всеми жителями',s?.met?.length===25],['Полный двор',s?.kit.length>=5],['Тридцать рассветов',s?.d>=30]],([l,y])=>card(tag(y?'Открыто':'В пути')+l))))
 if(k==='settings')return settings()
 if(['hz','low','size','still','touch'].includes(k)){prefs[k]=k==='size'?prefs.size===130?90:prefs.size+10:k==='hz'?({60:90,90:120,120:60})[prefs.hz]:!prefs[k];apply();return settings()}
 if(k==='guide')return modal('У прилавка',card('Продажа. Касайся товара по одной мере или переноси его на левую чашу. На правой сложи гири до нужного числа. Полая двойка с точкой весит одну меру.')+card('Закупка. Положи партию целиком. Подбирай гири до равновесия. Сверь метку с печатью в свитке, проверь оборот и торец. За спорный груз отвечает покупатель.')+card('После упаковки отсчитай точную сумму. Если гость не согласится, разверни тюк и предложи другую цену. Отказ завершает встречу.')+card('Часы не идут сами. Утром и вечером доступно три дела в городе за день. Даже без денег можно заработать на стоянке. Отмеченные места на карте связаны с обязательствами.'))
 if(k==='book')return book()
 if(k==='page')return page(i)
 if(k==='star'){toggle(s.stars,i);return page(i)}
 if(k==='stars')return modal('Закладки',join(s.stars,n=>btn(s.history[n].title,'page '+n))||p('Открой историю и заложи страницу.'))
 if(k==='ledger')return modal('Счета · '+s.money+' м.',join([...s.log].reverse(),([d,l])=>p('День '+d+' · '+l)))
 if(k==='verses')return modal('Писание',p('Синодальный перевод · избранные стихи и контекст')+grid(join(verses,(x,n)=>btn(x[0],'verse '+n))))
 if(k==='verse')return modal('Отрывок',verse(i)+btn('Все отрывки','verses'))
 if(k==='people')return modal('Жители',grid(join(people,([n],j)=>btn(face(j)+n,'person '+j))))
 if(k==='person'){let [name,age,role,bio,,say]=people[i];return modal(name,row(face(i),title(role+' · '+age))+p(bio)+p('«'+say+'»')+btn(find(i),'place '+where(i))+join(s.mem[i]?.list||[],([d,t])=>p('День '+d+' · '+t)))}
 if(k==='issues')return modal('Путь возвращения',(s.order==='taken'?btn('Обещание • '+order().title,'letter'):'')+p('Семейный долг • '+s.loan+' м. · Наёмный труд • '+s.wages+' м.')+(s.flags.cloak?p('Иорам ждёт плащ к закату.'):'')+(s.flags.owner!=null&&!s.history.some(h=>h.id===6&&h.follow)?p('Кошелёк у колодца · разыскать владельца'):'')+grid(join(s.issues,(j,n)=>issueRow(j,n))))
 if(k==='letter'||k==='take'){
 let o=order()
 if(k==='take'&&!s.order)s.order='taken'
 return modal(o.title,row(face(o.p),title(who(o.p)))+p(o.body)+p('Заказ до заката • '+goods[o.i][0]+' · '+places[o.l]+' · '+o.fee+' м.')+(s.order==='done'?p('Доставлено'):s.order?go('На карте','place '+o.l):go('Обещать доставку','take'))+btn('На рынок','market'))
 }
 if(k==='deliver'){toast(deliver());return city(s.map)}
 if(k==='testimony')return modal('У ворот',p(witness(a))+btn('Сопоставить со свитком','doc'))
 if(k==='city'||k==='place')return city(k==='city'?s.map:i)
 if(k==='job'){toast(job(i));return city(i)}
 if(k==='fix'){toast(fix(i));return city(s.map)}
 if(k==='market'||k==='stock')return listGoods(k==='market')
 if(k==='buy'){if(!buy(i))return toast('Проверь деньги и место на складе');return listGoods(true)}
 if(k==='ship'){if(s.inv.length+2>cap()||!pay(-Math.max(3,2*wholesale(i)-2),'Караван'))return toast('Не хватает места или монет');s.ship={i};return listGoods(true)}
 if(k==='price'){s.prices[i]=Math.max(50,Math.min(160,(s.prices[i]||100)+Number(w)));return listGoods()}
 if(k==='hide'){toggle(s.hidden,i);return listGoods()}
 if(k==='kit')return modal('Развитие · '+s.money+' м.',grid(join(kit,([l,c,t],n)=>card(title(l)+p(t)+(s.kit.includes(n)?small('Установлено'):go('Купить · '+c,'upgrade '+n)))))+row(btn('Смолоть зерно','make 0'),s.kit.includes(4)?btn('Испечь лепёшку','make 1'):'',btn('Склад','stock')),'close',true)
 if(k==='upgrade'){if(!s.kit.includes(i)&&pay(-kit[i][1],kit[i][0]))s.kit.push(i);else toast('Недостаточно денег');return act('kit')}
 if(k==='make'){let n=s.inv.findIndex(x=>x.i===i&&x.uid!==s.deal?.x.uid);if(n<0)return toast('Нужно • '+goods[i][0]);let old=s.inv.splice(n,1)[0];add(i+1,old.q,'Лавка');return toast('Готово • '+goods[i+1][0])}
 if(k==='open'){openShop();arrive=performance.now();return render()}
 if(k==='next')return nextGuest()
 if(k==='skip')return modal('Отпустить посетителя?',row(btn('Продолжить разговор','close'),go('Да, следующий','next')))
 if(k==='lining')return modal('Подкладка',icon(35)+p('Под кожей • '+['синяя нить','два узла','латунная бусина'][s.flags.owner]))
 if(k==='choice'){let h=decide(i);if(!h)return toast('Не хватает монет. Выбери другой способ.');s.pending=h;return outcome(h.title,h.result)}
 if(k==='zac')return modal('Иерихон · '+(i+1)+' / 5',tag('Лука 19:1–10 · '+(i===3?'стих 8, Синодальный перевод':'пересказ'))+p(zac[i])+go(i===4?'К истории лавки':'Дальше',i===4?'close':'zac '+(i+1)),'')
 if(k==='inspect')return inspect()
 if(k==='rotate'){a.side=(a.side+1)%3;return inspect()}
 if(k==='zoom'){a.zoom=!a.zoom;return inspect()}
 if(k==='probe')return toast(a.cause===3?'След на камне неоднородный':'След однородный')
 if(k==='doc'){a.doc=true;return modal('Накладная',row(icon(26),goods[a.x.i][0]+' · '+a.w+' мер')+p(evidence(a)[3])+row(icon(34),btn('Осмотреть товар','inspect'),a.b?btn('Показания','testimony'):''))}
 if(k==='haggle'||k==='offer'){
 if(k==='offer')a.price=Math.max(1,Math.min(80,a.price+i))
 return modal('Торг',p('Рынок · '+market(a.x.i)+' м. · '+(a.b?'Моя закупка':'Моя продажа'))+row(btn('−1','offer -1'),title(a.price+' м.'),btn('+1','offer 1'))+go('Предложить','suggest'))}
 if(k==='suggest'){if(a.b?a.price<a.limit:a.price>a.limit){a.tries++;return toast(a.tries>1?'Последняя цена • '+a.limit+' м.':'«За столько не согласен»')}toast('«По рукам!»');return render()}
 if(k==='goods'||k==='weight'||k==='reset'||k==='light'){weigh(k,k==='goods'&&a.b?a.actual:i);anim=performance.now();return render()}
 if(k==='wrap'){if(!a.left||a.left!==a.right||(!a.b&&a.nominal!==a.w))return toast('Уравняй чаши и проверь заявленную меру.');a.wrap=true;return render()}
 if(k==='unpack'){a.wrap=false;a.coins=0;return render()}
 if(k==='coin'){a.coins=i?Math.min(100,a.coins+i):0;anim=performance.now();return render()}
 if(k==='finish'){let r=settle();if(typeof r==='string')return toast(r);s.pending={title:'Сделка',result:r.t};return outcome('Сделка',r.t)}
 if(k==='cloak'){delete s.flags.cloak;remember(0,'Плащ возвращён до заката',1);note('Плащ возвращён Иораму');toast('Иорам накинул плащ на плечи.')}
 if(k==='wages'){if(!pay(-s.wages,'Оплата труда'))return toast('Пока мало денег');s.wages=0;remember(6,'Расчёт до заката',1)}
 if(k==='repay'){let n=Math.min(8,s.loan,s.money);if(n>0&&pay(-n,'Долг семьи'))s.loan-=n;else toast('Нет долга или денег')}
 if(k==='sunset')sunset()
 if(k==='sleep')sleep()
 render()
}
function toggle(a,i){if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i)}
function dispatch(c){if(!c||lock)return;audio();sound(c.split(' ')[0]);act(c);if(sceneMode==='game'&&s&&!['close','guide','inspect','book','people','person','doc','page','issues','pause','settings','testimony','lining','slots','letter','ledger','verses','verse','badges'].includes(c.split(' ')[0])&&!save())toast('Хранилище недоступно. Запись не сохранена.')}
let drag=null,suppress=0
document.addEventListener('pointerdown',e=>{let b=e.target.closest('.drag');if(!b||prefs.touch)return;drag={x:e.clientX,y:e.clientY,b};b.setPointerCapture(e.pointerId)})
document.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.g&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){let g=drag.g=document.createElement('div');g.className='ghost';g.innerHTML=drag.b.innerHTML;document.body.appendChild(g)}
 if(drag.g){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px'}})
document.addEventListener('pointerup',e=>{if(drag?.g){drag.g.remove();suppress=performance.now()+240;let x=e.clientX/innerWidth,y=e.clientY/innerHeight,cmd=drag.b.dataset.a,mid=mobile?.5:.30
 if(Math.abs(x-mid)<(mobile?.49:.27)&&y<(mobile?.45:.85)&&(cmd==='stock'||cmd.startsWith('goods')===(x<mid)))dispatch(cmd);else toast('Товар слева, гири справа.')}drag=null})
document.addEventListener('pointercancel',()=>{drag?.g?.remove();drag=null})
document.addEventListener('click',e=>{if(performance.now()<suppress)return;dispatch(e.target.closest('[data-a]')?.dataset.a)})
document.addEventListener('input',e=>{if(e.target.dataset.vol!=null){prefs.vol[e.target.dataset.vol]=+e.target.value;apply()}})
window.addEventListener('resize',resize)
window.addEventListener('pagehide',()=>{if(sceneMode==='game')save()})
window.Telegram?.WebApp?.ready?.()
apply();home();requestAnimationFrame(draw)
