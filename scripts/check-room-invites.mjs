import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { register } from 'node:module';
import { JSDOM } from 'jsdom';
import { isBundled } from './web-sources.mjs';
import { coreWorkerHasLayer } from './core-worker-chain.mjs';

register('./lib/cloudflare-workers-loader.mjs', import.meta.url);
const { default: core } = await import('../cloudflare/app-core-worker/src/index-v12.js');
const require = (condition, message) => { if (!condition) throw new Error(message); };

const read = (path) => fs.readFileSync(path, 'utf8');
const requireText = (text, needle, label) => {
  if (!text.includes(needle)) throw new Error(`Room invite check failed: ${label}`);
};
const forbidText = (text, needle, label) => {
  if (text.includes(needle)) throw new Error(`Room invite check failed: ${label}`);
};

const invite = read('web/js/room-invite.js');
const friendInvites = read('web/js/game-friend-invites.js');
const friendInviteCss = read('web/styles/game-friend-invites.css');
const launchContext = read('web/js/telegram-launch-context.js');
const scanner = read('web/js/room-qr-scanner.js');
const addon = read('web/js/room-qr-addon.js');
const brand = read('web/js/room-qr-brand.js');
const brandCss = read('web/styles/room-qr-brand.css');
const css = read('web/styles/room-invite.css');
const gestureCss = read('web/styles/quartet-gesture-guard.css');
const gestureJs = read('web/js/telegram-gesture-guard.js');
const inviteCore = read('cloudflare/app-core-worker/src/index-v7.js');
const balanceCore = read('cloudflare/app-core-worker/src/index-v8.js');
const secureCore = read('cloudflare/app-core-worker/src/index-v9.js');
const richEntryCore = read('cloudflare/app-core-worker/src/index-v10.js');
const profileEntryCore = read('cloudflare/app-core-worker/src/index-v11.js');
const socialEntryCore = read('cloudflare/app-core-worker/src/index-v12.js');
const rbacEntryCore = read('cloudflare/app-core-worker/src/index-v13.js');
const adminSessionEntryCore = read('cloudflare/app-core-worker/src/index-v14.js');
const wrangler = read('cloudflare/app-core-worker/wrangler.jsonc');
const html = read('index.html');

requireText(invite, "quartet_v2_room_id", 'Quartet invite does not seed room storage');
requireText(invite, "bible_sketch_room_id_v1", 'Bible Sketch invite does not seed room storage');
requireText(invite, '/telegram/miniapp-config', 'Telegram bot profile is not loaded from core backend');
requireText(invite, 'https://t.me/', 'shareable room link is not a Telegram Mini App deep link');
requireText(invite, '?startapp=', 'Telegram Mini App start parameter is missing');
requireText(invite, 'join_', 'Telegram start parameter format is missing');
requireText(invite, 'biblegames:', 'internal QR payload fallback is missing');
requireText(invite, 'getShareUrl', 'async Telegram share URL resolver is missing');
requireText(invite, 'acceptScanned', 'scanned QR cannot be accepted in-app');
requireText(invite, 'QRCode', 'QR renderer is missing');
requireText(invite, 'window.showGame', 'invite does not auto-open the target game');
forbidText(invite, "searchParams.set('join'", 'new invitations must not point at the public website');

requireText(friendInvites, '.qv2-room-actions', 'Quartet friend invite mount is missing');
requireText(friendInvites, '.bsk-link-row', 'Bible Sketch friend invite mount is missing');
requireText(friendInvites, "api('profileBootstrap')", 'friend picker does not load the app friend list');
requireText(friendInvites, "api('profileInviteFriend'", 'friend picker does not send direct invitations');
requireText(friendInvites, 'data-invite-friend', 'friend invite action buttons are missing');
requireText(friendInvites, 'getShareUrl', 'friend picker must preserve generic Telegram sharing fallback');
requireText(friendInviteCss, '.game-friend-invite-actions', 'lobby friend invite responsive action layout is missing');
requireText(friendInviteCss, '.friend-invite-overlay', 'friend picker overlay styles are missing');
// Адрес собирается из переведённой копии, метка версии дописывается рядом.
requireText(launchContext, "'web/js/game-friend-invites.js'", 'friend invitation client is not loaded for Telegram users');
requireText(launchContext, "game-friend-invites.js')}?v=5`", 'friend invitation client lost its cache key');
requireText(launchContext, 'web/styles/game-friend-invites.css?v=2', 'friend invitation styles are not loaded for Telegram users');

