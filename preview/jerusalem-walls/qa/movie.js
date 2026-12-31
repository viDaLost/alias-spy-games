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
 fresh();doOrder(command());
 for(let i=0;i<60*18;i++){
 if(i>=612){drive=i<704?1:i<731?0:i<848?-1:i<942?1:i<1010?-1:0;G.r.boost=i>748}
 step(1/60);
 let r=G.r,clip=({turn:'Поворот',walk:'Шаг',trot:'Рысь',brake:'Торможение',rest:'Покой'})[r.clip];
 audioCut('Дорога',!i);paint(ctx,W,H);
 c.fillStyle='#141327de';c.fillRect(0,H-26,W,26);
 c.font='bold 12px DejaVu Sans';c.fillStyle='#ffde9a';c.textAlign='left';
 c.fillText('Кадр '+String(i+1).padStart(4,'0')+'   ·   '+(i/60).toFixed(2)+' с    ·    '+clip,12,H-9);
 c.textAlign='right';c.fillStyle='#fff5cb';
 c.fillText('v  '+round(r.actual)+' пикс/с    ·    путь  '+round(r.distance)+' пикс',W-12,H-9);
 push(ctx.getImageData(0,0,W,H).data)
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
 if(index===1){console.log(round(G.time),tag);state(Object.keys(cuts).length-(cuts.road||0),JSON.stringify(G))}
 if(short||index>(G.parade?195:80)){queue=[];return}
 audioCut(tag,index===1);
 paint(ctx,W,H);
 c.fillStyle='#141327cf';c.fillRect(0,H-26,W,26);c.font='bold 12px DejaVu Sans';c.fillStyle='#fff0c1';c.textAlign='left';c.fillText(tag,13,H-9);c.textAlign='right';c.fillStyle='#ffcb73';c.fillText(G.era?'Стена  '+count()+' / 12':'Возвращение',W-13,H-9);
 push(ctx.getImageData(0,0,W,H).data)
})
console.log('Audio tracks in replay:',[...seen].join(', '))
