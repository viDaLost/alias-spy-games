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
 used[i]=key;c=ctx;c.clearRect(tx,ty,60,54);c.save();c.translate(tx,ty);c.beginPath();c.rect(0,0,60,54);c.clip();
 try{paint()}finally{c.restore();c=old}
 let cell={image,tx,ty};actorCache.set(key,cell);return cell
}
// Faces are painted in profile. The headdress and hair are independent layers.
function profile(x,y,kind,old,seed,pale,deep,blink,head,lightCloth,veil,hero=false){
 const hair=old?'#e1cba5':seed%3?'#3e2130':'#281828',beard=old?'#947972':'#643135';
 const m={i:ink,h:hair,b:beard,s:deep,f:pale,k:'#8d4030',l:'#ffdc92',w:lightCloth,c:head,v:veil,e:blink?deep:ink};
 local(x,y,()=>{
 glyph(-5,-6,[
 '...iiiiii..','..ihbbhbhii','.ihhhhhshhi','ihhhhsfffls','ihbhhfsffii','ihhhsfffeff','ihhbfskssfls','ihhbshsfssf','ihhbhhsskii','ihbhshssffs','..ihskkssi','...issffi'],m);
 if(kind==='man'){
 glyph(-2,1,['hbshhbhh','ihhbhssi','ihhhbshh',' ihbhhbh',' .ihhhh',' ..ihb.'],m);
 if(hero||old){rect(1,7,3,1,hair);rect(2,8,1,1,beard)}
 }else if(kind==='woman'){
 rect(-2,1,1,2,honey);rect(-1,3,1,1,amber);seg(-4,1,-7,8,hair,2)
 }
 if(kind==='child'||!head)return;
 if(kind==='woman'){
 glyph(-8,-8,[
 '.....iwwwwi....','...iwwwwwccci..','..iwwccccwwwwi.','.iwcccvcccccwwi','iwcccvvcvvi..i.',
 'iwcccvcvi','icccvcci','ivccvvci','icvcvvi'],m);
 }else{
 glyph(-7,-8,['....iwwwwwwi..','..iwwwwcwccwi.','.iwccwwwwccvci','iwccccvvvvccwwi','ivvcccccwwwwcci','.iwwwwcccccvii.','iivvvvii'],m)
 }
 })
}
function wares(x,y,load){
 let m={i:ink,b:'#673240',t:'#9e4b38',c:'#d77543',h:'#ffbb63',s:'#ffdc89',l:linen,d:'#3b2540',a:'#826177',u:'#4ebbc2'};
 local(x,y,()=>{
 if(load==='stone'||load==='block'||load==='brick'){
 let b=load==='brick';
 glyph(-6,-9,['..iillllllllllli','iilssssssshhshai','illhsshhhhhhhaai','isaahhhshhhhcabi','iashhchhhhhccaai','iaahhhhhchhcaabi','iaaahccchcccaabi','.iaaccccaabaabi','..ibbbbbbbbbbbi'],{...m,c:b?'#ab493b':'#9e7d77',s:b?'#eb8b50':'#ebc397',h:b?'#d9754d':'#d8ae90'});
 }else if(load==='wood'){
 for(let j=0;j<3;j++){rect(-10,-10+4*j,23,4,m.b);rect(-9,-10+4*j,20,1,amber);rect(10,-10+j*4,3,3,honey);rect(11,-9+j*4,1,1,oak)}
 for(let j of [-7,6])seg(j,-10,j+2,1,linen,2)
 }else if(load==='water'||load==='jug'){
 glyph(-4,-13,['...ihhhi','...ictci','..iccchci','.ihcchhcci','ihcbbccctbi','ihcctccctbi','ihtcchchcbi','.itcccttbi.','.ibtctctbi.','..ibcttbi..','...ihhhi'],m)
 }else if(load==='rope'){
 for(let j of [-2,1,4]){disk(j,-4,4,6,amber);disk(j,-4,2,4,oak)}
 }else if(load==='tool'||load==='chisel'){
 seg(0,1,4,-12,oak,3);seg(1,0,5,-12,amber);rect(1,-13,10,5,'#688197');rect(1,-13,10,1,linen)
 }else{
 glyph(-6,-10,['..ssllss..ssh.','.hstshhshhshst.','ihhshsshhhhhsci','ibbbbbbbbbbbbbi','ishhchhchhchhci','.tctctctctctcb.','.ihchhchhchhci.','..bctctctctcb..','..ihhchhchhci..','...ibbbbbbi...'],m)
 }
 })
}
// Wrist, sleeve and tool share one anchor. The sixth key is contact,
// followed by a short hold and a slow return. The sound uses the same clock.
const craftKeys={
 hammer:[[7,-23,6,-10,0],[6,-26,4,-10,0],[4,-30,1,-9,-1],[3,-31,0,-9,-1],[6,-27,4,-8,0],[9,-19,7,-4,2],[11,-14,8,2,3],[11,-14,8,2,3],[10,-16,8,0,2],[10,-17,8,-2,2],[9,-19,8,-6,1],[8,-21,7,-8,0]],
 saw:[[5,-18],[6,-18],[8,-19],[10,-19],[12,-19],[13,-20],[14,-19],[14,-18],[12,-18],[10,-18],[8,-18],[6,-18]],
 field:[[10,-18],[12,-17],[13,-16],[13,-13],[12,-11],[10,-10],[8,-10],[5,-11],[4,-12],[4,-15],[6,-16],[8,-17]],
 vine:[[5,-17],[7,-20],[8,-23],[10,-26],[11,-29],[12,-30],[11,-30],[10,-29],[10,-26],[9,-22],[7,-20],[6,-18]],
 bake:[[6,-17],[7,-17],[8,-16],[9,-16],[11,-16],[13,-16],[14,-16],[13,-16],[12,-16],[11,-16],[8,-16],[6,-16]],
 pour:[[6,-15],[7,-15],[8,-16],[8,-18],[9,-21],[10,-21],[11,-22],[11,-22],[11,-22],[10,-21],[9,-18],[7,-16]]
};
function roadPerson(a,p,y,portrait=false){
 let i=a.i,x=round(a.x),child=p.age<14,old=p.age>55,male=['Отец','Сын','Дед'].includes(p.role),act=a.moving?'walk':a.act;
 let prof=a.task?.hewing?'cut':a.task?.type||a.workType||a.role||'',running=Math.abs(a.v)>81;
 const angle=T*(old?3.5:5.7)+i*2.7;
 const scale=child?.72:old?.96:1,span=sandalCycle(a),phase=a.moving?Math.floor(a.stride||0)%span:0;
 const step=a.moving?round((Math.abs(phase-span*.5)-span*.25)/scale):0,flip=a.dir||1;
 const sit=act==='sit',bow=act==='bend'&&!['vine','olive'].includes(prof),idle=act==='idle'||!act;
 const tick=a.striking!=null?Math.min(11,Math.floor(a.striking*12)):Math.floor(blowCycle(T,i)*12)%12;
 const action=prof==='saw'?'saw':act==='hammer'?'hammer':prof==='farm'?'field':prof==='olive'?'vine':prof==='mill'?'bake':act==='pour'?'pour':prof;
 const pose=craftKeys[action]?.[tick];
 const skin=['#c87a49','#c57744','#9e4832','#a35936'][i%4];
 const pale=['#f5b571','#ffca82','#e69462','#dfa46b'][i%4];
 const cloth=p.color||'#c5ad89',trim=['#ffc764','#ffecb5','#ffe095','#95d4cb','#f9b672','#87c9e6'][i%6];
 let veil=['#b44329','#227c8d','#bb4854','#443b73','#48724e','#da7842','#334d84'][i%7];
 let blink=sin(T*2.34+i*27)>.993,reach=a.hand?round(6*(a.hand.pickup?1-a.hand.p:a.hand.p)):0,load=a.hand?.kind||a.pack||'';
 const swing=round(sin(angle*(idle||sit?.39:1))*(idle||sit?1:3)),wind=round(sin(T*3+i*11)*1.3);
 const craft=!a.moving&&!load&&!sit&&!idle&&!['listen','play','brace'].includes(act);
 const key=[p.color,p.age,i,p.role,act,phase,swing,load,reach,blink,prof,running,wind,craft?tick:0].join(':');
 let frame=actorCell(key,()=>{
 c.translate(30,48);
 let lift=a.moving?round((1-Math.abs(step)*scale*4/span)*(running?3:load?1:2)):0;
 let depth=sit?10:bow?6+round(swing*.65):reach?round(reach*.93):craft&&action==='hammer'?pose[4]:idle&&swing<0?1:0;
 let lean=bow?6:craft&&action==='hammer'?1+pose[4]:act==='brace'||running||old||reach?3:load?2:a.moving?1:0;
 let hem=male?-9:-5;
 for(let side of [-1,1]){
 let foot=a.moving?side*step:3*side,up=a.moving?round(Math.max(0,-side*sin(phase*2*PI/span))*(running?5:load?2:3)):0;
 if(up>0)foot-=round(sin(phase*4*PI/span)*1.45*side);
 if(sit){foot+=6;up=0}
 let knee=round((foot+side*2)*.5+up*.85),kneeY=-8+round(depth*.37-up*.7);
 seg(side*2-1,-15+depth,knee-1,kneeY,ink,4);seg(knee-1,kneeY,foot-1,-4-up,ink,4);
 seg(knee,kneeY,foot,-4-up,side===1?skin:'#722f31',2);
 rect(foot-1,-3-up,5,3,ink);rect(foot+4,-2-up,2,2,ink);rect(foot,-3-up,2,1,'#c58748');rect(foot+3,-2-up,2,1,amber)
 }
 c.translate(0,depth-lift);
 let f=hem-depth+lift,trail=a.moving?(running?5:3)+wind:0;
 let rx=load?12:6+round(step*.73),ry=load?-18+reach:-16-Math.abs(round(step*.43));
 seg(lean+1,-28,6,-21,ink,4);seg(6,-21,rx,ry,'#853b30',3);rect(rx,ry,3,3,skin);
 cutout(ink,-6+lean,-29,lean+3,-31,lean+7,-25,5,-18,8+round(Math.abs(step)/3),f,-9-trail,f,-6,-17);
 cutout(cloth,-4+lean,-28,lean+3,-29,lean+6,-24,4,-18,7+round(Math.abs(step)/3),f-1,-8-trail,f-1,-5,-17);
 cutout('#29153393',-5+lean,-26,lean+2,-25,-2,-18,-4,f-1,-8-trail,f-1,-5,-19);
 cutout('#531f3259',-1,-18,1,-18,3,f-2,-2,f-2);
 seg(-7-trail,f-2,6,f-2,trim);
 seg(-2,-18,-4-trail,f-4,'#ffe5aa6b');seg(2,-17,4+Math.abs(step)*.2,f-4,'#57274058');
 for(let h=-5-trail;h<6;h+=4)rect(h,f-3,1,1,'#ffecb8');seg(lean+4,-27,lean+5,-22,trim);
 seg(-6,-19,5,-20,'#502532',3);seg(-5,-19,4,-20,amber);rect(4,-20,2,2,honey);
 let apron=['build','chief','cut','saw','kiln','bake','mill'].includes(prof);
 if(apron){
 let baker=prof==='bake'||prof==='mill';
 cutout(baker?'#f0c897':'#874133',lean-1,-27,lean+4,-26,4,-19,6,f-4,-3,f-3,0,-18);
 seg(lean-1,-27,1,-19,baker?linen:'#d08851');rect(0,-16,5,1,baker?linen:amber)
 }
 if(!child){
 let scarf=prof==='chief'?red:prof==='guard'?'#34556f':prof==='bake'||prof==='mill'?linen:male?trim:veil;
 let d=male?-15:f-3;
 if(!male||i%3===0||prof==='chief'){
 cutout(ink,lean-4,-37,lean+2,-32,-3,-19,-9-trail,d,-11-trail,d-1,-8+wind,-24);
 cutout(scarf,lean-4,-36,lean+1,-32,-4,-19,-10-trail,d-1,-7+wind,-24);
 seg(lean-5,-34,-8+wind,-23,trim);seg(-8+wind,-23,-10-trail,d-2,trim)
 }
 if((prof==='vine'||prof==='farm'||prof==='field')&&!load){wares(-9,-16,'food')}
 if(apron&&!a.pack&&!craft&&prof!=='bake'&&prof!=='mill'){
 seg(-4,-14,-9,-28,oak,2);seg(-4,-14,-9,-28,amber);rect(-13,-30,10,4,'#586279');rect(-13,-30,10,1,linen)
 }
 let hood=male&&i%4===0&&prof!=='guard'&&!old?null:scarf;
 profile(lean+1,-35,male?'man':'woman',old,i,pale,skin,blink,hood,male?'#fff0c1':trim,male?veil:'#562839');
 if(prof==='guard'){disk(lean,-38,6,5,'#37405c');rect(lean-6,-38,13,2,amber);rect(lean-2,-44,4,2,honey)}
 }else profile(lean,-34,'child',old,i,pale,skin,blink,null,trim,veil);
 let hx=load?9+round(reach*.45):a.moving?-round(step*.72):sit?6:idle?-5:7,
 hy=load?-16+reach:a.moving?-14-Math.abs(round(step*.38)):sit?-14:idle?-14:-20+swing;
 if(craft){hx=pose?.[0]??10;hy=pose?.[1]??(-17+swing)}
 if(act==='listen'||act==='play'){hx=6+swing;hy=-24+swing*2}
 if(old&&!load&&!craft&&!sit){hx=7-step*.25;hy=-19;seg(hx,hy-5,hx+2+step*.5,-2-depth+lift,oak,2);rect(hx,hy-5,2,1,amber)}
 if(load){
 let bx=hx+3,by=hy-1;
 seg(lean+5,-26,bx+4,by,skin,3);wares(bx-1,by,load);rect(bx+4,by-1,3,2,pale)
 }
 if(craft){
 if(prof==='saw'){seg(hx-3,hy,hx+11,hy+5,'#c4c6bf',3);for(let n=0;n<6;n++)rect(hx+n*2-2,hy+3+round(n*.77),1,2,ink)}
 else if(act==='hammer'){
 let X=hx+pose[2],V=hy+pose[3]-3;
 seg(hx-1,hy+1,X,V+2,ink,3);seg(hx,hy+1,X+1,V+2,amber);
 rect(X-2,V,9,5,ink);rect(X-1,V,7,4,'#798496');rect(X-1,V,7,1,linen);
 rect(10,-8-depth+lift,16,8,'#976653');rect(10,-8-depth+lift,15,6,'#d7ad82');rect(10,-8-depth+lift,15,1,linen);
 if(tick===6||tick===7)for(let k=0;k<4;k++)rect(X-3+2*k,V-2-k%2-(tick-6)*3,1,2,honey)
 }else if(prof==='bake'||prof==='mill'){seg(hx-4,hy,hx+10,hy+3,oak,2);disk(hx+12,hy+1,4,2,amber);rect(hx+10,hy,4,1,linen)}
 else if(prof==='vine'||prof==='olive'){for(let u=0;u<3;u++)for(let v=0;v<3-u;v++)disk(hx+u+v*2,hy+u*2,1,1,prof==='vine'?'#783457':'#9ca83b')}
 else if(prof==='field'||prof==='farm'){seg(hx,hy,hx+6,hy-3,oak,2);thread(hx+5,hy-2,hx+12,hy-10,hx+3,hy-10,'#dedec7',2)}
 else if(prof==='kiln')wares(hx,hy,'brick');
 else if(act==='pour'){
 wares(hx,hy,'water');
 if(tick>4&&tick<10)for(let n=0;n<6;n++)rect(hx+5+n*.45,hy-8+n*3+tick%2,1,3,'#9bfcf1')
 }
 }
 let sx=lean-5,sy=-27,ex=round((sx+hx)*.5)-2,ey=round((sy+hy)*.5+3);
 for(let [k,d,z] of [[ink,5,-1],[skin,3,0]]){
 seg(sx+z,sy+z,ex+z,ey+z,k,d);seg(ex+z,ey+z,hx+z,hy+z,k,d)
 }
 seg(sx-1,sy,ex-1,ey-2,cloth,4);seg(sx-1,sy,ex-1,ey-2,trim);rect(ex-1,ey-2,5,2,trim);
 seg(ex+1,ey,hx,hy,pale);rect(hx,hy,3,3,pale);
 if(load)rect(hx+1,hy+1,2,1,skin);
 });
 let sc=portrait?1:scale;
 if(!portrait){shadow(x,y,11,2);poly(night?'#0c0f3355':'#692d3b38',x-4,y,x+5,y,x+(sun*18),y+5,x+(sun*12),y+7)}
 c.save();c.translate(x,round(y));c.scale(sc*flip,sc);c.drawImage(frame.image,frame.tx,frame.ty,60,54,-30,-48,60,54);c.restore();
}
