// Painted horizontal stage. All silhouettes, motifs and frames are generated locally.
const duskTones=[
 ['#36458b','#f99887','#ffdf94','#ffc590','#d47a67','#9a5060','#994754','#682e40','#301e33','#ec8945','#ffcf7e','#683848'],
 ['#247ea8','#7bd4d9','#fff1ac','#ffd495','#d8835d','#a4544c','#95473c','#6c3234','#381c2a','#dd8241','#ffcb74','#6a3540'],
 ['#2b2266','#ee7162','#ffbc65','#f89b5c','#cb5850','#80394c','#5a2a4a','#3b233f','#211730','#b25435','#ffa755','#4c2640'],
 ['#080e30','#202960','#b17086','#735884','#404074','#262453','#191f43','#151937','#090e24','#494068','#9e7590','#211932']
];
let lastRoadPhase='',roadFade=null,ridges={},bgTag='',landWidth=1400,stageY=0;
const landArt=new Map();
function scenicLayer(id,drawLayer){
 let b=document.createElement('canvas');b.width=landWidth;b.height=H;
 let save=c;c=b.getContext('2d');c.imageSmoothingEnabled=false;
 try{drawLayer(rng(G.seed+id*1273+G.site*387))}finally{c=save}
 return b
}
function escarpment(x,y,w,h,top,face,dark,r){
 let cuts=[0],hh=[];
 for(let i=1;i<14;i++)cuts.push(i/14+.042*r());
 cuts.push(1);
 for(let i=0;i<cuts.length;i++){
 let k=cuts[i];hh.push(h*(k<.18||k>.89?r()*.23:k<.34||k>.76?.43+r()*.29:.93+r()*.07))
 }
 for(let i=1;i<cuts.length;i++){
 let a=Math.floor(x+cuts[i-1]*w),b=Math.floor(x+cuts[i]*w),z=hh[i],shine=i%4<2;
 let hue=shine?face:dark;
 rect(a,y-z,b-a+1,z+2,hue);
 poly(shine?face:dark,a,y-z,a-2-r()*7,y,a+4,y);
 rect(a,y-z,b-a+1,2,top);
 for(let j=0;j<6;j++){
 let l=a+(b-a)*r(),m=y-z+z*r();rect(l,m,1+r()*2,r()*(y-m),j%2?'#220e333d':'#ffb0661c');
 if(j%2===0)rect(l,m,b-l,1,'#ffb78a37')
 }
 }
 for(let i=0;i<5;i++){
 let X=x+w*r(),Y=y-r()*h*.3;
 poly(face,X-w*.13,y+1,X,Y,X+w*.11,y+1);
 poly(dark,X,Y,X+6,y,X+w*.14,y+1)
 }
}
function makeRidgeArt(){
 let tag=[W,H,G.site,G.phase,G.seed].join('/');
 if(bgTag===tag)return;
 bgTag=tag;landArt.clear();poses.clear();let k=duskTones[G.phase],y=stageY;
 ridges.sky=scenicLayer(1,r=>{
 let grad=c.createLinearGradient(0,0,0,y);grad.addColorStop(0,k[0]);grad.addColorStop(.51,k[1]);grad.addColorStop(.9,k[2]);grad.addColorStop(1,k[3]);rect(0,0,landWidth,H,grad);
 for(let i=0;i<1300;i++){
 let x=r()*landWidth,t=r()*y*.7;rect(x,t,night?1:r()*10,1,night?(i%17?'#fff5dc87':'#ffebc5'):'#ffffda12');
 if(i%80===1&&night){rect(x-1,t,3,1,'#ffe7ce93');rect(x,t-1,1,3,'#eafaff93')}
 }
 for(let i=0;i<33;i++){
 let x=r()*landWidth,t=y*(.22+r()*.43),shade=night?'#5c57812e':'#ffe6ad43';
 for(let j=0;j<20;j++){rect(x+r()*56,t+r()*7,4+r()*32,1+(j%3),shade)}
 rect(x-7,t+9,100,1,night?'#cb9bd126':'#fff6b977')
 }
 });
 ridges.haze=scenicLayer(2,r=>{
 for(let x=-70;x<landWidth;x+=40){
 let h=r()*35+21,b=y-36;poly(k[3],x-112,b,x,b-h,x+126,b,x+126,y,x-97,y);
 poly(k[4],x,b-h,x+12,b-h*.7,x+68,b,x+112,b)
 }
 for(let x=-55;x<landWidth;x+=95)escarpment(x,y-30,65+r()*127,22+r()*45,k[3],k[4],k[5],r)
 });
 ridges.rock=scenicLayer(3,r=>{
 for(let i=0;i<9;i++){
 let x=i*183-75,b=y-22,h=G.site?53+r()*48:23+r()*57;
 escarpment(x,b,108+r()*75,h,k[4],k[5],k[6],r)
 }
 for(let x=0;x<landWidth;x+=2){
 let h=round(sin(x*.02)*9+sin(x*.057)*3+sin(x*.11)*2+19);
 rect(x,y-h-8,2,h+15,k[6]);rect(x,y-h-8,2,1,k[5])
 }
 for(let x=5;x<landWidth;x+=6+r()*15){
 let h=4+r()*12,t=y-15+sin(x*.034)*4;
 poly(k[7],x-h,t,x,t-h,x+h,t);rect(x-h*.7,t-1,h*1.5,4,k[7]);rect(x,t-3,2,3,r()>.35?k[7]:'#ffc075');
 if(r()>.64){seg(x-4,t-h,x-4,t,k[7]);rect(x-4,t-h,6,2,k[6])}
 }
 });
 ridges.bank=scenicLayer(4,r=>{
 for(let x=0;x<landWidth;x+=2){
 let h=round(11+sin(x/67)*3+r()*2);rect(x,y-h,3,h+4,k[7]);
 }
 for(let i=0;i<80;i++){
 let x=r()*landWidth,h=r()*16;
 poly(k[7],x-19,y-6,x-5,y-h-12,x+16,y-8);rect(x,y-h-6,1,2,'#fecb79')
 }
 for(let x=70;x<landWidth;x+=104+r()*110)silPalm(x,y-9,24+r()*38,k[7],k[7],r)
 });
 ridges.path=scenicLayer(5,r=>{
 let grad=c.createLinearGradient(0,y-18,0,H);grad.addColorStop(0,k[7]);grad.addColorStop(.19,k[9]);grad.addColorStop(.28,k[10]);grad.addColorStop(.37,k[9]);grad.addColorStop(.58,k[11]);grad.addColorStop(1,k[8]);rect(0,y-8,landWidth,H-y+10,grad);
 for(let i=0;i<4200;i++){let x=r()*landWidth,b=y-6+r()*(H-y);rect(x,b,1+r()*(i%9?5:21),1,i%3?'#3f192937':'#ffdf922b')}
 for(let j=0;j<55;j++){let x=r()*landWidth;rock(x,y+21+r()*19,r()*5+1,r)}
 });
 ridges.shadow=scenicLayer(6,r=>{
 for(let x=0;x<landWidth;x+=2){
 let t=y+(H-y)*.57+sin(x*.032)*6+sin(x*.083)*2;rect(x,t,2,H-t,k[8]);
 if(r()>.5)rect(x,t-1,3,1,k[7])
 }
 for(let j=0;j<130;j++){
 let x=r()*landWidth,t=y+(H-y)*(.56+r()*.42),s=5+r()*13;
 poly(k[8],x-s,t,x-s*.65,t-s*.69,x,t-s,x+s,t);
 for(let u=0;u<7;u++){let a=u/7*PI;seg(x,t,x+cos(a)*s*1.18,t-sin(a)*s*(.5+r()*.7),k[8],1)}
 if(j%4===0)rect(x-2,t-s,5,1,k[7])
 }
 })
}
function silPalm(x,y,h,ink,lite,r){
 let dx=(r()-.5)*h*.29;
 for(let a=0;a<h;a+=2){let t=a/h;rect(x+t*dx+sin(t*3)*4,y-a,Math.max(2,h*.072*(1-t*.37)),3,ink);if(a%4===0)rect(x+t*dx+sin(t*3)*4,y-a,1,1,lite)}
 for(let j=0;j<17;j++){
 let len=h*(.28+r()*.36),dir=j%2?1:-1,z=j/16;
 for(let i=0;i<22;i++){
 let t=i/21,X=x+dx+dir*len*t*(.3+z*.75),Y=y-h-h*.34*sin(t*2)*(1-z*.7)+t*t*(z-.5)*h*.74;
 rect(X,Y,2,2,i%5?ink:lite);if(i>3&&i%2===1)seg(X,Y,X+dir*3,Y+sin(t*PI)*h*.105,ink)
 }
 }
}
function slide(layer,offset){
 let x=-((round(offset)%landWidth+landWidth)%landWidth);
 for(;x<W;x+=landWidth)c.drawImage(layer,x,0)
}
function ridgeBackdrop(r){
 const x=r.cam,y=stageY;
 slide(ridges.sky,x*.065+325);
 let sx=W*.68-x*.037,sy=round(y*(H>W?.455:night?.37:G.phase===1?.335:.42));
 let rad=night?13:19;
 glow(sx,sy,night?66:92,night?'#9ebcff78':'#fff397bb');
 el(sx,sy,rad,rad,night?'#fff3c8':'#fff7b6');
 if(night){el(sx+4,sy-5,rad-2,rad-2,'#242b5c');for(let j=0;j<28;j++){let X=(j*113+135)%W,Y=round(22+sin(j*3.54)*y*.23+y*.23);if(sin(T*2+j)>.58){rect(X-1,Y,3,1,'#fff8edac');rect(X,Y-1,1,3,'#fff8edac')}}}
 else for(let j=0;j<5;j++)rect(sx-rad-4,sy+6+j*4,2*rad+5,1,'#ffb56f6b');
 slide(ridges.haze,x*.16+360);slide(ridges.rock,x*.36+401);
 slide(ridges.bank,x*.59+472);
 slide(ridges.path,x-W/2+825)
}
function streetTent(id,x,y,style){
 let r=ridge(),broken=id==='n0'&&(r.mode==='first'||G.choice===4&&day()<=2)||id==='home'&&G.tent<64;
 let tier=lv(id),dx=round(sin(T*3.7+x)*(r.mode==='first'||r.mode==='storm'?4:1));
 const fabric=[['#2a192b','#64333a','#a64a34','#d7743c','#f9b656','#ffe596'],['#211e36','#373054','#645374','#9f6b66','#e8a05a','#ffd685'],['#272539','#473447','#ac503e','#d9754c','#ecae62','#ffdb95'],['#142636','#193f4a','#315867','#537780','#f0974c','#ffda7c']][style];
 let key=[id,broken,style,tier,dx,G.choice,F().blue].join(':');
 c.drawImage(makeSprite(landArt,key,200,112,()=>{
 let f=fabric,u=100,b=91;shadow(u,b,75,5);
 rect(42,44,114,48,f[0]);rug(100,88,119,6,'#a14830');
 for(let i=0;i<4;i++){let m=54+i*27;rect(m,41,3,47,'#462533');rect(m,47,1,42,'#ba6e3c')}
 glow(110,77,32,'#ef672685');
 for(let n=0;n<2;n++){
 let l=n?1:-1;for(let i=0;i<26;i++){
 let ratio=i/26,top=39+ratio*26,k=round(sin(ratio*3)*6);
 rect(u+l*(21+k)-(!n?35:0),top,35,2,f[2]);
 rect(u+l*(26+k),top,3,2,f[3]);
 rect(u+l*(32+k),top,2,2,f[4]);rect(u+l*(36+k),top,2,2,f[1]);
 rect(u+l*(45+k),top,1,2,f[1])
 }
 for(let i=0;i<=24;i++){let z=i/24,A=27-z*z*14;let a=u+l*(A+sin(z*4)*2);rect(a-(n?0:30),64+i,30,1,f[2]);rect(a,64+i,2,1,f[4]);rect(a+6*l,64+i,3,1,f[1]);rect(a+12*l,64+i,2,1,f[3]);rect(a+16*l,64+i,4,1,f[1])}
 rect(u+l*43-11,64,23,3,f[4]);rect(u+l*43,66,2,5,f[5]);
 }
 for(let a of [-59,-26,24,57]){
 rect(u+a,33,3,59,'#432132');rect(u+a,34,1,56,'#ec954e');rect(u+a-1,52,5,4,'#e4ad55')
 }
 for(let i=0;i<37;i++){
 let t=i/36,span=14+54*t,yy=15+32*t,mid=100+dx*(1-t),drop=sin(t*PI)*5,band=([3,5,12,17,25,26,31,34].includes(i)?4:i%6?2:1);
 let a=mid-span,h=mid+span;
 seg(a,yy-3,mid,yy+drop,f[band],2);
 seg(mid,yy+drop,h,yy+(broken?13*t:-4),f[band===4?3:1],2);
 if(i===5||i===26)seg(a,yy-2,h,yy+(broken?13*t:-4),f[5])
 }
 for(let j=0;j<9;j++){let a=32+16*j;seg(88+j*3+dx,13,a,47+(broken?12*j/8:0),j%2?'#48192f5c':'#ffe2a037')}
 for(let i=0;i<34;i++){let a=34+i*4,Y=43+sin(i/33*PI)*4+(broken?14*i/33:0);rect(a,Y,4,4,f[0]);rect(a,Y+1,4,1,f[4]);rect(a+1,Y+4,2,2+i%3,f[i%2?3:1]);if(i%4===0)rect(a+1,Y+5,2,3,f[5])}
 for(let i of [-1,1]){
 let a=100+dx+i*11;rect(a,7,3,13,'#4d232c');seg(a,8,a+9+dx,8+dx,f[4],3);
 let n=100+i*66;seg(n,i===1&&broken?57:43,n+i*18,91,'#5a2937',2);seg(n,i===1&&broken?57:43,n+i*18,91,'#f3bf7b');rect(n+i*18-1,86,3,6,'#472033')
 }
 if(broken){poly('#1c162b',119,28,133,33,132,39,144,51,127,42,128,35)}
 if(id==='n0'&&G.choice===0||id==='home'&&F().patch){poly(id==='n0'?'#3087b1':'#d69963',114,24,133,27,147,39,122,37);for(let i=0;i<6;i++)rect(116+i*3,25+i*.48,2,1,'#ffde9e')}
 if(tier&&id==='home')for(let i of [-1,1]){seg(100+65*i,43,100+45*i,90,'#3b1d2b',4);seg(100+65*i,43,100+45*i,90,'#f9b05e',2)}
 jar(61,89,1.3);jar(50,90,.9);packRoll(132,90,f[3]);packRoll(147,89,f[1]);rect(84,48,1,19,f[4]);rect(81,66,7,8,f[1]);rect(82,68,5,4,'#ffd966');
 }),round(x)-100,round(y)-91);
 let torch=lv(id)||id==='home';if(torch){rect(x+43,y-26,3,27,'#522533');el(x+44,y-26,6,2,'#d88442');flame(x+44,y-29)}
 if(night||light)glow(x-16,y-18,45+sin(T*5)*3,'#ff8b2976')
}
function flame(x,y){
 let a=sin(T*7+x);glow(x,y,31+a*3,'#fe8c238f');rect(x-2,y-2,5,5,'#ff9222');rect(x-1+a,y-4,3,4,'#ffcf48');rect(x,y-1,2,3,'#ffffb2');
 for(let i=0;i<4;i++){let t=(T*.7+i/4)%1;rect(x+sin(i*4+t*8)*3,y-t*19,1,1,'#ffca69')}
}


