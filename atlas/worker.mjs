// No production service bindings, external subrequests, bot credentials or scheduled tasks.
import rooms from '../cloudflare/full-preview/src/index.js';
import azbuka,{AzbukaRoom} from '../cloudflare/bible-azbuka-online/worker.mjs';
import {QuartetRoom as QuartetBase,BibleSketchRoom as SketchBase} from '../cloudflare/full-preview/src/index.js';
import {buildView as sketchView} from '../cloudflare/bible-sketch-worker/src/engine.js';
import {hideInactiveLobbyPlayers} from '../cloudflare/bible-sketch-worker/src/lobby-resume.js';
export {SpyRoom,TwelveTribesRoom,PromisedLandRoom} from '../cloudflare/full-preview/src/index.js';
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const deny=(status=403)=>json({ok:false,error:'Только для тестовых сессий Preview'},status);
const games=new Set(['quartet','twelve-tribes','bible-azbuka','bible-sketch','spy','promised-land']);
const clean=x=>String(x||'').trim().replace(/[\x00-\x1f<>]/g,'').slice(0,24);
export class AtlasAzbuka extends AzbukaRoom{
 constructor(ctx,env){super(ctx,{ROOMS:env.ALPHABET})}
}
// This object is only reachable by internal stub. Its signing key never leaves the Worker.
export class AtlasDirectory{
 constructor(ctx){this.ctx=ctx;this.db=ctx.storage}
 async fetch(req){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const {op,id,payload:b}=await req.json();
   if(op==='key'){
    let key=await this.db.get('key');if(!key){key=crypto.randomUUID()+crypto.randomUUID();await this.db.put('key',key)}
    return json({key});
   }
   if(!/^\d{10,16}$/.test(id))return deny();
   let user=await this.db.get(id) || {id,name:'Гость',friends:[],pending:[],invites:[],tickets:[]};
   if(b.name)user.name=clean(b.name)||'Гость';
   if(op==='support'){
    const text=String(b.text||'').trim().slice(0,1000);if(!text)return deny(400);
    user.tickets=[{text,time:Date.now()},...user.tickets].slice(0,10)
   }
   if(['friend','accept','invite','decline','remove'].includes(op)){
    const target=String(b.target||'');if(!/^\d{10,16}$/.test(target)||target===id)return deny(400);
    const peer=await this.db.get(target);if(!peer)return json({error:'Такой игрок ещё не открывал раздел «Друзья» в Preview.'},404);
    const add=(a,x)=>[x,...a.filter(k=>k!==x)].slice(0,50);
    if(op==='friend'&&!peer.friends.includes(id))peer.pending=add(peer.pending,id);
    if(op==='accept'&&user.pending.includes(target)){
     user.friends=add(user.friends,target);peer.friends=add(peer.friends,id);
     user.pending=user.pending.filter(x=>x!==target);peer.pending=peer.pending.filter(x=>x!==id)
    }
    if(op==='decline')user.pending=user.pending.filter(x=>x!==target);
    if(op==='remove'){
     peer.friends=peer.friends.filter(x=>x!==id);user.friends=user.friends.filter(x=>x!==target);
     peer.invites=peer.invites.filter(x=>x.id!==id);user.invites=user.invites.filter(x=>x.id!==target)
    }
    if(op==='invite'){
     if(!peer.friends.includes(id)||!user.friends.includes(target)||!games.has(b.game)||!/^[A-Z0-9]{4,10}$/.test(b.room))return deny();
     peer.invites=[{id,name:user.name,game:b.game,room:b.room,time:Date.now()},...peer.invites.filter(x=>x.id!==id)].slice(0,12)
    }
    await this.db.put(target,peer)
   }
   user.invites=user.invites.filter(x=>Date.now()-x.time<3600000);
   await this.db.put(id,user);
   const keys=[...new Set([...user.pending,...user.friends])];const contacts=keys.length?await this.db.get(keys):new Map();
   const list=arr=>arr.map(id=>({id,name:contacts.get(id)?.name||'Гость'}));
   return json({id,name:user.name,friends:list(user.friends),pending:list(user.pending),invites:user.invites,tickets:user.tickets});
  });
 }
}
let secret;
async function key(env){
 if(!secret)secret=await directory(env,'key').then(r=>r.json()).then(b=>b.key);
 return secret
}
const directory=(env,op,id,payload={})=>env.DIRECTORY.get(env.DIRECTORY.idFromName('atlas-only')).fetch('https://directory/',{method:'POST',body:JSON.stringify({op,id,payload})});
async function userId(request,env){
 const auth=request.headers.get('X-Atlas-Guest')||'';
 if(!/^[a-f0-9-]{36}$/.test(auth))return '';
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode((await key(env))+':'+auth));
 return String(new DataView(digest).getBigUint64(0)%900000000000n+100000000000n)
}
export default {
 async fetch(request,env,ctx){
  const u=new URL(request.url),p=u.pathname,origin=request.headers.get('origin');
  if(origin&&origin!==u.origin)return deny();
  if(p==='/health')return json({ok:true,service:'bible-games-atlas-preview-1218',games:18,environment:'preview'});
  if(p==='/app/time')return json({now:Date.now()});
  if(p.startsWith('/world/'))return deny(404);
  if(p==='/app/access'&&request.method==='POST'){
   const body=await request.json().catch(()=>({}));
   if(body.telegramInitData||request.headers.has('authorization'))return deny();
   return json({ok:true,success:true,allowed:true,userId:'',isRoot:false,restricted:false,guest:true})
  }
  if(p==='/bible-world/access'&&request.method==='POST')return new Response(null,{status:204});
  if(p==='/bible-world/panorama'&&request.method==='POST'){
   const {scene}=await request.json();
   if(!/^[a-z0-9-]{1,80}-4k\.webp$/.test(scene))return deny(404);
   const r=await env.PREVIEW_ASSETS.fetch(new URL('/world/'+scene,u).href);
   return r.ok?new Response(r.body,{headers:{'Content-Type':'image/webp','Cache-Control':'private, max-age=3600'}}):deny(404)
  }
  if(p.startsWith('/sandbox/')||p.startsWith('/azbuka/')){
   if(request.method!=='POST'||Number(request.headers.get('content-length'))>65536)return deny();
   const id=await userId(request,env);if(!id)return deny(401);
   const data=await request.json().catch(()=>null);if(!data)return deny(400);
   if(p.startsWith('/sandbox/')){
    const op=p.slice(9);
    if(!['profile','support','friend','accept','decline','remove','invite'].includes(op))return deny();
    return directory(env,op,id,data)
   }
   if(!/^\/azbuka\/(create|[A-Z2-9]{6}\/(join|state|settings|chat|start|draft|check|stop|leave|offline))$/.test(p))return deny(404);
   return azbuka.fetch(new Request('https://azbuka.internal'+p.slice(7),{method:'POST',headers:{'X-Azbuka-Account':id,'Content-Type':'application/json'},body:JSON.stringify(data.payload||{})}),{ROOMS:env.ALPHABET})
  }
  if(/^\/(rooms|online\/(?:spy|sketch|tribes)|api\/rooms)(?:\/|$)/.test(p)){
   if(/admin|sweep|notify|broadcast|webhook/.test(p))return deny();
   return rooms.fetch(request,{...env,SESSION_SECRET:await key(env)},ctx)
  }
  if(request.method!=='GET'||/^\/(app|android|admin|compat|api|online)\b/.test(p))return deny();
  return env.PREVIEW_ASSETS.fetch(request)
 }
};

