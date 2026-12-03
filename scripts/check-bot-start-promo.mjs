import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const root = process.cwd();
const BOT_URL = 'https://t.me/bibleiskie_bot?start=games';
const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'], ['.woff2', 'font/woff2'],
]);
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  const target = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!target.startsWith(root + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }
  response.writeHead(200, { 'Content-Type': mime.get(path.extname(target)) || 'application/octet-stream' });
  response.end(fs.readFileSync(target));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseURL = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_BIN || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});


const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
await context.addInitScript(() => {
  window.__openedTelegramLinks = [];
  window.__botBannerShown = false;
  new MutationObserver(() => {
    if (document.querySelector('#bot-start-promo[open]')) window.__botBannerShown = true;
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  window.Telegram = {
    WebApp: {
      initData: 'signed-test-data',
      initDataUnsafe: { user: { id: 5883903220, first_name: 'Тест' } },
      ready() {}, expand() {}, colorScheme: 'light', onEvent() {}, offEvent() {},
      setHeaderColor() {}, setBackgroundColor() {}, disableVerticalSwipes() {},
      openTelegramLink(url) { window.__openedTelegramLinks.push(String(url)); },
      MainButton: { show() {}, hide() {} }, BackButton: { show() {}, hide() {}, onClick() {} },
      HapticFeedback: { impactOccurred() {}, notificationOccurred() {}, selectionChanged() {} },
    },
  };
});
const page = await context.newPage();
const crashes = [];
page.on('pageerror', (error) => crashes.push(String(error?.message || error)));
/*
  Один перехватчик на всё. Отдельное правило для telegram.org не годится:
  Playwright примеряет правила с конца, и общее правило перебивало бы его —
  SDK приезжал бы JSON-ом, а страница падала на разборе.
*/
let started = true;
let unavailable = false;
let releaseAccess;
const delayedAccess = new Promise(resolve => { releaseAccess = resolve; });
await page.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(baseURL)) return route.continue();
  if (url.startsWith('https://telegram.org/')) return route.fulfill({ contentType: 'text/javascript', body: '' });
  if (new URL(url).pathname === '/app/access') {
    await delayedAccess;
    if (unavailable) return route.abort();
    return route.fulfill({ json: { success: true, allowed: true, userId: '5883903220', botDialogStarted: started } });
  }
  let body = {};
  try { body = route.request().postDataJSON() || {}; } catch { /* не наш запрос */ }
  const action = String((body.payload || body).action || '');
  let response = { success: true, isBanned: false, lastGames: [], rooms: [], answered: true };
  if (action === 'adminRoleStatus') response = { success: true, isRoot: false, isAdmin: false, userId: '5883903220' };
  return route.fulfill({ contentType: 'application/json', body: JSON.stringify(response) });
});

try {
  await page.goto(baseURL);
  const gate = page.locator('#bot-start-promo');
  const status = () => page.evaluate(() => window.AppAccess.botDialog());
  await page.waitForFunction(() => document.documentElement.classList.contains('app-ui-ready'));
  assert.equal(await status(), 'checking');
  assert.equal(await gate.count(), 0, 'pending verification must leave the catalog visible');
  await page.locator('#open-settings').click();
  await page.locator('#settings-dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#catalog-games [data-launch="alias"]').click();
  assert.equal(await page.evaluate(() => document.body.dataset.mode === 'game'), false);
  releaseAccess();
  await page.waitForFunction(() => document.body.dataset.currentGame === 'alias');
  assert.equal(await page.evaluate(() => window.__botBannerShown), false, 'a confirmed user should never see the banner');

  started = false;
  unavailable = true;
  await page.goto(baseURL);
  await page.waitForFunction(() => window.AppAccess?.botDialog() === 'error');
  assert.equal(await gate.count(), 0, 'a connection error is not proof of a missing chat');
  unavailable = false;
  await gate.waitFor({ timeout: 12_000 });
  assert.equal(await status(), 'required', 'verification should retry in the background');
  unavailable = true;
  await page.evaluate(() => window.AppAccess.verify());
  unavailable = false;
  assert.equal(await gate.isVisible(), true, 'a failed refresh must keep a confirmed requirement');
  await page.keyboard.press('Escape');
  await gate.locator('[data-bot-start-open]').click();
  assert.deepEqual(await page.evaluate(() => window.__openedTelegramLinks), [BOT_URL]);
  assert.equal(await gate.isVisible(), true);
  await page.evaluate(async () => { window.showGame('alias'); await window.openBiblicalMatchThree(); });
  assert.equal(await page.evaluate(() => document.body.dataset.mode === 'game'), false);
  await page.reload();
  await page.waitForFunction(() => window.AppAccess?.botDialog() === 'required');
  started = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await gate.waitFor({state:'detached'});
  assert.equal(await status(), 'confirmed');
  assert.equal(await page.evaluate(() => window.AppAccess.allowed()), true);
  await page.reload();
  await page.waitForFunction(() => window.AppAccess?.allowed());
  assert.equal(await gate.count(), 0);
  assert.deepEqual(crashes, []);
} finally {
  releaseAccess();
  await browser.close();
  server.close();
}
console.log('Bot dialog gate passed: catalog during the check, deferred launch, background retry, confirmed requirement and return.');
