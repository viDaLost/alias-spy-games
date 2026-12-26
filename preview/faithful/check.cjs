const fs=require('fs'),vm=require('vm'),assert=require('assert')
let code=['bible','people','engine','trade','stories','city','arc','threads'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
vm.runInNewContext(code+'\n('+test.toString()+')()', {console,assert,localStorage})
function test(){
 assert.equal(cases.length,60);assert.equal(goods.length,60);assert.equal(people.length,25)
 for(let seed=0;seed<12;seed++){
  for(let mode of ['pay','restore','direct']){
   fresh(seed);let t=thread(),cash=s.money,real=claimants[t.owner]
   assert.equal(threadChoices().filter(o=>o.sign===t.sign&&o.knots===1).length,1)
   for(let l of [11,4,13,6]){s.map=l;clue(l);clue(l)}
   assert.equal(t.record.length,4)
   assignClaim(mode==='direct'?real:claimants[(t.owner+1)%3]);assignClaim(real)
   assert.equal(t.stage,'pending');s.d++;morning();checkClaim()
   if(mode==='direct'){assert.equal(t.stage,'done');assert.equal(s.issues.length,0);continue}
   assert.equal(s.issues.length,1);assert.equal(s.issues[0].p,real)
   if(mode==='restore'){s.map=where(t.named);recoverClaim();recoverClaim();assert.equal(t.stage,'recovered')}
   s.map=where(real);for(let z=0;z<5;z++)fix(0)
   assert.equal(t.stage,'corrected');assert.equal(s.money,cash-(mode==='pay'?12:0))
  }
 }
 console.log('PASS 36 deposit routes')
 const names=['honest','profit','generous','careful','deceit','restore','silent','keeper','ruin','manager','unsettled']
 let reached=new Set(),causes=new Set()
 for(let n=0;n<11;n++){
 fresh(921+n)
 let firstDeal,visited=new Set()
 for(let day=1;day<=30;day++){
 assert.equal(s.d,day)
 if([0,3,5,7].includes(n)){job(3);job(11);job(13)}
 if((n===3||n===9)&&day===1)for(let k of [1,2,4]){pay(-kit[k][1],'Upgrade');s.kit.push(k)}
 if([0,3,5,7].includes(n)&&s.money>21){let x=Math.min(s.loan,8);pay(-x,'Loan');s.loan-=x}
 while(s.inv.length<5&&s.money>6&&n!==2)if(!buy(day%2?0:6))break
 openShop()
 while(s.phase===1){
 let a=s.deal
 if(a){
 if(a.b)causes.add(a.cause)
 if((n===8&&day>13)||(n===10&&day>22)){advance();continue} if(!a.b||a.cause!==0&&a.cause!==3&&s.money>a.price+4&&s.inv.length<cap()){
 if([1,4,5].includes(n))a.price=a.limit
 let light=!a.b&&s.flags.light&&a.w>=2&&[4,5].includes(n)
 if(light)weigh('light')
 weigh('goods',a.b?a.actual:a.w-Number(!!light));weigh('weight',a.left-a.right)
 assert.equal(a.left,a.right);a.coins=a.price;a.wrap=true
 if(!firstDeal){save();s=read(0);firstDeal=true;a=s.deal}
 let m=s.money,l=s.inv.length,answer=settle()
 assert(answer.t,JSON.stringify(answer));assert(!settle().t);assert.equal(s.money,m+(a.b?-a.price:a.price)+(light?Math.ceil(a.price/a.w):0));assert.equal(s.inv.length,l+(a.b?1:-1))
 }
 }else{
 let c=current(),opts=c.opts
 if(!visit().follow){assert(!visited.has(c.id));visited.add(c.id)}
 let sort=o=>[1,4].includes(n)?o.cost-(n===4?o.r*5:0):n===2?-o.cost:n===6?0:o.r*20+o.cost*(n===3?1:-1)
 let i=opts.map((_,j)=>j).sort((a,b)=>sort(opts[b])-sort(opts[a]))[0]
 if(!visit().follow&&c.id===12&&[4,5].includes(n))i=0
 if(c.id===12&&visit().follow&&n===4)i=1
 if(c.id===6&&visit().follow)i=s.flags.owner
 if(n===10&&[10,14,30].includes(c.id)&&!visit().follow)i=0;else if(n===10&&!visit().follow&&[1,2,3,7,9,10,14,16,18].includes(c.id))i=1; if(n===7&&!visit().follow&&c.id===14)i=1
 if(n===5&&day<12&&!visit().follow&&[1,2,3,7,9,10,14,16,18].includes(c.id))i=1
 let result=decide(i);if(!result)result=decide(opts.findIndex(o=>o.cost>=0));assert(result)
 }
 assert(s.money>=0);assert.equal(new Set(s.inv.map(x=>x.uid)).size,s.inv.length);advance()
 }
 if(n!==4&&s.flags.cloak)delete s.flags.cloak
 if(n===5&&day>=12||[0,3,7].includes(n))s.issues.forEach((j,i)=>{s.map=where(j.p);for(let z=0;z<3;z++)fix(i)})
 sunset();sleep()
 }
 assert.equal(visited.size,60);assert.equal(s.phase,4);assert.equal(s.history.length,81)
 save(1);localStorage[key+1+'.bak']=localStorage[key+1];localStorage[key+1]='bad';assert.equal(read(1).history.length,81)
 reached.add(ending());console.log(names[n],s.money,s.loan,s.trades,s.issues.length,s.issues.filter(j=>j.step===3).length,endings[ending()][0])
 }
 assert.equal(reached.size,8);assert.equal(causes.size,5);console.log('actual endings',Array.from(reached),'causes',Array.from(causes))
}
