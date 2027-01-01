
// Body cell = trade. Head cell = resident. Exchanging a tool never changes the face.
// All sockets are relative to the soles on a 24 x 46 pixel figure.
const uniform={farm:0,vine:1,bake:2,mill:3,build:4,cut:5,saw:6,kiln:7,carry:8,cart:9,guard:10,chief:11};
const fabrics=[
 ['#dda344','#814331'],['#98496e','#462747'],['#c56441','#742c31'],['#f1dab0','#83604c'],
 ['#cb5434','#712230'],['#ffe1b3','#9a6548'],['#edd197','#734738'],['#55769c','#2b2949'],
 ['#de7545','#6a3029'],['#9b9fb0','#4f4660'],['#c69551','#583538'],['#a44759','#57293c']
];
const bodyHems=[10,4,4,7,9,9,9,4,11,8,7,4];
const maleLooks=[4,5,0,9,8,3,6,0,4,6,9,5,3],femaleLooks=[7,1,2,7,2,1,7,2,1,2,7,1,2];
function citizenLook(a){
 if(a.age>59)return 11;
 if(a.face!=null)return a.face;
 let n=names.indexOf(a.name);
 if(n<0)return a.i%12;
 return (n%2?femaleLooks:maleLooks)[Math.floor(n/2)]
}
function linenCell(id){
 return smallPlate('dye'+id,'hands',[id%4*80,Math.floor(id/4)*156,80,156],24,46)
}
// Retain the fabric under the moving forearm. The elbow, cuff and hand are
// painted separately below, so that a body can carry objects or reach overhead.
function foldedCloth(id){
 return makeSprite(art,'cloak@'+id,24,46,()=>{
  const base=linenCell(id);draw(base,0,0);
  let img=c.getImageData(0,0,24,46),a=img.data,area=new Uint8ClampedArray(a);
  for(let y=16;y<31;y++){
   let edge=[6,8,6,7,6,6,6,8,5,7,7,9][id]+(y>24?1:0);
   let hem=y>19&&y<23,until=id===10?13:id===11?14:12;
   for(let x=edge;x<=until;x++){
    let p=4*(y*24+x);if(area[p+3]<32)continue;
    let px=13+(x-edge)%3;if(id===11)px=10;
    let src=4*(y*24+px);
    if(area[src+3]<60)src=4*(y*24+12);
    if(hem){
     a[p]=y===20?246:117;a[p+1]=y===20?178:54;a[p+2]=y===20?91:44
    }else{
     let z=.47+.48*(x-edge)/(until-edge||1)+(x%3===0?.06:0);
     for(let q=0;q<3;q++)a[p+q]=Math.min(255,area[src+q]*z+(q===2?18:0))
    }
   }
  }
  c.putImageData(img,0,0)
 })
}
function drawHead(face,lean,bob,blink=false){
 let height=face===3||face===10||face===11?12:11;
 let x=round(lean)-12,y=-46+round(bob);
 c.drawImage(linenCell(face),0,0,24,height,x,y,24,height);
 if(blink)rect(x+([15,15,16,16,15,16,15,15,15,15,16,16][face]),y+(face===10?7:5),2,1,'#c48550')
}
function joint(x,y,u,v,r,k){
 let d=(r-1)>>1;seg(x-d,y-d,u-d,v-d,k,r)
}
function tradeParcel(a){
 if(a.relay&&(a.relay.phase||a.relay.p>0))return a.relay.kind;
 let kind=a.hand?.kind||a.pack;
 if(!kind)return '';
 let t=a.task,product=t?.phase===2||a.hand?.pickup&&t?.phase===1;
 return kind==='food'?Object.keys((product?t?.out:t?.input)||{})[0]||'food':kind
}
function loadedTray(k,x,y){
 if(['flour','grain','straw'].includes(k)){
  local(x,y,()=>{
   cutout(ink,-7,0,-8,-7,-4,-12,-5,-16,3,-16,2,-12,7,-7,7,0);
   cutout('#b57b45',-6,-1,-7,-6,-3,-12,-4,-15,2,-15,1,-11,6,-6,6,-1);
   cutout('#f5ca7a',-3,-2,-4,-7,0,-12,4,-7,5,-2);
   rect(-4,-13,7,2,oak);rect(-1,-9,3,7,k==='flour'?linen:'#bb5236');rect(-3,-8,2,3,honey)
  })
 }else{
  wares(x,y,k);
  if(['grape','raisin','oil'].includes(k))for(let j=0;j<12;j++){
   let xx=x-5+(j%4)*3-(j%2),yy=y-8-2*Math.floor(j/4);
   disk(xx,yy,2,2,k==='oil'?'#415030':'#50243f');
   rect(xx,yy-1,2,1,k==='oil'?'#aeac4b':'#c56e97')
  }
 }
}
function sandal(toe,rise,knee,ky,copper,far,sit){
 let x=round(toe),up=round(rise),b=far?'#613645':copper;
 for(let ext=1;ext>=0;ext--){
  let k=ext?ink:b;
  joint(far?-2:1,-15+round(sit*7),knee,ky,4+ext*2,k);
  joint(knee,ky,x,-3-up,3+ext*2,k)
 }
 rect(x-2,-3-up,5,2,oak);rect(x-2,-2-up,8,2,ink);rect(x+2,-3-up,3,1,b);
 if(!far){rect(x,-5-up,2,1,honey);rect(x,-2-up,4,1,'#c1864d');rect(x+3,-2-up,1,1,linen)}
}
function arm(sx,sy,hx,hy,id,face,back=false){
 let [fabric,low]=fabrics[id],skin=face===8?'#984431':'#bc643d',lit=face===8?'#da8650':'#f7b478';
 let ex=round((sx+hx)/2-Math.max(0,4-Math.abs(hx-sx)*.23)),ey=round((sy+hy)/2+clamp(4-(hy-sy)*.21,1,6));
 if(hy<sy-2){ex=sx-2;ey=sy+4}
 const sleeveless=id===8;
 if(back){skin='#79363b';lit='#a96042';fabric=low}
 for(let z=1;z>=0;z--){
  joint(ex,ey,hx,hy,3+2*z,z?ink:skin);
  joint(sx,sy,ex,ey,(sleeveless?3:5)+2*z,z?ink:sleeveless?skin:fabric)
 }
 if(!back){
  joint(sx,sy-1,ex-1,ey-1,2,sleeveless?lit:low);
  joint(sx+1,sy-1,ex+1,ey-1,1,sleeveless?lit:linen);
  seg(ex,ey,hx,hy,lit);
  if(!sleeveless){rect(ex-2,ey,5,2,low);rect(ex-2,ey,5,1,honey)}
 }
 rect(hx-1,hy-1,4,3,skin);rect(hx,hy-1,2,2,lit)
}
function workingTool(kind,hx,hy,n,pose){
 if(kind==='hammer'){
  let tx=hx+pose[2],ty=hy+pose[3]-3;
  joint(hx,hy,tx+1,ty+1,4,ink);joint(hx,hy,tx+1,ty+1,2,amber);
  rect(tx-3,ty-2,10,6,ink);rect(tx-2,ty-1,8,4,'#70758b');rect(tx-2,ty-1,8,1,linen);
  rect(tx+4,ty,2,3,'#b1b5b0')
 }else if(kind==='saw'){
  joint(hx,hy,hx+12,hy+4,4,ink);joint(hx,hy,hx+12,hy+4,3,'#bdc1c6');
  for(let i=0;i<6;i++)rect(hx+2*i+1,hy+round(i*.62)+2,1,2,'#483844')
 }else if(kind==='field'){
  seg(hx,hy,hx+6,hy-4,oak,2);thread(hx+5,hy-3,hx+11,hy-12,hx+1,hy-9,ink,3);thread(hx+5,hy-3,hx+11,hy-12,hx+1,hy-9,linen)
 }else if(kind==='vine'){
  if(n>4&&n<11)for(let y=0;y<3;y++)for(let j=0;j<3-y;j++){
   let x=hx+j*2+y;disk(x,hy+2*y,2,2,'#642144');rect(x,hy+2*y-1,1,1,'#df9fbe')
  }
 }else if(kind==='pour'){
  wares(hx+2,hy,'water');
  if(n>=5&&n<10)for(let j=0;j<8;j++)rect(hx+5+j*.65,hy-7+j*3+n%2,1,3,'#a5e8e2')
 }else if(kind==='mill'){
  // Two millstones on a low stand. The grip orbits a stationary spindle.
  for(let px of [8,21]){rect(px,-7,4,7,ink);rect(px+1,-6,2,5,oak)}
  rect(4,-9,24,4,ink);rect(5,-9,21,2,'#ac6541');
  for(let j=0;j<2;j++){
   let yy=-10-j*5;
   disk(15,yy,11,4,ink);disk(15,yy-1,10,3,j?'#a16d52':'#73505a');
   rect(8,yy+1,4,1,j?'#deac78':'#c48f6c')
  }
  disk(15,-17,10,3,'#e0b07e');disk(15,-17,3,2,'#57405a');rect(14,-20,2,3,'#73504a');
  rect(hx-1,hy-1,3,8,ink);rect(hx,hy-1,1,7,honey);
  for(let j=0;j<4;j++)rect(22+j,round(-11+((j+n)%5)*1.3),1,1,linen)
 }else if(kind==='bread'){
  joint(hx-4,hy,hx+11,hy,2,oak);disk(hx+11,hy,6,2,'#60352c');
  disk(hx+11,hy-2,5,2,amber);rect(hx+9,hy-4,2,1,linen);rect(hx+12,hy-4,2,1,linen)
 }else if(kind==='kiln')wares(hx+4,hy,'brick')
}
function guildKey(a,act){
 const task=a.task,k=task?.hewing?'cut':task?.type||a.workType||a.role;
 if(a.hand||a.pack||a.relay||a.moving||a.arriving||act==='sit'||act==='brace')return '';
 if(act==='hammer'||task?.build&&task?.phase===2)return k==='saw'&&!task?.build?'saw':'hammer';
 if(act==='listen'||act==='play'||act==='idle')return '';
 if(!task&&!a.workType&&!a.tutor&&!a.student)return '';
 if(['spring','well'].includes(k))return 'pour';
 if(['field','farm'].includes(k))return 'field';
 if(['olive','vine','dry'].includes(k))return 'vine';
 if(['forest','saw'].includes(k))return 'saw';
 if(['quarry','rubble','clay','build','cut'].includes(k))return 'hammer';
 return k==='mill'?'mill':k==='bake'?'bread':k==='kiln'?'kiln':''
}
function guildPerson(a,x,y,act){
 if(!valleySheets.hands||!a.role||a.role==='child'||a.role==='elder')return false;
 let face=citizenLook(a),id=uniform[a.role]??face;
 const load=tradeParcel(a),job=guildKey(a,act);
 const span=sandalCycle(a),r=a.pace??((a.stride||0)/span);
 let travelN=round((a.posture?.travel??+!!a.moving)*6);
 let workN=job?round((a.posture?.work??1)*6):0;
 let f=travelN?Math.floor((((r%1)+1)%1)*24):0;
 let n=job?Math.floor(blowCycle(T,a.i)*12)%12:0;
 let sit=round((a.posture?.sit??+(act==='sit'&&!a.moving))*4);
 let weight=round((a.posture?.carry??+!!load)*4);
 let pass=a.relay,extend=pass?.phase===2?round(pass.p*6):0;
 let reach=a.hand?(a.hand.pickup?1-a.hand.p:a.hand.p):pass?.phase===0&&pass.p?1-pass.p:0;
 let gift=round(8*(reach*reach*(3-2*reach)));
 let flutter=round(1.45*sin(T*3.3+a.i*4.4)+.48*sin(T*7+a.i));
 let speech=a.until>T&&!(a.after>T)||a.act==='listen'&&!a.task;
 let gesture=!a.moving&&!job&&!load&&!sit&&speech?round(2*sin(T*6+a.i)):0;
 let run=Math.abs(a.v)>81,dir=a.dir||1;
 let bundle=!!a.arriving&&!job&&!load;
 let bite=act==='dine'&&!a.moving?round(6*(1+sin(T*2.7+a.i*2.83))):-1;
 let pull=!a.hand&&(a.role==='cart'||a.towing);
 let breath=round(.67*sin(T*2.35+a.i*2.13)),blink=sin(T*1.98+a.i*21.6)>.992;
 let dark=light<.54,fire=dark?poolOfLight(x):0;
 let sprite=actorCell(['crew',face,id,f,+a.moving,+run,act,job,n,sit,load,weight,gift,gesture,+blink,breath,+dark,fire,span,+bundle,+pull,bite,travelN,workN,extend,flutter].join(':'),()=>{
  c.translate(30,48);c.imageSmoothingEnabled=false;
  let v=f/24,k=sin(v*PI*2),travel=travelN/6;
  let intensity=workN/6;
  let pose=craftKeys[job==='bread'?'bake':job]?.[n]||craftKeys.field[n];
  let bow=job==='hammer'?pose[4]:job==='field'||job==='kiln'?round(3+2*sin(PI*n/12)):0;
  bow=round(bow*intensity);
  let dip=sit*2+gift+bow+round(extend*.45),lean=round(gift*.54+bow*.81+weight*.57+(run?3:0)+travel+extend*.5);
  let bounce=round(travel*Math.abs(k)*(weight?1:run?3:2));
  let rest=sit/4,tilt=dip-bounce;
  let step=span*.25-Math.abs(f-12)*span/24;
  let hue=face===8?'#94452d':'#ca7846';
  for(let leg of [-1,1]){
   // Opposing feet touch down at half-cycle intervals. During support
   // the foot displacement exactly cancels the distance covered.
   let t=(v+(leg===1?0:.5))%1;
   let toe=travel?(t<.5?span*(.25-t):span*.25*(-cos((t-.5)*2*PI))):leg*3;
   let up=t>.5?sin((t-.5)*2*PI)*travel*(run?5:load?2.3:3.3):0;
   toe=toe*travel+(1-travel)*leg*3+rest*6;
   let knee=round(toe*.43+up*.79+rest*4+leg);
   sandal(toe,up,knee,round(-8-up*.7+rest*3+gift*.23),hue,leg<0,rest)
  }
  let hx=round(step*.84*travel),hy=travel?-16-round(Math.abs(step)*.47*travel):-16+breath;
  if(bite>=0){hx=12-round(bite*.5);hy=-19-bite}
  else if(sit){hx=7;hy=-12}
  else if(pull){hx=1;hy=-13+bounce}
  else if(bundle){hx=5;hy=-27}
  else if(act==='brace'&&!travel){hx=7;hy=-22}
  else if(gesture){hx=7+gesture;hy=-24-gesture*2}
  if(job){hx=pose[0];hy=pose[1]}
  if(job==='mill'){hx=14+round(cos(n*PI/6)*6);hy=-23+round(sin(n*PI/6)*2)}
  if(job&&workN<6){hx=round(3+(hx-3)*intensity);hy=round(-18+(hy+18)*intensity)}
  if(load){hx=8+round(gift*.34+extend*.56);hy=-17+round(gift*.7+extend*.61)}
  let backX=load?hx+6:job?11:travel?-hx+2:6,backY=load?hy-1:job?-15:hy;
  if(job==='hammer'){backX=15;backY=-13-tilt}
  if(job==='mill'){backX=9;backY=-16}
  let sy=-31+tilt;
  arm(lean+2,sy,backX,backY+tilt,id,face,true);
  let cloth=foldedCloth(id),hem=bodyHems[id],base=46-hem;
  // Three rigid pieces at the belt and shoulders. No per-frame resampling.
  let edge=11,hip=24;
  c.drawImage(cloth,0,edge,24,hip-edge,lean-12,edge-46+tilt,24,hip-edge);
  c.drawImage(cloth,0,hip-1,24,base-hip+1,-12+round(lean*.53),hip-47+tilt,24,Math.max(3,base-hip+1-round(dip*.74)));
  rect(lean-3,-38+tilt,6,6,'#673335');
  drawHead(face,lean,tilt+(travel?0:breath),blink);
  if(id===10&&face!==10){
   disk(lean,-42+tilt,6,4,'#714128');rect(lean-6,-42+tilt,13,2,amber);rect(lean-4,-44+tilt,8,1,honey)
  }
  if([1,3,4,5,6,9,11].includes(id)){
   // The top of the scarf is sewn to the collar. Only its tail is free.
   let [silk,shade]=fabrics[id];
   for(let j=0;j<14;j++){
    let xx=lean-5-j,yy=-36+tilt+round(j*(.93-travel*.57)+flutter*sin(j*.36)*j*.12);
    rect(xx,yy,2,4,shade);rect(xx,yy,2,2,silk);
    if(j===3||j===11)rect(xx,yy,1,3,honey)
   }
  }
  if(bundle){
   // A folded blanket and water flask stay with the travellers until home.
   let l=lean-9,h=-31+tilt;
   disk(l,h+4,6,9,ink);disk(l,h+4,5,8,'#894437');
   rect(l-5,h-2,10,5,'#c57642');rect(l-5,h,10,2,'#efad5f');
   rect(l-2,h-4,2,15,'#623037');seg(l,h,lean+6,h+5,oak,3);
   seg(l,h-1,lean+5,h+4,honey);rect(l-2,h+6,3,2,amber);
   disk(l-3,h+9,4,5,ink);disk(l-3,h+9,3,4,'#a06841');rect(l-3,h+6,2,4,amber)
  }
  if(job==='hammer'){
   rect(11,-8,17,8,ink);rect(12,-7,15,6,'#a67a64');rect(11,-8,16,2,'#f9d690');
   rect(18,-12,2,5,'#74626e');rect(18,-12,3,1,linen);
   rect(13,-6,4,2,'#d7a278');rect(22,-5,2,2,'#805155');rect(24,-6,2,1,'#eec18f');
   seg(18,-6,16,-3,'#754750');rect(16,-3,1,2,'#74414a');
   if(n===6||n===7)for(let j=0;j<5;j++)rect(16+j*2,-10-j%3-(n-6)*4,1,2,honey)
  }
  if(job==='saw'){
   for(let j=0;j<2;j++)joint(11+j*11,-2,15+j*6,-15,3,oak);
   rect(5,-16,25,5,oak);rect(6,-16,23,2,amber);rect(10,-14,9,1,'#a65335')
  }
  if(job)workingTool(job,hx,hy+tilt,n,pose);
  if(load)loadedTray(load,hx+3,hy+tilt);
  if(bite>=0){
   disk(hx+2,hy+tilt-2,4,3,'#893925');disk(hx+2,hy+tilt-3,4,2,'#ee9444');
   rect(hx,hy+tilt-4,2,1,linen);rect(hx+3,hy+tilt-4,2,1,honey)
  }
  arm(lean-3,sy,hx,hy+tilt,id,face);
  if(id===10&&!load&&!job){
   seg(10,-45,10,-4,ink,2);seg(11,-45,11,-4,amber);rect(9,-46,4,3,linen);
   disk(6,-18,8,10,ink);disk(6,-18,7,9,amber);disk(6,-18,6,8,'#24445c');
   disk(6,-18,3,3,'#d39045');rect(5,-19,2,1,honey);rect(3,-24,2,1,honey)
  }
  if(dark){
   c.globalCompositeOperation='source-atop';
   rect(-29,-48,59,52,['#192e694f','#3a2f5c41','#80424031','#f9982926'][fire]);
   if(fire>=2)band(-21,-47,45,38,'#ffa23721','#ffcc760a','#451e2400');
   c.globalCompositeOperation='source-over'
  }
 });
 shadow(x,y,11+sit,2);poly('#33213554',x-4,y,x+4,y,x+sun*19+5,y+5,x+sun*20-5,y+6);
 local(x,y,()=>c.drawImage(sprite.image,sprite.tx,sprite.ty,60,54,-30,-48,60,54),dir);
 return true
}

