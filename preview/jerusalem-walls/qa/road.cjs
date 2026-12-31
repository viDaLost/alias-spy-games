// Feed the road simulation with the state immediately after the first alarm.
// Generate it with node qa/film.cjs --states.
const fs=require('node:fs'),vm=require('node:vm');
const src=['math','pixel','mount','data','city','life','guide'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
const start=JSON.parse(fs.readFileSync('/tmp/jstate-13.json'));
vm.runInNewContext(src+`
W=766;H=354;
function check(v,n){if(!v)throw Error(n)}
function run(t){for(let i=0;i<60*t;i++)step(1/60)}
function reach(i){routeStop(i);for(let z=0;z<60*50&&G.r.aim!=null;z++)step(1/60);check(at(stops[i].x),'reach '+i)}
restore(start);reach(0);let wood=G.stock.wood;
doOrder(command());check(G.fires[0]===1&&G.stock.wood===wood-2,'beacon');
add({oil:3});reach(0);doOrder(command());restore(G);
check(G.fires[0]===2&&G.stock.oil===1,'second beacon');
G.level=5;G.day=1;G.scare=1;raiseAlarm();
check(G.alert.side===-1&&G.alert.span>=46,'extra time');
let p=protection();G.fires[0]=0;check(protection()===p-2,'region');
G.fires[1]=2;check(protection()===p-2,'other region');
console.log('PASS post, upgrade, local effects and timing');
restore(start);reach(4);let coin=G.stock.coin;let a=G.people.find(p=>p.role==='free');
G.tool='build';doOrder(command());
check(a.role==='build'&&a.equip===stops[4].x&&G.stock.coin===coin-3,'rack');
let i=a.i;restore(G);run(9);check(G.people[i].equip==null,'pickup');
console.log('PASS worker claimed tool, resumed after loading');
for(let key of exportsList){
 restore(start);reach(3);G.shipKey=key;add({[key]:8});let q=tripQuote(key),before=G.stock[key];
 doOrder(command());sendCart(true);check(G.stock[key]===before-q.n&&G.trader.phase==='out','single debit');
 go(-523);run(7);restore(G);
 check(G.trader.load.n===q.n&&G.stock.coin===coin,'outbound');
 run(9);restore(G);check(G.trader.phase==='back'&&G.trader.purse===q.amount&&G.stock.coin===coin,'return');
 run(16);restore(G);check(G.trader.box===q.amount&&G.stock.coin===coin,'deposit');
 reach(3);run(.1);takePurse();takePurse();
 check(!G.trader.box&&G.stock.coin===coin+q.amount,'paid once');
}
console.log('PASS all six goods, three mid-trip saves each, no double spending');
restore(start);reach(3);G.trader.repeat=true;G.hour=8;add({grain:8});run(.5);check(G.trader.phase==='out','morning run');
G.level=5;raiseAlarm();signal(5);let x=G.trader.x;run(3);
check(G.trader.x===x&&G.trader.shelter,'halt');
G.alert=null;run(32);check(G.stock.coin>coin&&G.stock.grain===4,'reserve');
console.log('PASS automatic departure, shelter, return, reserve');
restore(start);G.roam=true;go(-1510);run(6);
let q=streetOrder(order(0,'','',null));check(q.x===-1510,'near field');doOrder(q);run(2);
check(G.pack.grain>0&&G.stock.grain===0,'saddlebags');go(-1080);run(5);
check(!G.pack&&G.stock.grain>0,'unload');
restore(start);go(-1702);run(9);check(G.r.graze===1,'rest');drive=1;run(.6);check(G.r.graze===0&&G.r.v<=68,'walk');G.r.boost=true;run(.6);check(G.r.v>90,'trot');
console.log('PASS local action, harvest, delivery, rest, walk and trot');
`,{console,start})
