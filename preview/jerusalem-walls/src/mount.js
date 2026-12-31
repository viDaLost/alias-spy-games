// Phase advances by travelled distance. Keep each grounded hoof at its world anchor.
let emitSound=null;
function cue(name,x,vol=1,channel=2){if(emitSound)emitSound(name,x,vol,channel)}
function pavement(x){
 return Math.abs(x)>1360?'soil':gates.some(i=>Math.abs(siteX(i)-x)<34)?'board':'stone'
}
// Distances in road pixels. Transfer and recovery use separate articulated keys.
const walking=[[0,0],[.055,.9],[.16,2.6],[.32,4.7],[.49,5.4],[.65,4.8],[.8,3.8],[.94,1.5],[1,0]];
const trotting=[[0,0],[.016,1.4],[.06,3.5],[.15,5.1],[.28,7],[.46,7.6],[.66,6.4],[.80,5],[.91,3],[.99,1],[1,0]];
function keyPose(clip,t){
 let n=clip.length-1,p=clamp(t,0,.999999)*n,j=p|0,u=p-j;
 let a=clip[j],b=clip[j+1];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
}
function gait(r,ds,dt){
 let v=dt>0?ds/dt:Math.abs(r.v),q=clamp((v-72)/41,0,1);
 r.trot=(r.trot??q)+(q-(r.trot??q))*(1-Math.exp(-dt*9));
 r.clip=r.turn>0?'turn':!ds?'rest':r.braking?'brake':r.trot>.5?'trot':'walk';
 r.length=52+12*r.trot;r.cycle=((r.cycle||0)+ds/r.length)%1;
 r.weight=clamp((r.weight||0)+(ds>.0001?dt*6:-dt*4.7),0,1);
 r.feet??=[];
 for(let i=0;i<4;i++){
 let front=i%2,side=i<2?0:.5;
 // Diagonal pairs converge for a trot. A planted foot only moves on release.
 let t=(r.cycle+side+(front?.75-.25*r.trot:0))%1;
 let stance=.49-.099*r.trot,end=r.length*stance*.5,neutral=i<2?2:-2,f=r.feet[i];
 // End support once either phase or the anatomical reach limit is met.
 if(!f||f.dir!==r.dir)f=r.feet[i]={dx:neutral,lift:0,air:t>=stance,dir:r.dir,phase:t};
 if(!ds&&dt){
 f.anchor=null;
 if(!r.weight){f.dx=neutral;f.lift=0;f.air=false;f.pivot=null;f.sleep=true}
 else{
 f.dx+=(neutral-f.dx)*Math.min(1,dt*11);f.lift=Math.max(0,f.lift-36*dt)
 }
 continue
 }
 if(f.sleep){f.sleep=false;f.air=t>=stance;f.pivot=null;f.anchor=null;f.short=null}
 if(f.phase-t>.5)f.short=null;
 let predicted=Number.isFinite(f.anchor)?(f.anchor-r.x)*r.dir:f.dx-ds;
 if(!f.air&&t<stance&&predicted < -13.15)f.short=t;
 if(f.short!=null)stance=Math.min(stance,f.short);
 if(t<stance){
 if(f.air||!dt){
 f.dx=end-t*r.length;f.air=false;f.anchor=r.x+r.dir*f.dx;
 if(v>4&&dt&&Number.isFinite(r.x))cue(pavement(r.x),r.x,front?.83:.62)
 }else if(Number.isFinite(f.anchor))f.dx=(f.anchor-r.x)*r.dir;
 else f.dx-=ds;
 f.lift=0;f.pivot=null;
 }else{
 if(!f.air||f.pivot==null){f.pivot=dt?f.dx:-end;f.air=true;f.anchor=null;if(dt&&f.short==null&&t<stance+.08)f.short=stance}
 let v=(t-stance)/(1-stance),a=keyPose(walking,v),b=keyPose(trotting,v);
 f.dx=f.pivot+(end-f.pivot)*(a[0]+r.trot*(b[0]-a[0]));f.lift=(a[1]+r.trot*(b[1]-a[1]))*r.weight
 }
 f.phase=t;
 }
}
function hoof(r,fore,near){
 let f=r.feet?.[(near?0:2)+(fore?1:0)],dx=f?.dx??(near?2:-2),h=f?.lift||0;
 let x=(fore?15:-16)+dx, y=-2-h, fold=clamp(h/7,0,1);
 // Elbow behind the foreleg, carpus forward. Stifle forward, hock behind.
 let joint=fore?15+dx*.53+fold*6:-18+dx*.55-fold*4;
 return {x,y,joint,mid:-12-h*.66,fold,plant:!f?.air}
}
function donkey(r,x,y){
 let q=r.trot||0,w=r.weight||0,t=(r.cycle||0)*2*PI,stop=r.clip==='brake';
 let lift=round(w*(.58+q*.5)*(1-cos(t*2+.16))+(1-w)*sin(T*1.65)*.64);
 let nod=round(w*sin(t*2-.45)*1.48+(1-w)*sin(T*1.45)+(stop?1:0));
 let robe=G.era?'#14808a':'#ae3343',trim=G.era?'#83e3cf':'#f78849',shade=G.era?'#113e5d':'#61213b';
 let coat='#958379',under='#624958',edge='#e9bb86',silver='#f5dfb1',hide='#66352e';
 shadow(x,y,31,3);poly('#2817334a',x-11,y,x+13,y,x+sun*38+13,y+6,x+sun*38-11,y+6);
 local(x,y,()=>{
 if(r.turn>0&&!G.task){
 // Show the previous profile, a frontal crossing step and the new profile.
 let u=clamp(1-r.turn/.203,0,1);
 if(u>.3&&u<.7){turnFrame(r,robe,trim,shade,nod);return}
 let z=Math.min(u,1-u)/.3;
 c.scale((u<.5?-1:1)*(1-.37*z*z),1)
 }
 if(w>.45&&!prefs.reduce)for(let j=0;j<7;j++){
 let a=((r.cycle||0)*2+j/7)%1;
 rect(-15-a*26,-2-a*9+sin(j)*2,2+a*3,1+a*2,night?'#ffcd8834':'#ffd59560')
 }
 function leg(front,near){
 let {x,y,joint:k,mid:m,fold}=hoof(r,front,near),dark=near?'#433347':'#2c2337',skin=near?'#ac8c75':'#624958',bone=near?'#ecd1a3':'#936d61';
 let shoulder=front?13:-16,elbow=front?11+fold: -10+fold*3,h=-26-lift,ey=-18-lift-fold;
 function rod(a,b,u,v,d,k){seg(a-(d>>1),b-(d>>1),u-(d>>1),v-(d>>1),k,d)}
 rod(shoulder,h,elbow,ey,front?7:9,dark);rod(elbow,ey,k,m,5,dark);
 rod(k,m,x-1,y-2,4,dark);
 rod(shoulder,h,elbow,ey,front?5:7,skin);rod(elbow,ey,k,m,3,skin);
 rod(k,m,x-1,y-2,2,bone);
 rect(k-1,m-1,3,3,skin);rect(x-2,y-3,3,3,bone);
 rect(x-2,y,5,2,ink);rect(x-1,y-1,3,1,dark);if(near)rect(x+1,y-1,1,1,edge)
 }
 leg(false,false);leg(true,false);
 let flick=round(4*sin(T*2.7)+sin(T*2)**15*5);
 seg(-19,-29-lift,-25-flick,-20,ink,2);seg(-25-flick,-20,-25-flick,-13,ink,2);
 seg(-25-flick,-16,-28-flick,-9,under,4);seg(-26-flick,-15,-28-flick,-11,ink,2);
 local(0,-lift,()=>{
 poly(ink,-23,-24,-21,-31,-14,-35,7,-34,19,-31,21,-23,14,-17,-10,-16,-20,-18);
 poly(coat,-22,-25,-20,-30,-14,-34,9,-33,19,-30,18,-22,13,-18,-12,-17,-20,-20);
 poly(under,-21,-25,-14,-23,10,-23,18,-26,14,-18,-11,-17,-19,-19);
 poly(silver,-14,-22,13,-22,10,-18,-8,-17);
 rect(-17,-33,9,2,edge);rect(-20,-31,4,2,'#caab8d');
 let graze=r.graze||0,gx=round(graze*8),gy=round(graze*21);
 poly(ink,6,-29,16+gx,-44+nod+gy,26+gx,-37+nod+gy,20,-21,14,-19);
 poly(coat,9,-29,18+gx,-43+nod+gy,24+gx,-36+nod+gy,19,-22,14,-22);
 if(gy>8){seg(14,-26,20+gx,-38+gy,ink,8);seg(14,-26,20+gx,-38+gy,coat,6)}
 for(let i=0;i<8;i++){let b=-31-i*1.66+nod+gy*i/8,xx=7+i+gx*i/8;rect(xx,b,4,4,ink);rect(xx,b,2,1,under)}
 local(gx,nod+gy,()=>{
 let ear=round(sin(T*2.1)*1.5+sin(T*4)**19*2-q*2);
 poly(ink,19,-40,20+ear,-55,23+ear,-54,24,-41);
 seg(21,-43,21+ear,-52,'#ba8365',2);
 poly(ink,17,-39,10+ear,-53,14+ear,-52,21,-40);
 seg(17,-42,13+ear,-50,'#c38468',2);
 poly(ink,15,-42,23,-45,29,-41,38,-33,38,-28,34,-26,23,-29,16,-34);
 poly(coat,16,-41,23,-44,28,-40,36,-32,34,-28,24,-30,17,-35);
 poly(under,17,-37,22,-36,31,-31,30,-28,23,-30,17,-34);
 poly(silver,29,-32,34,-35,37,-32,37,-28,33,-27,28,-29);
 seg(24,-43,31,-37,edge);rect(34,-32,2,2,ink);rect(32,-29,4,1,under);
 rect(23,-40,4,3,ink);if(sin(T*2.9)<.986)rect(24,-40,1,1,linen);
 seg(18,-42,25,-31,hide,2);seg(26,-31,32,-37,red,2);rect(24,-32,3,3,honey);
 seg(26,-30,20,-28,ink);seg(20,-28,10-gx,-38-nod-gy,ink);
 if(graze>.9){for(let j=0;j<3;j++)seg(34,-27,34+j*4+sin(T*7+j)*2,-22+j,'#81943e',2)}
 })
 });
 leg(false,true);leg(true,true);
 local(0,-lift,()=>{
 rect(-16,-35,27,15,shade);rect(-15,-34,25,11,robe);
 rect(-15,-26,25,1,honey);rect(-15,-23,25,1,amber);
 for(let j=0;j<6;j++){rect(-14+j*4,-30,2,2,honey);rect(-14+j*4,-21,1,3,amber)}
 rect(-12,-37,21,5,ink);rect(-9,-36,14,2,'#b3633a');
 rect(-22,-33,11,11,hide);rect(-21,-32,9,4,'#af5c38');rect(-17,-30,2,4,honey);
 if(G.pack||G.haul||G.delivery!=null){
 for(let j=0;j<3;j++){rect(-25+j*5,-40-j%2*4,7,10,'#8e685a');rect(-24+j*5,-39-j%2*4,5,5,'#c5b194')}
 for(let j=0;j<4;j++)rect(-25,-33+j*3,16,2,amber);rect(-19,-35,2,12,hide)
 }
 if(G.task||G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47))return;
 // Saddle and legs share the body's vertical frame. Upper torso lags behind.
 seg(-4,-36,5,-30,ink,6);seg(5,-30,3,-19,shade,5);
 rect(3,-21,5,5,hide);rect(3,-17,10,3,ink);rect(7,-18,4,1,amber);
 local(round(q*1.6+(r.lean||0)),round(-sin(t*2-.4)*w*.77),()=>{
 let wind=round(w*(5+q*3)+sin(T*3.1)),wave=round(sin(T*4.4)*2+cos(t*2-.82)*w*1.8);
 let flap=round(sin(T*5.7+1)*1.6+w*2*cos(t));
 poly(shade,-10,-42,-23-wind,-34+wave,-28-wind,-32+wave+flap,-18,-32,-9,-33);
 seg(-10,-39,-23-wind,-33+wave,trim);
 poly(ink,-7,-51,-2,-44,-10,-32,-24-wind,-32+wave,-16,-39);
 poly(robe,-6,-50,-2,-44,-10,-33,-22-wind,-33+wave,-14,-39);
 seg(-7,-47,-18-wind,-34+wave,trim,2);
 poly(ink,-8,-49,3,-51,7,-35,-10,-35);
 poly(robe,-7,-48,2,-50,5,-36,-8,-36);rect(-5,-46,3,9,shade);
 rect(-7,-40,13,3,hide);rect(1,-40,3,2,amber);
 seg(-2,-48,4,-42,shade,5);seg(-2,-48,4,-42,trim,3);rect(5,-43,3,5,linen);seg(8,-41,11,-39,'#d98952',3);
 rect(-7,-59,13,12,ink);rect(-3,-59,9,9,'#bf603e');rect(1,-58,6,6,'#f1ab69');
 rect(6,-54,2,2,'#f4af66');rect(2,-56,5,1,ink);rect(4,-55,2,2,ink);
 poly('#382033',-4,-54,0,-54,3,-51,8,-51,7,-47,3,-44,-4,-48);
 rect(4,-50,3,1,'#ae6944');rect(-1,-51,1,4,under);
 poly(ink,-9,-57,-8,-63,-3,-66,4,-65,8,-61,8,-57);
 rect(-7,-63,12,5,honey);rect(-5,-65,8,2,linen);rect(-8,-61,16,2,linen);
 rect(-8,-59,16,2,robe);rect(-9,-58,5,11,amber);rect(-8,-58,2,9,linen);
 seg(-7,-54,-16-wind,-49+wave,honey,2);seg(-16-wind,-49+wave,-21-wind,-50+wave,linen);
 if(night){seg(11,-38,11,-31,ink);rect(8,-32,7,9,ink);rect(9,-31,5,6,'#fc802f');rect(10,-30,3,4,linen);glow(12,-27,30,'#ff9b2b65')}
 })
 })
 },r.dir)
}


