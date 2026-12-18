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
(() => {
 let token;try{token=localStorage.getItem('atlas.guest');if(!token){token=crypto.randomUUID();localStorage.setItem('atlas.guest',token)}}catch{token=crypto.randomUUID()}
 const base=window.fetch.bind(window);
 window.fetch=function(input,init){
  const u=new URL(input instanceof Request?input.url:input,location.href);
  if(u.origin!==location.origin&&!['data:','blob:'].includes(u.protocol))return Promise.reject(new TypeError('Preview only'));
  if(/^\/(sandbox|azbuka)\//.test(u.pathname)){
   const headers=new Headers(init?.headers);headers.set('X-Atlas-Guest',token);init={...init,headers}
  }
  return base(input,init)
 }
})();
