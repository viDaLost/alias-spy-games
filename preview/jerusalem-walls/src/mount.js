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
 let front=i%2,side=i<2?.5:0;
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
// Two independent outfits share the same saddle socket and rein targets.
function leader(lean,bob,breeze,front=false){
 let teal=G.era,dark=teal?'#103957':'#591e39',head=teal?'#60b9b8':'#ffc165';
 local(lean,-bob,()=>{

 if(front){
 glyph(-7,-64,['...iihhhhii...','..ihwllwwhhi..','.iwllllwwhhhi.','ihhwwhhchhhcci','icccccchcccvvi','ihkksssssskkhi','.ikfiffsfifki.','.iifsfkfsfsi..','.ihbsbfbbshi..','..ihhhkhbhi...','..ihbhsshhi...','...ihhhhhbi...','....ihbhi.....'],{i:ink,h:'#382039',c:head,v:dark,w:honey,l:linen,k:oak,s:'#bd5b37',f:'#f4ab67',b:'#703438'})
 }else{
 let flick=round(2*sin(T*6));
 cutout(ink,-5,-61,-11,-54,-19-breeze,-54+flick,-25-breeze,-51+flick,-21-breeze,-56+flick,-11,-58,-6,-63);
 thread(-6,-60,-11,-53,-22-breeze,-54+flick,head,2);
 profile(1,-58,'man',false,2,'#ffb869','#bc5836',sin(T*1.77)>.995,head,linen,teal?'#145372':'#cd6d39',true);
 // Embroidered headband
 rect(-6,-62,13,2,dark);rect(-5,-62,11,1,honey);rect(-1,-63,2,3,amber)
 }
 },1)
}
function mantle(lean,bob,breeze){
 let teal=G.era,d=teal?'#113853':'#5c1741',b=teal?'#127485':'#a7223a',h=teal?'#37c4b8':'#ff623f';
 let X=-22-breeze,Y=-29-breeze*.52+sin(T*5)*1.6;
 cutout(ink,lean-4,-54-bob,lean+5,-52-bob,8,-39,4,-33,-9,-33,X+6,Y+1,X,Y+sin(T*6),X+3,Y-6,-15,-44);
 cutout(d,lean-4,-53-bob,lean+4,-51-bob,6,-38,3,-34,-10,-34,X+2,Y,-16,-41);
 cutout(b,lean-5,-52-bob,lean+2,-50-bob,-6,-42,X+3,Y-2,X+6,Y-7,-11,-46);
 cutout(h,lean-4,-52-bob,-11,-45,X+4,Y-6,-13,-45);
 thread(lean-6,-50-bob,-11,-42,X+4,Y-5,honey);seg(X+3,Y-4,X+2,Y,amber);
 seg(-10,-40,-6,-44,h);rect(-12,-38,2,1,amber)
}
function drawnMount(r,x,y){
 let q=r.trot||0,w=r.weight||0,t=(r.cycle||0)*2*PI,stop=r.clip==='brake';
 let lift=round(w*(.62+q*.5)*(1-cos(t*2+.16))+(1-w)*sin(T*1.65)*.64);
 let nod=round(w*sin(t*2-.45)*1.48+(1-w)*sin(T*1.45)+(stop?1:0));
 let robe=G.era?'#14808a':'#ae3343',trim=G.era?'#83e3cf':'#f78849',shade=G.era?'#113e5d':'#61213b';
 let hair='#3c2837',deep='#574054',coat='#8f7370',edge='#caa085',silver='#f5dfb1',hide='#66352e';
 let off=G.task||G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47);
 shadow(x,y,31,3);poly('#2817334a',x-11,y,x+13,y,x+sun*38+13,y+6,x+sun*38-11,y+6);
 local(x,y,()=>{
 if(r.turn>0&&!off){
 let u=clamp(1-r.turn/.203,0,1);
 if(u>.3&&u<.7){turnFrame(r,robe,trim,shade,nod);return}
 let z=Math.min(u,1-u)/.3;c.scale((u<.5?-1:1)*(1-.32*z*z),1)
 }
 function leg(fore,near){
 let {x:h,y:v,joint:k,mid:l,fold,plant}=hoof(r,fore,near);
 let thigh=fore?12:-16,hip=-25-lift,j=fore?11+(k-15)*.36:-11+(k+18)*.4,mid=-18-lift-fold;
 let angle=plant?1:1+round(fold*1.6);
 // Thigh and upper forelimb lead to separate stifle/hock and elbow/carpus.
 let fet=h-angle,base=v-3;
 for(let a=1;a>=0;a--){
 let col=a?ink:near?coat:'#5f4753';
 seg(thigh-3-a,hip-3-a,j-2-a,mid-3-a,col,6+a*2);
 seg(j-2-a,mid-3-a,k-1-a,l-1-a,col,3+2*a);
 seg(k-1-a,l-1-a,fet-1-a,base-a,a?ink:near?edge:'#77535c',2+2*a);
 seg(fet-1-a,base-a,h-1-a,v-1-a,a?ink:near?silver:coat,2+2*a)
 }
 if(near){
 seg(j+1,mid-2,k+1,l,edge);seg(k,l,fet,base,'#f2cfa0');
 rect(k-1,l-1,2,2,hair);rect(fet,base,2,1,'#ffeece')
 }
 rect(h-2,v,5,2,ink);rect(h-2,v-1,4,1,near?hair:deep);rect(h+1,v,2,1,near?'#bf9473':coat);
 if(plant)rect(h-3,-1,7,1,'#412238a6')
 }
 leg(false,false);leg(true,false);
 if(w>.45&&!prefs.reduce)for(let j=0;j<10;j++){
 let a=((r.cycle||0)*2+j/10)%1;
 rect(-16-a*26,-2-a*9+sin(j)*2,2+a*3,1+a*2,night?'#ffcd8834':'#ffd59560')
 }
 let lean=round(w*(1+q*2+sin(t*2-.45)*.7))-(stop?3:0),bob=round(w*(q+1)*sin(2*t-.38)),breeze=round(w*(4+q*5)+sin(T*4));
 let graze=r.graze||0,gx=round(graze*8)+nod,gy=round(graze*23)+nod;
 local(0,-lift,()=>{
 let tip=-25+round(3*sin(T*3.4)-w*6),end=-8-w*4+sin(t)*w*1.2;
 thread(-18,-31,-28,-26,tip,end-5,ink,3);thread(-18,-31,-27,-25,tip,end-5,coat);
 cutout(hair,tip+2,end-9,tip+4,end-3,tip+1,end,tip-3,end+2,tip-1,end-6);seg(tip,end-5,tip-1,end-1,deep);
 cutout(ink,-22,-28,-19,-34,-13,-36,-4,-35,7,-34,14,-37,21,-31,20,-24,17,-20,6,-17,-7,-17,-19,-20,-22,-23);
 cutout(coat,-21,-28,-18,-33,-12,-35,4,-33,14,-36,20,-31,19,-24,16,-21,6,-18,-7,-18,-18,-21,-21,-23);
 cutout(deep,-21,-26,-13,-23,10,-22,17,-26,17,-21,6,-18,-8,-18,-19,-21);
 cutout(edge,-19,-30,-16,-34,-10,-34,-8,-32,-14,-32);
 seg(-19,-32,-14,-34,silver);seg(-6,-20,5,-19,edge,2);
 // Neck follows the jaw down to the verge while the withers stay on the body.
 cutout(ink,5,-32,18+gx,-48+gy,24+gx,-44+gy,26+gx,-38+gy,21+gx,-34+gy,20,-25,14,-22);
 cutout(coat,7,-32,19+gx,-46+gy,23+gx,-42+gy,25+gx,-38+gy,21+gx,-35+gy,19,-25,15,-23);
 cutout(edge,16,-23,22+gx,-42+gy,25+gx,-38+gy,20,-26);
 seg(8,-33,18+gx,-45+gy,hair,3);
 for(let j=0;j<6;j++)seg(9+(9+gx)*j/6,-34+(-10+gy)*j/6,8+(9+gx)*j/6,-37+(-10+gy)*j/6,hair,2);
 local(23+gx,-42+gy,()=>{
 let a=sin(T*3.8)*1.5+sin(t)*w,b=-3+round(sin(T*1.39)>.91?4:0)+graze*7;
 for(let [ex,ey,col] of [[4+a,-13,deep],[-6+b-a,-12,coat]]){
 cutout(ink,-4,-1,ex-2,ey+4,ex-1,ey,ex+2,ey+1,ex+3,ey+6,0,1);
 seg(-2,-3,ex,ey+2,col,2);seg(-2,-3,ex+1,ey+3,'#da9679')
 }
 glyph(-6,-5,[
 '..iiiiiiii....','..idcaaaali...','.idcccaacaai..','idcccccscchi..','idcdccaaiiaci.','idcdcaaacicai.','idddcccccaali.','.iddccacccahal.','..iddcccsaasal.','...iddccsllllli','....idddsliiisi','.....iidsllssi.','.......iiisssi.','.........iiii..'
 ],{i:ink,d:deep,c:coat,a:edge,l:silver,s:'#cd9a7b',h:honey});
 if(sin(T*2.7)>.986)rect(3,-1,2,2,coat);else rect(4,-1,1,1,linen);
 seg(-4,-3,1,5,hide,2);seg(-4,-3,1,5,amber);seg(3,5,7,2,hide,2);seg(4,5,7,3,amber);
 rect(-2,1,3,3,hide);rect(-1,1,2,2,honey);
 if(graze>.88)for(let j=0;j<3;j++)seg(7,7,11+j*2+sin(T*7+j)*2,10+j,'#81943e')
 })
 });
 leg(false,true);leg(true,true);
 local(0,-lift,()=>{
 // A patterned wool pad, leather skirt, side pouch and girth.
 cutout(ink,-16,-34,10,-35,10,-21,6,-18,-15,-20);
 cutout(shade,-15,-34,9,-34,9,-22,6,-19,-14,-21);
 rect(-14,-32,22,8,robe);rect(-15,-24,24,1,trim);rect(-15,-22,24,1,honey);
 for(let j=0;j<6;j++){let u=j*4-14;rect(u,-26,1,1,honey);rect(u+1,-28,2,2,trim);rect(u,-20,1,2+j%2,amber)}
 rect(-12,-37,21,5,ink);rect(-9,-36,16,2,'#b3633a');rect(-10,-34,17,1,amber);
 glyph(-21,-32,['.iiiiiiiii.','iccccccccbi','ihaaahaacbi','ibbbhbbbbbi','iccbhbbbcbi','iaachccaabi','iccccccccbi','.ibbbbbbbi.'],{i:ink,c:'#954335',b:'#552436',a:'#cb7140',h:honey});
 if(G.pack||G.haul||G.delivery!=null)wares(-17,-34,G.pack||'block');
 if(off)return;
 if(typeof seatedPose==='function'&&seatedPose(r,q,gx,gy,bob))return;
 mantle(lean,bob,breeze);
 cutout(ink,lean-4,-55-bob,lean+4,-54-bob,7,-43,5,-36,-7,-36);
 cutout('#f6dca5',lean-3,-54-bob,lean+3,-53-bob,6,-43,4,-37,-5,-37);
 seg(lean,-49-bob,1,-42,'#ab6851',2);rect(-6,-41,12,3,hide);rect(-6,-41,12,1,amber);
 cutout(ink,-6,-38,4,-38,9,-33,5,-24,0,-24,1,-31,-5,-32);
 cutout(robe,-5,-38,4,-37,8,-33,4,-26,1,-26,3,-32,-5,-33);
 seg(-4,-34,4,-33,trim);seg(5,-33,3,-27,amber,2);
 glyph(-1,-28,['.ibbbbi','.ibhabi','ibbcbi.','ibaabbii','ibbbbbbi','iiiiiiii'],{i:ink,a:amber,b:hide,h:honey,c:robe});
 leader(lean,bob,breeze);
 seg(lean-5,-51-bob,lean,-48-bob,robe,3);seg(lean-4,-51-bob,lean+2,-48-bob,trim);
 let hx=12+lean+nod,hy=-41-bob;
 thread(hx,hy,18,-28+gy,24+gx,-37+gy,ink,2);thread(hx,hy,18,-28+gy,24+gx,-37+gy,amber);
 seg(lean-3,-49-bob,lean+1,-42-bob,ink,6);seg(lean+1,-42-bob,hx,hy-2,ink,5);
 seg(lean-2,-48-bob,lean+2,-41-bob,robe,4);seg(lean+1,-41-bob,hx,hy-1,trim,3);
 seg(lean-3,-48-bob,lean+2,-40-bob,honey);rect(hx-2,hy-1,2,4,linen);rect(hx+1,hy-1,3,3,'#fcb56e');
 if(night){
 let u=hx+round(1.7*sin(T*3+t)),v=hy+8;
 seg(hx+2,hy,u+2,v-2,ink);rect(u-1,v-2,7,9,ink);rect(u,v,5,5,amber);rect(u+1,v,3,4,linen);
 glow(u+2,v+2,31,'#ff942986')
 }
 })
 },r.dir)
}
// The pivot is a frontal drawing with staggered steps. It sits between
// the two profile poses; ears, muzzle and trailing cloth turn separately.
function turnFrame(r,robe,trim,shade,bob){
 let u=clamp((.143-r.turn)/.082,0,1),yaw=round((u-.5)*12),sway=round(-yaw*.58);
 let deep='#4b2938',bay='#ad6350',hair='#ffdf95';
 for(let j of [-1,1]){
  let v=j===1?u:1-u,f=j*8+sway,up=round(4*sin(v*PI)*v),hem=round(sin(T*4+j)*2);
  seg(f-2,-26,f-2,-7-up,ink,5);seg(f-1,-24,f-1,-7-up,bay,3);
  rect(f-2,-6-up,5,3,'#da9b6b');rect(f-2,-3-up,5,3,ink);
  cutout(ink,0,-55,j*12,-49,j*18+sway,-20+hem,0,-23);
  cutout(shade,0,-54,j*11,-48,j*16+sway,-22+hem,0,-25);
  seg(j*9,-45,j*15+sway,-25+hem,robe,2);seg(j*10,-43,j*14+sway,-25+hem,trim);
  // Bent knee, folds of the rider's tunic and the boot.
  seg(j*9-3,-37,j*11-3,-25,ink,6);seg(j*9-2,-37,j*11-2,-27,linen,4);
  seg(j*10,-34,j*12,-28,'#b7673c',2);rect(j*11-2,-25,5,5,deep);rect(j*11-2,-25,5,1,amber)
 }
 disk(0,-29,11,11,ink);disk(0,-29,10,10,bay);
 for(let j of [-1,1]){
  let a=j*6+round(yaw*.63),up=round(Math.max(0,5*sin(PI*u*2)*j));
  seg(j*6-3,-25,a-3,-13-up,ink,6);seg(a-3,-13-up,a-2,-5-up,ink,5);
  seg(j*6-2,-25,a-2,-13-up,'#df9f6b',4);seg(a-2,-13-up,a-1,-5-up,'#ffdea8',3);
  rect(a-1,-13-up,3,2,'#b56240');rect(a-2,-3-up,5,3,ink);rect(a,-3-up,2,1,'#b58056');
  seg(j*8,-29,j*5,-21,hair,2)
 }
 disk(0,-46,10,10,ink);disk(0,-46,9,9,robe);
 for(let j of [-1,1]){
  seg(0,-43,j*6,-52,trim,2);seg(j*7-2,-50,j*11-2,-42,ink,5);
  seg(j*7-1,-50,j*11-1,-42,linen,3);
  seg(j*11,-42,j*6,-40,'#b86a3f',3);rect(j*10,-44,3,2,trim);
  thread(j*9,-40,j*14,-30,yaw+j*4,-35,deep,2);thread(j*9,-40,j*14,-30,yaw+j*4,-35,amber)
 }
 leader(round(yaw*.3),bob+1,0,true);
 local(yaw,-round(sin(u*PI)),()=>{
 for(let j of [-1,1]){
  let tip=j*8-round(yaw*.3);
  seg(j*4-2,-43,tip-2,-53,ink,4);seg(j*4-1,-43,tip-1,-52,bay,2);
  seg(j*4,-44,tip,-52,hair)
 }
 glyph(-8,-47,[
  '......iiiii......','....iibbbhbii....','..iikbbtthhbkki..','.ikbtthhllhtbbki.',
  '.ibtttthlhhttbbi.','iktkkiitttikkktki','ihkiliitttilikhhi','ikkkiithhtiiikkki',
  '.iibttthlhttbii..','..igtthhhhttgi...','..igbttthttbgi...','..ilggggggggli...',
  '...ikttttttki....','...iklllhhlki....','...ihllllhhhi....','...ihkklhlkhi....',
  '...ihkkhhkkhi....','....ihhhhhhi.....','.....iikkki......'
 ],{i:ink,k:deep,b:bay,t:'#df915d',h:hair,l:linen,g:'#7b382a'});
 rect(-5,-36,10,1,amber);rect(0,-36,2,1,linen)
 })
}
// Separate the pack animal, limb rig, tack, reins, clothing and rider.
// Positions are the bridle ring in the source cell, relative to ground.
const muzzleX=[20,20,20,20,20,20,20,20,20,20,21,21,21,20,19,19,19,19,20,21,20,20,20,20,20,20,20,20,21,22,23,22,20,19,19,20,20,20,20,20,21,21,20,16,16,16];
const muzzleY=[17,17,18,19,18,17,17,18,19,18,19,18,17,17,17,17,18,19,19,19,20,20,20,20,20,20,20,21,21,21,20,16,16,17,18,19,19,19,20,19,17,13,6,1,1,1];
function saddleFrame(r){
 let t=r.restTime||0;
 if(r.graze>.03&&Math.abs(r.v)<14)return r.graze>.97?framesOf(43,3,7):38+round(r.graze*5);
 if(Math.abs(r.actual||r.v)>.2||r.weight>.18)return (r.trot>.55?10:0)+Math.floor((r.cycle||0)*10)%10;
 let idle=(t+4.9)%7.2;
 if(G.alert&&!G.alert.retreat)return 27+round((1+sin(T*5))*1.5);
 return idle<1.8&&!prefs.reduce?20+Math.floor(idle*10):20
}
// Limb lengths stay in local art units. Separate shin and pastern movement
// lets the body advance continuously between stepped drawings.
function articulatedLeg(r,front,near,up){
 const f=r.feet?.[(near?0:2)+(front?1:0)];
 const dx=f?.dx??(near?-3:3),lift=f?.lift||0,b=clamp(lift/7.6,0,1);
 let hip=front?(valleySheets.jennet?11:13):-16,hx=hip+dx,hy=-3-lift;
 let knee=(front?hip:-18)+(front?.55:.66)*dx+(front?4:-2.1)*b,ky=-11-.45*lift-up*.25,
 elbow=(front?10:-13)+.29*dx+(front?-1:1)*b,ey=-17-up*.72-b;
 let ankle=hx-1.2-b*.56,ay=hy-2.65;
 const stripe=near?'#fff0c2':'#cf926c',tan=near?'#d59b6d':'#874e46',warm=near?'#ffe2ac':'#95604f';
 for(let z=1;z>=0;z--){
  let stroke=(x,y,u,v,s,k)=>{let l=(s>>1)+z;seg(x-l,y-l,u-l,v-l,z?'#332034':k,s+2*z)};
  stroke(hip,-22-up,elbow,ey,front?5:6,tan);
  stroke(elbow,ey,knee,ky,3,warm);stroke(knee,ky,ankle,ay,2,warm);
  stroke(ankle,ay,hx,hy,2,tan)
 }
 if(near){
  // Shade the inside of the thigh; ivory outside edge leads into the sock.
  seg(hip-2,-22-up,elbow-2,ey,'#9f5739',2);
  seg(hip+1,-22-up,elbow+1,ey,'#edb573',2);
  seg(elbow-1,ey,knee-1,ky,'#bd7249');
  seg(elbow+1,ey-2,knee+1,ky,stripe);seg(knee+1,ky,ankle+1,ay,stripe);
  rect(knee-1,ky-1,2,2,'#af725e');rect(ankle-1,ay,2,2,'#ac6544')
 }
 rect(hx-2,hy,4,3,'#211b2c');rect(hx+2,hy+1,1,2,'#392432');
 rect(hx,hy,2,1,'#a76a54');
 if(!f?.air)rect(hx-3,0,7,1,'#32152c81')
}
function sunCloak(lean,bob,air,teal){
 let mid=teal?'#0c7487':'#aa2344',base=teal?'#103c68':'#621e40',lit=teal?'#3cc8bc':'#f35039';
 let fx=-24-air,fy=-28-air*.82+sin(4.2*T)*2;
 let left=lean-5,top=-52-bob;
 cutout(ink,left,top,lean+3,top+4,-3,-35,-16,-33,fx+5,fy+2,fx,fy,fx+4,fy-6,-18,-43);
 cutout(base,left,top+1,lean+2,top+5,-6,-36,-13,-35,fx+4,fy,fx+6,fy-5,-17,-43);
 cutout(mid,left,top+1,lean-1,top+2,-10,-40,fx+2,fy,fx+6,fy-6,-14,-44);
 cutout(lit,left,top+1,left+3,top+2,-13,-43,fx+6,fy-5,-15,-45);
 thread(left,top+2,-16,-41,fx+3,fy-1,honey);thread(left+1,top+4,-13,-39,fx+8,fy-1,base);
 seg(-10,-39,-4,-45,lit);rect(fx+3,fy,2,3,amber);rect(fx+7,fy,1,2,honey);
}
function wayfarer(r,id,ringX,ringY,w,q,t){
 let teal=G.era,trim=teal?'#75f2dc':'#fe9b40',robe=teal?'#238995':'#c13632',shade=teal?'#0f3f5b':'#6d1d39';
 let off=G.task||G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47);
 let stop=r.clip==='brake',breeze=round(w*(5+q*7)+sin(4*T));
 let lean=round(w*(1+q*2+sin(t*2-.45)*.55)+clamp((r.lean||0)*1.25,-2,2)+(r.graze||0)*2)-(stop?3:0);
 let bob=round(w*(q+1)*sin(2*t-.38)+(1-w)*sin(T*1.83)*.6);
 // Saddle under the rider and a stitched pad above the girth.
 cutout(ink,-20,-34,-15,-38,7,-38,11,-33,7,-19,-12,-20,-16,-24);
 cutout(shade,-18,-34,-14,-36,7,-36,9,-33,6,-20,-12,-21,-15,-24);
 rect(-13,-34,21,9,robe);rect(-12,-25,19,1,trim);rect(-12,-23,18,1,honey);
 for(let j=0;j<5;j++){let u=j*4-12;rect(u,-26,1,1,honey);rect(u+1,-28,2,2,trim);rect(u,-21,1,2+j%2,amber)}
 rect(-10,-37,17,3,'#693338');rect(-8,-36,15,1,amber);
 glyph(-21,-32,['.iiiiiiiii.','iccccccccbi','ihaaahaacbi','ibbbhbbbbbi','iccbhbbbcbi','iaachccaabi','iccccccccbi','.ibbbbbbbi.'],{i:ink,c:'#954335',b:'#552436',a:'#cb7140',h:honey});
 let fine=!!valleySheets.riders;
 if(!off&&!fine){
 sunCloak(lean,bob,breeze,teal);
 cutout(ink,lean-6,-55-bob,lean+4,-54-bob,6,-43,5,-36,-7,-36);
 cutout('#ffe3af',lean-5,-54-bob,lean+3,-53-bob,5,-43,4,-37,-6,-37);
 seg(lean,-49-bob,1,-42,'#ba7353',2);rect(-6,-42,12,3,oak);rect(-6,-42,12,1,amber);
 cutout(ink,-7,-39,3,-39,9,-34,6,-25,1,-24,2,-31,-6,-32);
 cutout(robe,-6,-39,3,-38,8,-34,5,-26,2,-26,3,-32,-5,-33);
 seg(-5,-36,5,-34,trim);seg(6,-33,4,-27,honey);
 glyph(0,-29,['.ibbbbi','.ibhabi','ibbcbi.','ibaabbii','ibbbbbbi','iiiiiiii'],{i:ink,a:amber,b:oak,h:honey,c:robe});
 // Free scarf tail and a sun bleached linen wrap, with a different
 // headband and beard for each epoch.
 let crest=teal?'#64d6c5':'#ffd370',m={i:ink,k:'#351d2b',d:'#683337',m:'#a44c34',s:'#cd7347',a:'#fcac65',h:crest,c:robe,b:shade,l:linen,e:'#fff7dd'};
 local(lean,-bob,()=>{
 let f=round(2*sin(T*6)),z=-24-breeze;
 thread(-4,-61,-13,-52,z,-55+f,ink,3);thread(-5,-61,-14,-53,z,-55+f,crest,2);
 thread(-5,-60,-12,-56,z-3,-53+f,amber);
 glyph(-7,-68,[
 '.....iiiii.....','...iileeeeli...','..ileeellhhli..','.illlhhheellli.','ilhhllleeellhhi','ihcccchhhbbccci','ibbbhhelllllhi.','.ihllhhkaaaaai.','.ihhcbmsaiikka.','.ichbkdaasikaa.','ichbbkdsasmsali','ihhbdkkasskkai.','ihlcdkkkskdddi.','iblbbdkdkkmai..','.ibcdkkddkkki..','..ibbdkkdkki...','...ichdkkki....','....iibdki.....','......iii......'],m);
 if(sin(T*1.95)>.993)rect(3,-59,3,1,'#ba7046');
 if(teal){seg(-2,-56,2,-53,'#bf8664');rect(3,-54,2,1,'#dca475')}
 rect(-5,-52,8,2,shade);rect(-4,-52,6,1,crest)
 });
 }
 let hx=off?4:10+lean,hy=off?-34:-42-bob+round((r.graze||0)*4);
 if(fine&&!off){
  const fast=q>.53&&r.weight>.48&&r.clip!=='brake';
  hx=round(lean*.53)+(night?6:fast?10:12);
  hy=-37-round(bob*.5)+(night?-7:fast?-9:-10)
 }
 let slack=6+(1-w)*5;
 thread(hx,hy,(ringX+hx)/2-2,Math.max(hy,ringY)+slack,ringX,ringY,ink,2);
 thread(hx,hy,(ringX+hx)/2-2,Math.max(hy,ringY)+slack,ringX,ringY,amber);
 rect(ringX-1,ringY-1,3,3,oak);rect(ringX,ringY,2,2,honey);
 if(!off&&fine){
 local(round(lean*.53),-1,()=>seatedPose(r,q,0,0,bob))
 }else if(!off){
 let ex=lean+1,ey=-42-bob;
 seg(lean-5,-51-bob,ex-2,ey-2,ink,7);seg(ex-2,ey-2,hx-1,hy-2,ink,5);
 seg(lean-4,-50-bob,ex-1,ey-1,robe,5);seg(lean-4,-50-bob,ex-1,ey-3,trim,2);
 seg(ex-1,ey-1,hx,hy-1,trim,3);seg(ex,ey-1,hx,hy-1,linen);
 rect(hx-2,hy-2,2,4,shade);rect(hx+1,hy-1,3,3,'#fdb268');
 if(night){
 let u=hx+round(1.7*sin(T*3+t)),v=hy+8;
 seg(hx+2,hy,u+2,v-2,ink);rect(u-1,v-2,7,9,ink);rect(u,v,5,5,amber);rect(u+1,v,3,4,linen);
 glow(u+2,v+2,36,'#ff942986')
 }
 }
 if(G.pack||G.haul||G.delivery!=null)wares(-17,-31,G.pack||'block')
}


