const phases=['Утро','Прилавок','Вечер','Ночь']
const chapters=['Первые покупатели','Старая долговая книга','Неверные весы','Цена честности','Чужая беда','Время недостатка','Долги прошлого','Человек на смоковнице','Путь возвращения','Верный в малом']
const campaigns=['Верная мера','Семь лет изобилия','Два динария','На поле Вооза','Потерянная овца','У городских ворот','Долговая книга','Хлеб для всех','Вверенные таланты','Дом странников']
const weather=['Сухой ветер','Ясно','Дождь','Жаркий полдень','Облачность']
let s=null
const roll=(n,salt=0)=>{let x=(s.seed+Math.imul(s.d,98731)+Math.imul(salt,923521))|0;x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return ((x^x>>>16)>>>0)%n}
const who=p=>people[p][0],cash=n=>(n>0?'+':'')+n+' м.',chapter=()=>Math.min(9,Math.floor((s.d-1)/3))
function fresh(seed,mode='story'){
 s={v:2,uid:0,seed,mode,d:1,money:68,loan:48,log:[],mem:{},issues:[],flags:{},inv:[],kit:[],stars:[],mail:[],prices:{},hidden:[],history:[],sold:0,help:0,trades:0,seen:[],fixed:[],stock:{},map:12,days:[],wages:0}
 for(let i of [0,0,0,1,2,3,6,7,10,15,19,28])add(i)
 morning()
}
function morning(){
 Object.assign(s,{phase:0,idx:0,map:12,work:[],start:s.money,weather:roll(5,77),event:s.d>=16&&s.d<=18?5:roll(5,78),counts:{},news:[],order:null,deal:null,screen:'day',bill:0})
 for(let m of s.mail.filter(x=>x.d===s.d)){s.news.push(m.t);if(m.p!=null)remember(m.p,m.t,m.r||0);if(m.case!=null)s.history[m.case].later=m.t}
 let n=s.inv.length;s.inv=s.inv.filter(x=>x.end>=s.d);if(n>s.inv.length)s.news.push('Испорчено за ночь • '+(n-s.inv.length))
 if(s.ship){add(s.ship.i);add(s.ship.i);s.news.push('Пришли две партии • '+goods[s.ship.i][0]);s.ship=null}
 for(let i in s.stock)s.stock[i]=Math.max(0,s.stock[i]-1);s.queue=queue();if(s.mode!=='daily')checkClaim()
 if(s.kit.includes(3))s.wages+=3
}
function note(t){s.log.push([s.d,t])}
function pay(n,t){if(n+s.money<0)return false;s.money+=n;note(t+' · '+cash(n));return true}
function remember(p,t,r=0){let a=s.mem[p]??={rel:0,list:[]};a.rel+=r;a.list.push([s.d,t])}
function relation(p){return s.mem[p]?.rel||0}
function issue(p,t,c,type='Возместить',past=false){s.issues.push({p,t,c,type,past,step:0,d:s.d})}
function openShop(){
 if(s.phase)return
 s.phase=1;initVisit()
}
function initVisit(){
 let v=s.queue[s.idx];if(!v){s.phase=2;s.map=12;return}
 s.map=12;s.clues=[];s.met??=[];if(!s.met.includes(v.p))s.met.push(v.p);s.deal=v.kind==='trade'?makeDeal(v):null
}
function advance(){s.idx++;s.deal=null;initVisit()}
function sunset(){
 if(s.phase!==2)return
 if(s.flags.cloak){s.flags.lateCloak=true;saveAftermath(0,'Ночью плащ остался в лавке.');issue(0,'Плащ на ночь',0,'Вернуть плащ');delete s.flags.cloak;remember(0,'Ночевал без плаща',-2)}
 if(s.wages){if((s.d-1)%30===2&&previous(4)?.i===1){s.flags.lateWages=true;saveAftermath(4,'К закату расчёта не было.')}issue(6,'Плата за смену',s.wages,'Выдать плату');remember(6,'Задержка платы',-1);s.wages=0}
 let rent=4+(s.kit.includes(0)?1:0)+(s.d%5===0?3:0),due=Math.min(s.money,rent)
 pay(-due,'Еда, склад и содержание');s.loan+=rent-due;s.bill=rent;s.phase=3
 if(s.order==='taken'){let {p,title}=order();issue(p,title,0,'Объяснить опоздание');remember(p,'Обещание не выполнено • '+title,-1);note('Пропущен заказ • '+title)}
 s.days.push([s.d,s.money-s.start,s.loan])
}
function sleep(){
 if(s.phase!==3)return
 if(s.mode==='story'&&s.d>=30||s.mode==='daily'){s.phase=4;return}
 s.d++;morning()
}
function pack(x){let body=JSON.stringify(x),hash=0;for(let i=0;i<body.length;i++)hash=(Math.imul(31,hash)+body.charCodeAt(i))|0;return JSON.stringify({body,hash})}
const key='jericho.measure.2.'
function read(n){for(let k of [key+n,key+n+'.bak'])try{let raw=localStorage.getItem(k),x=JSON.parse(JSON.parse(raw).body);if(x.v===2&&x.d>0&&x.inv&&pack(x)===raw)return x}catch{}return null}
function save(n=0){
 if(!s||s.practice)return true
 try{
  let z=key+n,old=localStorage.getItem(z),data=pack(s)
  if(old===data)return true
  if(old){let good=read(n);if(good)localStorage.setItem(z+'.bak',pack(good))}
  localStorage.setItem(z,data);return true
 }catch{return false}
}
