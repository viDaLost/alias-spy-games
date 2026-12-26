const $=id=>document.getElementById(id),cv=$('scene'),ctx=cv.getContext('2d')
const art=['street','people','goods','town','goods2','evening','walkers'].map(n=>{let i=new Image;i.src=n+'.webp';return i})
let W,H,mobile,T=0,arrive=0,leaving=0,last=0,frames=[],anim=0,sceneMode='home',tilt=0
function resize(){let f=Math.min(1, (prefs.low?650:1100)/innerWidth,(prefs.low?460:820)/innerHeight)
 W=cv.width=Math.round(innerWidth*f);H=cv.height=Math.round(innerHeight*f);mobile=W<=H;ctx.imageSmoothingEnabled=false}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(x,y,a,b,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
function ellipse(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()}
function tile(id,x,y,z,other=false){let img=art[other?4:2];if(img.naturalWidth)ctx.drawImage(img,id%6*110+2,Math.floor(id/6)*110+2,106,106,x-z/2,y-z/2,z,z)}
function visitor(p,x,y,z){
 if(!art[1].naturalWidth)return
 let f=p%5*200+3,g=Math.floor(p/5)*200+3,sin=Math.sin(T*2+p),e=Math.min(1,(performance.now()-arrive)/550),leave=leaving?Math.min(1,(performance.now()-leaving)/360):0
 if(prefs.still){e=1;leave=0}
 x+=z*((1-e)**2*-.65+leave**2*.8)
 ctx.save();ctx.translate(x,y);ctx.scale(z/194*(.64+.36*e-.22*leave),z/194*(.64+.36*e-.22*leave));ctx.globalAlpha=Math.min(e*3,1)*(1-leave)
 let h=194+sin*1.6
 ctx.drawImage(art[1],f,g,194,194,-97,-h,194,h)
 let [a,b,u,v]=eyes[p],dx=a/1.254-100,dy=b/1.254-h
 if(!prefs.still){
 if((T+p*.33)%4.4<.13)for(let k of [dx,dx+u/1.254]){rect(k-5,dy-3,11,6,'#ba7446');rect(k-5,dy,11,2,'#432531')}
 if(performance.now()-arrive<2200&&Math.sin(T*23)>0){ellipse(dx+u/2.508,dy+v/1.254,5.5,2.4,'#632e22')}

 }
 ctx.restore()
}
const eyes=[[117,68,31,25],[121,64,33,26],[108,62,31,28],[116,72,31,27],[109,75,31,24],[119,70,31,25],[108,58,32,22],[110,63,29,25],[113,62,32,24],[117,76,31,22],[116,55,33,24],[125,68,31,24],[109,55,31,27],[109,66,33,22],[117,55,30,26],[118,69,32,23],[104,59,32,24],[111,58,31,26],[102,83,34,23],[111,65,33,24],[120,66,32,26],[110,62,31,26],[111,54,30,26],[111,67,33,23],[111,61,32,25]]
function street(t,h){
 let im=art[0];if(!im.naturalWidth)return
 let w=Math.max(W,h*16/9),z=w*9/16,ox=(W-w)/2+Math.sin(t*.16)*(w-W)*.06,oy=(h-z)*.32
 ctx.drawImage(im,ox,oy,w,z)
 promenade(t,ox,oy,w,z)
 if(!prefs.low&&sceneMode==='game'&&s.phase===1){
  let frac=s.idx/s.queue.length
  rect(0,0,W,h,'rgba(161,60,28,'+Math.max(0,(frac-.42)*.44)+')')
  if(s.weather!==2){
   let u=w*(.46+.34*frac)+ox,shine=ctx.createLinearGradient(u,0,u+w*.13,h)
   shine.addColorStop(0,'#ffecab35');shine.addColorStop(1,'#ffecab00')
   ctx.fillStyle=shine;ctx.beginPath();ctx.moveTo(u,0);ctx.lineTo(u+w*.052,0)
   ctx.lineTo(u-w*.15,h);ctx.lineTo(u-w*.35,h);ctx.fill()
  }
 }
 let phase=sceneMode==='home'?0:s.phase
 if(phase===2||phase===3)rect(0,0,W,h,phase===2?'#9a331961':'#0a1248b8')
 if(phase===0&&sceneMode!=='home')rect(0,0,W,h,'#ffae3825')
 if(!prefs.low){for(let j=0;j<42;j++){let x=W*((j*.613+t*.008)%1),y=h*((j*.31+t*.026)%1);if(s?.weather===2&&sceneMode!=='home')line(x,y,x-5,y+15,'#cef4ffb0');else rect(x,y,2,2,'#fff2b692')}
 let x=ox+w*.893,y=oy+z*.235,g=ctx.createRadialGradient(x,y,1,x,y,w*.085);g.addColorStop(0,'rgba(255,211,65,'+(.49+Math.sin(t*8)*.1)+')');g.addColorStop(1,'#ffad0000');ctx.fillStyle=g;ctx.fillRect(0,0,W,h)}
}
function desk(x,y,z,a){
 ctx.save();ctx.translate(x,y);ctx.scale(z,z)
 if(!planks)planks=deskTexture()
 rect(-1500,0,3000,350,'#75361e')
 ctx.drawImage(planks,-530,0)
 tile(33,-196,17,89);tile(32,192,42,99);tile(26,144,61,54);tile(30,-153,63,54);tile(29,232,0,68);candle(219,-20,53,T)
 if(s.kit.includes(1)){rect(-280,-91,100,9,'#59281c');for(let i=0;i<3;i++)tile(i+6,-260+i*30,-105,35)}
 if(s.kit.includes(6))rect(-500,-290,1080,26,'#12485c')
 if(s.kit.includes(2))tile(25,221,69,44)
 if(s.flags.sign)tile(34,-194,14,39)
 if(a?.wrap){wrapped(a);ctx.restore();return}
 if(!a){let id=s.phase===1?visit()?.id:-1;let obj=({0:30,2:32,10:31,14:33,22:8,36:32,38:34,42:32})[id];if(obj!=null)tile(obj,0,34,98,true);else if(id===6)tile(35,0,34,94);else {tile(26,0,35,93);tile(34,28,44,37)}ctx.restore();return}
 ellipse(0,64,105,14,'#2d0e1e70')
 tilt+=((a.left-a.right)*5-tilt)*(prefs.still?1:.18)
 let d=Math.max(-17,Math.min(17,tilt))
 rect(-5,-52,10,109,'#512122');rect(-3,-52,4,109,'#fbb545');ellipse(0,55,30,8,'#5d251c');ellipse(0,52,25,6,'#df8130')
 line(-75,-41+d,75,-41-d,'#58281b',9);line(-75,-43+d,75,-43-d,'#ffcf5f',4);ellipse(0,-42,7,7,'#ffdf89')
 inlay(d);for(let k of [-1,1]){
 let u=k*75,v=-k*d
 for(let l of [-1,1])line(u,-40+v,u+36*l,28+v,'#5b331e',2.4)
 pan(u,v)
 let n=k<0?a.left:a.nominal
 if(k<0&&n&&(liquid(a.x.i)||[0,1,5,6,7,8,10,11,12,13,14,30,31,35,36,37,38,40,41,42,43,44].includes(a.x.i))&&a.poured&&performance.now()-anim<400&&!prefs.still){
 let t=(performance.now()-anim)/400
 for(let j=0;j<20;j++){let v1=(t*2+j*.031)%1;rect(u-20+v1*20+Math.sin(j*13)*4,v-30+v1*v1*48,3,liquid(a.x.i)?7:3,liquid(a.x.i)?'#e5b72e':'#ffe6a2')}
 }
 if(n&&k<0)tile(a.x.i%30,u,10+v,42,a.x.i>=30)
 if(n&&k>0){
 
 let n5=Math.floor(n/5),n2=Math.floor(n%5/2),n1=n%5%2,weights=a.weights||[...Array(n5).fill(5),...Array(n2).fill(2),...Array(n1).fill(1)]
 weights.forEach((g,i)=>{let r=15+g*3.5;tile(31,u+(i-(weights.length-1)/2)*Math.min(25,57/weights.length),v+27-r/2,r)})
 }
 ctx.fillStyle='#ffebae';ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillText(k<0&&a.b&&n?'?':n,u,57+v)
 }
 ctx.restore()
}
function draw(time){
 requestAnimationFrame(draw)
 if(document.hidden||time-last<1000/(prefs.low?30:prefs.hz)-1.5)return
 if(last)frames.push(time-last);if(frames.length>300)frames.shift();last=time
 T=prefs.still?1:time/1000;let play=sceneMode==='game'&&s.phase===1,h=mobile&&play?H*.57:H
 if(sceneMode==="game"&&s.phase>=3){lamplight(T);return}
 street(T,h)
 if(play){let z=Math.min((mobile?W:W*.59)/500,h/390),x=W*(mobile?.50:.30),y=h*.63
 visitor(visit().p,x,y+6,z*217);desk(x,y,z,s.deal)
 }else if(sceneMode==='game'&&s.phase===2){desk(W*.28,H*.8,H/470,null)}
}
function promenade(t,ox,oy,w,z){
 let img=art[6];if(!img.naturalWidth)return
 ctx.save();ctx.beginPath();ctx.rect(ox+w*.104,0,w*.791,H);ctx.clip()
 for(let j of [1,3,0,2]){
  let size=z*[.108,.089,.123,.068][j],direction=j===1||j===2?-1:1,speed=[.53,.39,.56,1.45][j],distance=w*.8+size
  let q=(((t*speed*size)/distance+[.32,.68,.44,.74][j])%1)
  let x=ox+.10*w-size*.5+distance*(direction===1?q:1-q), y=oy+z*[.709,.654,.743,.685][j]
  let frame=Math.floor(4*speed*t/[.79,.65,1.1,1.35][j])%4
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(direction,1)
  ellipse(0,0,size*(j===2?.44:.26),size*.056,'#4e213668')
  ctx.drawImage(img,frame*128,j*128,128,127,-size/2,-size*(j===2?.89:.96),size,size)
  ctx.restore()
 }
 ctx.restore()
}
function candle(x,y,r,t){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,230,121,'+(.35+.1*Math.sin(t*7)+.09*Math.cos(t*13))+')');g.addColorStop(.4,'#ff912021');g.addColorStop(1,'#ff910000')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function lamplight(t){
 let im=art[5];if(!im.naturalWidth)return
 let h=Math.max(mobile?H*.57:H,W*im.height/im.width),w=h*im.width/im.height,x=(W-w)*(mobile?.20:.50)
 rect(0,0,W,H,'#211323');ctx.drawImage(im,x,0,w,h);candle(x+w*.245,h*.603,w*.18,t)
 for(let i=0;i<16;i++){let px=x+w*(.19+.13*Math.sin(i*27+t*.16)),py=h*(.59-((i*.21+t*.047)%.35));rect(px,py,1,2,'#ffcc6c8c')}
}
let planks
function deskTexture(){
 const surface=document.createElement('canvas')
 surface.width=1060;surface.height=352
 const c=surface.getContext('2d')
 function stamp(x,y,w,h,color){c.fillStyle=color;c.fillRect(530+Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 for(let j=0;j<11;j++){stamp(-1500,j*32,3000,32,'#462121');stamp(-1500,j*32+2,3000,29,['#9c4c28','#ac562d','#914025'][j%3]);stamp(-1500,j*32+2,3000,3,'#e89448');for(let k=0;k<75;k++)stamp(-500+(k*43+j*7)%1050,j*32+6+(k*17)%24,10+k%43,1,k%2?'#70322288':'#e58b4677')}
 runner(stamp)
 return surface
}
function runner(rect){
 for(let j=0;j<154;j++){
  const w=127+Math.floor(j*.16)
  rect(-w,j,w*2,1,['#762c32','#742630','#702733','#802a32'][j%4])
  for(let k of [-1,1]){
   rect(k*(w-4),j,2,1,'#ffbf68');rect(k*(w-16),j,2,1,'#cf954a')
   rect(k*(w-11+Math.abs(j%12-6)-3),j,3,1,'#e1a953')
  }
 }
 for(let x=-100;x<=100;x+=20)for(let y of [8,87]){
  for(let j=-4;j<=4;j++){let v=5-Math.abs(j);rect(x-v,y+j,2*v,1,'#e9b467');if(v>2)rect(x-v+2,y+j,2*v-4,1,'#7f2c38')}
 }
}
function inlay(d){
 for(let k of [-1,1]){
  for(let j=0;j<8;j++){let u=k*(10+j*8),v=-43-k*d*(10+j*8)/75;rect(u,v-1,2,4,'#803920')}
  for(let u of [8,14,19])line(0,38,k*u,52,'#d49132',2)
  ellipse(k*75,-42-k*d,4,5,'#c48531');ellipse(k*75,-42-k*d,2,3,'#fff2a1')
 }
 ellipse(0,-42,5,5,'#622919');ellipse(0,-42,3,3,'#ffdc6b')
 for(let y=-26;y<39;y+=12){rect(-6,y,12,4,'#70321b');rect(-5,y,10,2,'#ffc752')}
}
function pan(u,v){
 for(let j=0;j<12;j++){
  let b=Math.sqrt(1-(j/13)**2)*36
  rect(u-b,30+v+j,2*b,1,['#8d4915','#d98729','#bb6520','#7e3413'][j>>2]||'#6a341e')
 }
 ellipse(u,30+v,38,7,'#773c1f');ellipse(u,28+v,38,6,'#ffe381');ellipse(u,28+v,35,4,'#b26626')
}
function wrapped(a){
 tile(35,0,30,85)
 tile(34,11,45,29)
 for(let j=0;j<Math.min(20,a.coins);j++){
  let x=-99+Math.floor(j/5)*23,y=57-(j%5)*4
  ellipse(x,y,11,5,'#7a3918');ellipse(x,y-2,11,4,'#f3a733');ellipse(x,y-3,9,3,'#ffde72')
 }
}
