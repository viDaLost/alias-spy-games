import fs from 'node:fs';
import {parseExpressionAt} from 'acorn';
import path from 'node:path';
import {transformSync,buildSync} from 'esbuild';
import {scriptSources,styleSources} from '../scripts/web-sources.mjs';
import {translateJS,readTranslations} from '../scripts/i18n-utils.mjs';
import '../scripts/sync-promised-land-art.mjs';
const root=process.cwd(),out='preview-dist/atlas';
if(!fs.existsSync('atlas/build.mjs'))throw Error('Run from repository root');
const read=f=>fs.readFileSync(f,'utf8');
function write(f,s){const to=path.join(out,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,s)}
function copy(f,as=f){fs.cpSync(f,path.join(out,as),{recursive:true})}
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of ['web','manifest.webmanifest'])copy(f);
copy('cloudflare/promised-land-preview/public','land');
copy('cloudflare/full-preview/public/vendor','vendor');
copy('cloudflare/reopening-preview/public/quartet-polling.js','quartet-polling.js');
copy('atlas/art','atlas/art');
buildSync({entryPoints:['cloudflare/full-preview/src/quartet-practice.js'],bundle:true,format:'iife',outfile:out+'/quartet-practice.js',minify:true});
if(fs.existsSync('cloudflare/bible-world-assets/panoramas'))copy('cloudflare/bible-world-assets/panoramas','world');
const ui=name=>fs.existsSync('atlas/ui/'+name)?read('atlas/ui/'+name):'';
const csp="default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: mediastream:; connect-src 'self' blob: wss://bible-games-atlas-preview-1218.vitaledanilov.workers.dev; frame-src 'self'; font-src 'self' data:; form-action 'self'; worker-src 'self' blob:";
write('_headers',`/*
  Content-Security-Policy: ${csp}
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex, nofollow
  Permissions-Policy: geolocation=()
/atlas/art/*
  Cache-Control: public, max-age=86400
/web/assets/*
  Cache-Control: public, max-age=3600
/web/data/*
  Cache-Control: public, max-age=3600
`);
const endpoint={'app-core-backend':'','quartet-backend':'','app-shell':'','promised-land-app':'/land/','bible-sketch-backend':'/online/sketch','spy-backend':'/online/spy','twelve-tribes-backend':'/online/tribes','app-observability':'/disabled'};
const config=`<script>for(const [name,path] of Object.entries(${JSON.stringify(endpoint)})){
 let meta=document.querySelector('meta[name="'+name+'"]');if(!meta){meta=document.createElement('meta');meta.name=name;document.head.append(meta)}meta.content=location.origin+path
}</script>`;
let html=read('index.html').replace(/<meta name="[^"]+" content="https:\/\/[^"]+"\s*\/>/g,'')
 .replace(/<meta http-equiv="Content-Security-Policy"[\s\S]*?<script src="web\/js\/telegram-launch-context.js[^>]+><\/script>/,`<meta http-equiv="Content-Security-Policy" content="${csp}">${config}<script src="/atlas/start.js"></script>`)
 .replace(/<div id="gamehub-boot-scene"[\s\S]*?<main class="menu-container/,`<div id="main-loader" role="status"><div id="a-boot"><img width="80" height="80" alt="" src="/web/assets/pwa/icon-192.png"><strong>Библейские игры</strong><span>Загружаем меню…</span></div></div><main class="menu-container`)
 .replace('<!-- build:catalog -->','<section id="atlas"></section><!-- build:catalog -->')
 .replace(/<!-- \/build:catalog -->[\s\S]*?<\/main>/,'</main><nav id="a-dock" hidden></nav><dialog id="a-dialog"></dialog>')
 .replace(/<link rel="stylesheet" href="web\/dist\/app[^>]+>/,'<link rel="stylesheet" href="/web/dist/atlas.css">')
 .replace('<title>Библейские игры</title>', '<title>Библейские игры · Preview</title>')
 .replace(/<img class="catalog-system-icon"/g,'<img loading="lazy" class="catalog-system-icon"')
 .replace(/<script id="app-language-bundles"[^>]+>[^<]+/,'<script id="app-language-bundles" type="application/json">'+JSON.stringify(Object.fromEntries(['ru','en','de','es'].map(l=>[l,'web/dist/atlas-'+l+'.js']))));
write('index.html',html);
write('atlas/start.js',ui('start.js'));
const compile=(s,loader='js')=>transformSync(s,{loader,target:'es2020',minifyWhitespace:true,minifySyntax:true,legalComments:'none'}).code;
const omit=/\/(?:home-[^/]+|channel-promo|network-warmup|catalog-carousel|install-app|offline|web-session|telemetry|presence-identity|presence-game-bridge|android-download-menu|startup-gamehub-loader|v22-home-art|admin-live-modal-safety|language-menu|bot-start-promo|feedback-survey|referral-survey|kids-ark-pairs.js|early-init|quartet-production-v43-loader|quartet-v4[3456]-[^/]+)\.(?:css|js)$/;
const styles=styleSources.filter(f=>!omit.test(f)&&!f.includes('admin-'));
write('web/dist/atlas.css',compile([...styles.map(read),ui('system.css'),ui('home.css'),ui('games.css'),ui('social.css')].join('\n'),'css'));
const dict=readTranslations(root);
function adapt(f,s){
 if(f.endsWith('/catalog-system.js'))s=s.replace('<img class="catalog-system-icon"', '<img loading="lazy" class="catalog-system-icon"');
 if(f.endsWith('/game-rules.js'))s=s.replace("root.addEventListener('click', (event) => {", "if(!root.dataset.atlasRules){root.dataset.atlasRules='on';root.addEventListener('click', (event) => {")
 .replace("    let wanted = BY_KEY.has(key)", "    } let wanted = BY_KEY.has(key)");
 if(f.endsWith('/room-qr-brand.js'))s=s
  .replace("canonical === 'bible-azbuka' ? inviteUrl : qrPayload","inviteUrl || qrPayload")
  .replaceAll("Telegram-ссылка","Ссылка Preview").replaceAll("Telegram-ссылку","ссылку Preview")
  .replace("if (typeof tg?.openTelegramLink","if (false && typeof tg?.openTelegramLink");
 if(f.endsWith('/sabbath-access.js'))s=s.replace("if(row[2]!=='UA')continue;", "if(row[2]==='RU'&&row[0]==='Маскав')row[0]='Москва'; if(row[2]!=='UA')continue;");
 if(f.endsWith('/catalog.js'))s=s.replace(/function renderLibrary[\s\S]*?function navigate/, 'function render(){ window.Atlas.refresh() } function navigate')
  .replace('render(true);','window.Atlas.mount(games);').replace('carousel = window.CatalogCarousel.mount({ feature, games, artwork, routeURL });','carousel = {updateGames:window.Atlas.mount};')
  .replace('if (signedProfile() && account?.profile)','if (account?.profile)').replace('if (!signedProfile()) return;','')
  .replace('...(preview ? [loadResource','...(true ? [loadResource').replace('json\', { preview }','json\', { preview: true }')
  .replace('if (!signedProfile() && (event.key', 'if ((event.key').replace('if (preview) window.FullPreviewMenu','window.FullPreviewMenu')
  .replace('if (url.href !== location.href) history.replaceState(null', 'if(!history.state?.atlasPlay && url.href !== location.href) history.replaceState(null');
 if(f.endsWith('/app.js'))s=s.replace('if (gameName === "moses-nile" && (fullCatalogPreview','if (gameName === "moses-nile" && !window.Atlas && (fullCatalogPreview')
  .replace('function cleanupActiveGame() {','function cleanupActiveGame() { window.Atlas?.dispose();')
  .replace('window.GameCatalog?.returnHome();','window.GameCatalog?.returnHome(); window.Atlas?.resume();')
  .replace('const res = await fetch(url, { cache: "no-store" });','const res = await fetch(url, {signal:window.Atlas?.signal});');
 if(f.endsWith('/room-invite.js'))s=s.replace(/https:\/\/cdnjs[^']+qrcode\.min\.js/,'/vendor/qrcode.min.js')
  .replace(/function buildUrl\(game, room\)[\s\S]*?function loadQrLibrary/, `function buildUrl(game,room){const code=buildStartParam(game,room);return code?location.origin+'/?join='+encodeURIComponent(code):''}
 async function getShareUrl(game,room){return buildUrl(game,room)} function loadQrLibrary`)
  .replaceAll('Telegram-ссылка','Ссылка Preview').replaceAll('Telegram-ссылку','ссылку Preview').replace('if (typeof window.Telegram?.WebApp?.openTelegramLink','if (false && typeof window.Telegram?.WebApp?.openTelegramLink');
 if(f.endsWith('/three-gate.js'))s=s.replace('if (!ok || !window.THREE)',"if(document.body.dataset.currentGame!=='sacred-word-loading')return; if (!ok || !window.THREE)");
 if(f.endsWith('/room-invite.js'))s=s.replace('Откройте «Сканировать QR» в «Библейских играх» на другом телефоне.', 'Наведите камеру другого телефона на QR-код, чтобы войти в Preview.');
 if(f.endsWith('/game-rules.js'))s=s.replace('offerOnEntry();','/* Help stays available without interrupting an active round. */');
 if(f.endsWith('/bible-sketch-launcher.js'))s=s.replace("script.onerror = () => reject(new Error('Не удалось загрузить Библейского художника'));","script.onerror = () => {gameScriptPromise=null;script.remove();reject(new Error('Не удалось загрузить Библейского художника'))};");
 if(f.endsWith('/sabbath-access.js'))s=s.replace(/'https:\/\/alias-spy-games-core[^']+'/g,'location.origin');
 return s;
}
const entries=scriptSources.filter(f=>!omit.test(f)&&!f.endsWith('/kids-ark-pairs.js'));
for(const lang of ['ru','en','de','es']){
 const local=lang!=='ru';
 const source=entries.map(f=>{
  let s=adapt(f,read(f));
  if(local)s=translateJS(s,dict[lang]).replace(/web\/(?:js|games|data)\/[A-Za-z0-9_./-]+/g,p=>{const alt=p.replace('web/', 'web/locales/'+lang+'/');return fs.existsSync(alt)?alt:p});
  return s;
 }).join('\n');
 let prefix='';
 if(local){
  const legacy=read('web/dist/'+fs.readdirSync('web/dist').find(x=>x.startsWith('app.'+lang+'.')));
  const start=legacy.indexOf('AppI18nDictionary=');
  if(start>=0)prefix=legacy.slice(0,parseExpressionAt(legacy,start+'AppI18nDictionary='.length,{ecmaVersion:'latest'}).end)+';';
 }
 write('web/dist/atlas-'+lang+'.js',compile([prefix,ui('home.js'),ui('social.js'),ui('life.js'),source].join('\n;\n')));
}
for(const f of ['web/games/moses-nile-v7/index.html','land/index.html','web/assets/bible-world-v2/play.html',...['de','en','es'].map(l=>'web/locales/'+l+'/games/moses-nile-v7/index.html')]){
 if(!fs.existsSync(out+'/'+f))continue;
 const s=read(out+'/'+f).replace(/<script src="https:\/\/telegram.org[^>]+><\/script>/g,'').replace(/<script>\s*if\(!window\.THREE\)document\.write[\s\S]*?<\/script>/,'')
 .replace(/<meta name="app-game-access" content="root"[^>]*>/,'')
 .replace(/src="[^"]*standalone-app-access.js[^"]*"/,'src="/atlas/access.js"')
 .replace('<head>','<head>'+config+'<script src="/atlas/frame.js"></script>')
 .replace('</head>','<link rel="stylesheet" href="/atlas/frame.css"></head>')
 .replace('../icons/unified-v1/bible-world.webp','/atlas/art/bible-world.webp');
 write(f,s);
}
write('atlas/access.js',read('web/js/standalone-app-access.js').replace(/'https:\/\/alias-spy-games-[^']+'/g,'location.origin'));
write('atlas/frame.js',read('cloudflare/full-preview/public/display-preferences.js').replace("if (!documentRoot.hasAttribute('data-full-preview') && !documentRoot.hasAttribute('data-game-catalog')) return;",'')+ui('frame.js'));
write('atlas/frame.css',ui('system.css')+ui('frame.css'));
for(const lang of ['','locales/en/','locales/de/','locales/es/']){
 const p='web/'+lang+'games/bible-azbuka.';
 if(fs.existsSync(out+'/'+p+'css')){write(p+'css',read(out+'/'+p+'css')+ui('azbuka.css'));write(p+'html',read(out+'/'+p+'html').replace('web/assets/icons/unified-v1/bible-azbuka.webp','/atlas/art/bible-azbuka.webp'))}
}
for(const f of fs.readdirSync(out,{recursive:true})){
 if(!/\.(?:js|html|mjs)$/.test(f)||f.includes('/vendor/'))continue;
 const before=read(out+'/'+f);
 const after=before.replaceAll("https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js","/vendor/qrcode.min.js")
  .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','/web/vendor/three.min.js')
  .replace(/https:\/\/alias-spy-games-[a-z0-9-]+\.vitaledanilov\.workers\.dev/g,'https://isolated.invalid').replace(/https:\/\/script\.google\.com\/macros\/s\/[^"'\s]+\/exec/g,'/atlas/legacy');
 if(before!==after)write(f,after);
}
console.log('Preview ready at',out);
// Modify the release copies only. Never change the working Android or Pages bundles.
for(const f of fs.readdirSync(out,{recursive:true})){
 if(!/\/(alias|game-v75|sacred-word|board3d|quartet)\.js$/.test(f))continue;
 const old=read(out+'/'+f),src=old
  .replace('setTimeout(aliasShowResults, 250);', 'const entry=window.AtlasLife.entry;setTimeout(()=>{if(entry===window.AtlasLife.entry&&document.body.dataset.currentGame==="alias")aliasShowResults()},250);')
  .replace('lowPowerDevice ? 1000 / 30 : 1000 / 60','1000 / (lowPowerDevice ? 30 : (window.AtlasFrame?.fps() || window.AtlasLife?.fps() || 60))')
  .replace('now - lastFrameAt < frameInterval','now - lastFrameAt + 0.6 < frameInterval')
  .replace('state.playing && !state.paused ? 60 : 15','state.playing && !state.paused ? (window.GameDisplay.lowGraphics()?30:window.AtlasFrame.fps()) : 15')
  .replace('0xffe8bd, 0x4f4838, .42','0xffedcb, 0x46465d, .49')
  .replace('0xffffff, 0x9d8c6a, 0.66','0xfff7e6, 0x807d89, 0.71');
 if(old!==src)write(f,src);
}
for(const p of ['web/games/alias.js','web/locales/en/games/alias.js','web/locales/es/games/alias.js','web/locales/de/games/alias.js']){
 if(!fs.existsSync(out+'/'+p))continue;
 const js=read(out+'/'+p).replaceAll('>✅</button>','>Да</button>').replaceAll('>❌</button>','>Нет</button>').replaceAll('>⏭️</button>','>Далее</button>')
   .replaceAll('✅','+').replaceAll('❌','−').replaceAll('⏭️','»').replaceAll('⏰ ','').replaceAll('⟲ ','').replace(/ \((Enter|Backspace|Space)\)/g,'');
 write(p,p==='web/games/alias.js'?js.replaceAll(' секунд<',' с<').replaceAll(' секунд`',' с`'):js.replaceAll('>Да</button>','>+</button>').replaceAll('>Нет</button>','>−</button>').replaceAll('>Далее</button>','>»</button>'));
}
// The matching keys remain the originals. Art is packed as a 6 x 10 sheet, loaded only by this game.
const animals=Array.from('🦁🐯🐻🐼🦊🐶🐱🐭🐹🐰🦝🦓🦒🐘🦏🐪🐴🐮🐷🐸🐵🦍🐔🐧🐦🦉🦆🦅🐝🦋🐢🐬🐳🦈🐙🦀🦞🐍🦎🐊🦜🦚🦢🦛🐟🦑🦔🦘🐋🦐🐠🐡🦭🦦🕊🌈🐚⚓🌿🌊');
if(animals.length!==60)throw Error('Incorrect deck');
const artHelper=`const atlasAnimals=${JSON.stringify(animals)};
function atlasAnimal(icon){
  const n=atlasAnimals.indexOf(Array.from(icon)[0]);
  if(n<0)return '';
  return '<span class="ark-portrait" style="background-position:'+((n%6)*20)+'% '+(Math.floor(n/6)*100/9)+'%"></span>';
}
`;
for(const lang of ['','locales/en/','locales/de/','locales/es/']){
 const p='web/'+lang+'games/kids-ark-pairs.js';
 if(!fs.existsSync(out+'/'+p))continue;
 const old=read(out+'/'+p);
 const js=old.replace('const ANIMAL_NAMES =',artHelper+'const ANIMAL_NAMES =')
  .replace('<span>${card.emoji}</span>','${atlasAnimal(card.emoji)}')
  .replace('<span>${collection.back}</span>','<img alt="" src="/atlas/art/kids-ark-pairs-sm.webp">')
  .replace('${mode.icon}</span>', '${atlasAnimal(key==="calm"?"🐻":"🐬")}</span>')
  .replace('${collection.icon}</span>','${atlasAnimal(key==="ark"?"🦁":key==="safari"?"🦒":"🐳")}</span>')
  .replace('${collection.icon} ${collection.label} · ${mode.icon} ${mode.label}','${collection.label} · ${mode.label}')
  .replace('>↻</button>','><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 4v7h-7M21 11a9 9 0 1 0-1 6"/></svg></button>')
  .replaceAll('>🛳️</','><img alt="" src="/atlas/art/kids-ark-pairs-sm.webp"></')
  .replace('${starRow}</div>','${Array.from({length:3},(_,i)=>\x27<svg viewBox="0 0 24 24" width="36" height="36" fill="\x27+(i<result.stars?"#ffbd23":"#d4def2")+\x27"><path d="m12 1 3.35 7.1 7.65 1-5.6 5.3 1.4 7.6-6.8-3.7L5.2 22l1.4-7.6L1 9.1l7.65-1Z"/></svg>\x27).join("")}</div>')
  .replaceAll('🏆 ','').replaceAll('🎯 ','').replaceAll('🌈 ','');
 if(!js.includes('function atlasAnimal(')||!js.includes('atlasAnimal(card.emoji)'))throw Error(p);
 write(p,js)
}
