W=544;H=264;
const screen=createCanvas(W,H),ctx=screen.getContext('2d');
const cuts={};
let num=0;
play(0,()=>{
 let r=G.r,n=count(),site=projects()[0],j=site?.job,d=G.nightTrip;
 let tag=G.parade&&G.parade>5?'Два праздничных шествия':
 G.esc&&G.families===0?'Возвращение семей':
 G.time<1.6?'Зоровавель • Западная дорога':
 !G.era&&j&&site.t==='house'?'Первый двор':
 !G.era&&G.task?.type==='field'?'Урожай у стен':
 !G.era&&G.pack&&G.pack.grain?'Зерно на склад':
 !G.era&&j&&site.t==='temple'?'Основание храма':
 d===0&&Math.abs(r.v)>60?'Неемия • Ночной объезд':
 d===2||d===3?'У царского водоёма':
 G.era&&G.task?.type==='cut'?'Каменотёсный двор':
 n===0&&site?.wall&&j?.delivered?'Кладка у ворот Долины':
 n===1&&at(-1080,180)?'Западный проезд':
 n===1&&at(2020,152)?'Виноградники':
 G.alert&&Math.abs(G.alert.x-r.x)<210?'Дозор на стене':
 n===11&&j?.delivered&&Math.abs(r.x-site.x)<165?'Последний участок':'';
 if(!tag)return;
 let index=cuts[tag]=(cuts[tag]||0)+1;
 if(index===1){console.log(round(G.time),tag);state(Object.keys(cuts).length,JSON.stringify(G))}
 if(short||index>(G.parade?195:80))return;
 paint(ctx,W,H);
 c.fillStyle='#141327cf';c.fillRect(0,H-26,W,26);c.font='bold 12px DejaVu Sans';c.fillStyle='#fff0c1';c.textAlign='left';c.fillText(tag,13,H-9);c.textAlign='right';c.fillStyle='#ffcb73';c.fillText(G.era?'Стена  '+count()+' / 12':'Возвращение',W-13,H-9);
 push(ctx.getImageData(0,0,W,H).data)
})
