// The ridge uses sunset value groups: high rock faces, ravines and a veil of air.
let scenery=[],cacheY=0,skyX=0,skyY=0;
// The escarpment, the high town and the terraces drift at different speeds.
// Profiles are periodic, so the far end of each matte meets its beginning.
function hazeRidge(g,width,row){
 let pal=[['#d98d80','#faae80','#ffcd89','#b86e75'],['#957087','#c98076','#ffc381','#805873'],['#53516a','#a06459','#d79062','#544259']][row];
 let [dark,base,hi,lo]=pal;
 let profile=x=>{
 let t=x/width*2*PI;
 return round(Y*[.478,.585,.719][row]+Y*(sin(t*3+row*5)*.084+cos(t*6+row)*.048+sin(t*13+2*row)*.02)+sin(t*27)*3+sin(t*62)*1.5)
 };
 for(let i=0;i<width;i++){
 let h=profile(i)+round(g()*1.8);
 rect(i,h,1,Y-h,dark);
 let sunSide=profile(i+6)-profile(i-6);
 if(sunSide<0){let l=Math.min(-sunSide*4,28)+g()*6;rect(i,h,1,l,base);rect(i,h,1,l*.34,hi)}
 if(i%3===0)rect(i,h+8+g()*17,3,g()*9,lo+'6a')
 }
 for(let q=0;q<28;q++){
 let x=round(g()*width),y=profile(x)+11,a=10+g()*21;
 cutout(lo+'99',x-a,y+22,x,y,x+7,y+6,x+2,y+5,x+6,y+14,x+a,y+31,x-8,y+28);
 for(let j=0;j<4;j++)rect(x-a*g(),y+10+g()*18,3+g()*10,2,base)
 }
}
function highQuarter(g,width){
 let ridge=x=>round(Y*(.644+.092*sin(4*PI*x/width-.42)+.085*cos(8*PI*x/width+.4)));
 let sunface='#f4b77a',shaded='#a0585d',shade='#774456';
 function tower(x,y,w,h,tall){
 let a=round(w*.32),b=y-h;
 rect(x,b,w,h+6,shaded);rect(x,b,w-a,h+6,sunface);rect(x,b,w,2,'#ffde98');rect(x+w-a,b+2,a,2,shade);
 for(let k=0;k<8;k++){let j=round(g()*(w-a-2));rect(x+j,b+2+g()*(h-5),2+g()*4,1,'#c77d65')}
 for(let n=2;n<w-a-1;n+=5){rect(x+n,b+5,2,h>25?5:3,'#89414e');rect(x+n+1,b+5,1,2,shade)}
 if(h>26){rect(x-1,b+12,w+2,2,shade);rect(x-1,b+12,w-a+1,1,'#ffce87');for(let n=3;n<w;n+=5)rect(x+n,b+14,2,2,shaded)}
 if(tall){
 rect(x-1,b-2,w+2,3,'#ffda92');
 for(let k=0;k<w;k+=6){rect(x+k,b-6,4,5,k<w-a?sunface:shaded);rect(x+k,b-6,4,1,'#ffe398')}
 }
 }
 for(let i=0;i<width;i++)rect(i,ridge(i),1,Y,shade);
 for(let i=0;i<width;i+=7+round(g()*11)){
 let h=ridge(i),w=12+round(g()*16);
 tower(i,h,w,8+round(g()*17),g()<.24);
 if(g()<.29){let k=h-21-g()*18;cutout('#663b51',i-4,h,i-2,k+9,i,k,i+3,k+18,i+4,h)}
 }
 for(let peak of [124,353,695,1048,1320]){
 let y=ridge(peak),u=peak===353||peak===1048;
 tower(peak-20,y,54,u?47:27,true);
 let b=y-(u?47:27);
 if(u){
 tower(peak-5,b,21,17,true);tower(peak+9,b,15,12,false);
 rect(peak+3,b-39,1,22,shade);cutout('#a33c46',peak+3,b-39,peak+16,b-38,peak+3,b-32)
 }
 for(let k of [-1,1])tower(peak+k*29,y,18,24+round(g()*22),true)
 }
 for(let i=0;i<width;i+=11){
 let y=ridge(i)+11;
 rect(i,y-9,15,21,shaded);
 if(g()<.55){rect(i,y-9,15,2,'#ffbf77');for(let j=0;j<3;j++)rect(i+j*4,y-8,2,4,shade)}
 }
}
function cloudBank(g,width){
 for(let q=0;q<17;q++){
 let x=round(g()*(width-224)),y=round(Y*(.14+g()*.33)),w=65+g()*150;
 for(let j=0;j<5;j++)rect(x+g()*w*.65,y+g()*7-3,6+g()*w*.57,1,'#ffedb5ad');
 let scallops=Array.from({length:10},()=>[.07+.8*g(),.04+.11*g(),.12+.72*g()]);
 let sz=(.24+g()*.77)*Math.min(Y*.23,50);
 for(let j=0;j<w;j+=2){
 let u=j/w,s=0;
 for(let [center,r,v] of scallops){let d=(u-center)/r;if(Math.abs(d)<1)s=Math.max(s,v*Math.sqrt(1-d*d))}
 let k=Math.min(u,1-u)*5,h=round((.095*sin(u*PI)+s*.8)*sz*Math.min(1,k)+g()*1.3);
 if(h<1)continue;
 rect(x+j,y-h,2,h,'#fff2c0');
 if(h>3)rect(x+j,y-h+2+g()*1.5,2,h-3,'#ffc487');
 if(h>9)rect(x+j,y-h*.51+g()*1.6,2,h*.45,'#e99578');
 if(g()<.24)rect(x+j,y-1-g()*h*.44,3+g()*11,1,'#ffe8b1')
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
 band(0,0,W,Y,'#080e2a','#202958','#41649b','#de807d');
 layer(0,.045,g=>{for(let i=0;i<1580;i++){let x=g()*width,y=g()*Y*.84;rect(x,y,1,1,'#e1edff98');if(i%57===0){rect(x-1,y,3,1,linen);rect(x,y-1,1,3,linen)}}});
 c.globalAlpha=light;band(0,0,W,Y,'#125375','#4ea9bf','#ffdda3','#ffad66','#eb6d57');
 c.globalAlpha=twilight;band(0,0,W,Y,'#262655','#955183','#ff855b','#ffca72','#fe8846');c.globalAlpha=1;
 let sx=skyX=W*.62-camera*.026+sun*W*.15,sy=skyY=Y*(.178+.21*Math.abs(sun));
 glow(sx,sy,145,night?'#89bfff67':'#ffce658a');
 if(!night){glow(sx,sy,90,'#fff78eb6');glow(sx,sy,49,'#ffcc6ae1')}
 if(night){
 for(let j=-16;j<=16;j++){
 let l=round(Math.sqrt(16*16-j*j)),r=Math.abs(j+5)>15?l:Math.min(l,6-round(Math.sqrt(225-(j+5)**2)));
 if(r>-l)rect(sx-l,sy+j,l+r+1,1,'#e1efff')
 }
 }else disk(sx,sy,21,21,'#fffdce');
 
 c.globalAlpha=.10+light*.76;
 layer(1,.08,g=>cloudBank(g,width),T*1.65);c.globalAlpha=1;
 layer(2,.121,g=>ridgePaletteLayer(g,0));
 if(typeof hillCountry==='function'&&hillCountry(camera))return;
 layer(3,.168,g=>ridgePaletteLayer(g,1));
 layer(4,.21,g=>highQuarter(g,width));
 c.globalAlpha=.29+.12*twilight;band(0,0,W,Y,'#ffcbb300','#ffcca6af','#ffba7d','#ee9e77');c.globalAlpha=1;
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
 band(0,0,256,27,'#563044',city?'#ac6452':'#ac6142',city?'#f4af6a':'#d18b48','#853f37');
 for(let j=0;j<240;j++){
 let a=g()*256,b=g()*26;
 rect(a,b,1+g()*9,1,g()<.44?'#ffe0a04a':'#36233a40')
 }
 if(city)for(let y of [5,14,21]){
 for(let x=-4;x<256;){let l=6+round(g()*23);
 rect(x,y,l,1,'#71354768');rect(x+1,y+1,l-2,1,'#ffd28c7f');
 seg(x,y,x-5,y+5,'#632e4555');x+=l+1}
 }
 for(let i=0;i<64;i++){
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
 let pal=dark?['#8d484c','#955053','#86464c','#683953']:['#f5bf83','#e3a470','#d39269','#ffd08b'];
 rect(x,y,w,h,dark?'#522b42':'#a25a4a');rect(x,y,w-1,h-1,pal[Math.floor(g()*4)]);if(w>6&&h>4){rect(x+w-4,y+h-2,3,1,'#4d1f3444');rect(x+1,y+h-2,w-5,1,'#81383a39');rect(x,y,2,1,'#6b304055')}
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
 rect(x-2,y-high+3,38,4,'#60213588');
 for(let q=0;q<4;q++)stone(x+q*10-3,y-high+3,6,6,g,1);
 stone(x-4,y-high+34,41,4,g,1);
 let a=x+1,b=y-high+38,base=['#285c61','#9e343e','#523558','#255669'][i%4];
 rect(x-5,b,32,2,ink);rect(x-6,b-1,4,3,amber);rect(x+26,b-1,4,3,amber);
 for(let z=0;z<19;z++){
 let len=28+round(8*(1-Math.abs(z-9)/9));
 rect(a+z,b+1,1,len-2,z%5===1?'#39253b':base);
 if(z%5===1)rect(a+z,b+2,1,len-5,'#ffb17839');
 rect(a+z,b+len-2,1,1,honey);rect(a+z,b+len,1,1,amber);
 if(!((z+2)%5))rect(a+z,b+len+1,1,4,amber)
 }
 rect(a+1,b+3,17,1,amber);rect(a+1,b+5,17,1,honey);
 for(let d of [-1,1]){
 thread(a+9,b+27,a+12*d+9,b+21,a+5*d+9,b+11,amber,1);
 for(let z=0;z<4;z++)seg(a+9,b+23-z*3,a+9+4*d,b+20-z*3,honey)
 }
 seg(a+9,b+9,a+9,b+27,honey);
 for(let z of [1,17])rect(a+z,b+1,1,26,amber);
 band(x-2,y-high+7,37,high-7,'#5d273900','#5d273920','#48203883');
 if(i%2===0)climbing(g,x+21,y-high+3,13,26)
 };
 if(!broken){
 if(gate){tower(38,h+20+6*level-i%3*5);tower(142,h+20+6*level-i%4*3);
 if(i%3===1){for(let j=0;j<6;j++){stone(72+12*j,y-h-23,13,15,g);rect(76+j*12,y-h-21,3,7,ink)}stone(68,y-h-26,80,5,g)}
 if(i%3===2){for(let j=0;j<4;j++)stone(80+j*5,y-h-4-j*6,56-j*10,8,g);rect(106,y-h-34,4,16,amber);rect(108,y-h-34,16,8,sea)}
 arch(108,y,78,85,'#592d3d');for(let k=0;k<15;k++){let a=PI*k/15,b=a+.183;
 poly(k%2?'#e79c60':'#fcca77',108+cos(a)*39,y-46-sin(a)*39,108+cos(a)*31,y-46-sin(a)*31,108+cos(b)*31,y-46-sin(b)*31,108+cos(b)*39,y-46-sin(b)*39)}
 arch(108,y,64,78,'#8e483b');arch(108,y,58,74,honey);arch(108,y,51,70,ink);
 for(let j=0;j<13;j++){
 let a=PI*j/12,r=22;seg(108+cos(a)*r,y-46-sin(a)*r,108+cos(a)*12,y-46-sin(a)*12,'#ba6b42',2)
 }
 for(let z of [-1,1]){
 let a=108+z*28-3;
 for(let j=0;j<6;j++)stone(a,y-46+j*8,7,8,g);
 stone(a-2,y-48,11,4,g);stone(a-2,y-7,11,7,g,1)
 }
 cutout('#fff0ad',101,y-88,115,y-88,111,y-74,105,y-74);
 rect(106,y-85,4,6,amber);rect(107,y-84,2,2,linen);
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
 if(broken&&p<6){
 // Broken joints, exposed beams and roots interrupt the clean brick grid.
 for(let d of [-1,1]){
 let a=d<0?6:182,b=y-24;
 for(let j=0;j<6;j++){
 let xx=a+g()*23,yy=b+g()*22;
 cutout('#3d18343a',xx-5,yy,xx+9,yy,xx+12,y,xx-5,y)
 }
 let q=gate?(d<0?43:150):a+10,h=gate?32:22;
 for(let f=0;f<3;f++){
 let z=q+f*7,v=y-h+f*5;seg(z,v,z+3,v+4,'#703240');
 seg(z+3,v+4,z-2,v+9,'#703240');seg(z-2,v+9,z,v+14,'#5b2b39')
 }
 climbing(g,q-3,y-h-5,18,19);
 for(let j=0;j<12;j++)pebble(q-12+g()*40,y+g()*3,2+g()*7,j%2)
 }
 if(!gate){
 let z=(i%2===1?116:84);
 arch(z,y,32,40,'#8b4044');arch(z,y,23,36,ink);
 for(let j=0;j<10;j++){let t=j*PI/10;
 let x=z+round(16*cos(t)),v=y-23-round(16*sin(t));
 if(j!==4&&j!==8)stone(x-3,v-3,7,7,g)}
 seg(z-24,y-6,z+12,y-28,ink,4);seg(z-24,y-6,z+12,y-28,oak,3);seg(z-23,y-6,z+12,y-28,amber);
 for(let j=0;j<17;j++)pebble(z+g()*48-24,y+g()*3,4+g()*10,1)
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
 if(twilight){c.globalAlpha=twilight*.24;band(0,Y*.15,W,Y,'#ff553400','#ff8838','#8e2346');c.globalAlpha=1}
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
 c.globalAlpha=.78+.10*light;
 for(let j=0;j<h&&j<mh-7;j+=2){
 let d=round((sin(j*.37+T*1.77)+.6*sin(j*2.7+T*2.3))*(.4+j*.031));
 let v=round(sin(j*.24+T*1.6)*Math.min(3,j*.051));
 c.drawImage(mirror,0,mh-j-3+v,W,2,d,y+j,W,2)
 }
 c.globalAlpha=1;
 band(0,y,W,h,'#16183133',night?'#103c6175':'#10697868','#0b1c3fb8');
 for(let i=0;i<105;i++){
 let x=(i*341-camera*.85+2710+sin(i+T)*7)%W,b=(i*19.77)%h;
 rect(x,y+b,3+i%11,1,i%3?'#1e163b7b':night?'#abe1ff86':'#ffeeb46a')
 }
 if(!prefs.reduce){
 for(let j=0;j<7;j++){
 let a=(T*.23+j*.319)%1,u=(4521+j*217-camera*.98)%W,b=y+8+(28*j)%Math.max(1,h-8);
 if(a<.68){
 let r=round(a*28);
 rect(u-r,b,Math.max(1,2*r),1,night?'#66a5e549':'#bdeadf4a');
 if(a<.47){rect(u-r*.73,b-2,Math.max(1,r*1.6),1,'#fbebbf4a');rect(u-r*.73,b+2,Math.max(1,r*.91),1,'#b3eee445')}
 }
 }
 }
 let l=night?'#98c9ff5b':'#ffe6a39c';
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
 return makeSprite(art,'garden'+seed+palm,280,234,()=>{
 let g=rng(31720+seed*179);
 if(!palm){
 let sz=1.48+g()*.49;
 let silhouette=makeSprite(art,'crown'+seed,136,116,()=>leafTree(68,115,1,seed*71+83));
 c.drawImage(silhouette,140-round(68*sz),226-round(115*sz),round(136*sz),round(116*sz));return
 }
 let h=121+round(g()*32),f=round(124+g()*34),b=226-h;
 for(let i=0;i<h;i++){
 let u=i/h,x=round(140+(f-140)*u+sin(u*PI)*11),y=226-i,w=round(4+3*(1-u)**3);
 rect(x-w,y,w*2+2,1,ink);rect(x-w+1,y,w*2,1,i%7<2?'#5c3440':'#914939');
 rect(x-w+1,y,i%7<2?2:4,1,i%7<2?'#ce7441':'#ed9f57');
 if(i%7===0){seg(x-w-2,y-2,x,y+1,'#482835',2);seg(x,y+1,x+w+2,y-3,'#562937',2);rect(x-5,y-2,4,1,amber)}
 }
 for(let j=0;j<8;j++){
 let x=f-10+g()*19,y=b+4+g()*13;
 for(let m=0;m<13;m++)rect(x+g()*6,y+g()*8,2,3,m%3?'#a34329':'#f5902c')
 }
 // Date-palm leaves have an arching spine and weighted, staggered leaflets.
 for(let z=0;z<7;z++)for(let d of [-1,1]){
 let vx=[18,47,75,94,83,60,37][z]*d*(.88+g()*.25),vy=[-49,-42,-32,1,31,53,60][z]+g()*12-4;
 let ax=vx*.62,ay=Math.min(-15,vy*.32-47)+g()*6;
 let pale=z%2?'#77933e':'#55964e',mid=z%2?'#28563e':'#246354',shadow='#142c3d';
 let len=round((Math.abs(vx)+53)/3);
 for(let j=1;j<=len;j++){
 let t=j/len,[x,y]=bend(f,b,f+ax,b+ay,f+vx,b+vy,t);
 let l=(.19+.83*sin(t*PI)**.7)*(9+g()*14);
 for(let side of [-1,1]){
 let dx=l*d*(side>0?.25:.84),dy=l*(side>0?1:t-.25);
 thread(x,y,x+dx*.5,y+dy*.18-5,x+dx,y+dy,shadow,2,5);
 thread(x,y,x+dx*.5,y+dy*.2-5,x+dx,y+dy-1,side>0?mid:pale,1,5);
 if(j%3)seg(x,y,x+dx*.44,y+dy*.22-2,side>0?pale:'#c6ba4b')
 }
 }
 thread(f,b,f+ax,b+ay,f+vx,b+vy,'#1c413a',2,27);thread(f,b-1,f+ax,b+ay,f+vx,b+vy,'#b4a542',1,27)
 }
 })
}
function treesOnRoad(left,right){
 for(let x of [-2485,-2238,-2010,-1695,-1434,-1280,-796,-310,338,808,1189,1410,1710,2113,2350,2563]){
 if(x<left-144||x>right+144)continue;
 if(typeof oliveAt==='function'&&valleyHas('olive')&&[-1280,-796,338,1189,2113].includes(x)){oliveAt(x,Y-4,x===-1280?201:172);continue}
 let which=Math.abs(x)%11, palm=[-2238,-1434,-310,338,808,1410,2350].includes(x);
 if(typeof valleyGrove==='function'&&valleyGrove(x,palm))continue;
 let img=orchardTree(which,palm),base=x-138,top=Y-227;
 let shift=prefs.reduce?0:sin(T*.92+x)*1.55;
 if(shift===0)draw(img,base,top);
 else for(let j=0;j<234;j+=18){
 let sway=round(shift*Math.max(0,1-j/153));
 c.drawImage(img,0,j,280,18,base+sway,top+j,280,18)
 }
 if(!palm&&!prefs.reduce)for(let k=0;k<8;k++){
 let t=(T*.16+k*.7434+which)%1;
 rect(x+sin(t*12+k)*17+cos(k)*61+27*t,Y-101+97*t,2+sin(t*35),2,k%2?'#faac45':'#ae9544')
 }
 }
}
