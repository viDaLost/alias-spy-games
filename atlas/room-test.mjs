import assert from 'node:assert/strict';
const url=process.argv[2]||'http://127.0.0.1:8787';
assert.ok(['http://127.0.0.1:8787','https://bible-games-atlas-preview-1218.vitaledanilov.workers.dev'].includes(url));
const ids=Array.from({length:3},()=>crypto.randomUUID());
async function post(path,data={},n=0){
 const r=await fetch(url+path,{method:'POST',headers:{Origin:url,'Content-Type':'application/json','X-Atlas-Guest':ids[n]},body:JSON.stringify(data),signal:AbortSignal.timeout(14000)});
 const body=await r.text();if(!r.ok)throw Error(path+' '+r.status+' '+body.slice(0,200));
 return JSON.parse(body);
}
const tasks=[];
async function run(name,fn){try{await fn();tasks.push(name);console.log('PASS',name)}catch(e){console.log('FAIL',name,e.message.slice(0,215));process.exitCode=1}}
assert.equal((await (await fetch(url+'/health')).json()).service,'bible-games-atlas-preview-1218');
await run('isolation',async()=>{
 for(const path of ['/admin/send','/android/auth/send','/compat','/sandbox/key','/azbuka/admin/rooms/sweep']){
 const r=await fetch(url+path,{method:'POST',body:'{}'});assert.ok([401,403,404].includes(r.status),path+' '+r.status)}
 assert.equal((await fetch(url+'/rooms',{method:'POST',headers:{Origin:'https://example.com'},body:'{}'})).status,403)
});
await run('friend, approval, preview invitation and test support',async()=>{
 const x=await post('/sandbox/profile',{name:'Тест 1'}),y=await post('/sandbox/profile',{name:'Тест 2'},1);
 assert.notEqual(x.id,y.id);
 await post('/sandbox/friend',{target:y.id});const r=await post('/sandbox/accept',{target:x.id},1);
 assert.equal(r.friends[0].id,x.id);await post('/sandbox/invite',{target:y.id,game:'quartet',room:'ABCDEF'});
 assert.equal((await post('/sandbox/profile',{},1)).invites[0].room,'ABCDEF');
 assert.equal((await post('/sandbox/support',{text:'Тест Preview'})).tickets.length,1)
});
for(const base of ['/rooms','/online/spy/rooms','/online/tribes/rooms','/online/sketch/rooms','/api/rooms']){
 await run(base+' create, join, reconnect',async()=>{
 const auth=n=>({categoryId:'objects',guestId:ids[n],playerId:ids[n],name:'Тест '+(n+1),telegramInitData:'',requestId:ids[n]});
 const a=await post(base,auth(0)),room=a.roomId||a.code;
 assert.ok(room,Object.keys(a).join(','));
 const join=base+'/'+room+'/join';
 const b=await post(join,auth(1),1),c=await post(join,auth(2),2),d=await post(join,auth(1),1);
 assert.ok(b.sessionToken||b.token||b.ok);assert.ok(c.sessionToken||c.token||c.ok);
 assert.equal(b.roomId||b.code,d.roomId||d.code);
 if(b.playerId)assert.equal(b.playerId,d.playerId);
 if(d.state?.players)assert.equal(d.state.players.length,3);if(b.player?.playerId)assert.equal(b.player.playerId,d.player.playerId);
 })
}
await run('azbuka create, join, resume, start, leave',async()=>{
 const call=(op,n,d)=>post('/azbuka/'+op,{payload:{nick:'Игрок '+n,name:'Игрок '+n,presenceId:ids[n].replaceAll('-',''),presenceSequence:1,...d}},n);
 const a=await call('create',0,{play:'online',mode:'stop',rounds:5,duration:60});
 const code=a.room?.code||a.code;assert.ok(code,Object.keys(a).join(','));
 const b=await call(code+'/join',1,{}); const c=await call(code+'/join',1,{});
 assert.equal((c.room||c).players.length,2);
 const start=await call(code+'/start',0,{token:a.token});assert.equal((start.room||start).phase,'playing');
 await call(code+'/leave',1,{token:b.token});await call(code+'/leave',0,{token:a.token})
});
console.log(tasks.length,'passed');
