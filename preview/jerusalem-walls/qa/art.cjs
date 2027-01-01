const fs=require('fs'),vm=require('vm'),{createCanvas:create}=require('@napi-rs/canvas');
const document={createElement:()=>create(1,1)};
require('./photos.cjs')(document);
const png=(b,k)=>fs.writeFileSync('/tmp/'+k+'.png',b.toBuffer('image/png'));
const read=f=>fs.readFileSync('src/'+f+'.js','utf8');
vm.runInNewContext(['math','pixel','people','mount','valley','cedars','costume','street','data'].map(read).join('\n')+'\nObject.assign(valleySheets,document.valley);\n'+'\nlet G={era:1};'+fs.readFileSync('qa/street.js','utf8'),{document,create,png,console});
