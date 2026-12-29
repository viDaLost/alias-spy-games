import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8');
let src=html.replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:">`).replace('</body>',()=>'<script>'+fs.readFileSync('qa/player.js','utf8')+'</script></body>');
fs.writeFileSync('build/test.html',src);
fs.writeFileSync('build/mobile.html',`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#222}iframe{display:block;border:none}</style><iframe src="test.html?run=0" width="844" height="390"></iframe><iframe src="test.html?run=4" width="390" height="844"></iframe><iframe src="test.html?run=3" width="667" height="375"></iframe>`);

fs.writeFileSync('build/batch.html','<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;border:none}</style>'+[[844,390],[740,360],[932,430],[667,375],[390,844]].map(([w,h],i)=>'<iframe width="'+w+'" height="'+h+'" src="test.html?run='+i+'"></iframe>').join(''));
fs.writeFileSync('build/perf.html',html.replace('</body>',`<script>autoKey='forty.qa.perf.';start(54641);setInterval(()=>document.title='FPS '+measured.toFixed(1)+' @ '+innerWidth+'x'+innerHeight,2200)</script></body>`));
fs.writeFileSync('build/capture.html',`<!doctype html><style>body{margin:0;background:#111}iframe{display:block;border:none}</style><iframe src="./test.html?run=0&slow=130" width="1024" height="576"></iframe>`)
fs.writeFileSync('build/restore.html',html.replace('</body>',()=>'<script>'+fs.readFileSync('qa/resume.js','utf8')+'</script></body>'));
