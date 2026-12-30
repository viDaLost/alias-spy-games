const fs=require('fs'),vm=require('vm');
const read=f=>fs.readFileSync(f,'utf8');
let src=['math','pixel','mount','data','city','life','guide'].map(f=>read('src/'+f+'.js')).join('\n');
const code=src+'\nW=552;'+read('qa/play.js')+'\n'+read('qa/check.js');
vm.runInNewContext(code,{console})
