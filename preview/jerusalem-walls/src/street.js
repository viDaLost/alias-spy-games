// Colour layers are drawn once, then scrolled independently in camera space.
let scenery=[],cacheY=0;
function horizon(camera){
 const width=1420;
 if(cacheY!==Y){cacheY=Y;scenery=[]}
 let pos=G.hour/24,daylight=sin((pos-.25)*2*PI);
 sun=-cos((pos-.25)*2*PI);
 light=clamp(daylight*2+.44,0,1);twilight=clamp(1-Math.abs(daylight)*3.2,0,1);night=light<.35;
 function layer(j,parallax,paint,dx=0){
 if(!scenery[j])scenery[j]=makeSprite(art,'sky'+Y+':'+j,width,Y+4,()=>paint(rng(38461+j)));
 let offset=round((camera*parallax+dx+1830)%width);
 for(let i=-offset;i<W;i+=width)draw(scenery[j],i,0)
 }
 band(0,0,W,Y,'#0c133a','#34396d','#db7790');
 layer(0,.045,g=>{for(let i=0;i<1300;i++){let x=g()*width,y=g()*Y*.74;rect(x,y,1,1,'#fffae5a0');if(i%57===0){rect(x-1,y,3,1,linen);rect(x,y-1,1,3,linen)}}});
 c.globalAlpha=light;band(0,0,W,Y,'#236195','#70bdd5','#f8dfb1','#ffd184');
 c.globalAlpha=twilight;band(0,0,W,Y,'#3b3776','#ed7473','#ffd275','#f98e58');c.globalAlpha=1;
 let sx=W*.62-camera*.026+sun*W*.15,sy=Y*(.3+.24*(1-Math.abs(daylight)));
 glow(sx,sy,90,night?'#9ebcff73':'#ffed91df');el(sx,sy,night?13:18,night?13:18,'#fff6c1');
 if(night)el(sx+4,sy-4,12,12,'#293064');
 c.globalAlpha=.16+light*.57;
 layer(1,.08,g=>{for(let i=0;i<23;i++){
 let x=g()*width,y=Y*(.19+g()*.34),w=38+g()*105;
 for(let j=0;j<w;j+=2){
 let h=Math.max(0,round(sin(j/w*PI)*(.6+sin(j*.145)*.27+sin(j*.38)*.09)*18+g()*2));
 rect(x+j,y-h,3,h,'#ffedca');rect(x+j,y-h*.52,3,h*.55,'#ffcb9f')
 }
 for(let j=0;j<20;j++)rect(x+g()*w-18,y+g()*7,4+g()*29,1,'#ffe5b9aa')
 }},T*2);c.globalAlpha=1;
 layer(2,.17,g=>{
 for(let row=0;row<3;row++)for(let x=0;x<width;x+=2){
 let h=Y*(.4-row*.063)+sin(x*.013+row*6)*10+cos(x*.042)*5+sin(x*.073)*2+g()*3;
 rect(x,Y-h,2,h+2,['#bd8591','#a37287','#885b71'][row])
 }
 });
 layer(3,.34,g=>{
 for(let j=0;j<3;j++)for(let x=-15;x<width;x+=14+g()*20){
 let y=Y-24+sin(x*.017)*13+j*10,h=14+g()*25,w=20+g()*32;
 let f=['#e59b75','#cb7757','#b05c46'][j],s=['#ab6267','#9e5156','#793f50'][j];
 rect(x,y-h,w,h+36,s);rect(x,y-h,w*.62,h,f);rect(x-2,y-h,w+4,2,'#ffcc83');
 for(let i=3;i<w-3;i+=8){rect(x+i,y-h+5,3,6,g()<.15?honey:'#67394d');if(i%3)rect(x+i,y-h-3,4,4,f)}
 if(g()<.25)for(let k=0;k<4;k++){let l=15+g()*28;el(x+k*7,y-l*.5-5,4,l*.6,'#51354a')}
 }
 });
 layer(4,.59,g=>{for(let x=-24;x<width;x+=4){
 let h=12+sin(x*.042)*6+g()*5;rect(x,Y-h,4,h+1,'#633649');if(g()<.18){let a=g()*40+13;el(x,Y-a*.5,5,a*.7,'#3f3643');rect(x-3,Y-a,1,a*.5,'#806049')}
 }});
 c.globalAlpha=.5*(1-light);band(0,Y*.44,W,Y*.56,'#453a7500','#1b285e','#182454');c.globalAlpha=1;
 if(night)for(let j=0;j<60;j++){let x=((j*891-round(camera*.34)+2900)%1420),y=Y-15-(j*37%32);rect(x,y,2,2,'#ffbe64')}
}
function streetGround(camera){
 band(0,Y-9,W,H-Y+12,'#653442','#c27d58','#834841','#482436',ink);
 let tile=makeSprite(art,'road',1024,46,()=>{
 let g=rng(1134);
 for(let i=0;i<5;i++){
 let y=i*7;
 for(let x=-1;x<1024;){let w=11+round(g()*39);
 rect(x,y,w,6,['#b86a4a','#c97c50','#cf8758','#dd925e'][round(g()*3)]);
 rect(x,y,w-2,1,'#edad6a');rect(x+2,y+5,w-2,1,'#b06047');
 for(let j=0;j<10;j++)rect(x+g()*w,y+2+g()*2,1+g()*3,1,g()<.5?'#ffcd842e':'#67283445');x+=w+1}
 }
 for(let j=0;j<105;j++)pebble(g()*1024,32+g()*8,1+g()*4,1)
 });
 for(let x=-(round(camera)+4096)%1024;x<W;x+=1024)draw(tile,x,Y-6)
}
function stone(x,y,w,h,g,dark=0){
 let pal=dark?['#985a4d','#a3624e','#8d544b','#75414a']:['#ebb377','#dca06d','#d49368','#f5c382'];
 rect(x,y,w,h,'#763e3c');rect(x,y,w-1,h-1,pal[Math.floor(g()*4)]);
 rect(x,y,w-1,1,dark?'#c8805c':'#ffe19b');rect(x,y+1,1,h-2,'#ffde9e6d');
 for(let j=0;j<5;j++)rect(x+g()*(w-4),y+g()*(h-3)+1,1+g()*3,1,g()<.5?'#7b37353d':'#fff69644')
}
function masonry(x,y,w,h,g,shade=0){
 for(let i=0;i<h;i+=8){
 for(let j=0;j<w;){let l=Math.min(w-j,12+round(g()*11));if(w-j-l<6)l=w-j;
 stone(x+j,y+i,l,Math.min(8,h-i),g,shade);j+=l}
 }
}
function timber(x,y,w,h){
 rect(x,y,w,h,'#492333');rect(x+1,y+1,w-2,h-2,'#925033');rect(x,y,w>h?w:1,w>h?1:h,'#ffc171')
}
function arch(x,y,w,h,col){
 let r=w/2;el(x,y-h+r,r,r,col);rect(x-r,y-h+r,w,h-r,col)
}
function wallArt(i,p,gate,level){
 let key='wall'+[i,p,gate,level].join();
 return makeSprite(art,key,216,152,()=>{
 let g=rng(729+i*667),h=72+(i%4)*6,y=145;
 let broken=p<8;
 for(let k=0;k<12;k++){
 let x=k*18,hh=broken?Math.max(3,round((.13+Math.abs(k-5)*.11+g()*.27)*h)-14-i%4*3):h;
 if(broken)hh=Math.max(hh,p*10-8);
 if(gate&&Math.abs(k-5.5)<1.9&&broken)continue;
 masonry(x,y-hh,18,hh,g,k%6===0?1:0);
 if(!broken){stone(x,y-h-4,18,5,g);if((k+i)%2===0)stone(x+2,y-h-14,13,11,g)}
 }
 let tower=(x,high)=>{
 masonry(x-2,y-high,35,high,g);masonry(x+25,y-high+1,11,high,g,1);
 for(let k=0;k<3;k++)stone(x-3+k*14,y-high-14,10,12,g);
 stone(x-6,y-high-4,46,7,g);rect(x+8,y-high+14,4,15,ink);rect(x+10,y-high+15,2,13,oak);
 stone(x-4,y-high+34,41,4,g,1);rect(x,y-high+39,19,24,i%2?red:sea);poly(honey,x+10,y-high+41,x+17,y-high+50,x+10,y-high+60,x+3,y-high+50);poly(red,x+10,y-high+45,x+13,y-high+50,x+10,y-high+55,x+7,y-high+50);rect(x+1,y-high+61,17,1,honey)
 };
 if(!broken){
 if(gate){tower(38,h+20+6*level);tower(142,h+20+6*level);
 arch(108,y,64,78,oak);arch(108,y,58,74,honey);arch(108,y,51,70,ink);
 for(let a of [-1,1]){for(let j=0;j<6;j++)timber(106+a*(j*2+14),y-56,4,56);rect(a>0?121:83,y-31,13,4,amber)}
 }else{tower(i%2?12:152,h+16+6*level);
 for(let x=62;x<150;x+=30){arch(x,y-45,9,20,'#5b3343');rect(x-2,y-61,3,12,oak)}}
 }else{
 for(let k=0;k<50;k++)pebble(g()*208,y+g()*5,3+g()*12,1);
 if(gate){seg(71,y-61,91,y-7,ink,6);seg(126,y-22,176,y-41,ink,5);rect(70,y-65,6,9,oak)}
 }
 if(p>=3&&p<8){for(let j=0;j<5;j++){let x=22+43*j;timber(x,46,4,101);if(j<4)for(let n=0;n<2;n++){seg(x,49+n*43,x+43,90+n*43,oak,3);seg(x,49+n*43,x+43,90+n*43,amber)}}
 for(let j=0;j<3;j++)timber(17,52+j*41,186,5)}
 })
}
function facade(type,p,level,style=0){
 return makeSprite(art,'house'+[type,p,level,style].join(),168,135,()=>{
 let g=rng(518+style*71+level),w=96+level*7,x=84-w/2,h=40+level*8,y=126;
 let col=[red,sea,'#6b4063','#948342'][style%4];
 shadow(84,y,75,5);
 if(p<2){for(let j=0;j<(p?9:35);j++)pebble(x+g()*w,y,g()*13+2,1);
 if(!p){masonry(34,96,23,29,g,1);seg(42,91,93,119,ink,4);seg(99,123,128,100,oak,4)}return}
 masonry(x-5,y-9,w+10,9,g,1);
 if(p>=4){
 let hh=p===4?24:h;
 masonry(x,y-hh,w,hh,g);masonry(x+w-22,y-hh,22,hh,g,1);
 arch(75,y,28,37,oak);arch(75,y,22,34,ink);
 for(let i of [48,102]){arch(i,y-hh+27,12,20,'#794137');arch(i,y-hh+26,9,17,ink);rect(i-1,y-hh+10,2,18,'#af633b');rect(i-7,y-hh+26,15,3,honey)}
 if(level>1){masonry(x+11,y-hh-23,65,23,g);timber(x+6,y-hh-25,75,4);for(let n=0;n<5;n++)rect(x+16+12*n,y-hh-18,5,11,ink)}
 if(p>=6){timber(x-6,y-h-4,w+12,7);for(let j=0;j<w;j+=7)rect(x+j,y-h-6,6,3,'#b75a3d');
 if(type!=='house')for(let j=0;j<13;j++){let a=x+4+j*7;poly(j%2?col:honey,a,y-h+10,a+7,y-h+10,a+3,y-h+24,a-4,y-h+24);rect(a-4,y-h+24,7,3,j%2?col:amber);rect(a-2,y-h+27,3,2,linen)}
 }
 }
 if(p<7){for(let i of [-52,4,49])timber(84+i,y-74,4,76);timber(22,y-45,124,4);seg(32,y-70,90,y-4,oak,4);return}
 for(let i=0;i<3;i++)clay(40+i*9,126,.66+g()*.57);
 timber(91,113,36,13);
 for(let k=0;k<30;k++){let a=g()*PI;rect(106+cos(a)*g()*16,111-sin(a)*g()*8,3,3,k%3?amber:'#ffdd7d')}
 if(level>=3){timber(125,94,34,30);timber(122,90,40,5);clay(140,126,1.4)}
 })
}
function atmosphere(){
 if(light<1){c.globalAlpha=(1-light)*.59;rect(0,0,W,H,'#0f1b52');c.globalAlpha=1}
 if(twilight){c.globalAlpha=twilight*.17;rect(0,0,W,H,'#ff5534');c.globalAlpha=1}
}
let mirror;
function waterLine(camera){
 let y=Y+31,h=H-y;if(h<2)return;
 band(0,y,W,h,'#33213d','#214864','#20203b');
 if(!mirror||mirror.width!==W||mirror.height!==H){
 mirror=document.createElement('canvas');mirror.width=W;mirror.height=H
 }
 mirror.getContext('2d',{alpha:false,willReadFrequently:true}).drawImage(c.canvas,0,0);
 c.save();c.globalAlpha=.48;
 for(let j=0;j<Math.min(h,(y-4)/2);j+=2){
 let d=round(sin(j*.41+T*1.7)*j*.12+sin(j*3.1+T*2)*2);
 c.drawImage(mirror,0,y-j*2-3,W,2,d,y+j,W,2)
 }
 c.restore();
 for(let i=0;i<99;i++){let x=(i*341-camera*.8+3710+sin(i+T)*7)%W;rect(x,y+(i*19)%h,3+i%11,1,i%3?'#1e163b7b':'#f9d6976f')}
}
