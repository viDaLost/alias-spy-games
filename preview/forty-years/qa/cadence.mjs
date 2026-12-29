import fs from 'node:fs';
const html=fs.readFileSync('build/index.html','utf8');
const sampler=`
(()=>{
 let mode=0,n=0,t0=0,rows=[],cost=0,worst=0,hidden=0,upd=updateRoad;
 autoKey='qa.cadence.';
 function cycle(t){
  if(!t0)t0=t;else n++;
  if(document.hidden)hidden++;
  let start=performance.now();
  if(mode===2||mode===4||mode===5){G.time+=.033;rideStep(.033)}
  if(mode===3||mode===4||mode===5){drawRider()}
  if(mode===6){ctx.fillStyle='orange';ctx.fillRect(n,8,7,5)}
  let dt=performance.now()-start;cost+=dt;worst=Math.max(worst,dt);
  if(t-t0>=2600){
   rows.push(['заставка','пауза','логика','вид сбоку','движение','интерфейс','квадрат'][mode]+' '+(n*1000/(t-t0)).toFixed(1)+' fps, '+(cost/n).toFixed(1)+' мс, макс '+worst.toFixed(1));
   mode++;
   if(mode===1){startRoad(7346);storm(0,1);newSun(2);driveTo(920);updateRoad=()=>{}}
   if(mode===5){updateRoad=upd;driveTo(-890)}
   if(mode===6){hud.innerHTML=''}
   if(mode===7){document.title='OK '+hidden+' / '+rows.join(' / ');document.body.appendChild(document.createElement('output')).textContent=document.title;return}
   cost=0;n=0;worst=0;t0=0
  }
  requestAnimationFrame(cycle);
 }
 requestAnimationFrame(cycle)
})();`;
let data=html.replaceAll('requestAnimationFrame(tick)','').replace(';guardFrames();',';').replace('</body>',()=>'<script>'+sampler+'</script></body>');
fs.writeFileSync('build/cadence.html',data);
