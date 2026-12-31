// The ridge uses sunset value groups: high rock faces, ravines and a veil of air.
let scenery=[],cacheY=0,skyX=0,skyY=0;
function ridgePalette(g,x,u){
 let h=0;
 for(let f=0;f<7;f++){
 let n=1<<f;
 h+=sin(2*PI*x*(n+f+1)+u*f*7)*18/(1+f*f*.28)
 }
 return h
}
function hazeRidge(g,width,row){
 let floor=Y-[107,82,57][row],k=Y/222;
 for(let x=0;x<width;x++){
 let v=x/width,t=ridgePalette(g,x/width,row+1.452);
 let height=round((Y-floor)*(1+(k-1)*.43)+t+sin(76*v)*2+g()*1.7);
 let a=Y-height;
 rect(x,a,1,height+2,['#bd8e87','#926779','#66516a'][row]);
 if(row<2){
 let shade=.5+.36*sin(v*159)+.17*sin(v*591);
 for(let z=0;z<4;z++){
 let l=round(shade*(15-z*3)+sin(v*377)*2+g()*3);
 if(l>0)rect(x,a+z*6,1,l,row===0?'#ffe9b222':'#dc918828')
 }
 }else if(g()<.45){
 let h=3+g()*7;rect(x,a-h,1+g()*4,h+1,'#61536b')
 }
 }
}
// A high city at the crest, drawn once at its own depth.
function highQuarter(g,width){
 for(let group=0;group<3;group++){
 let ox=group*460+182,base=Y-35,top=base-99+group*11;
 for(let z=0;z<3;z++){
 for(let j=-15;j<=16;j++){
 let x=ox+j*13+g()*7,y=top+z*26+Math.min(92,j*j*.46)+g()*12;
 let l=12+g()*22;
 rect(x,y,l,60,['#b57673','#965d64','#775268'][z]);rect(x,y,l*.61,48,['#f5ba88','#d68866','#a8655b'][z]);
 rect(x-1,y,l+2,2,z===0?'#ffe1a1':'#fcb978');
 rect(x+2,y-3,3,4,'#eea275');rect(x+7,y-3,4,4,'#ecae7c');
 for(let n=3;n<l-4;n+=6){
 rect(x+n,y+5,2,6,'#713e50');rect(x+n,y+6,1,3,g()<.2?'#ffd282':'#945766');
 if(g()<.37)rect(x+n-1,y+13,4,1,'#f9b679')
 }
 }
 }
 for(let z=-2;z<3;z++){
 let x=ox+z*36,y=top+z*z*7-7+g()*9;
 rect(x,y,20,45,'#ad6361');rect(x,y,13,44,'#efaa75');rect(x-1,y,22,3,'#ffdea0');
 for(let a=0;a<4;a++)rect(x+a*6,y-4,3,4,'#eb995f');
 for(let a of [2,8,15])rect(x+a,y+7,2,11,'#82374c')
 }
 }
}
function horizon(camera){
 let width=1420;
 if(cacheY!==Y){cacheY=Y;scenery=[]}
 let pos=G.hour/24,daylight=sin((pos-.25)*2*PI);
 sun=-cos((pos-.25)*2*PI);
 light=clamp(daylight*1.83+.48,0,1);twilight=clamp(1-Math.abs(daylight-.05)*2.65,0,1);night=light<.35;
 function layer(j,parallax,paint,dx=0){
 if(!scenery[j])scenery[j]=makeSprite(art,'sky'+Y+':'+j,width,Y+4,()=>paint(rng(38461+j)));
 let offset=(round(camera*parallax+dx+1830-W*.5)%width+width)%width;
 for(let i=-offset;i<W;i+=width)draw(scenery[j],i,0)
 }
 band(0,0,W,Y,'#09152f','#284374','#55799a','#d48077');
 layer(0,.045,g=>{for(let i=0;i<1580;i++){let x=g()*width,y=g()*Y*.84;rect(x,y,1,1,'#e1edff98');if(i%57===0){rect(x-1,y,3,1,linen);rect(x,y-1,1,3,linen)}}});
 c.globalAlpha=light;band(0,0,W,Y,'#236183','#63b0bb','#ffe5af','#ffbd6e','#ff9e56');
 c.globalAlpha=twilight;band(0,0,W,Y,'#3b3c70','#b65d78','#ff9b67','#ffdc7f','#ff9745');c.globalAlpha=1;
 let sx=skyX=W*.62-camera*.026+sun*W*.15,sy=skyY=Y*(.29+.28*Math.abs(sun));
 glow(sx,sy,145,night?'#89bfff67':'#ffce658a');
 if(!night){glow(sx,sy,90,'#fff78eb6');glow(sx,sy,49,'#ffcc6ae1')}
 el(sx,sy,night?13:18,night?13:18,night?'#e1efff':'#fffdce');
 if(night)el(sx+4,sy-4,12,12,'#293b68');
 c.globalAlpha=.16+light*.61;
 layer(1,.08,g=>{for(let i=0;i<25;i++){
 let x=g()*width,y=Y*(.15+g()*.39),w=52+g()*135;
 for(let j=0;j<w;j+=2){
 let h=Math.max(0,round(sin(j/w*PI)*(.6+sin(j*.145)*.27+sin(j*.38)*.09)*19+g()*2));
 rect(x+j,y-h,3,h,'#ffefd0');rect(x+j,y-h*.74,3,h*.75,'#ffc797')
 }
 for(let j=0;j<20;j++)rect(x+g()*w-18,y+g()*7,4+g()*29,1,'#ffe5b9aa')
 }},T*1.9);c.globalAlpha=1;
 layer(2,.121,g=>ridgePaletteLayer(g,0));
 layer(3,.168,g=>ridgePaletteLayer(g,1));
 layer(4,.21,g=>highQuarter(g,width));
 c.globalAlpha=.49+.18*twilight;band(0,0,W,Y,'#ffcbb300','#ffcca6af','#ffba7d','#ee9e77');c.globalAlpha=1;
 layer(5,.25,g=>ridgePaletteLayer(g,2));
 function ridgePaletteLayer(g,i){hazeRidge(g,width,i)}
 let world=round(camera*.323)-Math.floor(W/2);
 for(let i=Math.floor(world/256);i<=Math.floor((world+W)/256);i++)draw(terraceChunk(i),256*i-world,Y-151);
 layer(6,.449,g=>{
 for(let x=0;x<width;x+=3){
 let h=23+sin(x*.037)*13+g()*4;
 rect(x,Y-h,4,h+1,'#563c50');
 if(g()<.063){
 let a=33+g()*69;for(let j=0;j<a;j+=2){
 let w=.44+sin(j/a*PI)*4+g();
 rect(x-w,Y-j,w*2,3,'#38434a');if(g()<.8)rect(x-w,Y-j,2,2,'#78624e')
 }
 }else if(g()<.17){let a=Y-h-g()*15;el(x,a,17,13,'#49464a');for(let l=0;l<18;l++)rect(x+g()*22-14,a-13+g()*8,8,4,'#84654b')}
 }
 });
 c.globalAlpha=.21+.23*twilight;band(0,Y*.35,W,Y*.66,'#ffd7af00','#ffcf9c','#ff9261');c.globalAlpha=1;
 if(!night)glow(sx,sy+19,135,'#ffd77975')
}
function streetGround(left){
 band(0,Y-9,W,H-Y+12,'#8b4946','#4c3440','#4c3143',ink);
 for(let n=Math.floor(left/256);n<=Math.floor((left+W)/256);n++){
 let city=Math.abs(n+.5)<5,g=rng(n+853);
 let tile=makeSprite(art,'towpath'+n,256,52,()=>{
 for(let z=0;z<4;z++){
 for(let j=0;j<256;){let w=10+round(g()*28),b=24+z*7;
 let y=b+round(g()*2);
 rect(j,y,w-1,8,['#643844','#493044','#39273a','#283042'][z]);
 rect(j+1,y+1,w-3,5,['#93514b','#663941','#513543','#312a40'][z]);
 for(let k=0;k<6;k++)rect(j+g()*w,y+g()*4,2+g()*5,1,'#210f2742');
 j+=w}
 }
 band(0,0,256,27,'#633b43',city?'#b87852':'#a66a42',city?'#df9f65':'#c5894b','#82503c');
 for(let j=0;j<620;j++){
 let a=g()*256,b=g()*26;
 rect(a,b,1+g()*9,1,g()<.44?'#ffe0a04a':'#36233a40')
 }
 if(city)for(let y of [5,14,21]){
 for(let x=-4;x<256;){let l=6+round(g()*23);
 rect(x,y,l,1,'#71354768');rect(x+1,y+1,l-2,1,'#ffd28c7f');
 seg(x,y,x-5,y+5,'#632e4555');x+=l+1}
 }
 for(let i=0;i<110;i++){
 let x=g()*256,b=24+g()*4;
 rect(x,b,g()*11,2,'#4c3738');rect(x,b,3+g()*6,1,'#f5b761');
 if(g()<.62){let h=g()*11;seg(x,27,x-4,27-h,g()<.5?'#75623b':'#94743c')}
 if(g()<.17)pebble(x,b,2+g()*5,1)
 }
 });
 draw(tile,n*256-left,Y-6)
 }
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
 if(gate){tower(38,h+20+6*level-i%3*5);tower(142,h+20+6*level-i%4*3);
 if(i%3===1){for(let j=0;j<6;j++){stone(72+12*j,y-h-23,13,15,g);rect(76+j*12,y-h-21,3,7,ink)}stone(68,y-h-26,80,5,g)}
 if(i%3===2){for(let j=0;j<4;j++)stone(80+j*5,y-h-4-j*6,56-j*10,8,g);rect(106,y-h-34,4,16,amber);rect(108,y-h-34,16,8,sea)}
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
 let side=(i%2?d:-d),high=(side>0?75:52)-(i*13+(d===1?i:0))%28,base=d<0?41:138;
 masonry(base,y-high,37,high,g);masonry(base+(d<0?26:0),y-high,11,high,g,1);
 stone(base-3,y-high,43,5,g);stone(base+5,y-high-7,22,7,g);
 rect(base+16,y-high+10,5,16,'#512c3e');rect(base+17,y-high+11,2,12,'#271b31');
 for(let k=0;k<(side>0?6:2);k++){
 let a=k*.175,b=a+.16;
 poly(k%2?'#faca89':'#d18a58',108+d*42*cos(a),y-44-42*sin(a),108+d*30*cos(a),y-44-30*sin(a),108+d*30*cos(b),y-44-30*sin(b),108+d*42*cos(b),y-44-42*sin(b))
 }
 for(let k=0;k<8;k++){let dx=base+g()*30;stone(dx,y-5-g()*6,9+g()*8,6,g,k%3)}
 }
 if(i%3===0){seg(71,y-61,94,y-7,ink,7);seg(72,y-61,95,y-7,'#975032',4);seg(73,y-61,96,y-7,'#e7954e');seg(116,y-10,174,y-40,ink,6);seg(116,y-10,174,y-40,'#b0603c',3);rect(70,y-65,6,9,oak);
 for(let k=0;k<4;k++)seg(74,y-52+k*3,84,y-55+k*3,k%2?linen:'#9c754c')}
 else if(i%3===1){
 for(let j=0;j<3;j++){let z=80+j*9;seg(z,y-37+j*4,z+18,y-5,'#402334',5);seg(z,y-37+j*4,z+18,y-5,'#915044',2)}
 for(let j=0;j<3;j++){let k=64+j*3;seg(k,y-37+j*8,111,y-40+j*8,oak,2)}
 for(let n=0;n<18;n++)pebble(105+g()*30,y-g()*8,g()*9+4)
 }else{
 for(let k=0;k<8;k++){let x=74+k*11;stone(x,y-11-round(g()*9),14,11,g,k%3)}
 for(let k=0;k<4;k++){timber(138+k*7,y-50-k*7,4,50+k*7);seg(138+k*7,y-50-k*7,158+k*7,y-43-k*7,oak,3)}
 }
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
 let y=Y+35,h=H-y;if(h<2)return;
 let mh=Math.min(y,h+14);
 if(!mirror||mirror.width!==W||mirror.height!==mh){
 mirror=document.createElement('canvas');mirror.width=W;mirror.height=mh;
 mirrorContext=mirror.getContext('2d',{alpha:false,willReadFrequently:true})
 }
 mirrorContext.drawImage(c.canvas,0,y-mh,W,mh,0,0,W,mh);
 band(0,y,W,h,'#101d33','#245066','#193046','#10172d');
 c.globalAlpha=.60+.17*light;
 for(let j=0;j<h&&j<mh-7;j+=2){
 let d=round((sin(j*.37+T*1.77)+.6*sin(j*2.7+T*2.3))*(.4+j*.056));
 let v=round(sin(j*.24+T*1.6)*Math.min(3,j*.051));
 c.drawImage(mirror,0,mh-j-3+v,W,2,d,y+j,W,2)
 }
 c.globalAlpha=1;
 band(0,y,W,h,'#18173333',night?'#12305745':'#18607230','#0d173066');
 for(let i=0;i<165;i++){
 let x=(i*341-camera*.85+2710+sin(i+T)*7)%W,b=(i*19.77)%h;
 rect(x,y+b,3+i%11,1,i%3?'#1e163b7b':night?'#abe1ff86':'#ffeeb46a')
 }
 let l=night?'#98c9ff5b':'#ffd87386';
 for(let i=0;i<49;i++){
 let v=((i*.83+sin(i*3+T)*.009)%1+1)%1;
 rect(skyX+sin(i*3.93+T*.28)*(13+35*v)+sin(5*i+T*2)*8,y+v*h,3+i%11,1,l)
 }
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



// Separate light and dark clusters make the olive canopies readable in silhouette.
function orchardTree(seed,palm=false){
 let key='orchard'+seed+':'+palm;
 return makeSprite(art,key,280,234,()=>{
 const g=rng(seed*317+79);
 c.translate(138,226);
 function frond(x,y,dir,r,b){
 let prev=[x,y];
 for(let j=1;j<=r;j++){
 let t=j/r,a=x+dir*j,v=y-4*t*(1-t)*b+t*(19+39*(r/90)**2);
 seg(prev[0],prev[1],a,v,'#182e38',2);
 if(j%2){
 let d=5+23*sin(t*PI)*g();
 seg(a,v,a+dir*(6+5*t),v+d,'#142d37',2);
 seg(a,v,a+dir*7,v+d*.78,g()<.55?'#345049':'#526041');
 if(g()>.29)seg(a,v-2,a+dir*9,v+d*.36,g()>.3?'#7e8642':'#bfa14b')
 }
 prev=[a,v]
 }
 }
 if(palm){
 let h=128+round(g()*25),b=seed%2?1:-1;for(let i=0;i<h;i++){
 let x=round(b*13*sin(i/h*2.2)),w=round(11-6*i/h);
 rect(x,-i,w+2,2,'#241d31');rect(x+1,-i,w-1,2,i%5?'#79413a':'#472938');rect(x+1,-i,w*.33,1,i%4?'#a45636':'#e28b43')
 }
 for(let d of [-1,1])for(let n=0;n<8;n++){
 let l=n===6?8:n===7?29:75-n*10+g()*15;
 frond(b*11,-h,d,l,n===6?29:n===7?14:15+g()*29+n*3)
 }
 for(let j=0;j<7;j++){
 let a=b*11+g()*12-6,dx=g()*22-11;
 seg(a,-h,a+dx,-h-29-g()*18,'#304736',3);seg(a,-h-5,a+dx,-h-26-g()*13,'#5e743c')
 }
 for(let i=0;i<20;i++)rect(11*b+g()*14-6,-h+g()*15,3,5,g()<.5?'#b04431':'#642539')
 return
 }
 let pal=seed%2?['#17202b','#1c3238','#284338','#426047','#678046','#a99d49','#ecd276']:['#1b2435','#233341','#24504c','#346a53','#558452','#87a056','#ddd168'];
 function limb(a,b,x,y,w){
 let d=Math.ceil(Math.hypot(x-a,y-b)),phase=g()*9;
 for(let j=0;j<=d;j++){
 let t=j/d,u=round(a+(x-a)*t+sin(phase+t*7)*w*.16),v=round(b+(y-b)*t),l=round(Math.max(2,w*(1-t*.54)));
 rect(u-l/2,v,l,l,'#1d1b2b');rect(u-l/2+1,v,l*.54,l*.8,'#492633');
 rect(u-l/2+1,v,l*.17,2,g()>.12?'#834139':'#c56d40')
 }
 }
 let co=[];
 for(let i=-3;i<4;i++)limb(i*8,-2,0,-29,7);
 limb(0,-12,-11,-58,22);limb(-10,-52,5,-102,15);
 for(let i=-5;i<6;i++){
 let a=i*19+g()*12-6,b=-148+Math.abs(i)*12+g()*22;
 let u=a*.55,v=b+21;
 limb(-8,-57-g()*16,u,v,10);limb(u,v,a,b,6);
 for(let n=0;n<5;n++){
 let t=a+g()*40-20,z=b-g()*24;
 limb(a,b,t,z,3);co.push([t,z,g()*14+13])
 }
 }
 for(let [x,y,w] of co.sort((a,b)=>a[1]-b[1])){
 for(let j=0;j<68;j++){
 let t=g()*PI*2,r=Math.sqrt(g()),a=x+cos(t)*r*w,b=y+sin(t)*w*.71*r;
 let k=clamp(Math.floor(1.7+(y-b)*.157+g()*.82),0,5);
 rect(a-3,b,8,4,pal[k]);rect(a,b-2,6,6,pal[k]);
 for(let v=0;v<4;v++){let d=g();rect(a+g()*14-6,b+g()*9-6,1+g()*4,1+g(),pal[clamp(k+(d<.15?2:d<.63?1:0),0,6)])}
 }
 }
 })
}
function treesOnRoad(left,right){
 for(let x of [-2485,-2238,-2010,-1695,-1434,-1178,-751,-310,338,808,1189,1410,1710,2113,2350,2563]){
 if(x<left-144||x>right+144)continue;
 let which=Math.abs(x)%11, palm=[-2238,-1434,-310,338,808,1410,2350].includes(x);
 let img=orchardTree(which,palm),base=x-138,top=Y-227;
 let shift=prefs.reduce?0:round(sin(T*.92+x)*1.4);
 c.drawImage(img,0,0,280,102,base+shift,top,280,102);
 c.drawImage(img,0,102,280,132,base,top+102,280,132);
 if(!palm&&!prefs.reduce)for(let k=0;k<8;k++){
 let t=(T*.16+k*.7434+which)%1;
 rect(x+sin(t*12+k)*17+cos(k)*61+27*t,Y-101+97*t,2+sin(t*35),2,k%2?'#faac45':'#ae9544')
 }
 }
}
