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
 let offset=(round(camera*parallax+dx+1830)%width+width)%width;
 for(let i=-offset;i<W;i+=width)draw(scenery[j],i,0)
 }
 band(0,0,W,Y,'#080e32','#173575','#a6748f');
 layer(0,.045,g=>{for(let i=0;i<1300;i++){let x=g()*width,y=g()*Y*.74;rect(x,y,1,1,'#fffae5a0');if(i%57===0){rect(x-1,y,3,1,linen);rect(x,y-1,1,3,linen)}}});
 c.globalAlpha=light;band(0,0,W,Y,'#2b6088','#71bfcc','#f9d99b','#ffd184');
 c.globalAlpha=twilight;band(0,0,W,Y,'#454781','#d86a73','#ffba64','#f98e58');c.globalAlpha=1;
 let sx=W*.62-camera*.026+sun*W*.15,sy=Y*(.3+.24*(1-Math.abs(daylight)));
 glow(sx,sy,90,night?'#9ebcff73':'#ffed91df');el(sx,sy,night?13:18,night?13:18,'#fff6c1');
 if(!night){glow(sx,sy,140,'#ffb74f83');glow(sx,sy,52,'#fff479d9')}if(night)el(sx+4,sy-4,12,12,'#293064');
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
 layer(5,.236,g=>{
 for(let x=-42;x<width;x+=3){
 let crest=26+12*sin(x*.024)+6*sin(x*.079)+g()*4;
 rect(x,Y-crest,3,crest+2,'#674b66');
 if(g()<.18){let u=Y-crest-g()*16;rect(x,u,13,23,'#9b6167');rect(x,u,12,2,'#fdb575');rect(x+2,u+4,3,6,'#724061')}
 if(g()<.076){let l=crest+10+g()*30;for(let i=0;i<l;i+=2){let z=1+3*sin(i/l*PI);rect(x-z,Y-l+i,z*2+g()*2,3,'#59425b')}}
 }
 });
 c.globalAlpha=.21+.29*twilight;band(0,Y*.35,W,Y*.64,'#ffd7af00','#ffd699','#f97760');c.globalAlpha=1;
 // Hillside chunks scroll behind the street. Quantise the origin once for all adjoining tiles.
 let world=round(camera*.293)-Math.floor(W/2);
 for(let i=Math.floor(world/256);i<=Math.floor((world+W)/256);i++){
 draw(terraceChunk(i),256*i-world,Y-151)
 }
 layer(3,.34,g=>{
 for(let j=0;j<3;j++)for(let x=-15;x<width;x+=14+g()*20){
 let y=Y-24+sin(x*.017)*13+j*10,h=14+g()*25,w=20+g()*32;
 let f=['#e59b75','#cb7757','#b05c46'][j],s=['#ab6267','#9e5156','#793f50'][j];
 rect(x,y-h,w,h+36,s);rect(x,y-h,w*.62,h,f);rect(x-2,y-h,w+4,2,'#ffcc83');
 for(let i=3;i<w-3;i+=8){rect(x+i,y-h+5,3,6,g()<.15?honey:'#67394d');if(i%3)rect(x+i,y-h-3,4,4,f)}
 if(g()<.18)for(let k=0;k<3;k++){let l=35+g()*37;for(let i=0;i<l;i+=2){let r=.5+sin(PI*i/l)*4;rect(x+k*10-r,y-l+i,2*r+g()*2,3,'#4c3347')}}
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
 for(let j=0;j<55;j++){let x=g()*1024;for(let k=0;k<20;k++)rect(x+g()*38,g()*24+3,g()*13+1,1,'#ffcc7b38')}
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
 if(broken)masonry(x,y-hh,18,hh,g,k%6===0?1:0);
 else if(k===0){masonry(0,y-h,216,h,g);
 for(let j=0;j<7;j++){let q=j*36;poly('#652b3940',q,y-h,q+11,y-h,q+26,y,q,y)}
 stone(0,y-h+22,216,3,g,1);rect(0,y-h+25,216,6,'#65233544');
 band(0,y-h,216,h,'#c2603222','#611d2b4a','#32132db0')}
 if(!broken){stone(x,y-h-4,18,5,g);if((k+i)%2===0)stone(x+2,y-h-14,13,11,g)}
 }
 let tower=(x,high)=>{
 masonry(x-2,y-high,35,high,g);masonry(x+25,y-high+1,11,high,g,1);
 for(let k=0;k<3;k++)stone(x-3+k*14,y-high-14,10,12,g);
 stone(x-6,y-high-4,46,7,g);rect(x+8,y-high+14,4,15,ink);rect(x+10,y-high+15,2,13,oak);
 rect(x-2,y-high+3,38,4,'#60213588');for(let q=0;q<4;q++)stone(x+q*10-3,y-high+3,6,6,g,1);stone(x-4,y-high+34,41,4,g,1);rect(x,y-high+39,19,24,i%2?red:sea);poly(honey,x+10,y-high+41,x+17,y-high+50,x+10,y-high+60,x+3,y-high+50);poly(red,x+10,y-high+45,x+13,y-high+50,x+10,y-high+55,x+7,y-high+50);rect(x+1,y-high+61,17,1,honey)
 };
 if(!broken){
 if(gate){tower(38,h+20+6*level);tower(142,h+20+6*level);
 arch(108,y,78,85,'#592d3d');for(let k=0;k<15;k++){let a=PI*k/15,b=a+.183;
 poly(k%2?'#e79c60':'#fcca77',108+cos(a)*39,y-46-sin(a)*39,108+cos(a)*31,y-46-sin(a)*31,108+cos(b)*31,y-46-sin(b)*31,108+cos(b)*39,y-46-sin(b)*39)}
 arch(108,y,64,78,oak);arch(108,y,58,74,honey);arch(108,y,51,70,ink);
 for(let a of [-1,1]){for(let j=0;j<6;j++)timber(106+a*(j*2+14),y-56,4,56);rect(a>0?121:83,y-31,13,4,amber)}
 }else{tower(i%2?12:152,h+16+6*level);
 for(let x=62;x<150;x+=30){arch(x,y-45,9,20,'#5b3343');rect(x-2,y-61,3,12,oak)}}
 }else{
 for(let k=0;k<50;k++)pebble(g()*208,y+g()*5,3+g()*12,1);
 if(gate){
 // A fractured lintel and two surviving shoulders mark the old carriage opening.
 for(let d of [-1,1]){
 let side=(i%2?d:-d),high=side>0?75:52,base=d<0?41:138;
 masonry(base,y-high,37,high,g);masonry(base+(d<0?26:0),y-high,11,high,g,1);
 stone(base-3,y-high,43,5,g);stone(base+5,y-high-7,22,7,g);
 rect(base+16,y-high+10,5,16,'#512c3e');rect(base+17,y-high+11,2,12,'#271b31');
 for(let k=0;k<(side>0?6:2);k++){
 let a=k*.175,b=a+.16;
 poly(k%2?'#faca89':'#d18a58',108+d*42*cos(a),y-44-42*sin(a),108+d*30*cos(a),y-44-30*sin(a),108+d*30*cos(b),y-44-30*sin(b),108+d*42*cos(b),y-44-42*sin(b))
 }
 for(let k=0;k<8;k++){let dx=base+g()*30;stone(dx,y-5-g()*6,9+g()*8,6,g,k%3)}
 }
 seg(71,y-61,94,y-7,ink,7);seg(72,y-61,95,y-7,'#975032',4);seg(73,y-61,96,y-7,'#e7954e');seg(116,y-10,174,y-40,ink,6);seg(116,y-10,174,y-40,'#b0603c',3);rect(70,y-65,6,9,oak);
 for(let k=0;k<4;k++)seg(74,y-52+k*3,84,y-55+k*3,k%2?linen:'#9c754c')
 }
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
 if(type==='bake'||type==='kiln'){masonry(36,y-h-25,17,22,g,1);timber(33,y-h-26,24,4)}
 if(type==='house'||type==='mill'){let q=type==='mill'?90:44,r=y-h-7-(level>1?21:0);
 masonry(q,r-22,41,23,g);for(let n=0;n<3;n++)arch(q+8+n*12,r-4,8,14,ink);
 timber(q-3,r-26,48,5);for(let j=0;j<7;j++)rect(q+j*6,r-21,3,5,'#673132')}
 if(type==='saw'||type==='store'){for(let n=0;n<4;n++)timber(63,y-h-11-4*n,58-6*n,4)}
 for(let j=0;j<8;j++){rect(x+4+j*13,y-h+1,4,6,oak);rect(x+5+j*13,y-h+1,3,3,amber)}
 if(type!=='house')for(let j=0;j<(style%2?7:13);j++){let a=x+4+j*7;poly(j%2?col:honey,a,y-h+10,a+7,y-h+10,a+3,y-h+24,a-4,y-h+24);rect(a-4,y-h+24,7,3,j%2?col:amber);rect(a-2,y-h+27,3,2,linen)}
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
 if(light<1){c.globalAlpha=(1-light)*.71;band(0,0,W,H,'#080c3000','#122456','#07153d','#070f32');c.globalAlpha=1}
 if(twilight){c.globalAlpha=twilight*.28;band(0,Y*.15,W,Y,'#ff553400','#ff8838','#8e2346');c.globalAlpha=1}
}
let mirror,mirrorContext;
function waterLine(camera){
 let y=Y+31,h=H-y;if(h<2)return;
 band(0,y,W,h,'#33213d','#214864','#20203b');
 let mh=Math.min(y,h*2+4);
 if(!mirror||mirror.width!==W||mirror.height!==mh){
 mirror=document.createElement('canvas');mirror.width=W;mirror.height=mh;
 mirrorContext=mirror.getContext('2d',{alpha:false,willReadFrequently:true})
 }
 mirrorContext.drawImage(c.canvas,0,y-mh,W,mh,0,0,W,mh);
 c.save();c.globalAlpha=.48;
 for(let j=0;j<Math.min(h,(y-4)/2);j+=2){
 let d=round(sin(j*.41+T*1.7)*j*.12+sin(j*3.1+T*2)*2);
 c.drawImage(mirror,0,mh-j*2-3,W,2,d,y+j,W,2)
 }
 c.restore();
 for(let i=0;i<99;i++){let x=(i*341-camera*.8+3710+sin(i+T)*7)%W;rect(x,y+(i*19)%h,3+i%11,1,i%3?'#1e163b7b':'#f9d6976f')}
}

function terraceChunk(i){
 return makeSprite(art,'ridge:'+i,256,154,()=>{
 let g=rng(1865+i*13077),u=i*256;
 const top=x=>round(78+18*sin((u+x)*.0103)+7*cos((u+x)*.021));
 for(let row=0;row<5;row++){
 for(let x=0;x<256;x+=2){
 let y=top(x)+row*10+round(4*sin((u+x)*.013+row));
 rect(x,y,2,45,['#b57970','#bb7461','#9d645c','#895052','#744054'][row]);
 rect(x,y,2,2,g()<.42?'#ffc981':'#ef9e69');rect(x,y+3,2,2,'#854958');
 if(g()<.31)rect(x,y+6,3,1,'#774050')
 }
 for(let x=3;x<255;x+=6+g()*6){
 let y=top(x)+row*10+round(4*sin((u+x)*.013+row));
 let k=g()*5;rect(x,y-k,1,k+3,'#6f4751');rect(x-2,y-k,6,3,'#775054');rect(x-1,y-k-1,4,2,row%2?'#bf8e57':'#9a804f')
 }
 }
 // Limestone houses cut into the same slope. Small breaks between clusters.
 for(let k=0;k<3;k++){
 let x=8+80*k+round(g()*27),y=top(x)+3;
 if(g()<.66){
 for(let t=0;t<3;t++){
 let a=x+t*12,h=10+round(g()*19);
 rect(a,y-h,20,h+5,'#995360');rect(a,y-h,13,h+3,'#ed9965');rect(a-1,y-h,22,2,'#ffd991');
 rect(a+3,y-h+5,3,6,'#904757');rect(a+8,y-h+5,2,4,'#a45757');
 if(t===1){rect(a+2,y-h-5,16,6,'#c07961');rect(a+1,y-h-5,18,1,'#ffc980')}
 }
 }
 for(let t=0;t<2;t++){
 let h=16+round(g()*25),b=x+42+t*6;
 for(let j=0;j<h;j++){let w=round(sin(j/h*PI)*2+g());rect(b-w,y-h+j,w*2+1,1,'#593f50');rect(b-w,y-h+j,1,1,'#a76656')}
 }
 }
 })
}
