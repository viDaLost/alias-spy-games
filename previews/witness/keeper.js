// Jonah only. The witness records observations, never directs the actions of a character.
K = (() => {
  const oldOrder = [
    'port',
    'deck',
    'hold',
    'wake',
    'lots',
    'still',
    'deep',
    'belly',
    'prayer',
    'beach',
    'city',
    'shelter',
    'vine',
  ]
  const areas = { fare: 'port', sail: 'deck', streets: 'city', decree: 'city', answer: 'vine' }
  const chapters = ['Призвание и бегство', 'Из глубины', 'Великий город', 'Кого пожалеть?']
  const questions = [
    'Почему Иона пытался убежать?',
    'Почему Бог дал Ионе второй шанс?',
    'Почему Господь помиловал Ниневию?',
    'Почему Иона пожалел растение?',
    'Способен ли я проявлять милосердие к тем, кого мне сложно любить?',
  ]
  const entries = {
    port: [
      'Два пути',
      '1:2',
      'Узнайте, куда направляется Иона',
      'Поищите путника в белом головном платке и красной одежде. Осмотрите корабль у сходней.',
      'На рынке найдите Иону рядом со столом, затем сравните суда у причала.',
      'Куда Господь послал Иону и куда идёт корабль?',
      ['Ниневия', 'Фарсис'],
      'map',
      'Господь послал Иону в Ниневию. В Иоппии пророк нашёл судно, идущее в Фарсис. Почему он бежал, Иона расскажет только в конце книги.',
    ],
    fare: [
      'Плата за путь',
      '1:3',
      'Пройдите к сходням',
      'Следите за Ионой.',
      'Сходни начинаются у самой кромки пристани.',
      null,
      [],
      null,
      'Иона отдал плату и вошёл на корабль.',
    ],
    sail: [
      'Берег удаляется',
      '1:3',
      'Разберитесь в устройстве судна',
      'Осмотрите снасти и груз, пока море спокойно.',
      'Ищите мачту посередине и привязанный ящик у дальнего борта. Затем подойдите к корме.',
      'Что держит парус, что удерживает кладь и чем правят кораблём?',
      ['Мачта со снастями', 'Верёвочные крепления', 'Рулевое весло'],
      'match',
      'Разные части судна работают вместе. Ни снасти, ни усилия моряков вскоре не смогут остановить бурю.',
    ],
    deck: [
      'Шторм',
      '1:5',
      'Как моряки спасают корабль?',
      'Посмотрите, что происходит с грузом у борта. Кого не видно на палубе?',
      'Найдите матроса, который бросает ящик. Потом поищите за мачтой вход вниз.',
      'Зачем выбрасывают кладь?',
      ['Чтобы облегчить корабль', 'Чтобы изменить направление ветра', 'Чтобы опустить парус'],
      'choice',
      'Корабельщики стараются облегчить судно. Каждый из них взывает к своему богу.',
    ],
    hold: [
      'Внизу',
      '1:5',
      'Отыщите недостающего путника',
      'Вглядитесь в дальний конец прохода.',
      'Идите от лестницы между светильниками и посмотрите вниз у дальней переборки.',
      'Что противопоставлено страху корабельщиков?',
      ['Крепкий сон Ионы', 'Молитва Ионы во чреве кита', 'Благодарность на берегу'],
      'choice',
      'Сверху люди взывают о спасении. Здесь, внизу, пророк крепко спит.',
    ],
    lots: [
      'Жребий и вёсла',
      '1:14',
      'Сопоставьте слова и поступки',
      'Обратите внимание, что моряки делают после слов Ионы.',
      'Подойдите к месту жребия. Порядок событий можно сверить по стихам 7–14.',
      'В каком порядке моряки пытались найти выход?',
      ['Бросили жребий', 'Выслушали ответ Ионы', 'Стали грести к земле', 'Воззвали к Господу'],
      'order',
      'Они старались пристать к земле и молились, чтобы им не вменилась невинная кровь. Так раскрывается, почему моряки не сразу поступили по слову Ионы.',
    ],
    belly: [
      'Воды вокруг',
      '2:1',
      'Прислушайтесь к глубине',
      'Найдите в темноте образ из молитвы.',
      'Звуки воды слышны у входа. На левой стороне видны нити травы. Затем приблизьтесь к Ионе.',
      'Что в молитве обвивает голову Ионы?',
      ['Морская трава', 'Верёвки корабля', 'Ветви растения'],
      'choice',
      'Три дня и три ночи Иона находится во чреве кита. Облик этого пространства — художественный образ.',
    ],
    prayer: [
      'Молитва',
      '2:10',
      '',
      '',
      '',
      null,
      [],
      null,
      'В молитве Иона вспоминает глубину и уже благодарит Господа за спасение.',
    ],
    beach: [
      'Второй призыв',
      '3:2',
      'Сравните два призвания',
      'Проследите, куда ведут следы от воды.',
      'Осмотрите следы на песке или тропу слева, затем вернитесь к Ионе у воды.',
      'Что осталось прежним при втором призвании?',
      ['Город и поручение проповедовать', 'Направление пути Ионы', 'Место, где находится Иона'],
      'compare',
      'Поручение осталось в силе. На этот раз Иона пошёл в Ниневию по слову Господню.',
    ],
    streets: [
      'До проповеди',
      '3:3',
      'Узнайте, чем живёт город',
      'Побывайте в одном из дворов, затем найдите Иону.',
      'Слева от дороги — колодец. Справа — мастерская и загоны. Иона находится на площади перед воротами.',
      null,
      [],
      null,
      'Запомните одежду, работу людей, воду и скот. Что изменится после проповеди?',
    ],
    city: [
      'Весть на площади',
      '3:5',
      'Проследите путь вести',
      'Посмотрите на одежду людей и найдите царский двор.',
      'Осмотрите вретище на площади слева. Затем подойдите к престолу у ворот.',
      'Сколько времени оставалось городу по проповеди Ионы?',
      ['Сорок дней', 'Три дня', 'Одни сутки'],
      'choice',
      'Ниневитяне поверили Богу, объявили пост и оделись во вретища. Весть дошла до царя.',
    ],
    decree: [
      'От большого до малого',
      '3:10',
      'Что изменилось в городе?',
      'Вернитесь к знакомому двору. Кто ещё упомянут в указе?',
      'Посмотрите на колодец или загон после указа. Сопоставьте это с увиденным прежде и идите к воротам.',
      'Что, согласно стиху 10, увидел Бог?',
      ['Люди обратились от злого пути', 'Люди укрепили стены', 'Царь оставил свой дворец'],
      'choice',
      'Господь увидел их дела, что они обратились от злого пути, и не навёл бедствия.',
    ],
    shelter: [
      'К востоку от города',
      '4:2',
      'Почему Иона бежал?',
      'Посмотрите на город глазами Ионы. Вспомните его слова в молитве.',
      'Выйдите левее кущи к виду на Ниневию. Затем вернитесь к Ионе.',
      'Как сам Иона объясняет своё бегство?',
      ['Он знал, что Бог благ и милосерд', 'Он не знал дороги в город', 'Он боялся морской бури'],
      'choice',
      'Иона говорит о Божьем милосердии. Теперь он ждёт, чтобы увидеть, что будет с городом.',
    ],
    vine: [
      'Тень и город',
      '4:9',
      'Сравните растение и город',
      'Вглядитесь в высохший стебель, а потом в город за ним.',
      'Стебель слева у кущи. Отойдите влево к краю холма и вернитесь под навес.',
      'Восстановите последовательность событий.',
      ['Растение даёт тень', 'На заре червь подтачивает растение', 'Восходит солнце и дует знойный ветер'],
      'order',
      'Иона пожалел растение. За ним лежит целый город. Последнее слово остаётся за Господом.',
    ],
    answer: ['Последний вопрос', '4:11', '', '', '', null, [], null, ''],
  }
  const needs = {
    port: [[8], [9]],
    sail: [[1], [2, 0]],
    deck: [[4]],
    belly: [[1, 2]],
    beach: [[2, 3]],
    streets: [[0, 1, 2]],
    city: [[1]],
    decree: [[2, 4]],
    shelter: [[1]],
    vine: [[0], [2]],
  }
  let pages = [],
    prayerMark = 0
  function extend(s, sim) {
    const m = Object.fromEntries(s.map((a) => [a.id, a]))
    const add = (id, name, ref, spawn, goal, shots, notes = []) =>
      (m[id] = Object.assign(
        stage(id, name, ref, spawn, m[areas[id]]?.bounds || [-10, 10, -10, 10], goal, shots, notes),
        { simulation: sim, height: m[areas[id]]?.height, ceiling: m[areas[id]]?.ceiling },
      ))
    let a = m.port
    a.shots = [
      [5, '1:1', [-12, 8, 16, 0, 1, 0], [-7, 6, 9, 0, 1, 0]],
      [8, '1:2', [-7, 6, 9, 0, 1, 0], [0.7, 2.4, 6, -1, 0.9, 0.4]],
    ]
    a.ref = '1:1–3'
    a.goal = [0, -5.7, 'Сверить направления']
    a.notes.push(
      [
        -2.93,
        0.03,
        'Путник в белом платке',
        '1:2',
        'Иона у стола. Куда он должен отправиться по слову Господню? Внешность пророка и место расчёта — художественные детали.',
        'Наблюдение',
      ],
      [
        0.08,
        -7.2,
        'Судно у сходней',
        '1:3',
        'Сюда подходят сходни. В книге указан пункт назначения корабля. Найдите его в стихе, а затем сравните два пути.',
        'Писание',
      ],
    )
    add(
      'fare',
      'На корабль',
      '1:3',
      [0, 3.8],
      [0, -6.8, 'Взойти на борт'],
      [
        [7, '1:3', [-5, 1.9, -1, -3, 1, 1], [-4.5, 1.4, 0.15, -3, 1, 0.65]],
        [6, 'Путник идёт к сходням.', [1.6, 2.1, 1, -2, 1, -1], [2.5, 1.62, -3, 0, 1, -6]],
        [6, 'Иоппия остаётся за спиной.', [-6, 3, -4, 0, 1, -7], [-4, 2, -7, 0, 1, -10]],
      ],
      a.notes.slice(0, 2),
    )
    a = m.deck
    add(
      'sail',
      'Отплытие',
      '1:3',
      [0.39, 4.85],
      [0.2, 5.55, 'Сопоставить снасти'],
      [
        [7, 'Сходни убраны. Город остаётся на берегу.', [9, 5, 14, 0, 2, 1], [6, 4, 10, 0, 2, 1]],
        [6, 'Пока море спокойно, осмотрите судно.', [0.74, 2, -2.61, 0, 1, 5], [0.86, 1.88, 1.3, 0, 1, 8]],
      ],
      [
        [-2, 2, 'Кладь', '1:3', 'Какие предметы могут сдвинуться при качке? Состав груза не назван.'],
        [0, -1, 'Мачта', '1:3', 'Парус передаёт усилие ветра мачте и снастям. Сравните их с привязью ящика.'],
        [2, -3, 'Крепление клади', '1:3', 'Поперечные верёвки удерживают ящик при качке.'],
        [-1.6, 4, 'Бухта каната', '1:3', 'Канат укладывают витками, чтобы его можно было быстро размотать.'],
        [
          1.73,
          5.45,
          'Рулевое весло',
          '1:3',
          'Длинное весло у кормы помогает держать курс. Облик судна реконструирован.',
        ],
      ],
    )
    a.shots[0][0] = 11
    a.shots[1][1] = 'На палубе каждый взывает к своему богу. За борт летит кладь.'
    a.notes.push([
      1.98,
      0.36,
      'У борта',
      '1:5',
      'Матрос раз за разом поднимает груз. Обратите внимание, куда он его бросает.',
      'Наблюдение',
    ])
    a.goal = [0, -3.3, 'Заглянуть в люк']
    m.hold.shots = [
      [
        6,
        'Внизу слышны только глухие удары воды и скрип дерева.',
        [-1.41, 2.37, 4.65, -1.34, 0.66, 3.1],
        [-0.7, 1.5, 3.21, 1, 0.7, 0.4],
      ],
    ]
    m.hold.goal = [0.48, -3.24, 'Рассмотреть путника']
    m.lots.shots.splice(1, 0, [8, '1:8', [-1.8, 1.84, 3.48, 1, 1.24, 1], [-0.48, 1.52, 2.6, 0.9, 1, 1]])
    m.lots.shots.splice(
      3,
      1,
      [10, '1:10', [2.2, 1.65, 2.4, -1, 1.4, 1], [2, 2, 3, -1, 1, 1]],
      [8, '1:11', [-2, 2, 3, 1, 1, 1], [-1, 1.7, 2.7, 0.3, 1, 1]],
    )
    m.lots.goal = [0, 1, 'Восстановить порядок']
    m.lots.bounds = m.deck.bounds
    m.lots.height = m.deck.height
    m.lots.notes = [
      [-1.9, 1, 'Попытка грести', '1:13', 'Какую цель прямо называет этот стих?', 'Наблюдение'],
      [
        1.9,
        1,
        'Молитва моряков',
        '1:14',
        'О чём моряки просят перед тем, как бросить Иону за борт?',
        'Разговор',
      ],
    ]
    m.still.shots[0][0] = 10
    m.beach.goal = [0, -5, 'Сравнить два призвания']
    add('road', 'Дорога вглубь страны', '3:3', [0, 0], null, [
      [8, '3:3', [-7, 3, 3, 0, 1, 0], [-4, 2, -3, 0, 1, -7]],
      [
        7,
        'Дорога от моря остаётся позади. Вдали поднимаются городские стены.',
        [4, 4, -4, 0, 1, -12],
        [3, 6, -12, 0, 1, -32],
      ],
    ])
    a = m.city
    add(
      'streets',
      'Улицы Ниневии',
      '3:3',
      [0, 17],
      [0, -2, 'Прислушаться к Ионе'],
      [
        [
          8,
          'Войдите в город и присмотритесь к жизни его обитателей.',
          [1.14, 6, 18, 0, 0, 4],
          [1, 2.8, 14, 0, 1, 3],
        ],
      ],
      [
        [
          -6,
          9,
          'Вода у колодца',
          '3:3',
          'Пока весть не облетела город, запомните ведро и людей у воды. Сцена быта реконструирована.',
          'Наблюдение',
        ],
        [
          7,
          4.9,
          'Ткацкая рама',
          '3:3',
          'Присмотритесь к цветам одежд и узорам. Позже сравните их с одеждой людей на площади.',
          'Наблюдение',
        ],
        [
          9,
          -3,
          'Загоны',
          '3:3',
          'Посмотрите на животных за оградой. В этом городе живут не только люди.',
          'Наблюдение',
        ],
      ],
    )
    a.spawn = [0, 2.91]
    a.ref = '3:4–5'
    a.goal = [2, -6, 'Следовать за вестью']
    let rest = a.shots.splice(2)
    a.notes = a.notes.map((q) => q.slice())
    a.notes[0] = [2, -6, 'Царский двор', '3:5', 'Весть ещё идёт по городу. Обратите внимание на одежду царя.']
    a.notes[2] = [-6, 9, 'Колодец', '3:5', 'Горожане объявили пост. Что ещё изменилось на площади?']
    a.notes[4] = [9, -3, 'Загоны', '3:5', 'Подождите царского повеления, чтобы понять, что будет со скотом.']
    a.notes[5] = [-8.5, -4.2, 'Площадь', '3:5', 'Остановитесь и посмотрите, как весть меняет город.']
    add(
      'decree',
      'Слово доходит до царя',
      '3:6–10',
      [0.5, -3.32],
      [0.04, -8.7, 'Сопоставить перемены'],
      [
        rest[0],
        [12, '3:7', [-2, 3.2, 7.5, -6, 1, 9], [-4.25, 2.3, 7.3, -6, 1, 9]],
        [10, '3:8', [7, 2.6, 0.7, 9, 0.8, -3], [6.25, 2.13, -1, 9, 0.9, -3]],
        [7, '3:9', [4, 2, -4, 2, 1, -6], [2, 1.7, -3, 2, 0.8, -6]],
        rest[1],
      ],
      [
        [2, -6, 'Царь Ниневии', '3:6', 'Где теперь царь? Что стало с его царской одеждой?', 'Наблюдение'],
        a.notes[1],
        [
          -6,
          9,
          'Колодец',
          '3:7',
          'Ведро больше не опускается в воду. В указе сказано, кому надлежит поститься.',
          'Наблюдение',
        ],
        a.notes[3],
        [
          9,
          -3,
          'Загоны',
          '3:8',
          'Сравните животных в загоне с прежним видом двора. В указе упомянут и скот.',
          'Наблюдение',
        ],
        [-8.5, -4.2, 'Площадь', '3:10', 'Прочитайте, что увидел Господь.'],
        a.notes[6],
      ],
    )
    m.shelter.shots.splice(2, 0, [8, '4:3', [1, 1, 1, 0, 1, -2], [2, 1.3, 1, 0, 1, -2]])
    m.shelter.shots.push([9, '4:5', [-3, 1, 1, 0, 1, -2], [-5, 4, 5, 0, 1, -4]])
    m.vine.shots[0] = [9, '4:6', [-5, 1.3, 1, -1, 0.3, -2], [-4.5, 4, 3, -0.88, 2.4, -2]]
    m.vine.ref = '4:6–9'
    m.vine.goal = [0, -2, 'Сравнить тень и город']
    add('answer', 'Открытый вопрос', '4:10–11', [0, 4], null, m.vine.shots.splice(-2))
    m.answer.shots[1] = [15, '4:11', [-4, 3.8, 7, 0, 1, -2], [0.4, 6.4, -5, 0, 2.4, -20]]
    m.decree.shots[0] = [11, '3:6', [0.16, 1.8, -3.14, 2, 1.38, -6.1], [3.3, 1.47, -2.36, 2, 0.81, -5.41]]
    m.decree.spawn = [0.14, -2.94, -0.44]
    m.decree.goal = [-2.42, -8.54, 'Сопоставить перемены']
    m.hold.shots.unshift([
      3,
      'Под палубой гул бури стихает.',
      [-1.42, 2.44, 4.76, -1.23, 0.7, 3.54],
      [-1.22, 1.52, 3.6, -0.6, 1, 1.1],
    ])
    m.hold.shots[1][2] = m.hold.shots[0][3]
    m.lots.shots[0][2] = [0.03, 2.86, 2.1, 0, 0.24, 1]
    m.lots.shots[0][3] = [0.19, 1.37, 2.41, 0, 0.06, 1.08]
    m.city.shots[0] = [7, '3:4', [0.35, 4, 9, 0, 1, -1], [0.7, 1.85, 1.48, 0, 1, -2]]
    m.city.shots[1] = [7, '3:5', [0.82, 1.96, -2.95, 0, 1, 3], [0.81, 1.6, -1.7, 1, 1, 3]]
    m.decree.shots[4] = [9, '3:10', [-0.88, 4, 5, 0, 1, -4], [0.88, 3.8, 8, 0, 1, -4]]
    const order =
      'port fare sail deck hold wake lots still deep belly prayer beach road streets city decree shelter vine answer'.split(
        ' ',
      )
    s.splice(0, s.length, ...order.map((k) => m[k]))
    pages = s.filter((o) => entries[o.id])
  }

  const data = () => (state().keeper ??= { pages: [], fragments: [], links: {}, events: [], thoughts: {} })
  const id = () => scene.id,
    config = () => entries[id()],
    unlocked = (key) => data().pages.includes(key)
  const missing = () =>
    (needs[id()] || []).filter((g) => !g.some((n) => state().found.includes(idx + '-' + n)))
  const goal = () => (missing().length ? scene.notes[missing()[0][0]] : scene.goal)
  const num = (k) => pages.findIndex((o) => o.id === k) + 1
  const card = (label, fn, ic = 'next', style = 'soft') => btn(label, fn, ic, style)
  const solidBtn = (label, fn) => card(label, fn, 'next', 'heroBtn')
  const quote = (s) =>
    '<div class="qref"><small>Иона ' +
    s +
    ' · Синодальный перевод</small><blockquote>' +
    verse(book, s) +
    '</blockquote>' +
    card('К главе', "reader(0,'" + s + "',mode==='end')", 'book') +
    card('Слушать', "speak(verse(book,'" + s + "'))", 'play') +
    '</div>'
  const paper = (title, body, back = mode === 'end' ? 'K.end()' : 'closeModal()') =>
    sheet(title, '<article class="ink">' + body + '</article>', back, 'folio')
  function art(key) {
    let n = num(key),
      sea = ['fare', 'sail', 'deck', 'lots', 'still', 'port', 'beach'].includes(key),
      darkScene = ['belly', 'deep', 'prayer', 'hold', 'wake'].includes(key),
      storm = ['deck', 'lots'].includes(key)
    let rect = (x, y, w, h, c) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#' + c + '"/>'
    let v = rect(0, 0, 180, 52, darkScene ? '162947' : storm ? '394761' : '8bcdec')
    const add = (...a) => (v += rect(...a))
    for (let j = 0; j < 20; j++)
      add(0, 17 + j, 180, 1, darkScene ? '184067' : storm ? '697394' : j > 12 ? 'ffd397' : 'ffe6ba')
    add(0, 33, 180, 20, sea || darkScene ? '267497' : 'd99b60')
    if (!storm && !darkScene)
      for (let y = -7; y <= 7; y++) {
        let d = Math.round(sqrt(55 - y * y))
        add(22 + n * 8 - d, 19 + y, d * 2, 1, 'fff4cb')
      }
    for (let j = 0; j < 65; j++)
      add(
        floor(176 * r(j + n * 23)),
        35 + floor(17 * r(j + 2)),
        1 + floor(10 * r(j + 4)),
        1,
        sea || darkScene ? '67bbcc' : 'eab579',
      )
    if (sea) {
      const x = key === 'port' ? 48 : key === 'beach' ? 154 : 95
      if (key !== 'beach') {
        for (let j = 0; j < 8; j++) add(x - 29 + j, 32 + j, 58 - j * 2, 1, j === 1 ? 'f0a94e' : '663748')
        add(x, 4, 2, 29, '623f42')
        for (let j = 0; j < 17; j++)
          add(x - 16 - floor(sin(j * 0.21) * 3), 10 + j, 34, 1, j === 3 || j === 14 ? 'c14b37' : 'fff1c8')
        add(x, 4, 10, 3, 'b95434')
      }
      if (storm) for (let j = 0; j < 90; j++) add(floor(180 * r(j + 81)), floor(40 * r(j)), 1, 3, 'a7b6d2')
      if (key === 'beach') for (let j = 0; j < 19; j++) add(0, 33 + j, 61 + j * 6, 1, 'e8ac72')
    }
    if (darkScene) {
      add(0, 0, 180, 34, '193257')
      for (let j = 0; j < 48; j++) add(floor(178 * r(j)), floor(50 * r(j + 3)), 1, 1, '7cbcd1')
      for (let j = -10; j <= 10; j++) {
        let d = floor(sqrt(105 - j * j) * 3.1)
        add(91 - d, 26 + j, 2 * d, 1, j > 5 ? '96bad1' : '0e1e3c')
      }
      for (let j = 0; j < 17; j++) add(117 + j, 23 - floor(0.49 * j), 5, 7, '0e1e3c')
      add(74, 27, 2, 2, 'ffc36a')
      if (key === 'hold' || key === 'wake') {
        add(0, 0, 180, 52, '472a32')
        for (let j = 0; j < 12; j++) add(0, 5 * j, 180, 1, '6f3a32')
        for (let x of [16, 54, 123, 159]) {
          add(x, 0, 6, 52, '251d32')
          add(x + 9, 0, 1, 16, 'e0b56d')
          add(x + 6, 15, 7, 9, 'ffb950')
          add(x + 7, 17, 5, 5, 'fff392')
        }
        add(63, 41, 58, 4, 'd5ac6b')
        add(70, 34, 34, 7, 'b94f39')
        add(104, 32, 8, 7, 'fad0a1')
      }
    }
    if ((!sea && !darkScene) || key === 'port') {
      for (let j = key === 'port' ? 11 : 0; j < 22; j++) {
        let h = 7 + floor(15 * r(j + n))
        add(9 * j, 36 - h, 10, h, j % 2 ? 'bf7354' : 'ebaa63')
        add(9 * j, 35 - h, 10, 2, 'fad398')
        add(9 * j + 2, 37 - h, 2, 4, '744755')
      }
      let x = key === 'port' ? 132 : 89
      for (let s of [-1, 1]) {
        add(x + 12 * s - 6, 9, 12, 29, 'a55745')
        for (let j = 0; j < 3; j++) add(x + 12 * s - 6 + 4 * j, 6, 3, 4, 'a55745')
        add(x + 12 * s - 6, 13, 12, 3, '335487')
      }
      add(x - 8, 15, 16, 23, '653641')
      add(x - 8, 15, 16, 6, 'e0ae62')
    }
    if (['shelter', 'vine', 'answer', 'beach'].includes(key)) {
      add(34, 16, 3, 30, '76432d')
      for (let j = 0; j < 18; j++)
        add(16 + floor(r(j) * 34), 5 + floor(r(j + 2) * 12), 10, 6, key === 'answer' ? 'a45b28' : '45735b')
      add(51, 35, 8, 11, '973131')
      add(52, 30, 6, 5, 'a86444')
      add(51, 28, 8, 3, 'fff3d4')
    }
    return (
      '<svg class="print" viewBox="0 0 180 52" shape-rendering="crispEdges" aria-hidden="true">' +
      v +
      '</svg>'
    )
  }
  function migrate(a) {
    if (a.edition === 2) return
    const map = (j) => seq.findIndex((s) => s.id === oldOrder[j])
    a.seen = a.seen.map(map).filter((j) => j >= 0)
    a.found = a.found
      .map((v) => {
        let [j, k] = v.split('-')
        return map(j) + '-' + k
      })
      .filter((v) => {
        let [j, k] = v.split('-')
        return seq[j]?.notes[k]
      })
    if (a.seen.length) {
      a.idx = max(0, map(a.idx))
      a.zones = {}
      a.elapsed = 0
      a.playing = true
      ;[a.px, a.pz] = seq[a.idx].spawn
      a.pitch = -0.07
      a.zoom = 66
      a.yaw = 0
      toast('Сохранённая глава открыта с начала сцены. В книге доступны новые задания.')
    }
    a.edition = 2
  }
  function welcome() {
    paper(
      'Хранитель свидетельств',
      art('port') +
        '<h3>Куда направляется Иона?</h3><p>Запомните поручение. В городе найдите Иону и корабль у сходней. Когда подойдёте ближе, нажмите на название находки.</p><p>Вы наблюдаете за событиями. После каждого открытия на страницах вашей книги появляются рисунки и стихи. Саму Библию можно читать с первой минуты.</p>' +
        solidBtn('Войти в Иоппию', 'closeModal()') +
        card('Открыть книгу', 'K.open()', 'book'),
    )
  }
  function begin() {
    watch = null
    prayerMark = 0
    if (id() === 'prayer' && elapsed > 0)
      prayerMark = [3, 6, 9].filter(
        (n) => elapsed >= scene.shots.slice(0, n).reduce((a, c) => a + c[0], 0),
      ).length
  }
  function head() {
    let m = missing(),
      item = m.length ? scene.notes[m[0][0]][2] : scene.goal[2]
    return m.length ? config()[2] : item
  }
  function draw() {
    let where = $('where')
    if (!where) return
    let task = head()
    if (where.textContent !== task) where.textContent = task
    if (auto.length && findSpot !== null) {
      $('where').textContent = scene.notes[findSpot][2]
      return
    }
    let action = $('action')
    if (active === -1 && missing().length) {
      active = null
    }
    if (active === null) {
      action.textContent = auto.length ? 'Остановиться' : 'Книга свидетеля'
      action.onclick = auto.length
        ? () => {
            auto = []
            findSpot = null
          }
        : () => open()
    } else if (active === -1) {
      action.textContent = scene.goal[2]
      action.onclick = act
    } else if (scene.notes[active][5]) action.textContent = 'Наблюдать · ' + scene.notes[active][2]
  }
  function hint(level = 0) {
    if (!scene.goal || playing) return open()
    const conf = config(),
      locked = missing()
    let lines = [
      conf[3],
      conf[4],
      locked.length
        ? 'Сначала откройте «' + goal()[2] + '». Рядом нажмите кнопку осмотра.'
        : 'Подойдите к цели и нажмите «' + scene.goal[2] + '».',
    ]
    paper(
      'Подсказка ' + (level + 1) + ' из 3',
      '<p>' +
        lines[level] +
        '</p>' +
        (level < 2
          ? solidBtn('Ещё подсказка', 'K.hint(' + (level + 1) + ')')
          : solidBtn('Провести к месту', 'K.walk()')) +
        card('Искать самому', 'closeModal()', 'eye'),
    )
  }
  function walk() {
    closeModal()
    if (missing().length) return visit(missing()[0][0])
    guide()
  }
  function routeMap() {
    return '<div class="map"><svg viewBox="0 0 320 116"><path d="M118 0 L121 26 106 54 100 80 114 116H320V0Z" fill="#eac387"/><path d="M106 66 Q172 10 246 34" stroke="#483bd5" fill="none" stroke-width="3"/><path d="M106 66Q52 42 13 61" stroke="#995028" fill="none" stroke-width="3" stroke-dasharray="6 4"/><g fill="#282b4f"><circle cx="106" cy="66" r="5"/><circle cx="246" cy="34" r="5"/><text x="113" y="84">Иоппия</text><text x="211" y="23">Ниневия</text><text x="8" y="39">Фарсис ?</text><text x="20" y="94">Море</text></g></svg></div><small>Схема двух путей. Морское направление условно. Точное положение Фарсиса не указано.</small>'
  }
  let picks = []
  function task(reset = true) {
    if (missing().length) return open()
    let [title, ref, aim, h1, h2, q, answers, kind, desc] = config()
    if (!q) return restore()
    if (reset) picks = []
    let content =
      kind === 'map'
        ? routeMap()
        : kind === 'compare'
          ? quote('1:2') + quote('3:2')
          : id() === 'hold'
            ? quote('1:5')
            : id() === 'lots'
              ? quote('1:13')
              : art(id())
    let prompts =
      kind === 'map'
        ? ['Поручение Господа', 'Путь Ионы']
        : kind === 'match'
          ? ['Парус', 'Ящик', 'Курс судна']
          : null
    let multi = !!prompts || kind === 'order'
    const order = answers.map((a, i) => i).sort((a, b) => r(a + idx * 8 + 9) - r(b + idx * 8 + 9))
    if (order[0] === 0 && idx % 3) order.reverse()
    content += '<h3>' + q + '</h3>' + (prompts ? '<p>' + prompts[picks.length] + '</p>' : '')
    if (multi && picks.length)
      content += '<ol>' + picks.map((i) => '<li>' + answers[i] + '</li>').join('') + '</ol>'
    content +=
      '<div class="list">' +
      order
        .filter((i) => !picks.includes(i))
        .map((i) => card(answers[i], 'K.pick(' + i + ')', 'next'))
        .join('') +
      '</div><p id="feedback" aria-live="polite"></p>' +
      card('Свериться с текстом', "reader(0,'" + (id() === 'port' ? '1:3' : ref) + "')", 'book')
    paper(title, content)
  }
  function pick(i) {
    const a = config(),
      multi = ['match', 'order', 'map'].includes(a[7])
    if (i !== picks.length) {
      $('feedback').textContent =
        {
          port: 'Сравните поручение во втором стихе с путём в третьем.',
          sail: 'Присмотритесь к тому, что удерживает парус, ящик или курс.',
          lots: 'Сначала выясняют, за кого постигла беда. Затем Иона отвечает. Сравните стихи 7–14.',
          vine: 'Обратите внимание, что произошло ночью, на заре и после восхода.',
        }[id()] || 'Вернитесь к увиденному или откройте стих Ион ' + a[1] + '. Попробуйте ещё раз.'
      return
    }
    picks.push(i)
    if (multi && picks.length < a[6].length) return task(false)
    data().links[id()] = picks.slice()
    restore()
  }
  function restore() {
    let key = id()
    if (!unlocked(key)) data().pages.push(key)
    saveGame()
    let a = config(),
      s = key === 'port' ? '1:3' : a[1]
    paper(
      'Страница ' + num(key) + ' · ' + a[0],
      art(key) +
        '<p>' +
        a[8] +
        '</p>' +
        solidBtn(
          key === 'hold' ? 'Увидеть пробуждение' : key === 'vine' ? 'Последний вопрос' : 'Продолжить путь',
          'K.next()',
        ) +
        quote(s),
    )
  }
  function next() {
    closeModal()
    gotoStage(idx + 1)
  }
  function fragment(n) {
    const range = [
        [2, 4],
        [5, 7],
        [8, 10],
      ][n],
      a = range[0],
      b = range[1]
    let refs = Array.from({ length: b - a + 1 }, (_, i) => '2:' + (i + a))
    const words = refs.map((s) => '<sup>' + s.slice(2) + '</sup> ' + verse(book, s)).join(' ')
    let title = ['Голос из глубины', 'Воды и надежда', 'Воспоминание и хвала'][n]
    const text = [
      'Как Иона описывает то, что произошло среди волн?',
      'Что Иона видит за пределами окружающей его тьмы?',
      'Иона благодарит ещё до выхода на сушу. За что вы благодарны сегодня?',
    ][n]
    paper(
      title,
      art(['deck', 'deep', 'prayer'][n]) +
        '<small>Молитва · Иона 2:' +
        a +
        '–' +
        b +
        '</small><blockquote>' +
        words +
        '</blockquote><p>' +
        text +
        '</p>' +
        solidBtn('Вписать в книгу', 'K.accept(' + n + ')') +
        card('Слушать', 'K.hear(' + a + ',' + b + ')', 'play'),
      'K.accept(' + n + ')',
    )
  }
  function hear(a, b) {
    speak(book[2].slice(a - 1, b).join(' '))
  }
  function accept(n) {
    if (!data().fragments.includes(n)) data().fragments.push(n)
    prayerMark = n + 1
    saveGame()
    if (n === 2) return restore()
    elapsed = scene.shots.slice(0, 3 * prayerMark).reduce((a, q) => a + q[0], 0)
    closeModal()
    cap = -1
    saveGame()
  }
  function prayTick(force = false) {
    if (id() !== 'prayer' || prayerMark >= 3) return false
    let end = scene.shots.slice(0, 3 * (prayerMark + 1)).reduce((a, q) => a + q[0], 0)
    if (force || elapsed >= end) {
      elapsed = end - 0.001
      fragment(prayerMark)
      return true
    }
    return false
  }
  function record() {
    if (!data().events.includes(id())) data().events.push(id())
    if (!scene.goal && entries[id()] && !unlocked(id())) data().pages.push(id())
    persist()
  }

  const pairs = [
    [
      'Хрупкий груз',
      'port',
      7,
      'hold',
      5,
      'Гончарная мастерская и вода в трюме',
      'Что случится с сосудом без опоры при сильном крене? Проследите за его движением и сравните с привязанным ящиком.',
      '1:5',
    ],
    [
      'Ценность груза',
      'port',
      4,
      'deck',
      4,
      'От подъёмной снасти до борта',
      'Сколько труда стоит погрузить кладь, от которой затем приходится избавиться? Чем готовы пожертвовать люди ради жизни?',
      '1:5',
    ],
    [
      'До и после ветра',
      'sail',
      4,
      'lots',
      0,
      'Два разных весла',
      'Рулевое весло помогает держать курс. Когда корабельщики усиленно гребут к земле, им нужна и тяга. Удалось ли им пристать?',
      '1:13',
    ],
    [
      'Глубина и суша',
      'belly',
      2,
      'beach',
      1,
      'Трава в бездне и полоса прибоя',
      'Вернитесь к словам о глубине и сравните их с краткой строкой о выходе на сушу. Как изменились обстоятельства молитвы?',
      '2:11',
    ],
    [
      'Один колодец',
      'streets',
      0,
      'decree',
      2,
      'Ведро до и после повеления',
      'В игре колодец закрыт, чтобы передать смысл указа. Какая его часть говорит о воде? Каково место внешних действий в стихе 10?',
      '3:7',
    ],
    [
      'Ткань на площади',
      'streets',
      1,
      'city',
      1,
      'От цветной ткани к вретищу',
      'Повседневная одежда уступает место грубой ткани. От самого большого до самого малого — кого ещё затронет эта перемена?',
      '3:5',
    ],
    [
      'Люди и скот',
      'streets',
      2,
      'decree',
      4,
      'Кто участвует в посте?',
      'Внимательно посмотрите на животных и перечитайте указ. Где ещё в последней главе сказано о скоте?',
      '4:11',
    ],
    [
      'Чья тень?',
      'shelter',
      2,
      'vine',
      0,
      'Куща и растение',
      'Кущу сделал Иона. Кто произрастил то, что дало ему тень? Сравните его труд и то, что было ему дано.',
      '4:10',
    ],
  ]
  function trace(n) {
    const [title, l, i, r, j, name, question, s] = pairs[n],
      parts = [
        [l, i],
        [r, j],
      ]
    let all = true
    const html = parts
      .map(([k, a]) => {
        const u = seq.findIndex((s) => s.id === k),
          spot = seq[u].notes[a],
          found = state().found.includes(u + '-' + a)
        if (!found) all = false
        if (found) return card(spot[2] + ' · ' + spot[3], 'note(' + a + ',' + u + ')', 'check')
        if (u === idx && !playing && mode === 'game')
          return card(spot[2], prefs.tips !== 'off' ? 'visit(' + a + ')' : 'closeModal()', 'eye')
        if (state().seen.includes(u))
          return card(seq[u].title + ' · ' + spot[2], 'returnScene(0,' + u + ')', 'repeat')
        return '<p>Впереди · ' + seq[u].title + '</p>'
      })
      .join('')
    paper(
      title,
      '<small>Пара наблюдений · по желанию</small><h3>' +
        name +
        '</h3><div class="list">' +
        html +
        '</div>' +
        (all
          ? '<p>' + question + '</p>' + quote(s)
          : '<p>Найдите обе детали, чтобы открыть вопрос для размышления. Возвращение к сцене сменит текущую точку прохождения.</p>'),
      'K.open(9)',
    )
  }
  function pairsList() {
    return (
      '<p>Отыщите связь между двумя местами. Эти наблюдения можно завершить и после финала.</p><div class="list">' +
      pairs
        .map(([title, l, i, r, j], n) => {
          let count = [
            [l, i],
            [r, j],
          ].filter(([k, a]) => state().found.includes(seq.findIndex((s) => s.id === k) + '-' + a)).length
          return card(
            title + '<small>' + count + ' / 2</small>',
            'K.trace(' + n + ')',
            count === 2 ? 'check' : 'eye',
          )
        })
        .join('') +
      '</div>'
    )
  }
  // Hold the scene in motion while looking closely at a person or activity.
  let watch = null
  function observe(i) {
    const n = scene.notes[i]
    if (!n?.[5] || n[5] !== 'Наблюдение') return false
    release()
    watch = { i, x: n[0], z: n[1], zoom, yaw, pitch }
    $('overlay').innerHTML =
      '<div class="line hud"><span class="sceneName glass">' +
      n[2] +
      '</span>' +
      ib('Вернуться', 'K.stop(false)', 'close', 'glass') +
      '</div><button id="action" onclick="K.stop(true)">Записать наблюдение</button>'
    return true
  }
  function focusShot(dt) {
    let u = watch,
      a = atan2(u.x - px, pz - u.z) - yaw,
      k = cl(dt * 6)
    yaw += atan2(sin(a), cos(a)) * k
    pitch = mix(pitch, atan2(-0.61, hypot(u.x - px, u.z - pz)), k)
    zoom = mix(zoom, cl(71 - 9 * hypot(u.x - px, u.z - pz), 48, 64), k)
  }
  function stop(write) {
    if (!watch) return
    let { i, zoom: z, pitch: p } = watch
    watch = null
    zoom = z
    pitch = p
    release()
    hud()
    if (write) note(i)
  }

  function open(section = 0, page = 0) {
    const a = data(),
      tabs = ['Цель', 'Путь', 'Находки', 'Люди', 'Карта', 'Страницы', 'Быт', 'Стихи', 'Мысли', 'Связи']
    if (mode === 'end' && section === 0) return end()
    let html = '',
      list = (st) => '<div class="list">' + st.join('') + '</div>'
    const found = state().found.map((v) => v.split('-').map(Number))
    const chapter = (i) => pages.filter((p) => +p.ref[0] === i)
    let body =
      '<nav class="tabs">' +
      tabs.map((t, i) => card(t, 'K.open(' + i + ')', '', section === i ? 'active' : 'soft')).join('') +
      '</nav>'
    if (section === 0) {
      let conf = config(),
        need = needs[id()] || []
      html =
        art(id()) +
        '<small>Хранитель свидетельств · ' +
        a.pages.length +
        ' / ' +
        pages.length +
        '</small><h3>' +
        (playing ? scene.title : conf[2]) +
        '</h3>'
      if (!playing) {
        html +=
          (prefs.tips === 'off' ? '' : '<p>' + conf[3] + '</p>') +
          list(
            need.map((g) => {
              let found = g.some((i) => state().found.includes(idx + '-' + i))
              return card(
                g.map((i) => scene.notes[i][2]).join(' или '),
                found ? 'note(' + g.find((i) => state().found.includes(idx + '-' + i)) + ')' : 'closeModal()',
                found ? 'check' : 'eye',
              )
            }),
          )
        html +=
          '<p>' +
          (!missing().length
            ? 'Далее — ' + scene.goal[2].toLowerCase() + '.'
            : 'Приблизьтесь и нажмите на название, чтобы записать наблюдение.') +
          '</p>'
        if (prefs.tips !== 'off') html += card('Подсказка', 'K.hint()', 'compass')
      } else html += '<p>Смотрите и слушайте. Стихи и найденные детали останутся в вашей книге.</p>'
      html += solidBtn('Вернуться', 'closeModal()') + card('Связи между местами', 'K.open(9)', 'eye')
    }
    if (section === 1) {
      html = list(
        seq.map((s, i) =>
          state().seen.includes(i)
            ? card(s.title + '<small>Ион ' + s.ref + '</small>', 'returnScene(0,' + i + ')', 'repeat')
            : '<small>Ещё не открыто · ' + (i + 1) + '</small>',
        ),
      )
    }
    if (section === 9) html = pairsList()
    if (section === 2 || section === 6) {
      html = list(
        found
          .filter(([i, j]) => section === 2 || !seq[i].notes[j][5])
          .map(([i, j]) => {
            let n = seq[i].notes[j]
            return card(
              n[2] + '<small>' + (n[5] || 'Предмет') + ' · ' + n[3] + '</small>',
              'note(' + j + ',' + i + ')',
              'eye',
            )
          }),
      )
      if (!found.length) html += '<p>Пока пусто. Осмотрите предмет вблизи или понаблюдайте за людьми.</p>'
      if (section === 2) {
        html = card('Связи между местами', 'K.open(9)', 'compass') + html
        html +=
          '<h3>Смысловые связи</h3>' +
          list(
            Object.keys(a.links).map((key) =>
              card(entries[key][0], 'K.open(5,' + (num(key) - 1) + ')', 'check'),
            ),
          )
        html +=
          '<h3>Разговоры и молитва</h3>' +
          list(
            [
              ['wake', '1:6', 'Начальник корабля'],
              ['lots', '1:8', 'Вопрос моряков'],
              ['lots', '1:9', 'Ответ Ионы'],
              ['decree', '3:7', 'Повеление'],
              ['answer', '4:11', 'Последний вопрос'],
            ]
              .filter((v) => a.events.includes(v[0]))
              .map((v) => card(v[2], "reader(0,'" + v[1] + "',mode==='end')", 'book'))
              .concat(
                a.fragments.map((n) =>
                  card(
                    'Молитва · часть ' + (n + 1),
                    'K.hear(' + (2 + 3 * n) + ',' + (4 + 3 * n) + ')',
                    'play',
                  ),
                ),
              ),
          )
      } else
        html +=
          '<h3>Что мы видим в игре</h3><p>Писание называет Иоппию и говорит о плате за провоз. Место расчёта, торговые ряды и облик людей придуманы для сцены.</p><p>Реконструкция. На побережье Леванта известны древние морские грузы в керамических сосудах. Товары именно этого судна неизвестны.</p><p>Ниневия. Ворота, дворы и стены вдохновлены памятниками Ассирии разных лет. В книге нет плана города, имени царя и точного вида растения.</p>'
    }
    if (section === 3)
      html = list(
        [
          ['Иона, сын Амафиин', '1:1'],
          ['Корабельщики', '1:5'],
          ['Начальник корабля', '1:6'],
          ['Жители Ниневии', '3:5'],
          ['Царь и вельможи', '3:6'],
        ].map(([who, s]) =>
          card(who + '<small>Ион ' + s + '</small>', "reader(0,'" + s + "',mode==='end')", 'book'),
        ),
      )
    if (section === 4)
      html =
        routeMap() +
        '<h3>Путь по книге</h3>' +
        list(
          [
            ['port', 'Иоппия'],
            ['sail', 'На море'],
            ['belly', 'В глубине'],
            ['beach', 'Берег'],
            ['road', 'Дорога по суше'],
            ['city', 'Ниневия'],
            ['vine', 'К востоку от города'],
          ].map(([k, label]) => {
            let j = seq.findIndex((s) => s.id === k)
            return state().seen.includes(j)
              ? card(label, 'returnScene(0,' + j + ')', 'compass')
              : '<small>' + label + ' · впереди</small>'
          }),
        )
    if (section === 5) {
      let s = pages[page],
        a = entries[s.id],
        ch = +s.ref[0]
      html =
        '<div class="line">' +
        ib('Назад', 'K.open(5,' + ((page + pages.length - 1) % pages.length) + ')', 'back', 'soft') +
        '<b>Лист ' +
        (page + 1) +
        ' / ' +
        pages.length +
        '</b>' +
        ib('Далее', 'K.open(5,' + ((page + 1) % pages.length) + ')', 'next', 'soft') +
        '</div><h3>' +
        chapters[ch - 1] +
        '</h3>'
      html += unlocked(s.id)
        ? art(s.id) + '<h3>' + a[0] + '</h3><p>' + a[8] + '</p>' + quote(s.id === 'port' ? '1:3' : a[1])
        : '<div class="blank">Здесь появится новое свидетельство</div>'
      html += list(
        [1, 2, 3, 4].map((i) =>
          card(
            'Глава ' +
              i +
              ' · ' +
              chapter(i).filter((q) => unlocked(q.id)).length +
              ' / ' +
              chapter(i).length,
            'K.open(5,' + pages.indexOf(chapter(i)[0]) + ')',
            'book',
          ),
        ),
      )
    }
    if (section === 7)
      html =
        list(
          Object.entries(saved.favs)
            .filter(([k]) => k.startsWith('0|'))
            .map(([k, v]) =>
              card(v, "reader(0,'" + k.slice(2).replace('|', ':') + "',mode==='end')", 'heart'),
            ),
        ) + '<p>В режиме чтения коснитесь стиха и нажмите на сердце.</p>'
    if (section === 8) {
      html =
        questions
          .map(
            (t, i) =>
              '<h3>' +
              t +
              '</h3><textarea aria-label="' +
              t +
              '" oninput="K.think(' +
              i +
              ',this.value)" id="thought' +
              i +
              '"></textarea>',
          )
          .join('') +
        '<small>Только в этом браузере. На общем устройстве записи могут увидеть другие. Ответы добровольны.</small>'
    }
    paper('Книга свидетеля', body + html + card('Читать Писание', "reader(0,null,mode==='end')", 'book'))
    if (section === 8)
      questions.forEach(
        (v, i) => ($('thought' + i).value = i === 4 ? saved.notes.jonah || '' : a.thoughts[i] || ''),
      )
    let nav = document.querySelector('.tabs'),
      sel = nav.querySelector('.active')
    nav.scrollLeft = sel.offsetLeft - nav.offsetLeft - 50
  }
  function think(n, t) {
    data().thoughts[n] = t
    if (n === 4) saved.notes.jonah = t
    persist()
  }
  function end() {
    paper(
      'Книга Ионы',
      '<div class="binding"><div class="book"></div></div><h3>Хранитель свидетельств</h3><p>Собрано страниц — ' +
        data().pages.length +
        ' из ' +
        pages.length +
        '. Все четыре главы доступны для чтения.</p>' +
        solidBtn('Читать Книгу Ионы', 'reader(0,null,true)') +
        card('Личные размышления', 'K.open(8)', 'heart') +
        card('Страницы', 'K.open(5)', 'book') +
        card('Вернуться к сценам', 'K.open(1)', 'repeat') +
        card('В меню', 'menu(0,0)', 'back'),
      'menu(0,0)',
    )
  }
  return {
    questions,
    trace,
    observe,
    stop,
    focusShot,
    watching: () => !!watch,
    extend,
    areas,
    entries,
    needs,
    open,
    task,
    pick,
    goal,
    draw,
    walk,
    begin,
    hint,
    record,
    migrate,
    prayTick,
    accept,
    hear,
    restore,
    next,
    think,
    end,
    welcome,
    missing,
    data,
  }
})()
