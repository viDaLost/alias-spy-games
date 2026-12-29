import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(f,'utf8');
const prep=read('qa/road.mjs').split('const prep=`')[1].split('`;')[0];
const code=['camp','stories','strategy','chains','caravan','settlement','hearth'].map(f=>read('src/'+f+'.js')).join('\n')+prep
+read('src/village.js').split('const targets=')[0]+read('src/roadUI.js')+'\nupdateRoad=()=>{};\n'+read('qa/ride-player.js')+`
for(let i=0;i<16;i++){
 let pass=playRide(1723909,0,false,'build',false,i);
 console.log('PASS',i,pass.days,pass.tent,hearth().done,pass.loss,pass.ending)
}`;
vm.runInNewContext(code,{console},{timeout:190000});
