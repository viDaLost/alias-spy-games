import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8');
const test=`
(()=>{
 autoKey='qa.rider.measure.';
 startRoad(70201);storm(0,1);G.stage='ride';
 let next=0,report=[],timer,frames=0,painted=0;
 const drawOriginal=drawRider;
 drawRider=()=>{drawOriginal();painted++};
 function scene(mode){
 if(mode===0){ridge().mode='first';driveTo(-185)}
 if(mode===1){newSun(3);driveTo(920)}
 if(mode===2){newSun(10);ridge().x=-502;ridge().cam=-502;ridge().lvl.left=2;launchGale()}
 if(mode===3){newSun(8);roadDusk();roadAnswer(1);driveTo(925)}
 timer=performance.now();frames=0;painted=0;setTimeout(nextScene,4400)
 }
 function meter(){
 frames++;requestAnimationFrame(meter)
 }
 function nextScene(){
 let t=performance.now();
 report.push((1000*frames/(t-timer)).toFixed(1)+' raf / '+(1000*painted/(t-timer)).toFixed(1)+' draws');
 if(++next<4)scene(next);else{document.title='FPS · '+report.join(' · ');show('menu')}
 }
 requestAnimationFrame(meter);scene(0)
})();`;
fs.writeFileSync('build/rider-fps.html',html.replace('</body>',()=>'<script>'+test+'</script></body>'));
fs.writeFileSync('build/phone-speed.html',fs.readFileSync('build/try.html','utf8').replace('src="./"','src="rider-fps.html"')+'<script>let h=setInterval(()=>{let t=document.querySelector("iframe").contentDocument.title;if(t.startsWith("FPS")){document.title=t;clearInterval(h)}},400)</script>');
