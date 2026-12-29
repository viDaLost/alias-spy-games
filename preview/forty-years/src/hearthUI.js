// The same projects drawn on the road become thumbnails in the settlement book.
const miniCache=new Map();
function cutout(key,paint,w=112,h=68){
 if(!miniCache.has(key)){
 let cv=document.createElement('canvas'),old=c;
 cv.width=w;cv.height=h;c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 try{paint();miniCache.set(key,cv.toDataURL())}finally{c=old}
 }
 return '<img alt="" src="'+miniCache.get(key)+'">'
}
const workIcon=k=>cutout(k,()=>drawWork(k,56,60,1,true));
const faceRoad=a=>cutout('npc'+a.i+residentInfo(a.i).name,()=>roadPerson({...a,x:24,dir:1,moving:false,act:'idle',pack:''},residentInfo(a.i),45,true),48,49);
const tabRoad=(text,k)=>B(text,()=>show('settle',{k}),'');
const territory=()=>hearthRank()<5&&unlockNext()[0]&&!hearth().plan&&!specialJob()&&day()!==7&&ridge().mode==='day';
function campDisplay(){
 let e=$('#hearth');if(!e)return;let r=ridge(),h=hearth(),available=territory(),rank=hearthRank(),find=h.discovered.length;
 let state=[rank,available,find,h.plan,day()].join(':');
 if(e.dataset.key!==state){e.dataset.key=state;e.hidden=!day();e.classList.toggle('beacon',available);
 e.innerHTML=svgRoad('camp')+'<span>Стан</span> '+rank+(available?'<i>+</i>':'')}
}
function campBook(){
 let h=hearth(),r=ridge(),k=temp.k||'rise',rank=hearthRank(),[ok,hint,have,needN]=unlockNext(),job=specialJob(),daylight=r.mode==='day'&&day()!==7;
 const nav='<div class="booknav">'+[['rise','Развитие'],['life','Люди'],['trail','Тропы']].map(([v,t])=>B(t,()=>show('settle',{k:v}),v===k?'active':'')).join('')+'</div>';
 let body='',head='Стан · '+hearthNames[rank-1];
 if(k==='rise'){
 body='<div class="rings">'+hearthNames.map((name,i)=>'<div class="'+(i<rank?'done':'')+'"><i>'+(i<rank-1?'✓':i+1)+'</i>'+name+'</div>').join('')+'</div>';
 let ordinary=r.jobs.filter(v=>!v.plan).map(v=>G.people[v.who].name+' · '+plotName(v.id)+' · '+(v.progress?Math.floor(v.progress*100)+'%':'несёт материалы'));
 let info=rank===5?'Стан готов. Решайте, как использовать силы людей.':job?'Строится · '+works[job.plan][2]:!ok&&have<needN&&ordinary.length?ordinary.join(' • ')+'<small>Откройте «Люди», чтобы проверить работу. Закройте книгу, чтобы время шло.</small>':!ok?hint+'<small>Обычные постройки '+have+' / '+needN+' · Находки '+h.discovered.length+' / 4</small>':!daylight?'Возвращайтесь к стройке после рассвета.':h.plan?'Внесено '+h.pick+' из '+works[h.plan][3].length+'. '+(r.ordersLeft?'Нажмите на проект, чтобы вернуться.':'Работу можно продолжить завтра.'):'Выберите один проект на этом этапе. Вложение первого материала закрепит выбор.';
 body+=line(info+'<small>Смены '+r.ordersLeft+' · Дрова '+R().wood+' · Верёвки '+R().rope+' · Доверяют '+friendly()+' из 3</small>');
 if(rank<5){
 let options=Object.keys(works).filter(id=>works[id][0]===rank);
 body+='<div class="pairWork">'+options.map(id=>{
 let [_,place,title,cost,desc]=works[id],own=h.plan===id,active=(ok||own&&h.locked)&&daylight&&(!h.locked||own)&&!job;
 let left=cost.slice(own?h.pick:0),price=['wood','rope'].map(u=>{let count=left.filter(v=>v===u).length;return count?svgRoad(u)+count:''}).join('');
 return B(workIcon(id)+'<strong>'+title+'</strong><span class="cost">'+price+' · 1 смена</span><small>'+desc+'</small><em>'+(job?.plan===id?'В работе':active?(own?'Продолжить':'Выбрать')+' · '+plotName(place):h.locked||job?'Другой путь':!daylight?'Доступно днём':'Выполните условие выше')+'</em>',()=>selectWork(id),'projectCard'+(own?' marked':''),!active)
 }).join('')+'</div>';
 if(h.plan&&!h.locked)body+=B('Отложить этот проект',()=>{h.plan='';r.aim=null;save();show('settle')});
 }
 if(h.done.length)body+='<div class="doneWorks">'+h.done.map(id=>'<div>'+workIcon(id)+'<span>'+works[id][2]+'<small>'+works[id][4]+'</small></span></div>').join('')+'</div>';
 body+=muted('Подъезжайте к месту стройки и держите кнопку действия. Дорога до площадки тоже занимает время. Обычные щиты, станок, огни и навес строятся прямо у флажков и шатров.')
 }else if(k==='life'){
 head='Люди стана';
 body+=line('Дежурство со следующего рабочего утра<small>Дополнительная работа задерживает доставку и утомляет родных. Заменить поручение можно в любой момент.</small>');
 body+='<div class="focusRows">'+[['balance','Свободны'],['water','Вода +3'],['fiber','Верёвка +1 за 1 шерсть'],['mend','Ремонт +9% за 1 ветку']].map(([v,t])=>B(t,()=>{changeFocus(v);show('settle',{k:'life'})},h.priority===v?'selected':'',rank<2&&v!=='balance')).join('')+'</div>';
 body+=rank<2?muted('Дежурства откроются на втором этапе.'):h.arrivals.length?muted(h.arrivals.join(' • ')):'';
 body+='<div class="folkList">'+h.folk.slice(1).map(a=>B(faceRoad(a)+'<span><b>'+residentInfo(a.i).name+'</b> · '+residentInfo(a.i).craft+'<small>'+a.goal+'</small></span>',()=>show('kin',{i:a.i}),'folkBtn')).join('')+'</div>';
 }else{
 head='Тропы · '+h.discovered.length+' из 4';
 let map=wildStops.slice().sort((a,b)=>a[1]-b[1]);
 body+='<div class="carto"><div></div>'+[map[0],map[1],['fire',0,'Стан'],map[2],map[3]].map(([id,x,title])=>'<span style="left:'+(50+x/39)+'%" class="'+(id==='fire'||h.discovered.includes(id)?'known':'')+'">'+svgRoad(id==='fire'?'camp':'pin')+'<small>'+(h.discovered.includes(id)||id==='fire'?title:'?')+'</small></span>').join('')+'<b style="left:'+(50+r.x/39)+'%">◆</b></div>';
 body+=line('До заката '+Math.max(0,Math.ceil(sunset()-r.sec))+' с · Силы ослика '+Math.round(r.stamina)+'%<small>Вне стана следите за временем. Остановитесь, чтобы ослик отдохнул.</small>');
 if(activityWeather())body+=muted(activityWeather());
 if(h.stray)body+=B('По следам козы · '+(h.stray.x<0?'запад':'восток'),()=>{h.track='stray';driveTo(h.stray.x);roadRefresh()},'gold');
 if(h.traveller)body+=B('Проводить путника к Яиру',leadTraveller,'gold');
 let tips={ford:h.stake?'Эли знает путь':'Вода или вешка для Эли',palm:'Финики или щит из листьев',gate:h.rescues?'Путник уже в стане':'За аркой слышен голос',ridge:h.visits.ridge?'Восточный огонь зажжён':'Место для сигнального огня'};
 for(let side of [-1,1]){
 let path=wildStops.filter(z=>Math.sign(z[1])===side),id=path[0][0];
 for(let [key,x,title] of path){
 if(key!==id&&!h.discovered.includes(id))continue;
 let known=h.discovered.includes(key);
 body+=tile((side<0?'← Запад':'Восток →')+' · '+(known?title:key==='ford'?'По следам воды':key==='palm'?'Пальмы за скалой':key==='gate'?'Голос за аркой':'Свет на гребне'),(known?tips[key]+' · ':'')+Math.ceil(Math.abs(x-r.x)/10)+' м'+(r.used[key]?' · уже посетили':''),()=>goOut(key),'',!daylight)
 }
 }
 if(!daylight)body+=muted('Вылазки доступны в рабочие дни до заката.');
 }
 panel(head,nav+body,'День '+day()+' · '+(G.site?'Дофка':'Пустыня Син'),true)
}
function kinPanel(){
 let a=peopleOfRoad()[temp.i],p=residentInfo(a.i),q=ridge().jobs.find(j=>j.who===a.i),h=hearth();
 let desc=q?'Строит · '+(q.plan?works[q.plan][2]:plotName(q.id)):a.goal;
 let ETA=q?Math.ceil(Math.abs(a.x-mile(q.id))/75+(1-q.progress)/.66):Math.ceil(Math.abs(a.x-a.to)/52);
 let bio=p.bio||G.neighbors[a.family]?.bio||'';
 let body='<div class="faceHero">'+faceRoad(a)+'<div>'+p.craft+' · '+p.age+' '+(p.age%10===1&&p.age!==11?'год':p.age%10>1&&p.age%10<5&&p.age!==14?'года':'лет')+'<h3>'+desc+'</h3><small>'+a.why+(ETA?' · около '+ETA+' с':'')+'</small></div></div>'+
 line('Усталость '+Math.round(a.fatigue)+'% · Настроение '+Math.round(a.mood)+'%<small>'+bio+'</small>')+line('Завершено дел · '+a.completed+'<small>'+(a.tales[0]||p.mem?.[0]||'Сегодня ещё не было встреч.')+'</small>');
 if(q&&ridge().mode==='day')body+=B(q.plan?'Вернуть материалы и смену · выбор проекта сохранится':'Отменить стройку и вернуть материалы',()=>{
 let r=ridge(),price=q.plan?works[q.plan][3]:roadBuild(q.id).price;
 if(q.plan)h.plan=q.plan;
 for(let k of price)add({[k]:1});r.ordersLeft++;r.jobs=r.jobs.filter(j=>j!==q);h.next=0;h.busy={};flagRoad('Вернули материалы и смену.');roadRefresh()
 });
 if(ridge().mode==='day')body+=B('Подъехать',()=>{driveTo(a.x);roadRefresh()},'gold');
 body+=B('Все жители',()=>show('settle',{k:'life'}));panel(p.name,body,a.family===-1?'Семья Надава':'Семья · '+G.neighbors[a.family].name)
}
views.kin=kinPanel;
views.settle=campBook;
