// Each actor uses the same coordinate system as the donkey. Pose is tied to distance walked.
const actorCache=new Map();
function roadPerson(a,p,y,portrait=false){
 let i=a.i,x=round(a.x),child=p.age<14,old=p.age>55,male=['Отец','Сын','Дед'].includes(p.role),act=a.moving?'walk':a.act;
 let angle=T*(old?3.5:5.7)+i*2.7;
 let step=a.moving?round(sin(a.stride*(child?.34:.24))*4):0;
 let swing=a.moving?0:round(sin(angle)*3),flip=a.dir||1;
 let ink='#241932',hair=old?'#e7d6b7':i%3?'#3b2536':'#241b32',skin=['#cc7946','#dd9154','#a95738','#b76642'][i%4];
 let lightSkin=['#f5b571','#ffca82','#e69462','#dfa46b'][i%4],cloth=p.color,trim=['#ffc764','#ffecb5','#ffe095','#95d4cb','#f9b672','#87c9e6'][i%6];
 let veil=['#b44329','#227c8d','#bb4854','#443b73','#48724e','#da7842','#334d84'][i%7];
 let blink=sin(T*2.34+i*27)>.993,load=act==='hammer'?'':a.pack||'',depth=act==='sit'?8:act==='bend'?6:0;
 const key=[p.color,p.age,i,act,step,swing,load,blink].join(':');
 if(actorCache.size>980)actorCache.clear();
 let frame=makeSprite(actorCache,key,60,54,()=>{
 c.save();c.translate(30,48);
 let lift=step?round(Math.abs(step)*.42):0;
 for(let side of [-1,1]){
 let foot=side*(3+step),up=Number(step*side>1)*2;
 if(act==='sit'){foot+=4;up=0}
 seg(side*2,-11+depth,foot,-3-up,side===1?skin:hair,3);rect(foot-1,-3-up,6,3,ink);rect(foot,-3-up,3,1,'#be8148')
 }
 c.translate(load&&a.moving?2:0,depth-lift);
 let lean=act==='bend'?4:act==='brace'?3:load&&a.moving?1:0;
 seg(-5,-21,-9,-14,ink,4);seg(-4,-21,-9,-14,cloth,3);
 seg(-9,-14,load?1:-8+step,-10,skin,3);
 poly(ink,-6,-23,5,-23,7,-14,9,-6-depth,-8,-6-depth,-6,-17);
 poly(cloth,-5,-22,4,-22,6,-13,7,-7-depth,-7,-7-depth,-5,-18);
 poly('#25193266',-5,-21,-2,-18,-3,-9-depth,-7,-7-depth);
 seg(-1,-18,0,-9-depth,'#fff4c634',2);seg(3,-16,5,-10-depth,'#2d173966',2);
 rect(-6,-10-depth,13,1,trim);for(let z=-5;z<7;z+=3)rect(z,-8-depth,1,1,trim);
 rect(-6,-16,12,3,'#562637');rect(-6,-16,12,1,'#c6753f');rect(3,-16,2,2,trim);
 seg(-5,-22,3,-16,trim);rect(-5,-15,4,5,'#69312e');rect(-5,-15,4,1,'#ca703b');
 let xs=act==='weave'?10+swing:act==='pass'?13:act==='bend'?10:act==='brace'?14:act==='sit'?9:act==='listen'?8:7-step;
 let ys=act==='hammer'?-19+swing*3:act==='play'?-19+swing*2:act==='pour'?-17+swing:act==='listen'?-18+swing:act==='pass'?-15:act==='weave'?-15+swing:act==='brace'?-21:act==='bend'?-6:act==='sit'?-11:-10;
 if(load){xs=act==='pass'?11+swing:8;ys=act==='pass'?-15:act==='brace'?-17:-14}
 seg(3,-21,6,-17,ink,5);seg(3,-22,6,-17,cloth,4);rect(4,-17,5,2,trim);
 seg(6,-15,xs,ys,skin,3);rect(xs,ys,3,3,lightSkin);
 if(act==='brace'&&!load){seg(-4,-21,5,-25,cloth,4);seg(5,-25,13,-24,skin,3)}
 if(act==='hammer'){
 seg(xs-1,ys+4,xs+4,ys-8,'#542c25',2);rect(xs,ys-10,10,5,ink);rect(xs,ys-10,9,3,'#bc8163');rect(xs+1,ys-10,7,1,'#fedb90')
 }
 if(act==='weave'){seg(0,-14,xs+6,ys,trim);seg(xs+6,ys,8,-8,trim);rect(xs+1,ys,5,2,'#b87842')}
 if(act==='play'){rect(xs+3,ys-5-Math.abs(swing),3,3,'#edc586')}
 if(load==='water'||act==='pour'){
 rect(xs-1,ys-4,9,10,'#4b2734');rect(xs,ys-4,7,9,'#b76135');rect(xs+1,ys-7,5,4,'#e28d4a');rect(xs+1,ys-3,2,6,'#f8ab65');rect(xs,ys+2,7,1,trim);
 if(act==='pour'&&swing<0)seg(xs+4,ys-7,xs+11,-7,'#b0effb',2)
 }else if(load==='wood'){for(let k=0;k<3;k++){rect(-2,ys-6+k*3,20,3,'#6d352b');rect(-2,ys-6+k*3,19,1,'#e19855')}rect(6,ys-6,2,10,trim)}
 else if(load==='food'){rect(xs-5,ys-3,14,9,'#82432a');for(let k=0;k<4;k++)rect(xs-5,ys-3+k*2,14,1,'#f3bf73');el(xs+1,ys-5,5,3,'#f4cb83')}
 else if(load==='rope'){el(xs+2,ys,6,6,'#eeb160');el(xs+2,ys,3,3,'#914332');rect(xs+5,ys,1,7,trim)}
 c.translate(lean,act==='bend'?4:act==='listen'&&swing===3?1:0);
 rect(-6,-34,13,12,hair);rect(-3,-33,10,10,skin);rect(2,-32,5,7,lightSkin);
 rect(5,-30,2,4,skin);rect(6,-28,3,2,lightSkin);rect(3,-31,4,1,hair);rect(4,-29,2,blink?1:2,ink);
 rect(0,-28,2,3,skin);rect(6,-25,2,(act==='pass'||act==='listen')&&swing>1?2:1,'#7a3a37');rect(6,-24,1,1,lightSkin);
 if(male&&!child&&p.age>22){poly(hair,-2,-27,1,-27,3,-25,8,-25,7,-21,3,-18,-2,-22);rect(4,-23,3,1,skin);rect(2,-22,1,2,'#fff1c344')}
 if(!male){rect(-6,-33,7,15,hair);rect(-5,-23,3,7,veil);rect(-1,-25,2,3,'#fed26a')}
 if(!child){
 let head=old?'#dbceb6':male?'#f8d48a':veil;
 poly(ink,-7,-33,-4,-38,3,-39,8,-36,8,-31,-2,-31,-4,-25,-7,-24);
 poly(head,-6,-33,-3,-37,3,-38,7,-35,7,-32,-3,-32,-4,-26,-6,-26);
 rect(-5,-34,12,2,trim);rect(-6,-32,14,1,male?veil:trim);
 rect(-7,-31,4,11,head);rect(-7,-30,1,10,'#fff1c66c');
 seg(-5,-28,-10+round(step*.5),-19,head,3);rect(-7,-20,3,1,trim)
 }else{rect(-5,-36,8,3,hair);rect(-6,-33,12,2,trim);rect(-7,-32,3,6,veil)}
 c.restore()
 });
 let sc=portrait?1:child?.72:old?.96:1;
 if(!portrait){shadow(x,y,11,2);poly(night?'#0c0f3355':'#692d3b38',x-4,y,x+5,y,x+(G.phase?9:18),y+5,x+(G.phase?3:12),y+7)}
 c.save();c.translate(x,round(y));c.scale(sc*flip,sc);c.drawImage(frame,-30,-48);c.restore();
 if(!portrait&&a.act==='hammer'&&!a.moving&&swing===3&&!prefs.reduce)for(let k=0;k<4;k++)rect(x+flip*(12+k*2),y-13-(T*12+k)%8,1,2,'#ffe19b')
}
function drawPeople(r,y,left,right){
 let people=peopleOfRoad();
 if(r.mode==='final'){
 let tale=inheritedStory(),[,,prop,act,pack]=familyLegacy[tale],x=-Math.min(89,round(W*.235));
 if(prop)drawWork(prop,x-39,y-4);
 let woman={...people[2],x,act,pack,moving:false,dir:1};
 roadPerson(woman,{...G.people[2],age:G.people[2].age+24,role:'Мать'},y+2);
 roadPerson({...woman,i:29,x:x+28,act:tale==='craft'?'weave':'listen',pack:'',dir:-1},{age:7,role:'Сын',color:'#528596'},y+4);
 if(tale==='guest')roadPerson({...woman,i:26,x:x-78,act:'sit',pack:''},{age:60,role:'Отец',color:'#725384'},y+3);
 if(tale==='trace')goat(x-30,y+1,7);
 return
 }
 let group=people.slice(1).filter(a=>a.x>left-30&&a.x<right+30);
 group.sort((a,b)=>a.x-b.x);
 let lanes=[-9999,-9999,-9999],texts=[];
 for(let a of group){
 let row=lanes.findIndex(k=>a.x-k>18);if(row<0)row=2;
 lanes[row]=a.x;let Y=y+2-row*6;
 roadPerson(a,residentInfo(a.i),Y);
 if(!page&&a.chat&&a.until>G.time&&!(a.after>G.time)&&texts.every(x=>Math.abs(x-a.x)>90)){
 texts.push(a.x);let top=Y-53;
 c.save();c.font='bold 9px sans-serif';c.textAlign='center';let width=round(c.measureText(a.chat).width)+12;
 let x=clamp(a.x,left+width/2+3,right-width/2-3);
 rect(x-width/2,top-12,width,16,'#161329eb');rect(x-width/2,top-12,width,1,'#ffde88');
 poly('#161329',x-3,top+3,x+3,top+3,x,top+7);c.fillStyle='#ffefa5';c.fillText(a.chat,round(x),top-1);c.restore()
 }
 }
 let a=hearth().traveller;if(a)roadPerson({...a,i:26,act:'listen',pack:''},{role:'Отец',age:60,color:'#735e9a'},y+2);
 if(hearth().stray)goat(hearth().stray.x,y+6,7)
}
function drawWork(k,x,y,progress=1,mini=false){
 c.save();c.translate(round(x),round(y));let oak='#8e4a31',sun='#efb967',ink='#41243a',sea='#246473';
 let pole=(x,y,w,h)=>{rect(x,y,w,h,ink);rect(x+1,y,w-2,h,oak);rect(x+1,y,1,h,sun)};
 shadow(0,0,45,5);
 if(progress<1){c.beginPath();c.rect(-60,-62*progress,120,62*progress+6);c.clip()}
 if(k==='cistern'||k==='pens'||k==='shelter'){
 let cloth=k==='pens'?'#ad4129':k==='cistern'?sea:'#803853';
 for(let i of [-38,35])pole(i,-42,5,42);
 poly(ink,-48,-36,2,-51,47,-39,45,-28,-47,-26);
 for(let i=0;i<11;i++){let x=i*8-44;rect(x,-39+Math.abs(i-5),8,12,i%2?cloth:'#eeba6b');rect(x,-27+Math.abs(i-5),8,2,ink);rect(x+2,-25+Math.abs(i-5),4,2,sun)}
 for(let j=0;j<3;j++)seg(-41,-33+j*2,42,-36+j*2,'#613030');
 if(k==='cistern')for(let j=-2;j<=2;j++)jar(j*14,-2,1.43,true);
 if(k==='pens'){goat(-9,0,0);goat(13,0,1);for(let i=-32;i<33;i+=10)pole(i,-11,4,10);rect(-36,-9,74,2,sun)}
 if(k==='shelter'){rug(1,-2,64,9,'#a13d39');packRoll(-15,-4,sea);packRoll(10,-5,sun);flame(28,-18)}
 }else if(k==='kiln'){
 el(-6,-14,26,22,'#662d2d');el(-7,-14,24,20,'#ae5334');rect(-15,-42,18,11,oak);rect(-17,-44,22,4,sun);
 for(let u=0;u<5;u++)rect(-19,-29+u*5,26,1,'#dd8047');
 el(-5,-6,11,13,ink);flame(-6,-4);jar(26,0,1.74,true);jar(-36,1,1.43,false);
 for(let u=0;u<7;u++){let t=(u/7+T*.28)%1;el(-7+sin(t*8)*3,-44-t*18,t*6+1,t*3+1,'#f4d0aa55')}
 }else if(k==='spindle'){
 for(let j of [-35,31])pole(j,-48,5,48);pole(-40,-43,81,5);
 for(let i=0;i<21;i++){let X=-30+i*3;rect(X,-37,2,32,((i%5)===0?'#ab422b':'#f6ba62'));rect(X,-26,2,15,i%3?sea:'#ffdf9b')}
 rect(-34,-20+sin(T*2)*4,65,3,oak);packRoll(35,-2,sea)
 }else if(k==='wagons'){
 for(let i of [-32,30]){pole(i,-28,5,28);rect(i-1,-30,9,4,sun)}
 for(let j of [-35,-12,11,34]){packRoll(j,-3,j>0?sea:'#a4452c');packRoll(j,-15,sun)}
 pole(-44,-27,88,5);packRoll(1,-31,sea);seg(-17,-44,14,-37,sun,2)
 }else{
 for(let i of [-21,18]){pole(i,-44,5,44);seg(i,-35,-i,0,ink,4);seg(i,-34,-i,-1,sun)}
 pole(-29,-42,58,6);pole(-3,-55,4,18);
 if(k==='beacons'){flame(1,-48);flame(-20,-42);flame(20,-42)}
 else{poly('#ae432e',-1,-55,27,-55+sin(T*4)*2,23,-49,28,-43,-1,-43);rect(5,-51,11,2,sun);rect(9,-54,2,8,sun)}
 }
 c.restore()
}

