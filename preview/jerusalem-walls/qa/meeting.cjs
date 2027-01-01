const vm=require('vm'),fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
const src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const demo=`
Object.assign(valleySheets,document.valley); W=384;H=177;
let ctx=make(W,H).getContext('2d');const expect=(v,t)=>{if(!v)throw Error(t)};
restore(data);
for(let f=0;f<450&&!G.shared;f++){
 if(f%24===0&&G.r.aim==null&&!G.task)doOrder(command());
 step(1/60)
}
expect(G.table&&G.gifts===1,'table');
let bread=G.stock.bread;share();expect(G.stock.bread===bread&&G.gifts===1,'only once');
let id=G.table.guests.find(i=>G.people[i].role==='free');
watchSeat={id,camera:G.people[id].x};followView(1);
for(let f=0;f<730;f++){
 if(f===68||f===262)restore(G);
 step(1/60);followView(1/60);
 if([12,90,234,440].includes(f)){paint(ctx,W,H);save(ctx.canvas,f)}
 if(f===408){
  expect(new Set(G.table.met).size===G.table.guests.length&&G.table.met.length===G.table.guests.length,'seated once');
  expect(Object.keys(observer().links).length>0,'talk')
 }
}
expect(G.stock.bread===bread&&!G.table&&G.people.every(a=>a.act!=='dine'),'finished');
console.log('PASS family table, one debit, seats, bonds and two reloads')
`;
vm.runInNewContext(src+demo,{make:createCanvas,document,console,data:JSON.parse(fs.readFileSync('/tmp/jstate-6.json')),save:(a,i)=>fs.writeFileSync('/tmp/table7-'+i+'.png',a.toBuffer('image/png'))})
