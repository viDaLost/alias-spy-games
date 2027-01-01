const vm=require('vm'),fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
let w=+process.argv[2]||768,h=+process.argv[3]||354;
let dir=process.argv[4]||'',read=f=>fs.readFileSync(dir+'src/'+f+'.js','utf8');
let src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world'].map(read).join('\n')+'\nObject.assign(valleySheets,document.valley);\n';
let states=[1,2,5,8,11,15,16,19,20].map(i=>JSON.parse(fs.readFileSync('/tmp/jstate-'+i+'.json','utf8')));
let ctx=createCanvas(w,h).getContext('2d');vm.runInNewContext(src+`
for(let i=0;i<states.length;i++){
 restore(states[i]); if(i===0)fresh();
 if(i===3){G.r.x=G.r.cam=-577}
 if(i===4){G.r.x=G.r.cam=-1082}
 if(i===5){G.r.x=G.r.cam=-1460;G.hour=17.7}
 if(i===6){G.r.x=G.r.cam=2030;G.hour=14.1}
 if(i===7){G.r.x=G.r.cam=-894;G.hour=17.45}
 if(i===8)G.parade=9;
 paint(ctx,w,h);save(i)
}`,{ctx,w,h,document,states,save:i=>fs.writeFileSync('/tmp/'+(dir?'old':'v')+i+'.png',ctx.canvas.toBuffer('image/png'))})
