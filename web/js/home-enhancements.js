(() => {
  const GAMES = {
    'Алиас': { key: 'alias', desc: 'Объясняй слова на скорость', icon: 'alias' },
    'Соображариум': { key: 'coimaginarium', desc: 'Ассоциации и быстрые идеи', icon: 'idea' },
    'Угадай персонажа': { key: 'guess', desc: 'Вопросы, версии, логика', icon: 'character' },
    'Опиши, но не называй': { key: 'describe', desc: 'Подсказки без прямого ответа', icon: 'describe' },
    'Соглядатай': { key: 'spy', desc: 'Секретная роль и локация', icon: 'spy' },
    // Прежнее название игры: в истории последних игр у людей записано оно.
    'Шпион': { key: 'spy', desc: 'Секретная роль и локация', icon: 'spy' },
    'Квартет': { key: 'quartet', desc: 'Собери четыре связанные карты', icon: 'quartet' },
    'Библейский художник': { key: 'bible-sketch', desc: 'Рисуйте по очереди и найдите шпиона', icon: 'bibleSketch' },
    'Библейские слова': { key: 'bible-wow', desc: 'Собери слова из букв', icon: 'words' },
    'Библейская азбука': { key: 'bible-azbuka', desc: 'Слова на одну букву. Одному или с соперниками', icon: 'azbuka' },
    'Где я в Библии?': { key: 'bible-world', desc: 'Угадай библейскую историю по панораме 360°', icon: 'world' },
    'Поиск библейских слов': { key: 'bible-wordsearch', desc: 'Найди скрытые слова', icon: 'search' },
    'Библейские сокровища': { key: 'biblical-match-three', desc: 'Комбинации, бустеры и путь из 50 уровней', icon: 'matchThree' },
    'Библейские три в ряд': { key: 'biblical-match-three', desc: 'Комбинации, бустеры и путь из 50 уровней', icon: 'matchThree' },
    'Священное слово': { key: 'sacred-word', desc: 'Открой слово по подсказкам', icon: 'sacred' },
    'Найди пару': { key: 'kids-ark-pairs', desc: 'Соберите животных попарно', icon: 'ark' },
    'Краски Писания': { key: 'paint', desc: 'Раскрасьте 30 библейских сюжетов по номерам', icon: 'paint' },
    'Моисей: Путь по Нилу': { key: 'moses-nile', desc: 'Ведите корзинку по течению', icon: 'moses-nile' },
  };

  const ICON_VERSION = '1';
  const ICONS = {
    paint: 'web/assets/icons/unified-v1/paint.webp',
    alias: `web/assets/icons/unified-v1/alias.webp?v=${ICON_VERSION}`, idea: `web/assets/icons/unified-v1/idea.webp?v=${ICON_VERSION}`,
    character: `web/assets/icons/unified-v1/character.webp?v=${ICON_VERSION}`, describe: `web/assets/icons/unified-v1/describe.webp?v=${ICON_VERSION}`,
    spy: `web/assets/icons/unified-v1/spy.webp?v=${ICON_VERSION}`, quartet: `web/assets/icons/unified-v1/quartet.webp?v=${ICON_VERSION}`,
    bibleSketch: `web/assets/icons/unified-v1/bible-sketch.webp?v=${ICON_VERSION}`,
    words: `web/assets/icons/unified-v1/words.webp?v=${ICON_VERSION}`,
    world: 'web/assets/icons/unified-v1/bible-world.webp',
    azbuka: `web/assets/icons/unified-v1/bible-azbuka.webp?v=1`, search: `web/assets/icons/unified-v1/search.webp?v=${ICON_VERSION}`,
    matchThree: 'web/assets/icons/unified-v1/biblical-treasures.webp?v=39',
    sacred: `web/assets/icons/unified-v1/sacred.webp?v=${ICON_VERSION}`, ark: `web/assets/icons/unified-v1/ark.webp?v=${ICON_VERSION}`,
    'moses-nile': `web/assets/icons/unified-v1/moses-nile.webp?v=${ICON_VERSION}`,
  };

  const HIDDEN_KEY = 'home_hidden_sections_v1';
  const ALLOWED_HIDDEN = new Set(['continue', 'recent', 'progress']);
  let lastSignature = '';
  let scheduled = 0;

  function history() {
    try {
      const value = JSON.parse(localStorage.getItem('last_games_history') || '[]');
      return Array.isArray(value) ? value.filter((title) => GAMES[title]).slice(0, 3) : [];
    } catch { return []; }
  }

  function hiddenSections() {
    try {
      const value = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]');
      return new Set(Array.isArray(value) ? value.filter((key) => ALLOWED_HIDDEN.has(key)) : []);
    } catch { return new Set(); }
  }

  function userId() { return String(window.Telegram?.WebApp?.initDataUnsafe?.user?.id || 'anon'); }

  function progress() {
    let wow = 20;
    let stars = 0;
    let sacred = 0;
    try {
      const data = JSON.parse(localStorage.getItem('bibleWowData_v5') || '{}');
      wow = Number.isFinite(Number(data.coins)) ? Number(data.coins) : 20;
    } catch {}
    try { stars = Number(localStorage.getItem(`bible_stars_v1_${userId()}`) || 0) || 0; } catch {}
    try {
      const state = JSON.parse(localStorage.getItem(`sacred_word_levels_v4_${userId()}`) || '{}');
      sacred = Number(state.level || 0) || 0;
    } catch {}
    return { wow, stars, sacred };
  }

  function hiddenClass(hidden, key) { return hidden.has(key) ? ' home-user-hidden' : ''; }

  function openGame(title) {
    const game = GAMES[title];
    if (!game) return;
    if (game.key === 'biblical-match-three' && typeof window.openBiblicalMatchThree === 'function') {
      window.openBiblicalMatchThree();
      return;
    }
    if (typeof window.showGame === 'function') window.showGame(game.key);
  }

  function render() {
    const menu = document.getElementById('menu-container');
    if (!menu || document.body.dataset.mode) return;
    const recent = history();
    const p = progress();
    const hidden = hiddenSections();
    const signature = JSON.stringify({ recent, p, hidden: [...hidden].sort() });
    const existing = document.getElementById('home-dashboard');
    if (existing && signature === lastSignature && existing.dataset.contentReady === '1') return;
    lastSignature = signature;
    const dashboard = existing || document.createElement('section');
    dashboard.id = 'home-dashboard'; dashboard.className = 'home-dashboard'; dashboard.dataset.contentReady = '0'; delete dashboard.dataset.controlsReady;
    const latest = recent[0] ? GAMES[recent[0]] : null;
    const continueHtml = latest ? `
      <button type="button" class="home-continue${hiddenClass(hidden, 'continue')}" data-home-game="${escapeAttr(recent[0])}">
        <span class="home-continue__icon"><img src="${ICONS[latest.icon]}" alt="" loading="eager" decoding="async" fetchpriority="high"></span>
        <span class="home-continue__body"><span class="home-continue__eyebrow">Продолжить</span><strong class="home-continue__title">${escapeText(recent[0])}</strong><span class="home-continue__desc">${escapeText(latest.desc)}</span></span>
        <span class="home-continue__arrow" aria-hidden="true">→</span>
      </button>` : '';
    const recentHtml = recent.length ? `<div class="home-dashboard__label home-dashboard__label--recent${hiddenClass(hidden, 'recent')}">Недавние игры</div><div class="home-recent${hiddenClass(hidden, 'recent')}">${recent.map((title) => `<button type="button" class="home-recent__item" data-home-game="${escapeAttr(title)}">${escapeText(title)}</button>`).join('')}</div>` : '';
    dashboard.innerHTML = `
      ${continueHtml}${recentHtml}
      <div class="home-dashboard__label home-dashboard__label--progress${hiddenClass(hidden, 'progress')}">Ваш прогресс</div>
      <div class="home-progress${hiddenClass(hidden, 'progress')}" aria-label="Прогресс в играх">
        <div class="home-progress__item"><strong class="home-progress__value">${Math.max(0, Math.round(p.stars))} ⭐</strong><span class="home-progress__name">Общие звёзды</span></div>
        <div class="home-progress__item"><strong class="home-progress__value">${Math.max(0, Math.round(p.wow))}</strong><span class="home-progress__name">Монеты «Библейских слов»</span></div>
        <div class="home-progress__item"><strong class="home-progress__value">${Math.max(0, Math.round(p.sacred))}</strong><span class="home-progress__name">Уровень «Священного слова»</span></div>
      </div>
      <div class="home-actions">
        <button type="button" class="home-channel-trigger" data-channel-open><span class="home-channel-trigger__icon"><img src="web/assets/icons/channel.webp?v=1" alt="" width="20" height="20" loading="lazy" decoding="async" draggable="false"></span><span>Канал обновлений</span></button>
      </div>`;
    dashboard.querySelectorAll('[data-home-game]').forEach((node) => node.addEventListener('click', () => openGame(node.dataset.homeGame || '')));
    dashboard.querySelector('[data-channel-open]')?.addEventListener('click', () => window.ChannelPromo?.open?.());
    if (!existing) menu.prepend(dashboard);
    dashboard.dataset.contentReady = '1'; window.__homeControlsApply?.(); window.dispatchEvent(new CustomEvent('app:home-dashboard-ready'));
  }

  function scheduleRender() {
    if (scheduled) cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(() => { scheduled = 0; render(); });
  }

  function escapeText(value) { return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
  function escapeAttr(value) { return escapeText(value); }

  const observer = new MutationObserver(scheduleRender);
  observer.observe(document.documentElement, { subtree:true, childList:true, attributes:true, attributeFilter:['data-mode'] });
  window.addEventListener('pageshow', scheduleRender);
  window.addEventListener('app:stars-changed', scheduleRender);
  window.addEventListener('app:menu-ready', scheduleRender);
  render();
})();
