// A street entrance, a wall face and an alarm watch point occupy separate depths.
// Offsets are architectural. Orders, deposits and hit tests keep their road coordinates.
const masonrySet=['yardArch','sourceGate','sheepGate','fireTower','terrace','fallen'];
const craftSet=['sanctuary','trellis','springRock','hoist','lumber','clayCourt'];
for(let i=0;i<6;i++){
 valleyRects[masonrySet[i]]=['quarter',i%3*248+1,(i>2?200:0)+1,246,198];
 valleyRects[craftSet[i]]=['workyards',i%3*236+1,(i>2?190:0)+1,234,188]
}
// Key, span, height, recess from the center of the quarter, reflected.
const districtPlan=[
 null,['yardArch',212,132,-33,1],['sourceGate',202,172,-27,1],
 ['terrace',226,144,0,-1],['terrace',220,164,-6,1],['fireTower',198,169,-6,1],
 ['sheepGate',209,167,-26,1],['fireTower',180,196,-32,-1],
 ['yardArch',210,151,-30,-1],['sheepGate',205,158,-35,-1],
 ['terrace',217,139,3,1],['sheepGate',217,178,-6,1]
];
const accent=['#d59148','#ad4831','#15668d','#bf6640','#dc9232','#ba3925','#47797a','#397464','#315880','#952d46','#265986','#973751'];
const gateSockets={yardArch:[.058,.158,.381],sourceGate:[.045,.197,.301],sheepGate:[.011,.185,.366]};
function wallMetrics(s){
 let [name,w,h,dx,dir]=districtPlan[s.id];
 let high=h+(s.l>1?12:0);
 return {name,w,h:high,x:s.x+dx,dir}
}
function outlineBlock(x,y,w,h,seed){
 let z=makeSprite(art,'ashlar'+seed+'-'+h,w,h+12,()=>{
  let g=rng(3876+seed*728);
  masonry(0,12,w,h,g,1);
  for(let dx=0;dx<w;dx+=17){
   rect(dx,5,11,8,'#894634');rect(dx+1,4,10,7,'#d88752');rect(dx+1,4,10,2,'#ffd188')
  }
  rect(0,11,w,4,'#592e37');rect(0,11,w,2,'#f3a650');
  for(let a=6;a<w;a+=43){rect(a,25,4,10,oak);rect(a+1,25,3,9,ink);rect(a,35,5,1,amber)}
  band(0,13,w,h,'#8e46452c','#6b36434c','#3718327b')
 });
 draw(z,x-w/2,y-h-12)
}
function entrance(s,k,w,h){
 let [dx,span,top]=gateSockets[k],x=round(dx*w),width=round(w*span),high=round(h*top);
 local(x,0,()=>{
  c.beginPath();c.rect(-width*.59,-high,width*1.18,high);c.clip();
  let open=clamp(s.open||0,0,1);
  band(-width*.59,-high,width*1.18,high,'#211934','#48253c',open>.46?'#b0765d':'#291831');
  if(open>.06){
   c.globalAlpha=open*.83;glow(0,-high*.16,high*.7,'#f9bc69a4');
   for(let j=0;j<4;j++)rect(-width/2,-8+j*2,width,1,'#ffb35559');c.globalAlpha=1
  }
  c.scale(width/49,(high-5)/50);c.translate(0,4-Y);gateLeaves(s,0)
 })
}
function stoneDistrict(s,p){
 if(!s.wall||s.id===0||!valleySheets.quarter)return false;
 const {name,w,h,x,dir}=wallMetrics(s),ready=!!s.l,gate=!!gateSockets[name],y=Y-1;
 const ruined=!ready&&p<4;
 if(ruined){
  let span=gate?187:152+(s.id%4)*13,rh=gate?116+s.id%3*7:80+s.id%4*7;
  if(s.id===9||s.id===1||s.id===6){
   let a=plate('ruin',span,rh);
   local(x,y,()=>draw(a,-span/2,-rh),s.id===1?-1:1)
  }else{
   const a=plate('fallen',span,rh);
   local(x,y,()=>draw(a,-span/2,-rh),s.id%2?1:-1)
  }
  if(s.id===2||s.id===7||s.id===11)for(let i=0;i<3;i++){
   let dx=x-72+i*14,top=y-63+i*10;
   seg(dx,y,dx-23,top,ink,5);seg(dx+1,y,dx-22,top,'#56363a',2);
   seg(dx+1,y-6,dx+18,y-23,oak,3)
  }
  if(!p)return true
 }
 const img=plate(name,w,h);
 if(ready||p>3){
  let base=ready?74:Math.min(67,p*9);
  outlineBlock(s.x,y-3,224,base,s.id);
 }
 if(ready)longShadow(img,name,x,y,.81);
 local(x,y,()=>{
  if(ready&&gate)entrance(s,name,w,h);
  if(!ready){liftCourse(img,0,0,p);return}
  draw(img,-w/2,-h);
  band(-w*.45,-16,w*.9,17,'#69303b00','#1d142c44');
  if(s.id===2){
   let sx=-.288*w,sy=-.216*h;
   for(let i=0;i<10;i++){
    let f=(T*1.28+i*.38)%1;
    rect(sx+7*f+i%3,sy+f*26,1,2,i%3?'#aaf4ea':'#e9ffff');
    rect(sx-8+i*3+sin(T*3+i),-h*.063+sin(i+T),3,1,'#dddca5')
   }
  }
  if(s.id===5||s.id===7){
   if(s.id===7)flag(-26,-h*.83,accent[7]);
   let k=G.alert&&!G.alert.retreat?1:0;
   if(plates.actors)cel(framesOf(k?192:200,8,11),0,-h+13,k?2.12:1.55)
  }
  if(s.id===8||s.id===10){
   for(let i=0;i<3;i++){let b=-67+14*i;thread(b,-46,b-2,-30,b-8,-22,oak);wares(b-6,-19,'food')}
  }
  if(s.id===11){
   timber(-73,-39,3,39);timber(-28,-39,3,39);awning(-78,-42,58,accent[11],oak,1);cel(221,-58,-1,1.3)
  }
  if(gate||s.l>1){
   let dx=name==='sourceGate'?-64:name==='sheepGate'?-53:name==='yardArch'?-66:54;
   flag(dx,-h+(name==='yardArch'?8:5),accent[s.id]);
   if(s.l>1)flag(-dx,-h+(name==='sourceGate'?47:9),sea)
  }
  if(s.job){
   timber(-w*.38,-h,4,h);timber(w*.38,-h,4,h);
   timber(-w*.4,-h+5+(7-p)*7,w*.8,4)
  }
 },dir);
 return true
}
function nearPlot(s){
 if(!s.wall&&s.t&&s.id&&gates.includes(s.id)&&G.walls[s.id].l&&valleySheets.quarter&&s.id!==11)
  return s.x+24;
 return s.x
}
function districtLights(left,right){
 if(!valleySheets.quarter||light>.81)return;
 for(let s of G.walls){
  if(!s.id||!s.l||s.x<left-181||s.x>right+181)continue;
  const {name,w,h,x,dir}=wallMetrics(s);
  c.save();c.globalAlpha=(1-light)*.93;
  if(gateSockets[name]){
   let [offset,span,top]=gateSockets[name],dx=round(x+dir*w*offset);
   for(let f of [-1,1]){let t=dx+round(f*(w*span*.5+6));torch(t,Y-h*top*.62);glow(t,Y-35,40,'#ff942c67')}
  }else if(name==='fireTower')glow(x,Y-h+9,64,'#ff8521b6');
  c.restore()
 }
}
function sacredCourt(s,p){
 if(s.wall||s.t!=='temple'||!valleySheets.workyards)return false;
 let x=s.x,y=Y-1;
 if(!p)return false;
 if(!G.era&&!G.title){
  let w=round(35+p*21);
  for(let i=0;i<Math.min(4,p);i++){
   timber(x-w/2+i*4,y-4*(i+1),w-i*8,4);
   rect(x-w/2+i*4,y-4*(i+1),w-i*8,2,'#f6cf90')
  }
  for(let j=-1;j<2;j+=2){
   let u=x+j*w*.42;
   timber(u-1,y-32,3,32);thread(u,y-27,x,y-24,x-j*w*.42,y-27,honey)
  }
  return true
 }
 let w=211,h=152;
 let img=plate('sanctuary',w,h);longShadow(img,'temple',x,y);
 draw(img,x-w/2,y-h);
 if(G.parade||light<.71){
  for(let j of [-1,1]){let z=x+j*52;timber(z-2,y-31,4,24);torch(z,y-32)}
  glow(x,y-38,64,'#ffa0456a')
 }
 return true
}
function terraceWork(s){
 if(!valleySheets.workyards)return false;
 const work={vine:['trellis',207,122],spring:['springRock',207,136],quarry:['hoist',213,147],forest:['lumber',194,136],clay:['clayCourt',193,123]}[s.t];
 if(!work)return false;
 const [name,w,h]=work,x=s.x,y=Y-1;
 let img=plate(name,w,h);longShadow(img,name,x,y,.59);draw(img,x-w/2,y-h);
 if(s.t==='spring'){
  for(let i=0;i<19;i++){
   let p=(T*1.36+i*.14)%1,f=(i*17)%10;
   rect(x+f+2+13*(1-(1-p)**3),y-70+p*42,1,3,i%3?'#a1f2eaaa':'#fffad4d9');
   rect(x+10+f*2,y-23+sin(i+T*.6),2,1,'#e1fffba0');
   rect(x+15+i*1.2,y-18+p*17,1,3,'#9bfbf4a8')
  }
 }else if(s.t==='vine'){
  for(let i=0;i<24;i++){
   let n=x-89+(11*i)%178,j=y-97+(i*17)%28;
   seg(n,j,n+sin(T*2+i)*3,j-4,i%2?'#bfc054':'#73802d',2)
  }
 }else if(s.t==='forest'){
  for(let j=0;j<6;j++)rect(x-43+14*j,y-6-4*sin(j),2+3*j%5,1,'#e6ae5a')
 }
 return true
}

