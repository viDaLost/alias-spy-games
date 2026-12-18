(() => {
 const stage=document.getElementById('game-container');
 let scope=null,key='',frame=0,observer,entry=0;
 const fps=()=>window.Atlas.get('atlas.eco',false)?30:window.Atlas.get('atlas.fps',60);
 function dispose(){
  entry++;scope?.abort();scope=null;key='';
  observer?.disconnect();cancelAnimationFrame(frame);frame=0;
  document.querySelector('#game-rules-sheet [data-sheet-close]')?.click();
  window.RoomInvite?.closeQr?.();
  if(Atlas.dialog.open)Atlas.dialog.close();
  for(const media of stage.querySelectorAll('audio,video')){media.pause();media.srcObject?.getTracks?.().forEach(t=>t.stop());media.removeAttribute('src');media.load()}
  for(const f of stage.querySelectorAll('iframe')){try{f.contentWindow?.AtlasFrame?.release()}catch{}}
  for(const anim of stage.getAnimations?.({subtree:true})||[])anim.cancel()
 }
 function decorate(){
  frame=0;if(!key||document.body.dataset.currentGame!==key)return;
  const input=stage.querySelector('#playerCount');
  if(input&&!input.closest('.a-stepper')&&input.type==='number'){
   const wrap=document.createElement('div');wrap.className='a-stepper';input.before(wrap);wrap.append(input);
   for(const up of [false,true]){
    const b=document.createElement('button');b.type='button';b.textContent=up?'+':'−';b.setAttribute('aria-label',up?'Добавить игрока':'Убрать игрока');
    b.addEventListener('click',()=>{up?input.stepUp():input.stepDown();input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}))});
    up?wrap.append(b):wrap.prepend(b)
   }
  }
  for(const n of stage.querySelectorAll('.spy-mode-icon:not([data-art])')){
   n.innerHTML=Atlas.icon(n.parentElement.dataset.spyMode==='online'?'friends':'profile');n.dataset.art='1'
  }
  const treasure=stage.querySelector('.bmt-v15-resume-icon:not([data-art])');
  if(treasure){treasure.dataset.art='1';treasure.src='/atlas/art/biblical-match-three-sm.webp'}
  const invite=stage.querySelector('.qt-invite-actions,.bsk-room-head');
  if(invite&&!invite.querySelector('[data-atlas-invite]')){
   const btn=document.createElement('button');btn.type='button';btn.className='qt-btn qt-btn--ghost a-invite';btn.dataset.atlasInvite='';btn.textContent='Друзья';
   btn.onclick=()=>{const id=stage.querySelector('.qt-invite strong,.bsk-room-code')?.textContent.trim();if(id)AtlasSocial.invite(key,id)};
   invite.append(btn)
  }
  for(const btn of stage.querySelectorAll('.app-error-card:not([data-retry])')){
   if(btn.querySelector('[onclick*="showGame"]'))continue;
   btn.dataset.retry='true';const retry=document.createElement('button');retry.type='button';retry.className='menu-button';retry.textContent='Повторить';
   retry.onclick=()=>{const k=key;window.appGoToMainMenu();Atlas.play(k)};btn.append(retry)
  }
 }
 function update(){if(!frame)frame=requestAnimationFrame(decorate)}
 function enter(next){
  if(key===next)return;
  if(scope)dispose();
  key=next;scope=new AbortController();const {signal}=scope;entry++;
  observer=new MutationObserver(update);observer.observe(stage,{childList:true,subtree:true});update();
  if(!['spy','describe','biblical-match-three','bible-sketch','quartet','alias'].includes(key))observer.disconnect();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else update()},{signal});
 }
 addEventListener('app:stars-changed',e=>{
  if(e.detail?.delta>0&&!window.GameDisplay.reducedMotion()){
   for(const n of document.querySelectorAll('[data-game-wallet],#wow-score,#ws-stars,[data-bmt-wallet]')){
    n.animate?.([{transform:'scale(1)'},{transform:'scale(1.24)',color:'#e99a08'},{transform:'scale(1)'}],{duration:380});
   }
  }
 });
 addEventListener('offline',()=>{if(!key)Atlas.message('Нет сети. Онлайн-комнаты временно недоступны')});
 addEventListener('online',()=>{if(!key)Atlas.message('Соединение восстановлено')});
 addEventListener('pagehide',e=>{if(!e.persisted)dispose()});
 window.AtlasLife={enter,dispose,fps,get signal(){return scope?.signal},get entry(){return entry}};
})();
