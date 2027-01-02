import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { styleSources, scriptSources, adminScriptSources } from './web-sources.mjs';

const root = process.cwd();
const failures = [];
const warnings = [];
// Installed dependencies are not project sources: they carry their own broken-looking
// relative references and bundled vendor HTML, and scanning them makes the result depend
// on whether `npm install` has run.
const ignoredDirs = new Set(['.git', 'node_modules', 'build', '.gradle', 'preview-dist']);
// Замороженная копия старой версии приложения. Это музейный экспонат, а не
// исходники: ссылки в ней относительны её собственного корня, а часть данных
// была повреждена ещё тогда. Чинить их значило бы показывать в превью не ту
// версию, которую просили посмотреть.
const frozenDirs = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  if (entry.isDirectory() && ignoredDirs.has(entry.name)) return [];
  const full = path.join(dir, entry.name);
  if (frozenDirs.includes(path.relative(root, full).replaceAll(path.sep, '/'))) return [];
  return entry.isDirectory() ? walk(full) : [full];
});
const rel = (file) => path.relative(root, file).replaceAll(path.sep, '/');
const files = walk(root);

// Standalone preview sources are copied into an isolated Cloudflare bundle by their
// deployment workflow. Their vendor files are injected at build time and the subtree is
// intentionally not part of the production web reachability graph.
const previewOnlyPrefixes = ['web/games/moses-nile-v7/', ...['en','de','es'].map(lang=>`web/locales/${lang}/games/moses-nile-v7/`)];
const isPreviewOnly = (file) => previewOnlyPrefixes.some((prefix) => rel(file).startsWith(prefix));
// These templates use the paths in preview-dist after build.mjs copies the assets.
const previewTemplates = ['cloudflare/full-preview/public/', 'cloudflare/reopening-preview/public/'];

for (const file of files.filter((f) => /\.m?js$/.test(f))) {
  try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); }
  catch (error) { failures.push(`JS syntax: ${rel(file)}\n${error.stderr?.toString() || error.message}`); }
}

for (const file of files.filter((f) => f.endsWith('.json'))) {
  try { JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (error) { failures.push(`JSON invalid: ${rel(file)} — ${error.message}`); }
}

// Раньше здесь стоял запрет: manifest.webmanifest, sw.js и любые упоминания
// service worker считались ошибкой. Запрет снят по прямой просьбе владельца
// проекта — на iPhone своего приложения нет, и ярлык на главном экране с игрой
// без интернета остаётся единственным способом получить то же, что даёт
// Android-приложение.
//
// Вместо запрета проверяется целостность: половина обвязки хуже, чем её
// отсутствие. Манифест без работника не даст офлайна, работник без манифеста —
// ярлыка, а забытая регистрация оставит и то и другое мёртвым грузом.
const pwaFiles = ['manifest.webmanifest', 'sw.js'];
const pwaPresent = pwaFiles.filter((name) => fs.existsSync(path.join(root, name)));
if (pwaPresent.length && pwaPresent.length !== pwaFiles.length) {
  failures.push(`PWA is half-wired: found ${pwaPresent.join(', ')} without ${pwaFiles.filter((name) => !pwaPresent.includes(name)).join(', ')}`);
}
if (pwaPresent.length === pwaFiles.length) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (!html.includes('rel="manifest"')) failures.push('index.html does not link manifest.webmanifest');
  if (!html.includes('apple-touch-icon')) failures.push('index.html has no apple-touch-icon for the iOS home screen');
  const registers = scriptSources.some((src) => /navigator\.serviceWorker\.register/.test(fs.readFileSync(path.join(root, src), 'utf8')));
  if (!registers) failures.push('sw.js ships but nothing in the bundle registers it');
}

const searchable = files.filter((f) => /\.(?:html|js|css|md)$/i.test(f) && !isPreviewOnly(f)
  && !previewTemplates.some((prefix) => rel(f).startsWith(prefix)));

