// The local sheets are embedded at build time. Loading can finish after the first frame.
// All old Canvas paths stay available on decode failure or in the headless simulation.
const valleySheets=Object.create(null);
const valleyFiles=/*SHEETS*/{};
for(const [id,url] of Object.entries(valleyFiles)){
 const img=new Image();
 img.onload=()=>{valleySheets[id]=img;backplate=null;dirty=true};
 img.src=url;
}
// Half-open source rectangles, destination size, in world pixels.
// Each image has its own baseline so a roof or a hanging cloth cannot shift its footing.
const valleyRects={
 gate:['street',4,28,248,214,199,155],
 ruin:['street',2,300,250,182,199,116],
 house:['street',257,33,250,210,165,128],
 market:['street',260,304,246,178,177,116],
 bake:['street',515,291,251,191,169,121],
 olive:['street',513,22,253,225,222,198],
 mill:['shops',7,54,232,180,167,122],
 cut:['shops',250,50,251,184,179,128],
 saw:['shops',512,53,246,181,173,124],
 kiln:['shops',6,289,230,187,154,124],
 well:['shops',258,288,221,188,121,99],
 store:['shops',510,290,248,186,170,126]
};
function valleyHas(k){return !!valleySheets[valleyRects[k]?.[0]]}
function plate(k,w,h){
 let [name,x,y,a,b]=valleyRects[k];
 return makeSprite(art,'plate:'+k+w+':'+h,w,h,()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(valleySheets[name],x,y,a,b,0,0,w,h);
  c.imageSmoothingEnabled=false;
  // Collect nearby colors in compact value bands. Keep silhouettes on the pixel grid.
  let im=c.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){
   d[i+3]=d[i+3]>102?255:0;
   let q=(d[i]+d[i+1]*2+d[i+2])/4;
   d[i]=round((d[i]*1.07-14)/9)*9;
   d[i+1]=round((d[i+1]*1.03-6)/8)*8;
   d[i+2]=round((d[i+2]+Math.max(0,126-q)*.15)/8)*8;
  }
  c.putImageData(im,0,0);
 })
}
function longShadow(img,key,x,y,strength=1){
 if(light<.07||!img||prefs.reduce)return;
 let w=img.width,h=img.height;
 let matte=makeSprite(art,'cast:'+key+w+':'+h,w,h,()=>{
  draw(img,0,0);c.globalCompositeOperation='source-in';rect(0,0,w,h,'#201535');c.globalCompositeOperation='source-over'
 });
 c.save();c.globalAlpha*=strength*(.18+.16*Math.abs(sun))*light;
 c.translate(round(x),round(y));c.transform(1,0,sun*.36,-Math.min(.2,22/h),0,0);
 draw(matte,-round(w/2),-h);c.restore()
}
function hillCountry(camera){
 const img=valleySheets.ridge;
 if(!img)return false;
 const height=round(clamp(Y*1.04,177,340)),width=round(height*3.84);
 // Reflect the panorama at each end. Pass the middle valley once on the way to town.
 const left=round((camera+1162)*.184+width*.48)-Math.floor(W/2);
 for(let i=Math.floor(left/width);i<=Math.floor((left+W)/width);i++){
  let flip=i%2!==0;
  local(i*width-left+(flip?width:0),Y-height,()=>{
   c.drawImage(img,0,0,width,height);
   if(light<.54){
    let f=(.54-light)/.54;
    for(let [a,b] of [[.78,.332],[.794,.327],[.914,.332],[.956,.264],[.814,.508],[.869,.442],[.66,.47],[.651,.475],[.715,.5],[.858,.575],[.552,.621],[.693,.565]]){
     let x=round(width*a),y=round(height*b);
     c.globalAlpha=f;glow(x,y,6,'#ffb334a4');rect(x,y,2,2,honey)
    }
    c.globalAlpha=1;
   }
  },flip?-1:1)
 }
 band(0,Y*.12,W,Y*.88,'#f8cb9300','#fa985824','#c3776736','#38294455');
 if(!night)glow(skyX,skyY,111,'#fff09d62');
 return true
}
function oliveAt(x,y,w){
 let h=round(w*.868),img=plate('olive',w,h);
 longShadow(img,'olive',x,y,.85);draw(img,x-w/2,y-h+1);
 if(prefs.reduce)return;
 // Leaves drift from the canopy. No surface deformation of the painted tree.
 for(let i=0;i<9;i++){
  let f=(T*.16+i*.341+x*.001+10)%1;
  let u=x+sin(i*13)*w*.36+sin(f*13+i*11)*11+f*21;
  let v=y-h*.62+f*h*.58+4*cos(i);
  if(f<.95){rect(u,v,1+round(2*Math.abs(sin(f*13))),1,'#e1ae55');rect(u+1,v+1,1,1,'#91562d')}
 }
}
function liftCourse(img,x,y,p){
 const w=img.width,h=img.height,top=y-h;
 if(p>=8){draw(img,x-w/2,top);return}
 // A discrete masonry frontier. Do not slice through the existing half of an upgrade.
 for(let j=0;j<w;j+=14){
  const n=Math.min(14,w-j),r=clamp(round(h*(p+.32)/8)+((j*7)%9)-5,0,h);
  if(r)c.drawImage(img,j,h-r,n,r,round(x-w/2)+j,y-r,n,r)
 }
 let deck=round(y-h*p/8);
 for(let n of [-1,1]){
  const pole=x+n*round(w*.32);
  timber(pole-2,deck-15,4,y-deck+15);
  for(let i=y-5;i>deck-6;i-=22){
   timber(pole-12,i,24,3);seg(pole-11,i,pole+10,i-20,oak,2);seg(pole-11,i-1,pole+10,i-21,amber)
  }
 }
 timber(x-w*.39,deck-2,w*.78,4);
 for(let j=0;j<3;j++){rect(x+5+j*11,deck-8,10,6,'#ae6944');rect(x+5+j*11,deck-8,10,2,linen)}
}
function valleySite(s,x,p,k,ghost){
 let isGate=s.wall&&s.id===0;
 if(!s.wall&&!p&&['house','bake'].includes(k)&&valleySheets.ashes){
  let k2=k==='house'?'mendedHouse':'oldKiln',w=k==='house'?157:145,h=round(w*.8);
  let img=plate(k2,w,h);longShadow(img,k2,x,Y-1,.64);draw(img,x-w/2,Y-h-1);return true
 }
 if(!s.wall&&!p&&k==='house'&&valleyHas('broken')){draw(plate('broken',148,88),x-74,Y-89);return true}
 if(s.wall&&!isGate)return false;
 if(isGate)k=p?'gate':valleySheets.ashes?'westRuin':'ruin';
 if(!valleyHas(k)||!p&&!isGate)return false;
 let lev=Math.max(1,s.l||0);
 let [,,,,,w,h]=valleyRects[k];
 const scale=recess(s);
 w=round(w*scale);h=round(h*scale);
 const img=plate(k,w,h);
 if(ghost)c.save(),c.globalAlpha=.52;
 let y=Y-1;
 if(s.job&&s.l){
  draw(img,x-w/2,y-h); // An upgrade leaves the ground floor in service.
  let z=y-h-2;
  for(let d of [-1,1])timber(x+d*round(w*.4),z+p*2,4,h-p*2);
  timber(x-w*.43,z+p*2,w*.86,4)
 }else if(p&&p<8){
  if(isGate&&p<6){
   let a=valleySheets.ashes?plate('westRuin',200,166):plate('ruin',199,116);
   draw(a,x-round(a.width/2),y-a.height)
  }
  liftCourse(img,x,y,p);
 }else{
  longShadow(img,k,x,y);
  if(k==='gate'){
   // The doors sit inside the aperture, behind the masonry.
   local(x,y,()=>{
    c.beginPath();c.rect(-27,-72,54,72);c.clip();
    rect(-26,-72,52,21,'#221729bd');
    c.translate(0,4-Y);gateLeaves(s,0)
   });
  }
  draw(img,x-w/2,y-h);
  // A trace of cool reflected light under the canopy and along the foundation.
  band(x-w*.43,y-9,w*.86,11,'#1b133400','#2217324d');
  if(lev>=2)flag(x-round(w*.32),y-h+9,s.id%2?sea:red);
  if(lev>=3)flag(x+round(w*.315),y-h+9,red);
  if(lev>=4)clay(x+65,y,1.3);
  if(k==='mill'){
   let a=round(T*9)*PI/36;
   for(let j=0;j<12;j++){
    let u=j*PI/6+a;
    rect(x+55+cos(u)*16,y-50+sin(u)*35,2,3,'#ecb762')
   }
  }
  if(k==='kiln'||k==='bake'){
   let dx=(k==='bake'?45:-18)*scale,dy=(k==='bake'?25:23)*scale;
   glow(x+dx,y-dy,30+sin(T*7)*4,'#ff7b2391');
   for(let i=0;i<6;i++)rect(x+dx-7+i*3,y-dy+4,2,-2-round(3*(1+sin(T*8+i*13))),i%2?honey:amber);
   if(!prefs.reduce)for(let i=0;i<9;i++){
    let f=(T*.24+i*.11)%1;
    el(x+dx+23*f+4*sin(11*f),y-h+8-42*f,2+7*f,3+6*f,'#ffe9c433')
   }
  }
 }
 if(ghost)c.restore();
 return true
}
function lanternPools(left,right){
 if(light>.87)return;
 c.save();c.globalAlpha=clamp((.9-light)*1.24,0,1);
 for(const s of [...G.plots,G.walls[0]]){
  if(!s.l||s.x<left-132||s.x>right+132)continue;
  const k=s.wall?'gate':s.t;
  if(!valleyHas(k))continue;
  const lights=({gate:[[-65,-109],[61,-109]],house:[[31,-98],[40,-98],[-44,-74]],market:[[-38,-59],[55,-64]],mill:[[-33,-102],[-22,-102],[-11,-102]],cut:[[-12,-93],[2,-93]],saw:[[-54,-96],[-32,-96]],bake:[[-49,-81],[-27,-81]],kiln:[[-27,-68],[0,-68]],store:[[-17,-100],[15,-100]]})[k]||[];
  for(let [dx,dy] of lights){
   const u=nearPlot(s)+dx*recess(s),v=Y+dy*recess(s);
   glow(u,v,22+sin(T*5+u)*2,'#ff9b2b98');rect(u-2,v-4,5,8,'#e97c30');rect(u-1,v-4,3,7,'#ffd174');rect(u-1,v-2,2,4,'#ffef9f');
   rect(u-2,v,5,1,'#783943')
  }
  for(const d of s.wall?[-38,38]:[-15]){
   const u=nearPlot(s)+d;
   glow(u,Y-23,60,'#ff8b3163');torch(u,Y-26);
   poly('#ffab403d',u-3,Y-19,u+4,Y-19,u+26,Y+18,u-27,Y+18);
   el(u,Y+12,23,3,'#ffbb563d')
  }
 }
 c.restore()
}
// The mount's joints and planted hooves stay on the physical simulation. The rider
// changes at the saddle anchor. The reins follow the actual bit position.
function seatedPose(r,q,gx,gy,bob){
 if(!valleySheets.riders)return false;
 let z=night?2:(q>.53&&r.weight>.48&&r.clip!=='brake'?1:0);
 let [sx,sy]=[[67,80],[66,79],[60,79]][z];
 let ax=z===1?10:12,ay=-41-round(bob*.55),top=-36-round(bob*.5);
 if(z!==2&&!plates.actors){
  thread(ax,ay,20,-28+gy,24+gx,-37+gy,ink,2);
  thread(ax,ay,20,-28+gy,24+gx,-37+gy,amber)
 }
 let size=61,px=round(-sx*size/128)-1,py=top-round(sy*size/128);
 // Keep the seat and the knot of the mantle fixed. Only the free edge
 // on the windward side changes. Cache the eight distinct wind keys.
 let material=smallPlate('rider'+G.era+'-'+z,'riders',[z*128,G.era?128:0,128,128],size,size);
 let wind=prefs.reduce?0:Math.floor(T*(1.55+q*.5)*8)%8;
 let image=makeSprite(art,'seated:'+z+':'+G.era+':'+wind+':'+ +(q>.5),size+6,size+8,()=>{
  c.translate(3,4);c.imageSmoothingEnabled=false;
  for(let i=0;i<27;i++){
   let f=(1-i/27),p=wind*PI*.25+i*.175;
   let dy=prefs.reduce?0:round((sin(p)*2.1-.7*cos(p*2)-(q>.5?1:0))*f);
   c.drawImage(material,i,0,1,size,i,dy,1,size)
  }
  c.drawImage(material,27,0,34,size,27,0,34,size);
  // A line of sun catches the woven edge of the leading sleeve and the belt.
  if(z!==2){
   let a=z===1?32:30,b=z===1?27:24;
   seg(a,b,a+1,b+3,'#fff2c0');rect(a+2,b+4,3,1,'#ffd991')
  }
 });
 draw(image,px-3,py-4);
 const bx=px+[27,34,24][z],by=py+(z===1?6:2);
 pilgrimHead(bx,by,!!G.era,z===2);
 let pinX=bx+7,pinY=by+14;
 rect(pinX-1,pinY,3,3,ink);rect(pinX,pinY,2,2,honey);rect(pinX,pinY,1,1,linen);
 if(z===2){
  let x=px+50,y=py+30;
  rect(x-1,y,3,3,'#ffe58f');rect(x,y,1,3,linen);
  glow(x,y,29+3*sin(T*6),'#ff962780');
  glow(bx+11,by+9,13,'#ff994750')
 }
 return true
}
// End of the downstroke is phase zero, the same instant life() sends its strike sound.
// Split the exposure between wind-up, contact and recovery instead of uniform playback.
const hammerExposure=[[.079,7],[.16,6],[.26,5],[.36,1],[.51,0],[.63,1],[.74,2],[.858,3],[.925,4],[.965,5],[1,6]];
function strikeFrame(f){return hammerExposure.find(([end])=>f<end)[1]}
function smallPlate(key,id,source,w,h){
 return makeSprite(art,'actor:'+key,w,h,()=>{
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(valleySheets[id],...source,0,0,w,h);
  c.imageSmoothingEnabled=false;
  let p=c.getImageData(0,0,w,h),d=p.data;
  for(let i=0;i<d.length;i+=4){
   d[i+3]=d[i+3]>97?255:0;
   for(let j=0;j<3;j++)d[i+j]=Math.round((d[i+j]*1.18-12)/9)*9
  }
  c.putImageData(p,0,0);
 })
}
function stoneMason(a,x,y){
 const q=(blowCycle(T,a.i||0)+.5)%1;
 const phase=a.contact!=null?Math.min(.5,a.contact):q;
 const f=strikeFrame(phase),u=f%4*136,v=f>3?134:0;
 const img=smallPlate('hammer'+f,'hammer',[u,v,136,f>3?135:132],49,48);
 shadow(x,y,13,2);
 local(x,y,()=>{
  let dx=[-24,-24,-24,-25,-24,-23,-22,-21][f];
  let h=f===7?5:7;
  rect(13,-6,16,6,'#72443f');rect(14,-6,14,4,'#c28760');rect(13,-6,15,2,'#ffde98');rect(17,-4,4,1,'#975044');
  draw(img,dx,-47);
  if(!prefs.reduce&&phase<.16){
   let t=phase/.16;
   for(let i=0;i<7;i++){
    let b=round(19+(i-2)*t*5),z=round(-h-sin(t*PI)*((i*9)%10+3));
    rect(b,z,2,1,i%2?honey:'#eaa264')
   }
   if(phase<.04)glow(18,-6,15,'#ffb44d70')
  }
 },a.dir||1)
}
Object.assign(valleyRects,{
 palm:['grove',24,9,218,242,166,183],
 broken:['grove',257,74,255,173,149,91],
 cypress:['grove',559,5,170,246,112,166],
 wheat:['grove',0,338,254,131,117,57],
 cart:['grove',262,308,242,168,91,60],
 camp:['grove',510,324,258,145,131,72]
});
function valleyGrove(x,palm){
 if(!valleySheets.grove)return false;
 const k=palm?'palm':'cypress',w=(palm?145:89)+Math.abs(x)%33,h=round(w*(palm?1.12:1.55));
 const img=plate(k,w,h);
 longShadow(img,k,x,Y-2,.7);
 local(x,Y-2,()=>draw(img,-w/2,-h),x%2===0?1:-1);
 return true
}
function countryPlate(s){
 if(!valleySheets.grove)return false;
 let x=s.x;
 if(s.t==='field'){
  for(let i=0;i<4;i++){
   let w=[105,128,112,109][i],h=[57,63,52,49][i];
   let u=x+[-61,44,-30,65][i],v=Y-1-(i<2?5:0);
   let img=plate('wheat',w,h);
   local(u,v,()=>draw(img,-w/2,-h),i%2===0?1:-1)
  }
  if(!prefs.reduce)for(let j=0;j<20;j++){
   let u=x-91+j*10,v=Y-20-(j*73)%17,a=round(2*sin(T*2+j*.25));
   seg(u,Y-4,u+a,v,'#e1a34b');
   for(let h=0;h<5;h++)rect(u+a+h,v-h,2,2,h%2?'#ffdd8f':'#eabd65')
  }
  return true
 }
 if(s.t!=='family')return false;
 const w=s.id===4?127:138;
 let tent=plate('camp',w,73);longShadow(tent,'camp',x-42,Y-2);draw(tent,x-42-w*.5,Y-75);
 let wagon=plate('cart',89,60);longShadow(wagon,'cart',x+70,Y);
 draw(wagon,x+30,Y-60);
 if(G.esc?.id===s.id)return true;
 shadow(x,Y+3,20,3);
 for(let i=0;i<10;i++)pebble(x+cos(i*.628)*12,Y+2+sin(i*.628)*3,3);
 if(plates.actors){
 cel(208,x,Y+2);cel(framesOf(192,8,9),x,Y-4,1.8);
 for(let i=0;i<5;i++){let p=(T*.65+i*.2)%1;rect(x+sin(i+p*5)*p*7,Y-14-p*19,1,1,'#ffb553')}
 glow(x,Y-9,44+2*sin(T*6),'#ff892897')
 }else torch(x,Y-7);
 if(!prefs.reduce)for(let i=0;i<7;i++){
  const a=(T*.29+i/7)%1;
  el(x+15*a+sin(a*6)*4,Y-14-a*46,2+5*a,2+9*a,'#f8d2b03a')
 }
 return true
}
// Distinct upper-body drawings retain each returnee's baggage. During travel the feet
// are keyed to distance, using the same 32-pixel cycle as their step sounds.
function immigrant(a,x,y){
 let id=a.traveller;
 if(!valleySheets.family||id==null||a.pack||a.hand||a.task||a.role&&!['free','child','elder'].includes(a.role))return false;
 if(!a.arriving&&a.role&&['sit','hammer','weave','bend','brace'].includes(a.act))return false;
 let mov=!!a.moving;
 let size=[46,45,38,44][id],axis=[22,22,18,21][id];
 let m=smallPlate('family'+id+mov,'family',[id*136,mov?137:0,136,mov?132:134],size,size);
 let f=mov?Math.floor((a.stride||0)*32/sandalCycle(a))%32:0;
 shadow(x,y,10,2);
 local(x,y,()=>{
  if(!mov){draw(m,-axis,-size+1);return}
  let uplift=[0,0,1,1,2,2,2,1,1,1,1,1,1,1,0,0][f%16];
  const hem=[9,6,9,6][id];
  for(let side of [-1,1]){
   let d=(f+(side===1?0:16))%32;
   let toe=d<16?8-d:[-8,-8,-7,-6,-5,-4,-2,0,2,3,4,6,7,8,8,8][d-16];
   let z=d<16?0:[0,1,2,3,4,4,4,4,3,3,2,2,2,1,1,0][d-16];
   toe=round(toe*sandalCycle(a)/32);
   let knee=round(toe*.5+z*.87),shade=side<0?'#512f32':'#ae5f33';
   seg(-2,-hem-3,knee-2,-6-z,shade,4);seg(knee-1,-6-z,toe-1,-3-z,shade,3);
   rect(toe-2,-2-z,7,2,ink);rect(toe-1,-3-z,4,2,'#9b5832');rect(toe+2,-2-z,3,1,amber)
  }
  c.drawImage(m,0,0,size,size-hem,-axis,-size+1-uplift,size,size-hem);
  if(id===3)seg(10,-11,9+round(2*sin(f*.196)),-1,oak,2)
 },a.dir||1);
 return true
}


