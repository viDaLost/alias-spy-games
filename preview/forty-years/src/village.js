// Coordinates use the compressed north/south axis of the painted camp.
const villagers=[
 ['Яир',41,'Плотник','Отец',0,'#a6442e'],['Махла',36,'Пряха','Мать',0,'#466ca0'],['Нир',7,'Младший','Сын',0,'#b36240'],
 ['Хагла',47,'Гончар','Мать',1,'#67408a'],['Эли',17,'Подмастерье','Сын',1,'#49807c'],['Дан',12,'Ученик','Сын',1,'#6f799b'],
 ['Ори',58,'Пастух','Отец',2,'#587446'],['Дина',14,'Пастушка','Дочь',2,'#ae475e']
].map(([name,age,craft,role,family,color],i)=>({name,age,craft,role,family,color,trait:i%3}));
const targets={home:'семейный шатёр',water:'сосуды',goat:'загон',fire:'очаг',work:'мастерская',manna:'поле',chest:'сундук',n0:'Яир',n1:'Хагла',n2:'Ори',east:'тропа',yard:'игры у ограды'};
const intents={...Object.fromEntries(Object.entries(jobs).map(([k,j])=>[k,j[0]])),play:'Игра с камешками',chat:'Обмен новостями',sleep:'Сон',haul:'Переноска материалов',taste:'Проверка уровня воды',swap:'Передача припасов',listen:'Смотрит, как работают старшие',story:'Разговор в кругу семьи',shade:'Отдых в тени',count:'Считает коз',tie:'Проверяет растяжки'};
const activeJob=i=>G.queue.find(j=>j.i===i||j.data.helpers?.includes(i));
function motive(p,i,x){
 let local=i<N(),personState=G.locals[i-N()],house=local?'home':'n'+p.family,q=local&&activeJob(i),s=G.neighbors[p.family],n=G.units[x],step=G.stage==='work',b=G.building,rand=Math.floor(G.time/(8.2+i*.36)+i*1.35)%6;
 if(G.stage==='gale')return p.age<15||p.age>60?[house,'shade','Песок бьёт в лицо']:i%3===0?['goat','feed','Нужно укрыть стадо']:[house,'fix','Ветер срывает верёвки'];
 if(G.phase===3)return (p.age<15||rand===3)?[house,'sleep','Долгий день позади']:['fire','story','Вечерние вопросы детей'];
 if(G.phase===2||isRest())return rand===0||p.age>60?[house,'rest','Сегодня нужно отдохнуть']:['fire','story','Семьи собрались у огня'];
 if(b?.crew.includes(i)||q?.job==='build'&&step){let w=b||q.data;return !b&&G.animation<.22?['chest','haul','Собирает материалы для стройки']:['plot'+w.slot,'build',plans[w.id].name]}
 if(q&&step)return [q.job==='visit'?'n'+q.data.n:q.job==='scout'?'east':jobs[q.job][1],q.job==='mentor'?(q.data.skill==='rope'?'rope':'weave'):q.job,'Поручение семьи'];
 if(personState?.notice&&rand===2)return ['n'+((p.family+1)%3),'chat','Хочет передать новости соседям'];
 if(!local&&G.plan.duty===p.family&&p.age>=16)return ['n'+(rand%3),'tie','Дежурство по решению семей'];
 if(personState?.fatigue>70||p.fatigue>74||p.health<50||s?.strain>=74)return [house,'rest','Не хватает сил'];
 if(isHeat()&&(p.age>55||rand===1))return [house,'shade','Ищет тень от полога'];
 if(p.age<14)return rand%3===2&&G.rank>1?['work','listen','Хочет научиться у мастера']:['yard','play','Встретились у ограды'];
 if(i===1&&F().leak&&rand%2)return ['water','taste','Под бурдюком тёмное пятно'];
 if((i===0||p.name==='Яир')&&G.tent<64&&rand%3)return ['home','tie','Проверяет разрыв на шве'];
 if(!local&&s.stock.water<3&&rand!==1||G.plan.water===1&&rand===4)return ['water','water','Нужна вода к ужину'];
 if(p.craft.includes('Паст')&&rand%3!==0||i===4&&rand===1)return ['goat','count','Проверяет, все ли козы здесь'];
 if(!local&&rand===2&&s.trust>=1)return ['chest','swap','Проверяет, чем помочь друзьям'];
 let pref=['fuel','weave','feed','med','water','tools','rope','feed','pot','fuel','feed','feed','wool'][i]||'rope';
 return [['fire','chat','Хочет услышать последние новости'],[house,'rest','Передышка перед работой'],['water','taste','Проверяет запас на завтра'],[jobs[pref][1],pref,p.craft+' · привычная работа'],['n'+((i+1)%3),'chat','У соседей есть новости'],['goat','count','Сверяет следы у ограды']][rand]
}
let meshKey='',mesh,freeTargets;
const cols=52,rows=30;
const point=k=>[(k%cols)*10-250,Math.floor(k/cols)*8-80];
function makeMesh(){
 let key=G.seed+'-'+G.site+'-'+G.sites.map(s=>s.id+s.slot).join(',')+'-'+G.building?.slot;
 if(meshKey===key)return;meshKey=key;
 let blocks=Object.entries(map).filter(([id])=>id!=='manna').map(([id,[x,y]])=>{
 if(id==='home'||id[0]==='n')return [x,y-9,id==='home'?64:45,id==='home'?26:19];
 return [x,y-3,id==='goat'?49:id==='fire'?15:22,id==='goat'?17:9]
 });
 for(let b of [...G.sites,G.building].filter(Boolean)){let [x,y]=plots()[b.slot];blocks.push([x,y-3,21,10])}
 mesh=Array.from({length:cols*rows},(_,j)=>{let [x,y]=point(j);return !blocks.some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(y-b)<h)});
 freeTargets={...map,yard:[-110,68],east:[245,-60]};plots().forEach((a,i)=>freeTargets['plot'+i]=a)
}
function findPath(u,goal,avoid){
 let [tx,ty]=freeTargets[goal]||map.home,start=clamp(round((u.x+250)/10),0,cols-1)+cols*clamp(round((u.y+80)/8),0,rows-1),q=[start],came=new Int16Array(mesh.length).fill(-1),best=start,score=1e7;came[start]=start;
 for(let h=0;h<q.length;h++){
 let k=q[h],[x,y]=point(k),v=(x-tx)**2+(y-ty-10)**2*1.4;
 if(v<score&&!avoid.has(k)&&mesh[k]){score=v;best=k;if(score<18)break}
 for(let z of [k+1,k-1,k+cols,k-cols,k+cols+1,k-cols-1,k+cols-1,k-cols+1]){
 if(!mesh[z]||came[z]!==-1||Math.abs(k%cols-z%cols)>1||avoid.has(z))continue;
 if(Math.abs(k-z)>cols-2&&Math.abs(k-z)!==cols&&(!mesh[Math.floor(k/cols)*cols+z%cols]||!mesh[Math.floor(z/cols)*cols+k%cols]))continue;
 came[z]=k;q.push(z)
 }}
 let way=[];while(best!==start){way.unshift(point(best));best=came[best]}return way
}
const atCell=u=>round((u.x+250)/10)+cols*round((u.y+80)/8);
function simulate(dt){
 makeMesh();
 let list=G.people.concat(villagers),live=[];
 list.forEach((p,i)=>{
 let id=i<N()?'p'+i:'v'+(i-N()),a=i<N()?[[-28,40],[-80,40],[-110,64],[-16,88],[34,80]][i]:[map['n'+p.family][0]-25+((i-N())%3)*20,map['n'+p.family][1]+24];
 let u=G.units[id]??={x:a[0],y:a[1],speed:0,walk:0,dir:1,way:[],prints:[],id,phase:i*3.71};
 u.away=!!G.trip?.crew.includes(i);if(!u.away)live.push([i,u,p])
 });
 let occupiedSet=new Set(live.map(([,u])=>atCell(u)));
 for(let [i,u,p] of live){
 let [to,job,why]=motive(p,i,u.id),force=G.stage==='work'&&(activeJob(i)||G.building?.crew.includes(i)),stress=G.stage==='gale';
 if(to!==u.to||u.grid!==meshKey||u.wait>.75){
 let avoid=new Set(occupiedSet);avoid.delete(atCell(u));for(let [,a] of live)if(a!==u&&a.way.length){let [x,y]=a.way.at(-1);avoid.add(atCell({x,y}))}
 u.way=findPath(u,to,avoid);u.grid=meshKey;u.to=to;u.wait=0
 }
 u.job=job;u.why=why;
 let speed=(stress?68:force?60:21+(i%5)*2.5)*(p.age>60?.73:1)*(1-(p.fatigue||0)*.002)*(job==='haul'?.75:1);
 u.speed+=clamp((u.way.length?(u.way.length===1?.7:1)*speed:0)-u.speed,-dt*180,dt*128);
 let remain=u.speed*dt;u.moving=false;
 while(u.way.length&&remain>.01){
 let [tx,ty]=u.way[0],dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy),amount=Math.min(remain,d),x=u.x+dx*amount/(d||1),y=u.y+dy*amount/(d||1);
 if(live.some(([,v])=>u!==v&&Math.abs(v.x-x)<9.2&&Math.abs(v.y-y)<7.4)){u.wait=(u.wait||0)+dt;break}
 if(Math.abs(dx)>1)u.dir=Math.sign(dx);
 occupiedSet.delete(atCell(u));u.x=x;u.y=y;occupiedSet.add(atCell(u));u.wait=0;u.moving=true;u.walk+=amount;
 if(!u.prev||u.walk-u.prev>7){u.prints.push([round(x),round(y),G.time]);u.prev=u.walk}
 if(amount>=d)u.way.shift();remain-=amount
 }
 u.prints=u.prints.filter(a=>G.time-a[2]<3.2);
 if(!u.moving&&G.stage==='camp'&&u.way.length===0&&u.last!==G.clock+'-'+job){
 u.last=G.clock+'-'+job;
 if(job==='swap'&&i>=N()&&!isRest()&&F().exchange!==day()){
 let s=G.neighbors[p.family];if(s.trust>=2&&s.stock[s.gives]>2&&R()[s.gives]===0){
 F().exchange=day();s.stock[s.gives]--;add({[s.gives]:1});s.mem.unshift('Передали семье запас у сундука.');note(p.name+' оставляет у сундука • '+labels[s.gives]);toast(G.log[0].t);save()
 }}
 if(job==='chat'){let peer=live.find(([,v])=>v!==u&&v.to===to&&!v.moving&&Math.hypot(v.x-u.x,v.y-u.y)<34);if(peer){u.talk=G.time;peer[1].talk=G.time;u.dir=Math.sign(peer[1].x-u.x)||1;peer[1].dir=-u.dir}}
 }
 }
}
function intentCard(id){
 let u=G.units[id],i=id[0]==='p'?+id[1]:-1,p=i<0?villagers[+id[1]]:G.people[i],q=activeJob(i),a=G.building?.crew.includes(i);
 let state=G.trip?.crew.includes(i)?'На разведке · ещё '+G.trip.remaining+' см.':a?'Строительство · ещё '+G.building.remaining+' см.':q?'В плане • '+jobs[q.job][0]+' до '+(G.phase?'ужина':'полудня'):i<0?'Помогает своим близким':eligible(i,'water')?'Свободная смена':'Пора отдохнуть';
 return line('<b>'+p.craft+' · '+state+'</b><small>'+(u&&!u.away?intents[u.job]+' → '+(targets[u.to]||'стройка')+'. '+u.why+'. ':'')+(p.health<60?'Нужна забота.':p.fatigue>65?'Нужен отдых.':forecast().thirst?'Не хватает воды.':'Есть время для беседы.')+'</small>')
}
views.resident=()=>{let p=villagers[+temp.id[1]],n=G.neighbors[p.family],state=G.locals[+temp.id[1]];panel(p.name+' · '+p.age,intentCard(temp.id)+(state?line('Усталость '+state.fatigue+' · настроение '+state.mood+'<small>Навык • '+state.skill+' · '+state.level+'</small>')+state.mem.slice(0,2).map(line).join(''):'')+muted(n.bio)+line('Усталость дома '+n.strain+' · здоровье '+n.health+' · вода '+n.stock.water)+n.mem.slice(0,3).map(line).join('')+B('К семье',()=>show('neighbor',{i:p.family})),p.role+' · '+traits[p.trait])};
function structure(id,x,y,rot,quality){
 c.save();c.translate(round(x),round(y));if(rot)c.scale(-1,1);
 let ink='#422637',pole='#663634',oak='#ae6138',sand='#ebac5c',linen='#ffe0a2',blue='#39727f',red='#aa4135';
 shadow(3,0,20,5);const timber=(a,b,d,f)=>{seg(a,b,d,f,ink,3);seg(a,b-1,d,f-1,oak,2);seg(a,b-1,d,f-1,sand)};
 if(['yoke','loom','fence','awning','poles','watch','cool'].includes(id)){
 let h=id==='poles'?28:id==='fence'?14:22;timber(-15,-h,-15,-1);timber(13,-h-3,13,-4);timber(-17,-h,17,-h-3);
 if(id==='yoke')for(let dx of [-11,8]){seg(dx,-23,dx,-12,ink);jar(dx,-3,.9);rect(dx-3,-10,7,2,linen)}
 if(id==='loom'){for(let i=-11;i<13;i+=2){seg(i,-22,i,-6,linen);rect(i,-13,2,9,i%4===1?blue:red);rect(i,-8,2,1,linen)}timber(-16,-5,15,-8);seg(-6,-9,10,-16,sand,2)}
 if(id==='fence'){for(let j=0;j<4;j++)timber(-16,-14+j*4,15,-17+j*4);for(let dx of [-10,9])seg(dx,-17,dx,0,linen);timber(12,-16,21,0)}
 if(id==='poles'){timber(-17,-30,16,-4);timber(-14,-1,15,-31);rect(-3,-17,7,3,linen);seg(-13,-28,-23,0,linen)}
 if(id==='watch'){seg(-3,-31,-3,-2,pole,2);poly(red,-1,-30,14,-28,7,-24,0,-23);for(let dx of [-9,4]){seg(dx,-23,dx,-14,ink);rect(dx-3,-14,6,6,red);rect(dx-2,-13,4,4,linen);glow(dx,-12,9,'#ffb028a0')}rug(1,0,23,6,blue)}
 if(id==='cool'||id==='awning'){
 for(let i=0;i<5;i++){let a=-19+i*8;poly(i%2?linen:id==='cool'?blue:red,a,-24,a+8,-25,a+13,-17,a+5,-16);rect(a+5,-16,8,2,i%2?sand:pole)}
 if(id==='cool')for(let i=0;i<3;i++){jar(-7+i*9,-1,.88);rect(-10+i*9,-12,7,2,sand)}
 else {rug(1,-2,25,7,'#42657b');rect(-10,-6,10,3,linen)}
 }
 }else if(id==='bed'){rug(1,-2,32,12,'#38666f');packRoll(0,-6,linen);for(let i=0;i<6;i++)seg(-13,-5,-19+i*2,-11-i%3,'#6d8e4a',2)}
 else if(id==='packs'){packRoll(-4,-5,red);packRoll(4,0,blue);seg(-12,-16,10,-2,linen,2);seg(8,-16,12,-2,sand,2)}
 else{
 for(let a of [-12,11])timber(a,-10,a,0);
 timber(-16,-8,15,-11);timber(-16,-11,15,-14);
 if(id==='rack'){for(let i=0;i<14;i++){seg(i*2-12,-12,i*2-16,-14-3*(i%3),i%2?linen:sand,2)}timber(-16,-10,16,-13)}
 if(id==='bench'){seg(-5,-11,3,-23,ink,3);rect(0,-24,9,4,pole);rect(1,-24,8,1,linen);el(-10,-14,5,3,sand);el(-10,-14,3,1,pole);jar(11,-12,.6)}
 if(id==='kitchen'){for(let a of [-10,8]){el(a,-16,6,5,ink);rect(a-6,-21,12,2,red);rect(a-3,-21,5,1,sand)}jar(15,1,.65)}
 }
 if(quality===2){rect(12,-20,2,20,ink);rect(13,-19,8,5,'#358e96');rect(14,-18,4,1,linen)}
 c.restore()
}
function inhabitant(u,p,i){
 let t=T+u.phase,moving=u.moving,child=p.age<14,old=p.age>55,act=u.job,walk=sin(u.walk*.44),step=moving?round(walk*3):0;
 let relax=['rest','shade','story','sleep'].includes(act)&&!moving,load=moving&&['haul','water','scout','swap'].includes(act),swing=round(sin(t*(old?3.5:5.7))*3),bend=!moving&&['manna','feed','play','cook','taste','med','wool'].includes(act);
 if(moving&&act!=='haul'&&!load)act='';
 let low=relax?5:bend?3+round(swing*.6):0,x=round(u.x),y=round(u.y),sz=child?.82:1.04;
 let key=['fig',i,u.dir,act,step,low,act?swing:0,load,relax,child].join(',');
 let cloth=p.color,hair=old?'#e7d0ac':i%3?'#462337':'#602f33',skin=['#de8656','#e7a26a','#b76846'][i%3],ink='#331e32',trim=['#ffca75','#ffd590','#f6b989','#fedec5'][i%4];
 shadow(x+1,y+1,8,2);poly(night?'#0c0f3355':'#692d3b38',x-4,y,x+5,y,x+(G.phase?9:18),y+5,x+(G.phase?3:12),y+7);
 if(poses.size>1150)poses.clear();
 let frame=makeSprite(poses,key,54,49,()=>{
 c.save();c.translate(26,41);c.scale(u.dir*sz,sz);if(act==='sleep'&&!moving){c.translate(-13,-3);c.rotate(1.47)}
 let v=low-(moving?Math.abs(step)>.8?1:0:0),lean=load?2:bend?2:0;
 for(let a of [-1,1]){let dx=2*a+step*a;seg(a,-6+low,dx,-2,ink,2);rect(dx-1,-2,4,2,ink);rect(dx,-2,2,1,'#b66b3e')}
 c.translate(0,v);
 poly(ink,-4,-17,5,-17,6,-3-low,-6,-3-low);poly(cloth,-3,-16,4,-16,5,-4-low,-5,-4-low);rect(-3,-15,2,11-low,'#350e294f');rect(1,-15,2,10-low,'#ffdf922e');
 rect(-5,-6-low,10,1,trim);rect(-4,-11,9,2,'#633039');rect(2,-11,2,2,'#edb75c');seg(-2,-16,3,-11,trim);
 let reach=act==='chat'||act==='story'?swing-4:['build','fix','tie','tools','fuel','pot'].includes(act)?swing*2:bend?5:['weave','mentor','rope','swap'].includes(act)?round(swing*.5):0;
 let handY=-12+reach,handX=act==='weave'||act==='rope'?7+swing:6+(moving?step:0);
 seg(-3,-16,-6,-11,cloth,3);seg(-5,-10,load?4:act?2:-4-step,load?-11:act?-10+round(reach*.4):-8,skin,2);
 seg(3,-16,handX-1,handY,cloth,3);rect(handX,handY,3,3,skin);
 c.translate(lean,0);
 rect(-4,-25,10,9,hair);rect(-2,-24,8,7,skin);rect(2,-22,4,5,'#efa867');rect(4,-21,1,2,ink);rect(3,-22,3,1,hair);rect(6,-19,1,1,skin);rect(-1,-18,2,2,'#ffd174');
 let scarf=p.role==='Мать'||p.role==='Дочь';
 if(!scarf&&!child){rect(0,-17,6,3,hair);rect(2,-14,3,old?3:2,hair);rect(4,-17,2,1,'#723a32')}
 else{rect(4,-17,2,1,'#984637');for(let j=0;j<4;j++)rect(-5+j%2,-20+j*2,3,3,hair);rect(-4,-13,2,1,trim)}
 let wrap=child?hair:scarf?i%2?'#eeac63':'#74aaa8':old?'#e4d7b6':'#f3d09a';
 rect(-5,-26,11,3,wrap);rect(-3,-27,7,1,trim);rect(-5,-24,3,9,wrap);rect(-6,-17,3,5,wrap);rect(-5,-23,12,1,cloth);rect(-4,-25,7,1,'#fff0c869');rect(-5,-21,3,1,cloth);rect(-6,-15,1,4,trim);
 c.translate(-lean,0);
 if(['water','taste','duty'].includes(act)){jar(8,-6,.76);if(!moving)for(let k=0;k<4;k++)rect(11+k,-11+k*2+swing*.4,1,2,'#a8e8ed')}
 else if(['build','fix','tools','tie','fuel','pot'].includes(act)){let hx=handX+3;seg(handX+1,handY,hx,handY-7,trim,2);rect(hx-3,handY-9,7,4,ink);rect(hx-2,handY-9,5,1,'#c7abaa')}
 else if(load||['haul','swap'].includes(act)){rect(1,-16,12,9,'#a95d39');rect(2,-15,10,2,trim);rect(8,-16,2,10,ink)}
 else if(['manna','wool','feed','med','play'].includes(act)){rect(4,-10,8,6,'#ac5934');rect(3,-11,10,2,trim);rect(6,-12,5,2,'#fff2cb');for(let k=0;k<3;k++)rect(5+3*k,-9,1,4,'#e19752')}
 else if(['rope','mentor','weave'].includes(act)){seg(1,-9,handX+2,-12,trim);seg(handX+2,-12,6,-3,trim);rect(6,-5,4,2,'#90432e')}
 else if(act==='cook'||act==='count'||old){seg(7,-14,8+swing,-2,ink,2);seg(7,-14,8+swing,-2,'#ae6a38')}
 c.restore()
 });
 c.drawImage(frame,x-26,y-41);if(!prefs.reduce&&u.moving)for(let j=0;j<3;j++)rect(x-u.dir*(4+j*2),y-j*2+sin(t*12+j),2,1,'#fff0bb88');
 if(G.time-u.talk<2||!moving&&act==='chat'&&sin(t*2)>.4){rect(x-6,y-36,15,7,'#fff0cd');rect(x,y-30,3,3,'#fff0cd');for(let j=0;j<3;j++)rect(x-3+j*4,y-33,2,1,'#492f4b')}
}
function village(put){
 let x=temp,b=G.building,q=G.queue.find(a=>a.job==='build'),work=G.stage==='work',proto=page==='place'||page==='builders'?x:b||q?.data;
 let items=[...G.sites.filter(a=>!a.stowed)];
 if(proto&&proto.action!=='remove'&&!items.some(a=>a.id===proto.id&&a.slot===proto.slot))items.push({...proto,preview:true});
 for(let a of items){
 let [x,y]=plots()[a.slot];
 put(y,()=>{c.save();if(a.preview){
 let z=page==='place'||page==='builders'?.72:work?(b?.6:.15)+G.animation*.4:.32;c.globalAlpha=z;
 poly('#fff4ab',x-24,y,x,y-9,x+24,y,x,y+9);poly('#7e5833',x-21,y,x,y-7,x+21,y,x,y+7);
 }
 c.drawImage(makeSprite(poses,'build'+a.id+a.rot+a.quality,60,44,()=>structure(a.id,30,36,a.rot,a.quality)),x-30,y-36);c.restore();
 if(a.preview&&work){rect(x-15,y+4,30,3,'#302238');rect(x-15,y+4,30*((b?.5:0)+G.animation/(a.duration||1)),2,'#ffe887')}
 if(a.hp<46){seg(x-4,y-13,x+4,y-6,'#402334',2);rect(x,y-18,2,4,'#ffd15e')}
 });if(!a.preview)active.push(['@'+a.id,x,y-10,20,14])
 }
 if(!Object.keys(G.units).length)simulate(0);
 let list=G.people.concat(villagers);
 list.forEach((p,i)=>{
 let id=i<N()?'p'+i:'v'+(i-N()),u=G.units[id];if(!u||u.away)return;
 if(!night)for(let [x,y,t] of u.prints)rect(x,y,2,1,'#74413655');
 put(u.y,()=>inhabitant(u,p,i));active.push([id,u.x,u.y-13,9,15]);drawn[id]=[u.x,u.y]
 })
}
function air(){
 if(prefs.reduce)return;
 for(let i=0;i<9;i++){let u=(T*.37+i/9)%1;el(13+u*10+sin(T+i)*3,44-u*37,2+u*4,1+u*2,'#e6c19a32')}
 for(let a of [-210,59,160,197,-114])for(let i=0;i<6;i++){let y=116+sin(a)*21;seg(a,y,a-5+i*2+sin(T*1.7+a+i)*1.5,y-7+i%3,'#896832');rect(a-6+i*2+sin(T*1.7+a+i)*1.5,y-8+i%3,3,2,night?'#554771':'#bf9742')}
 if(G.stage==='gale'||day()===10&&G.phase===1){
 rect(-550,-280,1100,600,G.stage==='gale'?'#99472463':'#a4491621');
 for(let i=0;i<40;i++){let u=(T*.48+i*.137)%1;el(-530+u*1060,-49+i%14*14+sin(i+T)*5,50+i%5*12,6+i%4,'#ffe6af22')}
 }
 if(isHeat()&&!G.phase||day()===4&&G.phase===1)for(let i=0;i<42;i++)rect(-245+(i*137)%480,-77+i%13*12+sin(i+T*3),16,1,'#fff59b73')
}
function neighboursAtWork(dawn){
 villagers.forEach((v,i)=>{
 let n=G.neighbors[v.family],a=G.locals[i]??={skill:['Плотницкое дело','Прядение','Следопыт','Обжиг','Глина','Лепка','Выпас','Уход за козами'][i],level:v.age<16?1:3,mood:66,fatigue:8+i,mem:[]};
 let watch=G.plan.duty===v.family&&v.age>=16;
 if(dawn){a.fatigue=clamp(a.fatigue-(isRest()?60:29));a.notice=n.mem[0]!==a.mem[0]&&!!n.mem.length;if(a.notice)a.mem.unshift(n.mem[0]);return}
 let breaks=a.fatigue>70;
 a.fatigue=clamp(a.fatigue+(breaks?-22:6+i%4+(watch?8:0)+(isHeat()?5:0)+(G.plan.hours===1?6:0)));
 a.mood=clamp(a.mood+(n.trust>1?2:0)-(a.fatigue>62?6:0)-(n.stock.water<2?5:0)+(n.stock.water>4?1:0));
 if(watch&&!breaks&&G.phase===0)a.mem.unshift('Наш дом принял дозор у шатров.');
 if(!breaks&&v.age<18&&[4,10,16].includes(G.clock)){a.level++;a.mem.unshift('Старшие доверили мне дело • '+a.skill.toLowerCase()+'.');if(a.level===3)n.stock[n.gives]++}
 if(a.mood<28&&G.phase===1){n.strain=clamp(n.strain+3);a.mem.unshift('Слишком много работы. Попросили передышку.')}
 a.mem.length=Math.min(6,a.mem.length)
 })
}
