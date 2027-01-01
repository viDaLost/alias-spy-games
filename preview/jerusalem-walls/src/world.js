function cart(x,y,d,t,full){
 local(x,y,()=>{
 shadow(0,0,29,3);seg(-4,-10,35,-14,ink,4);seg(-4,-10,35,-14,'#b67749',2);
 for(let j of [-19,0,16])timber(j,-23,3,14);
 if(full){
 let a=makeSprite(art,'hearthCart',59,40,()=>{
 cutout(ink,5,28,8,7,17,3,38,3,48,8,54,28);
 cutout('#d99359',6,27,9,8,17,4,36,4,47,9,53,27);
 cutout('#ffdd96',7,22,10,8,18,4,34,4,22,7,18,19);
 for(let k=0;k<4;k++){
 let x=19+k*6;thread(x,5,x-8,8,x-6,21,'#78363b',2);
 thread(x+1,5,x-7,8,x-5,20,amber);
 }
 cutout('#975047',28,16,40,5,47,9,52,21,42,18);
 clay(42,27,1);rect(7,15,32,8,red);
 for(let j=0;j<5;j++){rect(8+j*6,16,4,4,amber);rect(9+j*6,17,2,2,red)}
 });
 draw(a,-30,-41+round(sin((t||0)/4)*.68))
 }
 for(let j=0;j<3;j++){timber(-24,-21+j*4,48,5);rect(-20+j*4,-20+j*4,15,1,'#c36e39')}
 for(let a of [-20,1,18]){timber(a,-24,3,16);rect(a,-21,3,2,honey)}
 for(let i of [-15,15]){
 disk(i,-9,10,10,ink);disk(i,-9,9,9,'#a85b37');disk(i,-9,7,7,'#402538');
 for(let s=0;s<8;s++){let a=(t||0)/9+s*PI/4;seg(i,-9,i+8*cos(a),-9+8*sin(a),'#d78d4d');rect(i+9*cos(a),-9+9*sin(a),1,1,honey)}
 disk(i,-9,3,3,'#56222c');disk(i,-9,2,2,amber);rect(i,-10,1,1,linen)}
 },d)
}
function awning(x,y,w,col,shade,phase=0){
 local(x,y,()=>{
 for(let j=0;j<w;j++){
 let t=j/w,r=sin(t*PI),h=round(2*r+1),f=round(10+5*r+sin(T*2.7+t*6+phase)*1.2),u=j%10;
 let tone=u<3?linen:u===3?amber:u===9?shade:col;
 rect(j,h,1,f,tone);rect(j,h+1,1,1,honey);
 rect(j,h+f-1,1,2+round(sin(u*PI/10)*2),u<3?amber:shade);
 rect(j,h+f-2,1,1,honey);if(u===5)rect(j,h+f,2,5,amber)
 }
 },1)
}
function climbing(g,x,y,w,len){
 for(let j=0;j<w;j+=3+round(g()*5)){
 let h=(.24+g()*.85)*len,a=x+j;
 thread(a,y,a-5,y+h/2,a+2,y+h,'#383532');
 for(let k=0;k<h;k+=2){
 let u=a+round(sin(k*.43+j)*2);
 rect(u-1,y+k,3,3,'#28443b');rect(u-3,y+k,3,2,k%6?'#5c7935':'#989c38');
 if(g()<.35)rect(u-3,y+k,2,1,honey);
 if(g()<.17)rect(u+1,y+k,2,3,'#db443a')
 }
 }
}
function fruitRows(g){
 for(let j=0;j<5;j++){let v=18+44*j;timber(v,91,5,58);rect(v,99,5,3,honey);
 thread(v,147,v-13,112,v+12,98,'#492435',4);thread(v,147,v-10,112,v+12,98,'#b26736',2)}
 for(let j=0;j<3;j++)thread(14,96+j*14,94,105+j*15,204,96+j*14,oak,2,30);
 for(let j=0;j<16;j++){
 let x=18+j*12,h=98+sin(j*3)*6;
 spray(g,x,h,10,9,laurel,true);spray(g,x,h+14,11,7,oliveLeaf,false);
 if(j%4===0)climbing(g,x,h-1,8,32);
 for(let k=0;k<2;k++){
 let y=h+g()*15+7,u=x+k*6-4;
 glyph(u,y,['..i...','dbdbdd','plpprb','rpbdpd','.bprp.','.prdb.','..br..','..dp..'],{i:'#97933c',b:'#622851',p:'#843868',r:'#bd6183',d:'#431d40',l:'#f79d85'})
 }
 }
 wares(54,149,'food');clay(162,149,1)
}
function wheatRows(g){
 for(let row=0;row<5;row++){
 let b=151-row%2,h=39-row*6;
 for(let j=0;j<74;j++){
 let x=9+g()*197,a=b-h-g()*15+sin(x*.07)*3,u=x+g()*6;
 let v=['#81502e','#9a552b','#cb7730','#ce803a','#a45a29'][row],k=g()<.26?'#ffde87':'#e5a041';
 seg(x,b,u,a,v);seg(x,b-3,x+4,b-11,k);
 for(let z=0;z<6;z++){rect(u+z*.55-z%2,a-z*1.35,2,2,z%2?v:k)}
 seg(u+3,a-7,u+5,a-11,k)
 }
 }
 for(let j=0;j<3;j++){
 let a=16+j*93;if(plates.actors)cel(221,a+7,151,1.1);
 timber(a,127,4,24);thread(a,130,a+46,146,a+93,130,'#77402a');rect(a,127,4,1,linen)
 }
}
function worksArt(t,x,y,l){
 local(x,y,()=>{
 if(t==='temple'){
 let house=makeSprite(art,'courtyard-gold',183,153,()=>{
 let g=rng(41125);c.translate(91,151);
 masonry(-68,-106,136,105,g,1);masonry(-48,-124,96,27,g);
 rect(-58,-98,116,82,'#a75238');rect(-55,-96,110,80,'#5a2535');
 cutout('#351b32',-55,-96,55,-96,55,-53,-55,-82);
 for(let j=0;j<5;j++){
 let x=-86+j*4,y=-6-j*4;rect(x,y,-2*x,6,'#a25a40');rect(x+1,y,-2*x-2,2,'#ffd991');rect(x+1,y+2,-2*x-2,2,'#df8a51');
 for(let k=0;k<8;k++)rect(x+g()*(-2*x),y+2,2,2,'#975141')
 }
 for(let d of [-1,1]){
 for(let j=0;j<2;j++){
 let x=d*(43+16*j);
 rect(x-6,-98,13,76,oak);rect(x-5,-98,10,75,'#cd8147');rect(x-4,-98,6,72,'#eeb15c');
 rect(x-3,-94,2,68,'#fff0ae');
 for(let k of [-95,-90,-31,-26]){
 rect(x-7,k,15,4,oak);rect(x-7,k,13,2,amber);rect(x-6,k,8,1,linen)
 }
 for(let k=-84;k<-32;k+=8){rect(x+2,k,1,3,'#873a31');rect(x+4,k+2,1,4,'#873a31')}
 }
 rect(d*29-3,-86,6,63,amber);rect(d*29-2,-86,1,63,linen)
 }
 for(let [w,y,h] of [[74,-101,7],[78,-109,8],[73,-115,6],[53,-127,6],[57,-134,7]]){
 rect(-w,y,w*2,h,oak);rect(-w+1,y,w*2-2,h-2,amber);rect(-w+1,y,w*2-2,2,linen);
 for(let i=0;i<2*w-3;i+=7){rect(i-w+2,y+2,3,3,'#bc623a');rect(i-w+2,y+2,1,2,linen)}
 }
 for(let i=-66;i<=66;i+=6){rect(i,-96,4,7,'#c5793d');rect(i,-96,2,5,honey)}
 rect(-30,-87,61,6,honey);rect(-27,-84,55,2,oak);
 for(let i=-21;i<=21;i++){
 let k=Math.abs(i);
 rect(i,-81,1,60,k%5===0?'#561632':k%5<3?'#a42738':'#811634');
 rect(i,-80,1,8+round(3*sin(k*.5)),k%4===0?'#ffa543':'#e25932');
 if(k===19||k===1)rect(i,-81,1,58,'#ffb249');
 if(k%4===1)rect(i,-26,2,5,honey)
 }
 for(let k=0;k<7;k++){let x=k*6-18;rect(x,-79,2,5,honey);rect(x-1,-76,4,1,honey)}
 });
 draw(house,-91,-151);
 for(let i of [-1,1]){
 let x=33*i;
 timber(x-2,-35,5,14);rect(x-6,-37,13,5,oak);rect(x-6,-37,13,2,amber);
 torch(x,-40)
 }
 }else if(t==='well'){
 for(let j of [-24,21])timber(j,-46,5,45);
 timber(-29,-47,59,5);timber(-33,-52,65,6);seg(-4,-43,-4,-27+sin(T)*8,honey);
 rect(-8,-27+sin(T)*8,10,8,oak);
 let g=rng(20);masonry(-26,-16,52,16,g);rect(-22,-17,44,2,'#337fa1');clay(29,-2,1.3)
 }else if(t==='mill'){
 let a=T*.53;el(-35,-15,17,17,oak);el(-35,-15,15,15,'#d79860');
 for(let j=0;j<10;j++){let v=a+j*PI/5;seg(-35,-15,-35+cos(v)*14,-15+sin(v)*14,'#754036',2)}
 el(-35,-15,5,5,honey);clay(-57,-2,1.3)
 }else if(t==='bake'||t==='kiln'){
 el(-44,-14,19,20,'#833c2d');el(-45,-15,17,18,'#c26536');arch(-43,0,20,23,ink);
 timber(-56,-39,18,7);torch(-44,-10);
 for(let j=0;j<9;j++){let a=(T*.26+j/9)%1;el(-49+a*10+sin(a*8)*3,-38-a*38,3+a*8,3+a*5,'#ffecce48')}
 }else if(t==='store'||t==='dry'||t==='saw'){
 for(let i=0;i<5;i++){timber(-71,-6-i*5,53-i*4,6);
 if(t==='dry')for(let j=0;j<8;j++)el(-67+j*5,-7-i*5,2,2,'#602747')}
 }else if(t==='cut'){let g=rng(154);masonry(-61,-19,43,20,g);timber(-69,-22,37,4)}
 else if(t==='post'){for(let i of [-44,-18])timber(i,-86,5,84);timber(-49,-89,48,6);flag(-33,-87,red)}
 else if(t==='market'){for(let i of [-61,-4])timber(i,-39,4,40);wares(-42,-15,'food');clay(-19,-13,1.16);
 timber(-66,-16,66,8);for(let j=0;j<16;j++)el(-61+j*3.6,-17,3,3,j%3?amber:'#904264')}
 },1)
}
function architecture(s,ghost=false){
 let p=s.job?Math.min(7,Math.floor(s.job.progress*8)):s.l?8:0,x=s.x,t=ghost?G.plan.t:s.t;
 if(stoneDistrict(s,p)||sacredCourt(s,p))return;
 x=nearPlot(s);
 if(valleySite(s,x,ghost?8:p,t,ghost))return;
 if(ghost){p=8;c.globalAlpha=.52}
 if(s.wall){
 let gate=gates.includes(s.id),newGate=gate&&plates.district&&[0,2,6,9,11].includes(s.id);
 if(newGate){
 let ready=p>=8,wide=ready?184:178,high=ready?135+6*s.l:129;
 if(p>0&&p<8)draw(wallArt(s.id,p,true,s.l),x-108,Y-148);
 if(ready)arch(x,Y-1,59,80,'#3b2538');
 if(p<4||p>=6){
 if(!ready&&p>=6)c.globalAlpha=.69;
 landmark(ready||p>=6?4:3,x,Y+1,wide,high,s.id%2===1);
 c.globalAlpha=ghost?.52:1
 }
 if(ready)for(let side of [-1,1]){
 let a=x+side*94,b=Y-32;clay(a,Y,.87);
 if(s.l>1){timber(a-4,b,6,31);rect(a-6,b,10,5,'#4e2836');torch(a,b-3)}
 }
 }else draw(wallArt(s.id,p,gate,s.l),x-108,Y-148);
 if(s.l&&gates.includes(s.id))gateLeaves(s,x);
 if(s.l)flag(x+(gates.includes(s.id)?-56:s.id%2?-75:63),Y-(newGate?135:89+s.id%4*6)-6*s.l,s.id%2?red:sea)
 }else if(!t){
 timber(x-1,Y-34,4,34);rect(x-9,Y-32,21,12,oak);rect(x,Y-31,2,9,honey);rect(x-4,Y-28,10,2,honey)
 }else{
 let compound=plates.district&&['house','bake','store','dry'].includes(t)&&p>=7;
 if(compound){
 let l=s.l||1;
 if(l>1){landmark(5,x+38,Y-8,103,88+l*9,true);flag(x+48,Y-90-l*9,red)}
 landmark(5,x-8,Y+1,125+5*l,92+l*8,t==='dry'||t==='store');
 if(l>2)landmark(2,x-63,Y,46,87);
 if(l>=3)wares(x+47,Y,'food')
 }else if(t!=='well'&&!(t==='temple'&&p>=7))draw(facade(t,p,Math.max(1,s.l),s.id),x-84,Y-126);
 if(p>=7){
 worksArt(t,x,Y,s.l);
 if(!compound&&['market','bake','store','dry','house','cut'].includes(t)){
 let l=Math.max(1,s.l),a=x+(t==='market'?-66:-22),b=t==='market'?Y-47:Y-41-8*(l-1);
 awning(a,b,t==='market'?70:51,s.id%2?sea:red,s.id%2?'#164761':'#84243c',s.id)
 }
 }
 if(p===0&&t==='temple'){timber(x-13,Y-12,26,12);torch(x,Y-15)}
 if(s.job&&!s.job.delivered&&!s.job.cleared)for(let k=0;k<4;k++)pebble(x+32+k*7,Y,6)
 }
 if(ghost)c.globalAlpha=1
}
function limestone(g,clayPit){
 let [face,rim,edge,shadow,crack]=clayPit?['#c15839','#ff9e4b','#f17c38','#842e30','#5e2836']:['#b56b58','#ffce83','#e29157','#744353','#502f43'];
 for(let j=0;j<3;j++){
 let x=4+j*9;
 while(x<210-j*8){
 let w=round(14+g()*28),h=round((.68+g()*.3)*(28+Math.abs(x-109)*.71)*(1-.25*j)),y=147-h;
 let v=round(g()*6+3),d=round(g()*6+9);
 cutout(crack,x-8,148,x-3,y+d,x+6,y-2,x+w,y+2,x+w+6,150);
 cutout(shadow,x-6,146,x,y+12,x+6,y,x+w,y+2,x+w+6,148);
 cutout(face,x-6,146,x,y+12,x+6,y,x+w-v,y+4,x+w-v+3,y+21,x+w-v-5,147);
 cutout(edge,x-3,y+29,x,y+12,x+6,y,x+w-v,y+3,x+w-v-3,y+9,x+5,y+9);
 cutout(rim,x-1,y+13,x+6,y,x+w,y+2,x+w-v+2,y+5,x+6,y+4);
 for(let k=0;k<4;k++){
 let a=y+8+g()*(h-9);
 seg(x,a,x+w-v-3,a+2,shadow);seg(x+w-v-3,a+2,x+w,a,crack);
 rect(x+g()*6,a+2,w*.36,2,edge)
 }
 if(x>28&&x<187&&g()>.35){spray(g,x+10,y-2,9,6,oliveLeaf,false);climbing(g,x,y,15,12)}
 x+=w-4
 }
 }
}
function countryArt(s){
 const x=s.x,t=s.t;
 if(t==='family'&&s.done||t==='rubble'&&G.salvaged)return;
 if(terraceWork(s)||countryPlate(s))return;
 let b=makeSprite(art,'outside'+s.id,222,158,()=>{
 let g=rng(129754+s.id);
 if(t==='rubble'){for(let i=0;i<20;i++)pebble(76+g()*70,150-g()*12,5+g()*12,1);timber(63,143,72,5)}else if(t==='quarry'||t==='clay'||t==='spring'){
 limestone(g,t==='clay');
 for(let i=0;i<23;i++)pebble(10+g()*192,147,g()*15+4,t==='clay')
 }else if(t==='field'){
 wheatRows(g)
 }else if(t==='vine'){
 fruitRows(g)
 }else if(t==='salvage'||t==='forest'||t==='olive'){
 for(let j=0;j<3;j++)leafTree(50+j*60,149,1,74+j*90+s.id);
 if(t==='salvage'||t==='forest')for(let j=0;j<6;j++){let v=55+j*4,z=144-j*8;timber(v,z,111-j*7,8);disk(v,z+4,4,4,oak);disk(v,z+4,3,3,amber);rect(v-1,z+3,2,2,oak);rect(v+11,z,29,1,amber)}
 }else if(t==='family'){
 if(!plates.district)leafTree(45,148,1,5474+s.id);
 for(let i=0;i<12;i++){let z=i*PI/6;pebble(113+cos(z)*14,149+sin(z)*3,3)}
 }
 });
 draw(b,x-111,Y-151);
 if(t==='field')for(let j=0;j<30;j++){let xx=x-95+j*6.4,yy=Y-22-sin(j*2.6)*7,z=sin(T*2+j*.25)*3;seg(xx,Y,xx+z,yy,'#eca548');seg(xx+z,yy,xx+4+z,yy-7,honey,2)}
 if(t==='family'){
 if(G.esc?.id===s.id)return;
 if(plates.actors){
 cel(208,x,Y+1,1.05);cel(framesOf(192,8,9),x,Y-3,1.85);
 for(let i=0;i<6;i++){let p=(T*.66+i*.16)%1;rect(x+sin(i+p*5)*p*9,Y-12-19*p,1,1,amber)}
 glow(x,Y-14,37+sin(T*8)*3,'#ff912a90')
 }else torch(x,Y-12);
 if(s.x<0||s.x>2000)cart(x+75,Y,1,0,true);
 else{wares(x+62,Y,'wood');wares(x+70,Y-10,'food');clay(x+85,Y)}
 clay(x+26,Y,.88);
 if(plates.actors){cel(219,x+64,Y-2);cel(221,x+66,Y-9);cel(217,x-65,Y-3,1.24)}
 for(let i=0;i<8;i++){let a=(T*.34+i/8)%1;el(x+16*a+sin(a*5)*4,Y-20-a*65,3+6*a,2+9*a,'#f8d2b03a')}
 for(let j=0;j<18;j++){let d=x<0?1:-1;rect(x+d*(85+j*6),Y+9,4,1,oak);rect(x+d*(87+j*6),Y+14,4,1,oak)}
 }
 if(t==='spring'){
 disk(x,Y-2,66,6,'#1c5660');disk(x,Y-3,58,4,'#308485');
 arch(x,Y-10,23,24,'#382b3e');
 for(let i=0;i<12;i++){
 let h=(i*.39+T*1.38)%1,a=x+i-6;
 rect(a,Y-23,1,20,i%3?'#3f827d':'#5bc7ba');rect(a,Y-23+17*h,1,4,linen);
 rect(a+cos(i)*8*h,Y-4-4*sin(h*PI),2,2,honey)
 }
 for(let j=0;j<9;j++)rect(x-45+j*10+sin(T+j)*6,Y+j%3-2,6,1,'#93ecdb')
 }
}
function citizen(a,x,y,act=a.act){
 if(a.traveller!=null){
  if(a.traveller<2&&!a.role&&valleySheets.hands){
   a={...a,name:localName(a.i),role:'free',arriving:true,act:'listen'}
  }
  if((a.traveller>1||!valleySheets.hands)&&immigrant(a,x,y))return
 }
 if(a.role==='cart'||a.pack&&G.carriage>0&&a.role==='carry'){
  cart(x-a.dir*34,y,a.dir,a.stride,!!a.pack);
  if(guildPerson({...a,pack:'',towing:true},x,y,act))return
 }else if(guildPerson(a,x,y,act))return;
 if(valleySheets.hammer&&act==='hammer'&&!a.moving&&!a.pack&&(a.task?.type||a.workType||a.role)!=='saw')return stoneMason(a,x,y);
 let v={...a,x,act},p={age:a.age,role:a.i%2?'Мать':'Отец',color:a.color};
 if(a.role==='cart'||a.pack&&G.carriage>0&&a.role==='carry'){cart(x-a.dir*34,y,a.dir,a.stride,!!a.pack);v.pack=''}
 roadPerson(v,p,y);
 if(a.role==='guard'){
 seg(x+a.dir*11,y-42,x+a.dir*11,y-1,oak,2);el(x+a.dir*8,y-15,7,10,'#61312e');el(x+a.dir*8,y-15,6,8,amber);el(x+a.dir*8,y-15,4,6,sea)
 }
}
function noteAt(text,x,y){
 c.save();c.font='bold 10px sans-serif';c.textAlign='center';let width=c.measureText(text).width+14;
 rect(x-width/2,y-13,width,17,'#171330e8');rect(x-width/2,y-13,width,1,amber);c.fillStyle=linen;c.fillText(text,x,y-1);c.restore()
}
function onStreet(a){return !(a.goal==='Укрывается дома'&&!a.moving)&&!(G.nightTrip>=0&&!a.moving)&&!(a.goal==='Ночной отдых'&&!a.moving&&a.i%3)}
// Keep presentation state outside of game saves, including interpolation of stance feet.
const previous=new WeakMap();
let fraction=1;
function remember(o){
 let p=previous.get(o);if(!p)previous.set(o,p={feet:[]});
 p.x=o.x;p.laneY=o.laneY;p.cam=o.cam;p.dir=o.dir;p.cycle=o.cycle;
 if(o.feet)for(let i=0;i<4;i++){let f=p.feet[i]??={};f.dx=o.feet[i].dx;f.lift=o.feet[i].lift}
}
function atFrame(o,k='x'){
 let a=previous.get(o)?.[k];return fraction>=1||!Number.isFinite(a)||Math.abs(o[k]-a)>10?o[k]:a+(o[k]-a)*fraction
}
function frameMount(r){
 let p=previous.get(r);
 if(!p||fraction>=1||p.dir!==r.dir||!r.feet||!p.feet[3])return r;
 let cycle=((p.cycle??r.cycle)+((1+r.cycle-(p.cycle??r.cycle))%1)*fraction)%1;
 return {...r,cycle,feet:r.feet.map((f,i)=>({...f,dx:p.feet[i].dx+(f.dx-p.feet[i].dx)*fraction,lift:p.feet[i].lift+(f.lift-p.feet[i].lift)*fraction}))}
}
function streetFeet(a){return Y+(Number.isFinite(a.laneY)?atFrame(a,'laneY'):a.traveller!=null?0:4)}
function pickResident(x,y){
 let chosen=null,best=Infinity;
 for(let a of G.people){
  if(!onStreet(a))continue;
  const dx=Math.abs(atFrame(a)-x),up=streetFeet(a)-y;
  const height=a.age<14?33:a.act==='sit'?38:46;
  if(dx>13||up< -3||up>height+3)continue;
  let score=dx+Math.abs(up-height*.5)*.24-(a.laneY||0)*.05;
  if(score<best){best=score;chosen=a}
 }
 return chosen
}
function drawCrowd(left,right){
 let people=G.people.filter(a=>a.x>=left-96&&a.x<=right+96&&onStreet(a));
 let e=G.esc;
 for(let s of G.country.filter(s=>s.t==='family'&&unlocked(s)&&!s.done&&s.x>left-108&&s.x<right+108&&s.id!==e?.id)){
 for(let i=0;i<4;i++)people.push({traveller:i,i:G.people.length+i,x:caravanLine(s,i),dir:s.x<0?1:-1,act:i===1?'listen':'sit',age:[47,34,8,66][i],color:paints[6-i]})
 }
 if(e)for(let i=0;i<4;i++)people.push({...e.members?.[i],laneY:e.members?.[i]?.laneY==null?0:atFrame(e.members[i],'laneY'),traveller:i,i:G.people.length+i,x:e.members?.[i]?atFrame(e.members[i]):e.x-22*i*e.dir,age:[47,34,8,66][i],act:'listen',color:paints[6-i]});
 let labels=[];
 for(let a of people.sort((a,b)=>streetFeet(a)-streetFeet(b)||a.i-b.i)){
 if(watchSeat&&a===observer())continue;
 let y=streetFeet(a);
 citizen(a,atFrame(a),y);
 if(!watchSeat&&!G.alert&&a.until>G.time&&!(a.after>G.time)&&labels.every(x=>Math.abs(a.x-x)>112)&&Math.abs(a.x-G.r.x)>43){labels.push(a.x);noteAt(a.words,a.x,y-48)}
 }
 if(G.table&&!(observer()&&atTable(observer()))&&G.table.x>=left-88&&G.table.x<right+88)sharedBoard(G.table);
 if(G.alert){
 let a=G.alert,u=raidDistance(a),stride=a.retreat?(u-a.withdraw):((a.first?163:315)-u),heading=a.retreat?a.side:-a.side;
 let x=a.x+a.side*u;
 if(x>left-190&&x<right+190){
 for(let j=[3,5,4][a.kind];j>=0;j--){
 let flank=a.kind===1?26:a.kind===2?31:28;
 let px=x+a.side*j*flank,py=Y+6-j%2*7;
 let moving=a.retreat||Math.abs(u-73)>.05;
 // Last files turn away first. Each raises or lowers a shield to his own rhythm.
 let turn=a.retreat&&5-a.time<(6-j)*.059;
 let look=turn?-heading:heading;
 let beat=stride/36*PI*2+j*1.87;
 let z=moving?-round(1.7*Math.abs(sin(beat))):round(.64*sin(2.8*T+j));
 citizen({i:8+j,role:j%2?'chief':'build',face:[4,9,6,8,3,5][j],color:['#962832','#653151','#923942','#733446'][j%4],age:31,dir:look,stride:stride+j*10.7,moving,act:'brace'},px,py);
 local(px,py+z,()=>{
 glyph(-7,-45,['.....aaah...','....aahbb...','...hbbbmmb..','..hhmmmmmmb.','.hmmmbllblmb','immmblblblmmi','ibmmlmlmblmmi','iaaaaaaaaaaai','ibrrrhrrrrrbi','.bbbhbb..bi.'],{i:ink,a:amber,h:honey,b:'#6e2636',m:'#853540',l:'#d84335',r:'#ef4737'});
 for(let k=0;k<8;k++)rect(-6-k,-34+k+sin(k*.59+T*7+j)*1.5,2,4,'#c42837');
 if(j===1){
 timber(-9,-70,3,68);rect(-9,-70,3,2,honey);
 for(let k=0;k<30;k++){let yy=-67+sin(k*.29+T*4)*2;
 rect(-8-k,yy,1,16-k%3,k%8===0?'#971630':'#d92f39');rect(-8-k,yy+1,1,1,'#ffb554');if(k>6&&k<18)rect(-8-k,yy+3+Math.abs(k-12),1,2,honey)}
 }else{seg(12,-4,9,-45,oak,2);rect(9,-45,2,3,amber)}
 let front=a.kind===1?'#704275':a.kind===2?'#704041':'#932539';
 let raise=moving?round(sin(beat))-1:round(-5-2*sin(T*2+j));
 local(0,raise,()=>{
 disk(8,-16,10,12,ink);disk(8,-16,9,11,'#cc814c');disk(8,-16,7,9,front);
 for(let k=0;k<12;k++){let a=PI*k/6;rect(8+8*cos(a),-16+10*sin(a),1,1,honey)}
 poly('#ffbf64',3,-16,8,-22,13,-16,8,-10);el(8,-16,3,4,'#492139');rect(7,-18,2,2,honey);
 });
 if(moving){let f=(T*1.7+j*.13)%1;el(-10-f*16,-3-f*9,2+f*7,1+f*3,'#ffbb6b49')}
 },look)
 }
 noteAt(a.retreat?'Отступают':['Чужой отряд','Гонцы у дороги','Отряд у пролома'][a.kind],clamp(x,left+48,right-48),Y-84)
 }
 }
}
function festival(cam){
 let t=Math.min(1,G.parade/13);
 for(let sign of [-1,1])for(let i=0;i<7;i++){
 let x=22+sign*(354-t*333+i*24);
 citizen({i,age:30,role:Object.keys(uniform)[(i+(sign===1?5:0))%12],face:(i+(sign===1?5:0))%12,color:paints[i],moving:t<1,stride:t*333+i*7,dir:-sign,act:'listen'},x,Y+9+i%2*5);
 if(i%3===0)flag(x,Y-37,sign<0?red:sea)
 }
}
// Cache the street when stationary, refreshing moving foliage and fabric
// at their own cadence. Changes to a worksite or a gate invalidate it immediately.
let backplate;
function backLayer(camera,paint){
 let signature=[G.day,G.era,G.level,G.salvaged,G.esc?.id,G.plan?.t,G.plan?.id,G.relief,
 ...G.walls.map(s=>s.l*100+round((s.open||0)*16)+20*Math.floor((s.job?.progress||0)*8)),
 ...G.plots.map(s=>s.t+s.l+'-'+Math.floor((s.job?.progress||0)*8)),G.families].join('/');
 let out=c,b=backplate;
 let changed=!b||b.game!==G||b.w!==W||b.h!==H;
 if(!changed&&b.x===camera&&b.signature===signature&&T>=b.last&&T-b.last<.09&&Math.abs(G.hour-b.hour)<.1){
 draw(b.image,0,0);return
 }
 if(changed){
 let image=document.createElement('canvas');image.width=W;image.height=H;
 b=backplate={game:G,w:W,h:H,image,ctx:image.getContext('2d',{alpha:false,willReadFrequently:true})};
 }
 if(Math.abs(G.r.v)>3&&!G.parade){b.last=-1;paint();return}
 c=b.ctx;c.imageSmoothingEnabled=false;
 try{paint()}finally{c=out}
 b.last=T;b.x=camera;b.signature=signature;b.hour=G.hour;draw(b.image,0,0)
}
function paint(ctx,w,h){
 c=ctx;W=w;H=h;Y=round(H*(H>W?.597:.635));T=G.time+(G.parade||0);
 let camera=round(streetCamera()),left=camera-Math.floor(W/2),right=left+W;
 c.imageSmoothingEnabled=false;
 backLayer(camera,()=>{
 horizon(camera);streetGround(left);
 local(-left,0,()=>{
 let visible=s=>s.x>left-176&&s.x<right+176;
 treesOnRoad(left,right);
 for(let w of G.walls)if(visible(w))architecture(w);
 for(let s of G.plots)if(visible(s)){
 if(!plates.district&&s.id%3===2&&!(G.walls[s.id].l&&gates.includes(s.id)&&!s.t))draw(makeSprite(art,'olive'+s.id,136,135,()=>leafTree(68,131,1.02,189+s.id)),s.x-147,Y-134);
 if(s.id!==0||s.t||G.plan?.id===s.id||G.level>=2)architecture(s,!!G.plan&&G.plan.id===s.id)
 }
 for(let s of G.country.filter(visible))if(unlocked(s))countryArt(s);
 for(let s of G.walls)if(gates.includes(s.id)&&!s.l&&visible(s)&&s.id!==0&&!G.plots[s.id].l){
 let x=s.x+(s.id%2?46:-50),top=Y-(plates.district&&[0,2,6,9,11].includes(s.id)?126:89);
 if(valleySheets.quarter){x=s.x+districtPlan[s.id][3]+(s.id%2?1:-1)*57;top=Y-89}
 timber(x,top-15,3,32);
 for(let k=0;k<26;k++){
 let y=top-13+round(2*sin(k*.24+T*3.1)+k*.18),len=18-k*.3+(k%7===1?4:0);
 rect(x-k,y,1,len,k%6?'#973842':'#c05139');rect(x-k,y+2,1,1,'#fdac54');if(k%3)rect(x-k,y+len-2,1,2+sin(k*3+T*6)*2,red)
 }
 }
 if(!G.era&&G.salvaged&&left<-935&&right>-996){
 let p=-951;timber(p-20,Y-12,44,5);for(let i of [-16,13])timber(p+i,Y-9,5,10);
 for(let k=0;k<3;k++){rect(p-10+k*13,Y-19,12,8,'#be8770');rect(p-10+k*13,Y-19,12,2,linen)}
 }
 if(G.level>=4&&left<-2220)poorYard(-2310);
 for(let s of G.plots.filter(visible))if(s.l){
 for(let side of [-1,1]){
 let a=s.x+side*45,b=Y-44-8*s.l;
 if(s.t!=='well'&&s.t!=='temple'&&!valleyHas(s.t)){seg(a,b,a+side*24,b-9,oak);for(let j=1;j<5;j++){let z=a+side*j*4;rect(z,b-j,3,4+sin(T*2+j)*2,j%2?honey:red)}}
 }
 }
 for(let x of [roadMin-40,roadMax+40])if(Math.abs(x-camera)<W)for(let j=0;j<8;j++)pebble(x+Math.sign(x)*j*12,Y-j*3,28+j*4,1)
 });
 atmosphere();
 if(twilight>.05){let x=W*.62-camera*.026+sun*W*.15;
 c.globalAlpha=twilight*.72;glow(x,Y*.53,130,'#ffa435bd');
 for(let i=0;i<7;i++){let a=x-40+i*15;poly('#fff1aa1f',a,Y*.45,a+3,Y*.45,a+sun*97+21,Y+14,a+sun*97,Y+14)}
 c.globalAlpha=1}
 });
 swifts(camera);
 local(-left,0,()=>{
 for(let s of G.plots){
 if(s.x<left-80||s.x>right+80)continue;
 if(s.l&&plates.actors){
 if(s.t==='well'||s.t==='house'){cel(220,s.x-52,Y+1,1.1);cel(218,s.x+61,Y+1,.89)}
 if(s.t==='store'||s.t==='market'){cel(219,s.x-46,Y+1,1.25);cel(221,s.x-61,Y,.94)}
 }
 if(s.l&&light<.77&&!valleyHas(s.t)){let x=s.x;glow(x-9,Y-23,57,'#ff912a88');torch(x-14,Y-23);
 if(s.t!=='well'&&s.t!=='temple')for(let z of [-36,18]){rect(x+z-3,Y-29-8*Math.max(1,s.l),6,9,amber);glow(x+z,Y-28-8*s.l,22,'#ffab3e88')}}
 }
 for(let w of G.walls.filter(w=>w.l&&Math.abs(w.x-camera)<W*.6)){
 if(!valleySheets.quarter&&light<.8&&w.id!==0){if(plates.district&&[0,2,6,9,11].includes(w.id))for(let side of [-1,1])torch(w.x+56*side,Y-46-w.l*2);else torch(w.x-55,Y-82-w.id%4*6)}
 }
 districtMotion(left,right);districtLights(left,right);lanternPools(left,right);
 for(let s of projects()){
 let v=s.job.progress;rect(s.x-23,Y-104,46,5,ink);rect(s.x-22,Y-103,44*v,3,honey)
 }
 laneDetails(left,right);
 if(G.parade){festival(camera);return}
 let a=G.alert;if(a){
 if(a.actions.includes(1)&&!a.retreat&&G.walls.some(w=>w.l&&Math.abs(w.x-a.x)<110&&w.open<.1)){timber(a.x-26,Y-37,52,5);for(let dx of [-17,14])rect(a.x+dx,Y-39,4,9,ink)}
 if(a.actions.includes(2))for(let j of [-1,1])torch(a.x+j*50,Y-88);
 if(a.actions.includes(3))for(let j=-3;j<=3;j++)timber(a.x+j*10,Y-18,7,18)
 }
 livingStreet(left,right);
 for(let i of [1,3,6,9,10])if(G.plots[i].l&&(!plates.actors||!(i%2))&&Math.abs(G.plots[i].x-camera)<W*.65)smallLife(G.plots[i].x-58,Y+8,i);
 if(G.level>=4&&left<-2030)smallLife(-2160,Y+8,4);
 roadScenery(left,right);
 drawCrowd(left,right);
 const focus=observer();
 if(!focus)donkey(frameMount(G.r),atFrame(G.r),Y+14);
 else{
  // At close range the camera looks past the rider. Do not mask the
  // volunteer or their partner. Their world-space positions are unchanged.
  const x=atFrame(focus),y=streetFeet(focus);
  let d=Math.abs(x-atFrame(G.r));
  if(focus.relay)d=Math.min(d,Math.abs(atFrame(G.people[focus.relay.mason])-atFrame(G.r)));
  const visibility=clamp((d-48)/36,0,1);
  if(visibility>0&&Math.abs(G.r.x-camera)<W/2+68){
   c.save();c.globalAlpha=visibility;donkey(frameMount(G.r),atFrame(G.r),Y+14);c.restore()
  }
  el(x,y,13,2,'#ffdf735a');citizen(focus,x,y);
  if(G.table&&atTable(focus))sharedBoard(G.table)
 }
 if(G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47)&&!G.task){
 let x=G.r.x+38*G.r.dir,dt=G.time-G.strike.t;
 citizen({i:0,age:39,workType:'cut',striking:dt/.51,contact:dt,color:G.era?sea:red,dir:G.r.dir,stride:0,moving:false,act:'hammer'},x,Y+9);
 for(let i=0;i<8;i++)rect(x+G.r.dir*14+cos(i*13)*dt*51,Y-7-sin(dt*6.1)*(6+i*1.7),2,2,honey)
 }
 if(light<.8)rect(left,0,W,Y+36,'#1420551c');
 streetLight(left,right);
 if(G.task){let x=G.r.x+G.r.dir*41,y=Y+7;
 citizen({i:0,age:39,role:({cut:'cut',quarry:'cut',forest:'saw',field:'farm',spring:'carry',clay:'kiln',rubble:'build',well:'carry',olive:'vine',dry:'vine',salvage:'saw'})[G.task.type]||G.task.type,face:G.era?6:9,workType:G.task.type,color:G.era?sea:red,dir:G.r.dir,stride:0,moving:false,act:['cut','saw','quarry'].includes(G.task.type)?'hammer':['well','spring'].includes(G.task.type)?'pour':['bake','mill','kiln'].includes(G.task.type)?'weave':'bend'},x,y)}
 if(G.task||G.haul){let y=Y-54;rect(G.r.x-18,y,35,4,ink);rect(G.r.x-17,y+1,G.task?33*(1-G.task.t/1.55):33,2,honey)}
 });
 waterLine(camera);closeBank(camera);
 local(-left,0,()=>{
 if(!G.parade&&!G.title&&!watchSeat&&!G.stroll){
 let q=streetOrder(command()),x=q.x??G.r.x,y=Y-79+sin(T*3)*3;
 roadSigns(left,right,q);
 if(q.road!=null)y=roadSignY(q.road)-24;
 if(q.road!=null&&q.cost&&at(x,45)&&!G.r.v){
 let [k,v]=Object.entries(q.cost)[0];let sx=x+21,sy=roadSignY(q.road);
 for(let n=0;n<v;n++){
 let b=sx+n*11;
 if(k==='coin')coinSprite(b,sy,1.56);
 else if(k==='wood'){seg(b-4,sy+4,b+2,sy-5,ink,5);seg(b-3,sy+4,b+3,sy-5,amber,3)}
 else{el(b,sy,5,6,oak);rect(b-2,sy-6,4,8,k==='oil'?'#9bad35':honey)}
 }
 }
 if(!G.task&&q.x!=null&&at(x,66)&&Math.abs(G.r.v)<20)worldPrice(q,x,Y-96);
 if(x>left+3&&x<right-3){glow(x,y,19,'#ffca4e9a');poly(ink,x-8,y-6,x+8,y-6,x,y+5);poly(honey,x-6,y-5,x+6,y-5,x,y+3);rect(x-1,y-12,3,5,linen)}
 }
 });
 if(G.parade)for(let j=0;j<140;j++){let x=(j*237+sin(T*3+j)*16)%W,y=(T*29+156*j)%Y;rect(x,y,2,2,j%2?honey:'#fffacb')}
}
function smallLife(x,y,id){
 let walkT=sin(T*.64+id),dir=cos(T*.64+id)>0?1:-1;
 local(x+22*walkT,y,()=>{
 shadow(0,0,9,2);
 const m={i:ink,h:'#8c4334',j:'#a35030',k:'#50313a',r:'#bd3330',l:linen,w:'#ffe5a7',p:'#d6a574',t:'#b97a4e',a:amber,b:'#233240',c:'#347275'};
 if(id%2){
 let peck=round(Math.max(0,sin(T*2.7+id)-.57)*15);
 let b=round(sin(walkT*8)*1.5);
 for(let j of [-2,2]){seg(j,-5,j+b*j/2,0,amber);rect(j+b*j/2,-1,3,1,amber)}
 glyph(-12,-14,['..bbb..','ibccbi..','bibbkcbi.','..ibjhjipwwpjj','...ikkhppwwllwpw','....ibhttppwlllpw','.....ijjhhhtpwppw','......kjjjjtpppp','.......kkjjjttt','.........ikkki.'],m);
 glyph(2+round(peck*.46),-17+peck,['...r.r.','..rrrrr.','..pwwww.','.pwllilaa','tpwllwala','tpwpppr.','tppwprr','pwwp..r'],m)
 }else{
 let bob=round(2*sin(T*2+id)),graze=round(Math.max(0,sin(T*1.72)-.58)*28);
 for(let j=0;j<4;j++){
 let a=j<2?-6:4,step=sin(walkT*6+j*3)*2;
 seg(a,-7,a+step,-1,j%2?'#b47241':oak,2);rect(a+step,-2,3,2,ink)
 }
 seg(-8,-11,-13,-15+sin(T*7)*2,linen,2);
 glyph(-11,-17,['..iikkkii...','..tthjjhpwwwwwpwwwllwp','..thhjjpwllwwwwwwllwwp','.itttppwwwwwwwwwlllwp.','.ippwppwwwwwwwwwwlwwp.','.kppwppwwpwwwwwwwwppk.','..ktppptppwwpppwwppti.','..ktptppppptpptttpti..','...ktpthktppttthtpki..','...kttiikkkkki..kti...','...iti..........kpi...'],m);
 seg(5,-13,8+graze*.42,-19+graze+bob,honey,5);
 local(11+graze*.45,-17+graze+bob,()=>{
 glyph(-7,-9,['ihh..ihh...','.ikhh..ik..','...ikh..kk.','..ppwwwwww.','ihhttppwlll','kthhkpwliwl','...htpwllwlp.','...rrrpppppjk','....arwwppwk.','....a..kppt.','.......kt....'],m)
 })
 }
 },dir)
}
function poorYard(x){
 let b=makeSprite(art,'poor'+!!G.relief,136,104,()=>{
 if(G.relief){let g=rng(9812);masonry(25,51,86,49,g);arch(69,100,24,39,ink);timber(19,46,99,7);for(let z=0;z<6;z++)clay(20+z*9,99,.75)}
 else for(let j=0;j<11;j++){pebble(j*10+12,98,8+sin(j)*4);seg(36,65,56,95,oak,5)}
 });
 draw(b,x-68,Y-101);if(G.relief)flag(x,Y-52,sea)
}

