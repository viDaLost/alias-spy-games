(() => {
  if (window.__APP_TELEMETRY_DISABLED__) return;

  const backend = String(document.querySelector('meta[name="app-observability"]')?.content || '').replace(/\/+$/, '');
  const coreBackend = String(document.querySelector('meta[name="app-core-backend"]')?.content || '').replace(/\/+$/, '');
  const initData = String(window.Telegram?.WebApp?.initData || '');
  const platform = window.__ANDROID_APK__ ? 'android' : 'telegram';
  const accountToken = () => platform === 'android' ? window.AndroidApp?.getSessionToken?.() : window.WebSession?.token?.();
  if (!backend || !coreBackend || (!initData && !accountToken())) return;

  const HEARTBEAT_MS = 30_000;
  const CONTEXT_CHECK_MS = 2_000;
  const sid = getSessionId();
  let socket = null;
  let reconnectTimer = null;
  let pingTimer = null;
  let contextTimer = null;
  let lastPresence = '';
  let pageLeaving = false;
  let sessionToken = '';
  let sessionExpiresAt = 0;
  let sessionPromise = null;
  let explicitRoom = '';
  let explicitRoomGame = '';
  let explicitGame = '';
  let activity = null;
  let reconnectAttempt = 0;
  let connecting = false;

  function normalizeGame(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  }

  function getSessionId() {
    const key = 'app_telemetry_sid_v1';
    let value = localStorage.getItem(key) || '';
    if (/^[a-zA-Z0-9_-]{16,64}$/.test(value)) return value;
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    value = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(key, value);
    return value;
  }

  function currentGame() {
    const domGame = normalizeGame(document.body?.dataset?.currentGame || '');
    if (domGame) {
      if (explicitGame && explicitGame !== domGame) explicitGame = domGame;
      return domGame;
    }

    const mode = String(document.body?.dataset?.mode || '').toLowerCase();
    if (mode && mode !== 'game') return '';
    return explicitGame;
  }

  function normalizeRoom(value) {
    const room = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    return /^[A-Z0-9]{4,10}$/.test(room) ? room : '';
  }

  /*
    Код комнаты по памяти игры — только для игр, которые бывают лишь по сети:
    «Квартет» и «Художник» без комнаты не играются, и сохранённый код у них
    значит одно — человек в этой комнате или возвращается в неё.

    Игры с режимом на одном устройстве — «Двенадцать колен»,
    «Соглядатай», «Земля обетованная» — сообщают комнату сами (см. setRoom):
    входят — называют код, выходят или закрывают игру — снимают. Память
    браузера у них лжёт: код остаётся после оборванной партии, а человек тем
    временем играет с ботами за одним столом, и панель предлагала бы
    наблюдать за комнатой, в которой его нет.
  */
  const ROOM_KEYS = {
    quartet: 'quartet_v2_room_id',
    'bible-sketch': 'bible_sketch_room_id_v1',
  };

  function roomFromStorage(game) {
    try {
      const key = ROOM_KEYS[game];
      return key ? normalizeRoom(localStorage.getItem(key)) : '';
    } catch {}
    return '';
  }

  function currentRoomId() {
    const game = currentGame();
    /*
      Названная комната живёт, пока открыта её игра. Ушёл в меню или в другую
      игру, не выйдя из комнаты, — код забывается: вернётся — игра назовёт его
      снова, когда войдёт.
    */
    if (explicitRoomGame && explicitRoomGame !== game) {
      explicitRoomGame = '';
      explicitRoom = '';
    }
    if (explicitRoomGame === game && explicitRoom) return explicitRoom;
    return roomFromStorage(game);
  }

  function setGame(game) {
    explicitGame = normalizeGame(game);
    sendPresence(true);
  }

  function clearGame(game = '') {
    const expected = normalizeGame(game);
    if (!expected || explicitGame === expected) {
      explicitGame = '';
      if (!document.body?.dataset?.currentGame) sendPresence(true);
    }
  }

  window.AppPresenceContext = Object.freeze({
    setGame,
    clearGame,
    setRoom(game, roomId) {
      explicitRoomGame = normalizeGame(game);
      explicitRoom = normalizeRoom(roomId);
      if (explicitRoomGame) explicitGame = explicitRoomGame;
      sendPresence(true);
    },
    clearRoom(game = '') {
      const normalized = normalizeGame(game);
      if (!normalized || explicitRoomGame === normalized) {
        explicitRoomGame = '';
        explicitRoom = '';
        sendPresence(true);
      }
    },
    setGameState(game, state) {
      if (!['bible-world', 'paint'].includes(game) || currentGame() !== game) return;
      const previous = activity?.game === game ? activity.state : null;
      activity = { game, state };
      // The context timer batches strokes. Navigation and completion are immediate.
      if (game !== 'paint' || previous?.phase !== state?.phase ||
          previous?.subject !== state?.subject || previous?.kids !== state?.kids) sendPresence();
    },
    snapshot() {
      return { game: currentGame(), roomId: currentRoomId() };
    },
  });

  async function ensureSession() {
    const now = Date.now();
    if (sessionToken && sessionExpiresAt - now > 60_000) return sessionToken;
    if (sessionPromise) return sessionPromise;
    sessionPromise = (async () => {
      const headers = { 'Content-Type': 'application/json' };
      if (!initData) headers.Authorization = `Bearer ${accountToken() || ''}`;
      const response = await fetch(`${coreBackend}/web/session`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ telegramInitData: initData, scope: 'presence' }),
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data?.ok !== true || !data?.token) throw new Error(data?.error || `Session HTTP ${response.status}`);
      sessionToken = String(data.token);
      sessionExpiresAt = Number(data.expiresAt || 0);
      return sessionToken;
    })().finally(() => { sessionPromise = null; });
    return sessionPromise;
  }

  async function connect() {
    if (pageLeaving || document.hidden || !navigator.onLine || connecting) return;
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return;
    if (reconnectTimer) return;
    connecting = true;

    try {
      const token = await ensureSession();
      if (pageLeaving || document.hidden) return;
      const url = new URL(`${backend}/presence`);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      url.searchParams.set('sid', sid);
      url.searchParams.set('token', token);
      socket = new WebSocket(url.toString());
    } catch (error) {
      console.warn('Presence session unavailable:', error);
      socket = null;
      scheduleReconnect();
      return;
    } finally {
      connecting = false;
    }

    socket.addEventListener('open', () => {
      if (pageLeaving || document.hidden) return sendOfflineAndClose('hidden-on-open');
      reconnectAttempt = 0;
      lastPresence = '';
      sendPresence(true);
      restartHeartbeat();
    });

    socket.addEventListener('close', (event) => {
      socket = null;
      clearInterval(pingTimer);
      pingTimer = null;
      if (event?.code === 1008 || event?.code === 4401) {
        sessionToken = '';
        sessionExpiresAt = 0;
      }
      scheduleReconnect();
    });
    socket.addEventListener('error', () => {});
  }

  function restartHeartbeat() {
    clearInterval(pingTimer);
    pingTimer = setInterval(() => {
      if (document.hidden || pageLeaving) return sendOfflineAndClose('hidden-heartbeat');
      if (socket?.readyState === WebSocket.OPEN) {
        sendPresence(true);
      } else {
        scheduleReconnect();
      }
    }, HEARTBEAT_MS);
  }

  function scheduleReconnect() {
    if (reconnectTimer || connecting || pageLeaving || document.hidden || !navigator.onLine) return;
    const delay = Math.min(30_000, 2_500 * (2 ** Math.min(reconnectAttempt, 4)));
    reconnectAttempt += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, delay);
  }

  function reconnectNow() {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    reconnectAttempt = 0;
    connect();
  }

  function sendPresence(force = false) {
    if (document.hidden || pageLeaving) return;
    const game = currentGame();
    const roomId = currentRoomId();
    if (activity?.game !== game) activity = null;
    const gameState = activity?.state ?? null;
    const signature = `${game}|${roomId}|${JSON.stringify(gameState)}`;
    if (!force && signature === lastPresence) return;
    if (socket?.readyState !== WebSocket.OPEN) {
      scheduleReconnect();
      return;
    }
    lastPresence = signature;
    try { socket.send(JSON.stringify({ type: 'presence', platform, visible: true, game, roomId, gameState })); } catch {}
  }

  function sendOfflineAndClose(reason = 'hidden') {
    clearInterval(pingTimer);
    pingTimer = null;
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    lastPresence = '';
    const current = socket;
    socket = null;
    if (!current) return;
    if (current.readyState === WebSocket.OPEN) {
      try { current.send(JSON.stringify({ type: 'offline', reason })); } catch {}
    }
    try { current.close(1000, reason); } catch {}
  }

  const observer = new MutationObserver(() => {
    if (!document.body?.dataset?.currentGame && String(document.body?.dataset?.mode || '').toLowerCase() !== 'game') {
      explicitGame = '';
    }
    sendPresence();
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-current-game', 'data-mode'] });
  contextTimer = window.setInterval(() => sendPresence(), CONTEXT_CHECK_MS);

  window.addEventListener('app:game-presence', (event) => {
    const game = normalizeGame(event?.detail?.game || '');
    if (game) setGame(game); else clearGame();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sendOfflineAndClose('hidden');
    else {
      reconnectNow();
      window.setTimeout(() => sendPresence(true), 60);
    }
  });
  window.addEventListener('pageshow', () => { reconnectNow(); window.setTimeout(() => sendPresence(true), 60); });
  window.addEventListener('online', () => { reconnectNow(); window.setTimeout(() => sendPresence(true), 60); });
  window.addEventListener('offline', () => sendOfflineAndClose('network-offline'));
  window.addEventListener('pagehide', () => {
    pageLeaving = true;
    observer.disconnect();
    clearInterval(contextTimer);
    sendOfflineAndClose('pagehide');
  }, { once: true });

  connect();
})();