const markdownLinkRegex = /\[[^\]]*\]\((?!https?:|mailto:|#)([^)#\s]+)(?:#[^)]+)?\)/g;
for (const file of files.filter((f) => f.endsWith('.md'))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(markdownLinkRegex)) {
    const target = path.resolve(path.dirname(file), decodeURI(match[1]));
    if (!fs.existsSync(target)) failures.push(`Broken Markdown link in ${rel(file)}: ${match[1]}`);
  }
}

const embeddedWorld = path.join(root, 'web/assets/bible-world-v2');
const embeddedWorldReferences = new Set();
for (const file of files.filter((file) => file.startsWith(embeddedWorld + path.sep))) {
  const source = fs.readFileSync(file, 'utf8');
  const references = source.matchAll(/(?:<[^>]*?\b(?:src|href)=|\bfrom\s+)(["'])(\.{0,2}\/?[^:"'?#]+)(?:[?#][^"']*)?\1/g);
  for (const [, , ref] of references) {
    const target = path.resolve(path.dirname(file), ref);
    if (!fs.existsSync(target)) failures.push(`Broken embedded game reference in ${rel(file)}: ${ref}`);
    else embeddedWorldReferences.add(rel(target));
  }
}

const localRefRegex = /(?:src|href)=["'](?!https?:|data:|#|mailto:|tel:)([^"'?]+)|["'`](web\/(?:assets|data|games)\/[A-Za-z0-9_./-]+)[?"'`]/g;

/*
  Ссылка считается от корня того сайта, где файл живёт, а не от корня
  репозитория. Приложение раздаётся из корня, и там это одно и то же; а вот
  превью на Cloudflare — самодостаточный бандл: `cloudflare/<воркер>/public`
  для него и есть «/», и «style.css» в нём указывает на соседа. Считать такую
  ссылку от корня репозитория — значит объявить сломанным то, что работает.
*/
const siteRootOf = (file) => {
  // A game iframe resolves HTML links relative to its own document, like the browser.
  if (rel(file).startsWith('web/games/') && file.endsWith('/index.html')) return path.dirname(file);
  const parts = rel(file).split('/');
  if (parts[0] === 'cloudflare' && parts[2] === 'public') {
    return path.join(root, parts[0], parts[1], parts[2]);
  }
  // Рекламный ролик — самостоятельная страница: её открывают из её же папки
  // (promo/<ролик>/index.html), и «shots/…» в ней указывает на соседей.
  if (parts[0] === 'promo' && parts.length > 2) return path.join(root, parts[0], parts[1]);
  return root;
};

for (const file of searchable.filter((f) => /\.(?:html|js|css)$/i.test(f) && !f.startsWith(embeddedWorld + path.sep))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(localRefRegex)) {
    const ref = match[1] || match[2];
    if (!ref || ref.startsWith('javascript:') || ref.includes('${')) continue;
    const target = path.resolve(siteRootOf(file), ref.replace(/^\//, ''));
    if (!fs.existsSync(target)) failures.push(`Broken local reference in ${rel(file)}: ${ref}`);
  }
}

// The catalog substitutes the thumbnail directory in every unified game icon path.
const iconRoot = path.join(root, 'web/assets/icons');
for (const name of fs.readdirSync(path.join(iconRoot, 'unified-v1'))) {
  if (name.endsWith('.webp') && !fs.existsSync(path.join(iconRoot, 'catalog-v1', name))) {
    failures.push(`Missing catalog thumbnail: web/assets/icons/catalog-v1/${name}`);
  }
}

// A path built with a template literal -- `web/assets/icons/${name}.webp` -- is invisible
// to the check above, which skips anything containing a placeholder. That is how a whole
// set of icon preloads kept 404ing after the files were converted to WebP: no literal
// string ever named them. The placeholder cannot be resolved, but the parts around it can:
// the directory has to exist, and something in it has to carry the literal extension.
const templateRefRegex = /`(web\/(?:assets|data|games)\/[A-Za-z0-9_./-]*)\$\{[^`]*?\}([A-Za-z0-9_.?=&${}-]*)`/g;
for (const file of searchable.filter((f) => /\.(?:html|js)$/i.test(f))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(templateRefRegex)) {
    const dir = match[1].replace(/[^/]*$/, '');
    const suffix = match[2].split('?')[0];
    const target = path.join(root, dir);
    if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) {
      failures.push(`Broken composed reference in ${rel(file)}: no such directory ${dir}`);
      continue;
    }
    // path.extname('.webp') is '' -- a leading dot reads as a dotfile -- so take the
    // extension off the suffix directly.
    const extension = suffix.match(/\.[A-Za-z0-9]+$/)?.[0];
    if (!extension) continue;
    if (!fs.readdirSync(target).some((entry) => entry.toLowerCase().endsWith(extension.toLowerCase()))) {
      failures.push(`Broken composed reference in ${rel(file)}: ${dir}\${...}${suffix} matches no ${extension} file`);
    }
  }
}

// Some art is assembled at runtime from ASSET_ROOT + filename, so the full path never
// appears as one literal string in a source file. Keep the allowlist narrow and explicit.
const dynamicPublishedFiles = new Set([
  // Loaded by relative paths from isolated game documents, and copied to the Worker.
  'web/js/standalone-app-access.js',
  ...['en', 'de', 'es'].map((lang) => `web/locales/${lang}/js/standalone-app-access.js`),
  // Cached Bible World launchers still use this redirect to the public entry.
  'web/assets/bible-world-v2/index.html',
  // The Telegram launch context resolves the profile script after language selection.
  ...['en', 'de', 'es'].map((lang) => `web/locales/${lang}/js/social-dock-v2.js`),
  'web/assets/home-gamehub-parallax-v1/01-gamehub-base.webp',
  'web/assets/home-gamehub-parallax-v1/02-atmosphere.webp',
  'web/assets/home-gamehub-parallax-v1/03-architecture.webp',
  'web/assets/home-gamehub-parallax-v1/04-game-icons.webp',
  'web/assets/home-gamehub-parallax-v1/05-game-library.webp',
  'web/assets/home-gamehub-parallax-v1/menu-still.webp',
  'web/assets/startup-loader/portal-01.webp',
]);

/*
  Каталоги, где имя файла собирается в коде целиком: `art/${dir}/${slug}.webp`
  у «Земли обетованной» никогда не встречается в исходниках как готовая строка,
  а перечислять восемьдесят четыре имени поимённо — значит завести список,
  который разъедется с папкой при первом же переименовании.

  Сюда же две одиночные картинки игры: они лежат среди файлов других игр, но
  на них пока ничто не ссылается — игра живёт в превью и в само приложение ещё
  не подключена. Когда подключится, ссылки появятся, и эти две строки уйдут.
*/
const dynamicPublishedPrefixes = [
  'web/assets/promised-land/',
  // The treasure type and graphics preference choose the filename at runtime.
  'web/assets/biblical-match-three/excavation/',
];
const dynamicSingles = new Set([
  'web/assets/icons/promised-land-v2.webp',
  'web/assets/game-scenes/scenes/promised-land.webp',
]);

// Runtime catalogs may point at media directly (for example one illustration per
// Quartet card), so JSON participates in the published-file reachability graph.
// .webmanifest тоже ссылается на опубликованные файлы: иконки главного экрана
// живут только в нём, и без него они выглядят брошенными.
const runtimeReferenceFiles = files.filter((file) => /\.(?:html|js|css|json|webmanifest|kt|gradle)$/i.test(file));
const runtimeReferenceText = new Map(
  runtimeReferenceFiles.map((file) => [file, fs.readFileSync(file, 'utf8')])
);
const bundleInputs = [...styleSources, ...scriptSources, ...adminScriptSources];
const bundledSources = new Set([...bundleInputs, ...['en','de','es'].flatMap(lang=>bundleInputs.map(file=>`web/locales/${lang}/${file.replace(/^web\//,'')}`))]);
/*
  Точечные файлы — не опубликованные картинки, а служебные метки: .gitkeep
  держит в git пустую папку, куда картинки только собираются положить. Требовать
  на них ссылку из кода бессмысленно.
*/
const publishedFiles = files.filter((file) => rel(file).startsWith('web/')
  && !isPreviewOnly(file)
  && !path.basename(file).startsWith('.'));

for (const file of publishedFiles) {
  const name = rel(file);
  const aliases = [name];
  if (name.startsWith('web/assets/') || name.startsWith('web/data/')) aliases.push(name.slice(4));

  const referenced = embeddedWorldReferences.has(name) || runtimeReferenceFiles.some((source) => {
    if (source === file) return false;
    const text = runtimeReferenceText.get(source) || '';
    return aliases.some((alias) => text.includes(alias));
  });

  const dynamic = dynamicPublishedFiles.has(name) || dynamicSingles.has(name)
    || dynamicPublishedPrefixes.some((prefix) => name.startsWith(prefix));
  if (!referenced && !dynamic && !bundledSources.has(name)) {
    failures.push(`Unreferenced published file: ${name}`);
  }
}

// The eager stylesheets and scripts reach the browser through web/dist, so their own
// paths no longer appear in index.html. They are reachable by being in the bundle.
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [kind, pattern] of [['stylesheet', /<link rel="stylesheet" href="(web\/dist\/app\.[0-9a-f]+\.css)"/], ['script', /"ru":"(web\/dist\/app\.[0-9a-f]+\.js)"/]]) {
  const built = indexHtml.match(pattern)?.[1];
  if (!built) failures.push(`index.html does not reference a built bundle ${kind}`);
  else if (!fs.existsSync(path.join(root, built))) failures.push(`Built bundle ${kind} is missing: ${built}`);
}
for (const source of [...styleSources, ...scriptSources, ...adminScriptSources]) {
  if (!fs.existsSync(path.join(root, source))) failures.push(`Bundle source is missing: ${source}`);
}
const distFiles = files.filter((f) => rel(f).startsWith('web/dist/')).map(rel);
const eagerPaths = [...indexHtml.matchAll(/web\/dist\/app\.(?:(?:en|de|es)\.)?[0-9a-f]+\.js/g)].map(match=>match[0]);
const eagerText = eagerPaths.filter(file=>fs.existsSync(file)).map(file=>fs.readFileSync(file,'utf8')).join('\n');
const staleDist = distFiles.filter((name) => !indexHtml.includes(name) && !eagerText.includes(name));
if (staleDist.length) failures.push(`Stale build output not referenced by index.html: ${staleDist.join(', ')}`);

/*
  Every published raster ships in WebP at its display resolution, so the 600 KiB
  budget applies to everything the браузер может запросить.

  Исключение — исходники иконок в scripts/art: они не публикуются и в браузер не
  попадают, из них сборочные скрипты режут WebP нужного размера. Присланная
  картинка приходит как есть, с прозрачностью и в полном разрешении, и сжимать
  её до бюджета страницы значило бы портить исходник ради правила, которое
  описывает совсем другое. Свой потолок у них тоже есть — вчетверо больше.
*/
const ART_PREFIX = 'scripts/art/';
for (const file of files.filter((f) => /\.(?:png|jpe?g|webp)$/i.test(f))) {
  const size = fs.statSync(file).size;
  const source = rel(file).startsWith(ART_PREFIX);
  const budget = (source ? 2400 : 600) * 1024;
  if (size <= budget) continue;
  failures.push(`${source ? 'Source image' : 'Image'} over ${budget / 1024} KiB: `
    + `${rel(file)} (${Math.round(size / 1024)} KiB)`);
}

if (warnings.length) console.warn(`Project warnings (${warnings.length}):\n\n${warnings.join('\n\n')}`);
if (failures.length) {
  console.error(`Project check failed (${failures.length}):\n\n${failures.join('\n\n')}`);
  process.exit(1);
}
console.log(`OK: ${files.length} files checked; syntax, JSON, links, published-file reachability and PWA wiring are valid.`);