// Low reeds, thorns and illuminated shallows move faster than the road.
function closeBank(cam){
 let u=round(cam*1.22)-Math.floor(W/2);
 for(let i=Math.floor((u-91)/143);i<=Math.ceil((u+W+90)/143);i++){
 let k=((i%13)+13)%13;
 if(k===2||k===5||k===8||k===12)continue;
 let x=143*i-u;
 if(plates.actors&&k%2===1){
 c.globalAlpha=night?.31:.72;cel(209+k%5,x+18,H-2,1.18,k%3?1:-1);c.globalAlpha=1
 }
 let fg=makeSprite(art,'reeds'+k,186,98,()=>{
 let g=rng(64391+127*k);
 for(let j=0;j<14;j++){
 let a=10+g()*135,l=(4+g()*11)*Math.sin(a/186*PI);
 cutout('#0a1828',a,98,a+5,95-l,a+17,95-l,a+32,98);rect(a+6,95-l,10,1,'#505044')
 }
 for(let j=0;j<62;j++){
 let a=6+g()*172,t=1-Math.abs(90-a)/90,b=96-7*t;
 let l=(4+g()*33)*t*(k%2?1.26:.85),z=(a-90)*.18+g()*11-5;
 let d=j%2?'#132932':'#0e2032';
 rect(a-3,b,9,98-b,'#0c192c');
 thread(a,b,a+z*.37,b-l,a+z,b-l,d,2);
 if(j%4===0){
 let q=a+z,v=b-l;
 for(let h of [-1,1]){seg(q,v,q+4*h,v+3,'#213d35',2);seg(q,v-3,q+7*h,v,'#44553c',2)}
 if(k%2===1){
 rect(q-3,v-5,6,3,'#892d38');rect(q-2,v-5,2,2,'#ee5135');rect(q+1,v-6,2,3,'#ec7336');rect(q+3,v-6,1,1,'#ffb942')
 }else{seg(q,v,q+1,v-7,'#724434',3);rect(q+2,v-7,1,4,amber)}
 }
 for(let side of [-1,1])cutout(j%3===0?'#23393a':d,a,b+3,a-2,b-l*.33,a+side*13,b-l*.61,a+side*5,b-l*.3,a+2,b+2)
 }
 for(let j=0;j<5;j++){
 let a=37+j*20,v=82+g()*11;
 for(let d of [-1,1])for(let n=0;n<3;n++)cutout(n===2?'#0c172d':'#162936',a,v+7,a+d*(6+n*4),v-5,a+d*(6+n*10),v-22+n*7,a+d*(8+n*4),v,a+2,v+7)
 }
 });
 c.globalAlpha=night?.78:1;draw(fg,x-93,H-96);c.globalAlpha=1;
 if(!prefs.reduce)for(let j=0;j<8;j++){
 let a=x-36+j*10,b=H-22-k%2*13+sin(j*3.1)*8,s=round(sin(T*1.7+j*.33)*5),v=a+s;
 thread(a,H-11,a,b+7,v,b,'#121e2c',2,5);
 seg(v,b,v+s*.5,b-8,'#202730',2);rect(v+s*.5,b-8,1,4,night?'#55547e':'#bd803a');
 if(k%2===1&&j%2===0&&light<.51){let t=sin(T*1.23+j+x*.003);if(t>.1){
 let X=v+cos(T+j)*19,V=b-14+t*13;glow(X,V,7,'#fff7894f');rect(X,V,1,1,honey)
 }}
 }
 }
}
function swifts(camera){
 if(night||prefs.reduce)return;
 for(let j=0;j<7;j++){
 let span=W+200,offset=j*19+sin(j*33)*12;
 let x=round(W+103-((T*19+offset+.175*camera+span*4)%span));
 let y=round(Y*.33+sin(T*.65+j*.25)*7+cos(j*12.23)*6);
 let phase=sin(T*8+j*4.55),z=sin(T*.87+j*3)<-.36?1:round(3*phase);
 if(plates.actors&&j%3===1){cel(framesOf(145,6,15,T+j),x,y,1.4,-1);continue}
 let k=twilight?'#602c46':'#39324a';
 rect(x-2,y,4,1,k);seg(x,y,x-4,y-z,k);seg(x-4,y-z,x-6,y-z+1,k);
 seg(x,y,x+3,y-z,k);seg(x+3,y-z,x+5,y-z+2,k);rect(x+1,y+1,2,1,k)
 }
}
function laneDetails(left,right){
 for(let i=Math.floor((left-140)/124);i<=Math.ceil((right+140)/124);i++){
 let x=i*124,y=Y+26,k=Math.abs(i)%7;
 let img=makeSprite(art,'border'+k,133,33,()=>{
 let g=rng(89314+k*7);
 for(let j=0;j<69;j++){
 let a=g()*126,b=26-g()*3,l=1+g()**2*9;seg(a,b,a+2-g()*5,b-l,j%2?'#4b3835':'#756339');
 if(j%4===0)rect(a,b-l,2,1,amber)
 }
 for(let j=0;j<7;j++)pebble(g()*123,28,2+g()*4,1)
 });
 c.globalAlpha=.36+.64*light;draw(img,x-3,y-23);c.globalAlpha=1;
 for(let j=0;j<7;j++){let z=x+3+j*3;seg(z,y,z+sin(T*2+j*.2)*2,y-6-j%4,night?'#474036':'#a57836')}
 if(!prefs.reduce){
 let p=(T*.23+k*.193)%1,xx=x+p*33+sin(p*9)*6;
 if(i%2===0){rect(xx,Y-74+p*79,3,1,amber);rect(xx+sin(p*18),Y-75+p*79,1,1,honey)}
 if(light<.64)for(let j=0;j<3;j++){let a=x+j*37+sin(T+j)*8,b=Y-8+sin(T*.77+j)*10;
 if(sin(T*2+i+j)>0){glow(a,b,6,'#ffe94c6a');rect(a,b,1,1,honey)}}
 }
 if(plates.actors&&k%3===0)cel(214+Math.abs(i)%3,x+40,y+3,.6);
 if((k===3||k===1)&&!night&&!prefs.reduce){
 let t=clamp(1-Math.abs(G.r.x-x)/124,0,1);
 if(plates.actors){
 let lift=G.reactions?.['b'+x],dir=lift?.dir||(i%2?1:-1);
 for(let j=0;j<(k===1?2:1);j++){
 let age=lift?T-lift.t-.13*j:-1,v=T+j*.33+Math.abs(i)*.27;
 let p=clamp((age-.19)/(2.3+j*.24),0,1),dx=dir*p*(112+j*15),dy=-(56+j*21)*sin(p*PI);
 let flight=p>0&&p<1,stand=([0,0,0,1,2,2,1,0,3,3,0,0])[Math.floor(v*4)%12];
 let id=k===1?(flight?framesOf(132,4,12,v):age>0&&age<.2?140+Math.floor(age*25):136+stand):(flight?framesOf(124,4,11,v):128+stand);
 cel(id,x+dx+j*18,Y+7+dy,k===1?1.26:1,dir);
 if(k===1&&j===0)cel(151+stand,x+26,Y+9,1.46,dir)
 }
 continue
 }
 for(let j=0;j<3;j++){
 let a=x+j*12+sin(i)*t*68,b=Y-1-t*(68+j*12);
 let f=t?round(sin(T*12+j)*3):0;
 rect(a-2,b-3,6,3,'#493044');rect(a+2,b-5,3,3,'#674454');rect(a+4,b-4,2,1,honey);
 seg(a,b-2,a-4,b-3-f,'#f8cb88',2)
 }
 }
 }
 for(let s of projects()){
 if(!s.job.delivered||s.x<left-112||s.x>right+112)continue;
 let f=s.job.progress,yy=Y-12-f*66,xx=s.x-30;
 timber(xx-21,Y-75,4,73);timber(xx-24,Y-76,32,4);seg(xx-19,Y-55,xx+2,Y-73,oak,2);
 seg(xx,Y-73,xx,yy,amber);rect(xx-6,yy,14,7,'#8e5142');rect(xx-6,yy,14,2,honey);
 for(let k=0;k<8;k++){let a=(T*1.53+k/8)%1;rect(xx+sin(k*34)*a*23,yy+a*a*(Y-yy),2,2,k%2?amber:oak)}
 }
}
function streetLight(left,right){
 let lit=light<.84;
 
 for(let s of G.plots){
 if(!s.l||s.x<left-90||s.x>right+90)continue;
 if(lit)glow(s.x-12,Y-21,55,'#ff912a38');
 if(s.t==='bake'||s.t==='kiln')glow(s.x-44,Y-9,43,'#ff812749')
 }
 for(let s of G.country)if(s.t==='family'&&unlocked(s)&&!s.done&&Math.abs(G.r.x-s.x)<W*.72&&G.esc?.id!==s.id)glow(s.x,Y-12,54,'#ff872855');
 if(night)glow(G.r.x+G.r.dir*12,Y-9,48,'#ff982b36')
}
function gateLeaves(s,x){
 let open=s.open||0,span=round(25-21*open);
 for(let d of [-1,1])local(x,Y-4,()=>{
 rect(-25,-50,span,50,'#482335');
 for(let i=0;i<5;i++){
 let xx=-25+round(i*span*.2);
 rect(xx,-50,Math.max(1,span/5-1),50,i%2?'#864036':'#783039');
 rect(xx,-50,1,50,'#c58148');rect(xx+1,-28+i%3*3,1,8,'#502532');
 }
 for(let a of [-46,-31,-13,-5]){
 rect(-25,a,span,4,'#3b2135');rect(-24,a,span-1,1,'#c27b47');
 for(let j=0;j<3;j++){rect(-24+j*span*.31,a+1,2,2,'#9b5335');rect(-24+j*span*.31,a+1,1,1,linen)}
 }
 if(span>9){
 let z=-31+span;rect(z-2,-26,5,8,ink);disk(z,-24,3,3,amber);disk(z,-24,2,2,oak);
 rect(z-1,-27,3,3,honey);rect(z,-23,1,3,ink)
 }
 },d)
}

