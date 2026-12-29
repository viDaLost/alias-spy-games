// Optional offline renderer. npm install @napi-rs/canvas. Outputs 464 x 232 RGBA at 25 fps.
const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const read=f=>fs.readFileSync(f,'utf8');
const prep=read('qa/road.mjs').split('const prep=`')[1].split('`;')[0]
 .replace('W=650,H=300,','').replace('document={addEventListener(){}}','document={addEventListener(){},querySelector(){return createCanvas(464,232)},createElement(){return createCanvas(1,1)}}');
const footage=`
W=464;H=232;const prefs={reduce:false,pins:true};updateRoad=()=>{};
let count=0,last='',sample=0;
function shoot(){
 let r=ridge(),d=day();
 let scene=r.mode==='first'?'Ночная буря':r.mode==='welcome'?'Синяя ткань для Яира':
 d===1&&r.mode==='day'&&r.sec<=3?'Манна на песке':
 d===1&&r.mode==='day'&&r.jobs.length&&r.jobs[0].id==='left'?'Мастер идёт к западному щиту':
 d===1&&r.mode==='storm'?'Первый ветер':
 d===3&&F().lost&&Math.abs(r.x-r.kidX)<330?'По следам козлёнка':
 d===6&&r.mode==='day'&&r.sec<3?'Запас на два дня':
 r.mode==='road'?'Путь к Дофке':
 d===10&&r.mode==='storm'?'Последняя буря':
 d===10&&r.mode==='night'?'Возвращение к очагу':'';
 if(last!==scene){last=scene;sample=0}
 if(!scene)return;
 let skip=r.mode==='storm'&&d===1?80:r.mode==='storm'&&d===10?50:r.mode==='welcome'?30:0;
 if(++sample<=skip||sample>skip+(r.mode==='road'?105:r.mode==='storm'&&d===10?165:85))return;
 drawRider();
 let text=scene;
 ctx.save();ctx.textAlign='center';ctx.font='bold 11px DejaVu Sans';ctx.fillStyle='#ffdc8a';ctx.fillText(d?'День '+d+' / 10':'Сорок лет в пустыне',232,21);ctx.fillStyle='#fff4d2';ctx.font='13px DejaVu Sans';ctx.fillText(text,232,215);ctx.restore();
 push(ctx.getImageData(0,0,W,H).data);
 if(sample===skip+1)console.error(count/25,scene);
 count++;
}
`;
const code=['camp','stories','strategy','chains','caravan'].map(f=>read('src/'+f+'.js')).join('\n')+prep
 +read('src/roadUI.js')+'\n'+read('src/world.js').split('let touches=')[0]+read('src/village.js')+'\n'+read('src/ridgeArt.js')+'\n'
 +footage+read('qa/ride-player.js').replace('rideStep(.04)','rideStep(.04);shoot()')+'\nconsole.error(playRide(1723909,0,false,"explore"))';
vm.runInNewContext(code,{console,createCanvas,push:buf=>{let b=Buffer.from(buf);for(let n=0;n<b.length;)n+=fs.writeSync(1,b,n,b.length-n)}})