function sharedBoard(table){
 // A low cedar trestle, patterned linen, two loaves and a clay lamp.
 let x=table.x,y=Y+10;
 local(x,y,()=>{
  shadow(0,0,60,4);
  rect(-54,-4,109,4,'#7c2834');rect(-50,-2,100,1,'#e28d42');
  for(let j of [-35,33]){rect(j,-10,5,10,ink);rect(j+1,-9,2,8,'#a65536')}
  rect(-46,-13,92,6,ink);rect(-45,-12,90,3,'#bc6b39');rect(-45,-12,89,1,honey);
  rect(-21,-13,42,11,'#752b3a');rect(-20,-13,40,9,'#b44138');
  for(let i=-19;i<=19;i+=4){rect(i,-11,2,2,honey);rect(i+1,-8,2,2,'#52253b');rect(i,-4,1,3,'#efaa56')}
  for(let i of [-26,23]){
   disk(i,-14,9,2,'#4e2c36');disk(i,-15,7,3,'#a65132');
   disk(i,-16,7,2,amber);for(let z=-4;z<=4;z+=4)rect(i+z,-17,2,1,linen)
  }
  for(let j of [-40,35,-11,10]){
   rect(j,-17,5,4,'#48283b');rect(j+1,-16,3,3,'#8e3b2b');rect(j,-18,5,2,'#eb9d45')
  }
  disk(1,-15,5,2,'#805044');rect(3,-18,3,3,'#e68239');rect(4,-21+sin(T*6),2,4,'#ffe486')
 });
 glow(x+4,y-18,24+sin(T*7)*2,'#ffb93454')
}
