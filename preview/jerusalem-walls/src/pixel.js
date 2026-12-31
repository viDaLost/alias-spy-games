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
 let a=sin(T*8+x);glow(x,y,37+a*3,'#ff912a90');
 if(plates.actors)cel(framesOf(200,8,10,T+x*.003),x,y+5,1.64);
 else{el(x,y,4,5,'#ff6638');rect(x-2,y-5,4,7,'#ffc037');rect(x-1+a,y-8,2,6,'#ffd978');rect(x-1,y-2,2,4,linen)}
 for(let i=0;i<5;i++){let p=(T*.65+i*.2)%1;rect(x+sin(i+p*6)*p*6,y-4-p*19,1,1,'#ffbb58')}
}
function pebble(x,y,s,k=0){
 let f=k?['#512d36','#88463c','#b96d4e']:['#734136','#bc7352','#f6bc75'];
 poly(f[0],x-s,y,x-s*.6,y-s*.68,x+s*.47,y-s*.77,x+s,y,x-.2*s,y+1);
 poly(f[1],x-s,y,x-s*.64,y-s*.68,x+s*.22,y-s*.58,x,y,x-.5*s,y+1);
 seg(x-s*.56,y-s*.68,x+s*.43,y-s*.76,f[2])
}
function clay(x,y,k=1){
 local(x,y,()=>{c.scale(k,k);glyph(-7,-19,[
 '...ihhhhhhi...','...ibbbbbbi...','....chccbt....','.iibchccbbii..','icchctctttbbi.','icihtcccbtici.','ibihtcccttibi.','.ibshhhhtbbi..','..hhccccctti..','.ihccctccttb..','.ihccccccttb..','.ibhchhhchbb..','..htccccctbi..','..bchcccttbi..','..bccctttbbi..','...btttbbbi...','....bbbbbi....','....bcttbi....','...ihhccbi....'
 ],{i:ink,b:'#612434',h:'#ffcb70',s:linen,c:'#ca6134',t:'#a43b29'})})
}
// Small clumps are painted back to front, not sprinkled over a round mask.
function spray(g,x,y,w,h,tones,exposed){
 let [black,dark,mid,green,lit,hot]=tones;
 for(let j=0;j<12;j++){
 let t=PI*2*j/12,a=x+cos(t)*w*.67,b=y+sin(t)*h*.55;
 disk(a,b,round(w*(.23+g()*.23)),round(h*(.29+g()*.21)),black)
 }
 for(let j=0;j<30;j++){
 let t=g()*PI*2,z=Math.sqrt(g()),a=round(x+cos(t)*w*z),b=round(y+sin(t)*h*z);
 let n=(b-y)/h+g()*.67+(exposed?-.5:.04)+(a-x)/w*.19;
 let f=n<-.46?lit:n<.1?green:n<.46?mid:n<.93?dark:black;
 let k=n<-.46?hot:n<.1?lit:n<.46?green:n<.93?mid:dark;
 let d=2+round(g()*w*.25);
 rect(a-d,b,d+3,2,f);rect(a-d+2,b-2,d,3,f);rect(a-1,b+1,4,3,f);
 rect(a-d+2,b-2,2+round(g()*4),1,k);rect(a+2,b+1,2,1,k);
 if(n<.4){rect(a-2,b-4,2,2,k);rect(a-4,b-3,3,1,f)}
 }
}
function oliveBough(g,x,y,a,b,u,v,d){
 for(let j=0;j<20;j++){
 let t=j/20,p=bend(x,y,a,b,u,v,t),q=bend(x,y,a,b,u,v,t+.05),w=round(d*(1-.83*t));
 for(let k=0;k<4;k++){
 let w0=Math.max(1,w-[0,2,5,7][k]);
 if(k&&w<k*2)break;
 seg(p[0]-w/2+k%2,p[1]-w/2,q[0]-w/2+k%2,q[1]-w/2,['#291d37','#553142','#905048','#ce7851'][k],w0)
 }
 if(j%3===0)rect(p[0]-w*.4,p[1],1+g()*3,2,'#eeaa69')
 }
}
const oliveLeaf=['#152539','#1e3940','#27524b','#587043','#979340','#e0b547'];
const laurel=['#211f36','#26303e','#224946','#316653','#63954b','#ccb942'];
function leafTree(x,y,s,seed){
 let g=rng(seed*6721),flip=g()<.5?-1:1;
 local(x,y,()=>{c.scale(s,s);
 let pal=seed%3===0?laurel:oliveLeaf;
 let nodes=[[-37,-52,17,11],[-16,-60,20,13],[15,-70,18,14],[29,-62,21,14],[44,-49,12,10],[-2,-79,19,10],[-26,-72,16,11],[10,-50,17,9]];
 for(let j=0;j<5;j++){let [a,b,w,h]=nodes[j];spray(g,a,b+3,w+4,h,pal,false)}
 for(let j of [-1,1])oliveBough(g,0,-12,7*j,-1,22*j,0,9);
 oliveBough(g,0,1,-17,-36,12,-63,16);oliveBough(g,1,0,9,-28,-8,-42,10);
 oliveBough(g,-3,-23,-10,-20,-41,-55,8);oliveBough(g,-3,-27,34,-35,31,-59,8);
 oliveBough(g,-21,-32,-30,-44,-13,-60,4);oliveBough(g,-3,-39,-9,-64,-27,-69,5);
 for(let j=0;j<nodes.length;j++){
 let [a,b,w,h]=nodes[j];a+=g()*7-3;b+=g()*11-6;
 thread(0,-38,a*.7,-33,a,b,'#462737',3);
 for(let k=0;k<4;k++)seg(a,b+3,a-11+g()*22,b-g()*11,'#472e39',2);
 spray(g,a,b,w,h,pal,j!==7);
 if(j%2===0)spray(g,a-5,b-h*.73,w*.64,h*.68,pal,true)
 }
 for(let z=0;z<33;z++){let v=g()*32-16;seg(v,0,v*1.35,-g()*10,pal[z%5])}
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


// Pixel-locked silhouettes. All runs are drawn on integer boundaries.
function glyph(x,y,rows,palette){
 for(let j=0;j<rows.length;j++){
  const row=rows[j];
  for(let i=0,k;i<row.length;i=k){
   const colour=palette[row[i]];
   k=i+1;while(row[k]===row[i])k++;
   if(colour)rect(x+i,y+j,k-i,1,colour)
  }
 }
}
function cutout(k,...p){
 let lo=Infinity,hi=-Infinity;
 for(let j=1;j<p.length;j+=2){lo=Math.min(lo,p[j]);hi=Math.max(hi,p[j])}
 c.fillStyle=k;
 for(let y=round(lo);y<round(hi);y++){
  let xs=[],yy=y+.5;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   let a=p[i+1],b=p[j+1];
   if((a<=yy)!==(b<=yy))xs.push(round(p[i]+(yy-a)*(p[j]-p[i])/(b-a)))
  }
  xs.sort((a,b)=>a-b);
  for(let j=0;j<xs.length;j+=2)c.fillRect(xs[j],y,xs[j+1]-xs[j],1)
 }
}
function bend(x,y,a,b,u,v,t){return [round((1-t)*(1-t)*x+2*t*(1-t)*a+t*t*u),round((1-t)*(1-t)*y+2*t*(1-t)*b+t*t*v)]}
function thread(x,y,a,b,u,v,k,s=1,n=10){
 let px=x,py=y;
 for(let j=1;j<=n;j++){
 let [dx,dy]=bend(x,y,a,b,u,v,j/n);seg(px,py,dx,dy,k,s);px=dx;py=dy
 }
}
function disk(x,y,w,h,k){
 for(let j=-h;j<=h;j++){let l=round(w*Math.sqrt(1-j*j/((h+.35)*(h+.35))));rect(x-l,y+j,l*2+1,1,k)}
}


// Texture references live outside the procedural tile cache; clear only dependent
// sprites if a WebView delays image decoding until after the first frame.
const plates={};
if(typeof document!=='undefined')for(let k of ['hills','district','actors'])if(document[k])plates[k]=document[k];
function loadSheet(id,src){
 let img=new Image();
 img.onload=()=>{plates[id]=img;art.clear();backplate=null;cacheY=0;dirty=true};
 img.src=src
}
/*EMBED_SHEETS*/
function landmark(id,x,base,w,h,flipped=false,breeze=0){
 let sheet=plates.district;if(!sheet)return false;
 let sx=(id%3)*192;
 // Foot of each cell, measured on the painted baseline of the sprite.
 let start=[7,0,0,216,208,214][id],height=[181,188,188,156,162,158][id];
 let wide=[192,162,164,190,192,190][id],offset=[0,16,15,0,0,0][id];
 local(x,base,()=>{
 let a=round(-w/2);
 if(!breeze||prefs.reduce)c.drawImage(sheet,sx+offset, start,wide,height,a,-h,w,h);
 else for(let j=0;j<12;j++){
 let p=round(j*height/12),q=round((j+1)*height/12),k=round(j*h/12);
 let move=round(breeze*(1-j/12)**1.4*(sin(T*1.52+x+j*.08)+.34*sin(T*3.1+x)));
 c.drawImage(sheet,sx+offset,start+p,wide,q-p,a+move,k-h,w,round((j+1)*h/12)-k)
 }
 },flipped?-1:1);
 return true
}

// Atlas of retouched cutouts. Every cell has its own transparent border;
// the ground point is (32,54). Keep crop boundaries on integer texels.
function cel(n,x,y,z=1,face=1,trim=0){
 let sheet=plates.actors;
 if(!sheet)return false;
 let left=(n%16)*64,top=Math.floor(n/16)*56;
 let w=round(64*z),h=round((56-trim)*z),baseline=round(54*z);
 if(face===1)c.drawImage(sheet,left,top,64,56-trim,round(x)-round(w/2),round(y)-baseline,w,h);
 else local(x,y,()=>c.drawImage(sheet,left,top,64,56-trim,-round(w/2),-baseline,w,h),face);
 return true
}
function framesOf(start,count,hz,time=T){return start+(Math.floor(time*hz)%count+count)%count}
