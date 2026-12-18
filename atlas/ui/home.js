(() => {
 'use strict';
 const $=s=>document.querySelector(s),root=$('#atlas'),nav=$('#a-dock'),dialog=$('#a-dialog');
 const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 games:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 friends:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM17 4a3.5 3.5 0 0 1 0 7m1 4a5 5 0 0 1 4 5',
 saved:'M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-2.6A5.4 5.4 0 0 1 22 8c0 6-7 10-10 13Z',
 profile:'M16.4 7.6a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 1 1 8.8 0ZM3.8 21a8.2 6.8 0 0 1 16.4 0Z',
 right:'m9 5 7 7-7 7',play:'M6 4Q6 2 8 3l12 8q1.5 1 0 2L8 21q-2 1-2-1Z',
 settings:'m9 4 1-2h4l1 2 2 1 2-.3 2 3.4-1.6 2v3.8l1.6 2-2 3.4-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.4 1.6-2v-3.8L3 8l2-3.4L7 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 1v3h3m4-7h.01M21 21h.01',
 close:'m6 6 12 12M6 18 18 6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',star:'m12 2 3.2 6.4 7 .9-5.1 5 1.3 7-6.4-3.4-6.4 3.4 1.3-7-5.1-5 7-.9Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 pause:'M8 5v14m8-14v14',edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',support:'M3 14v-3a9 9 0 1 1 18 0v5a4 4 0 0 1-4 4h-5M3 11h4v6H3zM17 11h4v6h-4z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v5m0-9v.1'
 };
 const icon=k=>'<svg class="a-ico a-'+k+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
 const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const i18n={Главная:['Home','Start','Inicio'],Игры:['Games','Spiele','Juegos'],Друзья:['Friends','Freunde','Amigos'],Избранное:['Favorites','Favoriten','Favoritos'],Профиль:['Profile','Profil','Perfil'],Играть:['Play','Spielen','Jugar'],Гость:['Guest','Gast','Invitado'],'Все игры':['All games','Alle Spiele','Todos los juegos'],'Выбор редакции':['Featured','Empfohlen','Destacados'],'Войти по коду':['Join by code','Mit Code beitreten','Entrar con código'],'Игровая комната':['Game room','Spielraum','Sala de juego'],Недавние:['Recent','Zuletzt','Recientes'],Продолжить:['Continue','Weiter','Continuar'],'Библейские игры':['Bible Games','Bibelspiele','Juegos bíblicos'],'Для вас':['For you','Für dich','Para ti'],Одиночные:['Solo','Allein','Individual'],'Для компании':['Group','Gruppe','En grupo']};
 const t=s=>i18n[s]?.[['en','de','es'].indexOf(document.documentElement.lang)]||window.AppLanguage?.text?.(s)||s;
 const tabs={home:'Главная',games:'Игры',friends:'Друзья',saved:'Избранное',profile:'Профиль'};
 const favKey='bible_game_favorites_v1',recentKey='atlas.history',userKey='atlas.name';
 const slides=['biblical-match-three','bible-world','quartet','moses-nile','bible-geography'];
 const order=['alias','kids-ark-pairs','spy','bible-wow','quartet','bible-geography','promised-land','bible-world','bible-azbuka','twelve-tribes','biblical-match-three','bible-sketch','moses-nile','coimaginarium','sacred-word','bible-wordsearch','guess','describe'];
 const players={'promised-land':'2–6','twelve-tribes':'2–8',quartet:'3–24'};
 let games=[],byId={},tab='home',filter='all',timer,slide=0,stop=false,swipe,lock=0,offset=0,focusKey='',saved=[],recent=[];
 const art=(k,size=120)=>`<img alt="" src="/atlas/art/${k}${size<160?'-sm':''}.webp" ${size<160?'loading="lazy" decoding="async"':''} width="${size}" height="${size}" draggable="false">`;
 function stats(){
  const levels=window.BiblicalMatchThreeProgress?.load()?.levelRatings||{},found=Object.values(levels).filter(v=>v>0),sw=get('sacred_word_levels_v4_аноним',{}),ws=get('bible_wordsearch_progress_v2_аноним',{}),wow=get('bibleWowCompleted',[]),geo=get('bible_geography_v1',{}),pairs=get('kids_ark_pairs_stats_v2',{});
  return {'biblical-match-three':{count:found.length,stars:found.reduce((s,n)=>s+Number(n),0)},'bible-wow':{count:wow.length||0},'bible-wordsearch':{count:Object.values(ws.completed||{}).filter(Boolean).length},'sacred-word':{label:sw.word?'Уровень '+(Number(sw.level)+1):''},'bible-geography':{label:geo.learned?.length?'Связей изучено · '+geo.learned.length:''},'kids-ark-pairs':{label:pairs.pairs?'Найдено пар · '+pairs.pairs:''}};
 }
 const total=s=>Object.values(s).reduce((a,b)=>a+(b.count||0),0);
 const progress=(k,s)=>s[k]?.label||(s[k]?.count?'Пройдено · '+s[k].count+(s[k].stars?' · '+s[k].stars+' ★':''):'');
 const mode=g=>g.group==='company-games'?'company':'solo';
 const people=g=>players[g.key]?players[g.key]+' '+t('игроков'):window.gameCardDetails?.(g.key)?.[0]||'';
 function star(){return `<span class="a-balance" aria-label="Звёзды">${icon('star')}<b data-game-wallet>${window.GameWallet.balance()}</b></span>`}
 function avatar(){return '<span class="a-avatar">'+art('spy',52)+'</span>'}
 function heading(s){
  const name=esc(get(userKey,t('Гость')));
  return `<header class="a-line"><button class="a-account" data-tab="profile">${avatar()}<span><b>${name}</b><small>${total(s)&&!get('home_hidden_sections_v1',[]).includes('progress')?'Пройдено уровней · '+total(s):t('Библейские игры')}</small></span></button><div class="a-row"><button data-tab="profile">${star()}</button><button class="round" data-act="settings" aria-label="Настройки">${icon('settings')}</button></div></header>`
 }
 function card(g,s){
  const k=g.key,mark=saved.includes(k),p=progress(k,s),label=people(g);
  return `<article class="a-game" data-k="${k}"><button type="button" class="a-launch" data-card-game="${k}" data-play="${k}" aria-label="${esc(g.title+' · '+g.desc)}"><span class="a-scene">${art(k,134)}</span><span class="a-caption"><strong>${esc(g.title)}</strong><small>${p?esc(p):icon(mode(g)==='solo'?'profile':'friends')+esc(label)}</small></span></button><button class="a-heart" data-save="${k}" aria-label="${t('Избранное')} · ${esc(g.title)}" aria-pressed="${mark}">${icon('saved')}</button></article>`
 }
 function strip(list,s){return '<div class="a-strip">'+list.map(g=>`<button data-play="${g.key}">${art(g.key,58)}<span>${esc(g.title)}<small>${esc(progress(g.key,s)||people(g))}</small></span>${icon('right')}</button>`).join('')+'</div>'}
 function section(name,all=''){return `<div class="a-section a-line"><h2>${t(name)}</h2>${all?`<button data-tab="${all}">${t(all==='games'?'Все игры':'Избранное')}${icon('right')}</button>`:''}</div>`}
 function hero(){
  const g=byId[slides[slide]],p=progress(g.key,stats());
  return `<button type="button" class="a-hero" data-k="${g.key}" data-card-game="${g.key}" data-play="${g.key}"><span class="a-hero-art">${art(g.key,224)}</span><span class="a-hero-copy"><small>${icon(mode(g)==='solo'?'profile':'friends')}${esc(people(g))}</small><strong>${esc(g.title)}</strong>${p?'<span class="a-level">'+esc(p)+'</span>':''}<span class="a-start">${icon('play')}${t(p?'Продолжить':'Играть')}</span></span></button>`
 }
 function pagination(){return `<div class="a-pages">${slides.map((k,i)=>`<button data-slide="${i}" aria-label="${esc(byId[k].title)}" aria-pressed="${i===slide}"><i></i></button>`).join('')}<button data-act="pause" aria-label="${stop?'Воспроизвести':'Остановить'}">${icon(stop?'play':'pause')}</button></div>`}
 function schedule(delay=3000){
   clearTimeout(timer);
   if(stop||tab!=='home'||document.hidden||document.body.dataset.mode||!$('#a-feature')||window.GameDisplay.reducedMotion()||get('atlas.eco',false))return;
   timer=setTimeout(()=>{if(!document.querySelector('dialog[open],#sabbath-dialog')&&!swipe&&$('#a-feature')?.getBoundingClientRect().bottom>0)advance(slide+1);else schedule()},delay)
 }
 function advance(index,delay=3000){slide=(index+slides.length)%slides.length;const el=$('#a-feature');if(!el)return;el.innerHTML=hero()+pagination();schedule(delay)}
 function home(s){
  const hidden=get('home_hidden_sections_v1',[]),last=recent[0],resume=last&&progress(last,s)&&!hidden.includes('continue');
  const top=order.filter(k=>k!==slides[slide]&&!saved.includes(k)&&k!==last).slice(0,6);
  return `<div class="a-front"><section id="a-feature" aria-label="Игры на витрине">${hero()}${pagination()}</section><div class="a-aside">
  ${resume?section('Продолжить')+strip([byId[last]],s):''}
  <button class="a-join" data-act="join"><span>${icon('qr')}</span><b>${t('Войти по коду')}</b>${icon('right')}</button>
  ${saved.length?section('Избранное')+strip(saved.slice(0,3).map(k=>byId[k]),s):''}
  </div></div>
  ${section('Для вас','games')}<div class="a-grid">${(top.length?top:order.slice(0,6)).map(k=>card(byId[k],s)).join('')}</div>
  ${!hidden.includes('recent')&&recent.length>+!!resume?section('Недавние')+strip(recent.slice(+!!resume,4).map(k=>byId[k]),s):''}
  <div class="a-news a-panel"><h3>Что нового в Preview</h3><p>Обновили обложки всех 18 игр и добавили быстрый вход в комнаты. Профиль и прогресс здесь тестовые.</p><a href="https://t.me/+WEBlCGtAywEyZmNi" target="_blank" rel="noopener noreferrer">Канал обновлений ${icon('right')}</a></div>`
 }
 function library(s){
  const fav=tab==='saved',list=(fav?saved:order).map(k=>byId[k]).filter(g=>fav||filter==='all'||mode(g)===filter||['bible-azbuka','promised-land','quartet','twelve-tribes'].includes(g.key));
  return `<div class="a-line a-heading"><h1>${t(fav?'Избранное':'Все игры')} <em>${list.length}</em></h1><button class="round" data-act="join" aria-label="Войти по коду">${icon('qr')}</button></div>
  ${fav?'':`<div class="a-tabs">${['Все','Одиночные','Для компании'].map((l,i)=>`<button data-scope="${['all','solo','company'][i]}" aria-pressed="${filter===['all','solo','company'][i]}">${t(l)}</button>`).join('')}</div>`}
  ${list.length?'<div class="a-grid">'+list.map(g=>card(g,s)).join('')+'</div>':'<div class="a-panel a-empty">'+art('quartet')+'<h2>Сохраните любимые игры</h2><p>Нажмите сердечко на обложке, чтобы игра появилась здесь.</p><button class="cta" data-tab="games">Все игры</button></div>'}`
 }
 function panel(title,content){
  dialog.innerHTML=`<div class="a-line"><h2>${esc(title)}</h2><button class="round" data-act="close" aria-label="Закрыть">${icon('close')}</button></div><div class="a-stack">${content}</div>`;
  if(!dialog.open)dialog.showModal();
 }
 function draw(){
  if(!games.length||document.body.dataset.mode)return;
  saved=get(favKey,[]).filter(k=>byId[k]);recent=get(recentKey,[]).filter(k=>byId[k]);
  const s=stats(),views={home,games:library,saved:library,profile:window.AtlasSocial?.profile,friends:window.AtlasSocial?.friends};
  root.innerHTML=heading(s)+'<div class="a-content">'+(views[tab]||home)(s)+'</div><p id="a-note" role="status" aria-live="polite"></p>';
  nav.hidden=false;
  nav.innerHTML=Object.entries(tabs).map(([k,label])=>`<button data-tab="${k}" aria-current="${tab===k?'page':'false'}">${icon(k)}${t(label)}</button>`).join('');
  schedule();backButton();if(tab==='friends')window.AtlasSocial?.load();
 }
 function backButton(){
  const tg=window.Telegram?.WebApp?.BackButton||window.AtlasNativeBack;
  if(!tg)return;
  tg.offClick?.(back);tg.onClick?.(back);if(tab!=='home'||document.body.dataset.mode)tg.show();else tg.hide()
 }
 function back(){
   const modal=document.querySelector('dialog[open]');if(modal)return modal.close();
   if($('#room-invite-overlay'))return $('#room-invite-overlay .room-invite-close')?.click();
   if($('#game-rules-sheet'))return $('#game-rules-sheet [data-sheet-close]')?.click();
   if(document.body.dataset.mode==='rules')return $('[data-rules-back]')?.click();
   if(document.body.dataset.mode&&!history.state?.atlasPlay)return window.goToMainMenu();history.back()}
 function go(k,push=true){
   if(!Object.prototype.hasOwnProperty.call(tabs,k))return;
   if(k===tab&&push){scrollTo(0,0);return}
   tab=k;if(push)history.pushState({atlasTab:tab},'',location.pathname+'?view='+tab);
   draw();$('.a-content')?.classList.add('a-in');scrollTo(0,0);
   
 }
 function play(k){
   if(!byId[k]||document.body.dataset.mode)return;
   offset=scrollY;focusKey=k;clearTimeout(timer);
   history.replaceState({atlasTab:tab},'');
   history.pushState({atlasTab:tab,atlasPlay:k},'',location.pathname+'?game='+encodeURIComponent(k));
   window.showGame(k);
   if(!document.body.dataset.mode){history.back();schedule()}
 }
 let toast;
 function message(text){const el=$('#a-note');if(!el)return;el.textContent=text;clearTimeout(toast);toast=setTimeout(()=>el.textContent='',2300)}
 function handle(e){
   const el=e.target.closest('button');if(!el)return;
   const d=el.dataset;
   if(d.tab)return go(d.tab);
   if(d.scope){filter=d.scope;draw();return}
   if(d.save){
     const key=d.save,adding=!saved.includes(key),next=adding?[key,...saved]:saved.filter(x=>x!==key);
     if(!put(favKey,next))return message('Нет доступа к памяти устройства');
     saved=next;if(tab==='saved')draw();else {el.setAttribute('aria-pressed',String(adding));el.classList.toggle('popped',adding)}
     message(adding?'Добавлено в избранное':'Удалено из избранного');return
   }
   if(d.slide!==undefined)return advance(+d.slide,8500);
   if(d.play){if(Date.now()>lock)play(d.play);return}
   switch(d.act){
    case 'settings':$('#open-settings').click();return;
    case 'pause':stop=!stop;advance(slide);return;
    case 'join':$('[data-service="join"]').click();return;
    case 'close':dialog.close();return;
   }
   window.AtlasSocial?.act(d,el)
 }
 for(const el of [root,nav,dialog])el.addEventListener('click',handle);
 root.addEventListener('pointerdown',e=>{if(e.target.closest('#a-feature')){clearTimeout(timer);swipe=[e.clientX,e.clientY]}},{passive:true});
 addEventListener('pointerup',e=>{if(!swipe)return;const [x,y]=swipe;swipe=null;const dx=e.clientX-x;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.clientY-y)){lock=Date.now()+320;advance(slide-Math.sign(dx),8500)}else schedule(8500)},{passive:true});
 addEventListener('pointercancel',()=>{swipe=null;schedule(8500)});
 root.addEventListener('focusin',e=>{if(e.target.closest('#a-feature'))schedule(9000)});
 addEventListener('game-display:change',()=>schedule());
 document.addEventListener('visibilitychange',()=>schedule());
 addEventListener('popstate',e=>{if(!e.state?.atlasPlay){if(document.body.dataset.mode==='rules')$('[data-rules-back]')?.click();tab=e.state?.atlasTab||'home';if(!document.body.dataset.mode)draw()}});
 addEventListener('app:stars-changed',()=>{if(!document.body.dataset.mode)draw()});
 addEventListener('app:progress-reset',draw);
 function resume(){
   if(history.state?.atlasPlay)history.back();else if(!history.state?.atlasTab)history.replaceState({atlasTab:tab},'',location.pathname+'?view='+tab);
   draw();requestAnimationFrame(()=>{if(!document.body.dataset.mode){scrollTo({top:offset,behavior:'instant'});root.querySelector('[data-play="'+focusKey+'"]')?.focus({preventScroll:true})}})
 }
 function mount(list){
  games=list;byId=Object.fromEntries(list.map(g=>[g.key,g]));
  const param=new URLSearchParams(location.search).get('view');if(Object.prototype.hasOwnProperty.call(tabs,param))tab=param;
  if(!location.search.includes('game='))history.replaceState({atlasTab:tab},'');
  draw()
 }
 new MutationObserver(()=>{
   const k=document.body.dataset.currentGame;
   nav.hidden=!!document.body.dataset.mode;
   if(k){clearTimeout(timer);if(byId[k]){put(recentKey,[k,...get(recentKey,[]).filter(x=>x!==k)].slice(0,18));window.AtlasLife?.enter(k)}}
   backButton()
 }).observe(document.body,{attributes:true,attributeFilter:['data-current-game','data-mode']});
 window.Atlas={mount,play,refresh:draw,resume,dispose:()=>window.AtlasLife?.dispose(),get signal(){return window.AtlasLife?.signal},get games(){return games},get tab(){return tab},get saved(){return saved},get recent(){return recent},get byId(){return byId},go,icon,art,t,avatar,star,esc,get,put,total,progress,strip,section,message,panel,dialog,userKey};
})();
