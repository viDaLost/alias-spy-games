const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const read=f=>fs.readFileSync(f,'utf8');
const document={createElement(){return createCanvas(1,1)}};
require('./photos.cjs')(document);
const src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world'].map(k=>read('src/'+k+'.js')).join('\n')+'\nObject.assign(valleySheets,document.valley);\n';
vm.runInNewContext(src+`
let tests=0;
for(let [w,h] of [[557,262],[228,492],[698,242]]){
 let ctx=createCanvas(w,h).getContext('2d');W=w;H=h;
 for(let mode=0;mode<2;mode++){
 fresh();
 if(mode){G.era=1;G.level=7;G.walls.forEach(z=>z.l=1);G.plots.forEach(z=>{if(z.t)z.l=1});G.free=true;G.families=4}
 for(let dir of [1,-1]){
 let dest=dir>0?roadMax:roadMin;
 drive=dir;
 for(let j=0;j<1250;j++){
 step(.04);
 if(j%80===0)paint(ctx,w,h)
 }
 if(G.r.v!==0||G.r.x!==dest||Math.abs(G.r.x-G.r.cam)>w/2-39)throw Error('limit '+JSON.stringify(G.r));
 restore(G);
 for(let hr of [6,12,17.6,22]){G.hour=hr;paint(ctx,w,h);let px=ctx.getImageData(0,0,w,h).data;
 let col=new Set();for(let j=0;j<px.length;j+=64)col.add(px[j]);if(col.size<20)throw Error('empty');tests++}
 go(0);for(let z=0;z<80;z++)step(.04);
 if(Math.abs(dest-G.r.x)<270)throw Error('stuck')
 }
 }
}
console.log('PASS',tests,'edge frames plus round trips');
`,{console,document,createCanvas})
