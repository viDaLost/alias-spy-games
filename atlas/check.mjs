import fs from 'node:fs';
import assert from 'node:assert/strict';
const conf=JSON.parse(fs.readFileSync('atlas/wrangler.jsonc'));
assert.equal(conf.name,'bible-games-atlas-preview-1218');
assert.equal(conf.main,'worker.mjs');
for(const k of Object.keys(conf))assert.ok(['name','main','assets','workers_dev','preview_urls','compatibility_date','durable_objects','migrations'].includes(k),k);
assert.equal(conf.durable_objects.bindings.length,7);
for(const b of conf.durable_objects.bindings)assert.deepEqual(Object.keys(b).sort(),['class_name','name']);
const dir='preview-dist/atlas/',files=fs.readdirSync(dir,{recursive:true});
assert.equal(files.filter(f=>f.startsWith('world/')&&f.endsWith('.webp')).length,60);
assert.equal(files.filter(f=>f.startsWith('atlas/art/')&&f.endsWith('-sm.webp')).length,19);
for(const f of files.filter(x=>/\.(?:html|js|mjs)$/.test(x)&&!x.includes('/vendor/'))){
 const source=fs.readFileSync(dir+f,'utf8');assert.ok(!source.includes('cdnjs.cloudflare.com/ajax/libs/qrcodejs'),f);
 assert.doesNotMatch(source,/https:\/\/alias-spy-games-[a-z-]+\.vitaledanilov\.workers\.dev|script\.google\.com\/macros\/s\//,f)
}
for(const f of ['index.html','_headers'])assert.match(fs.readFileSync(dir+f,'utf8'),/connect-src 'self' blob: wss:\/\/bible-games-atlas-preview-1218\.vitaledanilov\.workers\.dev;/);
console.log('PASS isolated worker, CSP, assets and no production Worker or GAS URLs');