function worldPrice(q,x,y){
 let obj=records().find(s=>s.x===x&&!s.job&&available(s,G.plan?.id===s.id&&!s.wall?G.plan.t:s.t));
 if(!obj||q.icon!=='hammer')return;
 let cost=priceOf(obj,G.plan?.id===obj.id&&!obj.wall?G.plan.t:obj.t),parts=Object.entries(cost);
 let width=parts.length*31+5;
 x=clamp(x,G.r.cam-W/2+width/2+3,G.r.cam+W/2-width/2-3);
 rect(x-width/2,y-14,width,17,'#171427ed');rect(x-width/2,y-14,width,1,amber);
 c.save();c.font='bold 10px sans-serif';c.textAlign='left';
 for(let i=0;i<parts.length;i++){
 let xx=x-width/2+5+i*31,[k,v]=parts[i];
 if(k==='wood'||k==='beam'){timber(xx,y-9,11,4);timber(xx+2,y-5,10,4)}
 else{let tone=k==='brick'?'#f28252':'#d4c2b8';rect(xx,y-9,11,8,tone);rect(xx,y-10,11,2,linen);rect(xx+7,y-8,4,7,'#562e4169');if(k==='brick')rect(xx,y-6,11,1,oak)}
 c.fillStyle=honey;c.fillText('×'+v,round(xx+12),y-1)
 }
 c.restore()
}


