const paths = {
  folio: 'M5 3h14v18H5Q3 21 3 19V5Q3 3 5 3Zm2 0v18m4-18v9l2-2 2 2V3M4 17h15',
  help: 'M12 2a10 10 0 1 1-0.01 0M9 9a3 3 0 1 1 4.7 2.45Q12 12.5 12 14m0 3v.2',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  settings: 'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4M8 10v4m8 2v4',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14',
  play: 'M6 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
  close: 'M5 5l14 14M5 19L19 5',
  heart: 'M12 20C-6 9 6 0 12 7c6-7 18 2 0 13Z',
  check: 'M4 11l5 5L20 5',
  repeat: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  compass: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM15 8l-1 6-5 2 1-6Z',
  eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  jonah: 'M2 13h20l-4 5H6zM12 3v10M11 4 5 11h6m3-6 5 6h-5M4 21q4-2 8 0t8 0',
  ark: 'M3 12l9-7 9 7M6 10v6h12v-6M2 16h20l-3 4H5zM10 15v-4h4v4',
  sea: 'M2 7q3-4 7 0t7 0 6 0M2 13q3-4 7 0t7 0 6 0M2 19q3-4 7 0t7 0 6 0',
  den: 'M8 11Q12 8 16 11l3 5q0 5-7 3-7 2-7-3ZM4 7v2M9 4v2m6-2v2m5 1v2',
  lake: 'M4 15a8 8 0 0 1 16 0M2 16h20M6 20h12M12 2v2M2 6l2 2m18-2-2 2',
}
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[n] +
  '"/></svg>'
const btn = (label, fn, ic = '', cls = '') =>
    '<button class="' + cls + '" onclick="' + fn + '">' + (ic ? icon(ic) : '') + label + '</button>',
  ib = (label, fn, ic, cls = '') =>
    '<button class="icon ' +
    cls +
    '" aria-label="' +
    label +
    '" title="' +
    label +
    '" onclick="' +
    fn +
    '">' +
    icon(ic) +
    '</button>'
let K,
  viewportDirty = false
let storeKey = 'witness.preview.v1',
  saved = {}
try {
  saved = JSON.parse(localStorage.getItem(storeKey) || '{}')
} catch {}
let prefs = (saved.settings = {
  music: 38,
  nature: 67,
  voice: 85,
  steps: 45,
  ui: 32,
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  font: 20,
  controls: 'both',
  gfx: 'auto',
  read: false,
  tips: 'on',
  res: '1',
  high: false,
  ...saved.settings,
})
saved.favs ??= {}
saved.notes ??= {}
saved.history ??= {}
let index = saved.last || 0,
  idx = 0,
  mode = 'menu',
  story,
  scene,
  seq,
  book,
  elapsed = 0,
  px = 0,
  pz = 0,
  yaw = 0,
  pitch = -0.08,
  zoom = 65,
  playing = false,
  modal = false,
  delay = 0,
  auto = [],
  keys = {},
  pads = {},
  mx = 0,
  mz = 0,
  vx = 0,
  vy = 0,
  cap = -1,
  active = null,
  last = 0,
  scale = 1,
  since = 0,
  frameCount = 0,
  filter = 0,
  sel = [],
  generation = 0,
  toastTimer,
  walkTime = 0
let findSpot = null,
  inspectingSpot = null
let orbit = null,
  modalTime = 0
