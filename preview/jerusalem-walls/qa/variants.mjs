import fs from 'node:fs';
let bench=fs.readFileSync('build/bench.html','utf8');
let variant=bench.replace("ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})","surface=document.createElement('canvas'),outCtx=canvas.getContext('2d',{alpha:false,desynchronized:true}),ctx=surface.getContext('2d',{alpha:false,willReadFrequently:true})").replace("canvas.width=W;canvas.height=H;","canvas.width=surface.width=W;canvas.height=surface.height=H;").replaceAll("paint(ctx,W,H);","paint(ctx,W,H);outCtx.drawImage(surface,0,0);").replace("#world{image-rendering:pixelated;","#world{will-change:transform;image-rendering:pixelated;");
let profile=fs.readFileSync('build/profile.html','utf8');
fs.writeFileSync('build/variant.html',variant);
fs.writeFileSync('build/dual.html',profile.replace("bench.html","variant.html"));
let control=bench.replace('lastNative=t;if(ix)advance(t);', "lastNative=t;if(ix){ctx.fillStyle=ms.length%2?'#fff39c':'#eed6a4';ctx.fillRect(0,0,W,H);ctx.drawImage(canvas,0,0)}").replace('ix?6000:3500','ix?2800:2000');
fs.writeFileSync('build/simple.html',control);
fs.writeFileSync('build/base.html',profile.replace('bench.html','simple.html'));