// A socket may still be returned by getWebSockets after the close handshake.
// A second socket or a current HTTP poll can keep the same player online.
function withActiveSockets(Base){
 return class extends Base {
  connectedPlayerIds(){
   const ids=super.connectedPlayerIds(), live=new Set(), closing=new Set();
   for(const socket of this.ctx.getWebSockets()){
    const id=socket.deserializeAttachment()?.playerId;
    if(id)(socket.readyState===1?live:closing).add(String(id))
   }
   for(const id of closing)if(!live.has(id)&&!this.pollingPresence.has(id))ids.delete(id);
   return ids
  }
  async broadcastState(){
   if(!this.room)return;
   const connected=this.connectedPlayerIds();
   for(const socket of this.ctx.getWebSockets()){
    if(socket.readyState!==1)continue;
    const playerId=socket.deserializeAttachment()?.playerId;
    if(!playerId)continue;
    const state=this.atlasView(String(playerId),connected);
    try{socket.send(JSON.stringify({type:'state',state}))}
    catch(error){if(socket.readyState===1)console.warn('Preview state delivery failed',error)}
   }
  }
 }
}
export class QuartetRoom extends withActiveSockets(QuartetBase){
 atlasView(id,connected){return this.buildClientView(id,connected)}
}
export class BibleSketchRoom extends withActiveSockets(SketchBase){
 atlasView(id,connected){return hideInactiveLobbyPlayers(sketchView(this.room,id,connected))}
}
