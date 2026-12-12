(() => {
  'use strict';
  // Coordinates in each square of the 2 × 3 atlas, in percent.
  const activities = window.NileActivities;
  const scenes = [
    ['1–3', 'Сплети корзинку', 'Помоги маме сплести корзинку. Проведи пальчиком по золотым полоскам.',
      'Чтобы спасти сына, мама положила его в корзинку из тростника.', 72, 61, 23, 16, 'Малыш'],
    ['3', 'Раздвинь тростник', 'Мама поставила корзинку среди тростника у берега реки. Раздвинь листья пальчиком.',
      'Малыш в корзинке, у самого берега.', 54, 68, 42, 24, 'Корзинка'],
    ['4', 'Где сестрёнка?', 'Старшая сестра издали смотрела, что будет с малышом. Найди его сестрёнку.',
      'Она осталась рядом, чтобы помочь брату.', 33, 41, 28, 41, 'Schwester'],
    ['5–6', 'Открой корзинку', 'Дочь фараона увидела корзинку. Она попросила служанку принести её. Открой корзинку.',
      'Малыш плакал. Дочь фараона пожалела его.', 61, 25, 30, 25, 'Die Tochter des Pharaos'],
    ['7–8', 'Вместе за мамой', 'Сестрёнка предложила позвать кормилицу. Помоги девочке дойти до мамы по следам.',
      'Девочка позвала родную маму малыша!', 27, 38, 28, 37, 'Schwester'],
    ['9–10', 'Собери картинку', 'Мама снова рядом с малышом. Нажми на два кусочка, чтобы поменять их местами.',
      'Родная мама! Когда мальчик подрос, она привела его к дочери фараона. Он стал ей сыном. Она назвала его Моисеем.', 69, 25, 24, 21, 'Мама'],
  ];
  const quiz = [
    ['В чём лежал малыш?', 1, 2, 'В корзинке из тростника!'],
    ['Кто издали наблюдал за корзинкой?', 2, 3, 'Старшая сестра!'],
    ['Кто нашёл корзинку и пожалел малыша?', 3, 5, 'Дочь фараона!'],
  ];
  const trails = [[1,0,0,1,2,2,1,0], [2,1,0,1,2,1,0,1], [0,0,1,2,2,1,0,1], [1,2,2,1,0,1,0,1], [0,1,2,1,0,1,2,1]];
  const key = 'moses-nile-exodus-v1';
  const end = scenes.length + quiz.length;
  const $ = id => document.getElementById(id);
  const book = $('story'), scene = $('scene'), guide = $('guide'), meter = $('voyage-meter');
  const next = $('next'), sample = $('sample'), recall = $('recall'), mute = $('story-mute');
  const album = $('album');
  let saved = 0, unlocked = 0, currentVoice = 0, fromAlbum = false;
  const albumKey = 'moses-nile-album-v1';
  try {
    const n = Number(localStorage.getItem(key));
    if (Number.isInteger(n) && n >= 0 && n <= end) saved = n;
    unlocked = Math.max(saved, Math.min(end,parseInt(localStorage.getItem(albumKey),10)||0));
  } catch {}
  function updateMenu() {
    $('story-label').textContent = saved === end ? 'Играть заново' : saved ? 'Продолжить рассказ' : 'Играть с рассказом';
    $('story-status').textContent = saved === end ? 'История пройдена · 6 из 6' : saved >= 6 ? 'Вспомним вместе · с озвучкой' :
      saved ? 'Сцена ' + (saved + 1) + ' из 6 · с озвучкой' : 'В картинках · с озвучкой';
  }
  function save(n) {
    if (!fromAlbum) saved = n;
    unlocked = Math.max(n, unlocked);
    try {
      localStorage.setItem(key, String(saved));
      localStorage.setItem(albumKey,String(unlocked));
    } catch {}
    updateMenu();
  }
  function tile(node, n, portrait = false) {
    node.style.setProperty('--col', n % 2);
    node.style.setProperty('--row', Math.floor(n / 2));
    if (!portrait) return;
    const [, , , , x, y] = scenes[n];
    const zoom = n === 1 ? 1.48 : 2;
    const origin = value => Math.min(1, Math.max(0, (value / 100 * zoom - .5) / (zoom - 1))) * 100;
    node.style.transformOrigin = origin(x) + '% ' + origin(y) + '%';
    node.style.transform = 'scale(' + zoom + ')';
  }
  function track(node, at, size = 6) {
    node.replaceChildren(...Array.from({length:size}, (_, i) => {
      const pip = document.createElement('span');
      pip.className = i === at ? 'current' : i < at ? 'done' : '';
      return pip;
    }));
  }
  const audio = new Audio();
  audio.preload = 'none';
  let voice = 0, speech = null, page, solved, active = false;
  function stop() {
    audio.pause();
    audio.onerror = null;
    if (speech) { window.speechSynthesis?.cancel(); speech = null; }
  }
  function say(n, riverLine) {
    stop();
    voice = n;
    if (window.gameAudio?.enabled === false || document.hidden) return;
    const fallback = () => {
      if (speech || voice !== n || (book.hidden && !riverLine) || document.hidden || !window.speechSynthesis ||
          !window.SpeechSynthesisUtterance || window.gameAudio?.enabled === false) return;
      const line = riverLine || (n === 17 ? 'Посмотри ещё раз.' : n >= 13 && n <= 15 ? quiz[n-13][0] : $('narration').textContent);
      speech = new SpeechSynthesisUtterance(line);
      speech.lang = "de";
      speech.rate = .93;
      window.speechSynthesis.speak(speech);
    };
    audio.src = 'story/' + n + '.mp3?v=2';
    audio.onerror = fallback;
    audio.play().catch(e => { if (e.name !== 'AbortError') fallback(); });
  }
  function refreshSound() {
    const off = window.gameAudio?.enabled === false;
    mute.classList.toggle('muted', off);
    $('btn-sound').classList.toggle('is-off', off);
    for (const button of [mute, $('btn-sound')]) button.setAttribute('aria-label',off ? 'Ton einschalten' : 'Ton ausschalten');
  }
  function ask(title, text, n) {
    $('chapter').textContent=title;
    $('narration').textContent=text;
    currentVoice=n;
    say(n);
  }
  function success() {
    solved = true;

    next.hidden = false;
    sample.hidden = true;
    save(page + 1);
    $('pages').disabled=false;
    if(page>=6) $('chapter').textContent = 'Правильно!';
    $('narration').textContent = page < 6 ? scenes[page][3] : quiz[page - 6][3];
    if(page<6) $('chapter').textContent=['Корзинка готова!','Среди тростника','Сестра рядом','Die Tochter des Pharaos','Мама спешит на помощь','Mose'][page];
    say(page < 6 ? page * 2 + 1 : page + 12);
    next.focus({preventScroll:true});
  }
  function askAgain() {
    const [question, answer, other] = quiz[page - 6];
    $('verse').textContent = 'Вспомним вместе';
    $('chapter').textContent = question;
    $('narration').textContent = 'Нажми на картинку.';
    recall.replaceChildren();
    const order = Math.random() > .5 ? [answer,other] : [other,answer];
    for (const i of order) {
      const button = document.createElement('button');
      button.setAttribute('aria-label',scenes[i][8]);
      const image = document.createElement('span');
      image.className = 'tile';
      tile(image, i, true);
      button.append(image);
      button.onclick = () => {
        if (solved) return;
        if (i !== answer) {
          button.classList.add('dim');
          say(17);
          return;
        }
        button.classList.add('right');
        success();
      };
      recall.append(button);
    }
    say(13 + page - 6);
  }
  function show(n) {
    activities.cancel();
    album.hidden=true;
    book.classList.remove('album-open');
    page = n;
    solved = n === end;

    const testing = n >= 6 && !solved;
    book.hidden = false;
    book.classList.toggle('testing', testing);
    book.scrollTop = 0;
    refreshSound();
    meter.hidden = guide.hidden = true;
    scene.hidden = testing;
    recall.hidden = !testing;

    scene.className = 'tile';
    next.hidden = !solved;
    next.setAttribute('aria-label', solved || fromAlbum ? 'Мой альбом' : 'Weiter');
    sample.hidden = n >= 6;
    track(book.querySelector('.track'),testing ? n-6 : n,testing ? 3 : 6);
    $('pages').disabled = !unlocked;
    if (testing) return askAgain();
    if (solved) {
      tile(scene,5);
      $('verse').textContent = 'Исход 2:1–10';
      $('chapter').textContent = 'Ты помнишь историю!';
      $('narration').textContent = 'Мама, сестра и дочь фараона позаботились о маленьком Моисее.';
      say(16);
      return;
    }
    const [verse,title,line] = scenes[n];
    tile(scene,n);
    tile(sample.firstElementChild,n,n!==5);
    if(n===5)sample.firstElementChild.style.transform='none';
    scene.setAttribute('aria-label',title);
    $('verse').textContent = 'Исход 2:' + verse;
    $('chapter').textContent = title;
    $('narration').textContent = line;
    currentVoice=n*2;
    activities.mount(n,success,ask,tile);
    say(currentVoice);
  }
  function openAlbum() {
    activities.cancel();
    book.classList.add('album-open');
    scene.hidden=sample.hidden=recall.hidden=true;
    book.classList.remove('testing');
    album.hidden=next.hidden=false;
    $('pages').disabled=true;
    next.setAttribute('aria-label',saved===end?'Zum Menü':'Продолжить рассказ');
    solved=true;
    album.replaceChildren();
    for(let i=0;i<6;i++) {
      const btn=document.createElement('button');
      btn.className='tile';
      tile(btn,i);
      btn.disabled=i>=unlocked;
      btn.setAttribute('aria-label',scenes[i][1]);
      btn.onclick=()=>{fromAlbum=true;show(i);};
      album.append(btn);
    }
    $('verse').textContent='Исход 2 · '+Math.min(unlocked,6)+' / 6';
    ask('Мой альбом','Выбери картинку, чтобы сыграть ещё раз.',28);
  }
  $('pages').onclick=openAlbum;
  sample.onclick=activities.hint;
  function repeat() {
    if (window.gameAudio?.enabled === false) window.gameAudio.toggle();
    refreshSound();
    say(!album.hidden ? 28 : page === end ? 16 : page < 6 ? (solved ? page*2+1 : currentVoice) : solved ? page+12 : page+7);
  }
  $('repeat').onclick = repeat;
  mute.onclick = () => {
    window.gameAudio?.toggle?.();
    refreshSound();
    if (window.gameAudio?.enabled === false) stop();
    else repeat();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && active) stop(); });
  window.addEventListener('pagehide',stop);
  let target=1, birdX=0, birdY=0;
  function close() {
    stop();

    activities.cancel();
    active = false;
    book.hidden = guide.hidden = meter.hidden = true;
    document.body.classList.remove('is-story');
  }
  window.NileStory = {
    get active() { return active; },
    get biome() { return [0,1,2,3,4][page]; },
    get reading() { return !book.hidden; },
    close, stop,
    lane(row) { return trails[page][(row-1) % 8]; },
    bind({start, home, steer}) {
      updateMenu();
      $('story-start').onclick = () => {
        active = true;
        fromAlbum=false;
        document.body.classList.add('is-story');
        $('start-screen').classList.add('hidden');
        window.gameAudio?.suspend?.();
        show(saved === end ? 0 : saved);
      };
      $('story-home').onclick = home;
      guide.onpointerdown = e => {
        if (e.isPrimary && e.button === 0) { e.preventDefault(); steer(target); }
      };
      guide.onclick = e => { if (!e.detail) steer(target); };
      // A quick tap after a swipe can deliver pointerup without a synthetic click.
      let nextPointer;
      next.onpointerdown = e => {
        if (e.isPrimary && e.button===0) nextPointer=e.pointerId;
      };
      next.onpointercancel = () => { nextPointer=null; };
      next.onpointerup = e => {
        if (e.pointerId!==nextPointer) return;
        nextPointer=null;
        const bounds=next.getBoundingClientRect();
        if (e.clientX>=bounds.left && e.clientX<=bounds.right && e.clientY>=bounds.top && e.clientY<=bounds.bottom) advance();
      };
      next.onclick = e => { if (!e.detail || !window.PointerEvent) advance(); };
      function advance() {
        if (!solved) return;
        if (!album.hidden) {
          if (saved===end) return home();
          fromAlbum=false;
          return show(saved);
        }
        if (page === end) return openAlbum();
        if (fromAlbum) return openAlbum();
        if (page >= 5) return show(page + 1);
        book.hidden = true;
        meter.hidden = false;
        guide.hidden = page!==0;
        track(meter.querySelector('.track'),page+1);
        start();
        target=1;
        birdX=innerWidth/2; birdY=innerHeight*.42;
        activities.sail(page,say);
      }
    },
    update(state, dt, project) {
      if (!active || !book.hidden || state.paused) return;
      if (activities.tick(state)) {
        state.playing = false;
        document.body.classList.remove('is-playing');
        window.gameAudio?.suspend?.();
        show(page+1);
        return;
      }
      if(page !== 0) return;
      let lead;
      for (const item of state.items) {
        if (item.z < -7 && (!lead || item.z > lead.z)) lead = item;
      }
      if (!lead) return;
      target = lead.lane;
      const {x,y} = project(lead);
      const ease = 1-Math.exp(-dt*7);
      birdX += (Math.max(43,Math.min(innerWidth-43,x))-birdX)*ease;
      birdY += (Math.max(102,Math.min(innerHeight*.59,y-51))-birdY)*ease;
      guide.style.transform = 'translate('+(birdX-39)+'px,'+(birdY-39)+'px) scaleX('+(x<innerWidth/2?-1:1)+')';
    },
  };
})();