function beyondCamp(r,y,left,right){
 let h=hearth();
 for(let [key,x] of wildStops){
 if(x<left-144||x>right+144)continue;
 c.save();c.translate(x,y);
 if(key==='gate'){
 let frame=makeSprite(landArt,'pass'+night,300,174,()=>{
 const colors=night?['#1b1732','#4e3961','#79648b','#d4a47f']:['#662f36','#aa513c','#e07e49','#ffd28b'];
 let g=rng(2697);
 for(let i=0;i<24;i++){
 let X=i*12+4,dist=Math.abs(i-11.5)/12,ht=146-Math.round(Math.pow(dist,1.3)*44+g()*8);
 let y0=158-ht,base=dist>.54?163:69+dist*68+g()*11;
 rect(X,y0,14,base-y0,colors[0]);rect(X,y0,12,base-y0-7,colors[1]);rect(X,y0,12,ht*.27,colors[2]);rect(X,y0,12,2,colors[3]);
 for(let j=0;j<7;j++){let v=g()*(base-y0-8);rect(X+g()*4,y0+v,6+g()*5,g()*3,j%3?'#3e173841':'#ffd48971')}
 }
 for(let n=0;n<28;n++){let a=9+g()*71;rock(n%2?a:291-a,156+g()*6,4+g()*13,g)}
 });
 c.drawImage(frame,-150,-160);if(!h.visits.gate&&!h.traveller)roadPerson({x:48,i:26,act:'listen',pack:'',dir:-1},{role:'Отец',age:60,color:'#735e9a'},1)
 }else if(key==='ford'){
 if(h.stake){rect(62,-49,3,50,'#683632');for(let s of [0,5,10])rect(60,-43+s,7,3,'#faca77');poly('#25b8bc',64,-47,83,-43+sin(T*5)*3,64,-37)}
 for(let j=0;j<6;j++){let x=-80+j*26;el(x,5+sin(j)*2,37,5,night?'#306381':'#40878b');rect(x+sin(T+j)*6,6+sin(j)*2,21,1,'#ffeeaccd')}
 for(let j=0;j<16;j++)rock(-94+j*13,sin(j)*3-4,j%3*3+2,rng(781+j));
 for(let j=0;j<20;j++){let x=-76+j*2;seg(x,1,x+sin(T+j)*4,-7-j%6*3,j%2?'#627948':'#90913c')}
 }else if(key==='palm'){
 let f=makeSprite(landArt,'orchard',260,173,()=>{
 let g=rng(57845);for(let n=0;n<6;n++){let x=40+n*34;palm(x,156,58+g()*54,g);
 for(let i=0;i<6;i++)bush(x-17+i*7,154+g()*7,4+g()*10,g)}
 });
 c.drawImage(f,-130,-160);
 if(!r.used.palm)for(let i=0;i<23;i++){let x=-62+i*6,Y=-32-Math.abs(sin(x))*22;rect(x,Y,3,5,'#893029');rect(x,Y,2,2,'#ffb239')}
 for(let j=0;j<9;j++)rect(-96+j*24,5+sin(j+T)*2,10,1,'#e1ba54')
 }else{
 let g=rng(841);for(let j=0;j<16;j++)rock(-101+j*13,-3,g()*23+5,g);
 for(let i of [-58,47]){seg(i,0,i+3,-68,'#542c3b',4);seg(i,0,i+3,-68,'#d58a45');poly('#ab4e30',i,-66,i+27,-66+sin(T*3)*4,i+21,-52,i,-53)}
 if(h.visits.ridge){flame(50,-72);glow(50,-72,44,'#ffae3382')}
 }
 c.restore()
 }
}
function campImprovements(r,y,left,right){
 let sites={cistern:-366,spindle:334,pens:638,kiln:-612,beacons:-592,shelter:-100,wagons:208,brigade:555};
 for(let k of hearth().done){
 let x=sites[k];if(x>left-65&&x<right+65)drawWork(k,x,y-5);
 if(k==='beacons'&&right>467)drawWork(k,550,y-5)
 }
 for(let j of r.jobs)if(j.plan)drawWork(j.plan,sites[j.plan],y-5,.15+.85*j.progress);
 if(hearth().done.length){
 let count=hearth().done.length;for(let i=0;i<count;i++){
 let x=52+(i-1)*11;
 seg(x,y-3,x,y-57,'#62282a',2);
 poly(i%2?'#26777c':'#d65735',x,y-56,x+12,y-56+sin(T*4+i),x+12,y-37,x+6,y-42,x,y-37);
 rect(x+4,y-52,4,6,'#ffe196')
 }
 }
}
function windLayer(r,y){
 let h=hearth(),dust=h.weather==='dust',gust=h.weather==='gust';
 if(dust||gust){
 if(dust)rect(0,0,W,H,'#fabc6c40');
 for(let i=0;i<(dust?108:37);i++){
 let X=(T*139+i*537)%(W+120)-60,yy=y-(i*47)%120+sin(i+T*2)*4;
 rect(X,yy,i%3?2:24,1,'#ffe7ac99')
 }
 }
 if(!night&&r.mode!=='storm'){
 let x=W-((T*13+62)% (W+160));
 for(let j=0;j<4;j++){let xx=x+j*13,Y=y*.45-7*sin(T*.9+j*.4)+j*2,dy=2*sin(T*6+j);seg(xx-4,Y-dy,xx,Y,'#522e48');seg(xx,Y,xx+4,Y-dy,'#522e48')}
 }
 if(r.mode==='storm'){
 for(let f of r.fronts)if(!f.done){
 let secs=Math.max(0,f.delay+(f.i?483:458)/80-r.age),x=f.i?W-32:32;
 c.save();c.textAlign='center';c.font='bold 10px sans-serif';rect(x-25,y-78,50,18,'#211634d9');c.fillStyle='#ffde89';c.fillText((f.i?'→ ':'← ')+Math.ceil(secs)+' с',x,y-65);c.restore()
 }
 }
}
