const round=Math.round, sin=Math.sin,cos=Math.cos,PI=Math.PI;
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function el(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,PI*2);c.fill()}
function poly(k,...p){c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.closePath();c.fill()}
function seg(x,y,X,Y,k,width=1){
 if(x===X||y===Y){
 let a=round(x),b=round(y),u=round(X),v=round(Y);
 c.fillStyle=k;c.fillRect(Math.min(a,u),Math.min(b,v),Math.abs(u-a)+width,Math.abs(v-b)+width);return
 }
 let l=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y)));c.fillStyle=k;for(let i=0;i<=l;i++){let f=i/(l||1);c.fillRect(round(x+(X-x)*f),round(y+(Y-y)*f),width,width)}}
function glow(x,y,r,color){
 // Keep gradient generation and colour parsing off the per-light hot path.
 let size=Math.ceil(r/4)*4;
 let img=makeSprite(art,'halo'+size+color,size*2,size*2,()=>{
 let u=c.createRadialGradient(size,size,0,size,size,size);u.addColorStop(0,color);u.addColorStop(1,color.slice(0,7)+'00');rect(0,0,size*2,size*2,u)
 });
 c.drawImage(img,round(x-r),round(y-r),round(2*r),round(2*r))
}
function makeSprite(cache,key,w,h,f){
 let frame=cache.get(key);
 if(frame)return frame;
 const old=c;frame=document.createElement('canvas');frame.width=w;frame.height=h;c=frame.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
 try{f()}finally{c=old}
 if(cache===art&&cache.size>=176){
 let n=24;for(let k of cache.keys()){if(k.startsWith('sky'))continue;cache.delete(k);if(!--n)break}
 }
 cache.set(key,frame);return frame
}
let c,T=0,night=false,W,H,Y,light=1,sun=0,twilight=0;
const prefs={reduce:false},art=new Map();
function shadow(x,y,w,h){el(x,y,w,h,'#20173265')}
function band(x,y,w,h,...cols){
 let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));rect(x,y,w,h,g)
}
const draw=(img,x,y)=>c.drawImage(img,round(x),round(y));
function local(x,y,fn,dir=1){c.save();c.translate(round(x),round(y));c.scale(dir,1);fn();c.restore()}
const ink='#20192f',oak='#743c31',amber='#efaa57',honey='#ffe298',linen='#fff0bb',sea='#2c7781',red='#aa4134';
function torch(x,y){
 let a=sin(T*8+x);glow(x,y,37+a*3,'#ff912a90');el(x,y,4,5,'#ff6638');rect(x-2,y-5,4,7,'#ffc037');rect(x-1+a,y-8,2,6,'#ffd978');rect(x-1,y-2,2,4,linen);
 for(let i=0;i<5;i++){let p=(T*.65+i*.2)%1;rect(x+sin(i+p*6)*p*6,y-4-p*19,1,1,'#ffbb58')}
}
function pebble(x,y,s,k=0){
 let f=k?['#512d36','#88463c','#b96d4e']:['#734136','#bc7352','#f6bc75'];
 poly(f[0],x-s,y,x-s*.6,y-s*.68,x+s*.47,y-s*.77,x+s,y,x-.2*s,y+1);
 poly(f[1],x-s,y,x-s*.64,y-s*.68,x+s*.22,y-s*.58,x,y,x-.5*s,y+1);
 seg(x-s*.56,y-s*.68,x+s*.43,y-s*.76,f[2])
}
function clay(x,y,k=1){
 local(x,y,()=>{c.scale(k,k);el(0,-6,5,7,'#682c2c');el(-1,-7,4,6,'#be5730');rect(-3,-14,6,6,'#b2562e');rect(-4,-15,8,2,amber);rect(-4,-9,2,5,'#f28a44');rect(-5,-6,10,1,honey);rect(-3,-15,5,1,oak)})
}
// A branching olive with broken patches of sky, lit ochre tips and muted green undersides.
function leafTree(x,y,s,seed){
 let g=rng(seed*6721),flip=g()<.5?-1:1;
 local(x,y,()=>{
 c.scale(s,s);
 let limbs=[],palette=seed%3===0?['#172535','#233a3b','#385447','#627448','#a8a553','#efc55e']:['#202438','#293741','#365348','#537349','#869642','#dabc59'];
 function bough(x,y,u,v,size){
 seg(x-size/2,y,u-size/2,v,'#301e31',size);
 seg(x,y,u,v,'#61343a',Math.ceil(size*.46));
 seg(x+size*.22,y,u+size*.24,v,'#a75238',1)
 }
 for(let k=-2;k<=2;k++)bough(k*6,0,k,-11-g()*7,4);
 bough(0,-2,-6,-20,10);bough(-5,-19,0,-33,7);
 for(let j=0;j<7;j++){
 let a=(j-3)*11,b=-54-g()*21+Math.abs(a)*.59;
 let ax=j<3?-4:1,ay=-18-g()*12;
 bough(ax,ay,a*.73,b+12,4);bough(a*.73,b+12,a,b,3);
 for(let n=0;n<3;n++){
 let u=a+g()*23-11,v=b+g()*13-5;
 seg(a*.73,b+11,u,v,'#412733',2);limbs.push([u,v,9+g()*7])
 }
 }
 for(let [u,v,w] of limbs.sort((a,b)=>a[1]-b[1])){
 for(let j=0;j<38;j++){
 let a=g()*PI*2,r=Math.sqrt(g()),xx=u+cos(a)*r*w,yy=v+sin(a)*r*w*.65;
 let i=clamp(Math.floor(1.7+(v-yy)*.21+g()),0,4);
 rect(xx-3,yy,5+g()*5,3+g()*3,palette[i]);
 for(let z=0;z<4;z++)rect(xx+g()*12-6,yy+g()*7-5,1+g()*3,1+g(),palette[clamp(i+(g()<.25?2:1),0,5)])
 }
 for(let n=0;n<15;n++)rect(u+g()*w*2-w,v-g()*6-6,1+g()*3,1,palette[g()<.33?5:4])
 }
 for(let j=0;j<23;j++){let v=g()*22-11;seg(v,0,v*1.5,-g()*7,palette[j%5])}
 },flip)
}
function flag(x,y,col){
 rect(x,y-27,2,30,oak);rect(x,y-29,2,2,honey);
 for(let i=0;i<25;i++){
 let a=y-26+sin(.22*i-T*3)*i*.12;
 rect(x+2+i,a,1,12-Math.max(0,i-18),col);rect(x+2+i,a,1,1,amber);
 rect(x+2+i,a+8,1,1,'#f2c56c');if(i%6===0)rect(x+2+i,a+3,1,3,honey)
 }
}

