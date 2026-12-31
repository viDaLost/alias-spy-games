function cart(x,y,d,t,full){
 local(x,y,()=>{
 shadow(0,0,24,3);timber(-21,-14,49,6);timber(11,-12,28,3);
 if(full){for(let j of [-15,-5,5])clay(j,-15,.9);timber(-20,-21,36,3)}
 for(let i of [-13,12]){
 el(i,-7,8,8,ink);el(i,-7,6,6,'#a95934');
 for(let s=0;s<4;s++){let a=t/8+s*PI/2;seg(i,-7,i+6*cos(a),-7+6*sin(a),honey)}
 rect(i-1,-8,3,3,oak)}
 },d)
}
function worksArt(t,x,y,l){
 local(x,y,()=>{
 if(t==='temple'){
 for(let j=0;j<4;j++){rect(-83+j*3,-5-j*4,166-j*6,5,'#df9f5d');rect(-83+j*3,-5-j*4,166-j*6,1,linen)}
 for(let j of [-62,-48,42,56]){rect(j,-92,10,75,'#b7714b');rect(j+1,-92,5,75,linen);rect(j-3,-94,16,6,honey);rect(j-4,-23,18,6,honey)}
 rect(-72,-102,144,9,amber);rect(-64,-115,128,14,oak);rect(-66,-113,132,4,honey);rect(-64,-106,128,2,amber);
 for(let j=-64;j<=64;j+=6)rect(j,-100,4,6,linen);rect(-24,-85,48,68,'#421e3a');rect(-14,-80,28,63,red);
 for(let j of [-1,1]){rect(j*12,-80,2,62,amber);rect(j*5,-80,2,62,'#873340')}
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
 else if(t==='market'){for(let i of [-61,-4])timber(i,-39,4,40);for(let i=0;i<11;i++){let b=-65+i*6;rect(b,-41,6,10,i%2?red:linen);rect(b,-32,6,3,i%2?'#883128':amber)}
 timber(-66,-16,66,8);for(let j=0;j<16;j++)el(-61+j*3.6,-17,3,3,j%3?amber:'#904264')}
 },1)
}
function architecture(s,ghost=false){
 let p=s.job?Math.min(7,Math.floor(s.job.progress*8)):s.l?8:0,x=s.x,t=ghost?G.plan.t:s.t;
 if(ghost){p=8;c.globalAlpha=.52}
 if(s.wall){
 draw(wallArt(s.id,p,gates.includes(s.id),s.l),x-108,Y-148);
 if(s.l&&gates.includes(s.id))gateLeaves(s,x);
 if(s.l)flag(x+(gates.includes(s.id)?-56:s.id%2?-75:63),Y-89-s.id%4*6-6*s.l,s.id%2?red:sea)
 }else if(!t){
 timber(x-1,Y-34,4,34);rect(x-9,Y-32,21,12,oak);rect(x,Y-31,2,9,honey);rect(x-4,Y-28,10,2,honey)
 }else{
 if(t!=='well'&&!(t==='temple'&&p>=7))draw(facade(t,p,Math.max(1,s.l),s.id),x-84,Y-126);
 if(p>=7)worksArt(t,x,Y,s.l);
 if(p===0&&t==='temple'){timber(x-13,Y-12,26,12);torch(x,Y-15)}
 if(s.job&&!s.job.delivered&&!s.job.cleared)for(let k=0;k<4;k++)pebble(x+32+k*7,Y,6)
 }
 if(ghost)c.globalAlpha=1
}
function countryArt(s){
 const x=s.x,t=s.t;
 if(t==='family'&&s.done||t==='rubble'&&G.salvaged)return;
 let b=makeSprite(art,'outside'+s.id,222,158,()=>{
 let g=rng(129754+s.id);
 if(t==='rubble'){for(let i=0;i<20;i++)pebble(76+g()*70,150-g()*12,5+g()*12,1);timber(63,143,72,5)}else if(t==='quarry'||t==='clay'||t==='spring'){
 for(let i=0;i<17;i++){
 let xx=5+i*12,h=35+g()*63+(i>4&&i<12?-30:0);
 poly('#844040',xx-16,150,xx,150-h,xx+10,150-h,xx+32,150);rect(xx,150-h,11,h,'#b56947');rect(xx,149-h,11,3,'#ecad68');
 for(let j=0;j<7;j++)rect(xx+g()*8,152-h+g()*h,2,7,'#7233396b')
 }
 for(let i=0;i<23;i++)pebble(10+g()*192,147,g()*15+4,t==='clay')
 }else if(t==='field'){
 for(let i=0;i<475;i++){let xx=10+g()*192,yy=140+g()*10,h=12+g()*31;seg(xx,yy,xx+4,yy-h,'#b87c34');seg(xx+4,yy-h,xx+7,yy-h-6,i%2?'#edb744':'#ffe38b',2)}
 }else if(t==='vine'){
 for(let j=0;j<5;j++)timber(18+j*44,94,5,55);
 for(let j=0;j<3;j++)timber(18,96+j*14,183,3);
 for(let j=0;j<310;j++){let a=11+g()*189,y=94+g()*28;el(a,y,5,5,j%3?'#4b653e':'#888b3f');if(j%6===0)for(let k=0;k<3;k++)el(a+k%2*4,y+6+k*2,3,3,k%2?'#512958':'#834e76')}
 }else if(t==='salvage'||t==='forest'||t==='olive'){
 for(let j=0;j<3;j++)leafTree(50+j*60,149,1+g()*.6,74+j*90);
 if(t==='salvage'||t==='forest')for(let j=0;j<8;j++)timber(65,145-j*6,91-j*3,6)
 }else if(t==='family'){
 leafTree(62,148,1.35,5474);
 for(let i=0;i<12;i++){let z=i*PI/6;pebble(113+cos(z)*14,149+sin(z)*3,3)}
 }
 });
 draw(b,x-111,Y-151);
 if(t==='field')for(let j=0;j<30;j++){let xx=x-95+j*6.4,yy=Y-22-sin(j*2.6)*7,z=sin(T*2+j*.25)*3;seg(xx,Y,xx+z,yy,'#eca548');seg(xx+z,yy,xx+4+z,yy-7,honey,2)}
 if(t==='family'){
 if(G.esc?.id===s.id)return;
 torch(x,Y-12);cart(x+70,Y,1,0,true);
 for(let i=0;i<8;i++){let a=(T*.34+i/8)%1;el(x+16*a+sin(a*5)*4,Y-20-a*65,3+6*a,2+9*a,'#f8d2b03a')}
 for(let j=0;j<18;j++){let d=x<0?1:-1;rect(x+d*(85+j*6),Y+9,4,1,oak);rect(x+d*(87+j*6),Y+14,4,1,oak)}
 }
 if(t==='spring'){el(x,Y-1,71,7,'#4e948e');for(let j=0;j<9;j++)rect(x-45+j*10+sin(T+j)*6,Y+j%3,6,1,honey)}
}
function citizen(a,x,y,act=a.act){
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
 p.x=o.x;p.cam=o.cam;p.dir=o.dir;
 if(o.feet)for(let i=0;i<4;i++){let f=p.feet[i]??={};f.dx=o.feet[i].dx;f.lift=o.feet[i].lift}
}
function atFrame(o,k='x'){
 let a=previous.get(o)?.[k];return fraction>=1||!Number.isFinite(a)||Math.abs(o[k]-a)>10?o[k]:a+(o[k]-a)*fraction
}
function frameMount(r){
 let p=previous.get(r);
 if(!p||fraction>=1||p.dir!==r.dir||!r.feet||!p.feet[3])return r;
 return {...r,feet:r.feet.map((f,i)=>({...f,dx:p.feet[i].dx+(f.dx-p.feet[i].dx)*fraction,lift:p.feet[i].lift+(f.lift-p.feet[i].lift)*fraction}))}
}
function drawCrowd(left,right){
 let people=G.people.filter(a=>a.x>=left-70&&a.x<=right+70&&onStreet(a));
 let e=G.esc;
 for(let s of G.country.filter(s=>s.t==='family'&&unlocked(s)&&!s.done&&s.x>left-70&&s.x<right+70&&s.id!==e?.id)){
 for(let i=0;i<4;i++)people.push({i:G.people.length+i,x:s.x+[40,17,-20,-47][i],dir:i?-1:1,act:i===1?'listen':'sit',age:[47,34,8,66][i],color:paints[6-i]})
 }
 if(e)for(let i=0;i<4;i++)people.push({...e.members?.[i],i:G.people.length+i,x:e.members?.[i]?atFrame(e.members[i]):e.x-22*i*e.dir,age:[47,34,8,66][i],act:'listen',color:paints[6-i]});
 let lanes=[-1e4,-1e4,-1e4],labels=[];
 for(let a of people.sort((a,b)=>a.x-b.x)){
 let close=Math.abs(a.x-G.r.x)<42;
 let row=(a.row??(close?2:0));if(a.x-lanes[row]<=19||close&&row===0)row=lanes.findIndex((k,i)=>a.x-k>19&&(!close||i>0));if(row<0)row=lanes.indexOf(Math.min(...lanes));
 a.row=row;
 lanes[row]=a.x;let y=Y+6-row*8;
 citizen(a,atFrame(a),y);
 if(!G.alert&&a.until>G.time&&!(a.after>G.time)&&labels.every(x=>Math.abs(a.x-x)>112)&&Math.abs(a.x-G.r.x)>43){labels.push(a.x);noteAt(a.words,a.x,y-48)}
 }
 if(G.alert){
 let a=G.alert,u=raidDistance(a),stride=a.retreat?(u-a.withdraw):((a.first?163:315)-u),heading=a.retreat?a.side:-a.side;
 let x=a.x+a.side*u;
 if(x>left-190&&x<right+190){
 for(let j=[3,5,4][a.kind];j>=0;j--){
 let px=x+a.side*j*(a.kind===1?22:27),py=Y+7-j%2*7;
 let moving=a.retreat||u>73||u<73;
 let z=moving?round(sin(stride*.39+j)):0;
 citizen({i:8+j,color:['#962832','#653151','#923942','#733446'][j%4],age:31,dir:heading,stride:stride+j*9,moving,act:'brace'},px,py);
 local(px,py+z,()=>{
 rect(-7,-38,13,5,'#711932');rect(-5,-39,8,2,'#ed5641');rect(-7,-35,14,2,'#ffa458');
 for(let k=0;k<8;k++)rect(-6-k,-34+k+sin(k*.59+T*7+j)*1.5,2,4,'#c42837');
 if(j===1){
 timber(-9,-70,3,68);rect(-9,-70,3,2,honey);
 for(let k=0;k<30;k++){let yy=-67+sin(k*.29+T*4)*2;
 rect(-8-k,yy,1,16-k%3,k%8===0?'#971630':'#d92f39');rect(-8-k,yy+1,1,1,'#ffb554');if(k>6&&k<18)rect(-8-k,yy+3+Math.abs(k-12),1,2,honey)}
 }else{seg(12,-4,9,-45,oak,2);rect(9,-45,2,3,amber)}
 el(8,-16,10,12,ink);el(8,-16,9,11,'#cc814c');el(8,-16,7,9,'#932539');
 poly('#ffbf64',3,-16,8,-22,13,-16,8,-10);el(8,-16,3,4,'#492139');rect(7,-18,2,2,honey);
 if(moving){let f=(T*1.7+j*.13)%1;el(-10-f*16,-3-f*9,2+f*7,1+f*3,'#ffbb6b49')}
 },heading)
 }
 noteAt(a.retreat?'Отступают':['Чужой отряд','Гонцы у дороги','Отряд у пролома'][a.kind],clamp(x,left+48,right-48),Y-84)
 }
 }
}
function festival(cam){
 let t=Math.min(1,G.parade/13);
 for(let sign of [-1,1])for(let i=0;i<7;i++){
 let x=22+sign*(354-t*333+i*24);
 citizen({i,age:30,color:paints[i],moving:t<1,stride:T*26+i*7,dir:-sign,act:'listen'},x,Y+9+i%2*5);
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
 let camera=round(G.parade?22:atFrame(G.r,'cam')),left=camera-Math.floor(W/2),right=left+W;
 c.imageSmoothingEnabled=false;
 backLayer(camera,()=>{
 horizon(camera);streetGround(left);
 local(-left,0,()=>{
 let visible=s=>s.x>left-126&&s.x<right+126;
 treesOnRoad(left,right);
 for(let w of G.walls)if(visible(w))architecture(w);
 for(let s of G.plots)if(visible(s)){
 if((s.id%3!==0||!s.t)&&!(G.walls[s.id].l&&gates.includes(s.id)&&!s.t))draw(makeSprite(art,'olive'+s.id,136,135,()=>leafTree(68,131,1.02,189+s.id)),s.x-147,Y-134);
 architecture(s,!!G.plan&&G.plan.id===s.id)
 }
 for(let s of G.country.filter(visible))if(unlocked(s))countryArt(s);
 for(let s of G.walls)if(gates.includes(s.id)&&!s.l&&visible(s)){
 let x=s.x+(s.id%2?46:-50),top=Y-89;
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
 if(s.t!=='well'&&s.t!=='temple'){seg(a,b,a+side*24,b-9,oak);for(let j=1;j<5;j++){let z=a+side*j*4;rect(z,b-j,3,4+sin(T*2+j)*2,j%2?honey:red)}}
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
 for(let j=0;j<5;j++){let x=W+20-(T*12+j*12)%(W+120),y=Y*.44+sin(T+j*.44)*7,dy=2*sin(T*6+j);seg(x-4,y-dy,x,y,ink);seg(x,y,x+4,y-dy,ink)}
 local(-left,0,()=>{
 for(let s of G.plots){
 if(s.x<left-80||s.x>right+80)continue;
 if(s.l&&light<.77){let x=s.x;glow(x-9,Y-23,57,'#ff912a88');torch(x-14,Y-23);
 if(s.t!=='well'&&s.t!=='temple')for(let z of [-36,18]){rect(x+z-3,Y-29-8*Math.max(1,s.l),6,9,amber);glow(x+z,Y-28-8*s.l,22,'#ffab3e88')}}
 }
 for(let w of G.walls.filter(w=>w.l&&Math.abs(w.x-camera)<W*.6)){
 if(light<.8)torch(w.x-55,Y-82-w.id%4*6)
 }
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
 for(let i of [1,3,6,9,10])if(G.plots[i].l&&Math.abs(G.plots[i].x-camera)<W*.65)smallLife(G.plots[i].x-58,Y+8,i);
 if(G.level>=4&&left<-2030)smallLife(-2160,Y+8,4);
 roadScenery(left,right);
 drawCrowd(left,right);donkey(frameMount(G.r),atFrame(G.r),Y+14);
 if(G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47)&&!G.task){
 let x=G.r.x+38*G.r.dir,dt=G.time-G.strike.t;
 citizen({i:0,age:39,workType:'cut',color:G.era?sea:red,dir:G.r.dir,stride:0,moving:false,act:'hammer'},x,Y+9);
 for(let i=0;i<8;i++)rect(x+G.r.dir*14+cos(i*13)*dt*51,Y-7-sin(dt*6.1)*(6+i*1.7),2,2,honey)
 }
 if(light<.8)rect(left,0,W,Y+36,'#1420551c');
 streetLight(left,right);
 if(G.task){let x=G.r.x+G.r.dir*41,y=Y+7;
 citizen({i:0,age:39,workType:G.task.type,color:G.era?sea:red,dir:G.r.dir,stride:0,moving:false,act:['cut','saw','quarry'].includes(G.task.type)?'hammer':['well','spring'].includes(G.task.type)?'pour':['bake','mill','kiln'].includes(G.task.type)?'weave':'bend'},x,y)}
 if(G.task||G.haul){let y=Y-54;rect(G.r.x-18,y,35,4,ink);rect(G.r.x-17,y+1,G.task?33*(1-G.task.t/1.55):33,2,honey)}
 });
 waterLine(camera);closeBank(camera);
 local(-left,0,()=>{
 if(!G.parade&&!G.title){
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
 if(id%2){
 let b=round(sin(T*4+id)*1.3);
 for(let j of [-3,2])seg(j,-5,j+b,0,amber);
 el(-1,-7,7,5,honey);rect(-9,-12,4,5,oak);rect(-5,-8,6,3,'#bc693e');rect(3,-14+b,5,8,linen);rect(6,-13+b,1,1,ink);rect(8,-11+b,3,2,amber);rect(4,-16+b,3,3,red)
 }else{
 for(let j=0;j<4;j++){let a=j<2?-6:4,step=sin(walkT*6+j*3)*2;seg(a,-7,a+step,-1,oak,2);rect(a+step,-2,3,2,ink)}
 el(0,-10,10,6,'#ddaa74');el(-2,-12,8,4,linen);rect(-10,-13,4,7,oak);
 let bob=round(2*sin(T*2+id));seg(5,-11,8,-17+bob,honey,5);rect(8,-18+bob,7,7,linen);rect(12,-16+bob,2,2,ink);rect(7,-14+bob,5,2,red);rect(10,-12+bob,2,3,amber);seg(11,-18+bob,8,-22+bob,oak,2);
 rect(8,-17+bob,3,2,oak);seg(-9,-11,-13,-15,linen,2)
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
 for(let i=Math.floor((u-80)/137);i<=Math.ceil((u+W+64)/137);i++){
 let k=((i%11)+11)%11;
 if(k===2||k===5||k===8)continue;
 let x=137*i-u;
 let fg=makeSprite(art,'reeds'+k,174,86,()=>{
 let g=rng(64391+127*k);
 for(let j=0;j<68;j++){
 let a=g()*160,t=1-Math.abs(80-a)/80,b=82-15*t-g()*4;
 let l=(3+g()*20)*t*(k%2?1.45:.73),z=(a-80)*.14;
 seg(a,b,a+z,b-l,'#111b30',2);
 for(let n=0;n<3;n++)seg(a+z,b-l+n*5,a+z+(g()-.5)*16,b-l+n*6-4,n===0?'#394037':'#182637',2);
 if(g()<.29)rect(a+z,b-l-4,2,2,k%3?'#d67943':'#e9ad53');
 rect(a-4,b,10,86-b,'#10192c');
 }
 for(let j=0;j<12;j++){let a=30+g()*95,l=3+g()*11;poly('#10192a',a,86,a+8,83-l,a+17,82-l,a+27,86);rect(a+8,82-l,9,1,'#51503f')}
 });
 draw(fg,x-83,H-83);
 if(!prefs.reduce)for(let j=0;j<6;j++){let a=x-24+j*9,b=H-22-k%2*9;seg(a,H-12,a+sin(T*1.7+j*.33)*5,b-j,'#192831',2)}
 }
}
function laneDetails(left,right){
 for(let i=Math.floor(left/124);i<=Math.ceil(right/124);i++){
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
 if(k===3||k===1){
 let t=clamp(1-Math.abs(G.r.x-x)/124,0,1);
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
 let open=s.open||0,span=round(24-20*open);
 for(let d of [-1,1])local(x,Y-4,()=>{
 rect(-25,-50,span,50,'#482335');
 for(let i=0;i<4;i++){let xx=-25+i*span*.25;rect(xx,-51,Math.max(1,span/4-1),50,'#8c4937');rect(xx,-51,1,50,'#c58148')}
 for(let a of [-42,-18,-7]){rect(-25,a,span,4,'#4c2b33');rect(-24,a,span-1,1,amber)}
 if(span>7){let z=-29+span;el(z,-24,3,4,amber);el(z,-24,2,3,oak)}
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
 if(i===5)for(let k of [-12,8]){el(k,-16,10,12,ink);el(k,-17,9,10,sea);el(k,-17,5,6,amber)}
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
