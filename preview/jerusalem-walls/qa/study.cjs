// Generate a local, frame-by-frame study at the actual 60 Hz simulation ticks.
// argv[2] is a checkout of 9272341's preview/jerusalem-walls directory.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
const document={createElement:()=>createCanvas(1,1)};
require('./photos.cjs')(document);
const w=120,h=84,count=480;
const tracks=[],meta=[];
for (let edition of [0,1]){
 const root=edition?'.':process.argv[2]||'../arches';
 const src=['math','pixel','people','mount','valley',...(edition?['cedars','costume']:[]),'street','data','city','life','guide','world'].map(k=>fs.readFileSync(path.join(root,'src',k+'.js'),'utf8')).join('\n');
 const strip=createCanvas(24*w,20*h),sheet=strip.getContext('2d');
 const frame=createCanvas(w,h),pencil=frame.getContext('2d');
 pencil.imageSmoothingEnabled=false;
 const capture=(n,x,v,code,feet)=>{
  sheet.drawImage(frame,(n%24)*w,Math.floor(n/24)*h);
  if(edition)meta.push([Math.round(x),Math.round(v),code,feet])
 };
 vm.runInNewContext(src+`
 Object.assign(valleySheets,document.valley);
 fresh(false);G.hour=10;G.families=1;G.r.dir=1;G.r.x=-1900;G.r.cam=-1900;W=544;H=264;
 c=pencil;light=1;sun=.3;
 for(let f=0;f<total;f++){
  drive=f===0?0:f<180?1:f<276?-1:0;
  if(f)step(1/60);
  T=G.time;let r=G.r;
  c.clearRect(0,0,120,84);
  donkey(r,60,74);
  let pose=r.graze>.2?'graze':r.clip||'rest';
  capture(f,r.x+1900,r.actual||0,pose,r.feet?.map(a=>a.air?0:1)||[1,1,1,1])
 }`,{document,total:count,pencil,capture});
 tracks.push(strip.toDataURL('image/png'))
}
const html=fs.readFileSync('qa/study.html','utf8').replace('/*@data*/',()=>JSON.stringify({tracks,meta}));
fs.writeFileSync('build/Cedars-Study.html',html);
let last='',list=[];
for(let i=0;i<meta.length;i++)if(last!==meta[i][2])list.push([i,last=meta[i][2]]);
if(meta.length!==count)throw Error('Missing frames');
console.log('Study',html.length,list);
