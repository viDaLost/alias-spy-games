// Fingertip-sized targets; each drag has an equivalent single-tap or keyboard operation.
const fieldPosition=(x,y)=>'style="left:'+x+'%;top:'+y+'%"';
const strandNames=['Красная','Синяя','Золотая'];
const braidPattern=()=>G.seed%2?[2,0,1,0,2]:[0,2,1,2,0];
let playBoard=null,trailDrag=null;
function storyField(a){
 let s=S(),d=day(),title='',hint='',body='',footer='',count='',cls='workbench';
 let dot=(x,y,label,text,fn,style='')=>B(text,fn,'spotTap '+style,false,'aria-label="'+label+'" '+fieldPosition(x,y));
 if(a==='rope'){
  cls='overcamp';title='Ветер срывает шатёр Яира';hint='Удержите полог. Потяните петлю к колышку или нажмите на него.';
  let x=map.n0[0]-G.cam.x,y=map.n0[1]-G.cam.y,xx=(x+42)*100/W+50,yy=50+(y-22)*100/H;
  let endX=xx+clamp(100-xx-13,1,16),endY=yy+18;
  if(innerWidth<innerHeight){xx=clamp(xx,61,83);yy=45;endX=55;endY=57}
  else if(xx>82){xx=79;endX=88}
  body='<svg class="tether" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="ropeLine" d="M'+xx+' '+yy+' Q'+(xx-5)+' '+(yy+18)+' '+endX+' '+endY+'" fill="none" stroke="#ffe096" stroke-width="4" vector-effect="non-scaling-stroke" stroke-dasharray="7 7"/></svg>'+
  dot(xx,yy,'Золотая петля','<i></i>',()=>{s.hold=true;show()},'ropeStart '+(s.hold?'held':''))+
  dot(endX,endY,'Закрепить верёвку','<svg viewBox="0 0 32 32"><path d="M13 8h7l-2 20-3 2z" fill="#844126"/><path d="M9 5h16v6H9z" fill="#52283b"/><path d="M12 5h10v2H12z" fill="#e39951"/><path d="M11 14h10v4H11z" fill="#fee184"/></svg><span>Закрепить</span>',fasten,'peg');
  footer='В соседнем шатре остался маленький Нир.';
 }else if(a==='grain'){
  let unit=d===6?2:1,full=s.grabbed.length===N(),positions=N()===5?[[15,44],[31,65],[49,40],[67,61],[84,36]]:[[16,56],[39,34],[61,64],[83,44]];
  title=full?'Корзина полна':d===6?'Соберите на два дня':'Соберите манну для семьи';
  hint=full?'Каждому достанется '+(d===6?'две меры.':'по одной мере.'):'Проведите пальцем по белым россыпям или коснитесь каждой.';
  count=s.grabbed.length*unit+' / '+target();
  body=positions.map(([x,y],i)=>s.grabbed.includes(i)?'<span class="harvested" '+fieldPosition(x,y)+'>+'+unit+'</span>':dot(x,y,'Собрать россыпь '+(i+1),'<i>+'+unit+'</i>',()=>harvest(i),'sheaf sheaf'+i)).join('');
  footer=full?storyMain('Отнести корзину',()=>storyGo('picker')):d===6?'Завтра суббота. Сегодня берём по две меры.':(N()===4?'Вас четверо. ':'Вас пятеро. ')+'По одной мере на каждого.';
 }else if(a==='pour'||a==='divide'){
  let f=forecast(),b=need(),missing=f.animals+f.thirst,ready=!missing||!R().water;
  title=ready?(missing?'Кувшин опустел':'Всем хватило воды'):'Напоите семью и коз';
  hint=ready?(missing?'До ужина надо принести ещё '+measures(missing)+'.':'В кувшинах осталось '+measures(R().water)+'.'):'Перетащите кувшин к тем, кто хочет пить, или нажмите на них.';
  count=R().water+' в запасе';
  let names=['Семья','Козы'];
  body=names.map((n,i)=>dot(i?81:19,54,n+' · напоить','<span>'+n+' · '+G.water[i]+'/'+b[i]+'</span>',()=>serve(i),'drinkTarget '+(G.water[i]===b[i]?'poured':''))).join('')+dot(50,45,'Кувшин',ic('water'),()=>{toast('Теперь коснитесь семьи или коз')},'jugTarget');
  footer=ready?storyMain(a==='pour'?'Выбрать первую постройку':'Решить, что делать до вечера',()=>storyGo(a==='pour'?'workshop':'hotPlan')):'Семья сама отмерит нужное количество.';
 }else if(a==='sew'){
  title='Бурдюк протекает';hint='Поймайте каплю. Коснитесь шва, из которого сочится вода.';
  body=[23,50,77].map((x,i)=>dot(x,59,'Проверить шов '+(i+1),'',()=>{if(i===G.seed%3){sfx('water');storyGo('sewn')}else{S().missteps++;show();toast('Здесь сухо. Посмотрите, где падают капли.');save()}},'seam '+(s.missteps>=2&&i===G.seed%3?'tiploop':''))).join('');
  footer='Пока течь не зашьём, за ночь теряем две меры.';
 }else if(a==='tracks'){
  title='Куда убежал козлёнок?';hint='От ворот идите по парным следам копыт. Тройные оставляют птицы.';
  let path=trackPoints();count=s.path.length+' / 5';
  body=path.map(([x,y],i)=>dot(x,y,'След '+(i+1),i<s.path.length?'✓':'',()=>{if(i===s.path.length){s.path.push(i);sfx('sand');if(s.path.length===5){sfx('goat');return storyGo('kidFound')}show()}else{s.missteps++;show();toast(s.path.length?'Найдите следующую пару отпечатков справа.':'Начните со следа у ворот слева.');save()}},'paw '+(i<s.path.length?'stepped':i===s.path.length&&(!i||s.missteps>1)?'tiploop':''))).join('');
  footer='До ветра нужно успеть за ограду.';
 }else if(a==='braid'){
  title='Научите дочь плести';hint='Повторите узор слева направо. Трогайте цветные концы внизу.';
  let path=braidPattern();count=s.path.length+' / 5';
  body='<div class="pattern">'+path.map((k,h)=>'<span class="tone'+k+(h<s.path.length?' marked':h===s.path.length?' now':'')+'">'+(h<s.path.length?'✓':k+1)+'</span>').join('')+'</div>'+
  [0,1,2].map((k)=>dot(23+27*k,76,strandNames[k]+' нить',k+1,()=>{if(path[s.path.length]===k){s.path.push(k);sfx('cloth');if(s.path.length===path.length)return storyGo('braided');show()}else{toast('Нужна '+strandNames[path[s.path.length]].toLowerCase()+' нить. Уже сплетённое сохраним.')}},'strand tone'+k)).join('');
  footer='Пояс пригодится, когда стан снимется с места.';
 }else if(a==='sitePlan'){
  cls='overcamp';let yoke=s.piece==='yoke',ids=yoke?[3,5]:[G.site?1:0,7];title=yoke?'Где оставить коромысло?':'Где поставить щит?';hint=yoke?'Ближе к воде принесём больше за ходку. У сундука сэкономим верёвку.':'У дома щит крепче. На краю он даст ещё 4 защиты соседям.';
  let options=ids.map((slot,i)=>({slot,i})).filter(o=>!occupied(o.slot,s.piece));
  if(!options.length)options=[{slot:plots().findIndex((a,k)=>!occupied(k,s.piece)),i:1}];
  body=options.map(({slot,i})=>{let [x,y]=plots()[slot],tx=clamp(50+x*100/W,16,84),ty=clamp(50+y*100/H,36,68),near=distance([x,y],landmarks()[plans[s.piece].where])<79,label=(yoke?(near?'У воды · +3':'У сундука · +2'):(near?'У дома · +24':'У края · +18'));
  return dot(tx,ty,label,drawing(s.piece)+'<span>'+label+'</span>',()=>makeProject(s.piece,slot),'planSpot')
  }).join('');footer=desc(plans[s.piece].price)+' · выберите место на песке.';
 }
 return '<div class="mission"><div><h2>'+title+'</h2><p>'+hint+'</p></div>'+(count?'<b>'+count+'</b>':'')+'</div><div class="arena '+cls+' '+a+'">'+(cls==='workbench'?'<canvas id="board" aria-hidden="true"></canvas>':'')+body+'</div><div class="fieldfoot">'+footer+'</div>'
}
function fasten(){grant('look');sfx('cloth');storyGo('dilemma')}
function harvest(i){
 if(S().grabbed.includes(i))return;
 S().grabbed.push(i);sfx('sand');show();save()
}
function serve(i){
 let q=Math.min(R().water,need()[i]-G.water[i]);if(q>0){G.water[i]+=q;add({water:-q});sfx('water')}
 let f=forecast();if(!f.thirst&&!f.animals){F().poured=true;recordWin('У семьи и стада есть вода')}
 show();save()
}
function trackPoints(){return [[15,62],[32,41],[50,60],[67,40],[85,54]].map(([x,y])=>[x,G.seed%2?100-y:y])}
function mountField(a){
 let board=$('#board');playBoard=null;
 if(board){
 board.width=380;board.height=144;
 let layer=document.createElement('canvas');layer.width=380;layer.height=144;
 let old=c;c=layer.getContext('2d');c.imageSmoothingEnabled=false;
 try{paintStage(a)}finally{c=old}
 playBoard={board,layer,a};paintStory()
 }
}
function storyPointer(e){
 let box=$('.arena');if(!box)return;
 let b=box.getBoundingClientRect();return [100*(e.clientX-b.left)/b.width,100*(e.clientY-b.top)/b.height,b]
}
document.addEventListener('pointerdown',e=>{
 if(!playing||!inTale()||page||!e.target.closest('.arena'))return;
 let p=storyPointer(e);trailDrag={id:e.pointerId,x:e.clientX,y:e.clientY,a:S().step,onTarget:!!e.target.closest('.peg,.drinkTarget')};
 if(S().step==='grain'&&e.isTrusted)hud.setPointerCapture?.(e.pointerId);
 if(p&&S().step==='grain'){let el=e.target.closest('.sheaf');if(el){initSound();el.click()}}
});
document.addEventListener('pointermove',e=>{
 if(!trailDrag||e.pointerId!==trailDrag.id||page||trailDrag.a!==S()?.step)return;
 let p=storyPointer(e);if(!p)return;
 let [x,y]=p;
 if(trailDrag.a==='grain'){
 let lastX=trailDrag.x,lastY=trailDrag.y,n=Math.min(32,1+Math.ceil(Math.hypot(lastX-e.clientX,lastY-e.clientY)/10));
 for(let j=1;j<=n;j++){
 let el=document.elementFromPoint(lastX+(e.clientX-lastX)*j/n,lastY+(e.clientY-lastY)*j/n)?.closest('.sheaf');
 if(el)el.click()
 }
 }
 if(trailDrag.a==='rope'){
 let k=$('#ropeLine');if(k)k.setAttribute('d',k.getAttribute('d').split(' Q')[0]+' Q'+x+' '+(y+5)+' '+x+' '+y)
 }
 if(['pour','divide'].includes(trailDrag.a)){let jug=$('.jugTarget');if(jug){jug.style.left=x+'%';jug.style.top=y+'%'}}
 trailDrag.x=e.clientX;trailDrag.y=e.clientY
});
document.addEventListener('pointerup',e=>{
 if(!trailDrag||e.pointerId!==trailDrag.id)return;
 let {a,onTarget}=trailDrag;trailDrag=null;
 if(!playing||!inTale()||page||a!==S().step)return;
 let p=storyPointer(e);if(!p)return;let [x,y]=p;
 if(a==='rope'){
 let peg=$('.peg').getBoundingClientRect();
 if(Math.hypot(e.clientX-peg.left-peg.width/2,e.clientY-peg.top-peg.height/2)<55&&(!onTarget||!e.target.closest('.peg'))){fasten();return}
 if(!e.target.closest('.peg,.ropeStart')){show();toast('Потяните к золотому колышку или нажмите на него.')}
 }
 if(['pour','divide'].includes(a)){
 let jug=$('.jugTarget');if(jug){jug.style.left='50%';jug.style.top='45%'}
 if(onTarget&&e.target.closest('.drinkTarget'))return;
 if(x<33||x>67)serve(x<33?0:1)
 }
});
document.addEventListener('pointercancel',()=>{if(trailDrag&&playing&&inTale()&&!page){trailDrag=null;show()}});
function paintStage(a){
 let r=rng(G.seed+day()*37),warm=a==='braid'||a==='sew';
 let g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,warm?'#70433a':'#dda064');g.addColorStop(1,warm?'#3e2b37':'#f6c680');rect(0,0,380,145,g);
 for(let i=0;i<1200;i++){let x=r()*380,y=r()*144;rect(x,y,r()*3,1,i%3?'#713a361f':'#ffe19f55')}
 if(!warm){
 for(let i=0;i<25;i++){let x=r()*380,y=r()*144;if(y>15&&y<130&&x>17&&x<363)continue;rock(x,y,3+r()*8,r)}
 for(let [x,y] of [[5,35],[356,140],[316,8],[110,142],[42,8],[378,82],[196,12]])bush(x,y,9,r)
 }
 if(a==='grain'){
 let ps=N()===5?[[15,44],[31,65],[49,40],[67,61],[84,36]]:[[16,56],[39,34],[61,64],[83,44]];
 ps.forEach(([px,py],i)=>{
 let x=px*3.8,y=py*1.44;
 if(S().grabbed.includes(i)){el(x,y+3,18,6,'#a55b3726');for(let k=0;k<8;k++)rect(x+r()*26-13,y+r()*7-3,3,1,'#97503644');return}
 glow(x,y,35,'#fff2a7f0');el(x+2,y+7,22,6,'#96443666');
 for(let n=0;n<61;n++){let px=x+(r()-.5)*43,py=y+(r()-.5)*18-(20-Math.abs(x-px))*.18;rect(px-1,py,4,3,'#c5925d');rect(px,py-1,3,2,n%2?'#fffbd9':'#ffffff')}
 });
 }else if(a==='tracks'){
 let coords=trackPoints();
 for(let i=0;i<4;i++){let y=coords[0][1]*1.44-28+i*16;rect(9,y,24,3,'#954536');rect(12,y,24,1,'#fed182');rect(11,y-4,5,14,'#5d3130')}
 for(let [i,[x,y]] of coords.entries()){
 x*=3.8;y*=1.44;let up=i%2?1:-1;
 for(let j=0;j<2;j++){c.save();c.translate(x+j*12-6,y+j*6*up-2);c.rotate(.92+up*.48);for(let z of [-3,3]){el(z,0,2.4,6,'#ffecb3');el(z,-1,2.4,6,'#84472e')}c.restore()}
 let u=x+15,v=y>72?y-49:y+53;for(let k=-1;k<=1;k++)seg(u,v,u+k*6,v-7,'#97543a',2)
 }
 }else if(a==='sew'){
 for(let i=0;i<3;i++){let x=[87,190,293][i];shadow(x+3,109,40,8);poly('#331f29',x-11,19,x+12,19,x+15,39,x+33,58,x+30,104,x+8,112,x-24,106,x-36,71,x-16,40);
 poly('#b96337',x-8,20,x+9,20,x+13,42,x+30,60,x+27,101,x+6,108,x-21,102,x-32,72,x-13,40);
 poly('#e8a255',x-9,24,x+6,24,x+2,37,x-11,55,x-14,84,x-28,77,x-23,65,x-10,40);
 rect(x-12,16,24,8,'#612f2a');rect(x-12,17,24,3,'#eca85c');
 for(let j=0;j<13;j++){let y=43+j*5;rect(x+5,y,2,6,'#683324');seg(x+1,y,x+10,y-2,'#ffd688')}
 if(i===G.seed%3){rect(x+3,80,6,6,'#51282b');el(x+6,122,16,3,'#54a9ca');el(x+4,121,9,1,'#b1ebdf')}
 }
 }else if(a==='braid'){
 rug(190,72,296,105,'#673041');
 for(let j=0;j<3;j++){
 let x=87+103*j;
 for(let i=0;i<54;i++){let k=i/53;rect(186*(1-k)+x*k+sin(i*.28+j)*3,53+i,8,2,['#ed684a','#71c3ec','#f5bd4b'][j]);if(i%4===0)rect(185*(1-k)+x*k+sin(i*.28+j)*3,53+i,8,1,'#472d34')}
 }
 }else{
 let b=need();rug(73,88,103,30,'#a44935');G.people.forEach((p,i)=>person(30+21*i,88,p,false,i%2?1:-1,'',p.age<14?1:1.33));
 for(let i=0;i<R().goats;i++)goat(277+i*27,82,i);
 for(let i=0;i<2;i++){let x=i?308:72;rect(x-38,96,76,10,'#7b4032');rect(x-37,95,74,3,'#da8850');rect(x-33,96,66*G.water[i]/b[i],2,'#84def1')}
 c.save();c.translate(190,86);c.scale(4,4);jar(0,0,1,R().water>0);c.restore();
 }
}
function paintStory(){
 let q=playBoard;if(!q||!q.board.isConnected||q.a!==S()?.step)return;
 let saveCtx=c;c=q.board.getContext('2d');c.drawImage(q.layer,0,0);
 if(q.a==='sew'){let x=93+G.seed%3*103,p=(T*1.48)%1;el(x,86+p*34,2,3,'#91e5ff');el(x-1,86+p*34,1,1,'#fff')}
 if(q.a==='grain')for(let j=0;j<10;j++){let x=12+j*39,y=61+20*sin(j*4+T);if(sin(T*2+j)>.6){rect(x,y,7,1,'#fffed9');rect(x+3,y-3,1,7,'#fffed9')}}
 c=saveCtx
}
