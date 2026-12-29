// Fast seeded simulation through the same options and callbacks as storyScreen.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=n=>fs.readFileSync('src/'+n+'.js','utf8');
const prep=`
let views={},buttons=[],page='',paused=false,speed=1,W=650,H=300,innerWidth=844,innerHeight=390,map={n0:[113,-9]};
const B=(t,fn,k='',disabled=false)=>{if(!disabled)buttons.push({t,fn,k});return t},tile=(t,s,fn,k,disabled)=>B(t,fn,k,disabled);
const panel=()=>{}, sub=t=>t, row=t=>t, portrait=()=>'',ic=()=>'',meter=()=>'',drawing=()=>'',muted=t=>t, sfx=()=>{},toast=()=>{},save=()=>{},document={addEventListener(){}};
function show(k=''){progress();page=k}
function resume(g){G=g;show()}
`;
const test=`
let ends={},ranks={},damage=[],outcomes=new Set(),total=0;
for(let seed=1;seed<=500;seed++){
 const rand=rng(seed*581),pick=a=>a[Math.floor(rand()*a.length)];
 startTale(seed*179339);
 let prev='',steps=0;
 try{
 for(;steps<170;steps++){
 let s=S(),a=s.step;
 buttons=[];
 if(G.stage==='end')break;
 if(G.findings.length)findings();
 else if(G.stage==='route')route();
 else if(G.stage==='site')site();
 else if(['rescue','walk','gale','work'].includes(G.stage)){complete();continue}
 else if(['rope','grain','sew','tracks','braid','pour','divide','sitePlan'].includes(a))storyField(a);
 else storyStep(a);
 let get=k=>buttons.filter(x=>x.k.includes(k));
 let x=pick(buttons);
 if(a==='rope')x=get(' peg')[0];
 if(a==='sew')x=get('seam')[G.seed%3];
 if(a==='braid')x=get('strand')[braidPattern()[s.path.length]];
 if(a==='tracks')x=get('paw')[s.path.length];
 if(a==='pour'||a==='divide')x=get('lead')[0]||pick(get('drinkTarget').filter(b=>!b.k.includes('poured')));
 if(a==='bags'&&G.stage==='pack')x=get('lead')[0]||pick(get('picked'));
 if(a==='lastChoice')x=sum(s.aid)<2?pick(get('shelter')):get('lead')[0];
 if(a==='dilemma'||a==='other'||a==='allies')x=pick(buttons.filter(b=>b.t!=='Назад'));
 assert(x,'no playable options '+buttons.map(b=>b.t));
 prev=x.t;
 x.fn();
 assert(Object.values(R()).every(n=>isFinite(n)&&n>=0)&&R().water<=cap(),'stock');
 if(steps%17===2)G=JSON.parse(JSON.stringify(G))
 }
 assert.equal(G.stage,'end');assert.equal(S().days.length,10);assert(F().stormResult);assert(F().found);
 assert.equal(G.events.filter(e=>e[1]==='wind'+G.choice).length,1);
 outcomes.add(G.choice);ranks[G.rank]=(ranks[G.rank]||0)+1;ends[ending()]=(ends[ending()]||0)+1;damage.push(F().stormResult.damage);total+=steps
 }catch(e){console.error({seed,day:day(),a:S().step,stage:G.stage,prev,stock:R(),buttons:buttons.map(b=>b.t)});throw e}
}
console.log('PASS', {total,ranks,ends,damage:[Math.min(...damage),Math.max(...damage)],outcomes:[...outcomes]});
`;
const piece=(n,s,end)=>read(n).split(s)[1].split(end)[0];
const code=['camp','stories','strategy','chains'].map(read).join('\n')+prep+
 read('develop').split('\n')[0]+'\nfunction occupied('+piece('develop','function occupied(','function placementBonus')+
 'function findings('+piece('develop','function findings(','Object.assign(views')+
 read('lessons').split('function council()')[0]+
 'function depart('+piece('journey','function depart(','function finale')+
 'function work('+piece('ui','function work(','function inspectAfter')+
 read('tale')+'\n'+read('playfield')+'\n'+test;
vm.runInNewContext(code,{console,assert},{timeout:20000})