requireText(scanner, 'showScanQrPopup', 'Telegram QR scanner is missing');
requireText(scanner, "onEvent('qrTextReceived'", 'Telegram QR event fallback is missing');
requireText(scanner, "offEvent('qrTextReceived'", 'Telegram QR event cleanup is missing');
requireText(scanner, "onEvent('scanQrPopupClosed'", 'Telegram scanner close event is missing');
requireText(scanner, "typeof value.data === 'string'", 'qrTextReceived event.data is not normalized');
requireText(scanner, 'closeScanQrPopup', 'successful scan does not explicitly close the Telegram scanner');
requireText(scanner, 'acceptScanned', 'scanner does not hand off to room invite flow');
forbidText(scanner, 'getUserMedia', 'browser camera scanner must not be used');
forbidText(scanner, 'BarcodeDetector', 'browser BarcodeDetector scanner must not be used');
forbidText(scanner, 'jsQR', 'jsQR fallback must not be used');

requireText(brand, 'buildQrPayload', 'branded QR does not use the short in-app payload');
requireText(brand, 'renderBrandedQr', 'branded QR renderer is missing');
requireText(brand, 'qrPayload', 'branded QR payload is missing');
requireText(brand, 'CorrectLevel?.H', 'branded QR does not use high error correction');
requireText(brand, '_oQRCode', 'custom QR module renderer is missing');
requireText(brand, 'quiet = 4', 'QR quiet zone is missing');
requireText(brand, '__brandedQr', 'RoomInvite openQr override is not installed');
forbidText(brand, 'text: inviteUrl', 'QR must never encode the external Telegram link');
requireText(brandCss, '.room-invite-qr-shell', 'branded QR shell styles are missing');
requireText(brandCss, '.room-invite-qr-brand', 'branded QR label styles are missing');

requireText(addon, '.qv2-room-actions', 'Quartet lobby QR button mount is missing');
requireText(addon, '.bsk-link-row', 'Bible Sketch lobby QR button mount is missing');
requireText(addon, 'data-room-scan="quartet"', 'Quartet scanner button is missing');
requireText(addon, 'data-room-scan="bible-sketch"', 'Bible Sketch scanner button is missing');
requireText(addon, 'data-room-scan-global', 'main menu scanner entry is missing');
requireText(addon, 'telegramRoomShare', 'legacy room share buttons are not replaced');
requireText(addon, 'getShareUrl', 'room share button does not resolve Telegram deep link');
requireText(addon, 't.me/share/url', 'room share button does not use Telegram share flow');
requireText(addon, 'data-action="join"', 'Quartet fallback auto-join is missing');
requireText(addon, 'data-action="join-room"', 'Bible Sketch fallback auto-join is missing');

requireText(inviteCore, "'/telegram/miniapp-config'", 'core backend does not expose Mini App bot config');
requireText(inviteCore, '/getMe', 'core backend does not resolve Telegram bot username');
requireText(balanceCore, "from './index-v7.js'", 'v8 entrypoint must preserve Mini App config runtime');
requireText(secureCore, "from './index-v8.js'", 'v9 entrypoint must preserve v8 runtime');
requireText(richEntryCore, "from './index-v9.js'", 'v10 entrypoint must preserve hardened v9 runtime');
requireText(profileEntryCore, "from './index-v10.js'", 'v11 entrypoint must preserve the Mini App invite runtime');
requireText(socialEntryCore, "from './index-v11.js'", 'v12 entrypoint must preserve v11 profile and Mini App invite runtime');
requireText(socialEntryCore, "'profileInviteFriend'", 'v12 direct friend invitation action is missing');
requireText(socialEntryCore, 'telegramSendInvite', 'v12 direct Telegram friend delivery is missing');
requireText(rbacEntryCore, "from './index-v12.js'", 'v13 RBAC wrapper must preserve the social/invite runtime');
requireText(adminSessionEntryCore, "from './index-v13.js'", 'v14 admin-session wrapper must preserve the social/invite runtime');
require(coreWorkerHasLayer('index-v14.js'), 'v14 social/RBAC worker entrypoint is not active');