// Separate profile keys are drawn at the final pixel resolution. The red
// cloak belongs to the return, the blue mantle to the governor's night ride.
function pilgrimHead(x,y,blue,lamp){
 const palette={i:'#231827',v:'#54323c',c:'#8a4c39',d:'#af5b3b',
  g:'#e59a52',h:'#ffcb7a',w:'#ffebba',p:'#ffd991',a:'#aa5737',l:'#a18072',
  k:'#482733',q:'#785148',s:'#f19751'};
 glyph(x,y,blue?[
  '....iiii.....','..iikvkvii...','.ikqkqkqvvi..','.ivvkvkghhhi.',
  'ikvqghwwpppi.','ikghwwgagssi.','iivgkcasivgi.',
  'ikvvcascikis.','.ivkkaasasspi','.iikvqakkgkii',
  '..ivklqlsaai.','...iikqllgli.','.....ikqqvi..','......iiii...'
 ]:[
  '....iiiii....','..iigwwwhii..','.igwwwpppgvi.','.gwwphggggaa.',
  'iggacccvhggvi','iccqghppgphgi','igghwikagssi.',
  'ighhivdsivki.','ihhivcdsacsgi','ghivvaksiigii',
  'hivkkkicagsi.','.iivqkvvkkvi.','...ikkkqqki..','.....iiiii...'
 ],palette);
 if(sin(T*2.13+(blue?1:0))>.993)rect(x+9,y+7,2,1,'#c57346');
 if(lamp)rect(x+11,y+8,1,1,honey)
}