// Short frontal passing pose between the two profiles.
function turnFrame(r,robe,trim,shade,bob){
 let side=r.turn>.105?-1:1;
 let yaw=round((.102-r.turn)*114);
 seg(0,-29,-yaw*2,-10,ink,3);
 el(0,-25,15,12,ink);el(0,-26,14,11,'#8e736a');
 for(let s of [-1,1]){
 let up=s===side?3:0;
 seg(9*s,-21,s*12,-3-up,'#574453',4);rect(s*12,-3-up,5,3,ink);
 seg(6*s,-22,5*s,-12-up,'#c59876',4);seg(5*s,-12-up,6*s,-4-up,'#e5bf8d',3);
 rect(6*s,-4-up,4,3,ink);rect(12*s-2,-34,5,15,shade);rect(12*s-2,-21,6,3,ink)
 }
 rect(-10,-50,20,16,ink);rect(-9,-49,18,14,robe);rect(-8,-43,16,2,trim);
 rect(-6,-60,13,14,ink);rect(-5,-58,11,7,'#e29456');rect(-3,-55,2,2,ink);rect(3,-55,2,2,ink);
 rect(-7,-63,14,6,honey);rect(-5,-65,9,3,linen);rect(-8,-59,16,2,robe);
 local(yaw,bob,()=>{
 for(let s of [-1,1]){seg(4*s,-41,s*10,-52,ink,4);seg(5*s,-41,s*10,-50,'#c48762',2)}
 el(0,-33,10,12,ink);el(0,-34,9,10,'#96827b');
 rect(-7,-36,3,3,ink);rect(5,-36,3,3,ink);rect(-7,-30,15,2,robe);rect(-6,-28,13,7,'#f3d9ac');
 rect(-4,-26,2,2,ink);rect(3,-26,2,2,ink);
 if(night)torch(13,-28)
 })
}
