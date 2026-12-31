// Each actor uses the same coordinate system as the donkey. Pose is tied to distance walked.
// Small 4×4 pages limit copy-on-write costs. This also avoids retaining a
// separate backing surface per pose. A single cell is 60×54 world pixels.
const actorCache=new Map(),sheets=[];
let nextCell=0;
function actorCell(key,paint){
 let hit=actorCache.get(key);if(hit)return hit;
 let i=nextCell++%512,tx=i%4*60,ty=Math.floor(i%16/4)*54,index=i>>4;
 if(!sheets[index]){
 let image=document.createElement('canvas');image.width=240;image.height=216;
 sheets[index]={image,ctx:image.getContext('2d',{willReadFrequently:true}),used:[]}
 }
 let {image,ctx,used}=sheets[index],old=c;
 if(used[i])actorCache.delete(used[i]);
 used[i]=key;c=ctx;c.clearRect(tx,ty,60,54);c.save();c.translate(tx,ty);
 try{paint()}finally{c.restore();c=old}
 let cell={image,tx,ty};actorCache.set(key,cell);return cell
}
function roadPerson(a,p,y,portrait=false){
 let i=a.i,x=round(a.x),child=p.age<14,old=p.age>55,male=['Отец','Сын','Дед'].includes(p.role),act=a.moving?'walk':a.act;
 let prof=a.task?.hewing?'cut':a.task?.type||a.workType||a.role||'',running=Math.abs(a.v)>81;
 let angle=T*(old?3.5:5.7)+i*2.7;
 let craft=!a.moving&&!a.pack&&act!=='sit'&&act!=='idle'&&act!=='listen'&&act!=='play'&&act!=='brace';
 let phase=a.moving?Math.floor((a.stride||0)/32*32)%32:0,step=a.moving?Math.abs(phase-16)-8:0;
 let swing=a.moving||a.act==='idle'||a.act==='sit'||a.act==='brace'?0:round(sin(angle)*3),flip=a.dir||1;
 let ink='#241932',hair=old?'#e7d6b7':i%3?'#3b2536':'#241b32',skin=['#cc7946','#dd9154','#a95738','#b76642'][i%4];
 let lightSkin=['#f5b571','#ffca82','#e69462','#dfa46b'][i%4],cloth=p.color,trim=['#ffc764','#ffecb5','#ffe095','#95d4cb','#f9b672','#87c9e6'][i%6];
 let veil=['#b44329','#227c8d','#bb4854','#443b73','#48724e','#da7842','#334d84'][i%7];
 let blink=sin(T*2.34+i*27)>.993,reach=a.hand?round(5*(a.hand.pickup?1-a.hand.p:a.hand.p)):0,load=a.hand?.kind||a.pack||'',depth=act==='sit'?8:act==='bend'?5+round(swing*.72):0;
 const key=[p.color,p.age,i,act,phase,swing,load,reach,blink,prof,running].join(':');
 let frame=actorCell(key,()=>{
 c.save();c.translate(30,48);
 let lift=a.moving?round((1-Math.abs(step)/8)*(running?3:2)):0;
 for(let side of [-1,1]){
 let foot=a.moving?side*step:3*side,up=a.moving?round(Math.max(0,-side*sin(phase*PI/16))*(running?5:3)):0;
 if(act==='sit'){foot+=4;up=0}
 let knee=round((foot+side*2)*.5+up*.85),kneeY=-7+round(depth*.45-up*.7);
 seg(side*2,-11+depth,knee,kneeY,side===1?skin:hair,3);
 seg(knee,kneeY,foot,-3-up,side===1?skin:hair,3);rect(foot-1,-3-up,6,3,ink);rect(foot,-3-up,3,1,'#be8148')
 }
 c.translate(load&&a.moving?2:0,depth-lift);
 let lean=act==='bend'?4:act==='brace'||running?2:load&&a.moving?1:0;
 seg(-5,-21,-9,-14,ink,4);seg(-4,-21,-9,-14,cloth,3);
 seg(-9,-14,load?1:-8+step,-10,skin,3);
 poly(ink,-6,-23,5,-23,7,-14,9,-6-depth,-8,-6-depth,-6,-17);
 poly(cloth,-5,-22,4,-22,6,-13,7,-7-depth,-7,-7-depth,-5,-18);
 poly('#25193266',-5,-21,-2,-18,-3,-9-depth,-7,-7-depth);
 seg(-1,-18,0,-9-depth,'#fff4c634',2);seg(3,-16,5,-10-depth,'#2d173966',2);
 rect(-6,-10-depth,13,1,trim);for(let z=-5;z<7;z+=3)rect(z,-8-depth,1,1,trim);
 rect(-6,-16,12,3,'#562637');rect(-6,-16,12,1,'#c6753f');rect(3,-16,2,2,trim);
 seg(-5,-22,3,-16,trim);rect(-5,-15,4,5,'#69312e');rect(-5,-15,4,1,'#ca703b');
 if(a.moving){
 let dx=running?8:4,flap=round(2*sin(phase*PI/8));
 poly(cloth,-6,-16,-7-dx,-14+flap,-11-dx,-11+flap,-7,-13);
 seg(-7,-16,-9-dx,-13+flap,trim)
 }
 let xs=act==='weave'?10+swing:act==='pass'?13:act==='bend'?10:act==='brace'?14:act==='sit'?9:act==='listen'?8:7-step;
 let ys=act==='hammer'?-19+swing*3:act==='play'?-19+swing*2:act==='pour'?-17+swing:act==='listen'?-18+swing:act==='pass'?-15:act==='weave'?-15+swing:act==='brace'?-21:act==='bend'?-6:act==='sit'?-11:-10;
 if(craft){
 if(prof==='vine'||prof==='olive'){xs=11+swing;ys=-22-swing*2}
 if(prof==='bake'){xs=10+swing;ys=-14+round(swing*.6)}
 if(prof==='kiln'){xs=10;ys=-14+swing}
 if(prof==='saw'){xs=9+swing;ys=-13+swing}
 if(prof==='field'){xs=10+swing;ys=-9}
 }
 if(!load&&act==='listen'){xs+=swing;ys-=round(2.4*swing)}
 if(load){xs=8+reach;ys=act==='brace'?-17:-14+reach*2}
 seg(3,-21,6,-17,ink,5);seg(3,-22,6,-17,cloth,4);rect(4,-17,5,2,trim);
 seg(6,-15,xs,ys,skin,3);rect(xs,ys,3,3,lightSkin);
 if(act==='brace'&&!load){seg(-4,-21,5,-25,cloth,4);seg(5,-25,13,-24,skin,3)}
 if(!load&&act==='hammer'&&prof!=='saw'){
 let hit=(swing+3)/6,bx=xs+round(hit*7),by=ys-7+round(hit*8);
 seg(xs-2,ys+3,bx,by,'#542c25',2);rect(bx-3,by-3,10,5,ink);rect(bx-2,by-3,8,3,'#bc8163');rect(bx-2,by-3,7,1,'#fedb90');
 rect(10,-8,15,8,ink);rect(10,-8,14,7,prof==='cut'?'#ad8d7a':'#d0915f');rect(10,-8,14,1,honey)
 }
 if(craft&&prof==='saw'){
 rect(9,-9,17,7,oak);rect(9,-9,17,2,amber);seg(xs,ys,xs+12,ys-1,'#dec49d',2);
 for(let k=0;k<6;k++)rect(xs+k*2,ys+2,1,1,linen)
 }
 if(craft&&prof==='kiln'){
 rect(10,-10,16,5,oak);rect(12,-13,9,4,'#db7047');rect(11,-5,2,5,ink);rect(22,-5,2,5,ink);rect(xs+2,ys,10,2,amber)
 }
 if(craft&&prof==='bake'){
 seg(xs-3,ys+1,xs+13,ys,oak,2);el(xs+10,ys,5,2,'#ac5934');el(xs+10,ys-2,4,3,honey);rect(xs+9,ys-5,1,3,amber)
 }
 if(craft&&prof==='field'){seg(xs,ys+2,xs+8,ys-2,oak,2);seg(xs+8,ys-2,xs+7,ys-7,linen,2);rect(xs+4,ys-8,4,2,linen)}
 if(craft&&['vine','olive'].includes(prof)){for(let j=0;j<5;j++)rect(xs+3+j%2*3,ys+j,3,3,prof==='olive'?'#809443':'#80335b')}
 if(!craft&&!load&&!child&&a.role){
 let b=['build','chief','cut','saw'].includes(prof);
 if(b){seg(-6,-12,-12,-25,oak,2);rect(-16,-26,9,4,ink);rect(-15,-26,8,2,'#e5bf89')}
 if(prof==='farm'||prof==='vine'){rect(-11,-17,6,9,oak);for(let n=0;n<4;n++)rect(-11,-17+2*n,6,1,amber)}
 if(prof==='bake'||prof==='mill'){rect(-5,-16,11,8,'#f8dfab');rect(-3,-15,2,6,'#edbe86')}
 }
 if(act==='weave'){seg(0,-14,xs+6,ys,trim);seg(xs+6,ys,8,-8,trim);rect(xs+1,ys,5,2,'#b87842')}
 if(act==='play'){rect(xs+3,ys-5-Math.abs(swing),3,3,'#edc586')}
 if(load==='water'||act==='pour'){
 rect(xs-1,ys-4,9,10,'#4b2734');rect(xs,ys-4,7,9,'#b76135');rect(xs+1,ys-7,5,4,'#e28d4a');rect(xs+1,ys-3,2,6,'#f8ab65');rect(xs,ys+2,7,1,trim);
 if(act==='pour'&&swing<0)seg(xs+4,ys-7,xs+11,-7,'#b0effb',2)
 }else if(load==='wood'){for(let k=0;k<3;k++){rect(xs-10,ys-6+k*3,20,3,'#6d352b');rect(xs-10,ys-6+k*3,19,1,'#e19855')}rect(xs-2,ys-6,2,10,trim)}
 else if(load==='food'){rect(xs-5,ys-3,14,9,'#82432a');for(let k=0;k<4;k++)rect(xs-5,ys-3+k*2,14,1,'#f3bf73');el(xs+1,ys-5,5,3,'#f4cb83')}
 else if(load==='stone'||load==='brick'||load==='block'){rect(xs-5,ys-6,16,10,ink);rect(xs-5,ys-6,15,8,load==='brick'?'#bc593d':'#bcb09d');rect(xs-5,ys-6,15,1,linen);rect(xs,ys+1,4,3,skin)}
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
 if(i%3===1){rect(-6,-37,11,3,veil);rect(-4,-39,8,3,trim)}
 if(prof==='guard'){rect(-6,-38,12,5,'#946341');rect(-2,-40,4,3,amber);rect(5,-34,3,5,amber)}
 if(prof==='chief'){rect(-6,-38,12,3,red);rect(-6,-36,12,1,amber)}
 rect(-5,-34,12,2,trim);rect(-6,-32,14,1,male?veil:trim);
 rect(-7,-31,4,11,head);rect(-7,-30,1,10,'#fff1c66c');
 seg(-5,-28,-10+round(step*.5),-19,head,3);rect(-7,-20,3,1,trim)
 }else{rect(-5,-36,8,3,hair);rect(-6,-33,12,2,trim);rect(-7,-32,3,6,veil)}
 c.restore()
 });
 let sc=portrait?1:child?.72:old?.96:1;
 if(!portrait){shadow(x,y,11,2);poly(night?'#0c0f3355':'#692d3b38',x-4,y,x+5,y,x+(sun*18),y+5,x+(sun*12),y+7)}
 c.save();c.translate(x,round(y));c.scale(sc*flip,sc);c.drawImage(frame.image,frame.tx,frame.ty,60,54,-30,-48,60,54);c.restore();
 if(!portrait&&a.act==='hammer'&&!a.moving&&swing===3&&!prefs.reduce)for(let k=0;k<4;k++)rect(x+flip*(12+k*2),y-13-(T*12+k)%8,1,2,'#ffe19b')
}
