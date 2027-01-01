const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
let w=768,h=354;
let out=createCanvas(2*w+8,3*h+60),ct=out.getContext('2d');ct.fillStyle='#15182d';ct.fillRect(0,0,out.width,out.height);
for(let col of [0,1]){
 let dir=col?'':process.argv[2]||'/tmp/before/';
 const src=['math','pixel','people','mount','valley',...(col?['cedars','costume']:[]),'street','data','city','life','guide','world'].map(k=>fs.readFileSync(dir+'src/'+k+'.js','utf8')).join('\n')+'\nObject.assign(valleySheets,document.valley);\n';
 ct.fillStyle='#ffeead';ct.font='bold 20px DejaVu Sans';ct.fillText(col?'II    ·    Кедровый двор':'I    ·    Золотые ворота',col*(w+8)+20,30);
 let cw=w,ch=h;let ctx=createCanvas(cw,ch).getContext('2d');ct.imageSmoothingEnabled=false;
 vm.runInNewContext(src+`
 for(let [i,t] of [5,16,20].entries()){
 restore(saves[i]);G.hour=[10.5,15,17.65][i];G.parade=0;
 if(i===0){for(let j=0;j<152;j++)step(1/60);G.r.x=-864;G.r.cam=-921;for(let a of G.people)a.until=0}
 if(i===1){G.r.x=G.r.cam=2030}
 if(i===2){G.r.x=G.r.cam=22}
 if(!i){let detail=make(384,177).getContext('2d');paint(detail,384,177);save(detail.canvas,i)}
 else{paint(ctx,w,h);save(ctx.canvas,i)}
 }`,{make:createCanvas,saves:[5,16,20].map(i=>JSON.parse(fs.readFileSync('/tmp/jstate-'+i+'.json'))),ctx,document,w:cw,h:ch,save:(a,i)=>{ct.drawImage(a,col*(w+8),44+i*(h+6),w,h);fs.writeFileSync('/tmp/view'+col+i+'.png',a.toBuffer('image/png'))}});
}
fs.writeFileSync('/tmp/pair.png',out.toBuffer('image/png'))
