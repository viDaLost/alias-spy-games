// Phase advances by travelled distance. Keep each grounded hoof at its world anchor.
let emitSound=null;
function cue(name,x,vol=1,channel=2){if(emitSound)emitSound(name,x,vol,channel)}
function pavement(x){
 return Math.abs(x)>1360?'soil':gates.some(i=>Math.abs(siteX(i)-x)<34)?'board':'stone'
}
function gait(r,ds,dt){
 let v=Math.abs(r.v),q=clamp((v-61)/57,0,1);
 let old=r.cycle||0;
 r.length=42+17*q;r.cycle=(old+ds/r.length)%1;
 r.weight=clamp((r.weight||0)+(ds>.001?dt*8:-dt*5),0,1);
 r.trot=(r.trot??q)+(q-(r.trot??q))*(1-Math.exp(-11*dt));
 if(!r.feet)r.feet=[];
 for(let i=0;i<4;i++){
 let fore=i%2,near=i<2,stance=.57-.16*r.trot;
 let phase=(r.cycle+(near?0:.5)+(fore?.75-r.trot*.245:0))%1;
 let leg=r.feet[i],L=r.length*stance;
 let offset=(near?2:-2);
 if(!leg||leg.dir!==r.dir)leg=r.feet[i]={dx:(.5-Math.min(phase/stance,1))*L*r.weight+offset*(1-r.weight),dir:r.dir,phase,air:phase>=stance};
 if(!ds&&r.weight===0){leg.dx=offset;leg.lift=0;leg.pivot=null;leg.air=true;continue}
 if(phase<stance){
 if(leg.air){
 leg.dx=L*.5-phase*r.length;leg.air=false;
 if(v>4&&Number.isFinite(r.x))cue(pavement(r.x),r.x,fore?.82:.61)
 }else leg.dx-=ds;
 leg.lift=0
 }else{
 if(!leg.air||leg.pivot==null){leg.pivot=leg.dx;leg.air=true}
 let t=(phase-stance)/(1-stance);
 leg.dx=leg.pivot+(L*.5-leg.pivot)*t*t*(3-2*t);
 leg.lift=sin(PI*t)*(4.2+r.trot*2.7)*r.weight
 }
 if(!ds)leg.dx+=(offset-leg.dx)*(1-r.weight);
 leg.phase=phase
 }
}
function hoof(r,fore,near){
 let leg=r.feet?.[(near?0:2)+(fore?1:0)],dx=leg?.dx??(near?2:-2),lift=leg?.lift||0;
 let x=(fore?14:-15)+dx,y=-2-lift;
 // Carpus folds forward, the hock points back behind the stifle.
 let kneeX=fore?13+dx*.44+lift*1.03:-17+dx*.53-lift*.54;
 return {x,y,kneeX,ky:-11-lift*.69,plant:!leg?.air}
}
function donkey(r,x,y){
 let speed=Math.abs(r.v),q=r.trot||0,w=r.weight||0,phi=(r.cycle||0)*PI*2;
 let lift=round(w*(.9+q*.5)*(1-cos(phi*2))),nod=round(w*sin(phi*2+.45)*1.25+(1-w)*sin(T*1.6));
 let fur='#96665b',deep='#593b46',glint='#edb476',skin='#c86a3f',teal=G.era?'#247884':'#993846',hem=G.era?'#73d3ba':'#f18b58';
 shadow(x,y,29,3);poly('#2817334a',x-12,y,x+12,y,x+sun*34+12,y+6,x+sun*34-12,y+6);
 local(x,y,()=>{
 if(r.turn>0)c.transform(1-.24*sin(PI*r.turn/.18),0,.05*sin(PI*r.turn/.18),1,0,0);
 if(w>.45)for(let j=0;j<6;j++){let a=((r.cycle||0)*2+j/6)%1;el(-14-a*23,-2-a*7,1+2*a,1+a,night?'#ffcd8834':'#ffd59560')}
 function limb(fore,near){
 let {x,y,kneeX:k,ky}=hoof(r,fore,near),body=near?fur:deep,ank=near?'#cf9162':'#926352',h=-22-lift;
 if(fore){
 seg(10,h,10,h+5,body,5);seg(11,h+4,k-2,ky-2,body,4);
 seg(14,h+3,k+1,ky,near?glint:fur,1)
 }else{
 let st=-10+(x+15)*.37;
 seg(-17,h,st-3,h+6,body,6);seg(st-2,h+6,k-2,ky-2,body,4);
 seg(st+1,h+6,k,ky,near?'#c9865e':fur,1)
 }
 seg(k-1,ky,x-2,y-3,body,3);seg(k,ky+2,x-1,y-3,ank);
 rect(x-2,y-3,3,3,ank);rect(x-2,y,5,2,ink);rect(x-1,y-1,3,1,deep)
 }
 limb(false,false);limb(true,false);
 let tail=sin(T*3)*2+sin(T*1.3)**11*5;
 seg(-18,-24-lift,-24,-17+tail,deep,2);seg(-24,-17+tail,-25-tail,-10,deep,2);seg(-26-tail,-12,-27-tail,-7,ink,3);
 local(0,-lift,()=>{
 el(0,-22,20,9,ink);el(-1,-23,19,8+(1-w)*sin(T*2)*.7,fur);el(0,-19,14,5,'#d59d72');rect(-14,-29,26,3,'#b97956');
 el(-13,-23,8,8,fur);el(-14,-26,6,4,'#af7458');rect(-17,-30,6,1,glint);rect(-19,-28,3,1,glint);
 el(12,-22,7,8,fur);
 poly(deep,7,-24,18,-39+nod,26,-33+nod,18,-17,12,-16);
 poly(fur,10,-23,20,-38+nod,24,-33+nod,17,-20,12,-18);
 for(let i=0;i<6;i++)rect(10+i*1.4,-28-i*1.8+nod,3,3,ink);
 local(0,nod,()=>{
 let ear=round(sin(T*2.7)*1.2+sin(T*3.4)**13*2-q*3);
 seg(21,-35,23+ear,-48,deep,3);rect(23+ear,-49,2,5,glint);
 seg(19,-35,13+ear,-47,ink,4);seg(20,-36,15+ear,-45,'#d77b59',2);rect(13+ear,-47,2,1,glint);
 poly(ink,17,-37,24,-39,36,-29,34,-23,24,-25,17,-31);
 poly('#b07457',18,-36,24,-38,35,-29,33,-24,24,-27,18,-31);
 seg(24,-38,32,-31,glint);rect(24,-34,3,3,ink);rect(25,-34,1,1,linen);
 rect(30,-29,6,5,'#ead2a1');rect(34,-28,2,2,ink);rect(31,-24,4,1,deep);
 seg(20,-36,28,-27,red,2);seg(28,-26,31,-31,amber,2);rect(26,-29,2,2,honey);
 seg(28,-26,19,-23,ink);seg(19,-23,10,-33-nod,ink)
 })
 });
 limb(false,true);limb(true,true);
 local(0,-lift,()=>{
 rect(-14,-31,24,13,'#542444');rect(-13,-30,22,10,red);
 for(let i=0;i<6;i++){rect(-13+i*4,-25,2,2,honey);rect(-12+i*4,-20,1,3,amber)}
 rect(-13,-27,22,1,amber);rect(-13,-22,22,1,amber);
 let a=sin(T*4)*2+w*cos(phi*2)*1.4,reach=q*5;
 if(!G.task){poly(ink,-8,-45,0,-40,-7,-27,-21-reach,-26+a,-14,-34);
 poly(teal,-7,-44,-1,-39,-9,-28,-20-reach,-27+a,-14,-34);seg(-7,-41,-16-reach,-29+a,hem,2)}
 rect(-17,-29,9,9,oak);rect(-17,-29,9,2,amber);rect(-14,-26,2,3,honey);
 if(G.pack||G.haul||G.delivery!=null){rect(-22,-34,12,10,'#753528');for(let i=0;i<4;i++)rect(-22,-33+i*2,12,1,amber);rect(-17,-35,2,11,linen)}
 if(G.task)return;
 seg(-3,-31,4,-26,'#182c43',6);seg(4,-25,2,-18,teal,5);rect(2,-17,9,3,ink);rect(2,-17,5,1,amber);
 local(q*1.5+(r.lean||0),round(q*w*sin(phi*2-.45)*1.1),()=>{
 poly(ink,-7,-44,3,-45,6,-29,-10,-29);
 poly(teal,-6,-43,2,-44,5,-30,-8,-30);rect(-5,-41,2,10,hem);rect(-6,-34,11,3,oak);rect(-1,-34,3,2,amber);
 seg(-1,-42,3,-36,ink,5);seg(-1,-42,3,-36,teal,4);rect(4,-37,3,4,linen);seg(7,-35,11,-34,skin,3);
 rect(-6,-53,12,11,ink);rect(-2,-51,9,8,skin);rect(2,-51,5,6,'#f1a657');rect(6,-47,2,2,'#ee9450');rect(3,-49,3,1,deep);
 if(sin(T*2.4)<.99)rect(5,-48,1,2,ink);rect(-1,-45,8,4,'#402334');rect(2,-42,4,3,'#33213a');rect(4,-44,3,1,'#ad5d47');
 rect(-7,-54,14,4,'#d98a46');rect(-5,-57,10,4,linen);rect(-7,-54,14,2,honey);rect(-7,-51,14,2,teal);rect(-7,-49,4,10,amber);rect(-7,-49,2,8,linen);
 seg(-5,-48,-14-reach,-44+a,honey,2);seg(-14-reach,-44+a,-19-reach,-45+a,linen);
 if(night){seg(11,-33,11,-28,ink);rect(8,-29,7,9,ink);rect(9,-28,5,6,'#fc802f');rect(10,-27,3,4,linen);glow(12,-24,30,'#ff9b2b67')}
 })
 })
 },r.dir)
}

