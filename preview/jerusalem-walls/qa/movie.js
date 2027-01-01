W=768;H=354;
const screen=createCanvas(W,H),ctx=screen.getContext('2d');
const cuts={};
let num=0;
let mixed=new Float32Array(mixRate*10),queue=[],lastClip=-2,lastTag='',seen=new Set();
emitSound=(...args)=>{
 let s=spatial(...args);
 if(s)queue.push({...s,time:G.time})
};
function audioCut(tag,first){
 let len=mixRate/(motion?60:25);
 if(lastTag!==tag||G.time-lastClip>.1){
 mixed.fill(0);cue('wind',G.r.x,.7,1);
 if(G.alert)cue('horn',G.r.x,.8,2)
 }
 for(let s of queue){
 if(G.time-s.time>.045)continue;
 let a=sampleFor(s.key,s.v);seen.add(s.key);
 let l=s.amp*Math.sqrt((1-s.pan)*.5),r=s.amp*Math.sqrt((1+s.pan)*.5);
 for(let i=0;i<a.length;i++){mixed[2*i]+=a[i]*l;mixed[2*i+1]+=a[i]*r}
 }
 queue=[];pushAudio(mixed.slice(0,len*2));mixed.copyWithin(0,len*2);mixed.fill(0,-len*2);
 lastClip=G.time;lastTag=tag
}
if(motion){
 // Each cut starts from an ordinary campaign save. No detached actors,
 // post-production camera moves or interpolated video frames.
 const view=createCanvas(384,177),pc=view.getContext('2d');
 let frame=0;ctx.imageSmoothingEnabled=false;
 for(let [stateId,watch,seconds,tag] of [
  [0,null,5.7,'Возвращение • четверо у костра'],
  [-1,null,4.8,'Дорога • смена направления'],
  [3,2,7,'У первого дома'],
  [5,2,6,'Давид • камень и зубило'],
  [6,'meal',4.5,'Хлеб для семьи'],
  [16,3,5.4,'Пшеничный двор'],
  [10,0,3.8,'Кладка у ворот'],
  [11,null,5,'Закрытие ворот и отбой'],
  [20,'east',12.4,'После посвящения • Восточная дорога']
 ]){
  // Separate capture processes for low-memory render hosts. The offsets in
  // the burned-in frame counter are identical to the single-process pass.
  let reel=[0,-1,3].includes(stateId)?1:[5,6,16].includes(stateId)?2:3;
  if(part&&reel!==part){frame+=round(60*seconds);continue}
  watchSeat=null;queue=[];W=view.width;H=view.height;
  if(stateId===-1)fresh(false);
  else if(stateId)restore(take(stateId));
  else{fresh();doOrder(command())}
  const east=watch==='east';
  if(east){
   while(G.parade)step(1/60);
   if(!G.free)throw Error('Missing free development');
   G.story=0;watch=null;W=768;H=354;go(siteX(11))
  }
  if(watch==='meal'){
   for(let j=0;j<480&&!G.shared;j++){
    if(j%24===0&&G.r.aim==null&&!G.task)doOrder(command());
    step(1/60)
   }
   if(!G.table)throw Error('Table missing');
   watch=G.table.guests.find(i=>G.people[i].role==='free')??G.table.guests[0]
  }
  if(watch!=null){
   watchSeat={id:watch,camera:G.people[watch].x};followView(1);
   tag+=watch===2?'':' • '+observer().name
  }
  for(let i=0;i<round(60*seconds);i++){
   if(stateId===-1){drive=i<76?1:i<153?-1:i<243?1:0;G.r.boost=i>97&&i<199}
   if(stateId===11&&[20,95,160].includes(i))doOrder(command());
   step(1/60);followView(1/60);
   audioCut(tag,!i);
   if(east)paint(ctx,768,354);
   else{paint(pc,view.width,view.height);ctx.drawImage(view,0,0,768,354)}
   ctx.fillStyle='#141327de';ctx.fillRect(0,328,768,26);
   ctx.font='bold 12px DejaVu Sans';ctx.fillStyle='#ffde9a';ctx.textAlign='left';
   ctx.fillText(tag,12,345);ctx.textAlign='right';ctx.fillStyle='#fff5cb';
   let text=watch!=null?reportJob(observer()):stateId===11?(G.alert?.retreat?'Отступление':'Дозор'):'Ход • '+Math.abs(round(G.r.actual))+' пикс/с';
   ctx.fillText(text+'    ·    Кадр '+String(++frame).padStart(4,'0'),756,345);
   push(ctx.getImageData(0,0,768,354).data)
  }
 }
}else play(0,()=>{
 let r=G.r,n=count(),site=projects()[0],j=site?.job,d=G.nightTrip;
 if(!short&&!cuts.road&&!G.alert&&G.era&&n===1&&G.families===1){
 // Branch from the live playthrough to commission the signal post, then
 // return to the same point to record the unassisted main route.
 let checkpoint=JSON.stringify(G);cuts.road=1;
 routeStop(0);let lit=false;
 for(let f=0;f<114;f++){
 if(G.r.aim==null&&!lit){doOrder(command());lit=true}
 for(let k=0;k<Math.floor((f+1)*12/5)-Math.floor(f*12/5);k++)step(1/60);
 paint(ctx,W,H);audioCut('Сигнальный огонь',!f);
 c.fillStyle='#141327cf';c.fillRect(0,H-26,W,26);c.font='bold 12px DejaVu Sans';c.fillStyle='#fff0c1';c.textAlign='left';c.fillText('Боковая дорога  •  Западный огонь',13,H-9);push(ctx.getImageData(0,0,W,H).data)
 }
 if(!G.fires[0])throw Error('Beacon not lit');
 restore(JSON.parse(checkpoint));r=G.r;
 }
 let tag=G.parade&&G.parade>5?'Два праздничных шествия':
 G.esc&&G.families===0?'Возвращение семей':
 G.time<1.6?'Зоровавель • Западная дорога':
 !G.era&&j&&site.t==='house'?'Первый двор':
 G.recovering?'Разбор завала':
 G.hewer!=null&&G.people[G.hewer].task?.phase===1?'Мастер и зубило':
 G.hewer!=null&&G.people[G.hewer].task?.phase===2?'Блоки на склад':
 G.table&&Math.abs(G.table.x-r.x)<180?'Хлеб на столе':
 G.task?.type==='field'?'Урожай у стен':
 G.pack&&G.pack.grain?'Зерно на склад':
 !G.era&&j&&site.t==='temple'?'Основание храма':
 d===0&&Math.abs(r.v)>60?'Неемия • Ночной объезд':
 d===2||d===3?'У царского водоёма':
 G.era&&G.task?.type==='cut'?'Каменотёсный двор':
 n===0&&site?.wall&&j?.delivered?'Кладка у ворот Долины':
 G.alert?.first?(G.alert.retreat?'Отряд уходит':'Тревога у ворот'):
 n===1&&at(-1080,180)?'Западный проезд':
 n===1&&at(2020,152)?'Виноградники':
 G.alert&&Math.abs(G.alert.x-r.x)<210?'Дозор на стене':
 n===11&&j?.delivered&&Math.abs(r.x-site.x)<165?'Последний участок':'';
 if(!tag){queue=[];return}
 let index=cuts[tag]=(cuts[tag]||0)+1;
 if(index===1){console.log(round(G.time),tag);if(!motion&&tag!=='Хлеб на столе')state(Object.keys(cuts).length-(cuts.road||0)-(cuts['Хлеб на столе']?1:0),JSON.stringify(G))}
 if(short||index>(G.parade?195:80)){queue=[];return}
 audioCut(tag,index===1);
 paint(ctx,W,H);
 c.fillStyle='#141327cf';c.fillRect(0,H-26,W,26);c.font='bold 12px DejaVu Sans';c.fillStyle='#fff0c1';c.textAlign='left';c.fillText(tag,13,H-9);c.textAlign='right';c.fillStyle='#ffcb73';c.fillText(G.era?'Стена  '+count()+' / 12':'Возвращение',W-13,H-9);
 push(ctx.getImageData(0,0,W,H).data)
})
console.log('Audio tracks in replay:',[...seen].join(', '))
