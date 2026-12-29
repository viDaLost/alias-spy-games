// Isolated feature checks. No extra stock. Exercise actual movement and input callbacks.
function checkHearth(seed,branch){
 const r=()=>ridge(),h=()=>hearth();
 const tick=t=>{for(let j=0;j<Math.ceil(t*25);j++){
 if(page)throw Error(page+':'+temp.id);G.time+=.04;rideStep(.04);
 if(Object.values(R()).some(v=>!Number.isFinite(v)||v<0))throw Error('stock');
 }};
 const wait=fn=>{for(let i=0;i<320&&!fn();i++)tick(.12);assert.ok(fn(),JSON.stringify([day(),r().mode,r().aim,r().x,h().plan,R()]))};
 const go=x=>{driveTo(x);wait(()=>r().aim===null);assert.ok(nearRoad(x,5))};
 const reach=id=>{goOut(id);wait(()=>r().aim===null);assert.ok(h().discovered.includes(id))};
 const doAt=(id,label)=>{
 let match=currentAction().actions.find(a=>a.label===label);
 assert.ok(match,[label,id,r().x,currentAction().actions.map(a=>a.label)].join(' '));
 match.call()
 };
 const restore=()=>resume(JSON.parse(JSON.stringify(G)));
 startRoad(seed);storm(0,1);newSun(1);assert.equal(hearthRank(),1);selectWork('spindle');assert.equal(h().plan,'');
 for(let i=0;i<4;i++){
 let option=branch>>i&1;
 let id=['left','right','water','home'][i],k=Object.keys(works)[i*2+option],k2=Object.keys(works)[i*2+1-option];
 if(i>0)newSun(i+1);else go(-890);
 if(i===1){reach('ford');doAt('ford','Отметить русло');reach('gate');doAt('gate','Позвать путника');doAt('gate','Вести к Яиру');tick(5);restore();wait(()=>h().rescues===1);assert.equal(h().visits.gate,1)}
 if(i===2){reach('palm');doAt('palm','Срезать листья');assert.equal(sum(r().guard),2);reach('ridge');doAt('ridge','Разжечь сигнальный огонь');assert.ok(h().visits.ridge);assert.equal(h().discovered.length,4);wait(()=>h().arrivals.some(v=>v.startsWith('Эли ')));go(297);doAt('craft','Свить верёвку')}
 if(i===3){go(883);go(-883);go(297);doAt('craft','Свить верёвку');assert.ok(h().contacts>0)}
 go(mile(id));
 let p=roadBuild(id);
 for(let _ of p.price)doAt(id,p.label);
 wait(()=>lv(id)>0);
 assert.ok(unlockNext()[0],unlockNext()[1]);
 selectWork(k2);assert.equal(h().plan,k2);selectWork(k);wait(()=>r().aim===null);
 let w=works[k];
 assert.equal(h().plan,k);doAt(w[1],w[2]);assert.equal(h().pick,1);
 restore();selectWork(k2);assert.equal(h().plan,k);
 selectWork(k);wait(()=>r().aim===null);
 for(let n=1;n<w[3].length;n++)doAt(w[1],w[2]);
 assert.ok(specialJob(),'no builder '+k+' '+JSON.stringify(R()));restore();
 wait(()=>erected(k));assert.equal(hearthRank(),i+2);
 assert.equal(erected(k2),false);
 }
 assert.equal(hearthRank(),5);assert.equal(h().rescues,1);
 changeFocus('water');newSun(5);assert.ok(h().errands.some(e=>e.i===3&&e.k==='water'));tick(38);
 assert.ok(h().arrivals.length>=3,JSON.stringify(h().arrivals));
 if(erected('spindle'))assert.ok(h().delivered.rope>0);
 if(erected('shelter'))assert.ok(r().ordersLeft>=3);
 if(erected('brigade'))assert.ok(h().watch>=0);
 if(erected('kiln')){assert.equal(F().leak,false);assert.equal(R().pots,6)}
 if(erected('pens')){assert.ok(h().delivered.food>0);assert.equal(h().stray,null)}
 if(erected('beacons'))assert.ok(campGuard(0)>=1);
 newSun(7);tick(3);assert.equal(h().errands.length,0);assert.equal(r().jobs.length,0);
 newSun(8);roadDusk();roadAnswer(1);assert.equal(lv('left'),erected('wagons')?1:0);
 console.log('PASS',seed,branch,h().done,h().delivered,'contacts',h().contacts)
}
for(let n=0;n<16;n++)checkHearth(5379+n%2,n);
function testPaths(){
 startRoad(6400);storm(4,1);newSun(2);let h=hearth(),r=ridge();
 function frame(t){for(let i=0;i<t*25;i++){G.time+=.04;rideStep(.04)}}
 assert.ok(h.stray);let q=R().wool;h.track='stray';driveTo(h.stray.x);frame(10);assert.ok(!h.stray);assert.equal(R().wool,q+1);
 goOut('ford');frame(22);let w=R().water;farActions('ford').find(a=>a.label==='Разгрести гальку').call();assert.equal(R().water,w+4);
 goOut('gate');frame(7);farActions('gate')[0].call();driveTo(800);frame(6);assert.equal(farTarget().id,'friend');
 launchGale();assert.ok(!h.traveller);assert.ok(!h.rescues);
 newSun(3);goOut('palm');frame(31);let food=R().food;farActions('palm')[0].call();assert.equal(R().food,food+2);
 assert.equal(r.stamina,100);
 console.log('PASS stray, ford, lost escort, palm')
}
testPaths()
