const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
let lightPhase=-1,dissolve=null;let c=ctx,T=0,W,H,zoom=1,sceneKey='',ground=null,night=false,light=false,active=[],map={},drawn={},lastTime=0;
const colors=[
 ['#5286ce','#f7a68a','#ffdf9a','#be7a72','#a86256','#eaad67','#d19055','#bd774f','#ffd393'],
 ['#288cca','#80cbe3','#ffe8b7','#c28e83','#b36c54','#f4be78','#e6a668','#c68751','#ffe29c'],
 ['#473d94','#ec7262','#ffb749','#a04d55','#773e52','#ce7049','#b15b47','#944445','#ffad60'],
 ['#0c1144','#38277e','#b66589','#51366a','#332859','#504475','#413969','#332d58','#73609a']];
const round=Math.round, sin=Math.sin,cos=Math.cos,PI=Math.PI;
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function el(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,PI*2);c.fill()}
function poly(k,...p){c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.closePath();c.fill()}
function seg(x,y,X,Y,k,width=1){let l=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y)));c.fillStyle=k;for(let i=0;i<=l;i++){let f=i/(l||1);c.fillRect(round(x+(X-x)*f),round(y+(Y-y)*f),width,width)}}
function glow(x,y,r,color){let u=c.createRadialGradient(x,y,0,x,y,r);u.addColorStop(0,color);u.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,u)}
function shadow(x,y,w,h){el(x,y,w,h,night?'#0c092e66':'#62344150')}
function rock(x,y,s,r){
 const v=night?['#252348','#433766','#6d5987','#8980a7']:light?['#853b36','#b85942','#e37f4a','#ffad71']:['#99543d','#bf744b','#de9961','#f4bd7e'];
 shadow(x+s*.3,y,s*1.25,s*.37);poly(v[0],x-s,y,x-s*.6,y-s*.72,x+s*.42,y-s*.75,x+s,y,x,y+s*.22);
 poly(v[1],x-s,y,x-s*.6,y-s*.72,x+s*.12,y-s*.61,x+s*.17,y,x-s*.47,y+s*.12);
 poly(v[2],x-s*.6,y-s*.72,x+s*.37,y-s*.77,x+s*.6,y-s*.47,x-s*.52,y-s*.41,x-s,y);
 rect(x-s*.56,y-s*.75,s*.75,1,v[3])
}
function bush(x,y,s,r){shadow(x,y,s*1.2,s*.32);for(let i=0;i<18;i++){let a=r()*PI,b=s*(.25+r()*.85);let X=x+cos(a)*b,Y=y-sin(a)*b*.88;seg(x,y,X,Y,night?'#252246':'#705037');rect(X-1,Y-1,3,2,night?'#343660':light?'#904735':'#888442');rect(X,Y-2,2,2,night?'#565c89':light?'#db9048':'#c6b457')}}
function palm(x,y,s,r){
 shadow(x+12,y,s*.7,s*.1);
 for(let i=0;i<s;i++){let off=sin(i/s*2.7)*s*.08;rect(x+off,y-i,s*.068+1,2,night?'#161939':'#69412f');if(i%4===0)rect(x+off,y-i,s*.04,1,night?'#40345e':'#c88147')}
 for(let a=0;a<15;a++){let angle=a*2.4,f=(.35+r()*.36)*s,h=(.15+r()*.4)*s;for(let j=0;j<20;j++){let t=j/20,X=x+cos(angle)*f*t,Y=y-s-h*t*(1.9-t*2)+sin(angle)*t*s*.19;let k=night?['#121632','#26254d','#343562']:light?['#4a2836','#753834','#bd713f']:['#465337','#737938','#abad48'];seg(X,Y,X+cos(angle)*s*.08,Y+(1-t)*s*.16,k[a%2],2);rect(X,Y,2,2,k[1+a%2])}}
}
function mountain(x,y,w,h,col,side,r){
 let a=x-w*.5;poly(col,a,y,x-w*.35,y-h*.33,x-w*.27,y-h*.37,x-w*.15,y-h*.86,x-w*.07,y-h,x+w*.14,y-h*.94,x+w*.19,y-h*.7,x+w*.23,y-h*.62,x+w*.36,y-h*.26,x+w*.5,y);
 poly(side,x-w*.08,y-h*.97,x+w*.14,y-h*.94,x+w*.19,y-h*.7,x+w*.23,y-h*.62,x+w*.36,y-h*.26,x+w*.5,y,x-w*.2,y,x+w*.07,y-h*.56);
 for(let i=0;i<18;i++){let j=r()*.29-.13,b=h*(.75+r()*.2);rect(x+w*j,y-b,w*.03,h*(.05+r()*.33),i%3?side:col)}
}
function worldMap(){
 let swap=G.layout===1,off=G.layout===2?10:0;
 map={home:[G.site?-46:-65,16],fire:[11,65],water:[80,49],goat:[-153,96],work:[139,101],manna:[-12,-48],chest:[-48,46],n0:[113+off,-9],n1:swap?[223,52]:[-196,-22],n2:swap?[-196,-22]:[223,52]};
 if(G.site){map.n0=[-189,-8];map.n1=[135,-16];map.n2=[217,73];map.goat=[-176,103];map.manna=[-13,-58];map.work=[-63,105]}
}
function groundArt(){
 let ph=G.phase, v=colors[ph],r=rng(G.seed+G.site*7593);
 ground=document.createElement('canvas');ground.width=1100;ground.height=780;c=ground.getContext('2d',{willReadFrequently:true});c.translate(550,360);c.imageSmoothingEnabled=false;
 let grad=c.createLinearGradient(0,-201,0,-85);grad.addColorStop(0,v[0]);grad.addColorStop(.67,v[1]);grad.addColorStop(1,v[2]);rect(-550,-380,1100,330,grad);
 if(night||light)for(let i=0;i<1100;i++){let x=r()*1060-530,y=r()*210-320;rect(x,y,1,1,r()>.84?'#ffebc5':'#e0e5ff66');if(i%41===0)glow(x,y,5,'#fff0c966')}
 let sx=night?153:ph===0?-125:94;
 glow(sx,-124,59,night?'#afcfff6c':'#fff79fad');el(sx,-124,12,12,night?'#ffedbe':'#fff8cd');
 if(night){el(sx-4,-128,11,11,'#443689')}
 for(let j=0;j<35;j++){let x=r()*930-465,y=r()*50-152;for(let i=0;i<8;i++)rect(x+r()*46,y+r()*4,5+r()*34,1+r()*2,night?'#d8b5ed15':'#ffe6b332')}
 for(let i=-500;i<520;i+=14+r()*38)mountain(i,-76,70+r()*107,14+r()*29,v[3],v[4],r);
 for(let i of [-405,-296,-260,-187,210,270,367,446])mountain(i,-66,117+r()*58,27+r()*48,v[4],v[7],r);
 rect(-550,-80,1100,505,v[5]);for(let i=0;i<1100;i+=2){let y=-79+sin(i*.027)*2;rect(i-550,y,2,6,v[6])}
 if(!['walk','route','site'].includes(G.stage))for(let i=0;i<200;i++){
 let x=r()*900-450,y=-77+r()*25,b=(y+79)*.22+1;poly(v[7],x-b*2,y,x,y-b,x+b*2,y);poly(night?'#9275a6':'#ffda9d',x-b*2,y,x,y-b,x+b*.2,y);if(night||light)rect(x+1,y,1,1,'#ffb650')}
 for(let i=0;i<17;i++){let x=-340+i*42,y=-72+sin(i)*3;for(let j=0;j<19;j++){let width=65-j*2;rect(x+j*1.2,y-j*.32,width,1,v[8]+'34')}}
 for(let i=0;i<18;i++){let x=r()*1040-520,y=-48+r()*390;el(x,y,r()*122+30,r()*11+5,v[i%2?6:8]+'45')}
 for(let [a,b] of Object.values(map)){for(let i=0;i<=55;i++){let f=i/55,x=a*(1-f)+10*f+sin(PI*f)*13,y=b*(1-f)+65*f;el(x,y,12+r()*3,6+r()*2,v[8]+'46');if(i%3===0){rect(x+r()*5,y+r()*3,2,1,v[7]+'99');rect(x+r()*5-3,y+r()*3-3,1,1,v[7]+'85')}}}
 for(let i=0;i<22500;i++){let x=r()*980-490,y=r()*382-63;rect(x,y,r()>.95?r()*10+3:1+r()*2,1,[v[7]+'60',v[8]+'80',v[6]][i%3])}
 for(let i=0;i<780;i++){let x=r()*920-460,y=r()*345-58;if((Math.abs(x)<239&&y<120)&&r()>.17)continue;let s=1+Math.pow(r(),4)*9;
 if(i%5)rock(x,y,s,r);else bush(x,y,s+1,r)}
 if(G.site)for(let i=0;i<46;i++){let x=-285+i*4.4;rock(x,-35+(i%6)*3,10+r()*21,r)}
 for(let [x,y,s] of (G.site?[[205,-21,50],[238,-15,37],[-258,122,78]]:[[-242,-11,75],[-222,-18,52],[197,-29,52],[218,-24,36],[260,122,84],[-278,91,60]]))palm(x,y,s,r);
 for(let i=0;i<24;i++){let x=(i%2?1:-1)*(198+r()*95),y=100+r()*60;rock(x,y,7+r()*16,r);bush(x-10,y+6,3+r()*8,r)}
 if(night||light)for(let [x,y] of [map.fire,map.home,map.n0,map.n1,map.n2]){glow(x,y+5,73,'#ff823443');glow(x,y+7,36,'#ffac4f32')}
 c=ctx;
}
function jar(x,y,b=1,full=true){
 shadow(x+1,y,6*b,2*b);rect(x-3*b,y-9*b,6*b,10*b,'#60303a');el(x,y-5*b,4.6*b,5*b,night?'#914c4b':'#b65633');rect(x-3*b,y-8*b,2*b,6*b,'#e69050');rect(x-3*b,y-11*b,6*b,3*b,'#883c31');rect(x-3*b,y-11*b,6*b,1*b,'#ffbd6c');rect(x-2*b,y-11*b,4*b,1*b,full?'#83e3ff':'#43253d');rect(x-4*b,y-6*b,8*b,1*b,'#efb36c')
}
function rug(x,y,w,h,base){
 for(let j=0;j<h;j++){let X=x-w/2-j*.68+j*0+6,Y=y+j*.74;
 rect(X,Y,w,1,base);if(j===2||j===h-3||j===0||j===h-1)rect(X,Y,w,1,j===0||j===h-1?'#642535':'#ffcb71');
 if(j===0||j===h-1)for(let t=0;t<w;t+=3)rect(X+t,Y+(j===0?-2:1),1,2,'#d39251');
 if(j>2&&j<h-3)for(let i=0;i<w-5;i+=8){rect(X+i+Math.abs(j-h/2),Y,2,1,'#f3a448');rect(X+i+4,Y,1,1,'#582a40')}
 }
}
function chest(x,y,open){
 shadow(x,y,14,4);rect(x-10,y-10,20,11,'#4e2832');rect(x-9,y-9,18,8,'#9b512e');rect(x-9,y-3,18,1,'#653131');rect(x-10,y-11,20,3,'#ce8042');
 if(open){rect(x-10,y-17,20,6,'#673136');rect(x-8,y-11,15,3,'#2d1931');if(R().cloth)rect(x-5,y-12,9,5,'#458edd')}
 for(let a of [-7,6])rect(x+a,y-11,2,11,'#e4a654');rect(x-1,y-9,3,4,'#ffc663')
}
// Reuse a small atlas of pixel poses. The scenery cache is invalidated on light and site changes.
let poses=new Map(), tentFrames=new Map();
function makeSprite(cache,key,w,h,f){
 let frame=cache.get(key);
 if(frame)return frame;
 const old=c;frame=document.createElement('canvas');frame.width=w;frame.height=h;c=frame.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
 try{f()}finally{c=old}
 cache.set(key,frame);return frame
}
function tent(id,x,y,scale,style,open=false){
 const windy=G.stage==='storm'||G.stage==='rescue'||(weather()==='Ветер'||day()===10);
 const dx=round(sin(T*4+x)*(windy?3:1)),key=[id,G.tent<64,!!F().patch,!!F().blue,open,dx,windy,G.choice,G.day<2,G.day<3,!!R().cloth].join(':');
 c.drawImage(makeSprite(tentFrames,key,200,130,()=>paintTent(id,100,90,scale,style,open,dx)),round(x)-100,round(y)-90)
}
function paintTent(id,x,y,scale,style,open,dx){
 c.save();c.translate(round(x),round(y));c.scale(scale,scale);
 let home=id==='home',storm=G.stage==='storm',bad=home?G.tent<64:id==='n0'&&(storm||G.choice===4&&day()<3||G.choice===1&&day()<2),
 patch=home?F().patch:id==='n0'&&G.choice>=0&&!bad,
 windy=storm||G.stage==='rescue'||(weather()==='Ветер'||day()===10);
 let roof=[['#522c3e','#874533','#b95837','#eb9d54','#ffd387'],['#332538','#51405a','#765265','#ce7e53','#ffd392'],['#653d3a','#975139','#c1764b','#f4b76c','#ffe6ab'],['#323042','#374f65','#59758a','#e19453','#ffe2ab']][style];
 let t=prefs.reduce?0:T,fall=bad?8:0;
 shadow(5,1,59,15);poly(night?'#1e193d99':'#73333455',-49,-18,35,-20,76,6,6,17,-47,8);
 poly('#362239',-45,-30,19,-43,46,-22,46,3,-22,9,-45,0);
 poly(roof[1],-46,-26,-19,-22,-19,8,-47,-3);
 for(let i=0;i<7;i++)rect(-46+i*4,-23+round(i*.62),2,19,roof[i%2?0:2]);
 poly('#995334',-23,4,43,-5,50,5,-12,12);
 rug(10,1,43,14,'#92313a');
 if(open){
 poly('#40263b',-42,-36,10,-55,45,-39,45,-6,-22,2,-42,-6);
 for(let i=-33;i<46;i+=10)rect(i,-35,2,28,'#774340');rug(2,-12,55,15,'#244664');
 chest(-20,-8,true);jar(28,-9);jar(37,-11,.7);
 for(let m=0;m<2;m++){rug(-23+m*28,-31,21,6,m?'#904437':'#36566e');rect(-33+m*28,-35,7,5,'#deb575');rect(-33+m*28,-35,7,1,'#ffdea2')}
 seg(-38,-40,35,-40,'#c78542');for(let j=0;j<4;j++){let h=-16+6*j;rect(h,-40,5,8+j%2*4,[roof[2],'#33767e','#e7b670','#a24838'][j]);rect(h,-39,4,1,roof[4])}
 seg(24,-32,29,-17,'#b16b43',2);rect(21,-33,7,3,'#da9c5e');rect(22,-33,5,1,'#51313d');jar(32,-21,.64);
 for(let n=0;n<3;n++){rect(-5,-26+n*4,24,4,['#e2a261','#a94334','#efd798'][n]);rect(-2,-25+n*4,2,3,'#784244')}
 glow(1,-12,35,'#ffa63373');
 }else{
 glow(5,-9,31,night?'#ff901894':'#f0964644');
 poly(roof[2],-24,-24,-5,-26,-12,-6,-17,9,-26,9);poly(roof[1],21,-27,46,-31,47,3,22,6,29,-6);
 for(let i=0;i<5;i++){seg(24+i*5,-27,26+i*4,4,roof[i%2],2)}
 seg(-6,-24,-17,8,roof[4],2);seg(21,-26,26,4,roof[3],2);
 }
 let rx=-8+dx,ry=-57,ex=19+dx;
 for(let a of [[rx,-59],[ex,-53],[-47,-30],[-23,-24],[46,-31+fall]]){
 let [u,v]=a;rect(u,v-5,3,a[0]===rx||a[0]===ex?7:-v+4,'#492433');rect(u,v-5,1,5,roof[3])}
 if(!open){
 for(let i=0;i<=37;i++){
 let f=i/37,left=rx*(1-f)-48*f,right=ex*(1-f)+48*f,top=ry*(1-f)-30*f+sin(f*PI)*5,edge=-53*(1-f)+(-31+fall)*f+sin(f*PI)*7;
 let x0=rx*(1-f)-24*f,y0=-56*(1-f)-22*f+sin(f*PI)*4;
 let band=[1,4,5,12,13,16,24,25,32,35,36].includes(i),k=band?i%2?4:3:i%5===0?1:2;
 seg(left,top,x0,y0,roof[Math.max(0,k-1)],2);seg(x0,y0,right,edge,roof[k],2)
 }
 for(let a=0;a<10;a++){let f=a/9;seg(rx+27*f,-54,-23+f*70,-21+f*(-8+fall),a%2?'#43182e55':'#f8c37225')}
 seg(-48,-29,-23,-21,roof[0],3);seg(-23,-21,48,-30+fall,roof[0],4);seg(-23,-21,48,-30+fall,roof[3]);
 for(let i=0;i<24;i++){let yy=-19+i*(-9+fall)/24;rect(-22+i*3,yy,2,3+round(sin(t*4+i)),roof[i%2?3:1])}
 for(let j=0;j<6;j++){let px=-16+j*10,py=-22-j+fall*j/8;rect(px,py,4,2,roof[4]);rect(px+1,py-2,2,5,roof[3]);rect(px+2,py,1,1,roof[0])}
 if(bad){poly('#301b34',18,-45,24,-39,20,-38,33,-29+fall,21,-33,17,-40,14,-41);seg(16,-44,23,-39,'#ffb472')}
 if(patch){poly(id==='n0'&&F().blue?'#4186c9':'#efb871',11,-44,23,-46,32,-35,19,-33);for(let j=0;j<6;j++){rect(12+j*2,-43-j*.18,1,1,'#563345');rect(19+j*2,-34-j*.18,1,1,'#563345')}}
 }
 for(let [X,Y,U,V] of [[-47,-29,-65,5],[-23,-20,-35,17],[46,-29+fall,63,9]]){
 if(bad&&X===46){seg(X,Y,59+dx,Y+7,roof[4]);continue}
 seg(X,Y,U,V,'#563344',2);seg(X,Y,U,V,roof[4]);rect(U-1,V-3,2,5,'#713c37')}
 seg(rx,-62,rx+12,-60+dx,'#ebb14f',3);rect(rx+4,-62,2,3,'#ac3a35');
 for(let j=0;j<3;j++){let xx=-44+j*5,yy=-2+j*1.6;el(xx,yy,4,2,'#492535');rect(xx-3,yy-5,6,5,'#a05c39');rect(xx-3,yy-4,6,1,roof[3]);rect(xx-3,yy-2,6,1,roof[3]);el(xx,yy-5,4,1.4,'#fac177');el(xx,yy-5,3,1,'#794137')}
 if(style===1){seg(-45,-26,-55,3,roof[3]);seg(-52,-19,-41,-13,roof[3]);for(let u=0;u<3;u++)rect(-50+u*4,-18+u*2,3,6,u===1?'#e39c49':'#297a87')}
 if(style===2){jar(24,7,.7);jar(17,9,.6)}if(style===3){seg(-33,-17,-37,7,roof[4],2);el(-33,-17,3,2,'#a76141')}
 jar(39,9,.85);jar(32,10,.62);rect(-10,-19,1,6,'#e6a257');rect(-12,-14,5,6,'#bf5c29');rect(-11,-13,3,4,'#ffe694');if(night||light)glow(-10,-11,25,'#ff9b2388');
 c.restore()
}
function packRoll(x,y,col){shadow(x,y,13,3);rect(x-10,y-9,20,9,col);el(x+9,y-5,4,5,'#80533d');el(x+9,y-5,3,3,col);rect(x-7,y-10,2,11,'#edd191');rect(x+4,y-10,2,11,'#edd191')}
function person(x,y,p,walking=false,dir=1,act='',sz=1){
 const pose=walking?round(sin(T*13)*2):0,hand=act?round(sin(T*5)*2):0;
 let key='sprite'+p.color+p.age+p.role+','+pose+','+dir+act+sz+','+hand;
 c.drawImage(makeSprite(poses,key,50,48,()=>paintPerson(24,40,p,walking,dir,act,sz)),round(x)-24,round(y)-40)
}
function paintPerson(x,y,p,walking=false,dir=1,act='',sz=1){
 c.save();c.translate(round(x),round(y));c.scale(dir*sz,sz);let v=p.color||'#c68737',kid=p.age<14,b=p.age>55,step=walking?round(sin(T*13)*2):0,L=walking?Math.abs(step)*.5:0;
 shadow(1,1,7,2);c.translate(0,-round(L));rect(-3-step,-2,3,3,'#321f32');rect(1+step,-2,3,3,'#402538');
 poly('#372332',-4,-15,4,-15,6,-2,-5,-2);poly(v,-3,-14,3,-14,5,-3,-4,-3);rect(-4,-6,9,1,'#e8aa66');rect(-2,-11,2,7,'#fff5b74d');
 rect(-4,-10,8,2,'#6c3a37');rect(1,-10,2,2,'#e7a54a');
 let up=act?round(3+sin(T*5)*2):0;
 seg(-3,-13,-5-step,-9-up,v,3);rect(-5-step,-8-up,2,3,'#cd7747');seg(3,-13,4+step,-10-up,v,3);rect(5+step,-9-up,2,3,'#f5a461');
 rect(-4,-21,9,7,'#522937');rect(-2,-20,7,6,'#c47651');rect(1,-20,4,5,'#efac70');rect(3,-18,1,2,'#341d30');
 if(!kid&&p.role!=='Мать'&&p.role!=='Дочь'){rect(-1,-15,6,3,b?'#ddccb5':'#4a2630');rect(2,-13,2,2,b?'#fff5d5':'#4a2630')}
 let k=kid?'#4b2937':p.role==='Мать'?'#f8c968':b?'#efe3c9':'#f7d8a2';rect(-4,-22,9,3,k);rect(-3,-23,6,1,k);rect(-5,-20,3,8,k);rect(-5,-20,10,2,v);rect(-6,-15,3,4,k);
 if(kid)rect(-6,-14,2,5,'#ec784b');
 if(act==='water')jar(6,-7,.71);else if(act==='manna'||act==='wool'){rect(2,-12,8,6,'#c18444');rect(1,-13,10,2,'#ffdf9a')}else if(act==='cloth'){rect(1,-13,11,8,'#4187d2');rect(1,-11,11,1,'#ffd680')}else if(act){seg(7,-7-up,9,-15-up,'#c48f4a',2);rect(6,-16-up,6,3,'#674049')}
 c.restore()
}
function goat(x,y,i){
 let d=sin(T*.64+i)>0?1:-1;c.save();c.translate(round(x),round(y));c.scale(d,1);
 shadow(0,0,9,2);let k=i%2?'#b16b43':'#f7dbc0';
 for(let j of [-5,-3,3,5])rect(j,-6,1,6,'#503238');el(0,-7,7,4,k);rect(-6,-9,8,2,i%2?'#e4955f':'#fff4cd');rect(4,-11,4,6,k);let yy=sin(T*1.9+i)<-.6?-8:-14;rect(5,yy,6,5,k);rect(9,yy+1,1,1,'#362335');seg(7,yy,5,yy-3,'#503039');rect(-8,-11,2,3,k);seg(-6,-8,3,-6,'#74423655');rect(6,yy+4,1,3,k);rect(5,yy+1,2,2,'#945332');rect(8,yy+4,3,1,'#69393a');seg(9,yy,7,yy-3,'#664235');rect(5,yy+5,4,1,'#aa4126');rect(8,yy+6,1,2,'#ffd264');c.restore()
}
function fire(x,y){
 let r=rng(783);
 c.drawImage(makeSprite(poses,'ring',48,28,()=>{let r=rng(600);shadow(24,14,18,5);for(let j=0;j<13;j++){let a=j*.49;rock(24+cos(a)*13,14+sin(a)*4,2+r()*2,r)}}),x-24,y-14)
 for(let i=0;i<4;i++)seg(x-9,y-3+i,x+7,y+1-i,'#653136',2);
 for(let i=0;i<17;i++){let t=(T*1.42+r())%1;let u=x+(r()-.5)*12*(1-t)+sin(4*t+T*4)*2;
 rect(u,y-1-t*17,2+round(3*(1-t)),2+round(5*(1-t)),t<.35?'#fff495':t<.72?'#ff9c20':'#ed4e26');if(i%2)rect(x+sin(i+T)*7,y-14-t*18,1,1,'#ffdc7f')}
 glow(x,y-6,29,'#ff951164');
 seg(x-14,y-2,x-4,y-22,'#4d2930',2);seg(x+13,y,x+7,y-22,'#533033',2);seg(x-7,y-21,x+9,y-21,'#8a4833',2);
 rect(x,y-20,1,5,'#38243a');el(x,y-12,5,4,'#552936');rect(x-5,y-15,11,2,'#b36230');rect(x-4,y-12,2,2,'#dc8148')
}
function woodshop(x,y){
 c.drawImage(makeSprite(poses,'bench'+Math.min(7,R().wood),80,55,()=>paintBench(35,36)),x-35,y-36)
}
function paintBench(x,y){
 rug(x,y-1,41,12,'#8a3941');
 for(let h of [-14,13])rect(x+h,y-23,3,26,'#784337');rect(x-15,y-23,32,3,'#c88748');
 for(let h=-10;h<12;h+=2)rect(x+h,y-22,1,18,'#ffcc7e');for(let h=0;h<9;h++)rect(x-11,y-14+h,22,1,['#ae3f32','#f3ab43','#465979'][h%3]);
 for(let j=0;j<Math.min(7,R().wood);j++)seg(x+17+j%2*4,y+1-j,x+29+j%2*3,y-3-j,'#7d4632',2);
 jar(x-19,y+3,.7)
}

