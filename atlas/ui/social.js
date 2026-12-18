(() => {
 const A=window.Atlas,{get,put,userKey,icon,art,esc,t,panel,dialog,star,avatar,section,strip,progress,total}=A;
 const $=s=>document.querySelector(s);
 const row=(action,ico,title,sub='')=>`<button class="a-option" data-act="${action}">${icon(ico)}<span>${esc(t(title))}<small>${esc(sub)}</small></span>${icon('right')}</button>`;
 let reply=null;
 async function call(op,data={}){
  const r=await fetch('/sandbox/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,name:get(userKey,t('Гость'))}),signal:AbortSignal.timeout(8500)});
  const result=await r.json().catch(()=>({}));if(!r.ok||!result.id)throw Error(result.error||'Сервис Preview временно недоступен');
  return reply=result
 }
 function profile(s){
  const recent=A.recent.map(k=>A.byId[k]),collected=A.saved.map(k=>A.byId[k]),known=Object.keys(s).filter(k=>progress(k,s)).map(k=>A.byId[k]),m=Object.values(get('kids_ark_pairs_stats_v2',{}).bestMoves||{}).filter(x=>Number(x)>0),records=Object.entries(get('bibleWowEndlessRecords_v1_'+(window.GameWallet?.accountId?.()||'anon')+'_'+(window.AppLanguage?.lang||'ru'),{})).filter(([,v])=>Number.isFinite(v?.score));
  return `<div class="a-profile-pane a-panel"><div class="a-line"><div class="a-row">${avatar()}<div><h2>${esc(get(userKey,t('Гость')))}</h2><small>Профиль Preview</small></div></div><button class="round" data-act="edit" aria-label="Изменить имя">${icon('edit')}</button></div>
  <div class="a-counts"><div><b>${total(s)}</b><small>Пройдено уровней</small></div><div><b class="a-ring" style="--pct:${100*recent.length/A.games.length}%">${recent.length} / ${A.games.length}</b><small>Игр открыто</small></div><div>${star()}<small>Баланс</small></div></div></div>
  ${known.length?section('Прогресс')+strip(known,s):''}
  ${m.length?'<p class="a-panel">Найди пару · лучший результат по числу ходов — '+Math.min(...m)+'</p>':''}
  ${records.length?section('Библейские слова')+records.map(([secs,rec])=>'<p class="a-panel">'+Number(secs)+' с · Рекорд — '+rec.score+'</p>').join(''):''}
  ${collected.length?section('Избранное')+strip(collected,s):''}${recent.length?section('Недавние')+strip(recent.slice(0,4),s):''}
  ${section('Приложение')}<div class="a-panel a-options">
  ${row('settings','settings','Настройки')}${row('city','sun','Город для субботы',window.SabbathAccess?.status()?.city?.name||'')}
  ${row('rules','book','Правила игр')}${row('support','support','Техподдержка','Только тестовые обращения')}
  <a class="a-option" target="_blank" rel="noopener noreferrer" href="https://t.me/+WEBlCGtAywEyZmNi">${icon('info')}<span>Канал обновлений</span>${icon('right')}</a>
  ${row('language','book','Язык',document.documentElement.lang.toUpperCase())}${row('reset','settings','Сбросить прогресс','Только на этом устройстве в Preview')}</div>
  <p class="a-footnote">Данные этого профиля хранятся отдельно. Вход через рабочего бота и отправка уведомлений отключены.</p>`
 }
 function friends(){
  return `<div class="a-line a-heading"><h1>${t('Друзья')}</h1><button class="soft" data-act="load">Обновить</button></div><div class="a-stack">
  <button class="a-join" data-act="join"><span>${icon('qr')}</span><b>${t('Войти по коду')}</b>${icon('right')}</button>
  <div class="a-panel a-stack"><h3>Добавить друга в Preview</h3><p>Обменяйтесь кодами из этого раздела. Заявки и приглашения видны только здесь.</p><div id="a-id"></div>
  <form id="a-add" class="a-row"><input required type="text" inputmode="numeric" pattern="[0-9]{12}" maxlength="12" placeholder="Код друга" aria-label="Код друга"><button class="cta">Добавить</button></form></div><div class="a-stack" id="a-list" aria-live="polite"></div></div>`
 }
 function fill(){
  if(!$('#a-id')||!reply)return;
  $('#a-id').innerHTML=`<button class="soft" data-act="copy">Мой код · ${reply.id}</button>`;
  const item=(p,buttons)=>`<div class="a-panel a-line"><span>${esc(p.name)}<small>${esc(p.id)}</small></span>${buttons}</div>`;
  $('#a-list').innerHTML=reply.invites.map(p=>item(p,`<button class="cta" data-room="${esc(p.room)}" data-kind="${esc(p.game)}" data-act="joinInvite">${esc(A.byId[p.game]?.title)}</button>`)).join('')+
   reply.pending.map(p=>item(p,`<button class="cta" data-target="${p.id}" data-act="accept">Принять</button><button class="round" data-target="${p.id}" data-act="decline" aria-label="Отклонить">${icon('close')}</button>`)).join('')+
   reply.friends.map(p=>item(p,`<button class="soft" data-target="${p.id}" data-act="remove">Удалить</button>`)).join('')+
   (!reply.friends.length&&!reply.pending.length?'<p>Здесь появятся друзья и приглашения в комнаты.</p>':'')
 }
 async function load(){if(!$('#a-id'))return;$('#a-id').textContent='Загружаем код…';try{await call('profile');fill()}catch(e){if($('#a-id'))$('#a-id').textContent=e.message}}
 async function invite(game,room){
  if(!A.byId[game]||!/^[A-Z0-9]{4,10}$/.test(room))return;
  panel('Пригласить друзей','<p>Загружаем список…</p>');
  try{const r=await call('profile');if(!dialog.open)return;
   panel('Пригласить друзей',`<p>${esc(A.byId[game].title)} · ${esc(room)}</p>`+(r.friends.length?r.friends.map(p=>`<button class="soft" data-act="invite" data-target="${p.id}" data-kind="${game}" data-room="${room}">${esc(p.name)} · Пригласить</button>`).join(''):'<p>Список пока пуст. Друг может подключиться по коду комнаты или QR.</p>')+`<button class="cta" data-act="qr" data-kind="${game}" data-room="${room}">Ссылка и QR</button>`)
  }catch(e){panel('Приглашение','<p role="alert">'+esc(e.message)+'</p>')}
 }
 window.GameFriendInvites={open:invite,close:()=>dialog.close(),update:()=>{}};
 async function act(d,el){
  try{
   switch(d.act){
    case 'load':return load();
    case 'joinInvite':return window.RoomInvite.acceptScanned(d.kind+':'+d.room);
    case 'qr':dialog.close();return window.RoomInvite.openQr(d.kind,d.room);
    case 'accept':case 'decline':case 'remove':case 'invite':
     el.disabled=true;await call(d.act,{target:d.target,game:d.kind,room:d.room});fill();if(d.act==='invite')el.textContent='Приглашение в Preview отправлено';break;
    case 'copy':await navigator.clipboard.writeText(reply.id);A.message('Код скопирован');break;
    case 'edit':panel('Имя в Preview',`<form id="a-name" class="a-stack"><input required maxlength="24" value="${esc(get(userKey,''))}" placeholder="Имя" aria-label="Имя"><button class="cta">Сохранить</button></form>`);break;
    case 'city':return window.SabbathAccess.openCityPicker();
    case 'rules':return window.openGameRules();
    case 'reset':return window.openProgressReset();
    case 'support':{
      panel('Техподдержка Preview','<p>Обращение сохранится в тестовом профиле. Уведомление в Telegram не отправляется. Не вводите личные данные.</p><form class="a-stack" id="a-ticket"><textarea aria-label="Описание" placeholder="Что произошло?" maxlength="1000" required></textarea><button class="cta">Сохранить обращение</button></form><div id="a-tickets"></div>');
      const r=await call('profile');if($('#a-tickets'))$('#a-tickets').innerHTML=r.tickets.map(x=>'<p class="a-panel">'+esc(x.text)+'</p>').join('');break
    }
    case 'language':panel('Язык',Object.entries({ru:'Русский',en:'English',de:'Deutsch',es:'Español'}).map(([k,v])=>`<button data-act="lang" data-lang="${k}" class="${document.documentElement.lang===k?'cta':'soft'}">${v}</button>`).join(''));break;
    case 'lang':window.AppLanguage.choose(d.lang);break;
   }
  }catch(e){el.disabled=false;if(dialog.open)dialog.querySelector('.a-stack').insertAdjacentHTML('beforeend','<p role="alert">'+esc(e.message)+'</p>');else A.message(e.message)}
 }
 document.addEventListener('submit',async e=>{
  const id=e.target.id;if(!['a-name','a-ticket','a-add'].includes(id))return;
  e.preventDefault();const input=e.target.querySelector('input,textarea'),v=input.value.trim(),btn=e.target.querySelector('button');if(!v)return;btn.disabled=true;
  try{
   if(id==='a-name'){put(userKey,v);dialog.close();A.refresh();return}
   if(id==='a-ticket'){await call('support',{text:v});dialog.close();A.message('Сохранено в тестовом профиле');return}
   await call('friend',{target:v});input.value='';fill();A.message('Заявка отправлена в Preview')
  }catch(err){if(dialog.open){let p=dialog.querySelector('[role=alert]')||dialog.appendChild(document.createElement('p'));p.setAttribute('role','alert');p.textContent=err.message}else A.message(err.message)}
  finally{btn.disabled=false}
 });
 const field=$('#catalog-home-settings');
 field.insertAdjacentHTML('beforeend','<label><input type="checkbox" data-home-section="continue"> Продолжить</label><label><input type="checkbox" data-home-section="recent"> Недавние</label>');
 field.insertAdjacentHTML('afterend','<fieldset id="a-power"><legend>Энергосбережение</legend><label><input id="a-eco" type="checkbox"> Меньше движения и эффектов</label><label>Ограничение кадров в 3D <select id="a-rate"><option value="30">30</option><option value="60">60</option><option value="90">90</option><option value="120">120</option></select></label></fieldset>');
 $('#a-rate').value=get('atlas.fps',60);$('#a-eco').checked=get('atlas.eco',false);
 $('#a-eco').onchange=e=>{const eco=e.target.checked;put('atlas.eco',eco);if(eco)put('atlas.previous',GameDisplay.get());GameDisplay.set(eco?{graphics:'low',animations:'low'}:get('atlas.previous',{graphics:'normal',animations:'normal'}));$('#a-rate').disabled=eco};
 $('#a-rate').disabled=$('#a-eco').checked;$('#a-rate').onchange=e=>put('atlas.fps',+e.target.value);
 $('#settings-dialog').addEventListener('close',A.refresh);
 addEventListener('online',()=>{if(A.tab==='friends')load()});
 window.AtlasSocial={profile,friends,act,load,invite};
})();