// Interstitial drawings pivot about the saddle, not the sprite center.
// The old heading is visible for the first two keys. Physics stays responsive.
function mountedTurn(r,u){
 if(!valleySheets.pivot||u>=.963)return false;
 const j=u<.193||u>.821?0:u<.37||u>.636?1:2;
 const flip=u<.408?-1:1;
 const w=[81,77,74][j],h=[74,74,75][j],pivot=[40,39,37][j];
 let frame=makeSprite(art,'pivot-shade'+G.era+'-'+j,w,h,()=>{
  c.drawImage(smallPlate('pivot'+G.era+'-'+j,'pivot',[j*136,G.era?136:0,136,136],w,h),0,0);
  c.globalCompositeOperation='source-atop';
  band(0,0,w,h,'#441d3221','#48132f20','#26163546');
  c.globalCompositeOperation='source-over'
 });
 local(round((u-.5)*3),0,()=>{
  draw(frame,-pivot,-h+1);
  // Eye glint, travel pack and lantern share anchors with each drawing.
  if(j===2){rect(-4,-39,1,1,honey);rect(4,-39,1,1,honey)}
  if(G.pack||G.haul||G.delivery!=null)wares([-18,-16,-13][j],-25,G.pack||'block');
  if(night){
   let a=[10,8,7][j],b=[-35,-34,-32][j];
   seg(a,-44,a+1,b-2,ink);rect(a-2,b-2,6,7,ink);rect(a-1,b,4,4,amber);rect(a,b,2,3,linen);glow(a,b,25,'#ff912a88')
  }
 },flip);
 return true
}
function donkey(r,x,y){
 if(!plates.actors)return drawnMount(r,x,y);
 const id=saddleFrame(r),w=r.weight||0,q=r.trot||0,t=(r.cycle||0)*2*PI;
 const up=round(w*(.62+q*.5)*(1-cos(t*2+.16)));
 const off=G.task||G.strike&&G.time-G.strike.t<.51&&at(G.strike.x,47);
 shadow(x,y,31,3);
 poly('#2817334a',x-11,y,x+13,y,x+sun*38+13,y+6,x+sun*38-11,y+6);
 local(x,y,()=>{
 if(r.turn>0&&!off){
 let u=clamp(1-r.turn/.203,0,1);
 if(mountedTurn(r,u))return;
 if(u>.3&&u<.7){turnFrame(r,G.era?'#14808a':'#ae3343',G.era?'#83e3cf':'#f78849',G.era?'#113e5d':'#61213b',round(sin(u*PI)*2));return}
 let z=Math.min(u,1-u)/.3;c.scale((u<.5?-1:1)*(1-.32*z*z),1)
 }
 if(valleySheets.jennet){
  hillDonkey(r,w,q,t,up);
  return
 }
 if(id<20){
 let endX=-29-round(3*sin(t)+w*5+q*4),endY=-10-round(sin(t+1)*1.6+q*8);
 thread(-19,-34,-32,-33,endX,endY,ink,3);thread(-19,-34,-32,-32,endX,endY,'#734044');
 cutout(ink,endX+2,endY-4,endX+3,endY+1,endX-2,endY+5,endX-6,endY+5,endX-3,endY+3);
 seg(endX,endY,endX-4,endY+4,'#532f42');
 articulatedLeg(r,false,false,up);articulatedLeg(r,true,false,up)
 }
 cel(id,0,-1-up,1.64,1,id<20?12:0);
 if(id<20){
 articulatedLeg(r,false,true,up);articulatedLeg(r,true,true,up);
 if(!prefs.reduce&&w>.35)for(let k=0;k<8;k++){
 let a=((r.cycle||0)*2+k/8)%1;
 rect(-19-a*22,-2-a*9+sin(k)*2,2+a*3,1+a*2,night?'#ffcd8834':'#ffd59560')
 }
 }
 local(0,-up,()=>{
 let mx=round(muzzleX[id]*1.64),my=-round(muzzleY[id]*1.64)-1;
 if(id<40){
 let ex=mx-9,ey=my-12,sw=round(sin(T*2.7)*1.6)+round(q*1.6);
 for(let [a,b] of [[5,1],[-3-sw,-1]]){
 cutout(ink,ex-2,ey,ex+a-2,ey-7,ex+a-1,ey-10+b,ex+a+2,ey-9+b,ex+a+2,ey-4,ex+1,ey+2);
 seg(ex,ey,ex+a,ey-7+b,'#c08360',2);seg(ex,ey-1,ex+a,ey-6+b,'#f8c992')
 }
 }
 if(id<40){
 rect(mx-5,my-8,3,2,ink);rect(mx-4,my-8,1,1,linen);
 seg(mx-10,my-10,mx-6,my-1,'#773c32',2);seg(mx-9,my-10,mx-6,my-1,honey)
 }
 if(id>=43)for(let j=0;j<3;j++)seg(mx,my-1,mx+5+sin(T*8+j)*2,my-6-j*2,'#8e903d');
 wayfarer(r,id,mx,my,w,q,t)
 })
 },r.dir||1)
}

