const fs = require("node:fs");
process.chdir(__dirname);
fs.mkdirSync("dist", { recursive: true });
const read = (k) => fs.readFileSync(k, "utf8");
let html = read("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () => "<style>" + read("style.css") + "</style>",
  )
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, n) => "<script>\n" + read(n) + "\n</script>",
  );
const files = fs
    .readdirSync("assets")
    .filter((n) => /\.(webp|mp3)$/.test(n))
    .sort(),
  inline = {};
for (let n of files)
  inline[n] =
    "data:" +
    (n.endsWith(".mp3") ? "audio/mpeg" : "image/webp") +
    ";base64," +
    fs.readFileSync("assets/" + n).toString("base64");
const pack = Object.fromEntries(
  files
    .filter((n) => n.endsWith(".webp"))
    .map((n) => [n.split(".")[0], inline[n]]),
);
let offline = html
  .replace(/url\(assets\/(\w+)\.webp\)/g, "var(--sheet-$1)")
  .replace("assets/score.mp3", () => inline["score.mp3"])
  .replace(
    /im.src\s*=\s*["']assets\/["']\s*\+\s*k\s*\+\s*["'].webp["']/,
    "im.src=pack[k]",
  )
  .replace(
    "<style>",
    () =>
      "<script>const pack=" +
      JSON.stringify(pack) +
      ';for(let [n,u] of Object.entries(pack))document.documentElement.style.setProperty("--sheet-"+n,"url("+u+")");</script><style>',
  );
if (offline.includes("assets/")) throw Error("Unresolved asset");
fs.writeFileSync("dist/Archaeologist.html", offline);
fs.writeFileSync("dist/web.html", html);
fs.writeFileSync(
  "dist/worker.mjs",
  files.map((n, i) => `import file${i} from "./${n}";`).join("\n") +
    `
import page from "./web.html";
const files={"/":page,"/index.html":page,${files.map((n, i) => `"/assets/${n}":file${i}`).join(",")}};
export default {async fetch(req){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(!Object.hasOwn(files,path))return new Response('Not found',{status:404});
 const body=files[path],audio=path.endsWith('.mp3'),html=path==='/'||path.endsWith('.html');
 const headers={'Content-Type':html?'text/html; charset=utf-8':audio?'audio/mpeg':'image/webp','Cache-Control':html?'no-cache':'public, max-age=3600','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 if(audio){
 headers['Accept-Ranges']='bytes';
 const range=/^bytes=(\\d+)-(\\d*)$/.exec(req.headers.get('range')||'');
 if(range){const from=+range[1],to=Math.min(body.byteLength-1,range[2]===''?body.byteLength-1:+range[2]);
 if(from>to)return new Response(null,{status:416});
 headers['Content-Range']='bytes '+from+'-'+to+'/'+body.byteLength;
 return new Response(req.method==='HEAD'?null:body.slice(from,to+1),{status:206,headers})}
 }
 return new Response(req.method==='HEAD'?null:body,{headers})
}}`,
);
