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
function donkey(r,x,y){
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
function turnFrame(r,robe,trim,shade,bob){
 let yaw=round((.102-r.turn)*114);
 for(let j of [-1,1]){
 let a=j*7-yaw/2;
 seg(a,-27,a,-6,'#604857',3);rect(a,-6,3,4,'#c3967d');rect(a,-3,4,3,ink);
 cutout(shade,0,-51,j*11,-39,j*15,-22,0,-26);
 seg(j*9,-37,j*12,-24,ink,5);seg(j*9,-37,j*12,-26,robe,4)
 }

 disk(0,-28,11,10,ink);disk(0,-28,10,9,'#876565');
 for(let j of [-1,1]){seg(j*4,-24,j*5+yaw*.6,-4,'#aa8371',4);rect(j*5+yaw*.6,-4,4,2,linen);rect(j*5+yaw*.6,-2,5,2,ink)}
 rect(-6,-52,13,16,robe);rect(-5,-48,11,2,trim);leader(0,bob,0,true);
 for(let j of [-1,1]){seg(j*6,-50,j*9,-40,trim,4);seg(j*9,-40,yaw+j*4,-36,amber,2)}
 local(yaw,bob,()=>{
 for(let j of [-1,1]){seg(3*j,-43,8*j,-55,ink,4);seg(3*j,-43,8*j,-54,'#b37261',2)}
 disk(1,-38,8,9,ink);disk(1,-38,7,8,'#aa8577');
 for(let j of [-1,1]){rect(5*j,-41,2,2,ink);rect(6*j,-42,1,1,linen)}
 disk(1,-32,5,4,'#eed0a6');rect(-4,-36,11,2,'#76362d');rect(-2,-33,2,1,ink);rect(3,-33,2,1,ink)
 })

}