let state = () => (saved.history[stories[index][0]] ??= { seen: [], found: [], zones: {}, done: false })
function persist() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(saved))
  } catch {
    toast('Браузер заблокировал сохранение')
  }
}
function storeZones() {
  if (scene && mode === 'game') state().zones[idx] = Object.keys(shown)
}
function saveGame() {
  storeZones()
  if (mode === 'game' && scene) {
    let a = state()
    if (scene.simulation) a.cargo = scene.simulation.cargo()
    Object.assign(a, { idx, px, pz, yaw, pitch, elapsed, playing, zoom })
    saved.last = index
  }
  persist()
}
addEventListener('pagehide', saveGame)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'game' && !modal) pauseGame()
})
function toast(t) {
  $('toast').hidden = false
  $('toast').textContent = t
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), 2400)
}
function theme() {
  document.body.classList.toggle('dark', prefs.theme === 'dark')
  persist()
}
function release() {
  mx = mz = vx = vy = 0
  pads = {}
  keys = {}
  auto = []
  for (let i of ['joy', 'look']) if ($(i)) $(i).firstChild.style.transform = ''
}
function closeModal() {
  orbit = null
  if (canvas.style.opacity === '0') {
    canvas.style.opacity = ''
    resize()
  }
  orbit = null
  window.speechSynthesis?.cancel()
  $('popup').hidden = true
  $('popup').innerHTML = ''
  modal = false
  last = 0
  if (mode === 'end' && !modal && index === 0 && scene) {
    K.end()
    return
  }
  if (mode === 'game') {
    since = frameCount = 0
    ac?.resume()
    if (playing && prefs.read) cap = -1
  }
}
function sheet(title, body, back = 'closeModal()', cls = '') {
  orbit = null
  if (!modal) {
    saveGame()
    release()
    silent()
  } else window.speechSynthesis?.cancel()
  modal = true
  $('popup').hidden = false
  $('popup').innerHTML =
    '<section class="sheet ' +
    cls +
    '"><div class="line"><h2>' +
    title +
    '</h2>' +
    ib('Закрыть', back, 'close') +
    '</div>' +
    body +
    '</section>'
}
function pref(k, v) {
  prefs[k] = v
  theme()
  if (bus[k]) bus[k].gain.value = v / 100
  if (mode === 'game') hud()
  if (k === 'gfx' || k === 'res') {
    resize()
    if ($('resolution')) $('resolution').textContent = canvas.width + ' × ' + canvas.height
  }
}
function settings(back = 'closeModal()') {
  let select = (k, name, values) =>
    '<label>' +
    name +
    '<select onchange="pref(\'' +
    k +
    '\',this.value)">' +
    Object.entries(values)
      .map(
        ([v, n]) => '<option value="' + v + '" ' + (prefs[k] === v ? 'selected' : '') + '>' + n + '</option>',
      )
      .join('') +
    '</select></label>'
  sheet(
    'Настройки',
    select('theme', 'Тема', { light: 'Светлая', dark: 'Тёмная' }) +
      select('controls', 'Управление', { both: 'Комбинированное', gesture: 'Жесты', joy: 'Два джойстика' }) +
      select('gfx', 'Графика', {
        auto: 'Авто',
        eco: 'Экономичное',
        medium: 'Среднее',
        high: 'Высокое',
        max: 'Максимальное',
      }) +
      select('res', 'Разрешение', { 0.7: '70 %', 0.85: '85 %', 1: '100 %', 1.25: '125 %', 1.5: '150 %' }) +
      (mode === 'game'
        ? '<small>Кадр <span id="resolution">' +
          canvas.width +
          ' × ' +
          canvas.height +
          '</span> пикселей</small>'
        : '') +
      (index === 0 ? select('tips', 'Подсказки', { on: 'Включены', off: 'Выключены' }) : '') +
      '<p class="hint">Ведите пальцем справа для обзора. Слева — ходьба. Касание земли задаёт маршрут, два пальца меняют масштаб. На компьютере — WASD, Q и E, мышь, колёсико, пробел и Esc.</p><h3>Звук</h3>' +
      Object.entries(channels)
        .map(
          ([k, n]) =>
            '<label>' +
            n +
            '<input type="range" value="' +
            prefs[k] +
            '" oninput="pref(\'' +
            k +
            '\',+this.value)"></label>',
        )
        .join('') +
      '<label>Читать субтитры вслух<input type="checkbox" ' +
      (prefs.read ? 'checked' : '') +
      ' onchange="pref(\'read\',this.checked)"></label><small>Используется голосовое чтение устройства. Наличие русского голоса зависит от браузера.</small>',
    back,
  )
}
const loading = {}
async function loadStory(i, withText = false) {
  let id = stories[i][0]
  if (i === 0 && !K)
    await (loading.keeper ??= new Promise((resolve, reject) => {
      let f = document.createElement('script')
      f.src = 'keeper.js'
      f.onload = resolve
      f.onerror = () => {
        delete loading.keeper
        reject()
      }
      document.head.appendChild(f)
    }))
  if (!scripts[id])
    await (loading[id] ??= new Promise((ok, bad) => {
      let s = document.createElement('script')
      s.src = id + '.js'
      s.onload = ok
      s.onerror = () => {
        delete loading[id]
        bad()
      }
      document.head.appendChild(s)
    }))
  if (withText) {
    let b = await fetch('text/' + id + '.json')
    if (!b.ok) throw Error(id)
    return b.json()
  }
}
function journalMenu() {
  let items = stories
    .map((s, i) =>
      saved.history[s[0]]?.done ||
      saved.notes[s[0]] ||
      (i === 0 && Object.keys(saved.history.jonah?.keeper?.thoughts || {}).length)
        ? btn(s[1], 'entry(' + i + ')', 'book')
        : '',
    )
    .join('')
  sheet(
    'Мой дневник',
    '<p>Записи доступны только в этом браузере. На общем устройстве их могут увидеть другие люди.</p><div class="list">' +
      (items || 'После прохождения здесь появятся вопросы для размышления.') +
      '</div>',
  )
}
async function entry(i) {
  if (i === 0 && saved.history.jonah?.keeper) {
    await loadStory(0)
    let a = saved.history.jonah.keeper
    sheet(
      'Мои размышления',
      K.questions.map((t, j) => '<h3>' + t + '</h3><textarea id="q' + j + '"></textarea>').join(''),
      'journalMenu()',
    )
    K.questions.forEach((v, j) => {
      let o = $('q' + j)
      o.value = j === 4 ? saved.notes.jonah || '' : a.thoughts[j] || ''
      o.oninput = () => {
        a.thoughts[j] = o.value
        if (j === 4) saved.notes.jonah = o.value
        persist()
      }
    })
    return
  }
  let s = stories[i]
  sheet(
    s[1],
    '<p>' +
      s[7] +
      '</p><textarea id="editor" placeholder="Личная мысль…"></textarea><div class="row">' +
      btn('Готово', 'journalMenu()', 'check', 'heroBtn') +
      btn('Читать главу', 'reader(' + i + ')', 'book', 'soft') +
      '</div>',
    'journalMenu()',
  )
  $('editor').value = saved.notes[s[0]] || ''
  $('editor').oninput = (e) => {
    saved.notes[s[0]] = e.target.value
    persist()
  }
}
function backHome() {
  if (document.referrer && history.length > 1) history.back()
  else
    sheet(
      'Свидетель',
      '<p>Ожившие страницы Библии · Отдельная тестовая версия</p><p>Чтобы вернуться в приложение, закройте эту вкладку.</p>' +
        btn('К историям', 'closeModal()', 'book', 'soft'),
    )
}
async function menu(i = index, f = filter) {
  let ticket = ++generation
  if (mode === 'game') saveGame()
  mode = 'menu'
  closeModal()
  silent()
  release()
  scene?.simulation?.clear()
  scene = book = seq = readBook = null
  shown = {}
  filter = f
  forming = false
  document.body.classList.remove('playing')
  sel = stories
    .map((_, j) => j)
    .filter((j) => {
      let s = saved.history[stories[j][0]]
      return f === 0 || (f === 1 ? s?.seen.length && !s.done : s?.done)
    })
  index = sel.includes(i) ? i : (sel[0] ?? 0)
  story = stories[index]
  document.body.append($('stage'))
  $('stage').hidden = true
  $('stage').className = ''
  $('app').innerHTML =
    '<header class="line">' +
    ib('Назад', 'backHome()', 'back') +
    '<div><h1 class="brand">' +
    icon('book') +
    'Свидетель</h1><small>Ожившие страницы Библии</small></div>' +
    ib('Настройки', 'settings()', 'settings') +
    '</header><nav>' +
    ['Все истории', 'Продолжить', 'Пройденные', 'Отрывки', 'Избранное', 'Дневник']
      .map((l, j) =>
        btn(
          l,
          j < 3 ? 'menu(index,' + j + ')' : j === 3 ? 'library()' : j === 4 ? 'favorites()' : 'journalMenu()',
          ['grid', 'play', 'check', 'book', 'heart', 'book'][j],
          j === f ? 'active' : '',
        ),
      )
      .join('') +
    '</nav>' +
    (sel.length
      ? '<div id="mount"></div><div class="dots">' +
        sel
          .map(
            (j) =>
              '<button aria-label="' +
              stories[j][1] +
              '" onclick="menu(' +
              j +
              ')" class="' +
              (j === index ? 'active' : '') +
              '"></button>',
          )
          .join('') +
        '</div><div class="catalog">' +
        sel
          .map((j) => {
            let s = stories[j],
              a = saved.history[s[0]],
              v = a?.done ? 100 : floor(((a?.seen.length || 0) * 100) / (a?.total || 1))
            return btn(
              '<span class="emblem">' +
                icon(s[0]) +
                '</span><div style="width:100%">' +
                s[1] +
                '<div class="progress"><div style="width:' +
                v +
                '%"></div></div><small>' +
                v +
                ' %</small></div>',
              'menu(' + j + ')',
              '',
              j === index ? 'selected' : '',
            )
          })
          .join('') +
        '</div>'
      : '<div style="text-align:center;padding:80px 0"><h2>' +
        (f === 1 ? 'Нет незавершённых историй' : 'Здесь появятся пройденные истории') +
        '</h2><br>' +
        btn('Все истории', 'menu(0,0)', 'grid', 'heroBtn') +
        '</div>')
  if (!sel.length) return
  $('mount').append($('stage'))
  $('stage').hidden = false
  let a = state()
  $('overlay').innerHTML =
    '<div class="hero"><span class="tag">История ' +
    String(index + 1).padStart(2, '0') +
    ' &nbsp; / &nbsp; 05</span>' +
    (sel.length > 1
      ? ib('Предыдущая', 'flip(-1)', 'back') + ib('Следующая', 'flip(1)', 'next', 'next')
      : '') +
    '<div class="details"><div><div class="ref">' +
    icon('book') +
    story[2] +
    '</div><h2>' +
    story[1] +
    '</h2><p>' +
    story[3] +
    '</p></div><div class="row">' +
    (a.done && index === 0 ? ib('Книга свидетеля', 'finishedBook()', 'book', 'glass') : '') +
    (a.seen.length ? ib('С начала', 'start(true)', 'repeat', 'glass') : '') +
    btn(
      a.done ? 'Пройти снова' : a.seen.length ? 'Продолжить' : 'Начать путь',
      'start(' + a.done + ')',
      'play',
      'heroBtn',
    ) +
    '</div></div></div>'
  try {
    await loadStory(index)
    if (ticket === generation) resize()
  } catch {
    toast('Не удалось загрузить сцену. Откройте карточку ещё раз.')
  }
}
async function finishedBook() {
  const b = await loadStory(0, true)
  if (index !== 0) return
  book = b
  seq = scripts.jonah
  story = stories[0]
  K.migrate(state())
  idx = seq.length - 1
  scene = seq[idx]
  mode = 'end'
  silent()
  K.end()
}
function flip(d) {
  menu(sel[(sel.indexOf(index) + d + sel.length) % sel.length])
}
async function start(fresh = false, replay = null) {
  let ticket = ++generation
  audioOn()
  let b
  try {
    b = await loadStory(index, true)
  } catch {
    return toast('Не удалось загрузить текст. Повторите попытку.')
  }
  if (ticket !== generation) return
  if (mode === 'end') mode = 'menu'
  closeModal()
  book = b
  story = stories[index]
  seq = scripts[story[0]]
  let a = state()
  a.total = seq.length
  document.body.append($('stage'))
  $('stage').hidden = false
  $('app').innerHTML = ''
  $('stage').className = 'full'
  document.body.classList.add('playing')
  mode = 'game'
  resize()
  last = 0
  if (index === 0) {
    K.migrate(a)
    if (fresh) {
      const thoughts = K.data().thoughts
      a.keeper = null
      K.data().thoughts = thoughts
      a.found = []
      a.seen = []
    }
  }
  if (fresh) {
    a.zones = {}
    a.done = false
    a.idx = 0
    a.elapsed = 0
  }
  gotoStage(replay ?? a.idx ?? 0, !fresh && replay === null && a.seen.length > 0)
}
function gotoStage(n, resume = false) {
  release()
  window.speechSynthesis?.cancel()
  if (n >= seq.length) {
    finish()
    return
  }
  scene?.simulation?.clear()
  findSpot = inspectingSpot = null
  idx = n
  scene = seq[n]
  let a = state()
  if (!a.seen.includes(n)) a.seen.push(n)
  ;[px, pz, yaw = 0] = scene.spawn
  pitch = -0.074
  zoom = 66
  elapsed = 0
  playing = true
  cap = -1
  active = null
  if (resume && [a.px, a.pz, a.elapsed, a.yaw, a.pitch, a.zoom].every(Number.isFinite))
    ({ px, pz, yaw, pitch, elapsed, playing, zoom } = a)
  scene.simulation?.enter(scene, resume)
  if (index === 0) K.begin()
  delay = n === 0 && !resume ? 3.5 : 0
  age = resume ? 6 : 0
  shown = {}
  for (let id of a.zones[n] || []) shown[id] = -8
  hud()
  saveGame()
  if (!delay) canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420 })
}
function clipLength() {
  return scene.shots.reduce((a, s) => a + s[0], 0)
}
function skip() {
  if (index === 0 && K.prayTick(true)) return
  if (index === 0) K.record()
  delay = 0
  window.speechSynthesis?.cancel()
  elapsed = clipLength()
  if (!scene.goal) return gotoStage(idx + 1)
  playing = false
  scene.simulation?.placeObserver()
  release()
  age = max(age, 3)
  hud()
  saveGame()
  if (index === 0 && idx === 0 && !K.data().welcome) {
    K.data().welcome = true
    K.welcome()
  }
  if (!delay) canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 420 })
}
function hud() {
  let right =
    '<div class="row">' +
    (index === 0 ? ib('Книга свидетеля', 'K.open()', 'folio', 'glass') : '') +
    ib('Библия', 'openCurrent()', 'book', 'glass') +
    ib('Пауза', 'pauseGame()', 'pause', 'glass') +
    '</div>'
  $('overlay').innerHTML =
    '<div class="line hud">' +
    (playing
      ? '<span class="glass sceneName">' + scene.title + '</span>'
      : '<button class="objective" onclick="' +
        (index === 0 ? 'K.open()' : 'guide()') +
        '">' +
        scene.title +
        '<small id="where"></small></button>') +
    right +
    '</div>' +
    (playing
      ? '<div id="cap" class="caption"></div><div style="position:absolute;top:calc(var(--top) + 56px);right:var(--g)">' +
        btn('Пропустить', 'skip()', 'next', 'glass') +
        '</div>'
      : (prefs.controls === 'gesture' ? '' : '<div id="joy"><i></i></div>') +
        (prefs.controls === 'joy'
          ? '<div id="look"><i></i></div>'
          : '<div id="tools">' +
            ib('Высота камеры', 'toggleCam()', 'eye', 'glass') +
            ib('Взгляд на цель', 'centerGoal()', 'compass', 'glass') +
            '</div>') +
        '<button id="action" onclick="act()"></button>') +
    (delay
      ? '<div class="intro"><div class="book">' +
        Array.from(index === 0 ? 'И было слово Господне' : 'ВначалебылоСлово')
          .map(
            (l, i) =>
              '<i style="--delay:' + (i * 0.087 + 0.55) + 's;--x:' + (r(i) * 310 - 155) + 'px">' + l + '</i>',
          )
          .join('') +
        '</div><h2>' +
        story[1] +
        '</h2><span>' +
        story[2] +
        '</span></div>'
      : '')
  if (index === 0 && !playing && prefs.tips !== 'off')
    $('tools')?.insertAdjacentHTML('beforeend', ib('Подсказка', 'K.hint()', 'help', 'glass'))
  cap = -1
}
function pauseGame() {
  if (index === 0 && K.watching()) K.stop(false)
  sheet(
    'Путешествие',
    '<p>' +
      story[1] +
      ' · ' +
      (idx + 1) +
      ' / ' +
      seq.length +
      '</p>' +
      btn('Продолжить', 'closeModal()', 'play', 'heroBtn') +
      '<div class="list">' +
      (index === 0
        ? btn('Книга свидетеля', 'K.open()', 'book') +
          (!playing && prefs.tips !== 'off' ? btn('Подсказка', 'K.hint()', 'help') : '')
        : '') +
      (scene?.simulation && !playing && prefs.tips !== 'off'
        ? btn('Что здесь осмотреть', 'localGuide()', 'compass')
        : '') +
      btn('Сцены и открытия', 'chapters()', 'grid') +
      btn('Повторить сцену', 'replay(idx)', 'repeat') +
      btn('Читать отрывок', 'openCurrent()', 'book') +
      btn('Настройки', "settings('pauseGame()')", 'settings') +
      btn('В меню', 'menu(index,0)', 'back') +
      '</div>',
  )
}
function replay(i) {
  closeModal()
  gotoStage(i)
}
function chapters() {
  sheet(
    'Сцены',
    '<div class="list">' +
      state()
        .seen.map((i) =>
          btn(seq[i].title + ' <small>' + ref(seq[i].ref) + '</small>', 'replay(' + i + ')', 'repeat'),
        )
        .join('') +
      '</div><h3>Открытия</h3><div class="list">' +
      (state()
        .found.map((k) => {
          let [i, j] = k.split('-')
          return btn(seq[i].notes[j][2], 'note(' + j + ',' + i + ')', 'book')
        })
        .join('') || 'Подходите к предметам, чтобы узнать больше.') +
      '</div>',
    'pauseGame()',
  )
}
function ref(s, st = story) {
  return st[4] + ' ' + s
}
function note(j, i = idx) {
  let n = seq[i].notes[j],
    k = i + '-' + j
  if (!state().found.includes(k)) state().found.push(k)
  persist()
  sheet(
    n[2],
    (index === 0 ? '<small>' + (n[5] || 'Предмет') + ' · Добавлено в книгу</small>' : '') +
      '<canvas id="objectView"></canvas><small>Поверните модель пальцем. Двойное касание меняет масштаб.</small><p class="hint">Комментарий к сцене</p><p>' +
      n[4] +
      '</p><blockquote>' +
      verse(book, n[3]) +
      '</blockquote>' +
      (index === 0 ? btn('К задаче', 'K.open()', 'book', 'soft') : '') +
      btn(ref(n[3]), "reader(index,'" + n[3] + "')", 'book', 'soft'),
  )
  let out = $('objectView')
  out.width = 640
  out.height = 320
  let ctx = out.getContext('2d')
  orbit = { ctx, id: seq[i].id, name: n[2], a: 0.53, p: 0.27, zoom: 1, held: false }
  let tx,
    ty,
    down = 0
  out.onpointerdown = (e) => {
    out.setPointerCapture(e.pointerId)
    orbit.held = true
    tx = e.clientX
    ty = e.clientY
    if (e.timeStamp - down < 320) orbit.zoom = orbit.zoom === 1 ? 1.55 : 1
    down = e.timeStamp
  }
  out.onpointermove = (e) => {
    if (orbit?.held) {
      orbit.a -= (e.clientX - tx) * 0.016
      orbit.p = cl(orbit.p + (e.clientY - ty) * 0.012, -0.3, 1.3)
      tx = e.clientX
      ty = e.clientY
    }
  }
  out.onpointerup = out.onpointercancel = () => {
    if (orbit) orbit.held = false
  }
  out.onwheel = (e) => {
    e.preventDefault()
    orbit.zoom = cl(orbit.zoom - e.deltaY * 0.001, 0.74, 2)
  }
}
function verse(b, s) {
  let [c, v] = s.split(':')
  return b[b.Мк ? 'Мк' : c]?.[parseInt(v) - 1] || ''
}
function library() {
  sheet(
    'Библейские отрывки',
    '<div class="list">' +
      stories.map((s, i) => btn(s[1] + '<small>' + s[2] + '</small>', 'reader(' + i + ')', 'book')).join('') +
      '</div><small>Русский Синодальный перевод, электронное издание GetBible. Виды городов, построек и предметов — художественная реконструкция.</small>',
  )
}
let readState, readBook, readI
function favorites() {
  let f = Object.entries(saved.favs)
  sheet(
    'Избранные стихи',
    f
      .map(([id, text]) => {
        let [i, c, v] = id.split('|')
        return (
          btn(
            chapter(+i, c) + ':' + v,
            'reader(' + i + ",null,false,'" + c + "'," + v + ')',
            'heart',
            'soft',
          ) +
          '<p>' +
          text +
          '</p>'
        )
      })
      .join('') || '<p>В режиме чтения коснитесь стиха и нажмите на сердце.</p>',
  )
}
function chapter(i, c) {
  return i === 4 ? c + ' ' + (c === 'Мк' ? 4 : 8) : stories[i][4] + ' ' + c
}
function openCurrent() {
  reader(index, playing && cap >= 0 && /^\d+:/.test(scene.shots[cap][1]) ? scene.shots[cap][1] : scene.ref)
}
async function reader(i, s = null, end = false, c = null, v = null) {
  let st = stories[i]
  if (!c) {
    let a = (s || scripts[st[0]]?.[0]?.ref || ['1:1', '6:1', '13:1', '6:1', '4:35'][i]).split(':')
    c = i === 4 ? 'Мк' : a[0]
    v = parseInt(a[1])
  }
  if (!modal) sheet('Писание', 'Открываю…')
  try {
    readBook = book && i === index ? book : await loadStory(i, true)
  } catch {
    return toast('Текст не загрузился')
  }
  readState = { i, c, v, end }
  drawReader()
}
function drawReader() {
  let { i, c, v, end } = readState,
    b = readBook,
    id = [i, c, v].join('|'),
    f = saved.favs[id],
    a = saved.history[stories[i][0]]
  let j = scripts[stories[i][0]].findIndex((s) => {
    let [start, stop] = s.ref.split('–'),
      [ch, n] = start.split(':').map(Number),
      [last, k] = stop?.includes(':') ? stop.split(':').map(Number) : [ch, +(stop || n)],
      p = (i === 4 ? 4 : +c) * 100 + v
    return (i !== 4 || c === 'Мк') && p >= ch * 100 + n && p <= last * 100 + k
  })
  sheet(
    chapter(i, c),
    '<small>Синодальный перевод</small><div class="row wrap">' +
      Object.keys(b)
        .map((k) =>
          btn(
            chapter(i, k),
            "pickVerse('" + k + "'," + (i === 4 ? { Мк: 35, Мф: 23, Лк: 22 }[k] : 1) + ')',
            '',
            k == c ? 'active' : 'soft',
          ),
        )
        .join('') +
      '</div><div class="row wrap"><select aria-label="Стих" onchange="pickVerse(\'' +
      c +
      '\',+this.value)">' +
      b[c]
        .map(
          (s, k) =>
            '<option ' +
            (k + 1 === v ? 'selected' : '') +
            ' value="' +
            (k + 1) +
            '">Стих ' +
            (k + 1) +
            '</option>',
        )
        .join('') +
      '</select>' +
      btn('А−', 'fontSize(-2)') +
      btn('А+', 'fontSize(2)') +
      btn('Тема', "pref('theme',prefs.theme==='dark'?'light':'dark')") +
      '</div><div id="verses" style="font-size:' +
      prefs.font +
      'px;max-height:43dvh;overflow:auto">' +
      b[c]
        .map(
          (s, k) =>
            '<div onclick="pickVerse(\'' +
            c +
            "'," +
            (k + 1) +
            ')" class="verse ' +
            (k + 1 === v ? 'mark' : '') +
            '"><b>' +
            (k + 1) +
            '</b>' +
            s +
            '</div>',
        )
        .join('') +
      '</div><div class="row wrap">' +
      ib(f ? 'Удалить из избранного' : 'В избранное', 'star()', 'heart', f ? 'active' : 'soft') +
      btn('Копировать', 'share(false)') +
      btn('Поделиться', 'share(true)') +
      btn('Слушать', 'listen()', 'play') +
      btn('Стоп', 'window.speechSynthesis?.cancel()') +
      '</div><div class="row wrap">' +
      (j >= 0 && a?.seen.includes(j)
        ? btn('К сцене', 'returnScene(' + i + ',' + j + ')', 'repeat', 'soft')
        : '') +
      (end ? btn('К размышлению', 'reflection()', 'next', 'heroBtn') : '') +
      '</div>',
    end ? 'reflection()' : 'closeModal()',
    'reader',
  )
  let el = document.querySelector('.mark')
  $('verses').scrollTop = el.offsetTop - $('verses').offsetTop - 12
}
function returnScene(i, j) {
  if (mode === 'game') replay(j)
  else {
    index = i
    start(false, j)
  }
}
function pickVerse(c, v) {
  Object.assign(readState, { c, v })
  drawReader()
}
function fontSize(d) {
  pref('font', cl(prefs.font + d, 16, 34))
  drawReader()
}
function star() {
  let { i, c, v } = readState,
    k = [i, c, v].join('|')
  if (saved.favs[k]) delete saved.favs[k]
  else saved.favs[k] = readBook[c][v - 1]
  persist()
  drawReader()
}
async function share(use) {
  let { i, c, v } = readState,
    text = readBook[c][v - 1] + ' (' + chapter(i, c) + ':' + v + ')'
  try {
    if (use && navigator.share) await navigator.share({ text })
    else {
      await navigator.clipboard.writeText(text)
      toast('Стих скопирован')
    }
  } catch (e) {
    if (e.name !== 'AbortError') toast('Выделите стих и скопируйте вручную')
  }
}
function listen() {
  let { c, v } = readState
  speak(readBook[c].slice(v - 1).join(' '))
}
function finish() {
  state().done = true
  saveGame()
  mode = 'end'
  silent()
  if (index === 0) return K.end()
  reader(index, null, true)
}
function reflection() {
  if (index === 0) return K.open(8)
  sheet(
    story[1],
    '<small>' +
      ref(story[5]) +
      '</small><blockquote>' +
      verse(book, story[5]) +
      '</blockquote><p>' +
      story[6] +
      '</p><h3>' +
      story[7] +
      '</h3><textarea id="journal" placeholder="Личная мысль…" oninput="saved.notes[story[0]]=this.value;persist()"></textarea><small>Запись хранится только в этом браузере. На общем устройстве её могут прочитать другие люди.</small><div class="row wrap">' +
      btn('Читать', 'reader(index,null,true)', 'book', 'soft') +
      btn('Пройти снова', 'start(true)', 'repeat', 'soft') +
      btn('В меню', 'menu(index,0)', 'grid', 'heroBtn') +
      '</div>',
    'menu(index,0)',
  )
  $('journal').value = saved.notes[story[0]] || ''
}
function free(x, z) {
  if (scene.simulation) return scene.simulation.free(x, z)
  let [l, h, a, b] = scene.bounds
  return (
    x >= l &&
    x <= h &&
    z >= a &&
    z <= b &&
    !scene.walls.some(([u, v, w, d]) => abs(u - x) < w + 0.19 && abs(v - z) < d + 0.19)
  )
}
function route(x, z, radius = 1) {
  let nodes = [[px, pz, null]],
    visited = new Set(),
    end = nodes[0],
    best = Infinity
  for (let i = 0; i < nodes.length && i < 19000; i++) {
    let n = nodes[i],
      [a, b] = n,
      d = hypot(a - x, b - z)
    if (d < best) {
      best = d
      end = n
      if (d < radius) break
    }
    for (let [u, v] of [
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
      [0.5, 0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
      [-0.5, -0.5],
    ]) {
      let p = a + u,
        q = b + v,
        k = Math.round(p * 2) * 4096 + Math.round(q * 2)
      if (!visited.has(k) && free(p, q) && free(p, b) && free(a, q)) {
        visited.add(k)
        nodes.push([p, q, n])
      }
    }
  }
  auto = []
  while (end[2]) {
    auto.unshift(end)
    end = end[2]
  }
  if (!auto.length) centerGoal()
}
function centerGoal() {
  const g = index === 0 ? K.goal() : scene.goal
  yaw = atan2(g[0] - px, pz - g[1])
  pitch = -0.103
  zoom = 66
}
function localGuide() {
  const items = scene.notes
    .map(([x, z, name], j) =>
      btn(
        name + '<small>' + Math.ceil(hypot(x - px, z - pz)) + ' м</small>',
        'visit(' + j + ')',
        state().found.includes(idx + '-' + j) ? 'check' : 'eye',
      ),
    )
    .join('')
  sheet(
    scene.title,
    '<p class="hint">Выберите место, чтобы подойти к нему. Исследование можно прервать в любой момент.</p><div class="list">' +
      items +
      '</div>',
    'pauseGame()',
  )
}
function visit(j) {
  closeModal()
  inspectingSpot = null
  findSpot = j
  let [x, z] = scene.notes[j]
  route(x, z, 0.81)
}
function guide() {
  inspectingSpot = findSpot = null
  centerGoal()
  route(...scene.goal.slice(0, 2), 0.73)
}
function toggleCam() {
  pref('high', !prefs.high)
}
function act() {
  if (modal || playing || !scene) return
  if (index === 0 && K.watching()) return K.stop(true)
  if (index === 0 && (active === -1 || active === null)) return active === -1 ? K.task() : K.open()
  if (active === -1) {
    saveGame()
    gotoStage(idx + 1)
  } else if (active !== null) {
    if (index !== 0 || !K.observe(active)) note(active)
  } else guide()
}
function targets() {
  let [x, z, title] = scene.goal,
    d = hypot(x - px, z - pz),
    near = d < 2.1 ? d : 2.1
  active = d < 2.1 ? -1 : null
  scene.notes.forEach(([a, b], i) => {
    let l = hypot(px - a, pz - b)
    if (l < near) {
      near = l
      active = i
    }
    if (l < (index === 0 ? 2.45 : 6) && (index !== 0 || prefs.tips !== 'off'))
      for (let k = 0; k < 6; k++)
        B(
          a + 0.35 * cos(time + k),
          0.93 + 0.45 * sin(time * 1.6 + k),
          b + 0.39 * sin(time + k),
          0.04,
          0.04,
          0.04,
          gold,
          0,
          0,
          0,
          1,
        )
  })
  if (index !== 0 || (!K.missing().length && d < 4 && prefs.tips !== 'off'))
    for (let k = 0; k < 12; k++)
      B(
        x + sin(k + time) * 0.4,
        0.15 + ((time * 0.33 + k * 0.09) % 1.25),
        z + 0.4 * cos(k + time),
        0.051,
        0.051,
        0.051,
        white,
        0,
        0,
        0,
        1,
      )
  if (findSpot !== null) {
    const [u, v, label] = scene.notes[findSpot]
    const dist = hypot(px - u, pz - v)
    if (!auto.length) {
      if (dist < 2.1) {
        yaw = atan2(u - px, pz - v)
        pitch = -0.29
        inspectingSpot = findSpot
      }
      findSpot = null
    } else {
      $('where').textContent = label + ' · ' + Math.ceil(dist) + ' м'
      $('action').textContent = 'Остановиться'
      $('action').onclick = () => {
        auto = []
        findSpot = null
      }
      return
    }
  }
  if (inspectingSpot !== null) {
    const [x, z] = scene.notes[inspectingSpot]
    if (hypot(x - px, z - pz) < 2.1) active = inspectingSpot
    else inspectingSpot = null
  }
  $('where').textContent = title + ' · ' + Math.ceil(d) + ' м'
  $('action').textContent =
    active === -1
      ? title
      : active !== null
        ? 'Осмотреть · ' + scene.notes[active][2]
        : auto.length
          ? 'Иду к точке…'
          : 'Показать путь'
  if (auto.length && active === null) $('action').onclick = () => (auto = [])
  else $('action').onclick = act
}
function move(dt) {
  let u = mx + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    v = mz + (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0)
  yaw += ((keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0) + vx) * dt * 1.88
  pitch = cl(pitch - vy * dt * 1.5, -1.23, 1.3)
  let dx = u * cos(yaw) - v * sin(yaw),
    dz = u * sin(yaw) + v * cos(yaw)
  if (hypot(dx, dz) > 0.06) {
    auto = []
    inspectingSpot = findSpot = null
  }
  let speed = dt * 3.1
  if (auto.length) {
    dx = auto[0][0] - px
    dz = auto[0][1] - pz
    let l = hypot(dx, dz)
    speed = min(speed, l)
    dx /= l || 1
    dz /= l || 1
    let a = atan2(dx, -dz) - yaw
    yaw += atan2(sin(a), cos(a)) * min(1, dt * 6)
    if (l <= speed + 0.005) auto.shift()
  }
  let l = max(1, hypot(dx, dz)),
    ox = px,
    oz = pz
  for (let i = 0; i < 3; i++) {
    if (scene.simulation) {
      scene.simulation.walk((dx * speed) / l / 3, (dz * speed) / l / 3)
      continue
    }
    if (free(px + (dx * speed) / l / 3, pz)) px += (dx * speed) / l / 3
    if (free(px, pz + (dz * speed) / l / 3)) pz += (dz * speed) / l / 3
  }
  // A sailor can temporarily occupy the last waypoint. Stop at viewing distance.
  if (findSpot !== null && auto.length) {
    const [x, z] = scene.notes[findSpot]
    if (hypot(px - x, pz - z) < 1.48 || (hypot(px - x, pz - z) < 2.06 && hypot(px - ox, pz - oz) < dt * 0.1))
      auto = []
  }
  let moving = hypot(px - ox, pz - oz) > 0.001
  if (scene.simulation && auto.length && dt > 0 && hypot(px - ox, pz - oz) < dt * 0.1) {
    const dest = findSpot !== null ? scene.notes[findSpot] : auto[auto.length - 1]
    route(dest[0], dest[1], findSpot !== null ? 0.85 : 0.45)
  }
  if (moving) walkTime += dt * 9
  return moving
}
function movieCamera() {
  let a = elapsed,
    j = 0
  while (j < scene.shots.length - 1 && a >= scene.shots[j][0]) a -= scene.shots[j++][0]
  let [len, txt, b, c] = scene.shots[j]
  if (j !== cap && delay <= 0) {
    cap = j
    let q = /^\d+:/.test(txt),
      text = q ? verse(book, txt) : txt
    $('cap').className = 'caption' + (q ? ' quote' : '')
    $('cap').innerHTML = '<b>' + (q ? ref(txt) : 'Рассказчик') + '</b>' + text
    $('cap').hidden = !text
    if (prefs.read && text) speak(text)
    if (index === 0 && q && !K.data().events.includes(scene.id)) K.data().events.push(scene.id)
  }
  return view(b, c, a / len)
}
function resize() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h || orbit) return
  quality = { eco: 0.55, medium: 0.85, high: 1.16, max: 1.42 }[prefs.gfx] || scale
  const cap = { eco: 650000, medium: 1300000, high: 2650000, max: 5200000 }[prefs.gfx] || 2100000
  let k = min(
    Math.sqrt(cap / w / h),
    min(devicePixelRatio, prefs.gfx === 'max' ? 3 : 2) * quality * Number(prefs.res || 1),
  )
  const width = max(1, Math.round(w * k)),
    height = max(1, Math.round(h * k))
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
}
addEventListener('resize', resize)
function inspectModel() {
  let { ctx, id, name, a, p, zoom } = orbit
  resetFrame()
  forming = false
  inside = 0.9
  night = 0.49
  lights.push(-1, 2, 2)
  if (!orbit.held) orbit.a += 0.013
  let y = 0.52,
    d = 3.65
  let sample = scene?.simulation?.model(name)
  if (sample) {
    ;[y, d] = sample
  } else if (name === 'Львы') {
    animal(0, 0, 0, 1, 0.75)
    d = 4.8
  } else if (/ковчега|Перегородки/.test(name) && typeof arkShip === 'function') {
    arkShip(0, 0, 0, 0.052, false, 1)
    y = 0.2
    d = 4.3
  } else if (/Свитки|Закон|Тридцать|царствование|Печать/.test(name)) {
    B(0, 0.61, 0, 1.16, 0.93, 0.056, white)
    for (let s of [-1, 1]) {
      B(s * 0.56, 0.6, 0, 0.14, 1.21, 0.14, oak)
      B(s * 0.56, 0.61, 0, 0.17, 1.06, 0.17, rope)
    }
    for (let j = 0; j < 7; j++) B(-0.07 * r(j), 0.31 + 0.092 * j, 0.04, 0.68 + r(j) * 0.14, 0.02, 0.02, wood)
    B(0.31, 0.28, 0.09, 0.19, 0.19, 0.09, clay)
  } else if (/порт|сеть|лодки|Мачта|Плата|Весло|На суше|доски|После бури|Берег/.test(name)) {
    hull(0, 0.11, 0, 0, 0.172, 0, false)
    d = 4.93
  } else if (/кладь|Кладь|Запасы|Пища/.test(name)) {
    crate(-0.3, 0, 0)
    jar(0.52, 0, 0.26, 0.88)
  } else if (/светильник/.test(name)) {
    lamp(0, 0.53, 0)
    d = 1.69
  } else if (/Смола/.test(name)) jar(0, 0, 0)
  else if (/Глубина/.test(name)) {
    whale(0, 0.46, 0, 0.14)
    d = 4
  } else if (/Вода|стража|столп/.test(name)) {
    for (let j = 0; j < 27; j++)
      B(sin(j * 0.4) * 0.1, j * 0.053, 0, 0.49 + 0.15 * cos(j), 0.056, 0.53, blue, j * 0.1, 0, 0, 2)
    y = 0.7
  } else if (/Чистые/.test(name)) animal(0, 0, 0, 0, 0.66)
  else {
    man(
      0,
      0,
      0,
      0,
      story[0] === 'den' || story[0] === 'ark' || story[0] === 'sea' ? 9 : story[0] === 'lake' ? 8 : 0,
      '',
      0.76,
    )
    y = 0.67
  }
  let z = d / zoom,
    old = canvas.width,
    oh = canvas.height
  if (old !== 640 || oh !== 320) {
    canvas.width = 640
    canvas.height = 320
  }
  render([z * sin(a) * cos(p), y + z * sin(p), z * cos(a) * cos(p)], [0, y, 0], 34)
  ctx.drawImage(canvas, 0, 0)
  canvas.style.opacity = '0'
}
function frame(now) {
  requestAnimationFrame(frame)
  if (orbit && !document.hidden && now - modalTime > 50) {
    modalTime = now
    inspectModel()
    return
  }
  if (modal || mode === 'end' || document.hidden) return
  let diff = now - last
  if (diff < (mode === 'menu' || prefs.gfx === 'eco' ? 32 : 6.5)) return
  let dt = last ? min(0.12, diff / 1000) : 0
  last = now
  time += dt
  resetFrame()
  if (mode === 'menu') {
    if (!$('mount') || !covers[story[0]]) return
    let a = covers[story[0]]()
    let ratio = canvas.width / canvas.height
    a[4] -= ratio < 1 ? 1.24 : 0.04
    render(a.slice(0, 3), a.slice(3), cl(56 / Math.pow(ratio, 0.61), 45, 98))
    return
  }
  if (!scene) return
  let moving = false
  if (delay > 0) {
    delay = max(0, delay - dt)
    if (delay > 1.8) return
  }
  age += dt
  if (playing) {
    if (!delay) elapsed += dt
    if (index === 0 && K.prayTick()) return
    if (elapsed >= clipLength()) {
      skip()
      return
    }
  } else if (index === 0 && K.watching()) K.focusShot(dt)
  else moving = move(dt)
  scene.simulation?.step(dt)
  let cam = playing ? movieCamera() : null
  let y = (prefs.high ? scene.ceiling || 2.36 : 1.55) + 0.028 * sin(walkTime) + (scene.height?.(px, pz) || 0)
  let eye = cam ? cam.slice(0, 3) : [px, y, pz],
    target = cam ? cam.slice(3) : [px + sin(yaw) * cos(pitch), y + sin(pitch), pz - cos(yaw) * cos(pitch)]
  focus = [eye[0], eye[2]]
  forming = true
  landscapes[story[0]](scene.id, elapsed)
  motes(...focus, tint)
  if (!playing && !(index === 0 && K.watching())) {
    targets()
    if (index === 0) K.draw()
  }
  if (age < 2.2)
    for (let i = 0; i < 270; i++) {
      let t = S(age / 2.2)
      B(
        eye[0] + (r(i) - 0.5) * 16 * t,
        1 + (1 - t) * sin(i) * 3,
        eye[2] + (r(i + 3) - 0.5) * 16 * t,
        0.04,
        0.04,
        0.04,
        gold,
        0,
        0,
        0,
        1,
      )
    }
  if (['sail', 'deck', 'lots', 'still', 'boat', 'squall', 'peace', 'awaken'].includes(scene.id) && !playing) {
    let lift = sin(time * 1.72) * (0.017 + weather * 0.067)
    eye[1] += lift
    target[1] += lift + 0.044 * weather * sin(time * 1.62)
  }
  if (viewportDirty) {
    resize()
    viewportDirty = false
  }
  render(eye, target, playing ? cl(58 / Math.pow(canvas.width / canvas.height, 0.31), 50, 92) : zoom)
  sound(moving)
  if (now - since > 1800) {
    if (since && prefs.gfx === 'auto') {
      let fps = (frameCount * 1000) / (now - since),
        next = cl(scale + (fps < 38 ? -0.09 : fps > 56 ? 0.035 : 0), 0.72, 1.14)
      if (next !== scale) {
        scale = next
        viewportDirty = true
      }
    }
    since = now
    frameCount = 0
    state().zones[idx] = Object.keys(shown)
    saveGame()
  }
  frameCount++
}
let swipe = 0
canvas.onpointerdown = (e) => {
  if (modal) return
  canvas.setPointerCapture(e.pointerId)
  if (mode === 'menu') {
    swipe = e.clientX
    return
  }
  if (playing || (index === 0 && K.watching())) return
  let x = e.clientX,
    y = e.clientY,
    k =
      e.pointerType === 'mouse'
        ? 'pan'
        : x < innerWidth * 0.45 && prefs.controls !== 'gesture'
          ? 'joy'
          : prefs.controls === 'joy'
            ? 'look'
            : 'pan'
  if (Object.keys(pads).length === 1 && prefs.controls === 'both' && Object.values(pads)[0].k === 'pan')
    k = 'pan'
  pads[e.pointerId] = { k, x, y, u: x, v: y, m: 0 }
}
canvas.onpointermove = (e) => {
  let a = pads[e.pointerId]
  if (!a) return
  let x = e.clientX,
    y = e.clientY,
    u = x - a.u,
    v = y - a.v
  a.m += hypot(x - a.x, y - a.y)
  let b = Object.values(pads).find((q) => q !== a && q.k === 'pan')
  if (a.k !== 'pan') {
    let l = max(38, hypot(u, v))
    u /= l
    v /= l
    if (a.k === 'joy') {
      mx = u
      mz = v
    } else {
      vx = u
      vy = v
    }
    $(a.k).firstChild.style.transform = 'translate(' + u * 27 + 'px,' + v * 27 + 'px)'
  } else if (b) {
    zoom = cl(zoom + (hypot(b.x - a.x, b.y - a.y) - hypot(b.x - x, b.y - y)) * 0.2, 29, 90)
    b.m = 99
  } else {
    yaw += ((x - a.x) * 4.7) / innerWidth
    pitch = cl(pitch - ((y - a.y) * 2.5) / innerHeight, -1.23, 1.3)
  }
  a.x = x
  a.y = y
}
canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (mode === 'menu') {
    if (abs(e.clientX - swipe) > 45) flip(e.clientX < swipe ? 1 : -1)
    return
  }
  let a = pads[e.pointerId]
  if (!a) return
  delete pads[e.pointerId]
  if (a.k === 'joy') mx = mz = 0
  if (a.k === 'look') vx = vy = 0
  if (a.k !== 'pan') $(a.k).firstChild.style.transform = ''
  if (a.m < 9 && a.k === 'pan' && camera && e.type === 'pointerup') {
    let { right, up, lens, aspect, front, eye } = camera,
      d = front.map(
        (v, i) =>
          v +
          (right[i] * ((a.x / innerWidth) * 2 - 1) * aspect + up[i] * (1 - (a.y / innerHeight) * 2)) / lens,
      )
    if (scene.simulation) {
      let best = 0.94,
        hit = null
      scene.notes.forEach(([x, z], i) => {
        let delta = [x - eye[0], 0.92 - eye[1], z - eye[2]],
          f = delta.reduce((a, v, j) => a + v * d[j], 0) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)
        if (f <= 0 || f > 9) return
        let err = hypot(...delta.map((v, j) => v - d[j] * f))
        if (err < best) {
          best = err
          hit = i
        }
      })
      if (hit !== null) {
        visit(hit)
        return
      }
    }
    let dist = d[1] < -0.09 ? min(16, -eye[1] / d[1]) : 5
    findSpot = inspectingSpot = null
    route(px + d[0] * dist, pz + d[2] * dist, 0.36)
  }
}
canvas.onwheel = (e) => (zoom = cl(zoom + e.deltaY * 0.034, 29, 90))
onkeydown = (e) => {
  if (e.target.matches('textarea,input,select')) return
  if (e.code === 'Escape') {
    if (modal) $('popup').querySelector('button').click()
    else if (mode === 'game') pauseGame()
    return
  }
  if (modal) return
  if (mode === 'menu') {
    if (!sel.length) return
    if (e.code === 'ArrowRight') flip(1)
    if (e.code === 'ArrowLeft') flip(-1)
    return
  }
  keys[e.code] = 1
  if (e.code === 'Space') {
    e.preventDefault()
    if (!e.repeat) playing ? skip() : act()
  }
  if (e.code === 'KeyC' && scene?.goal) centerGoal()
}
onkeyup = (e) => delete keys[e.code]
document.addEventListener('click', (e) => {
  if (e.target.closest('button') && ac?.state === 'running') tone(520, 0.09, 0.08, bus.ui, 711)
})
canvas.addEventListener('webglcontextrestored', () => location.reload())
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  saveGame()
})
theme()
menu(location.hash === '#jonah' ? 0 : index)
requestAnimationFrame(frame)
