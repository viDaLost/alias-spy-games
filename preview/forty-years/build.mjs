import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
const parts=['camp','stories','strategy','chains','world','ui','activities','journey','village','develop','lessons','tale','playfield','caravan','settlement','hearth','ridgeArt','hearthArt','roadUI','hearthUI','runtime'];
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('assets/'+name).toString('base64');
const html=read('src/index.html').replace('/*JS*/',()=>parts.map(x=>read('src/'+x+'.js')).join('\n')).replace('/*CSS*/',()=>read('src/style.css')+'\n'+read('src/tale.css')+'\n'+read('src/road.css')+'\n'+read('src/hearth.css'));
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('build/index.html',html.replace('@@SONG@@',data('dawn.mp3','audio/mpeg')).replace('@@COVER@@',data('cover.webp','image/webp')));

