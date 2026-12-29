function offer(j,data={},name=''){
 if(!unlocked(j)||j==='teach')return '';let why=can(j,data),job=jobs[j],i=worker(j),gain=desc(result(j,i));
 return tile(name||job[0],why||[desc(cost(j,data)),gain?'Получим '+gain:job[4]].filter(Boolean).join(' · '),()=>assign(j,data),'',!!why)}
function assign(j,data={},i){show('assign',{j,data,i:i??worker(j)})}
function portrait(p){
 let el=document.createElement('canvas');el.width=22;el.height=25;c=el.getContext('2d');person(11,24,p);c=ctx;return '<img alt="" class="avatar" src="'+el.toDataURL()+'">'}
function personBtn(p,i,fn,info='',cls='',disabled=false){
 let j=G.queue.find(q=>q.i===i||q.data.helpers?.includes(i));
 return B(portrait(p)+sub(p.name+' · '+p.age,info||(j?jobs[j.job][0]:p.role+' · сил '+(100-p.fatigue)+'%')),fn,cls,disabled)}
function repairMenu(){
 let x=temp;let idx=x.idx??-1,vals=x.vals||[1,3],correct=vals[0]===3&&vals[1]===2;
 let mats=[['Льняная заплата',{cloth:1},68],['Кожаная накладка',{hide:1,rope:1},52],['Обвязка шва',{wool:2},32],['Ветки и перевязь',{wood:1},21]];
 let target=mats[idx],drawFix='<div class="fixview"><svg viewBox="0 0 310 125"><path d="M56 100L114 27L214 24L261 100Z" fill="#9d533d"/><path d="M114 27L156 100H56Z" fill="#efb575"/><path d="M114 27L154 100H261L214 24Z" fill="#b65c39"/><path d="M124 27L165 99M201 25L248 99" stroke="#ffe0a2" stroke-width="9"/><path d="M55 100H262" stroke="#fdd3a4" stroke-width="3"/><path d="M169 37L193 55L184 57L210 84L173 62L178 55Z" fill="#271c38"/>'+(idx>=0?'<path d="M150 40L189 39L219 84H175Z" fill="'+['#7296db','#653445','#dda979','#816452'][idx]+'" stroke="#ffe4a8" stroke-dasharray="3 3"/>':'')+'<path d="M114 27Q56 '+(109-vals[0]*15)+' 12 110M214 25Q265 '+(97-vals[1]*16)+' 298 110" stroke="#ffcb80" stroke-width="2" fill="none"/></svg></div>';
 panel('Расходится шов',drawFix+(!x.look?muted('Проверьте ткань и обе растяжки до следующего порыва.')+B('Осмотреть разрыв',()=>show('fix',{look:true}),'gold'):idx<0?muted('Выберите материал. Если есть инструменты, добавится ещё 6% прочности.')+grid(mats.map(([t,c,p],i)=>tile(t,desc(c)+' · +'+p+'%',()=>show('fix',{look:true,idx:i}),'',!enough(c))).join('')):
 muted('Подтяните левую растяжку до третьей насечки, правую до второй. Слишком тугой шнур тянет стойку вбок.')+
 ['Слева','Справа'].map((t,i)=>row('<span class="flex">'+t+' · '+vals[i]+' / 4</span>'+[-1,1].map(n=>B(n>0?'+':'−',()=>{vals[i]=clamp(vals[i]+n,0,4);show('fix',{...x,vals,scroll:true})},'icon',n>0?vals[i]===4:vals[i]===0)).join(''))).join('')+
 (x.test&&correct?offer('fix',{cost:target[1],power:target[2]},'Устойчиво · назначить мастера'):B('Проверить порывом',()=>{sfx('cloth');if(!correct)return toast('Стойка кренится. Проверьте насечки.');show('fix',{...x,test:true,scroll:true})},'gold'))+B('Выбрать другой материал',()=>show('fix',{look:true}),'bare')),'Шатёр · прочность '+G.tent+'%',true)
}
function waterView(){
 let x=temp,src=x.src??0,b=[R().water,...G.water],names=['Сосуды','Семья','Стадо'],limits=[cap(),...need()],n=x.n||1;
 function move(i){if(i===src)return;if(!b[src])return toast('Здесь пусто');let q=Math.min(n,b[src],limits[i]-b[i]);if(q<=0)return toast('Уже достаточно');b[src]-=q;b[i]+=q;R().water=b[0];G.water=b.slice(1);if(!forecast().thirst&&!forecast().animals)F().poured=true;sfx('water');show('water',{src,n,scroll:true})}
 let evening=G.stage==='evening';
 panel('Разлить воду',muted('Выберите источник, затем коснитесь получателя. Воду можно перелить обратно.')+
 '<div class="three">'+names.map((name,i)=>B(name+'<b>'+b[i]+' / '+limits[i]+'</b>',()=>move(i),'measure '+(src===i?'selected':''),false,'style="--fill:'+b[i]/limits[i]*100+'%"')).join('')+'</div>'+
 row('<span class="mini">Из</span>'+names.map((k,i)=>B(k,()=>show('water',{src:i,n,scroll:true}),src===i?'selected':'')).join(''),'wrap')+
 row([1,2,99].map(k=>B(k===99?'До нормы':'По '+k,()=>show('water',{src,n:k,scroll:true}),k===n?'selected':'')).join(''),'wrap')+
 (F().poured?B('Разлить по норме',()=>{for(let i of [1,2]){let q=Math.min(b[0],limits[i]-b[i]);b[i]+=q;b[0]-=q}R().water=b[0];G.water=b.slice(1);if(!forecast().thirst&&!forecast().animals)F().poured=true;sfx('water');show('water')},'brand'):'')+
 (power('cool')?B('Раздача по утрам · '+(F().pourAuto?'да':'нет'),()=>{F().pourAuto=!F().pourAuto;show('water')}):'')+B(evening?'К ужину':'Готово',()=>{if(!forecast().thirst&&!forecast().animals)F().poured=true;show()},'gold')+
 (F().leak?line('У горловины капли. За ночь вытечет до двух мер из запаса.'):'')+
 (G.stage==='camp'&&!isRest()?offer('water')+(F().leak?offer('seal'):'')+offer('pot')+B('Обратиться к соседям',()=>show('neighbors')):''),'Вода · '+weather(),true)
}
function gather(){
 let amount=temp.amount||0,picked=temp.picked||[],goal=target(),r=rng(G.seed+day()*13),cells=Array.from({length:15},(_,i)=>i===0?1:1+Math.floor(r()*2));
 panel('Пока лежит роса',muted('По '+(day()===6?'два гомора':'гомору')+' на человека. Выберите россыпи на песке. На каждом участке одна или две меры.')+
 row('<b>В корзине '+amount+' из '+goal+'</b><span class="mini">'+N()+' человек</span>','spread')+
 '<div class="field">'+cells.map((v,i)=>B('<span class="grain">'+(v===1?'✦':'✦✦')+'</span>',()=>{sfx('sand');show('manna',{amount:amount+v,picked:[...picked,i],scroll:true})},'',picked.includes(i)||amount>=goal+1,'aria-label="'+v+' гом."')).join('')+'</div>'+
 (amount>goal?muted('Лишнюю меру можно вернуть на поле. Обычный остаток до утра испортится.'):amount===goal?muted(day()===6?'Вечером приготовьте и отложите вторую половину.':'Собрано ровно на семью.'):'')+
 row(B('Вернуть меру',()=>show('manna',{amount:amount-1,picked:picked.slice(0,-1),scroll:true}),'',!amount)+B('Выбрать сборщика',()=>assign('manna',{amount}),'gold flex',!amount))+
 B('Исход 16:16–30',()=>show('bible'),'bare'),'Сбор манны · утро',true)
}
function track(){
 let path=G.layout===1?[12,8,9,5,6,2,3]:[12,13,9,10,6,7,3],idx=temp.step||0;
 let remaining=path.slice(idx),here=path[idx];
 let cells=Array.from({length:16},(_,i)=>{
 let d=Math.abs(i%4-here%4)+Math.abs(Math.floor(i/4)-Math.floor(here/4)),next=i===path[idx+1],symbol=i===here?'◎':i===3?ic('goat'):path.slice(0,idx).includes(i)?'·':remaining.includes(i)?'ᵕᵕ':[0,4,11,14].includes(i)?'••':'⌁';
 return B(symbol,()=>{if(next){sfx('sand');show('track',{step:idx+1,scroll:true})}else toast('Это старый след. Ищите раздвоенные копытца рядом.')},i===here?'here':'',d!==1||idx===path.length-1,'aria-label="След '+i+'"')
 }).join('');
 panel('Тропа за оградой',muted('Вы у кольца. Идите по соседним клеткам за парными дугами копыт. Точки оставила птица, волны намёл ветер.')+'<div class="field trail">'+cells+'</div>'+(idx===path.length-1?offer('track',{},'Козлёнок найден · послать за ним'):muted('Свежих следов пройдено '+idx+' / 6')),'Стадо · до заката четвёртого дня',true)
}
function childVoice(){return F().taught?'«Если дать мне шерсть, я сама свяжу ремешок».':G.choice===0?'«Вон наша синяя ткань. Видишь?»':'«Можно я пойду с тобой?»'}
Object.assign(views,{
 family:()=>panel('Дом Надава',G.people.map((p,i)=>personBtn(p,i,()=>show('person',{i}),!vacant(i)?G.trip?.crew.includes(i)?'На разведке':G.building?.crew.includes(i)?'На стройке':jobs[activeJob(i).job][0]:'')).join('')+B(ic('people')+'Соседние семьи',()=>day()?show('neighbors'):show('allies')),'Родные · '+N()+' человек'),
 person:()=>{let i=temp.i,p=G.people[i];panel(p.name+' · '+p.age,muted(p.bio)+intentCard('p'+i)+'<p class="quote">'+(i===2?childVoice():['«Сначала пощупай узел, потом тяни».','«Даже маленький кусок можно пришить».','','«Когда колени ноют, я слушаю детей».','«Я могу сходить первым».'][i])+'</p>'+
 line('Здоровье '+p.health+meter(p.health)+'Усталость '+p.fatigue+meter(p.fatigue)+'Настроение '+p.mood+meter(p.mood))+muted('Навыки • '+Object.entries(p.skills).map(([k,n])=>jobs[k][0]+' '+n).join(' · '))+
 (!day()?B('Разбудить и обсудить бурю',()=>{F().awake=i+1;remember(i,'Проснулись от грохота ветра.');show('storm')},'gold'):G.stage==='camp'&&!isRest()?B('Назначить дело',()=>show('tasks',{i}),'gold'):'')+
 p.mem.map(t=>line(t)).join('')+B('К семье',()=>show('family'),'bare'),p.role+' · '+traits[p.trait])},
 tasks:()=>{let p=temp.i;panel('Дела семьи',!day()?muted('Сначала решите, как пережить бурю.')+B('К Яиру',()=>show('storm')):isRest()?muted('Сегодня день покоя. Разлейте воду и отдохните вместе.')+B('Вода',()=>show('water')):G.stage!=='camp'?muted('На этой части пути нет свободных поручений.'):
 currentOrders()+line('Тяжёлые работы · '+reserved()+' / '+budget()+'<small>Сбор манны, отдых, поиск и уход за больным не занимают тяжёлую смену.</small>')+muted('Одно дело на человека до '+(G.phase?'ужина':'полудня')+'. Материалы откладываются сразу. Для замены исполнителя отмените поручение.')+
 G.queue.map((q,i)=>row(sub(crewNames([q.i,...(q.data.helpers||[])]),jobs[q.job][0])+B('Отменить',()=>{cancel(i);show('tasks')}),'spread')).join('')+
 (p!=null?line(G.people[p].name+' · выберите поручение'):'')+
 toolbox()+grid([['manna','Сбор манны'],['water','Вода'],['home','Шатёр'],['goat','Стадо'],['work','Ремесло'],['neighbors','Соседи']].map(([k,t])=>B(t,()=>inspect(k))).join(''))+
 ['water','feed','rest','fuel','wool','rope','weave','cook','care','med','tools'].filter(unlocked).map(j=>p!==undefined?tile(jobs[j][0],can(j)||jobs[j][4],()=>assign(j,{},p),'',!!can(j)||!eligible(p,j)):offer(j)).join('')+
 (Object.keys(G.auto).length?B('Отменить повтор поручений',()=>{G.auto={};show('tasks')}):''),turnName()+' · '+G.queue.length+' в плане')},
 assign:()=>{let {j,data,i}=temp;let out=desc(result(j,i)),c=desc(cost(j,data));panel(jobs[j][0],muted(jobs[j][4]+' '+(c?'Расход • '+c+'. ':'')+(out?'Результат • '+out+'.':'')+(data.amount?' Собрать '+data.amount+' гом.':''))+
 G.people.map((p,k)=>personBtn(p,k,()=>show('assign',{j,data,i:k,scroll:true}),eligible(k,j)?'Навык '+(p.skills[j]||0)+' · усталость '+p.fatigue+'%':'Занят или нужен отдых',k===i?'selected':'',!eligible(k,j)||k===2&&has('teach'))).join('')+
 (G.rank>=2&&['manna','water','feed','fuel','wool','rope'].includes(j)&&G.people[i]?.skills[j]>=2?B((G.auto[j]===i?'Отключить повтор':'Повторять по утрам'),()=>{if(G.auto[j]===i)delete G.auto[j];else G.auto[j]=i;show('assign',{...temp,scroll:true})},G.auto[j]===i?'selected':''):'')+
 B('В план · до '+(G.phase?'ужина':'полудня'),()=>{if(order(j,i,data)){show();toast('Поручение в плане. '+(G.phase?'К ужину':'К полудню')+' — начать работу.')}else toast(can(j,data)||'Выберите другого человека')},'gold',i==null||!eligible(i,j)),turnName()+' · одно поручение')},
 chest:()=>panel('Семейный сундук',grid(Object.entries(R()).map(([k,n])=>line(labels[k]+' <b class="yellow">'+n+'</b>')).join(''))+(!day()?B('К Яиру',()=>show('storm'),'gold'):B('Обмен с соседями',()=>show('neighbors'))),'Запасы · вода до '+cap()),
 home:()=>panel('Наш шатёр',line('Прочность '+G.tent+'%'+meter(G.tent)+(G.tent<64?'Ветер раздвигает края ткани. Ниже 35% семья хуже спит.':F().patch?'Передний шов закрыт заплатой.':'Стойки держатся.'))+
 B('Заглянуть внутрь',()=>{adjust(2.15,map.home[0],-12);show()})+
 (!day()?B('К Яиру',()=>show('storm'),'gold'):!isRest()&&G.stage==='camp'?B('Осмотреть и починить',()=>show('fix'),'gold',G.tent>=100||has('fix'))+offer('rest'):'')+B('Открыть сундук',()=>show('chest')),'Шатёр семьи'),
 work:()=>panel('Место мастера',toolbox()+['rope','weave','teach','fuel','tools','med'].map(j=>offer(j)).join(''),'Ремесло'),
 fire:()=>panel('У очага',forecastView()+offer('cook')+offer('care')+B('Открыть Писание',()=>show('bible')),'Пища и здоровье'),
 goat:()=>panel('Загон',line('Козы · '+R().goats+' · здоровье '+G.herd+'%'+meter(G.herd)+'Вода '+G.water[1]+' / '+need()[1]+(F().shade?' · есть навес':''))+
 (F().lost?B('Искать по следам',()=>show('track'),'gold',has('track')):'')+B('Водопой',()=>show('water'))+['feed','pen','wool'].map(j=>offer(j)).join(''),'Стадо'),
 fix:repairMenu,track,water:waterView,manna:gather,
 neighbors:()=>panel('Соседние шатры',G.neighbors.map((n,i)=>tile(n.name,n.bio,()=>show('neighbor',{i}))).join(''),'Наш стан'),
 neighbor:()=>{
 let i=temp.i,n=G.neighbors[i],k=n.want,g=n.gives,again=()=>show('neighbor',{i,scroll:true}),act=G.stage==='camp'&&!isRest(),ready=n.last!==day()&&act&&G.rank>=3;
 let actions=act?(i===1&&F().promise?B(F().late?'Извиниться и помочь Хагле · 25 усталости':'Выполнить обещание · 25 усталости',()=>{tired(0,25);repay();again()},'brand'):'')+
 tile('Обменять на '+labels[g].toLowerCase(),'Отдать '+labels[k].toLowerCase()+' × 1 · получить '+labels[g].toLowerCase()+' × 1',()=>{n.last=day();n.stock[g]--;n.stock[k]=(n.stock[k]||0)+1;add({[k]:-1,[g]:1});relation(i,0,'Обменяли '+labels[k].toLowerCase()+' на '+labels[g].toLowerCase()+'.');again()},'',!ready||!R()[k]||!n.stock[g]||n.trust<-2)+
 tile('Подарить · '+labels[k],'Одну меру из сундука',()=>{add({[k]:-1});n.stock[k]=(n.stock[k]||0)+1;n.last=day();help(i,'Поделились запасом • '+labels[k]);again()},'',!ready||!R()[k])+
 tile('Попросить воды','До 4 мер · у соседей '+n.stock.water+(n.trust<=-2?' · сначала помиритесь':''),()=>{let a=Math.min(n.stock.water,cap()-R().water,4);n.asked=day();n.stock.water-=a;add({water:a});relation(i,-1,'Одолжили нам воду · '+a+'.');again()},'',G.rank<3||n.asked===day()||!n.stock.water||n.trust<=-2||R().water===cap())+
 (n.trust<0?tile('Попросить прощения','Время на разговор · 15 усталости',()=>{tired(1,15);relation(i,1,'Выслушали друг друга.');again()},'',G.people[1].fatigue>84):'')+
 offer('visit',{n:i}):muted('Сейчас семьи заняты своими близкими.');
 panel(n.name,line('Здоровье '+n.health+' · усталость '+n.strain+' · вода '+n.stock.water+' · доверие '+n.trust)+muted(n.bio)+'<p>Нужно • '+labels[k]+' · есть для обмена • '+labels[g]+' × '+n.stock[g]+'</p>'+actions+n.mem.slice(0,4).map(t=>line(t)).join('')+B('К соседям',()=>show('neighbors'),'bare'),n.trust>=2?'Встречают тепло':n.trust<0?'Держатся сдержанно':'У соседей')}
});
