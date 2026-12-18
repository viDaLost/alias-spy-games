(() => {
  // A separate browser origin and CSP keep credentials, sockets and requests inside the test environment.
  const params=new URLSearchParams(location.search);
  if(['tgWebAppData','tgWebAppStartParam'].some(k=>params.has(k))||location.hash.includes('tgWebAppData=')){
    for(const k of ['tgWebAppData','tgWebAppStartParam'])params.delete(k);
    history.replaceState(null,'',location.pathname+'?'+params);
  }
  window.__APP_TELEMETRY_DISABLED__=true;
  document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('a-paused',document.hidden));
  addEventListener('error',e=>{
    if(!e.target?.src?.includes('/atlas-')&&!e.target?.src?.includes('/bootstrap.js'))return;
    const loader=document.getElementById('main-loader');
    if(loader)loader.innerHTML='<button class="game-button" onclick="location.reload()">Не удалось подключиться. Повторить</button>';
  },true);
})();
