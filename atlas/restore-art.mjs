// Download only the immutable art from our own earlier isolated preview.
// Every WebP must match the pinned build exactly. Fall back to the source build in CI.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {scenes} from '../web/assets/bible-world-v2/scenes.mjs';
import {basename} from 'node:path';
const root='cloudflare/bible-world-assets/panoramas';
const hashes=JSON.parse(await fs.readFile('atlas/panoramas.json','utf8'));
const items=[...new Set(scenes.map(x=>basename(x.image)))];
if(items.length!==60)throw Error('Missing scenes');
await fs.mkdir(root,{recursive:true});
async function pull(scene){
 if(!/^[a-z0-9-]+-4k\.webp$/.test(scene)||!hashes[scene])throw Error('Unknown scene');
 const r=await fetch('https://bible-games-atlas-preview-1218.vitaledanilov.workers.dev/bible-world/panorama',{
  method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene}),signal:AbortSignal.timeout(45000)
 });
 if(!r.ok||r.headers.get('content-type')!=='image/webp')throw Error('Unavailable image '+scene);
 const data=new Uint8Array(await r.arrayBuffer());
 if(createHash('sha256').update(data).digest('hex')!==hashes[scene])throw Error('Preview image changed '+scene);
 await fs.writeFile(root+'/'+scene,data)
}
for(let i=0;i<items.length;i+=4)await Promise.all(items.slice(i,i+4).map(pull));
console.log('Verified all 60 preview panoramas against the SHA-256 manifest.');