// In-world silhouettes remain visible in both directions. Badges are interactive
// in the same camera transform as the people, but never reflected in the water.
const roadSignY=i=>Y-(i<3?106:92)+round(sin(T*2.7+i)*2);
function roadScenery(left,right){
 if(G.level<4)return;
 for(let [i,s] of stops.entries()){
 if(!roadOpen(i)||s.x<left-60||s.x>right+60)continue;
 local(s.x,Y-2,()=>{
 shadow(0,0,20,3);
 if(i<3){
 let n=G.fires[i],h=n===2?72:60;
 for(let d of [-1,1]){
 seg(d*5,-h,d*10,-3,'#291c30',5);seg(d*5+1,-h,d*10+1,-4,'#894535',3);
 for(let j=0;j<3;j++)seg(d*8,-j*17-8,-d*7,-j*17-24,oak,2)
 }
 for(let z=0;z<4;z++){timber(-11,-9-z*15,25,3);rect(-10,-9-z*15,23,1,amber)}
 for(let j=0;j<10;j++){let v=11-j*.48;rect(-v,-h-8+j,2*v,1,j===1||j===7?'#d29649':'#422232')}
 if(n){
 for(let d of n===2?[-6,0,6]:[0])torch(d,-h-11-3*sin(T*6+d));
 for(let k=0;k<11;k++){
 let t=(T*1.1+k*.217)%1;rect(t*t*25+sin(t*12+k)*4,-h-12-t*33,2,2,k%2?honey:'#ff8425')
 }
 glow(0,-h,46+n*11,'#ffb13b74')
 }else{rect(-5,-h-10,10,3,'#885143');seg(-5,-h-13,6,-h-10,oak,2)}
 }else if(i>3){
 timber(-19,-36,5,36);timber(13,-36,5,36);
 for(let j=0;j<3;j++)timber(-23,-35+j*10,44,5);
 for(let j=-1;j<2;j++){let x=j*13;seg(x,-9,x+5,-36,ink,3);seg(x,-10,x+5,-35,amber,2);rect(x-1,-35,12,6,ink);rect(x,-35,10,3,'#ded4b3')}
 if(i===5)for(let k of [-12,8]){
  disk(k,-16,10,12,ink);disk(k,-17,9,10,'#b67743');disk(k,-17,7,9,'#205069');disk(k,-17,4,5,amber);
  for(let h of [-1,1]){rect(k+h*5,-21,1,1,honey);rect(k+h*5,-14,1,1,honey)}
  rect(k-2,-20,2,2,honey);rect(k+2,-17,1,3,'#9b5434')
 }
 }
 })
 }
 let t=G.trader;
 if(t.x>left-75&&t.x<right+75){
 let x=t.x,dir=t.dir;
 cart(x,Y-5,dir,t.stride,!!t.load);
 local(x,Y-5,()=>{
 for(let dx of [-17,16])timber(dx,-39,3,31);
 for(let j=0;j<41;j++){let b=-40+round(.15*Math.abs(j-19));rect(j-20,b,1,8+(j%8<5?2:0),j%10<6?'#1e8487':'#98d5ab')}
 rect(-20,-31,40,1,honey);
 if(t.purse||t.box)for(let j=-8;j<=8;j+=6){rect(j,-22,5,8,amber);rect(j,-21,5,1,honey)}
 });
 citizen({i:18,x:x+dir*37,age:42,stride:t.stride,moving:t.moving,dir,act:'listen',color:'#367785'},x+dir*37,Y-5)
 }
}
function coinSprite(x,y,spin){
 let w=Math.max(1,round(Math.abs(sin(spin))*5));el(x,y,w+1,6,'#652e2a');el(x,y,w,5,'#ffbc35');rect(x-w+1,y-3,1,5,linen);rect(x,y-2,1,5,'#ae5727')
}
function roadSigns(l,r,q){
 if(G.level<4||G.alert&&!G.alert.retreat)return;
 for(let [i,s] of stops.entries()){
 if(!roadOpen(i)||s.x<l-14||s.x>r+14||q.road==null&&q.x!=null&&Math.abs(q.x-s.x)<50)continue;
 let x=s.x,y=roadSignY(i);
 local(x,y,()=>{
 let col=at(x)||q.road===i?linen:'#cf9d57';
 if(at(x)||G.roadPin===i)glow(0,0,26,'#ff912567');
 poly(ink,0,-15,14,-4,14,5,0,16,-14,5,-14,-4);
 for(let d of [-1,1]){seg(0,-14,12*d,-4,col);seg(d*12,5,0,14,col)}
 if(i===3)coinSprite(0,0,T*3);
 else if(i<3){
 poly('#ef7d38',-5,2,-1,-9,2,-2,5,-4,5,3,2,6,-3,6);
 rect(-1,-2,3,7,linen);
 for(let j=0;j<2;j++)rect(-5+j*7,8,4,2,G.fires[i]>j?honey:oak)
 }else{seg(-5,5,4,-5,amber,3);seg(0,-8,7,-2,linen,4)}
 })
 }
 if(G.spark&&G.time-G.spark.t<1.17){
 let d=(G.time-G.spark.t)/1.17;
 for(let j=0;j<9;j++){
 let t=clamp(d*1.38-j*.044,0,1);
 if(t<=0||t>=1)continue;
 let x=G.spark.x+cos(j*49)*t*28,y=Y-46-sin(t*PI)*(31+j*4);
 if(G.spark.coins)coinSprite(x,y,t*13+j);else rect(x,y,2,3,honey)
 }
 }
 let v=G.r;
 if((v.stamina<40||v.winded)&&!G.alert){rect(v.x-17,Y+19,34,3,ink);rect(v.x-16,Y+20,32*v.stamina*.01,1,v.winded?'#f18b49':honey)}
}