// The observing camera is a view of one resident. Neither their position nor
// the rider's target becomes the camera position, including after a reload.
let watchSeat=null;
function observer(){return watchSeat&&G.people[watchSeat.id]}
function streetCamera(){
 return G.parade?22:watchSeat?.camera??atFrame(G.r,'cam')
}
function followView(dt){
 let a=observer();if(!a)return;
 let v=watchSeat;
 let target=atFrame(a)+clamp((a.v||0)*.24,-W*.12,W*.12);
 if(!a.moving)target+=(a.dir||1)*8;
 let [l,h]=cameraLimits(W);
 v.camera=clamp(v.camera+(target-v.camera)*(1-Math.exp(-dt*10)),l,h)
}
function facePortrait(a){
 const id=citizenLook(a),body=uniform[a.role]??id;
 let portrait=a.role==='child'||a.role==='elder';
 let key='face'+id+':'+body+':'+a.role+':'+a.traveller+':'+!!valleySheets.hands+':'+!!valleySheets.family;
 return makeSprite(art,key,56,56,()=>{
  band(0,0,56,56,'#335565','#d59056','#592d3d');
  disk(30,25,22,22,'#ffcb71');
  if(portrait&&valleySheets.family){
   let i=a.role==='child'?2:3;
   c.drawImage(valleySheets.family,i*136+32,0,72,72,0,2,56,56)
  }else if(valleySheets.hands){
   let b=valleySheets.hands;
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(b,body%4*80,Math.floor(body/4)*156+36,80,54,-7,34,72,48);
   c.drawImage(b,id%4*80,Math.floor(id/4)*156,80,37,-7,2,72,33);
   c.imageSmoothingEnabled=false
  }else roadPerson({...a,x:26,moving:false,act:'idle',pack:''},{age:a.age,role:a.i%2?'Мать':'Отец',color:a.color},51,true)
 }).toDataURL()
}
function badge(a){
 return '<img class="cameo" width="56" height="56" alt="" src="'+facePortrait(a)+'">'
}
function reportJob(a){
 let t=a.task;
 if(a.relay)return a.goal;
 if(a.hand)return a.hand.pickup?'Поднимает груз':'Передаёт груз';
 if(t?.returning)return 'Возвращает материалы';
 if(t?.hewing&&t.phase===1&&!a.moving)return 'Обтёсывает камень';
 if(t?.build&&t.phase===2&&!a.moving)return 'Поднимает кладку';
 if(t?.phase===1&&!t.build&&!t.hewing&&!a.moving&&!a.pack)return ({
  field:'Жнёт пшеницу',bake:'Выпекает хлеб',vine:'Срезает гроздья',spring:'Набирает воду',well:'Поднимает воду',saw:'Распиливает кедр',mill:'Мелет зерно',cut:'Тешет камень',kiln:'Формует кирпичи',dry:'Сушит виноград'
 })[t.type]||a.goal;
 return a.goal
}
function workDetail(a){
 let t=a.task;
 if(a.relay)return ['Берёт из общей партии','Несёт мастеру','Передаёт из рук в руки'][a.relay.phase]+' · '+({wood:'дерево',stone:'камень',brick:'кирпич'})[a.relay.kind];
 if(atTable(a))return 'Во дворе собрались • '+G.table.met.length+' из '+G.table.guests.length;
 if(!t)return a.blocked&&a.blocked!==a.goal?a.blocked:a.feed?'Сыт • усталость '+round(a.fatigue)+'%':'Нужны хлеб и вода';
 if(t.build){
  let j=(t.wall?G.walls:G.plots)[t.site].job;
  return titleOf((t.wall?G.walls:G.plots)[t.site])+(j?' · '+Math.floor(100*j.progress)+'%':'')
 }
 if(t.hewing)return '4 камня → 4 блока';
 let inputs=textCost(t.input),out=textCost(t.out);
 return (inputs?inputs+' → ':'')+out
}

// Four levels share cache entries as a pedestrian moves through neighboring pools.
function poolOfLight(x){
 let d=Math.abs(G.r.x-x);
 const i=clamp(round((x-siteX(0))/216),0,11);
 for(let j=Math.max(0,i-1);j<=Math.min(11,i+1);j++){
  let s=G.plots[j],m=G.walls[j];
  if(s.l)d=Math.min(d,Math.abs(nearPlot(s)-15-x));
  if(!m.l||!gates.includes(j))continue;
  let u=j?wallMetrics(m):null;
  let k=u?u.x+u.dir*(gateSockets[u.name]?.[0]||0)*u.w:m.x;
  d=Math.min(d,Math.abs(Math.abs(x-k)-31))
 }
 return d<23?3:d<41?2:d<67?1:0
}
