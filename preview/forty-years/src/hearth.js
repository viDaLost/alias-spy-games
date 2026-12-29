function setAim(a,x,act,goal,why,pack=''){
 a.to=x;a.act=act;a.goal=goal;a.why=why;a.pack=pack
}
function workFolk(r,dt){
 const h=hearth(),folk=h.folk,t=G.time,d=day();
 let rate=!h.next||t>=h.next;
 if(rate){
 let delta=Math.min(.25,Math.max(0,t-(h.tick||t)));h.tick=t;h.next=t+.12;
 let busy=h.busy={};
 for(let j of r.jobs){let a=folk[j.who];busy[j.who]=true;
 setAim(a,mile(j.id)+(j.id==='left'?-24:j.id==='right'?24:15),'hammer',j.plan?works[j.plan][2]:plotName(j.id),'Несёт материалы и собирает опоры','wood')}
 if(r.mode==='day'&&d!==7)for(let e of h.errands){
 let a=folk[e.i],b=e.peer<0?null:folk[e.peer];if(e.done||busy[e.i]||b&&busy[b.i])continue;
 busy[e.i]=true;if(b)busy[b.i]=true;
 let gathering=e.step===0,place=gathering?e.from:e.to,near=Math.abs(a.x-place)<3;
 let carry=e.k==='news'||e.k==='welcome'?'':e.k==='mend'||e.k==='repair'?'wood':e.k==='spin'?'rope':e.k;
 setAim(a,place,gathering?(e.k==='rope'?'weave':e.k==='water'?'pour':'bend'):e.k==='repair'||e.k==='mend'?'hammer':b?'pass':'bend',
 gathering?'Готовит припасы':b?'Встреча · '+residentInfo(b.i).name:'Доставка',e.why,gathering?'':carry);
 let ready=true;
 if(b){
 setAim(b,e.to+24,e.k==='rope'?'weave':'listen','Ждёт · '+residentInfo(a.i).name,e.why);
 ready=Math.abs(b.x-b.to)<3;if(ready)b.dir=-1
 }
 if(near&&(gathering||ready)){
 a.dir=1;e.time+=delta;
 if(e.time>=(gathering?1.45:1.15)){
 e.time=0;if(gathering)e.step=1;else{e.done=true;settleGoods(e,a,b);a.pack=''}
 }
 }
 }
 for(let a of folk.slice(1)){
 let i=a.i,p=residentInfo(i),age=p.age;
 if(busy[i]){a.think=0;continue}
 if(r.mode==='night'||d===7&&r.mode==='day'){
 let x=i<N()?[-10,-48,32,55,78][i]:a.home;
 setAim(a,x,'sit',i<N()?'У семейного очага':'У родных','Время для отдыха');a.dir=x>0?-1:1;
 if(i===2&&r.age>2&&r.age<2.2&&!a.moving)tell(a,d===7?'Дед, расскажи ещё!':'Посидим вместе?');
 continue
 }
 if(r.mode==='first'||r.mode==='welcome'){
 let home=a.home;
 if(i===N())setAim(a,-224,'hammer','Держит стойку','Ветер срывает крышу');
 else if(i===N()+1)setAim(a,-150,'bend','Спасает корзины','Под полог летит песок');
 else if(i===N()+2)setAim(a,-132,'listen','Ждёт родителей','Страшно одному');
 else setAim(a,home,'idle','Укрывается','Ночная буря');
 if(G.choice===1&&a.family===0)setAim(a,88+(i-N())*25,'sit','У нашей семьи','У Яира сорван полог');
 if(G.choice===2&&i===1)setAim(a,-204,'hammer','Помогает Яиру','Держат полог вдвоём');
 if(G.choice===3&&i===N()+3)setAim(a,-240,'pass','Несёт ткань','Яир позвал соседей','rope');
 continue
 }
 if(r.mode==='storm'){
 let side=a.x<0?-1:1,child=age<14,guard=!child&&age<60&&(i===1||i===N()||i===N()+6||erected('brigade'));
 setAim(a,guard?side*(468-(i%4)*19):child?a.home:Math.sign(a.x)*105,'brace',guard?'Держит щит':'Ищет укрытие','Буря у шатров',!guard&&!child?'food':'');
 continue
 }
 if(a.think>t)continue;
 let g=rng((G.seed+i*4433+d*1909+Math.floor(t)*787)>>>0),x=a.home,job='idle',goal='У шатра',why='Проверяет вещи';
 if(a.fatigue>64||d===4&&age>55){x=age>55?142:a.home;job='sit';goal='Отдых в тени';why=d===4?'Полуденная жара':'После дороги устали ноги';a.fatigue=Math.max(0,a.fatigue-20)}
 else if(age<14){x=(g()<.5?45:-77)+i*4;job='play';goal='Игра с камешками';why='Другие дети у костра'}
 else if(i===1||i===N()+1){x=g()>.35?273+i*3:106;job='weave';goal='Ткёт полотно';why='Проверяет нити после ветра'}
 else if(i===N()+6||i===N()+7||i===4&&N()===5){x=573+g()*85;job='bend';goal='Осматривает коз';why=F().lost?'Не все вернулись':'Проверяет ноги животных'}
 else if(age>=60){x=g()<.5?-18:85;job='sit';goal='Перебирает травы';why='Сушит на циновке'}
 else if(p.craft==='Гончар'||a.family===1){x=g()>.55?-359-i*2:-671+i*2;job='pour';goal='Проверяет сосуды';why='Ищет трещины под ободком'}
 else if(g()<.45){x=[-455,298,124][i%3];job='hammer';goal='Проверяет опоры';why='Готовится к ветру'}
 else {x=a.home+g()*48-24;job='listen';goal='Разговор с родными';why='Делится новостями'}
 setAim(a,x,job,goal,why);a.think=t+6+g()*7+Math.abs(x-a.x)/46
 }
 if(r.mode==='day'&&!h.meet&&d!==7&&t>(h.gather||0)){
 let free=folk.slice(1).filter(a=>!busy[a.i]&&!a.moving&&a.fatigue<60);
 let pair;
 for(let a of free){let b=free.find(v=>v.i!==a.i&&Math.abs(v.x-a.x)<84);if(b){pair=[a,b];break}}
 if(pair){let [a,b]=pair;h.meet={i:a.i,j:b.i,x:(a.x+b.x)/2,end:t+5.25,said:false};h.gather=t+11}
 }
 let m=h.meet;
 if(m){
 if(r.mode!=='day'||busy[m.i]||busy[m.j]||m.end<t){folk[m.i].think=0;folk[m.j].think=0;h.meet=null}
 else{
 let a=folk[m.i],b=folk[m.j],kids=residentInfo(a.i).age<14||residentInfo(b.i).age<14;
 setAim(a,m.x-13,kids?'play':'pass','Беседует · '+residentInfo(b.i).name,'Нашли время друг для друга');
 setAim(b,m.x+13,'listen','Беседует · '+residentInfo(a.i).name,'Встретились у дороги');a.dir=1;b.dir=-1;
 if(!m.said&&Math.abs(a.x-a.to)<3&&Math.abs(b.x-b.to)<3){
 let topics=kids?[['Ищи полосатый!','Нашёлся!'],['Смотри на узел','Теперь я!']]:[['Как твои руки?','Уже лучше.'],['Подсобишь?','Иду!'],['Где твой кувшин?','У Хаглы.'],['Песок в глазах?','Пройдёт.']];
 let [u,v]=topics[(h.contacts+d)%topics.length];tell(a,u,2.1);tell(b,v,3.8);b.after=t+1.85;m.said=true;
 h.contacts++;rememberRoad(a,residentInfo(b.i).name+' · «'+v+'»');rememberRoad(b,residentInfo(a.i).name+' · «'+u+'»');
 a.mood=clamp(a.mood+2);b.mood=clamp(b.mood+2)
 }
 }
 }
 }
 for(let i=1;i<folk.length;i++){
 let a=folk[i],p=residentInfo(i),job=r.jobs.find(j=>j.who===i);
 if(r.mode==='road')setAim(a,r.x-32-i*32,'haul','Идёт с караваном','Дорога к Дофке',p.age>14?'food':'');
 let dx=a.to-a.x,dist=Math.abs(dx),speed=r.mode==='road'?192:job?102:r.mode==='storm'||r.mode==='welcome'?96:a.pack?61:p.age<14?75:p.age>55?44:57;
 if(r.mode!=='road')speed*=Math.max(.63,1-a.fatigue*.0025);
 let wanted=dist<1?0:Math.sign(dx)*Math.min(speed,Math.sqrt(dist*470));
 a.v+=clamp(wanted-a.v,-dt*280,dt*280);
 if(a.v*dx>0&&Math.abs(a.v*dt)>dist)a.v=dx/dt;
 let step=Number.isFinite(a.v*dt)?a.v*dt:0;
 a.moving=Math.abs(step)>.02;if(a.moving)a.dir=Math.sign(step);
 a.x+=step;a.stride+=Math.abs(step);
 if(job&&dist<4)job.progress+=dt*(.66+Math.min(.18,(p.skills.build||0)*.05));
 }
}
function goOut(id){
 let r=ridge(),h=hearth();
 if(r.mode!=='day'||day()===7)return;
 h.track=id;driveTo(atSpot(id)[1]);roadRefresh()
}
function leadTraveller(){
 if(!hearth().traveller)return;
 let a=hearth().traveller,r=ridge();
 hearth().track='';
 driveTo(Math.abs(r.x-a.x)>=160?a.x+Math.sign(r.x-a.x)*63:-185);roadRefresh()
}
function farActions(id){
 let r=ridge(),h=hearth(),x=atSpot(id)?.[1],a=[];
 let make=(label,fn,hint='')=>a.push(roadTask(id,label,fn,'pin',hint));
 if(id==='east'||id==='west'){
 let next=id==='east'?'palm':'ford';
 make(id==='east'?'К финиковым пальмам':'К сухому руслу',()=>goOut(next),'За пределами стана · следите за солнцем')
 }
 if(!wildStops.some(v=>v[0]===id))return a;
 if(h.traveller){make('Вести к Яиру',leadTraveller,'Держитесь рядом с путником');return a}
 if(!r.used[id]){
 let act={
 ford:['Разгрести гальку',h.stake?'Вода +4 · Эли знает путь':'Вода +4 · или отметьте русло через «···»'],
 palm:['Собрать финики','Хлеб +2 и отдых · или срежьте листья через «···»'],
 gate:['Позвать путника','Доведите его до шатра Яира'],
 ridge:['Разжечь сигнальный огонь','Дрова −1 · восток +1 до конца главы']
 }[id];
 if(id!=='gate'&&!(id==='ridge'&&h.visits[id])){
 make(act[0],()=>{
 if(id==='ridge'&&!R().wood)return flagRoad('Потребуется охапка дров.');
 if(id==='ford'&&R().water>=cap())return flagRoad('Кувшины полны.');
 if(id==='ford')roadGain('water',4);
 if(id==='palm'){roadGain('food',2);r.stamina=100}
 if(id==='ridge'){add({wood:-1});hearthNote('Огонь на гребне виден с восточного щита.');sfx('crackle')}
 r.used[id]=true;h.visits[id]=(h.visits[id]||0)+1;h.track='';flagRoad(act[1]);save()
 },act[1])
 }
 if(id==='ford'&&!h.stake)make('Отметить русло',()=>{
 if(!R().rope)return flagRoad('Указатель нужно обвязать верёвкой.');
 add({rope:-1});h.stake=true;r.used.ford=true;h.track='';
 flagRoad('Теперь Эли принесёт по две меры воды в рабочие дни.',4,true);sfx('cloth')
 },'Вместо воды сейчас · верёвка −1, Эли принесёт воду завтра');
 if(id==='palm')make('Срезать листья',()=>{
 r.used.palm=true;h.track='';let i=warningWind()[0]-defenseSide(0)>warningWind()[1]-defenseSide(1)?0:1;
 r.guard[i]+=2;flagRoad('Сплели лёгкий щит. '+(i?'Восток':'Запад')+' +2 до ночи.',4,true);sfx('cloth')
 },'Вместо еды · слабый край +2 до конца дня');
 if(id==='gate'&&!h.visits.gate)make(act[0],()=>{
 h.traveller={x:x+23,dir:1,stride:0,moving:false};h.track='';r.used.gate=true;
 flagRoad('Езжайте вправо. Если оторвётесь, подождите у дороги.',4)
 },act[1])
 }
 if(id==='ford'&&R().water>=cap()&&!r.used.ford){let full=a.shift();if(full&&a.length&&R().rope)a.push(full)}
 if(id==='ford'||id==='palm')make(id==='ford'?'За арку':'На гребень',()=>goOut(id==='ford'?'gate':'ridge'),'Ещё 43 м от стана');
 make('Вернуться к огню',()=>{h.track='';driveTo(0)},'Обратный путь');
 return a
}
function farStep(r,dt){
 let h=hearth();
 if(r.mode!=='day'||day()===7)return;
 for(let [id,x,title] of wildStops)if(Math.abs(r.x-x)<82&&!h.discovered.includes(id)){
 h.discovered.push(id);hearthNote('Впервые нашли · '+title);flagRoad('Открыто · '+title,2.3);sfx('cloth')
 }
 if(h.track==='stray'&&!h.stray)h.track='';
 if(h.track==='stray'&&r.aim!=null)r.aim=h.stray.x+h.stray.side*40;
 if(h.track&&h.track!=='stray'&&nearRoad(atSpot(h.track)[1],22))h.track='';
 if(h.stray){
 let a=h.stray;a.x+=dt*14*a.side;if(Math.abs(a.x)>=1460)a.side*=-1;
 if(Math.abs(r.x-a.x)<25&&Math.abs(r.v)>10){h.stray=null;if(h.track==='stray'){h.track='';r.aim=null}G.herd=clamp(G.herd+9);roadGain('wool',1);flagRoad('Коза вернулась. Шерсть +1',3,true);sfx('goat')}
 }
 let a=h.traveller;
 if(a){
 let dx=r.x-a.x;
 if(Math.abs(dx)<180){
 let speed=Math.min(78,Math.max(0,Math.abs(dx)-35)*3.1)*Math.sign(dx);
 a.moving=Math.abs(speed)>1;if(a.moving)a.dir=Math.sign(speed);a.x+=speed*dt;a.stride+=Math.abs(speed*dt)
 }else a.moving=false;
 if(a.x>=-246){
 h.traveller=null;h.visits.gate=1;h.rescues++;help(0,'Семья привела отставшего в стан.');remember(2,'Дождались отставшего под каменной аркой.');flagRoad('Яир раздвинул полог. Мы успели!',4,true)
 }
 }
}
function farTarget(){
 let r=ridge(),h=hearth(),a=h.traveller;
 if(a){
 if(Math.abs(r.x-a.x)>=160)return boundedGoal(a.x+Math.sign(r.x-a.x)*63,'Путник отстал · вернитесь к нему','friend');
 return boundedGoal(-185,'Проводите путника к Яиру','escort')
 }
 if(h.track==='stray'&&h.stray)return boundedGoal(h.stray.x,'Догоните козу на ходу','stray');
 if(h.track){let [id,x,t]=atSpot(h.track);return boundedGoal(x,t,id)}
 if(Math.abs(r.x)>1000){
 let q=wildStops.filter(z=>Math.sign(z[1])===Math.sign(r.x)&&!r.used[z[0]]&&!(['gate','ridge'].includes(z[0])&&h.visits[z[0]])).sort((a,b)=>Math.abs(a[1]-r.x)-Math.abs(b[1]-r.x))[0];
 if(q)return boundedGoal(q[1],q[2],q[0])
 }
 return null
}
function changeFocus(k){
 let h=hearth();h.priority=k;
 hearthNote('Завтра на дежурстве · '+({balance:'свободная помощь',water:'водоносы',fiber:'пряхи',mend:'плотники'})[k]);
 roadRefresh()
}