requireText(gestureJs, 'disableVerticalSwipes', 'Telegram vertical swipe guard is missing');
// The guard covers a set of games that own their board gestures rather than
// naming Quartet inline, so assert Quartet is in that set.
requireText(gestureJs, 'GESTURE_GAMES', 'the pull-down fallback no longer keeps a set of guarded games');
requireText(gestureJs, "'quartet'", 'Quartet is not among the games guarded against the pull-down gesture');
requireText(gestureJs, 'dataset?.currentGame', 'the guard no longer keys off the current game');
requireText(gestureJs, "event.preventDefault()", 'the pull-down fallback does not block top overscroll');
requireText(gestureCss, 'overscroll-behavior-y: none', 'Quartet vertical overscroll containment is missing');

requireText(css, '.room-invite-qr>canvas', 'QR overflow containment styles are missing');
requireText(css, '.room-invite-hint{display:none!important}', 'obsolete QR browser notice is still visible');
requireText(css, '.bsk-room-head', 'Bible Sketch room header mobile fix is missing');
requireText(css, 'grid-template-columns:repeat(3,minmax(0,1fr))', 'Bible Sketch room actions are not laid out responsively');
forbidText(css, '.room-scan-camera', 'obsolete custom camera scanner styles must be removed');

require(isBundled('web/styles/room-invite.css'), 'updated QR base styles are not mounted');
require(isBundled('web/styles/room-qr-brand.css'), 'branded QR styles are not mounted');
require(isBundled('web/js/room-invite.js'), 'updated room invite helper is not mounted');
require(isBundled('web/js/room-qr-brand.js'), 'branded QR renderer is not mounted');
require(isBundled('web/js/room-qr-scanner.js'), 'fixed Telegram QR scanner is not mounted');
require(isBundled('web/js/room-qr-addon.js'), 'updated room QR addon is not mounted');
require(isBundled('web/js/telegram-gesture-guard.js'), 'Telegram gesture guard is not mounted');
require(isBundled('web/styles/quartet-gesture-guard.css'), 'Quartet gesture styles are not mounted');

const senderId = '123456789';
const friendId = '987654321';
const env = { TELEGRAM_BOT_TOKEN: 'invite-test', ALLOWED_ORIGINS: 'https://vidalost.github.io' };
const initData = new URLSearchParams({
  auth_date: String(Math.floor(Date.now() / 1000)),
  user: JSON.stringify({ id: Number(senderId), first_name: 'Тест' }),
});
const secret = createHmac('sha256', 'WebAppData').update(env.TELEGRAM_BOT_TOKEN).digest();
const signedFields = [...initData].map(([key, value]) => `${key}=${value}`).join('\n');
initData.set('hash', createHmac('sha256', secret).update(signedFields).digest('hex'));
env.USERS = {
  idFromName: name => name,
  get: () => ({
    async fetch(url, { body }) {
      assert.equal(new URL(url).pathname, '/profile/search');
      const request = JSON.parse(body);
      assert.equal(request.userId, senderId);
      return Response.json({ found: true, user: { isFriend: request.query === friendId } });
    },
  }),
};

const deliveries = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  if (new URL(url).pathname.endsWith('/getMe')) {
    return Response.json({ ok: true, result: { username: 'InviteTestBot' } });
  }
  assert.ok(new URL(url).pathname.endsWith('/sendMessage'), url);
  deliveries.push(JSON.parse(options.body));
  return Response.json({ ok: true, result: {} });
};