// Inhabitants on the upper lane are silhouettes of the larger crowd. They
// only appear at open workshops, during the shift and in the absence of a horn.
function workingLane(left,right){
 if(!plates.actors||!valleySheets.hands||night||G.alert||G.nightTrip>=0||G.parade||G.hour<6||G.hour>=19)return;
 // These figures are the background shift. They do not spawn work orders or goods.
 function smallArt(x,y,i,role,act,dir,travel=0,load=''){
  if(G.people.some(a=>Math.abs(a.x-x)<23&&onStreet(a)&&a.laneY<1))return;
  let moving=travel!==0,scale=role==='guard'?.79:.69;
  let v={i,role,face:(i*7+3)%12,act,dir,stride:Math.abs(travel)/scale,moving,age:32,workType:role,pack:load};
  if(moving)v.v=dir*36;
  local(x,y,()=>{
   c.scale(scale,scale);
   guildPerson(v,0,0,act)
  })
 }
 if(G.families)for(let s of G.country){
  if(!unlocked(s)||s.x<left-114||s.x>right+114||!['field','vine'].includes(s.t))continue;
  for(let d of [-1,1]){
   let i=41+s.id*2+d,t=(T+i*1.94)%8;
   smallArt(s.x+d*56,Y-3,i,s.t==='vine'?'vine':'farm',t<5?'bend':'listen',-d)
  }
 }
 for(let s of G.plots){
  if(s.x<left-120||s.x>right+120)continue;
  let t=T+2.17*s.id;
  if(s.job?.delivered&&s.job.progress>.3&&!G.people.some(b=>b.relay&&b.relay.site===s.id&&!b.relay.wall))
   smallArt(s.x+26,Y-5-round(35*s.job.progress),27+s.id,'build','hammer',-1);
  if((s.t==='market'||s.t==='store')&&s.l&&G.families){
   let a=t%10,d=a<5?1:-1,k=(a%5),move=k<3;
   let x=nearPlot(s)+round(d*(-57+Math.min(3,k)*38));
   smallArt(x,Y-4,38+s.id,'carry',move?'idle':'listen',d,move?k*38:0,k<3.35?(s.t==='store'?'wood':'grape'):'')
  }
 }
 for(let s of G.walls){
  if(!s.l||s.x<left-84||s.x>right+84||!G.era||!s.job?.delivered&&s.l<2)continue;
  let t=T+s.id*1.77,a=t%7,d=a<3.5?1:-1,f=a%3.5;
  smallArt(s.x+d*(-32+Math.min(2.8,f)*23),Y-9,51+s.id,'guard','brace',d,f<2.8?f*23:0)
 }
}
// A bounded set of independent time functions. Animals stay in their home
// yards as the rider leaves the view; there is no spawn at the camera edge.
function livingStreet(left,right){
 if(!plates.actors)return;
 for(let [xx,kind] of roadAnimals){
 if(xx<left-145||xx>right+145)continue;
 if(xx===-1300&&!G.esc&&!G.families)continue;
 let t=T+Math.abs(xx)*.052,distance=G.r.x-xx,scared=!!G.alert&&!G.alert.retreat;
 let sign=distance<0?1:-1,near=clamp(1-Math.abs(distance)/134,0,1);
 let a=t%18,d=a<9?1:-1,f=a%9,moving=f<3.1&&!night;
 let px=xx+round(d*(Math.min(3.1,f)-1.55)*20),y=Y+7;
 let n,z=1.28;
 if(kind===0){
 if(night||scared){d=1;px=xx+31;n=framesOf(56,8,2.1,t)}
 else if(moving)n=framesOf(48,8,8.5,t);
 else if(f<6)n=64+Math.floor((f-3.1)*8.5);
 else n=64;
 if(!night&&near>.25&&!prefs.reduce&&moving)n=framesOf(89,12,17,t)
 }else if(kind===1){
 if(night||scared)continue;
 n=moving?framesOf(101,8,10,t):109;
 if(!moving&&sin(t*3)>.32){y+=2;z=1.12}
 }else if(kind===2){
 n=moving||scared?framesOf(118,6,9,t):110+[0,0,1,2,3,4,4,5,6,7,0,0][Math.floor(t*4)%12];
 if(!moving&&near>.14)d=-sign;
 z=1.38;
 }else{
 if(night||prefs.reduce)continue;
 let bolt=G.reactions?.['h'+xx],p=bolt?clamp((T-bolt.t)/1.83,0,1):0;
 let dash=p>0&&p<1;
 d=bolt?.dir||(xx<0?1:-1);
 px=xx+round(d*124*p*(2-p));
 if(kind===3){n=dash?framesOf(156,10,14,t):155;z=1.06}
 else {
 y=Y-1;
 if(dash)n=framesOf(180,8,14,t);
 else if(near>.1||bolt)n=framesOf(188,4,2.4,t);
 else if(t%13>6){n=framesOf(166,8,6,t);px+=round(sin(t*PI/6.5)*35);d=cos(t*PI/6.5)>0?1:-1}
 else n=174+[0,1,2,3,4,5,4,3,2,1][Math.floor(t*3)%10];
 z=1.24
 }
 }
 if(kind<3)y-=round(7*clamp((49-Math.abs(px-G.r.x))/24,0,1));
 shadow(px,y,kind===4?15:9,2);cel(n,px,y-1,z,d)
 }
 workingLane(left,right)
}
