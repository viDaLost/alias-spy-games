const round=Math.round, sin=Math.sin,cos=Math.cos,PI=Math.PI;
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function el(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,PI*2);c.fill()}
function poly(k,...p){c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.closePath();c.fill()}
function seg(x,y,X,Y,k,width=1){let l=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y)));c.fillStyle=k;for(let i=0;i<=l;i++){let f=i/(l||1);c.fillRect(round(x+(X-x)*f),round(y+(Y-y)*f),width,width)}}
function glow(x,y,r,color){let u=c.createRadialGradient(x,y,0,x,y,r);u.addColorStop(0,color);u.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,u)}
function makeSprite(cache,key,w,h,f){
 let frame=cache.get(key);
 if(frame)return frame;
 const old=c;frame=document.createElement('canvas');frame.width=w;frame.height=h;c=frame.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
 try{f()}finally{c=old}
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
function leafTree(x,y,s,seed){
 let g=rng(seed);
 local(x,y,()=>{
 c.scale(s,s);seg(1,-2,-5,-26,'#452735',8);seg(1,-4,-5,-26,'#874433',3);
 for(let i=0;i<9;i++){
 let xx=(i-4)*9,yy=-42-17*sin(i/8*PI)+g()*15;
 seg(0,-16,xx*.65,yy+12,'#472735',5);seg(xx*.65,yy+12,xx,yy,'#6f3a34',3);
 for(let j=0;j<11;j++){let a=xx+g()*23-11,b=yy+g()*14-8;
 el(a,b,11,8,'#24353c');el(a-1,b-4,9,7,'#43533d');el(a-3,b-7,7,5,'#72793b');
 for(let z=0;z<13;z++)rect(a+g()*15-10,b-2-g()*10,2+g()*3,1,g()<.53?'#b4a049':'#888c44')}
 }
 },1)
}
function flag(x,y,col){
 rect(x,y-27,2,30,oak);rect(x,y-29,2,2,honey);
 for(let i=0;i<25;i++){
 let a=y-26+sin(.22*i-T*3)*i*.12;
 rect(x+2+i,a,1,12-Math.max(0,i-18),col);rect(x+2+i,a,1,1,amber);
 rect(x+2+i,a+8,1,1,'#f2c56c');if(i%6===0)rect(x+2+i,a+3,1,3,honey)
 }
}
