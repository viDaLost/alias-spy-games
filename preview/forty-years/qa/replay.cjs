// Optional offline renderer. npm install @napi-rs/canvas. Outputs 464 x 232 RGBA at 25 fps.
const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const read=f=>fs.readFileSync(f,'utf8');
const prep=read('qa/road.mjs').split('const prep=`')[1].split('`;')[0]
 .replace('W=650,H=300,','').replace('document={addEventListener(){}}','document={addEventListener(){},querySelector(){return createCanvas(464,232)},createElement(){return createCanvas(1,1)}}');
const footage=`
W=464;H=232;const prefs={reduce:false,pins:true};updateRoad=()=>{};
let count=0,last='',sample=0,focus='';
const capture=createCanvas(W,H).getContext('2d');
function shoot(){
 let r=ridge(),d=day();
 let scene=focus|| (r.mode==='first'?'Ночная буря':r.mode==='welcome'?'Синяя ткань для Яира':
 d===1&&r.mode==='day'&&r.sec<=3?'Манна на песке':
 d===1&&r.mode==='day'&&r.jobs.length&&r.jobs[0].id==='left'?'Мастер идёт к западному щиту':
 d===1&&r.mode==='storm'?'Первый ветер':
 d===3&&F().lost&&Math.abs(r.x-r.kidX)<330?'По следам козлёнка':
 d===6&&r.mode==='day'&&r.sec<3?'Запас на два дня':
 r.mode==='road'?'Путь к Дофке':
 d===10&&r.mode==='storm'?'Последняя буря':
 d===10&&r.mode==='night'?'Возвращение к очагу':'');
 if(last!==scene){last=scene;sample=0}
 if(!scene||scene==='skip')return;
 let skip=r.mode==='storm'&&d===1?80:r.mode==='storm'&&d===10?50:r.mode==='welcome'?30:0;
 if(++sample<=skip||sample>skip+(r.mode==='road'?105:r.mode==='storm'&&d===10?165:85))return;
 drawRider();
 let text=scene;capture.drawImage(canvas,0,0);
 capture.save();capture.textAlign='center';capture.font='bold 11px DejaVu Sans';capture.fillStyle='#ffdc8a';capture.fillText(r.mode==='final'?'Спустя 24 года':d?'День '+d+' / 10':'Сорок лет в пустыне',232,21);capture.fillStyle='#fff4d2';capture.font='13px DejaVu Sans';capture.fillText(text,232,215);capture.restore();
 push(capture.getImageData(0,0,W,H).data);
 if(sample===skip+1)console.error(count/25,scene);
 count++;
}
`;
const cuts=`
function closeups(){
 let r=ridge();
 function roll(t,caption='skip'){
 focus=caption;
 for(let j=0;j<t*25;j++){G.time+=.04;rideStep(.04);if(focus!=='skip')shoot()}
 }
 startRoad(5379);storm(0,1);newSun(1);r=ridge();
 driveTo(-502);roll(3);for(let i=0;i<2;i++)payRoad('left',roadBuild('left'));roll(10);
 selectWork('spindle');roll(7);placeWork();placeWork();
 roll(3);roll(3.3,'У прядильной рамы');roll(12);
 newSun(2);roll(2);roll(3.2,'Махла ждёт ученицу');
 goOut('ford');roll(14);roll(3.1,'Следы воды под галькой');
 goOut('gate');roll(5);roll(2.6,'Голос за аркой');
 if(!nearRoad(-1610))throw Error('gate');farActions('gate')[0].call();leadTraveller();roll(3.2,'Вместе до шатра Яира');roll(18);
 newSun(3);goOut('palm');roll(8.7);roll(3.2,'Финики в тени скал');
 focus='';
}
`;
const code=['camp','stories','strategy','chains','caravan','settlement','hearth'].map(f=>read('src/'+f+'.js')).join('\n')+prep
 +read('src/roadUI.js')+'\n'+read('src/world.js').split('let touches=')[0]+read('src/village.js')+'\n'+read('src/ridgeArt.js')+'\n'+read('src/hearthArt.js')+'\n'
 +footage+cuts+read('qa/ride-player.js').replace('rideStep(.04)','rideStep(.04);shoot()')+'\nconsole.error(playRide(1723909,0,false,"explore"));closeups();console.error(count/25)';
const finalScene=code.split('console.error(playRide')[0].replace('rideStep(.04);shoot()', 'rideStep(.04)')+`
console.error(playRide(1723909,0,false,'build',false,2));
focus=ending();roadFade=null;
for(let i=0;i<85;i++){G.time+=.04;shoot()}
`;
const checkScenes=code.split('console.error(playRide')[0]+`
startRoad(55201);storm(0,1);newSun(10);G.phase=2;ridge().mode='final';ridge().cam=0;
for(let id of Object.keys(familyLegacy)){
 inheritedStory=()=>id;page='campTalk';temp={id:'final'};rideTalk();drawRider();G.time+=.32;drawRider();console.error('PASS',id,ending())
}
`;
const output=process.argv.includes('--check')?checkScenes:process.argv.includes('--ending')?finalScene:code;
vm.runInNewContext(output,{console,createCanvas,push:buf=>{let b=Buffer.from(buf);for(let n=0;n<b.length;)n+=fs.writeSync(1,b,n,b.length-n)}})