function motion(p,a,b,u){return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
function draw(){
 if(onRoad())return drawRider();
 if(!W)return;
 if(playing&&lightPhase!==-1&&lightPhase!==G.phase&&!prefs.reduce&&day()&&G.stage!=='pack'){
 dissolve={tint:['#ffc28b','#fff5d8','#df7242','#39376b'][lightPhase],time:G.time}
 }
 lightPhase=G.phase;
 night=G.phase===3;light=G.phase===2;T=prefs.reduce?1:G.time;
 let key=[G.seed,G.site,G.phase,G.layout,['walk','route','site'].includes(G.stage)].join('/');if(key!==sceneKey){sceneKey=key;tentFrames.clear();poses.clear();worldMap();groundArt()}
 zoom=G.cam.z;
 const cam=G.cam;c=ctx;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
 c.save();c.translate(round(W/2),round(H/2));c.scale(zoom,zoom);c.translate(-round(cam.x),-round(cam.y));c.drawImage(ground,-550,-360);
 let storm=G.stage==='storm',rescue=G.stage==='rescue',walking=G.stage==='work',road=G.stage==='walk',moving=G.stage==='pack',end=G.stage==='end';
 let r=rng(G.seed),items=[],put=(y,f)=>items.push([y,f]);active=[];drawn={};
 let u=clamp(G.animation,0,1);
 let stormy=storm||rescue||(weather()==='Ветер'||day()===10);
 
 if(road||G.stage==='route'||G.stage==='site'){
 for(let i=-6;i<7;i++){let x=i*59+u*40;let y=110+sin(i)*8;rock(x,y,6+i%3,r);bush(x-16,y+1,6,r)}
 for(let j=0;j<20;j++){let x=-350+j*32+u*53,y=-18+sin(j)*8;person(x,y,{color:['#6d4471','#9e5e41','#475a78'][j%3]},true,1,'manna',.76)}
 G.people.forEach((p,i)=>{let x=-175+i*47+u*127;person(x,40+sin(i)*10,p,true,1,i%2?'water':'manna',p.age<14?1:1.35);if(i<3)goat(x-10,63+i*2,i)});
 }else{
 for(let [id,[x,y]] of Object.entries(map)){
 let home=id==='home';if(home||id[0]==='n'){
 if(moving&&G.pack.step>=1&&home){rug(x,y,52,10,'#823439');for(let i=0;i<5;i++)rect(x-34+i*12,y-8,11,8,i%2?'#8a483b':'#f1bc76');continue}
 let scale=home?1.27:id==='n0'?.94:.8;put(y-2,()=>tent(id,x,y,scale,home?0:Number(id[1])+1,zoom>=1.49&&(home||Math.abs(x-G.cam.x)<80)));active.push([id,x,y-24,53*scale,35*scale]);
 }}
 let [x,y]=map.goat;
 for(let j=0;j<2;j++){let yy=y-20+j*29;put(yy,()=>{for(let k=0;k<8;k++){if(k===4&&j)continue;let X=x-46+k*12;rect(X,yy-14,3,16,'#75412f');rect(X,yy-14,2,2,'#eeae6e');if(k<7){rect(X,yy-11,13,2,'#a96437');rect(X,yy-6,13,2,'#bd793b')}}})}
 if(F().shade)put(y-12,()=>{poly('#c06b44',x-51,y-29,x-17,y-30,x-8,y-18,x-45,y-15);rect(x-45,y-16,2,13,'#6d392a')});
 for(let i=0;i<Math.max(1,R().goats-(F().lost?1:0));i++){let xx=x-30+i*23+sin(T*.48+i)*5,yy=y-6+sin(T*.67+i)*4;put(yy,()=>goat(xx,yy,i))}
 if(F().lost)for(let j=0;j<20;j++){rect(x-50-j*4,y+sin(j)*3+j*2,2,1,'#6b4744');rect(x-50-j*4,y+sin(j)*3+j*2+2,2,1,'#6b4744')}
 for(let a of ['water','work','fire','chest','manna','goat']){
 let [X,Y]=map[a];active.push([a,X,Y-5,a==='goat'?45:24,18]);
 if(moving&&G.pack.step>=1&&['work','water','chest'].includes(a)){put(Y,()=>packRoll(X,Y,a==='water'?'#417494':'#bd7744'));continue}
 if(a==='chest')put(Y,()=>chest(X,Y,storm||rescue||zoom>1.3));
 if(a==='water')put(Y,()=>{c.drawImage(makeSprite(poses,'wat'+Math.min(5,R().pots)+','+Math.ceil(R().water/5)+','+F().leak,90,41,()=>{let X=34,Y=24;rug(X,Y-1,31,9,'#285873');for(let i=0;i<Math.min(R().pots,5);i++){let xx=X-13+i*11;jar(xx,Y+1+(i%2)*4,1.3-i*.07,R().water>i*5);if(R().water<=i*5){rect(xx-4,Y-6,8,2,'#713c37')}}if(F().leak)el(X+1,Y+6,5,2,'#55b6da')}),X-34,Y-24)});
 if(a==='work')put(Y,()=>woodshop(X,Y));
 if(a==='fire')put(Y,()=>fire(X,Y));
 if(a==='manna'&&!G.phase&&!isRest()&&!F().collected)for(let j=0;j<105;j++){let A=X+r()*68-28,B=Y+r()*20-9;rect(A,B,2,1,'#fffae5');if(j%25===0)glow(A,B,4,'#ffef908e')}
 }
 if(day()&&!end&&!moving&&G.stage!=='failed'){village(put)}else{
 let spots=[[-32,30],[-102,37],[51,77],[-4,94],[103,91]],around=[[-10,64],[32,61],[26,86],[-8,87],[6,95]];
 let positions=[];
 function actor(id,pt,p,move,dir,job,scale){
 let [X,Y]=pt;for(let i=0;i<10&&positions.some(a=>Math.abs(X-a[0])<13&&Math.abs(Y-a[1])<10);i++)X+=13;positions.push([X,Y]);drawn[id]=[X,Y];
 put(Y,()=>person(X,Y,p,move,dir,job,scale));if(id[0]==='p')active.push([id,X,Y-11,9,13]);
 }
 let progress=Math.min(1,u*1.25);
 G.people.forEach((p,i)=>{
 let job=G.queue.find(j=>j.i===i),start=spots[i],pt=[...start],doing='',mv=false,dir=i%2?1:-1;
 if(end&&i!==2)return;
 if(end){pt=F().taught?[-46,88]:ending()==='Знакомый след'?[-134,89]:[-69,44];p={...p,age:p.age+24};doing=F().taught?'rope':'water';actor('next',[pt[0]+16,pt[1]+4],{age:7,color:'#478c9c'},false,-1,F().taught?'wool':'',.88);dir=1}
 else if(storm||rescue||G.stage==='after'){
 let a=[[-25,27],[-86,34],[-53,38],[-109,29],[-18,9]][i],b=[...a];
 if(i<2&&(rescue||G.stage==='after')){b=[[[88,9],[-52,44]],[[38,23],[-22,20]],[[78,2],[145,3]],[[map['n'+F().helper]?.[0]||0,15],[61,12]],[[-102,18],[-38,15]]][G.choice][i];doing=G.choice===0||G.choice===4?'cloth':G.choice===2?'tools':''}
 pt=motion(null,a,b,progress);mv=rescue&&progress<1;dir=b[0]>a[0]?1:-1;
 }else if(G.phase>1||isRest()){pt=around[i];dir=pt[0]<10?1:-1}
 else if(walking&&job){let target=map[job.job==='visit'?'n'+job.data.n:jobs[job.job][1]];let b=[target[0]+(i%2?-13:13),target[1]+10],v=Math.min(1,u*2.7);let d=Math.min(u*3.1,1,(1-u)*3.1);pt=motion(null,start,b,d);if(d>0&&d<1){pt[1]+=sin(d*PI)*(b[1]<-15?10:4);if(job.job==='manna')pt[0]+=sin(d*PI)*60}mv=d<1;dir=(b[0]>start[0]?1:-1)*(u>.66?-1:1);doing=job.job==='rest'?'':job.job}
 else {let a=sin(T*.49+i*1.7),d=cos(T*.49+i*1.7);pt[0]+=a*11;pt[1]+=sin(T*.49+i)*3;mv=Math.abs(d)>.5;dir=d<0?-1:1;doing=i===1?'wool':i===4?'water':''}
 actor('p'+i,pt,p,mv,dir,doing,p.age<14?.85:1.11)
 });
 for(let i=0;i<3;i++){let [xx,yy]=map['n'+i];for(let j=0;j<(i===0?3:2);j++){
 let a=[xx-30+j*31,yy+16+j%2*4],b=[...a],p={age:j===2?8:33,role:j===1?'Мать':'Отец',color:['#ad5d35','#30668a','#9d3e43','#567844','#714175'][i+j]};
 if(i===0&&(F().guests||rescue&&G.choice===1))b=[-100+j*17,47];
 if(i===0&&(storm||rescue)&&j===0)b=[xx+40,yy+1];
 let pt=motion(null,a,b,rescue?progress:1);pt[0]+=sin(T*.7+i+j)*4;
 actor('v'+i+j,pt,p,rescue&&progress<1||Math.abs(cos(T*.7+i+j))>.76,j===0?1:-1,j===1?'manna':i===0&&j===0&&storm?'fix':'',j===2?.71:.95)
 }}
 }
 items.sort((a,b)=>a[0]-b[0]);items.forEach(a=>a[1]());
 if(!G.phase&&F().lost){let x=map.goat[0]-63,y=map.goat[1]+6;glow(x,y,18,'#ffb84e90')}
 if(moving&&G.pack.step){Object.keys(G.pack.bags).forEach((k,i)=>packRoll(-119+i*25,53,G.pack.bags[k]===3?'#594348':'#c98149'))}
 if(night||light){let x=map.fire[0],y=map.fire[1];glow(x,y-5,56+sin(T*8)*3,'#ff8b1745')}
 }
 if(day()&&!road)air();if(stormy&&!prefs.reduce)for(let i=0;i<(storm||G.stage==='gale'?200:60);i++){let x=(r()*1040+T*(82+r()*80))%1040-520,y=r()*350-157+sin(T*3+i)*3;rect(x,y,r()>.85?10+r()*13:1+r()*4,1,night?'#fce5ff6b':'#fff3c788')}
 c.restore();
 if(dissolve){let opacity=1-(G.time-dissolve.time)/.75;if(opacity<=0||opacity>1||page&&!['evening','night'].includes(page)||prefs.reduce)dissolve=null;else{c.globalAlpha=opacity*.34;rect(0,0,W,H,dissolve.tint);c.globalAlpha=1}}
 if(G.stage==='end')glow(W*.5,H*.59,84,'#ffb03d20');
 if(G.stage==='storm'&&!prefs.reduce){
 for(let i=0;i<9;i++){let a=(T*.23+i*.147)%1;let x=a*(W+90)-45,y=H*(.4+i*.06)+sin(T*1.7+i)*5;
 seg(x,y,x+12,y-2,'#f3d9b540');seg(x+13,y-2,x+34,y-2,'#eae2bf40');seg(x+34,y-2,x+39,y-4,'#f3d9b545');seg(x+39,y-4,x+37,y-6,'#f3d9b545')}
 }
}
function resize(){
 if(onRoad()){
  let scale=Math.min(innerWidth/298,innerHeight/232);
  W=canvas.width=round(innerWidth/scale);H=canvas.height=round(innerHeight/scale);
  if(W>910){W=canvas.width=910;H=canvas.height=round(910*innerHeight/innerWidth)}
  sceneKey='';drawRider();if(!page)roadBar();return
 }
 let ratio=innerWidth/innerHeight;let k=ratio<1?Math.max(innerWidth/354,innerHeight/560):Math.max(innerWidth/720,Math.min(innerWidth/565,innerHeight/300));
 W=canvas.width=round(innerWidth/k);H=canvas.height=round(innerHeight/k);sceneKey='';if(Math.abs(G.cam.x)>140||Math.abs(G.cam.y)>30)adjust(G.cam.z);else draw();if(playing&&!page){bindings();drawHUD()}
}
function adjust(z,x=G.cam.x,y=G.cam.y){G.cam.z=clamp(z,.8,3.8);G.cam.x=clamp(x,-Math.max(0,535-W/G.cam.z/2),Math.max(0,535-W/G.cam.z/2));G.cam.x=clamp(G.cam.x,-225,225);G.cam.y=clamp(y,-Math.max(0,Math.min(90,350-H/G.cam.z/2)),Math.max(0,Math.min(120,400-H/G.cam.z/2)));draw();if(playing&&!page){bindings();drawHUD()}}
let touches=new Map(),gesture=null;
canvas.addEventListener('pointerdown',e=>{if(onRoad()||inTale()&&$('.arena'))return;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);gesture={x:e.clientX,y:e.clientY,moved:false};if(touches.size===2)gesture.span=span()});
function span(){let [a,b]=[...touches.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId)||!gesture)return;touches.set(e.pointerId,e);if(touches.size===2){let z=span();adjust(G.cam.z*z/(gesture.span||z));gesture.span=z;gesture.moved=true;return}
 let x=e.clientX,y=e.clientY,a=gesture.x-x,b=gesture.y-y;
 if(gesture.moved||Math.hypot(a,b)>5){adjust(G.cam.z,G.cam.x+a*W/innerWidth/zoom,G.cam.y+b*H/innerHeight/zoom);gesture={x,y,moved:true}}
});
canvas.addEventListener('pointercancel',e=>{touches.clear();gesture=null});
canvas.addEventListener('pointerup',e=>{if(onRoad())return;touches.delete(e.pointerId);if(!gesture||gesture.moved||touches.size)return;gesture=null;
 let x=(e.clientX/innerWidth-.5)*W/zoom+G.cam.x,y=(e.clientY/innerHeight-.5)*H/zoom+G.cam.y;
 for(let [id,X,Y,w,h] of [...active].reverse())if(Math.abs(x-X)<w&&Math.abs(y-Y)<h){inspect(id);return}});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(onRoad()||inTale()&&$('.arena'))return;adjust(G.cam.z-e.deltaY*.0015)},{passive:false});
window.addEventListener('resize',resize);

