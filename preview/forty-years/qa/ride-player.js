// Run the same journey in the VM and in an isolated browser fixture.
function playRide(seed,choice,hard,route,web=false,mask=0){
 let clicks=0,overnights=0,restored=false;
 const ok=(b,msg)=>{if(!b)throw Error([seed,choice,route,day(),ridge().mode,page,temp.id,Math.round(ridge().x),msg].join(' · '))};
 const check=()=>{
 let r=ridge();
 ok([...Object.values(R()),defenseSide(0),defenseSide(1),G.loss,G.tent,r.ordersLeft??0].every(v=>Number.isFinite(v)&&v>=0),'bad economy');
 if(web)ok(!/NaN|undefined|Infinity/.test(document.body.innerText),'bad label')
 };
 const pass=t=>{for(let i=0;i<Math.ceil(t*25)&&!page;i++){G.time+=.04;rideStep(.04)}
 if(web&&!page)updateRoad()
 check()};
 const arrive=x=>{driveTo(x);for(let i=0;i<36&&ridge().aim!=null&&!page;i++)pass(.44);check()};
 const action=k=>{
  ok(!page,'action while paused');
  if(web)document.querySelector('[data-road="'+k+'"]').click();else rideCommand(k);
  clicks++;check()
 };
 const pick=(id,i=0)=>{
  ok(page==='campTalk'&&temp.id===id,'expected '+id);
  if(web){let b=document.querySelectorAll('.panel .body button:not(:disabled)')[i];ok(b,'button '+id);b.click()}
  else {buttons=[];rideTalk();ok(buttons[i],'choice '+id);buttons[i].fn()}
  clicks++;check()
 };
 const goal=()=>{action('goal');for(let i=0;i<45&&ridge().aim!=null&&!page;i++)pass(.4);pass(.12)};
 const take=(id,label)=>{
  arrive(mile(id));
  let acts=currentAction().actions;
  let idx=acts.findIndex(a=>a.label===label);
  ok(idx>=0,'no option '+label);for(let n=0;n<6&&roadIndex!==idx;n++)action('next');action('action')
 };
 startRoad(seed,hard);check();goal();action('action');pick('choice',choice);pass(4);
 ok(day()===1,'sunrise');
 for(let d=1;d<=10;d++){
  ok(day()===d&&ridge().mode==='day','sequence');
  if(d===7){goal();action('action');pick('sabbath',choice%2)}
  else {
   if(route!=='skip'){
    for(let n=0;n<65&&ridge().mode==='day';n++){
     let r=ridge(),g=roadGoal();
     if(route==='build'&&r.ordersLeft&&!r.jobs.length&&hearthRank()<5&&unlockNext()[0]&&R().manna>=target()&&!hearth().plan&&r.sec<sunset()-27){
      let rank=hearthRank()-1,k=Object.keys(works)[rank*2+((mask>>rank)&1)],w=works[k];
      let missing=w[3].find(v=>R()[v]<w[3].filter(a=>a===v).length);
      let bundle=missing&&r.drops.find(v=>v.k===missing);
      if(bundle){arrive(bundle.x);continue}
      if(!missing){
       selectWork(k);arrive(mile(w[1]));
       for(let v of w[3]){action('action');pass(.18)}
       ok(specialJob(),'not building '+k);
       resume(JSON.parse(JSON.stringify(G)));ok(specialJob()?.plan===k,'lost special job');
       for(let j=0;j<90&&specialJob();j++)pass(.26);
       ok(erected(k),'incomplete '+k);
       if(hearthRank()===2)changeFocus(mask%2?'water':'balance');
       continue
      }
     }
     if(g.id==='fire'&&g.label.startsWith('К ужину'))break;
     if(r.jobs.length&&g.id===r.jobs[0].id){pass(1.6);continue}
     goal();
     if(page){
      let id=temp.id;
      if(['leak','lesson','gift','pack','duty'].includes(id))pick(id,id==='gift'?1:id==='pack'?choice%3:0);
      else if(id==='dusk')break;
      else ok(false,'unexpected dialog '+id)
     }
     if(!restored&&ridge().jobs.length){
       let j=ridge().jobs[0].id;save();
       resume(web?fetchLocal('auto'):JSON.parse(JSON.stringify(G)));ok(ridge().jobs[0].id===j,'lost project');restored=true
     }
     ok(n<64,'loop at '+g.label)
    }
    if(!G.phase&&ridge().mode==='day')ok(R().manna===target(),'manna '+R().manna);
    if(route==='explore'&&!page&&d===2){take('west','Разведать тропу');pick('west',1)}
    if(route==='explore'&&!page&&d===5){take('east','Разведать тропу');pick('east',2)}
    if(d===6)ok(ridge().used.bake,'no bread')
   }
   if(!page&&ridge().mode==='day')action('dusk');
   if(page&&temp.id==='dusk')pick('dusk');
   if(route==='explore'&&ridge().mode==='storm'){
    goal(); if(ridge().mode==='storm'){startRoadKey('action');pass(6);endRoadKey('action')}
   }
   pass(route==='build'?20:15)
  }
  if(ridge().mode==='failed')break;
  ok(ridge().mode==='night','no night');overnights++;
  if(!nearbyStop())goal();
  action('action');if(temp.id==='bundle')pick('bundle');pick('supper',choice%2);
  if(d===8){goal();pick('cross',choice%2);goal();pick('place',choice%2)}
 }

 const failed=ridge().mode==='failed';
 ok((failed&&hard)||(!failed&&overnights===10&&ridge().mode==='final'),'endgame');
 if(route!=='skip'){ok(restored&&F().teacher&&F().found&&G.site===2&&G.built>=3&&!failed,'missing progress');if(choice===3)ok(F().kept,'promise')}
 if(route==='build')ok(hearthRank()===5,'rank '+hearthRank()+' '+JSON.stringify(hearth().done));
 return {seed,choice,route,hard,days:overnights,built:G.built,tent:G.tent,friend:friendly(),loss:G.loss,ending:failed?'Сошли с пути':ending(),clicks,restored,bundles:ridge().rescued||0}
}
