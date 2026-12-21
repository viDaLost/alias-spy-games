"""Generate an isolated, read-only Worker module. No bindings required."""
import pathlib, json,base64,gzip,mimetypes
root=pathlib.Path(__file__).parent
files={}
for pat in ('index.html','*.js','*.css','text/*.json'):
 for path in root.glob(pat):
  name='/'+path.relative_to(root).as_posix()
  files[name]=[mimetypes.guess_type(name)[0],base64.b64encode(gzip.compress(path.read_bytes(),mtime=0)).decode()]
worker="""export default {
 async fetch(request) {
 const path=new URL(request.url).pathname
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
 const asset=assets[path==='/'?'/index.html':path]
 if(!asset)return new Response('Страница не найдена',{status:404})
 const bytes=Uint8Array.from(atob(asset[1]),s=>s.charCodeAt(0))
 const content=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(request.method==='HEAD'?null:content,{headers:{
 'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-cache','X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
 'Content-Security-Policy':"default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'"
 }})
 }
}
"""
(root/'worker.mjs').write_text('const assets='+json.dumps(files)+';\n'+worker)
