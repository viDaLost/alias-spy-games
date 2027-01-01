// Sample the renderer during a full path driven entirely by gameplay commands.
// node qa/film.cjs | ffmpeg -f rawvideo -video_size 768x354 -framerate 25 -pixel_format rgba -i - ...
const fs=require('node:fs'),vm=require('node:vm'),{createCanvas}=require('@napi-rs/canvas');
const read=f=>fs.readFileSync(f,'utf8');
const document={createElement(){return createCanvas(1,1)}};
require('./photos.cjs')(document);
const src=['math','pixel','people','mount','valley','cedars','costume','street','data','city','life','guide','world','acoustics'].map(k=>read('src/'+k+'.js')).join('\n')+'\nObject.assign(valleySheets,document.valley);\n'+'\n'+read('qa/play.js');
let motion=process.argv.includes('--ride'),n=0,part=Number(process.env.REEL||0);
const pcm=fs.openSync(motion?'/tmp/gait.pcm':'/tmp/lantern.pcm',part>1?'a':'w');
function pushAudio(data){fs.writeSync(pcm,Buffer.from(data.buffer))}
function push(data){
 let b=Buffer.from(data);for(let i=0;i<b.length;)i+=fs.writeSync(1,b,i,b.length-i);n++
}
function state(tag,json){fs.writeFileSync('/tmp/jstate-'+tag+'.json',json)}
function log(...args){console.error(...args)}
vm.runInNewContext(src+'\n'+read('qa/movie.js'),{motion,part,take:n=>JSON.parse(read('/tmp/jstate-'+n+'.json')),createCanvas,document,console:{log,error:log},push,state,pushAudio,short:process.argv.includes('--states')});
fs.closeSync(pcm);log(n+' frames / '+n/(motion?60:25)+' seconds')
