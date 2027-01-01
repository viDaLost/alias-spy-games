// Decode the very same indexed textures as the HTML file into the test canvas.
const {PNG}=require('pngjs'),{createCanvas,ImageData}=require('@napi-rs/canvas');
module.exports=function photos(document){
 document.valley={};
 for(let k of ['street','ridge','shops','riders','hammer','grove','family','hands','quarter','workyards','pivot','jennet','courts','ashes']){
  let raw=require('child_process').execFileSync('convert',['assets/'+k+'.webp','png32:-'],{maxBuffer:8000000});
  let {data,width,height}=PNG.sync.read(raw),p=createCanvas(width,height);
  p.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0);
  document.valley[k]=p
 }
 for(let name of ['district','hills','actors']){
  const file='assets/'+name+'.png';if(!require('fs').existsSync(file))continue;
  const {data,width,height}=PNG.sync.read(require('fs').readFileSync(file));
  let p=createCanvas(width,height);
  p.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data),width,height),0,0);
  document[name]=p
 }
}
