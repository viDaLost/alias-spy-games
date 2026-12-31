const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
let w=768,h=354;
let out=createCanvas(2*w+8,3*h+60),ct=out.getContext('2d');ct.fillStyle='#15182d';ct.fillRect(0,0,out.width,out.height);
for(let col of [0,1]){
 let dir=col?'':process.argv[2]||'/tmp/before/';
 const src=['math','pixel','people','mount','valley','street','data','city','life','guide','world'].map(k=>fs.readFileSync(dir+'src/'+k+'.js','utf8')).join('\n')+'\nObject.assign(valleySheets,document.valley);\n';
 ct.fillStyle='#ffeead';ct.font='bold 20px DejaVu Sans';ct.fillText(col?'II    ·    Золотые ворота':'I    ·    Ворота Долины',col*(w+8)+20,30);
 let cw=w,ch=h;let ctx=createCanvas(cw,ch).getContext('2d');ct.imageSmoothingEnabled=false;
 vm.runInNewContext(src+`
 for(let [i,t] of [2,11,19].entries()){
 restore(saves[i]);G.hour=[7.8,20,17.65][i];G.parade=0;
 if(i===1){G.r.x=-1080;G.r.cam=-1135}
 if(i===2){G.r.x=-980;G.r.cam=-970}
 paint(ctx,w,h);save(ctx.canvas,i);
 }`,{saves:[2,11,19].map(i=>JSON.parse(fs.readFileSync('/tmp/jstate-'+i+'.json'))),ctx,document,w:cw,h:ch,save:(a,i)=>{ct.drawImage(a,col*(w+8),44+i*(h+6),w,h);fs.writeFileSync('/tmp/view'+col+i+'.png',a.toBuffer('image/png'))}});
}
fs.writeFileSync('/tmp/pair.png',out.toBuffer('image/png'))