function send(game, room, recipient = friendId) {
  return core.fetch(new Request('https://core.test/compat', {
    method: 'POST',
    headers: { Origin: env.ALLOWED_ORIGINS, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      telegramInitData: initData.toString(),
      payload: { action: 'profileInviteFriend', game, room, friendId: recipient },
    }),
  }), env, {});
}

try {
  for (const [game, room] of [
    ['quartet', 'AB234'],
    ['bible-sketch', 'BCD35'],
    ['twelve-tribes', 'GJT3Y'],
    ['bible-azbuka', 'AZB4N8'],
    ['promised-land', 'ABCDE'],
    ['spy', 'JP7V6'],
  ]) {
    const response = await send(game, room);
    const result = await response.json();
    assert.equal(response.status, 200, `${game}: ${result.error || ''}`);
    assert.equal(result.delivered, true, game);
    assert.equal(deliveries.at(-1).chat_id, friendId, game);
    const telegramUrl = new URL(deliveries.at(-1).reply_markup.inline_keyboard[0][0].url);
    assert.equal(telegramUrl.href, result.inviteUrl, game);
    const startParam = telegramUrl.searchParams.get('startapp');
    const dom = new JSDOM('<main id="menu-container"></main>', {
      url: `https://vidalost.github.io/alias-spy-games/?tgWebAppStartParam=${startParam}`,
      runScripts: 'outside-only',
    });
    try {
      const { window } = dom;
      const opened = [];
      window.showGame = gameKey => {
        opened.push({ game: gameKey, room: window.RoomInvite.consume(gameKey)?.room });
      };
      window.eval(invite);
      assert.equal(window.RoomInvite.buildStartParam(game, room), startParam, game);
      assert.deepEqual(opened, [{ game, room }], game);
    } finally { dom.window.close(); }
  }
  const count = deliveries.length;
  assert.equal(count, 6);
  assert.equal((await send('alias', 'AB234')).status, 400, 'Games without rooms do not send invitations');
  assert.equal((await send('twelve-tribes', 'GJT3Y', '234567890')).status, 403, 'Direct delivery requires a friend');
  assert.equal(deliveries.length, count);
} finally { globalThis.fetch = realFetch; }

for (const game of ['quartet', 'bible-sketch', 'twelve-tribes', 'bible-azbuka', 'promised-land', 'spy']) {
  const dom = new JSDOM(`<body data-current-game="${game}"></body>`, {
    url: 'https://app.test', runScripts: 'outside-only',
  });
  try {
    const { window } = dom;
    const calls = [];
    const user = { id: friendId, username: 'test_friend', displayName: 'Анна' };
    window.CSS ??= { escape: value => value };
    window.PlayerSocial = {
      refresh: async () => ({ friends: [] }),
      async api(action, payload) {
        calls.push({ action, ...payload });
        if (action === 'profileSearch') return { found: true, user };
        if (action === 'profileAddFriend') return { friend: user };
        return { delivered: true };
      },
    };
    window.eval(friendInvites);
    await window.GameFriendInvites.open(game, 'AB2345');
    const form = window.document.querySelector('[data-invite-search]');
    assert.ok(form, `${game}: search is available with an empty list`);
    form.elements.query.value = '@test_friend';
    form.dispatchEvent(new window.Event('submit', { cancelable: true }));
    await new Promise(resolve => setImmediate(resolve));
    window.document.querySelector('[data-invite-add]').click();
    await new Promise(resolve => setImmediate(resolve));
    window.document.querySelector('[data-invite-friend]').click();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, [
      { action: 'profileSearch', query: '@test_friend' },
      { action: 'profileAddFriend', friendId },
      { action: 'profileInviteFriend', friendId, game, room: 'AB2345' },
    ], game);
    assert.match(window.document.querySelector('[data-invite-friend]').textContent, /Отправлено/);
  } finally { dom.window.close(); }
}

console.log('Room QR and friend invitations verified for all six online games.');
