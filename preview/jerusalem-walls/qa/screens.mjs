import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8').replace('jerusalem.walls.v1.', 'jerusalem.qa.v1.');
const frame=(file,w,h)=>'<body style="margin:0"><iframe width="'+w+'" height="'+h+'" style="border:0" src="'+file+'"></iframe>';
for(let i=1;i<=15;i++){
 let data=fs.readFileSync('/tmp/jstate-'+i+'.json','utf8');
 fs.writeFileSync('build/stage'+i+'.html',html.replace('</script>',()=>';music=false;begin('+data+');</script>'));
 fs.writeFileSync('build/phone'+i+'.html',frame('stage'+i+'.html',844,390))
}
fs.writeFileSync('build/mobile.html',frame('index.html',667,320));
fs.writeFileSync('build/portrait.html',frame('index.html',375,715));
let perf=`
music=false;begin(${fs.readFileSync('/tmp/jstate-14.json','utf8')});
G.r.x=-835;G.r.cam=-835;
for(let i=0;i<8;i++)personIn(-950+i*36,i%2?'free':'guard',1);
let timer=performance.now(),p0=painted;
setTimeout(()=>{let fps=(painted-p0)*1000/(performance.now()-timer);document.title='18 жителей • '+fps.toFixed(1)+' fps';openTab('pause')},9000)
`;
fs.writeFileSync('build/perf.html',html.replace('</script>',()=>perf+'</script>'));
fs.writeFileSync('build/test.html',html.replace('resize();cover();requestAnimationFrame(tick);recoverFrames()',()=> 'resize();'+fs.readFileSync('qa/browser.js','utf8')));
