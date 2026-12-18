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
// Some mobile Telegram clients provide the native bridge without the hosted SDK.
// Use only the Back and safe-area events, without reading profile or session values.
(() => {
 if(window.Telegram?.WebApp || !window.TelegramWebviewProxy?.postEvent)return;
 const send=(type,data={})=>{try{window.TelegramWebviewProxy.postEvent(type,JSON.stringify(data))}catch{}};
 const listeners=new Set();
 const tg=window.Telegram??={};
 const view=tg.WebView??={};
 const previous=view.receiveEvent;
 view.receiveEvent=function(type,data){
  if(type==='back_button_pressed')for(const fn of listeners)fn();
  if(['safe_area_changed','content_safe_area_changed'].includes(type)){
   const prefix=type.startsWith('content')?'--tg-content-safe-area-inset-':'--tg-safe-area-inset-';
   for(const side of ['top','right','bottom','left'])if(Number.isFinite(data?.[side]))document.documentElement.style.setProperty(prefix+side,Math.max(0,data[side])+'px')
  }
  previous?.call(view,type,data)
 };
 window.AtlasNativeBack={show:()=>send('web_app_setup_back_button',{is_visible:true}),hide:()=>send('web_app_setup_back_button',{is_visible:false}),onClick:fn=>listeners.add(fn),offClick:fn=>listeners.delete(fn)};
 send('web_app_request_safe_area');send('web_app_request_content_safe_area')
})();
