const fs=require('fs')
let assets=Object.fromEntries(fs.readdirSync('.').filter(f=>/\.(webp|css|html|js)$/.test(f)).map(f=>[f,fs.readFileSync(f).toString('base64')]))
const worker=`const files=${JSON.stringify(assets)}
const types={webp:"image/webp",css:"text/css; charset=utf-8",js:"text/javascript; charset=utf-8",html:"text/html; charset=utf-8"}
function decode(input){let raw=atob(input),buf=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);return buf}
export default {
 fetch(req){
 const path=new URL(req.url).pathname.slice(1)||"index.html"
 if(!Object.prototype.hasOwnProperty.call(files,path))return new Response('Not found',{status:404})
 const ext=path.split('.').pop()
 return new Response(req.method==='HEAD'?null:decode(files[path]),{headers:{'Content-Type':types[ext],'Cache-Control':ext==='webp'?'public, max-age=86400':'no-cache','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}})
 }
}`
fs.writeFileSync('../worker.mjs',worker)
