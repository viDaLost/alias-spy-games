import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8');
const prep=read('qa/road.mjs').split('const prep=`')[1].split('`;')[0];
const code=['camp','stories','strategy','chains','caravan','settlement','hearth'].map(f=>read('src/'+f+'.js')).join('\n')+prep
+read('src/village.js').split('const targets=')[0]+read('src/roadUI.js')+'\nupdateRoad=()=>{};\n'+read('qa/hearth-player.js');
vm.runInNewContext(code,{console,assert},{timeout:120000})
