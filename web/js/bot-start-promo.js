(() => {
  'use strict';
  const url = 'https://t.me/bibleiskie_bot?start=games';
  let banner;

  function open() {
    const telegram = window.Telegram?.WebApp;
    if (telegram?.openTelegramLink) telegram.openTelegramLink(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }

  function render() {
    const status = window.AppAccess.botDialog();
    if (status === 'off' || status === 'confirmed') {
      banner?.close();
      banner?.remove();
      banner = null;
      return;
    }
    if (!banner) {
      banner = document.createElement('dialog');
      banner.id = 'bot-start-promo';
      banner.setAttribute('aria-labelledby', 'bot-dialog-title');
      banner.innerHTML = `
        <img src="web/assets/icons/support.webp?v=1" width="64" height="64" alt="">
        <h2 id="bot-dialog-title"></h2>
        <p aria-live="polite"></p>
        <button type="button" class="channel-promo__join" data-bot-start-open>Открыть бота</button>
        <button type="button" class="channel-promo__later" data-bot-start-check>Проверить ещё раз</button>`;
      banner.addEventListener('cancel', event => event.preventDefault());
      banner.querySelector('[data-bot-start-open]').onclick = open;
      banner.querySelector('[data-bot-start-check]').onclick = async event => {
        const button = event.currentTarget;
        button.disabled = true;
        try { await window.AppAccess.verify(); } finally { button.disabled = false; }
      };
      document.body.append(banner);
      banner.showModal();
    }
    const required = status === 'required';
    banner.querySelector('h2').textContent = required ? 'Начните диалог с ботом' : 'Проверка доступа';
    banner.querySelector('p').textContent = required
      ? 'В чате нажмите «Начать», затем вернитесь к игре. Если чат уже открыт, отправьте /start.'
      : status === 'error' ? 'Не удалось проверить диалог. Проверьте соединение и попробуйте ещё раз.' : 'Проверяем диалог с ботом…';
    banner.querySelector('[data-bot-start-open]').hidden = !required;
    banner.querySelector('[data-bot-start-check]').hidden = status === 'checking';
  }

  window.BotStartPromo = { open, url };
  window.addEventListener('bot-dialog:change', render);
  render();
})();