function assAndRider(x,y,r){
 const v=Math.abs(r.v),step=r.walk*.253,moving=v>2,frame=moving?round(sin(step)*4):0,lift=moving?round(Math.abs(sin(step))*2):0;
 let ink='#201525',fur='#815258',dark='#4c303e',sand='#d79466',skin='#c9754e',linen='#ffd999';
 c.save();c.translate(round(x),round(y));c.scale(r.dir,1);
 el(0,0,26,3,'#21152f80');
 if(moving){for(let j=0;j<7;j++){let p=(T*2+j*.144)%1;el(-10-j-p*24,-2-p*6,1+p*2,.7+p,night?'#ffd4c92a':'#ffe19f55')}}
 // Four offset phases. The hoof remains low throughout the loaded part of a stride.
 function leg(i){
 let a=i%2?1:-1,z=step+[0,PI,PI+.34,.34][i],s=moving?sin(z):0,dx=round(s*5),up=moving?round(Math.max(0,-cos(z))*4):0;
 let knee=a*12+dx*.42,foot=a*11+dx,m=i<2?dark:fur;
 seg(a*11,-17-lift,knee,-8-up,m,4);seg(knee,-9-up,foot,-3-up,m,3);
 rect(foot,-4-up,2,3,i<2?'#966354':'#d99d72');rect(foot-1,-2-up,5,2,ink)
 }
 leg(0);leg(1);
 seg(-14,-18,-20,-12+sin(T*5),ink,2);seg(-20,-12+sin(T*5),-20-sin(T*4)*3,-5,ink,3);
 c.save();c.translate(0,-lift);
 el(0,-17,17,8,ink);el(-1,-18,16,7,fur);el(3,-15,10,4,sand);
 rect(-11,-22,22,4,'#a27160');rect(-14,-20,3,7,'#704851');
 let nod=round(moving?sin(step)*1.3:sin(T*1.6));
 c.save();c.translate(0,nod);
 poly(dark,7,-21,14,-33,20,-30,16,-14,10,-10);
 poly(fur,8,-20,15,-32,19,-29,15,-16,11,-14);
 for(let i=0;i<5;i++)rect(10+i,-24-i*2,3,2,ink);
 seg(16,-29,12+sin(T*3),-40,ink,3);seg(18,-30,19,-41,ink,3);seg(16,-32,14,-38,'#d79873');rect(20,-39,1,7,'#eba982');
 poly(ink,14,-32,21,-33,29,-25,27,-21,20,-23,14,-26);
 poly('#96675d',15,-31,21,-32,28,-25,26,-22,20,-25,16,-26);
 rect(17,-32,5,1,sand);rect(21,-30,2,2,ink);rect(21,-30,1,1,'#fff6bb');
 rect(24,-25,5,4,'#d9b794');rect(27,-25,2,1,ink);rect(25,-22,4,1,dark);
 seg(17,-31,23,-24,'#ae452e',2);seg(23,-24,25,-28,'#f3a343');rect(20,-28,2,2,'#ffe19a');
 seg(23,-24,14,-20,ink);seg(14,-20,8,-27-nod,ink);c.restore();
 c.restore();leg(2);leg(3);
 c.translate(0,-lift);
 rect(-12,-25,21,10,'#4e2431');rect(-12,-24,20,7,'#9b3329');rect(-12,-22,20,1,'#ec9943');rect(-12,-18,20,1,'#ffb950');
 for(let i=-11;i<9;i+=4){rect(i,-20,2,1,'#ffe5a0');rect(i,-17,1,2,'#d57f3d')}
 let breeze=round(sin(T*5)*2),reach=v>95?6:1;
 // Robe, satchel and saddle.
 poly('#181833',-7,-39,1,-37,-2,-23,-16-reach,-21+breeze,-12,-30);
 poly('#185e71',-6,-37,-3,-35,-5,-25,-14-reach,-22+breeze,-11,-29);
 seg(-6,-36,-13-reach,-24+breeze,'#56b4b1',2);
 rect(-14,-23,7,8,'#743829');rect(-14,-23,7,2,'#cc773c');rect(-11,-21,1,5,linen);
 c.translate(v>110?1:0,round(sin(T*3)*.51));
 poly(ink,-6,-37,2,-38,5,-25,7,-22,-9,-22);
 poly('#207882',-5,-36,1,-37,4,-26,5,-23,-8,-24);
 rect(-3,-35,2,9,'#41a7a4');rect(-6,-28,10,2,'#8c422b');rect(0,-28,2,2,'#ffbe56');
 seg(0,-24,5,-20,'#174457',5);seg(5,-20,3,-14,'#075568',4);rect(3,-13,6,3,ink);rect(5,-13,3,1,'#cf753f');
 seg(-1,-35,3,-30,'#13405d',5);seg(-1,-35,3,-30,'#298891',3);rect(3,-31,2,4,linen);seg(5,-29,10,-28,skin,3);
 rect(-5,-46,10,10,ink);rect(-2,-44,8,7,skin);rect(2,-44,4,5,'#efaa67');rect(5,-41,2,2,'#e59354');
 rect(3,-42,2,1,ink);rect(0,-39,6,4,'#432438');rect(2,-36,3,3,'#302238');rect(4,-38,2,1,'#ad5d47');
 rect(-6,-47,12,4,'#de9d57');rect(-4,-49,8,3,linen);rect(-6,-46,12,2,linen);rect(-6,-44,13,2,'#a5442c');rect(-6,-42,4,8,'#efab52');rect(-6,-42,2,6,'#ffe9ac');rect(-7,-36,3,4,'#bf7138');
 seg(-5,-41,-13-reach,-38+breeze,'#fecb79',2);seg(-13-reach,-38+breeze,-18-reach,-39+breeze,linen);
 if(night||light||r.mode==='storm'){
 seg(11,-27,11,-23,ink);rect(8,-24,7,9,ink);rect(9,-23,5,6,'#f57a29');rect(10,-22,3,4,'#fff5b9');glow(12,-20,28,'#ff9b2b84')
 }
 c.restore()
}
function barrierArt(x,y,i,mode){
 let id=i?'right':'left',t=lv(id),q=projectAt(id),r=ridge(),power=warningWind()[i];
 c.save();c.translate(round(x)+(i?43:-43),round(y));c.scale(i?-1:1,1);
 c.drawImage(makeSprite(landArt,'footing',80,25,()=>{for(let j=0;j<7;j++)rock(16+8*j,14+j%3,4+j%4,rng(j*348))}),-40,-16);
 let h=16+13*t;
 if(q)h+=round(12*q.progress);
 if(t||q){
 for(let a of [-20,14]){seg(a,-h,a+6,-1,'#4c2832',4);seg(a,-h,a+6,-1,'#b76737',2)}
 for(let j=0;j<h-9;j+=5){
 let dx=-23-j*.07;
 rect(dx,-7-j,43,5,'#552b2d');rect(dx,-7-j,42,3,j%10?'#cc773d':'#9e5632');rect(dx,-7-j,41,1,'#e39a51')
 }
 for(let a of [-16,13]){seg(a,-h+3,a+2,-5,'#422833',3);seg(a,-h+3,a+2,-5,'#efb362');seg(a,-h+5,29,-1,'#98593b',3)}
 if(t===3){rect(-25,-38,46,16,i?'#246078':'#aa4235');for(let j=0;j<4;j++)rect(-25,-36+4*j,45,1,'#e6aa61')}
 }
 rect(-6,-h-12,2,h+12,'#713c33');let sway=sin(T*4)*2;
 poly('#c94526',-5,-h-12,13,-h-10+sway,10,-h-7+sway,14,-h-4+sway,-5,-h-5);seg(-5,-h-12,12,-h-10+sway,'#ffc45c');
 if(mode==='storm'||night)flame(-5,-h-13);
 c.restore()
}
function roadObjects(r,y,left,right){
 let warm=night||light;
 let trips=r.mode==='road';
 for(let i=-6;i<=6;i++){
 let X=i*165+65;if(X<left-99||X>right+99)continue;
 if(!trips&&[0,-1].includes(i))continue;
 let terrain=makeSprite(landArt,'palm'+i,208,186,()=>{
 let seed=rng(70822+i*695);if(i%3!==0)silPalm(104,162,46+seed()*63,night?'#131431':'#443337',night?'#2a2342':'#84603c',seed);
 for(let j=0;j<9;j++){let x=92+seed()*65;rock(x,175,seed()*6+2,seed);bush(x-18,176,seed()*6+2,seed)}
 });
 c.drawImage(terrain,X-104,y-172)
 }
 if(trips){
 for(let j=0;j<16;j++){let x=r.x-62-j*37;if(x<left-40||x>right+40)continue;person(x,y-6,{age:20,color:['#7a4542','#416775','#8b684d'][j%3]},true,1,j%2?'water':'cloth',1.2);if(j%3===0)goat(x-22,y,j)}
 return
 }
 for(let [id,x] of roadside){
 if(x<left-108||x>right+108)continue;
 if(id==='home'||id[0]==='n'){
 streetTent(id,x,y-6,id==='home'?0:+id[1]+1);
 if(id[0]==='n'){
 let f=+id[1],t=G.time*.58+f*7,z=x+round(sin(t)*28);
 let helping=r.mode==='welcome'&&f===0,goHome=helping&&G.choice===1,tie=helping&&G.choice===2;
 let p=villagers[[0,3,6][f]];
 if(goHome)z=x+r.age*81;
 if(tie)z=x+53;
 person(z-5,y+1,p,goHome||!tie&&Math.abs(cos(t))>.4,goHome?1:tie||cos(t)<0?-1:1,f===0&&(r.mode==='first'||tie)?'fix':'',1.28);
 if(helping&&G.choice===3)person(x-117+Math.min(64,r.age*34),y+4,villagers[3],r.age<2,1,'cloth',1.35);
 if(helping&&G.choice===0&&r.age<1.6){
 let t=r.age/1.6;rect(x+5+t*24,y-25-t*45,15,10,'#3879b6');rect(x+7+t*24,y-24-t*45,12,2,'#9bdefb')
 }
 let child=villagers[[2,5,7][f]];person(goHome?z-20:x+25+sin(T*1.45+f)*9,y+3,child,true,goHome?1:cos(T*1.45+f)<0?-1:1,'',.87);
 if(f===0)person(goHome?z-39:x-38,y,villagers[1],goHome,1,goHome?'haul':'manna',1.18)
 }
 }else if(id==='water'){rug(x,y-2,66,8,'#8b4239');for(let j=0;j<4;j++)jar(x-22+13*j,y-1+j%2,1.3-j*.04,R().water>j*4);if(lv(id))structure('yoke',x+35,y-2,0,lv(id));if(F().leak)el(x+9,y+2,9,2,'#5fcbf0')}
 else if(id==='craft'){woodshop(x-16,y-2);if(lv(id))structure('loom',x+28,y,0,lv(id))}
 else if(id==='fire'){fire(x,y-3);chest(x-41,y-1,true);if(warm)glow(x,y-13,67+sin(T*4)*4,'#ff7d295f')}
 else if(id==='goat'){for(let j=0;j<7;j++){rect(x-34+j*11,y-14,3,14,'#7f462c');rect(x-34+j*11,y-15,3,2,'#e6a862')}rect(x-35,y-11,71,3,'#985536');if(lv(id))structure('awning',x+4,y-8,0,1);for(let j=0;j<R().goats-Number(!!F().lost);j++)goat(x-24+j*20+sin(T+j)*7,y+3,j)}
 else if(id==='left'||id==='right')barrierArt(x,y,Number(id==='right'),r.mode);
 else {rect(x,y-38,3,39,'#63313a');seg(x-20,y-29,x+20,y-32,'#ab7547',7);seg(x-20,y-30,x+20,y-33,'#fdd489');rect(x-3,y-40,8,4,'#d78539')}
 }
 if(F().lost&&day()===3){goat(r.kidX,y+6,3);for(let i=1;i<=12;i++){let x=r.kidX-Math.sign(r.kidX)*i*15;rect(x,y+6+sin(i)*2,2,1,'#4a2d35');rect(x+4,y+6+sin(i)*2,2,1,'#4a2d35')}}
}
function drawRider(){
 const r=ridge();if(!r)return;
 T=prefs.reduce?0:G.time;c=ctx;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
 night=G.phase===3;light=G.phase===2;stageY=round(H*(innerWidth<innerHeight?.63:.694));
 let newLight=[G.seed,G.phase,G.site,W,H,r.mode==='road'].join(':');
 if(lastRoadPhase!==newLight){
 roadFade=null;
 if(lastRoadPhase&&lastRoadPhase.split(':')[0]===String(G.seed)&&!prefs.reduce&&!page&&r.mode!=='final'){
 let b=document.createElement('canvas');b.width=W;b.height=H;b.getContext('2d').drawImage(canvas,0,0);roadFade={b,time:G.time}
 }
 lastRoadPhase=newLight
 }
 makeRidgeArt();ridgeBackdrop(r);
 const y=stageY,cam=round(r.cam),left=cam-W/2,right=cam+W/2;
 c.save();c.translate(round(W/2)-cam,0);
 roadObjects(r,y,left,right);
 if(night||light){
 let wash=c.createLinearGradient(0,y-131,0,y+35),tone=night?'#100c39':'#e35229';
 wash.addColorStop(0,tone+'00');wash.addColorStop(.26,tone+(night?'58':'12'));wash.addColorStop(.83,tone+(night?'36':'09'));wash.addColorStop(1,tone+'00');
 c.fillStyle=wash;c.fillRect(round(left)-2,y-131,W+5,166)
 }
 for(let [i,a] of r.family.entries()){
 if(i===0||r.mode!=='final'&&(a.x<left-35||a.x>right+35))continue;
 let j=r.jobs.find(v=>v.who===i),p=G.people[i],b=r.mode==='final'?{...p,age:p.age+24}:p;
 if(r.mode==='final'&&i!==2)continue;
 if(r.mode==='final'){person(-53,y+2,b,false,1,'rope',1.36);person(-32,y+3,{age:7,color:'#49828b'},false,-1,'',.87);continue}
 let u={x:a.x,y:y+2-i%3,moving:a.moving,dir:a.d,phase:i*3.74,job:j?'build':r.mode==='night'?'story':i===1?'water':i===3?'rest':r.mode==='road'?'haul':'chat',walk:a.stride};
 inhabitant(u,b,i)
 }
 for(let b of r.drops){
 let x=b.x;if(x<left-14||x>right+14)continue;let Y=y+8;
 glow(x,Y-4,14+sin(T*4+x)*2,b.k==='manna'?'#fffbabcc':'#ffb94b83');
 if(b.k==='wood'){for(let j=0;j<4;j++){seg(x-7+j*2,Y-j,x+8-j%2*4,Y-6-j%3,'#6f3022',2);rect(x+5-j,Y-5,2,1,'#ffdc84')}}else if(b.k==='rope'){el(x,Y-6,7,6,'#8e4a2a');el(x,Y-6,6,5,'#ffca65');el(x,Y-6,3,2,'#84472e');rect(x,Y-11,2,11,'#cc7431')}
 else {let a=rng(4726+x);for(let i=0;i<32;i++)rect(x-9+a()*18,Y-3-a()*5,2,2,i%2?'#fffbd9':'#ffffff')}
 let z=Y-16+sin(x+T*3)*2;rect(x-2,z,5,1,'#fff8c0');rect(x,z-2,1,5,'#fff8c0')
 }
 if(F().found&&day()===3)goat(r.x-r.dir*41,y+8,3);
 if(r.mode!=='final')assAndRider(r.x,y+9,r);
 for(let q of r.jobs){let x=mile(q.id)+(q.id==='left'?-43:q.id==='right'?43:0);rect(x-16,y-75,32,4,'#19152c');rect(x-15,y-74,Math.max(1,q.progress*30),2,'#fbba46')}
 if(r.bundle){
 let b=r.bundle,bx=b.caught?r.x-r.dir*17:b.x,by=b.caught?y-8:y-20-20*Math.abs(sin(T*4));
 c.save();c.translate(round(bx),round(by));if(!b.caught)c.rotate(round(T*5)*PI/4);
 glow(0,0,21,'#ffd64b9b');rect(-7,-6,15,12,'#412046');rect(-6,-5,13,10,'#bb3850');rect(-6,-5,13,2,'#ef7260');rect(-1,-6,2,12,'#ffe19a');rect(-6,-1,13,2,'#ffb759');seg(-4,-8,2,-5,'#fff6c4',2);seg(3,-8,0,-6,'#ffd982',2);c.restore()
 }
 if(r.mode==='storm')for(let f of r.fronts){
 if(f.done||r.age<f.delay||f.x<left-124||f.x>right+124)continue;
 for(let j=0;j<64;j++){let x=f.x+(f.i?1:-1)*((j%6)*12+34)+sin(j*3+T*3)*11,Y=y-2-(j%11)*7;
 el(x,Y,15+j%3*3,11+j%5,'#dc9e668c');rect(x-12,Y,17,1,'#fcca7487')}
 }
 c.restore();
 if(night||light){let x=round(W/2)-cam;
 if(Math.abs(x)<W)glow(x,y-7,59,'#ff962d53');
 for(let [id,z] of roadside)if((id==='home'||id[0]==='n')&&Math.abs(z-cam)<W*.62){glow(x+z-16,y-25,42,'#ff962d67');if(lv(id)||id==='home')glow(x+z+43,y-38,38,'#ffad3067')}
 }
 slide(ridges.shadow,r.cam*1.23-W/2+825);
 if(['first','storm','welcome'].includes(r.mode)||day()===10){
 let random=rng(3031),haze=r.mode==='storm';
 if(haze)rect(0,0,W,H,'#cc693228');
 for(let i=0;i<(haze?157:78);i++){let x=(random()*W+T*(random()*119+60))%(W+25)-25,Y=random()*H*.77+20;rect(x,Y,i%5?2:random()*25+6,1,night?'#eaf6ff50':'#ffeda568')}
 }
 if(!page&&prefs.pins&&r.mode!=='welcome'){
 let g=roadGoal(),X=round(g.x-cam+W/2)+(g.id==='left'?-43:g.id==='right'?43:0),top=round(y-(g.id?.[0]==='n'||g.id==='home'?106:g.id==='grain'?32:g.id==='right'||g.id==='left'?90:64)+sin(T*3.4)*3);
 if(X>6&&X<W-6){glow(X,top,18,'#ffbb4188');poly('#41242c',X-7,top-5,X+8,top-5,X,top+5);poly('#ffe691',X-5,top-4,X+6,top-4,X,top+3);rect(X-1,top-10,3,4,'#fff3bb')}
 }
 if(r.stamina<99&&!page){
 let x=round(r.x-cam+W/2),z=y+15;rect(x-17,z,34,3,'#140c2b9f');rect(x-16,z+1,32*r.stamina/100,1,'#eadc9b')
 }
 for(let v of r.gains){
 let x=round(v.x-cam+W/2),Y=y-48-(G.time-v.t)*25,text=(v.n>0?'+':'')+v.n+' '+(goods[v.k]||v.k);
 c.save();c.font='bold 10px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#271631';c.strokeText(text,x,Y);c.fillStyle='#fff0b7';c.fillText(text,x,Y);c.restore()
 }
 if(roadFade){
 let a=1-(G.time-roadFade.time)/.72;
 if(a<=0||a>1||page)roadFade=null;
 else{c.globalAlpha=a;c.drawImage(roadFade.b,0,0);c.globalAlpha=1}
 }
}

