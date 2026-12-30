import fs from 'node:fs';
const read=f=>fs.readFileSync('src/'+f,'utf8');
const parts=['math','pixel','people','mount','street','data','city','life','guide','world','acoustics','book','ui'];
const js=parts.map(f=>read(f+'.js')).join('\n');
new Function(js);
const html=read('index.html').replace('/*JS*/',()=>js).replace('/*CSS*/',()=>read('style.css')).replace('@@SONG@@','data:audio/mpeg;base64,'+fs.readFileSync('assets/towers.mp3').toString('base64'));
fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/index.html',html);

