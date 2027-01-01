const vm=require('vm'),fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
const src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const check=`{
Object.assign(valleySheets,document.valley); W=384;H=177;
let ctx=make(W,H).getContext('2d');const expect=(v,t)=>{if(!v)throw Error(t)};
restore(data);
let seen=new Set(),mid,chosenId,tick=1/60,max=0;
for(let f=0;f<720;f++){
 let py=G.people.map(a=>a.laneY);
 step(tick);
 for(let a of G.people)if(py[a.i]!=null)max=Math.max(max,Math.abs(a.laneY-py[a.i]));
 let who=G.people.find(a=>a.relay);
 if(who){
  expect(G.people.filter(a=>a.relay).length===1,'duplicate volunteers');
  const id=who.i,h=who.relay;
  if(!seen.has(h.phase)&&(!h.phase?h.p>.39:h.phase===1?who.x<-835:h.p>.64)){
   seen.add(h.phase);
   if(h.phase===1){mid=JSON.stringify(G);chosenId=id}
   restore(G);who=G.people[id];
   let alive=JSON.stringify(G.people);
   watchSeat={id,camera:who.x};
   paint(ctx,W,H);paint(ctx,W,H);paint(ctx,W,H);save(ctx.canvas,h.phase);
   expect(alive===JSON.stringify(G.people),'render advanced people');
   expect(pickResident(atFrame(who),streetFeet(who)-23)===who,'picking');
   watchSeat=null
  }
 }
}
expect(G.teamwork===1&&G.plots[1].l===1&&seen.size===3,'complete');
expect(max<.718,'depth jump');
console.log('PASS 3 handoff phases, 3 save/load, read-only rendering, pick, one assist, max vertical step',max.toFixed(3));
restore(JSON.parse(mid));
let amount=JSON.stringify(G.stock),partner=G.people[chosenId],leader=G.people[partner.relay.mason];
expect(cancelOrder(leader),'cancel');
expect(!relaySite(partner),'release');
step(tick);expect(!partner.relay,'stop');
expect(JSON.stringify(G.stock)===amount,'no duplicate stock');
console.log('PASS cancellation during relay leaves delivered batch on site');
restore(JSON.parse(mid));
const saved=G.people[chosenId];
raiseAlarm(true);signal(4);step(tick);
expect(!saved.relay&&saved.goal==='Укрывается дома','shelter over helping');
console.log('PASS evacuate with no parcel duplication');
restore(JSON.parse(mid));let expected;
for(let i=0;i<2;i++){
 restore(JSON.parse(mid));G.r.cam=i?G.r.x:siteX(11);
 for(let j=0;j<240;j++)step(tick);
 let trace=JSON.stringify([G.teamwork,G.stock,G.people,G.plots]);
 if(i)expect(trace===expected,'camera dependence');else expected=trace
}
console.log('PASS off-camera worker parity')
}`;
vm.runInNewContext(src+check,{make:createCanvas,document,console,data:JSON.parse(fs.readFileSync('/tmp/jstate-3.json')),save:(a,i)=>fs.writeFileSync('/tmp/handoff-'+i+'.png',a.toBuffer('image/png'))})
