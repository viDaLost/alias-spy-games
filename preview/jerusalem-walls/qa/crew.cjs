const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
const src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const demo=`
Object.assign(valleySheets,document.valley);fresh(false);G.hour=9;light=1;sun=.45;
const kinds=Object.keys(uniform),acts=['bend','bend','pass','weave','hammer','hammer','hammer','pass','idle','idle','brace','hammer'];
let ctx=make(6*72,4*60).getContext('2d');c=ctx;c.imageSmoothingEnabled=false;
for(let section=0;section<4;section++){
 let yy=section*60+52;
 band(0,yy-52,432,60,'#6d4741','#ce895c','#ffc971');
 rect(0,yy,432,8,'#87524b');rect(0,yy,432,2,'#aa6549');
 for(let i=0;i<6;i++){
  let id=i+6*(section%2),x=31+i*72;
  let a={i:id,x,dir:1,v:61,stride:8+id*11,age:32,moving:section<2,role:kinds[id],face:id,act:acts[id],pack:id===8?'stone':id===9?'food':'',task:{type:kinds[id],phase:1},color:paints[id%7]};
  T=(7+(id===1?.71:id===4?.54:id===5?.22:id===11?.37:.47)-id*.379)/(.92+.045*(id%4));
  if(id===9)guildPerson({...a,pack:'grain'},x,yy,a.act);
  else citizen(a,x,yy);
 }
}
save(ctx.canvas)
`;
vm.runInNewContext(src+demo,{make:createCanvas,document,save:a=>{
 const final=createCanvas(a.width*3,a.height*3),ctx=final.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(a,0,0,final.width,final.height);
 fs.writeFileSync('/tmp/crew7.png',final.toBuffer('image/png'))
}})
