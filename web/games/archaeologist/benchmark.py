from browser import *
data={"browser":browser.version,"viewport":p.viewport_size,"source":p.url.split('/')[-1]}
data["navigationMs"]=p.evaluate("performance.getEntriesByType('navigation')[0]?.loadEventEnd")
for n in [7,20]:
 data[str(n)]=p.evaluate("""async n=>{
 let gen=[],partial=[],draw=[],times=[],intervals=[];
 let stats=a=>{a.sort((a,b)=>a-b);return {medianMs:+a[Math.floor(a.length/2)].toFixed(2),p95Ms:+a[Math.floor(a.length*.95)].toFixed(2)}}
 for(let i=0;i<100;i++){let start=performance.now();game=generate(i*45321+113,i%30,i%3,n,1);gen.push(performance.now()-start)}
 field()
 for(let i=0;i<28;i++){let t=performance.now();base=null;paint();draw.push(performance.now()-t)}
 for(let i=0;i<100;i++){let t=performance.now();base=terrain(game,base,i%(n*n));paint();partial.push(performance.now()-t)}
 await new Promise(resolve=>{const frame=now=>{
 if(times.length)intervals.push(now-times.at(-1));times.push(now);
 cam.z=1.6+.58*Math.sin(times.length/17);cam.x=Math.sin(times.length/11)*55;paint()
 if(times.length<121)requestAnimationFrame(frame);else resolve()};requestAnimationFrame(frame)})
 return {generation:stats(gen),cellAndDraw:stats(partial),terrainAndDraw:stats(draw),animation:stats(intervals),meanRafHz:+(120000/(times.at(-1)-times[0])).toFixed(1)}
}""",n)
print(data)
Path("benchmark.json").write_text(json.dumps(data,indent=2))
p.get_by_label('В лагерь').tap();tap('Карта мира');shot('map')
p.set_viewport_size(dict(width=960,height=700));shot('map-full')
finish()
