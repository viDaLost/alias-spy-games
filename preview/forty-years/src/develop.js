const crewNames=a=>a.map(i=>G.people[i].name).join(' и ');
const projectVerbs={create:'Построить',repair:'Починить',upgrade:'Усилить',move:'Перенести',remove:'Разобрать'};
const blueprints={};
function drawing(id){
 if(!blueprints[id]){
 let cv=document.createElement('canvas'),old=c;cv.width=56;cv.height=39;c=cv.getContext('2d');structure(id,28,33,0,1);blueprints[id]=cv.toDataURL();c=old
 }
 return '<img class="stamp" src="'+blueprints[id]+'" alt="">'
}
function mainTree(){
 let t=paths.map((path,i)=>'<div class="branch"><div class="tag">'+path+'</div>'+Object.values(plans).filter(b=>b.branch===i).map(b=>{
 let a=G.sites.find(v=>v.id===b.id),lock=readyProject(b.id);
 return B(drawing(b.id)+sub(b.name,a?'Стоит · '+a.hp+'%':lock?'Этап '+b.level+(b.parent?' · нужна основа':''):b.duration+' см. · вес '+b.weight,0),()=>show('project',{id:b.id}),a?'selected':lock?'dormant':'')
 }).join('')+'</div>').join('');
 panel('Мастерская',muted('Расходуйте крепления обдуманно. На десять дней осталось '+(7-G.built)+' из 7 комплектов. Общие постройки доступны по решению семей.')+currentOrders()+'<div class="tree">'+t+'</div>'+B('Ученичество',()=>show('mentor'),'brand',G.rank<2)+B('К целям',()=>show('goals')),'Ступень '+G.rank+' · '+phases[G.rank],true)
}
const extraEffects={yoke:'Ещё +2 воды за ходку',cool:'Ещё +6 ёмкости',fence:'Ещё +12 защиты и меньше износ',poles:'Ещё +20 защиты и меньше износ',loom:'Ещё +1 ткани рядом с местом работы',bench:'Ещё +1 верёвка за смену',rack:'Дополнительно до 2 здоровья стада',packs:'Ещё +4 веса',bed:'Ещё 5 здоровья за ночь',kitchen:'Ещё +2 лепёшки',awning:'Ещё +14 защиты соседям',watch:'Ещё +10 защиты всем'};
const fees=(b,a)=>a==='upgrade'?{wood:1,rope:1}:a==='repair'?{wood:1}:a==='create'?b.price:{};
function selectProject(){
 const {id}=temp,b=plans[id],v=G.sites.find(v=>v.id===id),cond=readyProject(id);
 let choices=v?['repair','upgrade','move','remove']:['create'];
 panel(b.name,row(drawing(id)+sub(paths[b.branch],b.effect),'blue')+line('Умение • '+jobs[b.skill][0]+' · '+(b.duration===2?'уровень 1 или больше, либо пара работников':'любая подготовка')+'<small>'+b.duration+' см. · 1–2 человека · груз '+b.weight+' · '+desc(b.price)+'</small>')+
 (v?line(lotNames[v.slot]+' · ур. '+v.quality+' · прочность '+v.hp+'%'+meter(v.hp)+v.today)+muted(placementBonus(b,v.slot,v.rot)):cond?muted(cond):'')+
 choices.map(a=>{
 let cost=fees(b,a),reason=a==='create'&&cond||a==='repair'&&v.hp===100&&'Целое'||a==='upgrade'&&v.quality>1&&'Уже усилено'||can('build',{cost});
 return tile(projectVerbs[a],reason||[desc(cost),a==='upgrade'?extraEffects[id]:a==='remove'?'Вернётся половина каждого материала с округлением вниз. Крепление израсходовано.':a==='move'?'Смена и силы на доставку':'Выбрать место и работников'].filter(Boolean).join(' · '),()=>{
 let slot=v?.slot??plots().findIndex((p,i)=>!occupied(i,id)&&distance(p,landmarks()[b.where])<79);if(slot<0)slot=plots().findIndex((p,i)=>!occupied(i,id));
 let x={id,action:a,rot:v?.rot||0,slot,crew:[],back:{...G.cam}};G.cam={x:0,y:34,z:Math.min(1,W/463,H/310)};show(['create','move'].includes(a)?'place':'builders',x)
 },'brand',!!reason)
 }).join('')+B('Все улучшения',()=>show('tree')),'Хозяйство · ступень '+b.level)
}
function occupied(slot,id){return G.sites.some(v=>v.slot===slot&&v.id!==id)||G.building?.slot===slot}
function placementBonus(b,i,r){
 let tags=['воды','дома','мастерской','ограды','очага'],lk=['water','home','work','goat','fire'];
 let near=lk.filter(k=>distance(plots()[i],landmarks()[k])<79).map(k=>tags[lk.indexOf(k)]);
 return (i===7?'Износ на ветру +15 · ':'')+(near.length?'У '+near.join(', '):'Далеко от работ')+' · доставка +'+delivery(i)+' уст.'+(b.id==='fence'?(r===G.seed%2?' · поперёк ветра +6':' · вдоль ветра'):'')
}
function placement(){
 let x=temp,b=plans[x.id];hud.innerHTML='';
 let pins=plots().map(([px,py],i)=>{
 let used=occupied(i,x.id);
 return B(used?'×':i===x.slot?'✓':'+',()=>show('place',{...x,slot:i}),'pin lot '+(x.slot===i?'pick':''),used,'aria-label="'+lotNames[i]+'" style="left:'+(50+(px-G.cam.x)*zoom*100/W)+'%;top:'+(50+(py-G.cam.y)*zoom*100/H)+'%"')
 }).join('');
 overlay.innerHTML='<div class="placing"><div class="top">'+B(ic('close')+b.name,()=>{G.cam=x.back;show('project',{id:x.id})},'plate')+B('Повернуть ↻',()=>show('place',{...x,rot:1-x.rot}),'plate')+'</div>'+pins+'<div class="bottom">'+B(sub(lotNames[x.slot]+' · '+(desc(fees(b,x.action))||'Перенос'),placementBonus(b,x.slot,x.rot)),()=>show('builders',x),'plate flex')+B('Работники',()=>show('builders',x),'gold')+'</div></div>'
}
function crewList(job,min,limit){
 let x=temp;
 return grid(G.people.map((p,i)=>{
 let chosen=x.crew.includes(i);
 return personBtn(p,i,()=>{let crew=chosen?x.crew.filter(v=>v!==i):limit===1?[i]:[...x.crew,i];show(page,{...x,crew,scroll:true})},eligible(i,job)?'Навык '+(p.skills[min]||0)+' · сил '+(100-p.fatigue):'Нет смены',chosen?'selected':'',!eligible(i,job)||!chosen&&x.crew.length>=limit&&limit>1)
 }).join(''))
}
function limitsFor(job,cost,duration,crew){
 return can(job,{cost})||(!crew.length?'Выберите работника':crew.length+reserved()>budget()?'Не хватает времени на всю группу':duration===2&&G.phase&&[6,8,10].includes(day())?'До покоя, сборов или бури мало времени':'')
}
function buildView(){
 let x=temp,b=plans[x.id],cost=fees(b,x.action),talent=Math.max(0,...x.crew.map(i=>G.people[i].skills[b.skill]||0)),duration=x.action==='create'&&b.duration===2&&x.crew.length<2&&talent<3?2:1;
 let reason=limitsFor('build',cost,duration,x.crew)||x.action==='create'&&b.duration===2&&talent<1&&x.crew.length<2&&'Нужен помощник или навык 1';
 panel(b.name,muted('Работа • '+jobs[b.skill][0]+'. Мастер уровня 3 или двое взрослых завершают сложную работу за одну смену.')+line(lotNames[x.slot]+' · '+duration+' см. · '+(desc(cost)||'Без материалов')+'<small>'+placementBonus(b,x.slot,x.rot)+'</small>')+
 crewList('build',b.skill,2)+B(reason||'Начать стройку',()=>{if(order('build',x.crew[0],{id:x.id,action:x.action,slot:x.slot,rot:x.rot,helpers:x.crew.slice(1),cost,duration})){G.cam=x.back;show();toast('Материалы отложены. Запустите смену.')}},'gold',!!reason)+(['create','move'].includes(x.action)?B('Изменить место',()=>show('place',x)):'')+B('Отмена',()=>{G.cam=x.back;show('tree')}),projectVerbs[x.action],true,false)
}
function mentorView(){
 let lessons=['rope','weave','feed','fuel','water','wool','cook','med'],skill=temp.skill||'rope',t=temp.t??0,k=temp.k??2;
 let cost=skill==='rope'&&F().thread?{}:['rope','weave','wool'].includes(skill)?{wool:1}:['cook','fuel'].includes(skill)?{wood:1}:{water:1};
 let why=limitsFor('mentor',cost,1,[t,k])||(!eligible(t,'mentor')||!(G.people[t].skills[skill]>=2)?'Выберите свободного мастера уровня 2':k===t||!eligible(k,'feed')?'Выберите свободного ученика':G.people[k].skills[skill]>=2&&!(k===2&&skill==='rope'&&!F().taught)?'Уже освоено':'');
 let who=(key,code)=>row(G.people.map((p,i)=>B(p.name+' '+(p.skills[skill]||0),()=>show('mentor',{skill,t,k,[key]:i,scroll:true}),i===(key==='k'?k:t)?'selected':'',!eligible(i,code)||key==='t'&&!(p.skills[skill]>=2))).join(''),'wrap');
 panel('Ученичество',muted('Двое заняты одну смену. Ученик освоит дело до уровня 2. Свою первую верёвку дочь свяжет на уровне 3 и сможет брать вторую смену.')+grid(lessons.map(j=>B(jobs[j][0],()=>show('mentor',{skill:j,t,k}),j===skill?'selected':'')).join(''))+'Мастер · нужен навык 2'+who('t','mentor')+'Ученик'+who('k','feed')+B(why||'Запланировать урок',()=>{if(order('mentor',t,{skill,cost,helpers:[k]}))show()},'gold',!!why),desc(cost)||'Шерсть отложена',true)
}
function currentOrders(){
 return (G.building?line('Стройка • '+plans[G.building.id].name+' · '+crewNames(G.building.crew)+' · ещё '+G.building.remaining+' см.'):'')+(G.trip?line('На разведке • '+routes[G.trip.route].name+' · '+crewNames(G.trip.crew)+' · ещё '+G.trip.remaining+' см.'):'')
}
function scoutView(){
 let x={route:1,crew:[],food:1,water:2,tool:false,...temp};temp=x;
 let r=routes[x.route],cost={water:x.water,food:x.food,tools:Number(x.tool)},why=x.route===2&&G.rank<4?'Дальние шатры открывает совет':limitsFor('scout',cost,r.turns,x.crew)||G.chart[x.route]&&'Место исследовано'||(x.water<x.crew.length?'Каждому нужна вода':'');
 let mapArt='<div class="expedition"><svg viewBox="0 0 360 142" preserveAspectRatio="none"><path fill="#dba465" d="M0 78Q99 65 134 125T360 71V142H0Z"/><path d="M35 21L60 2L97 27L116 11L141 38H28Z M204 118L229 87L253 120L287 102L320 139Z" fill="#9d5a41"/><path fill="#f3cb89" d="M60 2L97 27L116 11L104 32Z M229 87L249 120L222 114Z"/><path d="M201 0Q121 69 192 93T123 142" fill="none" stroke="#ad744e" stroke-width="8"/><path d="M80 44L148 69L178 110 M148 69L287 47" fill="none" stroke="#68383b" stroke-width="3" stroke-dasharray="4 4"/><path fill="#743948" d="M129 72L147 51L169 72Z"/></svg>'+
 routes.map((a,i)=>B((G.chart[i]?'✓ ':'')+a.name,()=>show('scout',{...x,route:i}),'spot '+(x.route===i?'selected':''),false,'style="top:'+a.y+'%;left:'+a.x+'%"')).join('')+'</div>';
 let qty=(k,min,max)=>row('<span class="flex">'+labels[k]+' · '+x[k]+'</span>'+[-1,1].map(n=>B(n>0?'+':'−',()=>show('scout',{...x,[k]:x[k]+n,scroll:true}),'icon',x[k]+n<min||x[k]+n>max)).join(''));
 panel('За пределами стана',mapArt+currentOrders()+line(r.label+' · '+r.turns+' см.<small>'+r.risk+' · полезно умение «'+jobs[r.skill][0]+'». Второй участник или инструмент помогут в пути.</small>')+crewList('scout',r.skill,2)+grid(qty('water',1,5)+qty('food',0,3))+B('Взять инструмент · '+(x.tool?'да':'нет'),()=>show('scout',{...x,tool:!x.tool,scroll:true}),x.tool?'selected':'',!R().tools)+B(why||'Отправить группу',()=>{if(order('scout',x.crew[0],{...x,cost,helpers:x.crew.slice(1),duration:r.turns}))show()},'gold',!!why)+muted('Возьмите не меньше меры воды на человека. Каждый дополнительный хлеб сбережёт 3 силы, вода — 5. Инструмент вернётся с группой.'),'Тропы · '+Object.keys(G.chart).length+' / 3',true)
}
function findings(){
 let t=G.findings[0],r=routes[t.route],safe=t.tool||t.crew.length>1||t.crew.some(i=>G.people[i].skills[r.skill]>=2);
 let choose=(title,body,fn)=>tile(title,body,()=>{note(r.name+' • '+title+'.');fn();G.findings.shift();progress();show()});
 let rows=[
 ['Под осыпью лежат плоские камни. Рядом обломки сухой акации.','Отметить точки крепления','Защита дома +10',()=>F().anchor=true,'Принести древесину','Дрова +5',()=>add({wood:5})],
 ['На дне русла видно две тропы. На горячем камне едва заметны следы сандалий.','Проложить короткую тропу','Носильщики приносят ещё 2 меры',()=>F().shortcut=true,'Проводить пожилых к воде','Согласие +8 · помощь Ори',()=>{change(8,-5,'Тропа для стариков');help(2,'Провели стариков короткой дорогой.')}],
 ['Дальний обоз отстал. На перевале плачет мальчик, рядом сломанная стойка.','Помочь поставить полог','Общая защита +9 · дом Яира',()=>{G.social.defence+=9;help(0,'Подняли чужой полог.')} ,'Провести обоз за гряду','Место в Дофке у обоза · шатёр +9',()=>{F().savedPath=true;if(G.site)G.tent=clamp(G.tent+9);change(5,-4,'Указали путь обозу')}]
 ][t.route];
 panel(r.name,muted(crewNames(t.crew)+' • '+rows[0])+choose(rows[1],rows[2]+(safe?'':' · 14 усталости'),()=>{rows[3]();if(!safe)tired(t.crew[0],14)})+choose(rows[4],rows[5],rows[6]),'Вернулись с разведки',false,false)
}
Object.assign(views,{tree:mainTree,project:selectProject,place:placement,builders:buildView,mentor:mentorView,scout:scoutView,finding:findings});
function toolbox(){
 return G.rank<2?muted('Улучшения откроются после первой смены. '+gates[1]):grid(B('Улучшения',()=>show('tree'),'brand')+B('Ученичество',()=>show('mentor'))+B('Разведка',()=>show('scout'))+(G.rank>=3?B('Совет семей',()=>show('council')):''))
}
views.meet=()=>panel('У соседних шатров',muted('Обмен и общая работа откроются после первой постройки или четырёх разных дел. Соседи уже помнят ваши встречи.')+G.neighbors.map((n,i)=>line(n.name+' · '+n.bio+'<small>'+n.mem.slice(0,2).join(' ')+'</small>')).join('')+(F().promise?B('К Хагле',()=>show('neighbor',{i:1})):'')+B('Цели',()=>show('goals')),'Встречи');
function packPlans(p){
 p.drop=p.drop||[];
 let keep=G.sites.filter(v=>!p.drop.includes(v.id)),packs=keep.find(v=>v.id==='packs'),weight=sum(keep.map(v=>plans[v.id].weight)),more=packs?4*power('packs')+(closeTo('packs')?2:0):0,max=5+more+Number(!!F().strap)*2;
 return (G.sites.length?line('Разборные постройки · '+weight+' / '+max+'<small>Выберите, что взять. За разборку и сборку взрослые устанут на '+weight+'.</small>')+grid(G.sites.map(v=>B((p.drop.includes(v.id)?'Оставить · ':'✓ ')+plans[v.id].name+' · '+plans[v.id].weight,()=>{p.drop=p.drop.includes(v.id)?p.drop.filter(k=>k!==v.id):[...p.drop,v.id];show('pack',{scroll:true})},p.drop.includes(v.id)?'':'selected')).join('')):'')+
 B('Свернуть шатёр',()=>{for(let k of p.drop)note('Оставили в стане • '+plans[k].name);G.sites=keep;p.more=Math.max(0,more-Math.max(0,weight-5-(F().strap?2:0)));p.padded=!!packs;for(let v of keep)v.stowed=true;for(let i of [0,1])tired(i,weight);R().water=Math.min(R().water,cap());p.step=1;sfx('cloth');show()},'gold',weight>max)
}
