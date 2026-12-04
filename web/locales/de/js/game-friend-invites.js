(() => {
  'use strict';
  if (window.__GAME_FRIEND_INVITES__) return;
  window.__GAME_FRIEND_INVITES__ = true;

  const CORE = String(document.querySelector('meta[name="app-core-backend"]')?.content || '').replace(/\/+$/, '');
  const GAMES = Object.freeze({
    quartet: {
      title: 'Quartett',
      actionSelector: '.qv2-room-actions',
      roomSelector: '.qv2-room-code',
      storageKey: 'quartet_v2_room_id',
      buttonClass: 'qv2-btn qv2-btn--secondary',
    },
    'bible-sketch': {
      title: 'Bibelkünstler',
      actionSelector: '.bsk-link-row',
      roomSelector: '.bsk-room-code',
      storageKey: 'bible_sketch_room_id_v1',
      buttonClass: 'bsk-secondary',
    },
    /*
      «Двенадцать колен» зовут друзей своей кнопкой в лобби, а не подставленной
      сюда: лобби перерисовывается на каждый чужой ход, и кнопка, вставленная
      наблюдателем, мигала бы при каждом. Поэтому actionSelector указывает на
      место, которого в разметке нет, — а всё остальное берётся отсюда.
    */
    'twelve-tribes': {
      title: 'Zwölf Stämme',
      addFriends: true,
      actionSelector: '.tt-friend-slot',
      roomSelector: '.tt-room-code',
      storageKey: 'tt_room_id',
      buttonClass: 'tt-btn tt-btn--ghost',
    },
  });

  let overlay = null;
  let observer = null;
  let timer = 0;
  let activeGame = '';
  let activeRoom = '';
  let pickerSession = 0;
  const sent = new Set();
  const sending = new Set();

  function initData() {
    return String(window.Telegram?.WebApp?.initData || window.TelegramLaunchContext?.getInitData?.() || '');
  }

  async function api(action, payload = {}) {
    if (window.PlayerSocial?.api) return window.PlayerSocial.api(action, payload);
    if (!CORE) throw new Error('Freundesdienst nicht eingerichtet');
    const telegramInitData = initData();
    if (!telegramInitData) throw new Error('Einladungen sind nur verfügbar in Telegram');
    const response = await fetch(`${CORE}/compat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ telegramInitData, payload: { action, ...payload } }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data?.ok === false || data?.success === false) {
      throw new Error(String(data?.error || `HTTP ${response.status}`));
    }
    return data;
  }

  function currentGame() {
    const game = String(document.body?.dataset?.currentGame || '');
    return GAMES[game] ? game : '';
  }

  function normalizeRoom(value) {
    if (window.RoomInvite?.normalizeRoomId) return window.RoomInvite.normalizeRoomId(value);
    const room = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    return /^[A-Z0-9]{4,10}$/.test(room) ? room : '';
  }

  function resolveRoom(game) {
    const config = GAMES[game];
    if (!config) return '';
    const fromDom = normalizeRoom(document.querySelector(config.roomSelector)?.textContent || '');
    if (fromDom) return fromDom;
    try { return normalizeRoom(localStorage.getItem(config.storageKey) || ''); } catch { return ''; }
  }

  function addInviteButton(game) {
    const config = GAMES[game];
    if (!config) return;
    const actions = document.querySelector(config.actionSelector);
    const room = resolveRoom(game);
    if (!actions || !room || actions.querySelector('[data-friend-invite-trigger]')) return;

    actions.classList.add('game-friend-invite-actions');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${config.buttonClass} game-friend-invite-trigger`;
    button.dataset.friendInviteTrigger = game;
    button.innerHTML = '<span aria-hidden="true">👥</span><span>Freunde</span>';
    button.setAttribute('aria-label', `Freunde einladen zu ${config.title}`);
    button.addEventListener('click', () => openPicker(game, room));
    actions.appendChild(button);
  }

  function update() {
    const game = currentGame();
    if (!game) return;
    addInviteButton(game);
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'friend-invite-overlay';
    overlay.innerHTML = `\n      <section class="friend-invite-sheet" role="dialog" aria-modal="true" aria-labelledby="friend-invite-title">\n        <div class="friend-invite-handle" aria-hidden="true"></div>\n        <header class="friend-invite-head">\n          <div class="friend-invite-symbol" aria-hidden="true">👥</div>\n          <div><p>Gemeinsam spielen</p><h2 id="friend-invite-title">Freunde einladen</h2><span data-invite-room>Raum</span></div>\n          <button type="button" class="friend-invite-close" data-invite-close aria-label="Schließen">×</button>\n        </header>\n        <div class="friend-invite-content" data-invite-content></div>\n        <footer class="friend-invite-footer">\n          <button type="button" data-invite-share>Link teilen</button>\n        </footer>\n      </section>`;
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) closePicker();
    });
    overlay.querySelector('[data-invite-close]')?.addEventListener('click', closePicker);
    overlay.querySelector('[data-invite-share]')?.addEventListener('click', shareFallback);
    document.body.appendChild(overlay);
    return overlay;
  }

  async function openPicker(game, room = '') {
    const config = GAMES[game];
    const normalizedRoom = normalizeRoom(room || resolveRoom(game));
    if (!config || !normalizedRoom) return;
    activeGame = game;
    activeRoom = normalizedRoom;
    const session = ++pickerSession;
    sent.clear();
    sending.clear();

    const node = ensureOverlay();
    node.classList.add('is-open');
    document.body.classList.add('friend-invite-open');
    const title = node.querySelector('#friend-invite-title');
    const meta = node.querySelector('[data-invite-room]');
    if (title) title.textContent = `Freunde · ${config.title}`;
    if (meta) meta.textContent = `Raum ${normalizedRoom}`;
    renderLoading();

    try {
      const profile = window.PlayerSocial?.refresh
        ? await window.PlayerSocial.refresh()
        : await api('profileBootstrap');
      if (session === pickerSession) renderFriends(profile?.friends || []);
    } catch (error) {
      if (session === pickerSession) renderError(error);
    }
  }

  function closePicker(game) {
    if (typeof game === 'string' && activeGame !== game) return;
    pickerSession += 1;
    activeGame = '';
    activeRoom = '';
    overlay?.classList.remove('is-open');
    document.body.classList.remove('friend-invite-open');
  }

  function contentNode() {
    return overlay?.querySelector('[data-invite-content]') || null;
  }

  function renderLoading() {
    const content = contentNode();
    if (content) content.innerHTML = '<div class="friend-invite-loading"><span></span><p>Freunde werden geladen…</p></div>';
  }

  function renderFriends(friends) {
    const content = contentNode();
    if (!content) return;
    const list = Array.isArray(friends) ? friends : [];
    const canAdd = GAMES[activeGame]?.addFriends;
    if (!list.length && !canAdd) {
      content.innerHTML = `\n        <div class="friend-invite-empty">\n          <div class="friend-invite-empty-icon">♡</div>\n          <b>Füge zuerst Freunde hinzu</b>\n          <span>Öffne dein Profil und suche einen Spieler anhand von @username oder Telegram ID — danach erscheint er hier.</span>\n          <button type="button" data-open-friends>Freundesliste öffnen</button>\n        </div>`;
      content.querySelector('[data-open-friends]')?.addEventListener('click', () => {
        closePicker();
        window.PlayerSocial?.open?.('friends');
      });
      return;
    }

    content.innerHTML = `
      ${canAdd ? `<form class="friend-invite-search" data-invite-search>\n        <label for="friend-invite-query">Freund hinzufügen</label>\n        <div><input id="friend-invite-query" name="query" type="search" maxlength="80"\n          autocomplete="off" autocapitalize="off" placeholder="@username oder Telegram ID" required />\n        <button type="submit">Finden</button></div>\n        <div class="friend-invite-search-result" data-invite-result aria-live="polite"></div>\n      </form>` : ''}\n      <div class="friend-invite-intro"><b>Wen möchtest du einladen?</b><span>Бот пришлёт другу ссылку на комнату в Telegram.</span></div>\n      <div class="friend-invite-list" data-invite-list></div>`;
    const people = new Map(list.map((friend) => [String(friend.id), friend]));
    const rows = content.querySelector('[data-invite-list]');
    const paintList = () => {
      rows.innerHTML = people.size ? [...people.values()].map((friend) => personRow(friend)).join('')
        : '<p class="friend-invite-list-empty">Hinzugefügte Freunde erscheinen hier.</p>';
      rows.querySelectorAll('[data-invite-friend]').forEach((button) => {
        button.addEventListener('click', () => inviteFriend(button));
        paintInviteButton(button);
      });
    };
    paintList();
    content.querySelector('[data-invite-search]')?.addEventListener('submit', (event) => {
      event.preventDefault();
      searchPlayer(event.currentTarget, (friend) => {
        people.set(String(friend.id), friend);
        paintList();
      });
    });
  }

  function personRow(friend = {}, adding = false) {
    const id = String(friend.id || '');
    const name = displayName(friend);
    const sub = friend.username ? `@${friend.username}` : `ID ${id}`;
    return `<article class="friend-invite-person">
      <span class="friend-invite-avatar">${escapeHtml(initials(name))}</span>
      <span class="friend-invite-person-info"><b>${escapeHtml(name)}</b><small>${escapeHtml(sub)}</small></span>
      <button type="button" ${adding ? 'data-invite-add' : 'data-invite-friend'}="${escapeHtml(id)}"
        >${adding ? 'Hinzufügen' : 'Einladen'}</button>
    </article>`;
  }

  async function searchPlayer(form, addToList) {
    const session = pickerSession;
    const input = form.elements.query;
    const submit = form.querySelector('button[type="submit"]');
    const result = form.querySelector('[data-invite-result]');
    const query = input.value.trim();
    if (!query || submit.disabled) return;
    submit.disabled = true;
    result.textContent = 'Spieler wird gesucht…';
    try {
      const { found, user } = await api('profileSearch', { query });
      if (session !== pickerSession) return;
      if (!found || !user?.id) {
        result.textContent = 'Spieler nicht gefunden. Er muss die Bibelspiele mindestens einmal öffnen.';
      } else if (user.isSelf) {
        result.textContent = 'Das ist dein Profil.';
      } else if (user.isBanned) {
        result.textContent = 'Профиль недоступен.';
      } else if (user.isFriend) {
        addToList(user);
        result.textContent = 'Dieser Spieler steht bereits auf deiner Freundesliste.';
      } else {
        result.innerHTML = personRow(user, true);
        result.querySelector('[data-invite-add]').addEventListener('click', async (event) => {
          const button = event.currentTarget;
          button.disabled = submit.disabled = true;
          try {
            const added = await api('profileAddFriend', { friendId: String(user.id) });
            if (session !== pickerSession) return;
            addToList(added.friend || user);
            result.textContent = `${displayName(user)} steht jetzt auf deiner Freundesliste.`;
            input.value = '';
            window.PlayerSocial?.refresh?.().catch(() => {});
          } catch (error) {
            if (session === pickerSession) showInlineError(error?.message || error);
          } finally {
            button.disabled = submit.disabled = false;
          }
        });
      }
    } catch (error) {
      if (session === pickerSession) result.textContent = error?.message || 'Spieler konnte nicht gefunden werden';
    } finally {
      submit.disabled = false;
    }
  }

  function paintInviteButton(button) {
    const id = button.dataset.inviteFriend;
    button.disabled = sending.has(id) || sent.has(id);
    button.classList.toggle('is-loading', sending.has(id));
    button.classList.toggle('is-sent', sent.has(id));
    button.textContent = sending.has(id) ? 'Wird gesendet…' : sent.has(id) ? 'Gesendet ✓' : 'Einladen';
  }

  async function inviteFriend(button) {
    const friendId = String(button?.dataset?.inviteFriend || '');
    if (!friendId || !activeGame || !activeRoom || button.disabled || sent.has(friendId)) return;
    const session = pickerSession;
    sending.add(friendId);
    paintInviteButton(button);
    try {
      await api('profileInviteFriend', {
        friendId,
        game: activeGame,
        room: activeRoom,
      });
      if (session === pickerSession) sent.add(friendId);
    } catch (error) {
      if (session === pickerSession) showInlineError(error?.message || error);
    } finally {
      if (session === pickerSession) {
        sending.delete(friendId);
        const row = contentNode()?.querySelector(`[data-invite-friend="${CSS.escape(friendId)}"]`);
        if (row) paintInviteButton(row);
      }
    }
  }

  function renderError(error) {
    const content = contentNode();
    if (!content) return;
    content.innerHTML = `<div class="friend-invite-empty"><div class="friend-invite-empty-icon">!</div><b>Freunde konnten nicht geladen werden</b><span>${escapeHtml(error?.message || error)}</span><button type="button" data-invite-retry>Erneut versuchen</button></div>`;
    content.querySelector('[data-invite-retry]')?.addEventListener('click', () => openPicker(activeGame, activeRoom));
  }

  function showInlineError(message) {
    const content = contentNode();
    if (!content) return;
    let error = content.querySelector('.friend-invite-error');
    if (!error) {
      error = document.createElement('div');
      error.className = 'friend-invite-error';
      content.prepend(error);
    }
    error.textContent = String(message || 'Einladung konnte nicht gesendet werden');
    error.classList.add('is-visible');
    clearTimeout(Number(error.dataset.timer || 0));
    const timerId = window.setTimeout(() => error.classList.remove('is-visible'), 4200);
    error.dataset.timer = String(timerId);
  }

  async function shareFallback() {
    if (!activeGame || !activeRoom) return;
    const game = activeGame;
    const room = activeRoom;
    const session = pickerSession;
    const button = overlay?.querySelector('[data-invite-share]');
    if (button) button.disabled = true;
    try {
      const inviteUrl = await window.RoomInvite?.getShareUrl?.(game, room);
      if (session !== pickerSession) return;
      if (!inviteUrl) throw new Error('Link konnte nicht erstellt werden');
      const title = GAMES[game]?.title || 'Bibelspiele';
      const text = `${title} · Raum ${room}`;
      const telegramShare = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`;
      const tg = window.Telegram?.WebApp;
      if (typeof tg?.openTelegramLink === 'function') tg.openTelegramLink(telegramShare);
      else if (navigator.share) await navigator.share({ title, text, url: inviteUrl });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
        showInlineError('Link kopiert');
      } else window.open(telegramShare, '_blank', 'noopener');
    } catch (error) {
      if (error?.name !== 'AbortError') showInlineError(error?.message || error);
    } finally {
      if (button) button.disabled = false;
    }
  }

  function displayName(friend = {}) {
    return String(friend.displayName || '').trim()
      || (friend.username ? `@${friend.username}` : `Spieler ${String(friend.id || '').slice(-4)}`);
  }

  function initials(value) {
    const clean = String(value || '').replace(/^@/, '').trim();
    if (!clean) return 'BG';
    const parts = clean.split(/\s+/).filter(Boolean);
    return (parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : clean.slice(0, 2)).toUpperCase();
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
    }[char]));
  }

  function start() {
    if (observer) return;
    observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'data-current-game', 'data-mode'],
    });
    timer = window.setInterval(update, 450);
    window.addEventListener('playersocialchange', update);
    update();
  }

  window.addEventListener('pagehide', () => {
    observer?.disconnect();
    observer = null;
    if (timer) window.clearInterval(timer);
    timer = 0;
    window.removeEventListener('playersocialchange', update);
  }, { once: true });

  window.GameFriendInvites = Object.freeze({ open: openPicker, close: closePicker, update });
  start();
})();