// Torso and neck have a common socket under the front edge of the pad.
// The muzzle travels on the neck arc and the reins end on the physical bit.
// Feet are solved by gait(). No baked legs in these body drawings.
const bitPoints=[[26,-36],[27,-37],[27,-30],[27,-27],[23,-10],[21,-5]];
function jennetPiece(j){
 return smallPlate('jennet'+j,'jennet',[j%3*160,Math.floor(j/3)*128,160,128],80,64)
}
function hillDonkey(r,w,q,t,up){
 const graze=clamp(r.graze||0,0,1);
 let j=0,angle=(.068-.022*q)*w*sin(t*2+.6)+.028*(1-w)*sin(T*2.7);
 if(graze>.03){
  if(graze<.22)angle=graze*.88;
  else if(graze<.36){j=2;angle=(graze-.3)*1.12}
  else if(graze<.64){j=3;angle=(graze-.4)*1.57}
  else if(graze<.86){j=4;angle=(graze-.77)*1.48}
  else{j=5;angle=(graze-.98)*1.18-.043*(1+sin(T*9))}
 }else if(!w&&G.alert&&!G.alert.retreat){j=1;angle=sin(T*4)*.03}
 angle=round(angle*27)/27;
 let [mx,my]=bitPoints[j];
 const cx=8,cy=-30,dx=mx-cx,dy=my-cy;
 mx=round(cx+dx*cos(angle)-dy*sin(angle));my=round(cy+dy*cos(angle)+dx*sin(angle));
 let k=sin(T*3.1+sin(T*.69)+t),flick=Math.pow(Math.max(0,sin(T*1.63)),6);
 let endX=-23-round(k*2+w*(8+5*q)+flick*8),endY=-10-round(sin(T*3.4)*1.3+w*4+q*7+6*flick);
 thread(-18,-31-up,-24,-32-up,endX,endY,ink,3);thread(-18,-31-up,-24,-31-up,endX,endY,'#aa6545',2);
 cutout(ink,endX+2,endY-4,endX+2,endY,endX-2,endY+5,endX-5,endY+5,endX-3,endY+2);
 seg(endX,endY,endX-3,endY+4,'#894437');seg(endX-1,endY,endX-4,endY+3,'#562936',2);
 articulatedLeg(r,false,false,up);articulatedLeg(r,true,false,up);
 let body=makeSprite(art,'runner'+j+'/'+angle,87,68,()=>{
  c.translate(40,67);c.imageSmoothingEnabled=false;
  // Keep the shoulder overlap below the ear line as the head grazes.
  c.drawImage(jennetPiece(0),0,23,54,41,-40,-41,54,41);
  c.save();
  c.translate(cx,cy);c.rotate(angle);c.translate(-cx,-cy);
  c.drawImage(jennetPiece(j),49,0,31,64,9,-64,31,64);
  c.restore()
 });
 draw(body,-40,-67-up);
 articulatedLeg(r,false,true,up);articulatedLeg(r,true,true,up);
 if(!prefs.reduce&&w>.35)for(let k=0;k<8;k++){
  let a=((r.cycle||0)*2+k/8)%1;
  rect(-19-a*22,-2-a*9+sin(k)*2,2+a*3,1+a*2,night?'#ffcd8834':'#ffd59560')
 }
 local(0,-up,()=>{
  if(graze>.96)for(let h=0;h<3;h++)seg(mx+2,my+1,mx+8+sin(T*9+h)*2,my+2-h*2,h?'#8c842b':'#a09838');
  if(j===0&&sin(T*1.58+.93)>.997)rect(mx-1,my-7,4,1,'#774237');
  wayfarer(r,0,mx,my,w,q,t)
 })
}
