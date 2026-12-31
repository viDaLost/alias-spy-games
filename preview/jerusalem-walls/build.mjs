import fs from 'node:fs';
const read=f=>fs.readFileSync('src/'+f,'utf8');
const parts=['math','pixel','people','mount','valley','street','data','city','life','guide','world','acoustics','book','ui'];
const images=Object.fromEntries(['street','ridge','shops','riders','hammer','grove','family'].map(k=>[k,'data:image/webp;base64,'+fs.readFileSync('assets/'+k+'.webp').toString('base64')]));
const js=parts.map(f=>read(f+'.js')).join('\n').replace('/*SHEETS*/{}',()=>JSON.stringify(images));
new Function(js);
const html=read('index.html').replace('/*JS*/',()=>js).replace('/*CSS*/',()=>read('style.css')).replace('@@SONG@@','data:audio/mpeg;base64,'+fs.readFileSync('assets/towers.mp3').toString('base64'));
fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/index.html',html);

