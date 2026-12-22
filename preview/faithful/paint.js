const $=id=>document.getElementById(id),cv=$('scene'),ctx=cv.getContext('2d')
const art=['street','people','goods','town','goods2'].map(n=>{let i=new Image;i.src=n+'.webp';return i})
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
 let movement=Math.max(0,1-(performance.now()-anim)/570)
 if(movement){let lift=9*Math.sin(movement*3.14);ctx.drawImage(art[1],f+58,g+166,82,27,-39+lift,-28-lift,82,27)}
 }
 ctx.restore()
}
const eyes=[[117,68,31,25],[121,64,33,26],[108,62,31,28],[116,72,31,27],[109,75,31,24],[119,70,31,25],[108,58,32,22],[110,63,29,25],[113,62,32,24],[117,76,31,22],[116,55,33,24],[125,68,31,24],[109,55,31,27],[109,66,33,22],[117,55,30,26],[118,69,32,23],[104,59,32,24],[111,58,31,26],[102,83,34,23],[111,65,33,24],[120,66,32,26],[110,62,31,26],[111,54,30,26],[111,67,33,23],[111,61,32,25]]
function street(t,h){
 let im=art[0];if(!im.naturalWidth)return
 let w=Math.max(W,h*16/9),z=w*9/16,ox=(W-w)/2+Math.sin(t*.16)*(w-W)*.06,oy=(h-z)*.32
 ctx.drawImage(im,ox,oy,w,z)
 for(let j=0;j<5;j++){
 let q=(j*.211+t*(.016+.002*j))%1,x=W*(j%2?1-q:q),y=oy+z*(.619+j*.023),r=z*(j===2?.0017:.0025+j*.00048),stride=Math.sin(t*7+j)*2
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);ellipse(2,0,7,1.3,'#54253c65')
 let c=['#725440','#285968','#b34928','#593546','#725d8b'][j]
 rect(-2+stride,-4,2,4,'#59352e');rect(-1-stride,-4,2,4,'#452128');rect(-3,-13,6,10,c);rect(-4,-7,8,4,c);rect(-3,-11,2,7,'#e1aa6c');rect(-2,-17,4,4,'#9b5535');rect(-3,-18,6,3,'#ffdea3');rect(1,-15,2,6,'#df9f65');ctx.restore()
 }
 let phase=sceneMode==='home'?0:s.phase
 if(phase===2||phase===3)rect(0,0,W,h,phase===2?'#9a331961':'#0a1248b8')
 if(phase===0&&sceneMode!=='home')rect(0,0,W,h,'#ffae3825')
 if(!prefs.low){for(let j=0;j<42;j++){let x=W*((j*.613+t*.008)%1),y=h*((j*.31+t*.026)%1);if(s?.weather===2&&sceneMode!=='home')line(x,y,x-5,y+15,'#cef4ffb0');else rect(x,y,2,2,'#fff2b692')}
 let x=ox+w*.893,y=oy+z*.235,g=ctx.createRadialGradient(x,y,1,x,y,w*.085);g.addColorStop(0,'rgba(255,211,65,'+(.49+Math.sin(t*8)*.1)+')');g.addColorStop(1,'#ffad0000');ctx.fillStyle=g;ctx.fillRect(0,0,W,h)}
}
function desk(x,y,z,a){
 ctx.save();ctx.translate(x,y);ctx.scale(z,z)
 for(let j=0;j<11;j++){rect(-1500,j*32,3000,32,'#462121');rect(-1500,j*32+2,3000,29,['#9c4c28','#ac562d','#914025'][j%3]);rect(-1500,j*32+2,3000,3,'#e89448');for(let k=0;k<75;k++)rect(-500+(k*43+j*7)%1050,j*32+6+(k*17)%24,10+k%43,1,k%2?'#70322288':'#e58b4677')}
 rect(-143,2,286,154,'#742734');for(let i of [-136,-130,130,136])rect(i,3,2,147,'#f5ba66')
 for(let j=-117;j<118;j+=13)rect(j,8,6,4,'#ffcf74')
 tile(33,-196,17,89);tile(32,192,42,99);tile(26,144,61,54);tile(30,-153,63,54);tile(29,249,0,78)
 if(s.kit.includes(1)){rect(-280,-91,100,9,'#59281c');for(let i=0;i<3;i++)tile(i+6,-260+i*30,-105,35)}
 if(s.kit.includes(6))rect(-500,-290,1080,26,'#12485c')
 if(s.kit.includes(2))tile(25,221,69,44)
 if(s.flags.sign)tile(34,-194,14,39)
 if(!a){let id=s.phase===1?visit()?.id:-1;let obj=({0:30,2:32,10:31,14:33,22:8,36:32,38:34,42:32})[id];if(obj!=null)tile(obj,0,34,98,true);else if(id===6)tile(35,0,34,94);else {tile(26,0,35,93);tile(34,28,44,37)}ctx.restore();return}
 ellipse(0,64,105,14,'#2d0e1e70')
 tilt+=((a.left-a.right)*5-tilt)*.18
 let d=Math.max(-17,Math.min(17,tilt))
 rect(-5,-52,10,109,'#512122');rect(-3,-52,4,109,'#fbb545');ellipse(0,55,30,8,'#5d251c');ellipse(0,52,25,6,'#df8130')
 line(-75,-41+d,75,-41-d,'#58281b',9);line(-75,-43+d,75,-43-d,'#ffcf5f',4);ellipse(0,-42,7,7,'#ffdf89')
 for(let k of [-1,1]){
 let u=k*75,v=-k*d
 for(let l of [-1,1])line(u,-40+v,u+36*l,28+v,'#5b331e',2.4)
 ellipse(u,31+v,38,10,'#7c3b19');ellipse(u,28+v,39,9,'#ffd45c');ellipse(u,27+v,35,6,'#bf6626')
 let n=k<0?a.left:a.nominal
 if(k<0&&n&&performance.now()-anim<400&&!prefs.still){
 let t=(performance.now()-anim)/400
 for(let j=0;j<20;j++){let v1=(t*2+j*.031)%1;rect(u-20+v1*20+Math.sin(j*13)*4,v-30+v1*v1*48,3,liquid(a.x.i)?7:3,liquid(a.x.i)?'#e5b72e':'#ffe6a2')}
 }
 if(n)tile(k<0?a.x.i%30:31,u,10+v,42,k<0&&a.x.i>=30)
 ctx.fillStyle='#ffebae';ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillText(k<0&&a.b&&n?'?':n,u,56+v)
 }
 ctx.restore()
}
function draw(time){
 requestAnimationFrame(draw)
 if(document.hidden||time-last<1000/(prefs.low?30:prefs.hz)-1.5)return
 if(last)frames.push(time-last);if(frames.length>300)frames.shift();last=time
 T=prefs.still?1:time/1000;let play=sceneMode==='game'&&s.phase===1,h=mobile&&play?H*.57:H
 street(T,h)
 if(play){let z=Math.min((mobile?W:W*.59)/500,h/390),x=W*(mobile?.50:.30),y=h*.63
 visitor(visit().p,x,y+6,z*217);desk(x,y,z,s.deal)
 }else if(sceneMode==='game'&&s.phase===2){desk(W*.28,H*.8,H/470,null)}
}
