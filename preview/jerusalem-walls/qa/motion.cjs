// Sample the same drive input in the baseline and current simulation.
const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
let b=createCanvas(1242,810),o=b.getContext('2d');o.imageSmoothingEnabled=false;
o.fillStyle='#101328';o.fillRect(0,0,b.width,b.height);
o.fillStyle='#ffe19b';o.font='bold 22px DejaVu Sans';
o.fillText('I  —  Золотые ворота       II  —  Кедровый двор        •        Разворот после 1,20 с',20,35);
let instants=[0,25,48,65,72,79,81,83,86,88,90,92];
for(let col of [0,1]){
 let dir=col?'':process.argv[2]||'/tmp/before/';
 const src=['math','pixel','people','mount','valley',...(col?['cedars','costume']:[]),'street','data','city','life','guide','world'].map(k=>fs.readFileSync(dir+'src/'+k+'.js','utf8')).join('\n')+'\nObject.assign(valleySheets,document.valley);\n';
 let ctx=createCanvas(544,264).getContext('2d');
 vm.runInNewContext(src+`
 fresh(false);G.hour=10;G.r.dir=1;G.r.x=-1560;G.r.cam=-1560;W=544;H=264;
 for(let f=0;f<=276;f++){
 if(f){drive=f>145?0:f>72?-1:1;step(1/60)}
 if(instants.includes(f)){
 paint(ctx,544,264);sample(ctx.canvas,f,272+round(G.r.x)-round(G.r.cam),Y+14,round(G.r.v),round(G.r.x-G.r.cam))
 }
 }`,{ctx,document,instants,sample:(img,f,x,y,v,d)=>{
 let i=instants.indexOf(f),left=8+205*(i%6),top=50+378*Math.floor(i/6)+186*col;
 o.drawImage(img,x-49,y-74,100,79,left,top,200,158);o.fillStyle=col?'#feeaa5':'#adb3c6';o.font='15px DejaVu Sans';o.fillText((col?'II':'I')+'   '+(f/60).toFixed(2)+'c   v '+v+'   Δ '+d,left+2,top+176)
 }});
}
fs.writeFileSync('/tmp/ride.png',b.toBuffer('image/png'))
