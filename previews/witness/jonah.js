scripts.jonah = [
  stage(
    'port',
    'Вместо Ниневии',
    '1:1–3',
    [0, 10],
    [-8, 8, -7, 14],
    [0, -6, 'Подойти к сходням'],
    [
      [
        7,
        'Господь посылает Иону в Ниневию. У причала Иоппии стоит корабль, идущий в другую сторону.',
        [-12, 7, 10, 0, 2, -7],
        [4, 4, 6, 0, 1, -7],
      ],
      [9, '1:3', [4, 3, -4, -1, 1, -9], [-2, 2, -5, 1, 1, -10]],
    ],
    [
      [
        -3,
        1,
        'Плата за провоз',
        '1:3',
        'Иона заплатил за путь в Фарсис. Книга не называет ни размера платы, ни точного места назначения на современной карте.',
      ],
      [
        4,
        -4,
        'Торговый порт',
        '1:3',
        'Грузы на пристани и устройство судна здесь реконструированы. О самой клади корабельщиков мы узнаём во время бури.',
      ],
    ],
    [
      [-3, 1, 1, 1],
      [4, -4, 1, 1],
    ],
  ),
  stage(
    'deck',
    'Буря на море',
    '1:4–5',
    [0.85, 5.55],
    [-2.58, 2.58, -5.7, 5.9],
    [0, -3.3, 'Спуститься в трюм'],
    [
      [8, '1:4', [11, 4, 12, 0, 2, 0], [6, 2, 9, 0, 2, 0]],
      [10, '1:5', [0.2, 2.1, 5, 1, 1, -1], [-1.24, 1.52, 3.8, 1, 1, 0]],
    ],
    [
      [
        -2,
        2,
        'Кладь',
        '1:5',
        'Моряки пытаются облегчить судно. Какой ценой им даётся надежда остаться на плаву?',
      ],
      [
        0,
        -1,
        'Мачта',
        '1:4',
        'Снасти удерживают мачту. Устройство паруса и верёвок — художественная реконструкция.',
      ],
    ],
    [
      [0, -1, 0.38, 0.38],
      [-2, 2, 0.65, 0.64],
      [2, -3, 0.62, 0.62],
      [0, -4, 1, 1],
    ],
  ),
  stage(
    'hold',
    'Во внутренности корабля',
    '1:5–6',
    [0, 4.7],
    [-2.62, 2.62, -5, 5],
    [0.48, -3.24, 'Подойти к Ионе'],
    [
      [
        6,
        'Сквозь дерево едва слышен ветер. В глубине трюма спит Иона.',
        [-1.6, 2, 4, 0, 1, -2],
        [0.4, 1.34, 2, 0, 0.45, -3],
      ],
    ],
    [
      [
        -2,
        0,
        'Масляный светильник',
        '1:5',
        'Светильники помогают увидеть трюм. Библия не уточняет, как его освещали.',
      ],
      [2, 3, 'Запасы', '1:5', 'Сравните, чем в этот момент заняты корабельщики и Иона.'],
    ],
    [
      [-2, 0, 0.5, 0.5],
      [2, 3, 0.6, 0.6],
    ],
  ),
  stage('wake', 'Пробуждение', '1:6', [0, 2], [-2.6, 2.6, -5, 5], null, [
    [10, '1:6', [-1.6, 1.18, 0.85, 0.22, 0.62, -2.61], [1.55, 1.25, -0.2, 0, 1, -2.8]],
  ]),
  stage('lots', 'Жребий', '1:7–14', [0, 4], [-2, 2, -4, 5], null, [
    [9, '1:7', [0.17, 3.7, 2.74, 0, 0, 1], [0.08, 1.65, 1.61, 0, 0, 1]],
    [6, '1:9', [1.1, 1.63, 2.95, 0, 1.33, 0.16], [0.52, 1.49, 2.1, 0, 1.43, 0.16]],
    [
      6,
      'Иона рассказал о бегстве. Моряки спрашивают, как унять море.',
      [-2, 2.3, 3, 0, 1, 1],
      [-1.3, 1.7, 3, 0, 1, 1],
    ],
    [8, '1:12', [-0.7, 1.3, 2.24, 0, 1.4, 0.15], [0.3, 1.55, 1.94, 0, 1.5, 0.15]],
    [7, '1:13', [6, 3, 6, 0, 1, 2], [4, 2, 5, 1, 1, 1]],
    [10, '1:14', [0.3, 2, 4, 1, 1, 1], [0, 1.6, 3, 1, 1, 1]],
  ]),
  stage('still', 'И утихло море', '1:15–16', [0, 4], [-2, 2, -5, 5], null, [
    [8, '1:15', [8, 3, 6, 2, 1, 1], [7, 1.58, 2, 3, 0.06, 1]],
    [7, '1:16', [7, 1.58, 2, 3, 0.06, 1], [8, 0.3, 1, 4, -0.6, 1]],
  ]),
  stage('deep', 'В глубине', '2:1', [0, 4], [-2, 2, -4, 5], null, [
    [6, 'Свет с поверхности постепенно гаснет.', [2, 6, 7, 0, 4, 0], [0, 1, 9, 0, 1, 0]],
    [11, '2:1', [0, 1, 13, 0, 1, 0], [-4, -1, 17, 0, 0, 0]],
  ]),
  stage(
    'belly',
    'Внутри большого кита',
    '2:1–2',
    [0, 6],
    [-2.95, 2.95, -5.6, 6.6],
    [0, -3, 'Услышать молитву'],
    [
      [
        6,
        'Три дня и три ночи. Это пространство — художественный образ.',
        [-2, 2, 5, 0, 1, -2],
        [0, 1.5, 6, 0, 1, -3],
      ],
    ],
    [
      [
        2,
        1,
        'Глубина',
        '2:6',
        'В молитве Иона вспоминает воду, бездну и морскую траву. Прислушайтесь к этим образам.',
      ],
    ],
  ),
  stage(
    'prayer',
    'Молитва Ионы',
    '2:2–10',
    [0, 4],
    [-3, 3, -5, 6],
    null,
    Array.from({ length: 9 }, (_, i) => [
      i === 0 ? 4 : 7,
      '2:' + (i + 2),
      [2 * sin(i), 1.6 + cos(i) * 0.78, 0.5, 0, 0.9, -3],
      [2 * sin(i + 1), 1.6 + cos(i + 1) * 0.78, -0.37, 0, 0.9, -3],
    ]),
  ),
  stage(
    'beach',
    'Второй призыв',
    '2:11–3:3',
    [0, 6],
    [-7, 7, -7, 10],
    [0, -4, 'Пойти за Ионой'],
    [
      [6, '2:11', [-4, 1.33, 1, 0, 0, -6], [2, 2.61, 1, 0, 0.5, -5]],
      [4, '3:1', [2, 2.61, 1, 0, 0.5, -5], [2, 2, 0, 0, 1, -5]],
      [7, '3:2', [-2, 1.6, -2, 0, 1, -5], [-1, 1.73, -3, 0, 1.3, -5]],
    ],
    [[-5, -6, 'На суше', '3:3', 'Сюжет переходит от берега к Ниневии. Место высадки пророка не названо.']],
  ),
  stage(
    'city',
    'Великий город',
    '3:3–10',
    [0, 14],
    [-4, 4, -8, 17],
    [0, -5, 'Выйти за город'],
    [
      [7, '3:4', [1, 6, 11, 0, 1, -1], [3, 2.2, 2, 0, 1, -2]],
      [7, '3:5', [0, 2, -4, 0, 1, 3], [-1, 1.6, -3, 1, 1, 3]],
      [9, '3:6', [3, 1.7, -3, 2, 1, -6], [0.6, 1.39, -4, 2, 1, -6]],
      [9, '3:10', [-2, 3, 3, 0, 1, -4], [2, 4, 7, 0, 1, -4]],
    ],
    [
      [2, -6, 'Царь Ниневии', '3:8', 'Обратите внимание, чего требовал указ от каждого жителя помимо поста.'],
      [-3, 4, 'Вретище', '3:5', 'Грубая одежда стала видимым выражением покаяния.'],
    ],
  ),
  stage(
    'shelter',
    'К востоку от города',
    '4:1–5',
    [0, 8],
    [-8, 8, -5, 11],
    [0, -2, 'Подойти к куще'],
    [
      [5, '4:1', [3.4, 4, 5, 0, 1, -2], [1, 2.4, 3, 0, 1, -2]],
      [13, '4:2', [3, 2, 1, 0, 1, -2], [1, 1, 0.6, 0, 0.88, -2]],
      [6, '4:4', [1, 1, 0.6, 0, 0.88, -2], [-1, 1.6, 2, 0, 0.8, -2]],
    ],
    [
      [
        3,
        0,
        'Место ожидания',
        '4:5',
        'Иона вышел из города и ждал, что с ним будет. Вспомните его собственную молитву о спасении.',
      ],
    ],
  ),
  stage(
    'vine',
    'Чего стоит тень',
    '4:6–11',
    [0, 6],
    [-8, 8, -5, 11],
    [0, -2, 'Завершить путешествие'],
    [
      [9, '4:6', [-4, 2.5, 2, 0, 1, -2], [1, 1.3, 2, 0, 1.6, -2]],
      [6, '4:7', [-2, 0.55, 0.3, -1, 0.4, -2], [-2, 1, 0, -1, 0.5, -2]],
      [9, '4:8', [3, 2, 1, 0, 0.8, -2], [1, 1.4, 1, 0, 0.8, -2]],
      [7, '4:9', [1, 1.4, 1, 0, 0.8, -2], [-1, 1.7, 0.3, 0, 1, -2]],
      [9, '4:10', [-2, 2, 3, 0, 1, -2], [-4, 4, 6, 0, 1, -4]],
      [10, '4:11', [-4, 4, 6, 0, 1, -4], [1, 6, 7, 0, 2, -14]],
    ],
  ),
]
;(() => {
  // Scene runtime is private to Jonah. Positions use metres, +z is the front of a figure.
  const byId = Object.fromEntries(scripts.jonah.map((s) => [s.id, s]))
  const lightStone = 0xf5cd96,
    brick = 0xb76641,
    pine = 0x456848,
    turquoise = 0x238989,
    indigo = 0x334067
  const tones = [0xba7047, 0x985032, 0xdb9258, 0x86422e, 0xb46542, 0xe4a770, 0x9f5931]
  const fabrics = [
    0xa03d2b, 0x256377, 0x95703b, 0x664169, 0x2a7668, 0xc57836, 0x3b5280, 0xccb28b, 0x933f47, 0x697843,
    0x5d3633, 0xf5dcab,
  ]
  function style(i) {
    const child = [14, 23, 29].includes(i),
      veil = [5, 8, 11, 13, 16, 19, 21, 24, 27, 30].includes(i),
      old = [4, 9, 15, 20, 25].includes(i)
    return {
      i,
      child,
      veil,
      old,
      skin: tones[i % 7],
      robe: fabrics[i % 12],
      trim: i === 0 ? 0x144b58 : fabrics[(i * 5 + 4) % 12],
      head: i === 0 ? white : [0xefca88, 0xb44627, 0xd3c58c, 0x5f647a, 0x936a3e][i % 5],
      hair: old ? 0xc6b197 : [0x30202a, 0x4c251d, 0x261922][i % 3],
      height: i === 0 ? 1 : child ? 0.66 : old ? 0.96 : 0.92 + 0.15 * r(i + 171),
      width: i === 0 ? 1 : child ? 0.9 : 0.86 + 0.28 * r(i + 3),
    }
  }
  const cast = Array.from({ length: 36 }, (_, i) => style(i))
  function figure(x, y, z, a, i, act = '', length = 0, motion = 0, phase = 0, sack = false) {
    let { skin, robe, trim, hair, head, width: w, height: k, old, child, veil } = cast[i]
    if (sack) {
      robe = [0x997256, 0xb18a5c, 0x845d43, 0x9b8064][i % 4]
      trim = 0x634637
      head = 0xb5976f
    }
    const kneel = act === 'pray' || act === 'sit',
      bend = act === 'weave' || act === 'repair' || act === 'lift',
      talk = act === 'tell' || act === 'call',
      carry = act === 'carry' || act === 'throw' || act === 'lift'
    let step = length / (k * 1.04),
      breath = 0.012 * sin(time * 2.35 + i),
      lean = kneel ? 0.24 : bend ? 0.32 + 0.14 * sin(time * 2.4 + i) : old ? 0.08 : motion * 0.055
    let hip = 0.802 - (kneel ? 0.48 : 0) + motion * 0.024 * cos(2 * T * step) - 0.05 * lean,
      h = hip + 0.4 + breath
    let prev = layer
    layer = 7
    group(
      x,
      y,
      z,
      a,
      () => {
        // Dark, low-profile contact patch under weighted feet, also in lantern light.
        if (!orbit)
          B(
            0,
            0.012,
            0,
            kneel ? 0.67 : 0.51,
            0.009,
            kneel ? 0.8 : 0.32,
            inside > 0.4
              ? 0x4b2d32
              : zone && ['deck', 'sail', 'lots', 'still'].includes(zone.id)
                ? 0x714027
                : 0x997256,
          )
        const front = lean * 0.59,
          body = robe
        for (let side of [-1, 1]) {
          // Linear contact phase keeps the support foot still while the pelvis moves past it.
          let f = (step + (side > 0 ? 0.5 : 0)) % 1,
            swing = cl((f - 0.52) / 0.48),
            footZ = motion * (f < 0.52 ? 0.27 - f * 1.04 : mix(-0.271, 0.27, S(swing))),
            lift = motion * 0.135 * sin(PI * swing)
          let footX = side * 0.144 * w
          if (kneel) {
            footZ = -0.41
            lift = 0
          }
          const ankleY = 0.09 + lift,
            half = hip - ankleY
          const joint = sqrt(max(0, 0.388 ** 2 - 0.25 * (half ** 2 + footZ ** 2)))
          let kneeZ = kneel ? 0.31 : footZ * 0.5 + joint,
            kneeY = kneel ? 0.1 : ankleY + half * 0.5 + (joint * footZ) / max(0.2, half)
          line(footX, hip, 0, footX, kneeY, kneeZ, 0.173, robe)
          line(footX, kneeY, kneeZ, footX, ankleY, footZ, 0.138, skin)
          B(footX, 0.039 + lift, footZ + 0.033, 0.168, 0.075, 0.292, 0x422624)
          B(footX, 0.088 + lift, footZ + 0.063, 0.154, 0.056, 0.207, skin)
          B(footX, 0.121 + lift, footZ + 0.066, 0.173, 0.027, 0.088, wood)
          B(footX, 0.156 + lift, footZ, 0.15, 0.035, 0.149, wood)
        }
        let hem = kneel ? 0.09 : child ? 0.44 : veil ? 0.19 : 0.345
        for (let j = 0; j < 4; j++) {
          let q = j / 4,
            yy = hem + (hip - hem) * (q + 0.125)
          B(
            0,
            yy,
            kneel ? 0.084 : motion * 0.04 * cos(step * T) * (1 - q),
            w * (0.594 - 0.089 * q),
            (hip - hem) / 4 + 0.009,
            kneel ? 0.69 : 0.52 - 0.12 * q,
            j === 0 && sack ? trim : robe,
          )
        }
        B(0, hem + 0.037, kneel ? 0.084 : 0, w * 0.6, 0.045, kneel ? 0.71 : 0.534, trim)
        B(0, h - 0.172, front * 0.51, 0.519 * w, 0.506, 0.36, body, 0, lean)
        B(0, hip + 0.028, 0.009, 0.545 * w, 0.096, 0.426, 0x59322b)
        B(-0.105 * w, hip + 0.025, 0.229, 0.093, 0.069, 0.033, i % 3 ? rope : gold)
        for (let j = 0; j < 4; j++)
          B(
            (-0.166 + j * 0.07) * w,
            h - 0.041 - j * 0.095,
            0.191 + front * (1 - j / 4),
            0.134,
            0.124,
            0.053,
            trim,
            0,
            lean,
            0.5,
          )
        B(0, h + 0.016, front, 0.55 * w, 0.124, 0.406, trim, 0, lean)
        B(0.165 * w, h - 0.18, front * 0.44 - 0.2, 0.145, 0.49, 0.068, trim, 0, lean)
        for (let side of [-1, 1]) {
          let sx = side * 0.302 * w,
            sy = h - 0.038,
            sz = front
          let handX = sx + 0.042 * side,
            handY = h - 0.536,
            handZ = front - 0.19 * side * sin(T * step) * motion + 0.061
          if (kneel) {
            handX = side * 0.123
            handY = h - 0.14
            handZ = 0.48
          }
          if (act === 'sit') {
            handX = side * 0.187
            handY = h - 0.335
            handZ = 0.293
          }
          if (talk && side === 1) {
            handX = 0.405
            handY = h + 0.06 + 0.106 * sin(time * 2.6 + i)
            handZ = front + 0.48
          }
          if (act === 'brace') {
            handY = h + 0.2 * side + 0.09 * sin(time * 2.3)
            handZ = 0.48
          }
          if (act === 'row') {
            handY = h - 0.16 + 0.13 * sin(time * 2.65)
            handX = 0.14 * side
            handZ = 0.39 + 0.18 * cos(time * 2.65)
          }
          if (bend) {
            handZ = 0.61
            handY = 0.88 + 0.085 * sin(time * 5 + i + side)
          }
          if (act === 'pay' && side === 1) {
            handX = 0.132
            handZ = 0.48 + 0.34 * sin(PI * cl((elapsed - 1.6) / 2))
            handY = 1.09
          }
          if (carry) {
            handX = side * 0.31
            handY = h - 0.27 + phase * 0.49
            handZ = 0.487 + phase * 0.17
          }
          let ex = (handX + sx) / 2 + 0.05 * side,
            ey = (handY + sy) / 2 - 0.18 * cl(1 - (sy - handY)),
            ez = (handZ + sz) / 2 - 0.023
          line(sx, sy, sz, ex, ey, ez, 0.188, body)
          line(ex, ey, ez, handX, handY, handZ, 0.126, skin)
          B(handX, handY, handZ, 0.131, 0.149, 0.143, skin)
        }
        if (carry && phase < 1) crate(0, h - 0.52 + phase * 0.49, 0.51 + 0.17 * phase, 0.5)
        for (let l = 0; l < 4; l++) {
          if (!kneel)
            B(
              (l - 1.5) * 0.117 * w,
              hem + 0.046,
              0.26 + 0.014 * sin(time + l) * motion,
              0.071,
              0.036,
              0.023,
              trim,
            )
          B(-0.18 * w + 0.11 * l, hip + 0.48 - 0.105 * l, 0.221 + front * 0.87, 0.128, 0.108, 0.032, trim)
        }
        if (act === 'guard') {
          line(0.42, 0.01, 0.23, 0.42, 2.16, 0.23, 0.065, wood)
          B(0.42, 2.11, 0.23, 0.092, 0.29, 0.098, 0x806344)
        }
        if (act === 'water') jar(0, h + 0.573, front, 0.6)
        // Face and head turn independently, keeping the headdress attached.
        let glance = sin(time * 0.88 + i) * 0.31,
          hy = h + 0.282 + (old ? -0.025 : 0) - (kneel ? 0.046 + 0.024 * sin(time * 1.5 + i) : 0),
          hz = front + 0.055
        const face = (u, v, l, W, H, D, c) =>
          B(
            u * cos(glance) + l * sin(glance),
            hy + v,
            hz + l * cos(glance) - u * sin(glance),
            W,
            H,
            D,
            c,
            glance,
          )
        face(0, 0, 0, 0.393, 0.436, 0.369, skin)
        face(0, 0.16, -0.03, 0.435, 0.169, 0.397, hair)
        face(0, 0.016, -0.174, 0.438, 0.335, 0.106, hair)
        for (let s of [-1, 1]) {
          if (!child) {
            for (let j = 0; j < 3; j++)
              face(0.188 * s, 0.13 - j * 0.047, 0.111 + 0.019 * sin(i + j), 0.047, 0.063, 0.071, hair)
            if (old) face(0.108 * s, -0.032, 0.19, 0.09, 0.013, 0.013, 0x904933)
          }
          if (veil) face(0.215 * s, -0.131, 0.047, 0.034, 0.064, 0.036, gold)
          face(0.209 * s, -0.022, 0.009, 0.057, 0.128, 0.088, skin)
          face(0.097 * s, 0.021, 0.19, 0.052, (time + i * 0.31) % 4.7 < 0.15 ? 0.009 : 0.054, 0.027, 0x261829)
          face(0.098 * s, 0.083, 0.194, 0.091, 0.022, 0.021, hair)
          face(0.193 * s, 0.11, 0.057, 0.043, 0.15, 0.195, hair)
        }
        face(0, -0.035, 0.199, 0.065, 0.09, 0.079, skin)
        if (!veil && !child && i % 5 !== 2) {
          face(0, -0.183, 0.132, 0.368, old ? 0.207 : 0.149, 0.169, hair)
          face(0, -0.107, 0.194, 0.226, 0.041, 0.092, hair)
          for (let s of [-1, 1]) face(0.166 * s, -0.083, 0.136, 0.065, 0.17, 0.126, hair)
        }
        face(0, -0.137, 0.22, 0.106, talk ? 0.024 + 0.022 * sin(time * 13) : 0.017, 0.01, 0x672b27)
        if (veil || (i % 3 !== 2 && !child)) {
          face(0, 0.238, -0.016, 0.512, 0.127, 0.493, head)
          face(0, 0.313, -0.038, 0.407, 0.064, 0.412, head)
          face(0, 0.202, -0.01, 0.52, 0.047, 0.498, i === 0 ? rope : trim)
          face(0, 0.029, -0.22, 0.47, veil ? 0.65 : 0.42, 0.124, head)
          for (let s of [-1, 1])
            if (veil || (s === -1 && i % 2 === 0))
              face(0.22 * s, 0.012, -0.066, 0.093, veil ? 0.56 : 0.41, 0.324, head)
        }
        if (i === 18 && !sack) {
          face(0, 0.34, 0, 0.54, 0.145, 0.54, gold)
          for (let j = -1; j <= 1; j++) face(j * 0.17, 0.44, 0.222, 0.086, 0.129, 0.072, gold)
        }
      },
      k,
    )
    layer = prev
  }
  function sleeper(wake) {
    const lift = S((wake - 4.1) / 2.1)
    group(0.48, 0, -3.24, 0, () => {
      for (let j = 0; j < 20; j++) B(0, 0.037, 0.975 - j * 0.103, 1.02, 0.068, 0.099, j % 5 ? rope : 0x9f542a)
      B(0, 0.133, -0.66, 0.68, 0.144, 0.45, white)
      for (let s of [-1, 1]) {
        B(s * 0.132, 0.144, 0.78, 0.187, 0.134, 0.245, 0x5b3126)
        line(s * 0.127, 0.195, 0.04, s * 0.127, 0.157, 0.77, 0.186, 0xb66444)
      }
      B(0, 0.25, 0.23, 0.55, 0.291, 0.89, 0xa03d2b)
      let a = lift * 1.24,
        dz = -0.285 * cos(a),
        dy = 0.285 * sin(a)
      B(0, 0.273 + dy + 0.012 * sin(time * 2), dz, 0.534, 0.338, 0.612, 0xa03d2b, 0, a)
      B(0, 0.29 + 1.57 * dy, 1.57 * dz, 0.56, 0.395, 0.126, 0x144b58, 0, a)
      for (let s of [-1, 1]) line(s * 0.314, 0.3 + 1.4 * dy, 1.4 * dz, s * 0.265, 0.38, 0.1, 0.132, 0xbc7544)
      let h = 0.328 + 2.55 * dy,
        v = dz * 2.46
      B(0, h, v, 0.404, 0.389, 0.39, 0xbe7447, 0, a)
      B(0, h - 0.181 * sin(a), v + 0.176 * cos(a), 0.395, 0.421, 0.152, 0x312229, 0, a)
      B(0, h + 0.172 * sin(a), v - 0.172 * cos(a), 0.482, 0.469, 0.145, white, 0, a)
      for (let s of [-1, 1])
        B(
          s * 0.093,
          h + 0.202 * cos(a) + 0.03 * sin(a),
          v + 0.202 * sin(a) - 0.03 * cos(a),
          0.06,
          0.023,
          0.018 + lift * 0.034,
          dark,
          0,
          a,
        )
    })
  }
  // Fixed timestep, capsule footprints, solid static rectangles, sliding cargo and tracked paths.
  let zone,
    actors = [],
    bodies = [],
    walls = [],
    scenery = [],
    clock = 0,
    debt = 0,
    wave = 0,
    swing = 0,
    omega = 0,
    hitTime = 0
  function solid(x, z, w, d) {
    walls.push([x, z, w * 0.5, d * 0.5])
  }
  function prop(x, z, w, d, draw) {
    solid(x, z, w, d)
    scenery.push(draw)
  }
  const eachSide = [-1, 1]
  function citizen(i, x, z, a, job = '', path = [], speed = 1.05) {
    let b = {
      i,
      x,
      z,
      a,
      job,
      path,
      speed,
      index: 0,
      walked: 0,
      blend: 0,
      wait: 0,
      r: (job === 'carry' ? 0.64 : 0.43) * cast[i].height,
    }
    actors.push(b)
    return b
  }
  function loose(x, z, w, type) {
    bodies.push({
      x,
      z,
      r: w,
      vx: 0,
      vz: 0,
      type,
      mass: type === 'roll' ? 2.4 : type === 'jar' ? 1.5 : 3.1,
      angle: 0,
    })
  }
  function open(x, z, rad, ignore = null, skipPlayer = false) {
    if (!Number.isFinite(x + z)) return false
    const [x0, x1, z0, z1] = zone.bounds
    if (x < x0 || x > x1 || z < z0 || z > z1) return false
    if (
      ['deck', 'sail', 'lots'].includes(zone.id) &&
      abs(x) + rad > 2.87 - 2.69 * (Math.round(abs(z) / 0.77) / 10) ** 4
    )
      return false
    if (zone.id === 'belly' && abs(x) + rad > 3.32 - 0.021 * z * z) return false
    if (!skipPlayer && !playing && (x - px) ** 2 + (z - pz) ** 2 < (0.26 + rad) ** 2) return false
    for (let j = 0; j < walls.length; j++) {
      const [u, v, w, d] = walls[j],
        X = max(0, abs(x - u) - w),
        Z = max(0, abs(z - v) - d)
      if (X * X + Z * Z < rad * rad) return false
    }
    for (let a of actors) if (a !== ignore && (x - a.x) ** 2 + (z - a.z) ** 2 < (rad + a.r) ** 2) return false
    for (let a of bodies) if (a !== ignore && (x - a.x) ** 2 + (z - a.z) ** 2 < (rad + a.r) ** 2) return false
    return true
  }
  function walk(dx, dz) {
    for (let q of bodies) {
      let rx = q.x - px,
        rz = q.z - pz,
        L = hypot(rx, rz)
      if (L < q.r + 0.32 && rx * dx + rz * dz > 0) {
        let imp = min(0.6, 7 * hypot(dx, dz)) / max(L, 0.001)
        q.vx += (imp * rx) / q.mass
        q.vz += (imp * rz) / q.mass
      }
    }
    if (open(px + dx, pz, 0.26, null, true)) px += dx
    if (open(px, pz + dz, 0.26, null, true)) pz += dz
  }
  function fx(x, z, kind, vol) {
    if (!ac || ac.state !== 'running' || orbit || modal) return
    let loc = ac.createStereoPanner()
    loc.pan.value = sin(atan2(x - px, pz - z) - yaw) * 0.84
    loc.connect(bus.nature)
    let v = vol / (1 + 0.38 * hypot(x - px, z - pz))
    if (kind === 'sand') noise(1120, v, loc, 0.16)
    if (kind === 'wood') {
      tone(122, 0.15, v * 0.52, loc, 67)
      noise(490, v, loc, 0.19)
    }
    if (kind === 'clink') {
      tone(471, 0.19, v, loc, 355)
      noise(1680, v, loc, 0.12)
    }
    if (kind === 'drip') tone(346, 0.23, v, loc, 779)
    if (kind === 'wash') noise(1360, v, loc, 1.3)
    if (kind === 'rustle') noise(2830, v, loc, 0.88)
    setTimeout(() => loc.disconnect(), 1450)
  }
  function advance(dt) {
    clock += dt
    let id = zone.id
    wave = (sin(time * 1.7) * 0.077 + 0.035 * sin(time * 2.7 + 0.3)) * (id === 'sail' ? 0.08 : 1)
    omega += (-8.6 * swing - 1.6 * omega + wave * 5) * dt
    swing += omega * dt
    for (let b of actors) {
      if (!b.path.length) continue
      if (id === 'decree' || (id === 'city' && elapsed > 3 + b.i * 0.12)) {
        b.blend = 0
        b.job = elapsed > 9 || id === 'decree' ? 'pray' : ''
        continue
      }
      b.wait = max(0, b.wait - dt)
      let [tx, tz, stop, angle] = b.path[b.index],
        d = hypot(tx - b.x, tz - b.z),
        a = atan2(tx - b.x, tz - b.z)
      if (d < 0.025 && !b.wait) {
        b.stopAngle = angle ?? a
        b.wait = stop
        b.index = (b.index + 1) % b.path.length
      }
      let da = (b.wait ? b.stopAngle : a) - b.a
      b.a += cl(atan2(sin(da), cos(da)), -dt * 3.4, dt * 3.4)
      let amount = b.wait ? 0 : min(b.speed * dt, d) * cl(cos(a - b.a) * 1.5)
      let x = b.x + sin(a) * amount,
        z = b.z + cos(a) * amount
      // When a visitor stands in the lane, try a short step around their footprint.
      if (!playing && amount > 0 && hypot(px - x, pz - z) < b.r + 0.43) {
        let side = (px - b.x) * cos(a) - (pz - b.z) * sin(a) > 0 ? -1 : 1
        for (let sign of [side, -side]) {
          let A = a + sign * 1.08,
            u = b.x + sin(A) * amount,
            v = b.z + cos(A) * amount
          if (open(u, v, b.r, b) && hypot(tx - u, tz - v) < d) {
            x = u
            z = v
            b.a += cl(A - b.a, -0.08, 0.08)
            break
          }
        }
      }
      if (open(x, z, b.r, b)) {
        let stride = cast[b.i].height * 0.52
        if (floor((b.walked + amount) / stride) > floor(b.walked / stride))
          fx(b.x, b.z, id === 'deck' ? 'wood' : 'sand', 0.075)
        b.x = x
        b.z = z
        b.walked += amount
      } else amount = 0
      b.blend = mix(b.blend, amount > 0.00001 ? 1 : 0, cl(12 * dt))
    }
    for (let b of bodies) {
      const drag = Math.exp(-(b.type === 'roll' ? 0.93 : 1.75) * dt)
      b.vx =
        (b.vx + Math.sign(wave) * max(0, abs(wave) - (b.type === 'roll' ? 0.009 : 0.029)) * dt * 16) * drag
      b.vz = (b.vz + 0.6 * cos(time * 1.45) * dt) * drag
      for (let axis of ['x', 'z']) {
        let key = 'v' + axis,
          dx = axis === 'x' ? b.vx * dt : 0,
          dz = axis === 'z' ? b.vz * dt : 0
        if (open(b.x + dx, b.z + dz, b.r, b)) {
          b.x += dx
          b.z += dz
          if (b.type === 'roll') b.angle -= dx / b.r
        } else {
          if (abs(b[key]) > 0.26 && clock > hitTime) {
            fx(b.x, b.z, b.type === 'jar' ? 'clink' : 'wood', 0.27)
            hitTime = clock + 0.14
          }
          for (const other of bodies) {
            if (b === other || hypot(b.x + dx - other.x, b.z + dz - other.z) >= b.r + other.r) continue
            const toward = (b[key] - other[key]) * (other[axis] - b[axis])
            if (toward > 0) other[key] += (1.26 * b.mass * (b[key] - other[key])) / (b.mass + other.mass)
          }
          b[key] *= -0.33
        }
      }
    }
    if (floor(clock / 2.6) !== floor((clock - dt) / 2.6)) {
      if (id === 'belly' || id === 'hold') fx(-1.3, 0.8, 'drip', 0.115)
      if (id === 'beach') fx(-3, -6, 'wash', 0.35)
      if (id === 'shelter' || id === 'vine') fx(0, -2, 'rustle', 0.148)
      if (id === 'port') {
        fx(-4, 1, 'clink', 0.11)
        fx(-10, 14, 'wood', 0.15)
      }
      if (id === 'city') fx(-6, 9, 'drip', 0.19)
    }
  }
  function clear() {
    actors = []
    walls = []
    scenery = []
    bodies = []
    zone = null
  }
  function enter(s, resume) {
    clear()
    zone = s
    clock = debt = wave = omega = swing = hitTime = 0
    setup[K.areas[s.id] || s.id]?.()
    if (!playing && resume && state().cargo?.stage === s.id) {
      for (const [j, obj] of bodies.entries()) {
        const c = state().cargo.items[j]
        if (c && open(c[0], c[1], obj.r, obj, true)) {
          ;[obj.x, obj.z, obj.vx, obj.vz, obj.angle] = c
        }
      }
    }
    if (!playing && resume) placeObserver()
  }
  function placeObserver() {
    if (!open(px, pz, 0.26, null, true)) {
      let found = false
      for (let d = 0.12; d < 3 && !found; d += 0.12)
        for (let i = 0; i < 24; i++) {
          let x = px + cos((T * i) / 24) * d,
            z = pz + sin((T * i) / 24) * d
          if (open(x, z, 0.26, null, true)) {
            px = x
            pz = z
            found = true
            break
          }
        }
      if (!found) [px, pz] = s.spawn
    }
  }
  function step(dt) {
    debt += min(0.13, dt)
    while (debt >= 1 / 60) {
      advance(1 / 60)
      debt -= 1 / 60
    }
  }
  let sim = {
    enter,
    placeObserver,
    cargo: () => ({ stage: zone?.id, items: bodies.map((b) => [b.x, b.z, b.vx, b.vz, b.angle]) }),
    clear,
    step,
    walk,
    free: (x, z) => open(x, z, 0.26, null, true),
    model,
    debug: () => ({ actors, bodies, walls, open }),
  }
  for (let s of scripts.jonah) s.simulation = sim
  function drawProps() {
    for (let fn of scenery) fn()
    for (let b of actors) {
      if (b.job === 'flock') {
        animal(b.x, b.z, b.a, 0, 0.56, b.blend > 0.35)
        continue
      }
      const action = b.job
      let y = ['deck', 'sail', 'lots'].includes(zone.id) ? byId.deck.height(b.x, b.z) : 0
      figure(
        b.x,
        y,
        b.z,
        b.a,
        b.i,
        action,
        b.walked,
        b.blend,
        b.phase || 0,
        (zone.id === 'decree' && (elapsed > 5.7 || ![19, 26, 32, 33].includes(b.i))) ||
          (zone.id === 'city' && elapsed > 7.23 + b.i * 0.194 && ![19, 26, 32, 33].includes(b.i)),
      )
    }
    for (let b of bodies) {
      if (b.type === 'jar') jar(b.x, 0, b.z, 0.65)
      else if (b.type === 'roll') {
        for (let j = 0; j < 10; j++) {
          let a = (j * T) / 10 + b.angle
          B(
            b.x + 0.155 * cos(a),
            0.204 + 0.155 * sin(a),
            b.z,
            0.083,
            0.117,
            0.469,
            j % 2 ? oak : wood,
            0,
            0,
            a,
          )
        }
      } else crate(b.x, zone.height?.(b.x, b.z) || 0, b.z, 0.407)
    }
  }
  // Reusable details. All solid props register their footprint on scene entry.
  function basket(x, y, z, k = 1, produce = gold) {
    for (let j = 0; j < 6; j++)
      B(
        x,
        y + k * (0.045 + j * 0.088),
        z,
        k * (0.61 + j * 0.03),
        0.088 * k,
        k * (0.61 + j * 0.03),
        j % 2 ? rope : oak,
      )
    B(x, y + 0.537 * k, z, 0.63 * k, 0.023, 0.63 * k, dark)
    for (let i = 0; i < 15; i++)
      B(
        x + ((i % 4) - 1.5) * 0.156 * k,
        y + (0.562 + r(i) * 0.07) * k,
        z + (floor(i / 4) - 1.5) * 0.153 * k,
        0.132 * k,
        0.126 * k,
        0.138 * k,
        i % 3 ? produce : produce - 0x160b08,
        i,
      )
  }
  function net(x, y, z, w = 1.8) {
    for (let i = 0; i <= 12; i++) {
      let q = i / 12
      B(x + w * (q - 0.5), y + 0.022, z, 0.019, 0.021, w * 0.64, rope)
      B(x, y + 0.024, z + w * (q - 0.5) * 0.64, w, 0.02, 0.018, rope)
      if (i % 3 === 0) B(x + w * (q - 0.5), y + 0.055, z + w * 0.31, 0.094, 0.084, 0.093, wood)
    }
  }
  function fish(x, y, z, k, a = 0) {
    group(
      x,
      y,
      z,
      a,
      () => {
        B(0, 0, 0, 0.135, 0.138, 0.42, 0x6da1a1)
        B(0, 0.039, 0.037, 0.113, 0.087, 0.397, 0x446777)
        B(0, 0, -0.237, 0.073, 0.08, 0.105, 0x9db7a1)
        B(0, 0, -0.312, 0.186, 0.06, 0.073, 0x57838a)
        B(0.024, 0.077, 0.131, 0.034, 0.021, 0.039, dark)
      },
      k,
    )
  }
  function booth(x, z, c, kind) {
    prop(x, z, 3.54, 2.31, () => {
      for (let s of eachSide) for (let v of eachSide) B(x + s * 1.63, 1.3, z + v, 0.107, 2.6, 0.105, wood)
      for (let i = -5; i <= 5; i++)
        B(
          x + i * 0.34,
          2.6 + 0.074 * sin(time * 1.6 + i * 0.71),
          z,
          0.355,
          0.083,
          2.51,
          i % 3 ? c : white,
          0,
          -0.119,
        )
      for (let i = -5; i <= 5; i++)
        B(
          x + i * 0.34,
          2.27 + 0.06 * sin(time * 1.6 + i * 0.71),
          z - 1.18,
          0.349,
          0.34,
          0.086,
          i % 3 ? c : white,
        )
      for (let j = 0; j < 4; j++) B(x, 0.18 + j * 0.18, z - 0.71, 3.13, 0.174, 0.79, j % 2 ? oak : wood)
      B(x, 0.863, z - 0.71, 3.22, 0.16, 1.04, rope)
      if (kind === 0)
        for (let i = 0; i < 3; i++)
          basket(x + i - 1, 0.949, z - 0.71, 0.94, [0xd74633, 0xe6b433, 0x9db548][i])
      if (kind === 1) {
        net(x, 0.947, z - 0.7, 1.52)
        for (let i = 0; i < 7; i++) fish(x + (i - 3) * 0.365, 1.05, z - 0.7, 1.22, i % 2 ? 0.32 : -0.24)
      }
      if (kind === 2) for (let j = 0; j < 5; j++) jar(x + (j - 2) * 0.61, 0.948, z - 0.7, 0.56 + r(j) * 0.42)
      const fast = zone.id === 'decree' || (zone.id === 'city' && elapsed > 9)
      if (fast) B(x, 1.35, z - 0.71, 3.2, 0.09, 1.14, 0x84613e)
      figure(
        x,
        0,
        z + 0.46,
        PI,
        kind === 0 ? 8 : kind === 1 ? 9 : 5,
        fast ? 'pray' : time % 6 < 3 ? 'repair' : 'tell',
        0,
        0,
        0,
        fast,
      )
    })
  }
  function stone(x, z, k = 1) {
    prop(x, z, k * 1.37, k, () => {
      for (let j = 0; j < 4; j++)
        B(
          x + j * 0.045,
          0.082 * k + j * 0.15 * k,
          z,
          (1.33 - j * 0.219) * k,
          0.19 * k,
          (1 - j * 0.158) * k,
          [0x976a50, 0xb68765, 0xc99672, 0xd5a275][j],
        )
    })
  }
  function bush(x, z, k = 1, c = leaf) {
    for (let j = 0; j < 9; j++) {
      let a = j * 2.4,
        v = k * (0.25 + r(j) * 0.42)
      line(x, 0, z, x + cos(a) * v, 0.58 * v + 0.083 * sin(time * 2 + j), z + sin(a) * v, 0.082 * k, c)
      if (j % 3 === 1) B(x + 0.52 * k * cos(a), v, z + 0.45 * k * sin(a), 0.126, 0.097, 0.128, 0xffc763)
    }
  }
  function pack(x, z, type, k = 1) {
    prop(x, z, k, k, () => {
      if (type === 'jar') jar(x, 0, z, k)
      else if (type === 'basket') basket(x, 0, z, k)
      else crate(x, 0, z, k)
    })
  }
  function tree(x, z, k = 1) {
    prop(x + 0.08, z, 0.59 * k, 0.54 * k, () => palm(x, z, k))
  }
  function tracks(z0, length, w) {
    for (let j = 0; j < length; j++)
      for (let i = -w; i <= w; i++)
        B(
          i * 0.81,
          0.003,
          z0 + j * 0.56,
          0.786,
          0.021,
          0.533,
          [0xd1a678, 0xcfa474, 0xd8ad7b, 0xe8c08f][floor(r(i + j * 37) * 4)],
        )
  }
  const setup = {}
  Object.assign(byId.port, {
    bounds: [-12.87, 12.87, -7.42, 30.75],
    spawn: [-0.66, 26.34, 0.06],
    height: (x, z) =>
      abs(x - 9.99) < 1.04 && z > 13.97 && z < 22.26
        ? cl((22.26 - z) / 4.97) * 1.652
        : abs(x) < 1.07 && z < -5.8
          ? 0.094
          : 0,
  })
  byId.port.shots[0][2] = [-10, 7.8, 14, 0, 1.8, -7]
  byId.port.shots[0][3] = [1, 4, 8, 0, 1, -7]
  byId.port.notes.push(
    [
      -6.4,
      5.25,
      'Рыбацкий прилавок',
      '1:3',
      'В Иоппии Иона находит судно. Рыба, сеть и прилавки помогают представить портовый быт. О них в рассказе не говорится.',
    ],
    [
      6.4,
      5.25,
      'Плоды в корзинах',
      '1:3',
      'Путь Ионы начинается с обычных дел. Понаблюдайте за торговцами и за тем, как носильщики готовятся к отплытию.',
    ],
    [
      -10,
      -4,
      'Подъёмная снасть',
      '1:5',
      'На причале груз бережно поднимают на судно. Во время бури его придётся бросать за борт.',
    ],
    [
      10,
      10,
      'Гончарная лавка',
      '1:3',
      'Глиняные сосуды здесь показывают один из способов хранения запасов. Состав груза судна Ионы неизвестен.',
    ],
    [
      8,
      -2,
      'Мастерская сетей',
      '1:3',
      'Задержитесь у рамы. Узел за узлом рыбак восстанавливает сеть. Это одна из бытовых сцен реконструкции.',
    ],
  )
  function fabric(x, y, z, w, d, c) {
    for (let i = 0; i < 14; i++) {
      let m = i / 13
      B(
        x + w * (m - 0.5),
        y - 0.26 * sin(PI * m) + 0.044 * sin(i * 0.7 + time * 2.7),
        z,
        w / 13 + 0.012,
        0.045,
        d,
        i % 5 === 0 ? white : c,
        0,
        0.06,
      )
    }
  }
  function block(x, z, w, h, color) {
    prop(x, z, w, 4, () => {
      B(x, h / 2, z, w, h, 4, color)
      B(x, h, z, w + 0.14, 0.21, 4.14, lightStone)
      for (let s of eachSide) {
        B(x + w * 0.48 * s, h + 0.23, z, 0.16, 0.41, 4, color)
        for (let l of eachSide) {
          let xx = x + 0.321 * w * s,
            zz = z + 2.03 * l
          B(xx, h * 0.68, zz, 0.57, 0.83, 0.079, dark)
          for (let j = -1; j < 2; j++) B(xx + j * 0.17, h * 0.68, zz + 0.05 * l, 0.045, 0.84, 0.062, oak)
          B(xx, h * 0.68 - 0.43, zz, 0.74, 0.116, 0.22, lightStone)
        }
        let edge = x + (w * 0.5 + 0.02) * s
        B(edge, 1, z, 0.06, 2, 1.08, dark)
        for (let j = 0; j < 6; j++)
          B(edge + 0.031 * s, 0.95, z - 0.44 + j * 0.175, 0.06, 1.9, 0.156, j % 2 ? oak : wood)
        B(edge, 2, z, 0.36, 0.19, 1.45, oak)
        for (let j = 0; j < 9; j++) B(edge, h - 0.19, z - 1.83 + j * 0.453, 0.27, 0.12, 0.124, wood)
        B(x, 0.156, z + s * 2.03, w, 0.32, 0.13, lightStone)
      }
      for (let i = 0; i < 4; i++) jar(x + 0.71, h + 0.11, z - 1.2 + i * 0.64, 0.57 + 0.15 * r(i))
    })
  }
  function quarter() {
    for (let side of eachSide) {
      for (let i = 0; i < 3; i++)
        block(side * 15.51, 20.2 + i * 4.77, 4.4, 4.7 + r(i + side) * 2, side < 0 ? sand : lightStone)
      block(side * 8.46, 31.28, 5.17, 4.1, sand)
    }
    block(-5.4, 20.14, 5.07, 4.4, 0xc58a5b)
    block(6.6, 17.91, 4.45, 3.8, 0xe6b984)
    block(4.5, 23.72, 4.39, 4.29, 0xf1bc6e)
    for (let j = 0; j < 7; j++) house((j - 3) * 4.52, 33.15, 1.15, 4 + r(j) * 3)
    fabric(-0.33, 3.61, 20, 5.41, 2.38, 0xc06034)
    for (let q of eachSide) line(-3.45, 3.81, 20 + q, 2.79, 3.67, 20 + q, 0.056, rope)
    prop(-7.1, 25.08, 2.11, 2.07, () => well(-7.1, 25.08))
    citizen(13, -5.3, 25.06, 0.03, 'water')
    citizen(20, -3.71, 23.14, -1.43, 'tell')
    citizen(
      23,
      -3.6,
      28,
      PI / 2,
      '',
      [
        [3.71, 28, 0.8, -1.25],
        [-3.61, 28, 1, 1.58],
      ],
      1.78,
    )
    const goat = citizen(
      31,
      11.94,
      18.5,
      0,
      'flock',
      [
        [11.94, 25.4, 1.1, PI],
        [11.94, 18.5, 2.2, 0],
      ],
      0.73,
    )
    goat.r = 0.61
    citizen(32, 8.52, 23.09, 2.44, 'tell')
    tree(-12.17, 24.2, 0.95)
    // A roof terrace reached from the north via a staircase, with parapets.
    for (let side of eachSide)
      prop(9.99 + side * 1.04, 18.1, 0.14, 8.24, () => {
        B(9.99 + side * 1.04, 1.01, 15.57, 0.14, 2.02, 3.2, sand)
        for (let j = 0; j < 14; j++)
          B(
            9.99 + side * 1.04,
            0.33 + j * 0.059,
            22.07 - 0.355 * j,
            0.15,
            0.68 + j * 0.118,
            0.354,
            lightStone,
          )
      })
    prop(9.99, 13.97, 2.22, 0.19, () => B(9.99, 1, 13.97, 2.22, 2, 0.19, sand))
    scenery.push(() => {
      for (let j = 0; j < 14; j++)
        B(
          9.99,
          0.059 * (j + 1),
          22.07 - 0.355 * j,
          1.99,
          0.118 * (j + 1),
          0.355,
          j % 3 ? 0xbc805a : lightStone,
        )
      B(9.99, 0.826, 15.62, 1.99, 1.652, 3.31, 0xb87e59)
    })
    // An open timber storage shed.
    prop(-10.65, 19.05, 4.38, 0.26, () => {
      B(-10.65, 1.4, 19.05, 4.38, 2.8, 0.26, 0xcd905c)
      for (let j = 0; j < 11; j++) B(-12.61 + j * 0.39, 2.8, 20.8, 0.381, 0.13, 3.77, oak)
    })
    for (let s of eachSide) {
      prop(-10.65 + s * 2, 22.52, 0.213, 0.213, () => B(-10.65 + s * 2, 1.4, 22.52, 0.213, 2.8, 0.213, wood))
      for (let j = 0; j < 3; j++) pack(-10.65 + s * 1.32, 19.65 + j * 0.82, j === 1 ? 'jar' : 'crate', 0.74)
    }
    citizen(33, -10.65, 19.8, 0, 'repair')
    for (let j = 0; j < 5; j++) pack(2.06 + j * 0.54, 26.31, 'jar', 0.58)
    for (let i = 0; i < 4; i++) pack(-12.26 + i * 0.6, 26.35, 'basket', 0.56)
  }
  function gulls() {
    for (let j = 0; j < 5; j++) {
      const u = (time * 0.061 + j * 0.21) % 1,
        flight = sin(PI * cl((u - 0.22) / 0.78))
      let x = -6.66 + j * 0.52 + flight * 5.2,
        z = 19.17 - flight * 10
      if (u < 0.22) {
        B(x, 4.69, z, 0.22, 0.21, 0.51, white)
        B(x, 4.82, z - 0.2, 0.17, 0.19, 0.16, white)
        B(x, 4.8, z - 0.34, 0.075, 0.05, 0.17, gold)
      } else bird(x, 4.69 + 5.73 * flight, z, white, 0.71)
    }
  }

  setup.port = () => {
    quarter()
    booth(-6.4, 6, 0x297488, 1)
    booth(6.4, 6, 0xae4134, 0)
    booth(10, 11, 0x8c4b38, 2)
    for (let s of eachSide) {
      tree(s * 12, 2, 1.14)
      tree(s * 4.6, 14, 0.9)
      for (let j = 0; j < 4; j++)
        prop(s * 15, -3 + j * 5.61, 4.14, 4, () => house(s * 15, -3 + j * 5.61, 1.03, 4 + r(j) * 3))
      for (let i = 0; i < 5; i++) {
        let x = s * (2.5 + i * 2.88)
        prop(x, -7.46, 0.38, 0.38, () => {
          B(x, 0.44, -7.46, 0.36, 1.34, 0.36, wood)
          B(x, 0.86, -7.46, 0.46, 0.24, 0.46, rope)
        })
      }
    }
    prop(-3, 1, 1.64, 0.95, () => {
      B(-3, 0.84, 1, 1.62, 0.12, 0.92, oak)
      for (let v of eachSide) B(-3 + v * 0.63, 0.42, 1, 0.148, 0.84, 0.68, wood)
      B(-3, 0.927, 1, 0.81, 0.043, 0.55, white)
      for (let j = 0; j < 7; j++)
        B(-3.43 + r(j) * 0.82, 0.964, 0.79 + r(j + 0.6) * 0.41, 0.077, 0.038, 0.077, gold, j)
    })
    citizen(4, -3, 1.98, PI, 'tell')
    if (zone.id === 'port') citizen(0, -2.93, 0.03, 0, 'tell')
    pack(4, -4, 'crate', 1.14)
    pack(5.1, -4.24, 'basket', 0.92)
    pack(3.92, -5.24, 'jar', 1.03)
    prop(-10, -4, 2.1, 2.12, () => {
      B(-10, 2.6, -4, 0.32, 5.2, 0.33, wood)
      line(-10, 5.14, -4, -10, 5.14, -8.7, 0.28, wood)
      line(-10, 2.61, -4, -10, 5.11, -7.88, 0.18, oak)
      let y = 1.29 + 0.79 * sin(time * 0.64)
      line(-10, 5.21, -8, -10, y + 1, -8, 0.057, rope)
      crate(-10, y, -8)
      for (let s of eachSide) line(-10, 5.04, -4, -10 + s, 0.07, -3.24, 0.061, rope)
    })
    citizen(6, -8.33, -4, -1.58, 'brace')
    prop(8, -2, 2.58, 1.65, () => {
      B(8, 0.73, -2, 2.48, 0.14, 1.48, oak)
      net(8, 0.82, -2, 2.27)
      for (let s of eachSide) B(8 + s, 0.35, -2, 0.14, 0.72, 1.31, wood)
    })
    citizen(2, 8, -0.63, PI, 'repair')
    citizen(
      1,
      -1.47,
      11,
      PI,
      'carry',
      [
        [-1.47, -5.16, 1.7, -1.5],
        [-1.47, 11, 2.1, 1.58],
      ],
      1.24,
    )
    citizen(
      3,
      2,
      0,
      0,
      '',
      [
        [2, 11, 2, 0.97],
        [2, -4, 1, -0.4],
      ],
      1.32,
    )
    citizen(
      11,
      3.54,
      10,
      PI,
      'water',
      [
        [3.54, 1, 0.8, 1.57],
        [3.54, 10, 1.1, PI],
      ],
      0.94,
    )
    citizen(
      14,
      -7.4,
      10,
      PI / 2,
      '',
      [
        [-2.8, 10, 0.5, PI],
        [-10, 10, 1, 0],
      ],
      1.84,
    )
    citizen(16, -9, 4, 0, 'tell')
    citizen(15, -9, 5.26, PI, 'tell')
    citizen(
      22,
      9,
      -5,
      PI / 2,
      '',
      [
        [12, -5, 1.2, PI],
        [8, -5, 1.2, PI],
      ],
      1.18,
    )
    pottery()
    for (let i = 0; i < 3; i++) {
      pack(-6.6 + i * 0.91, -4, 'crate', 0.81)
      pack(-7 + i * 0.95, -5, 'jar', 0.85)
    }
    for (let i = 0; i < 4; i++) pack(8.7 + i * 0.96, 3.6, 'basket', 0.79)
  }
  byId.port.notes.push([
    -10.18,
    14.2,
    'Гончарный круг',
    '1:3',
    'За узким входом в мастерскую гончар формует сосуд. Попробуйте найти похожие сосуды на пристани и в трюме.',
  ])
  function pottery() {
    for (let side of eachSide) {
      prop(-9 + side * 2.83, 14, 0.32, 5.1, () => B(-9 + side * 2.83, 1.63, 14, 0.32, 3.26, 5.1, lightStone))
      prop(-9 + side * 1.93, 11.52, 1.86, 0.31, () =>
        B(-9 + side * 1.93, 1.63, 11.52, 1.86, 3.26, 0.31, lightStone),
      )
    }
    prop(-9, 16.42, 5.84, 0.26, () => {
      B(-9, 1.62, 16.42, 5.84, 3.24, 0.26, sand)
      B(-9, 2.964, 11.52, 2.16, 0.64, 0.34, oak)
      for (let i = 0; i < 12; i++) B(-11.82 + i * 0.514, 3.32, 14, 0.491, 0.21, 5.68, wood)
      for (let q = 0; q < 7; q++) {
        B(-11.63, 0.67 + q * 0.34, 14, 0.054, 0.083, 4.81, q === 3 ? blue : oak)
        B(-9, 0.67 + q * 0.34, 16.27, 5.48, 0.083, 0.045, q === 3 ? blue : oak)
      }
      lamp(-11.2, 1.9, 14.22)
      line(-11.2, 3.21, 14.22, -11.2, 2.1, 14.22, 0.024, wood)
      for (let i = 0; i < 4; i++) B(-9, 0.02, 12.42 + i * 0.38, 1.52, 0.045, 0.36, i % 2 ? indigo : rope)
      lamp(-7.58, 2.21, 15.3)
      line(-7.58, 3.24, 15.3, -7.58, 2.4, 15.3, 0.037, rope)
    })
    prop(-7.12, 14.61, 0.91, 2.8, () => {
      for (let j = 0; j < 3; j++) {
        B(-7.12, j * 0.91 + 0.095, 14.61, 0.91, 0.12, 2.8, wood)
        for (let i = 0; i < 3; i++) jar(-7.12, j * 0.91 + 0.16, 13.66 + i * 0.94, 0.75 + 0.07 * j)
      }
      for (let i of eachSide) B(-6.91, 1.25, 14.61 + i * 1.36, 0.135, 2.51, 0.134, wood)
    })
    prop(-10.18, 14.2, 0.96, 0.96, () => {
      B(-10.18, 0.32, 14.2, 0.34, 0.64, 0.34, wood)
      for (let i = 0; i < 6; i++) B(-10.18, 0.65, 14.2, 0.86, 0.093, 0.41, oak, time * 2 + i * 0.524)
      let k = 0.44 + 0.13 * sin(time * 1.3)
      group(-10.18, 0.707, 14.2, time * 2, () => jar(0, 0, 0, k))
    })
    citizen(17, -10.18, 15.22, PI, 'weave')
  }
  function port(t) {
    sun = 0.24
    water = -0.59
    ground(55, 44, 14)
    gulls()
    hills(51, -4)
    tracks(-5.4, 39, 2)
    tracks(16.42, 26, 1)
    for (let i = -28; i <= 28; i++) B(i * 0.762, -0.14, -7.96, 0.749, 0.39, 0.68, 0xb47c56)
    for (let s of eachSide) {
      hull(s * 16, 0.096 * sin(time * 1.41 + s), -16, 0.45 * s, 0.72, 0, false)
      line(s * 2.5, 0.84, -7.46, s * 5.7, 1, -10, 0.06, rope)
      for (let i = 0; i < 6; i++) bush(s * (12.67 + r(i) * 0.67), i * 1.7 + 3, 0.72)
    }
    hull(0, 0, -12, PI / 2, 1, 0, false)
    for (let j = 0; j < 11; j++) B(0, 0.026 + max(0, j - 3) * 0.116, -6 - j * 0.42, 2, 0.14, 0.409, oak)
    for (let i = 0; i < 7; i++)
      bird(-13 + ((time * 1.42 + i * 2.83) % 28), 5 + sin(i + time * 0.62), -14 - i, white, 0.58)
    if (zone.id === 'port') return
    const pay = S((t - 1.76) / 1.52),
      away = cl((t - 5) / 2.54),
      along = cl((t - 7.54) / 10.38)
    const x = -2.93 * (1 - away),
      z = 0.03 - 9.87 * along
    const y = cl((-z - 7.15) * 0.29, 0, 0.81) + (z < -5.8 ? 0.098 : 0)
    figure(
      x,
      y,
      z,
      PI * 0.5 * (S((t - 4.53) / 0.54) + S((t - 7.23) / 0.53)),
      0,
      t < 4.8 ? 'pay' : '',
      away * 2.93 + along * 9.87,
      t > 5 && t < 17.92 ? 1 : 0,
    )
    if (t < 5)
      for (let j = 0; j < 4; j++)
        B(-2.87 + 0.047 * j, 1.064 + 0.066 * sin(pay * PI), 0.46 + pay * 0.58, 0.07, 0.036, 0.064, gold, j)
  }
  byId.deck.ceiling = 2.12
  byId.deck.height = (x, z) => 0.66 * (Math.round(abs(z) / 0.77) / 10) ** 4
  byId.deck.notes.push(
    [
      1.98,
      -3,
      'Крепление клади',
      '1:5',
      'Сравните привязанный ящик с тем, который уносит за борт. Моряки надеялись облегчить корабль.',
    ],
    [
      -1.65,
      4,
      'Бухта каната',
      '1:4',
      'Взгляните вверх вдоль мачты. Парус под порывами ветра передаёт усилие на снасти и корпус.',
    ],
  )
  function nautical(t, id) {
    let calm = zone.id === 'sail'
    if (calm) {
      let z0 = 14 + min(42, clock * 1.95)
      B(0, -1.69, z0 + 4, 72, 2.1, 14, sand)
      for (let j = -7; j <= 7; j++) {
        house(j * 4.5, z0 + 3 + r(j) * 2, 1.08, 3 + 3 * r(j + 9))
        if (j % 2) palm(j * 4.5, z0, 1.06 + r(j) * 0.25, -0.68)
      }
      for (let j = 0; j < 7; j++)
        bird(14 - ((time * 1.1 + j * 2.7) % 27), 5 + sin(time + j), z0 - 6 + j, white, 0.66)
    }
    for (let s of eachSide) {
      // A steering oar turns about its support. Rigging flexes in the gusts.
      const z = 5.81 + 0.4 * sin(1.34 * time + s)
      line(s * 1.36, 1.18, 4.84, s * 3.89, -1.85, z + 1, 0.112, oak)
      line(s * 3.15, -0.98, 4.84 + (z - 3.84) * 0.7, s * 3.89, -1.85, z + 1, 0.33, wood)
      B(s * 2.31, 0.68, 5.51, 0.21, 0.9, 0.22, wood)
      for (let l = 0; l < 4; l++) B(s * 2.31, 0.84 + 0.061 * l, 5.51, 0.254, 0.045, 0.268, rope)
      let ox = s * 2.86,
        oy = 0.82,
        oz = 2.22
      for (let j = 1; j <= 9; j++) {
        let q = j / 9,
          x = s * (2.86 * (1 - q) + 0.091 * sin(PI * q) * weather * sin(4 * time)),
          y = 0.82 + q * 6.32,
          z = 2.22 - q * 3.22
        line(ox, oy, oz, x, y, z, 0.041, rope)
        ox = x
        oy = y
        oz = z
      }
      for (let j = 0; j < 10; j++) B(s * 2.86, 0.288 + 0.033 * j, 2.22, 0.19, 0.021, 0.17, rope)
      line(0, 6.12, -1, s * 2.86, 0.62, -2.61, 0.045, rope)
      for (let j = 0; j < 11; j++) {
        let z = -4.5 + j * 0.87
        B(
          s * (3.12 - 2.69 * (abs(z) / 7.7) ** 4 - 0.095),
          0.62 + 0.66 * (abs(z) / 7.7) ** 4,
          z,
          0.084,
          0.085,
          0.081,
          0x563529,
        )
        if (weather > 0.1) {
          let q = (time * 0.49 + r(j)) % 1
          B(
            s * (2.39 - q * 0.83),
            byId.deck.height(0, z) + 0.018,
            z,
            0.35 + 0.42 * q,
            0.016,
            0.055 + q * 0.17,
            0x677076,
            0,
            0,
            0,
            0,
          )
        }
      }
    }
    for (let j = 0; j < 9; j++) {
      B(0, 0.775 + j * 0.038, -1, 0.337, 0.029, 0.337, rope)
      B(-2 + 0.16 * (j % 3), 0.06 + j * 0.076, 2.439, 0.49, 0.038, 0.036, oak)
    }
    if (id === 'deck') {
      actors[2].job = calm ? 'row' : sin(time * 1.42) > 0.5 ? 'call' : 'row'
      actors[2].a = 0.13
      if (calm) {
        actors[0].job = 'repair'
        actors[1].job = 'brace'
      }
    }
  }

  setup.lots = () => setup.deck()
  setup.deck = () => {
    solid(0, -1, 0.49, 0.5)
    solid(-2, 2, 0.97, 0.97)
    solid(-2, 3, 0.71, 0.71)
    solid(2, -3, 0.97, 0.97)
    solid(0, -4, 2.02, 2.14)
    solid(-1.65, 4, 1.29, 1.26)
    solid(-2.61, -2, 0.52, 0.52)
    solid(2.6, 1.9, 0.52, 0.52)
    for (let side of eachSide) solid(2.31 * side, 5.51, 0.33, 0.41)
    if (zone.id === 'lots') {
      solid(0, 0.14, 0.81, 0.94)
      for (let side of eachSide) solid(2 * side, 1, 0.98, 1.05)
      return
    }

    citizen(2, -1.96, 0.18, -PI / 2).r = 0.74
    citizen(7, 1.95, 0.36, PI / 2).r = 0.74
    citizen(4, 1.65, 4.42, PI, 'call')
    citizen(
      9,
      -0.85,
      0.99,
      0,
      '',
      [
        [-0.85, 2.77, 0.46, 2.4],
        [-0.85, 0.99, 0.6, 0.35],
      ],
      1.72,
    )
    if (zone.id === 'sail') citizen(0, -1.83, -2.82, 0.33, '')
    loose(0.98, 2.91, 0.307, 'box')
  }
  function squall(t, id) {
    weather =
      id === 'still'
        ? 1 - S((t - 4.27) / 0.64)
        : zone.id === 'sail'
          ? 0.03
          : id === 'deck' && playing
            ? S(t / 8)
            : 1
    night = 0.39 * weather
    water = -1.52 + 0.198 * sin(time * 2) * weather
    roll = wave * (0.18 + 0.82 * weather)
    fog = 63 - weather * 28
    hull(0, 0, 0, 0, 1, weather)
    nautical(t, id)
    for (let s of eachSide) {
      if (s > 0)
        for (let j = 0; j < 3; j++)
          line(2 * s - 0.35 + j * 0.36, 0.91, -3.43, 2 * s - 0.35 + j * 0.36, 0.91, -2.57, 0.039, rope)
      if (weather > 0.1)
        for (let i = 0; i < 52; i++) {
          let v = (time * 0.88 + r(i)) % 1,
            x = s * (3.25 + v * 1.6),
            z = r(i + 87) * 10 - 5
          let h = -1.24 + sin(PI * v) * (1.36 + r(i + 0.33) * 1.48)
          B(x, h, z, 0.064, 0.125, 0.061, 0xb4e3ea, 0, 0, -s * 0.44)
        }
    }
    if (weather > 0.1 && time % 8 > 1.91 && time % 8 < 2.32)
      for (let j = 0; j < 8; j++) {
        let p = (n) => [7 + r(n) * 2.12, 14 - 1.82 * n, -19]
        line(...p(j), ...p(j + 1), 0.093, white, 1)
      }
    if (id === 'deck' && (zone.id === 'sail' || t < 7.2)) {
      if (zone.id !== 'sail') {
        actors[0].job = 'brace'
        actors[1].job = 'call'
      }
    } else if (id === 'deck') {
      for (let b of actors.slice(0, 2)) {
        let sign = Math.sign(b.x),
          v = (clock + (sign > 0 ? 2.77 : 0)) % 6
        let q = S((v - 1.02) / 0.61)
        b.job = v < 1.63 ? 'throw' : v < 2.56 ? 'brace' : v < 4.4 ? (sign > 0 ? 'call' : 'pray') : 'lift'
        b.a = sign * (PI / 2 + PI * (S((v - 2.28) / 1.07) - S((v - 4.92) / 1.08)))
        // The next load is raised at the inboard side of the sailor.
        b.phase = v > 4.4 ? -0.76 * (1 - S((v - 4.4) / 0.55)) : q
        if (v >= 1.63 && v < 2.94) {
          let u = v - 1.63,
            x = b.x + sign * (0.68 + 2.71 * u),
            h = 1.18 + u * 2.28 - 4.905 * u * u
          if (h > water) crate(x, h, b.z, 0.49)
          else if (h > water - 1.1) {
            for (let j = 0; j < 16; j++)
              B(x + sin(j) * 0.54, water + r(j) * 0.81, b.z + cos(j) * 0.5, 0.1, 0.15, 0.1, white)
            if (!b.splash) {
              b.splash = true
              fx(x, b.z, 'wash', 0.61)
            }
          }
        }
        if (v > 3) b.splash = false
      }
    } else if (id === 'lots') {
      figure(0, 0, 0.14, 0, 0, 'tell')
      for (let s of eachSide) {
        let move = S((t - 49.5) / 1.32),
          m = 1.1 + move * 0.9
        figure(
          s * m,
          0,
          1,
          (s * PI) / 2 + (1 - move) * PI,
          s + 3,
          t > 50 ? 'row' : 'tell',
          move,
          move > 0 && move < 1 ? 1 : 0,
        )
        if (t > 50) {
          let h = 1.04 + 0.13 * sin(time * 2.65)
          line(
            s * (2.33 + 0.18 * cos(time * 2.65)),
            h,
            1,
            s * 5.1,
            -1.1,
            1 + sin(time * 2.65) * 1.52,
            0.11,
            oak,
          )
        }
        for (let j = 0; j < 3; j++) {
          let u = cl((t - j * 0.38 - 1.31) / 0.61),
            h = 1.06 + 0.035 + u * 0.76 - 1.82 * u * u
          let bounce = max(0, t - j * 0.38 - 1.92)
          B(
            s * (1.04 - 0.91 * u),
            h + 0.11 * abs(sin(bounce * 13)) * Math.exp(-bounce * 6),
            1 + j * 0.16,
            0.088,
            0.09,
            0.13,
            j < 2 ? white : dark,
            u * 5,
          )
        }
      }
    } else {
      let u = cl((t - 2.95) / 1.48)
      if (u < 1)
        figure(1.95 + 3.26 * u, 0.64 * S((t - 1.6) / 1.35) + u * 3.06 - u * u * 6.92, 1, PI / 2, 0, 'brace')
      for (let s of eachSide) figure(1.92, 0, 1 + s * 0.87, PI / 2, 3 + s, t < 5 ? 'brace' : 'pray')
      if (u > 0.78 && t < 5.24)
        for (let j = 0; j < 48; j++) {
          let q = cl((t - 4.1 - r(j) * 0.27) / 0.81)
          B(
            4.83 + q * 1.43 * sin(j),
            water + sin(PI * q) * r(j + 0.12) * 1.79,
            1 + 1.6 * q * cos(j),
            0.114,
            0.176,
            0.129,
            white,
          )
        }
    }
  }
  byId.hold.notes.push(
    [
      -1.85,
      -3.16,
      'Закреплённый груз',
      '1:5',
      'Поднимите взгляд к балкам и послушайте, как дождь звучит под палубой. Рядом с грузом спит Иона.',
    ],
    [
      1.77,
      0,
      'Сосуды в трюме',
      '1:6',
      'Вскоре начальник корабля спустится сюда. Прочитайте, с какой просьбой он разбудит Иону.',
    ],
  )
  byId.hold.bounds = [-2.35, 2.35, -4.89, 4.96]
  setup.hold = () => {
    for (let s of eachSide) {
      for (let i = 0; i < 3; i++) solid(s * 2.3, 3 - i * 3, 0.98, 1)
      for (let j of [-2, 2]) solid(1.92 * s, j * s, 0.87, 0.39)
    }
    solid(0.48, -3.24, 1.07, 2.11)
    solid(-1.47, 4.34, 1.26, 1.33)
    solid(2.11, 4.42, 0.89, 0.68)
    solid(-1.9, -4.62, 1.66, 0.84)
    for (let s of eachSide) for (let n = 0; n < 5; n++) solid(2.39 * s, 4.82 - 2.27 * n, 0.48, 0.17)
    loose(0.9, 1, 0.25, 'jar')
    loose(-1.21, 0.38, 0.303, 'roll')
  }
  function hold(t, id) {
    inside = 1
    weather = 0.77
    roll = wave * 0.75
    room(6, 11.3)
    for (let s of eachSide) {
      for (let n = 0; n < 5; n++) {
        const z = 4.82 - 2.27 * n
        B(s * 2.38, 1.07, z, 0.234, 2.17, 0.113, wood, 0.04 * s, 0, -0.19 * s)
        line(s * 2.65, 1.68, z, s * 1.84, 2.77, z, 0.169, oak)
      }
      if (s > 0)
        for (let i = 0; i < 7; i++)
          B(s * (1.98 + i * 0.105), 0.943, -3, 0.107, 0.18, 0.72, i % 2 ? white : clay)
    }
    for (let i = 0; i < 13; i++)
      B(2.11, 0.16 + i * 0.081, 4.42, 0.823, 0.076, 0.582, i % 4 === 0 ? 0xc38652 : 0x73684f)
    basket(2.11, 1.176, 4.42, 0.68, 0xb98542)
    jar(-2.28, 0, -4.59, 1.11)
    jar(-1.47, 0, -4.7, 0.86)
    for (let k = 0; k < 8; k++)
      line(-2.8, 2.29, -3.78 + k * 0.035, -1.22, 2.36, -4.84 + k * 0.045, 0.026, rope)

    fog = 16
    for (let j = 0; j < 12; j++) B(0, 0.124 + j * 0.239, -5.51, 5.61, 0.217, 0.092, j % 2 ? wood : 0x784327)
    for (let s of eachSide) {
      line(0, 2.57, -5.395, s * 2.7, 0.54, -5.395, 0.169, dark)
      for (let i = 0; i < 3; i++) {
        let z = 3 - i * 3
        crate(s * 2.29, 0, z)
        if (s < 0) crate(s * 2.29, 0.851, z, 0.67)
        else if (i !== 2) jar(s * 2.29, 0.853, z, 0.9)
        for (let j of [-1, 1]) line(s * 1.83, 0.03, z + 0.32 * j, s * 1.83, 0.87, z - 0.32 * j, 0.049, rope)
      }
      let x = s * 1.88 + sin(swing) * 0.71,
        h = 2.69 - cos(swing) * 0.71
      lamp(x, h, s * 2)
      line(s * 1.88, 2.82, s * 2, x, h + 0.19, s * 2, 0.031, rope)
      for (let j = 0; j < 6; j++) B(s * 2.69, 1.3, -4.86 + j * 1.88, 0.161, 2.61, 0.14, wood)
    }
    for (let s of eachSide) line(-1.48 + s * 0.45, 0.09, 3.83, -1.48 + s * 0.45, 2.86, 4.85, 0.13, oak)
    for (let i = 0; i < 9; i++) B(-1.48, 0.24 + i * 0.31, 3.86 + i * 0.114, 1.02, 0.083, 0.15, rope)
    for (let i = 0; i < 18; i++)
      B(
        -1.84 + r(i) * 0.83,
        2.57 - ((time * 2.21 + i * 0.45) % 2.5),
        4 + r(i + 0.8),
        0.025,
        0.112,
        0.025,
        0x6393ad,
        0,
        0,
        0,
        1,
      )
    sleeper(id === 'wake' ? t : 0)
    if (id === 'wake') {
      let d = min(4.29, t * 1.06)
      figure(
        -0.577,
        0,
        1.5 - d,
        PI - S((t - 3.54) / 0.84) * 1.5,
        4,
        d >= 4.29 ? 'tell' : '',
        d,
        d < 4.29 ? 1 : 0,
      )
    }
  }
  function deep(t) {
    inside = tint = 1
    fog = 38
    night = 0.72
    let v = S((t - 4) / 11)
    lights.push(-4, 3.8, 3, 1, 6, -5)
    const glide = 20 - 25 * v,
      top = -3 + 3.42 * v
    whale(glide, top, 0, 1.16)
    for (let i = 0; i < 17; i++) {
      let h = r(i) * 1.9
      B(
        glide - 7.02 + r(i + 0.48) * 1.24,
        top + h + sin(time + i) * 0.22,
        1.4 * sin(i),
        0.041,
        0.062,
        0.047,
        0x68a1bc,
        0,
        0,
        0,
        1,
      )
    }
    if (v < 0.52) {
      let y = max(-0.54, 5.61 - t * 0.68)
      figure(0, y, 0, 0.8 + 0.19 * sin(time), 0, 'brace')
      for (let j = 0; j < 12; j++)
        B(
          -0.14 - 0.054 * j,
          y + 0.7 + j * 0.061 + 0.12 * sin(time * 2.7 + j * 0.41),
          -0.08 - 0.054 * j,
          0.32,
          0.115,
          0.12,
          0x904034,
          0.7,
          0.21,
        )
    }
    for (let i = 0; i < 120; i++) {
      let u = r(i),
        f = (time * 0.175 + u) % 1
      B(
        -1 + 1.6 * r(i + 0.5) + sin(4 * u + time + f) * 0.39,
        -1 + f * 10,
        0.58 * cos(u * 21),
        0.029,
        0.056,
        0.031,
        0x8acfdc,
        0,
        0,
        0,
        1,
      )
    }
    for (let j = 0; j < 20; j++) {
      let a = (t * 1.76 + j * 0.36) % 33
      fish(
        -13 + a,
        2 + 1.6 * sin(j * 1.33 + time * 0.7),
        -6 - r(j) * 4,
        0.65 + r(j) * 0.67,
        1.5 + 0.25 * sin(time * 6 + j),
      )
    }
    for (let i = 0; i < 380; i++) {
      let k = 0.013 + r(i) * 0.068
      B(
        r(i + 0.56) * 29 - 14 + sin(i + time),
        ((i + 0.83 * time) % 15) - 6,
        r(i + 0.12) * 22 - 16,
        k,
        k,
        k,
        0x5698b1,
        0,
        0,
        0,
        1,
      )
    }
    for (let j = 0; j < 24; j++)
      for (let q = 0; q < 5; q++) {
        let x = j * 1.22 - 14
        B(
          x + 0.11 * q,
          -6.76 + 0.26 * q,
          -4 + sin(j) * 3,
          0.22,
          0.38,
          0.28,
          0x28645b,
          0,
          0,
          0.24 * sin(j + q + time),
        )
      }
    for (let j = 0; j < 60; j++)
      B(r(j) * 30 - 15, 9 + 0.13 * sin(time + j), r(j + 6) * 18 - 9, 1.3, 0.04, 0.26, 0x5589a8, 0.4, 0, 0, 1)
  }
  byId.belly.notes.push(
    [
      -1.9,
      4.2,
      'Звуки воды',
      '2:4',
      'Прислушайтесь к гулу и каплям. Какие слова использует Иона, вспоминая погружение?',
    ],
    [
      -2,
      -1.16,
      'Морская трава',
      '2:6',
      'Нити у воды напоминают образ из молитвы. Вид и устройство этого пространства остаются художественным предположением.',
    ],
    [
      1.9,
      -4.1,
      'Слова благодарности',
      '2:10',
      'Почему Иона уже благодарит Бога, хотя ещё не оказался на суше?',
    ],
  )
  setup.belly = () => {
    solid(0, -3, 0.82, 1)
    solid(-2.39, -1, 0.76, 1.16)
  }
  function cavern(t, id) {
    if (id === 'prayer' && cap === 2) {
      water = -0.71
      weather = 1
      night = 0.46
      fog = 35
      hull(1, 0.15, -7, -0.28, 0.79, 1, false)
      for (let i = 0; i < 136; i++)
        B(r(i) * 12 - 6, 1.7 - ((time * 4 + r(i) * 4) % 3), r(i + 7) * 5, 0.058, 0.094, 0.069, 0x7aacc1)
      return
    }
    if (id === 'prayer' && (cap === 4 || cap === 5)) {
      deep(6.7)
      for (let j = 0; j < 20; j++)
        for (let q = 0; q < 16; q++) {
          let v = 0.18 * sin(time * 1.33 + q * 0.17 + j)
          B(
            r(j) * 9 - 4.5 + v,
            -1.79 + 0.201 * q,
            -1.2 + 1.23 * sin(j) - v,
            0.083,
            0.231,
            0.081,
            0x408978,
            0,
            0,
            v,
          )
        }
      return
    }
    inside = 1
    fog = 15
    night = 0.78
    const beat = id === 'prayer' ? sin((t / 60) * T * 3) : 0.13 + 0.14 * sin(time * 0.8)
    tint = 0.53 + 0.36 * beat
    night = 0.7 - 0.16 * beat - 0.24 * S((t - 42) / 17)
    if (id === 'prayer' && cap >= 6) lights.push(-1.3, 1.24, -3.65)
    lights.push(0.63, 2 + beat, -2, -1.44, 1.4, 3)
    ground(11, 21, 0, 0x40304a)
    for (let j = -10; j <= 10; j++) {
      for (let i = 0; i < 26; i++) {
        let a = (i * T) / 26,
          k = 4.62 + 0.23 * sin(j * 2.2 + time * 0.67) - 0.018 * j * j
        B(
          k * cos(a),
          1.64 + k * sin(a),
          j,
          1.12,
          1.59,
          1.12,
          [0x483656, 0x613a56, 0x4c334f, 0x693e54][(j + 12) % 4],
          0,
          0,
          a,
        )
        if (i % 4 === 0)
          B((k - 0.47) * cos(a), 1.64 + (k - 0.47) * sin(a), j, 0.18, 0.23, 1.1, 0x795469, 0, 0, a)
      }
      for (let s of eachSide) {
        let edge = s * (3.52 - 0.021 * j * j)
        for (let n = 0; n < 6; n++)
          B(
            edge + 0.3 * sin(j + n * 1.6),
            0.024 + n * 0.038,
            j,
            1.19 - n * 0.05,
            0.09,
            1.11,
            0x285473 + n * 0x020303,
          )
        B(edge - s * 0.52, 0.14 + 0.047 * sin(time * 2.2 + j), j, 0.36, 0.026, 0.64, 0x488ba6, 0, 0, 0, 1)
      }
    }
    for (let s of eachSide) B(0, 2, s * 8.6, 8, 7, 0.2, 0x281e35)
    for (let j = 0; j < 20; j++) {
      let q = (time * 0.79 + j * 0.821) % 1,
        x = (j % 2 ? 1 : -1) * 2.5,
        z = r(j) * 9 - 4.5
      B(x, 4.3 * (1 - q * q), z, 0.028, 0.092, 0.032, 0x58a1b6, 0, 0, 0, 1)
      if (q > 0.72)
        for (let f = 0; f < 6; f++)
          B(x + cos(f) * 0.29, 0.061, z + sin(f) * 0.31, 0.064, 0.02, 0.062, 0x5796a7, 0, 0, 0, 1)
    }
    for (let j = 0; j < 12; j++)
      line(
        -2.48,
        0.06,
        -1 + j * 0.085,
        -2.16 + 0.2 * sin(time + j),
        0.24 + 0.32 * r(j),
        -0.8 + j * 0.04,
        0.076,
        0x306564,
      )
    figure(0, 0, -3, 0.13, 0, 'pray')
  }
  byId.beach.bounds = [-12.12, 12.12, -7.22, 15.7]
  byId.beach.notes.push(
    [
      8,
      -4,
      'След прибоя',
      '2:11',
      'После долгой молитвы книга описывает возвращение на сушу одной строкой. Кто даёт последнее повеление в этой главе?',
    ],
    [
      -8.23,
      5,
      'Тропа от берега',
      '3:2',
      'Сравните второй призыв с первым в начале книги. Что теперь предстоит произнести Ионе?',
    ],
    [
      3.4,
      8.35,
      'Следы на песке',
      '3:3',
      'В первый раз Иона встал и отправился в противоположную сторону. Куда теперь ведут его шаги?',
    ],
  )
  setup.beach = () => {
    for (let s of eachSide) {
      for (let j = 0; j < 7; j++) {
        let x = s * (9.6 + 2.42 * r(j + 2)),
          z = -3 + j * 2.65
        tree(x, z, 0.64 + 0.57 * r(j))
        stone(x - 1.42 * s, z + 0.46, 0.67 + r(j) * 0.58)
      }
      for (let i = 0; i < 5; i++) stone(s * (6.34 + 1.74 * i), -5 + r(i) * 0.84, 1.08 + r(i + 0.5))
    }
    prop(-5, -6, 2.4, 0.58, () => {
      B(-5, 0.14, -6, 2.35, 0.24, 0.31, 0x925930, 0.062)
      line(-5.4, 0.14, -6, -5.7, 0.45, -6.19, 0.114, wood)
    })
    solid(0, -5, 0.82, 0.87)
  }
  function crossing(t) {
    fog = 75
    sun = 0.13 + 0.63 * sin(t * 0.183)
    ground(85, 92, -14, 0xc0985a)
    hills(51, -2)
    for (let j = 0; j < 70; j++) {
      let z = 9 - j * 0.68
      B(0, 0.002, z, 3.8 + r(j) * 0.35, 0.021, 0.7, 0xd4ac70)
      for (let side of eachSide) {
        let x = side * (3 + r(j + 1) * 6)
        if (j % 2) bush(x, z, 0.67 + 0.77 * r(j))
        if (j % 9 === 0) palm(x * 1.41, z, 0.75 + r(j) * 0.64)
        if (j % 3 === 0) B(1.7 * side, 0.06, z, 0.17, 0.13, 0.32, 0xc4835c)
        if (j % 4 === 0)
          for (let q = 0; q < 5; q++)
            B(x * 2 + q * side, 0.56 + q * 1.5, z, 6 - q * 0.44, 1.69, 5, 0xb3744c + q * 0x050405)
      }
    }
    gates(-36)
    figure(0, 0.017, -t * 1.22, PI, 0, '', t * 1.22, 1)
    for (let j = 0; j < 6; j++)
      bird(9 - j * 2.81 + sin(time) * 0.83, 6 + r(j) * 1.62, -10 - (time % 18), 0x564f52, 0.72)
  }
  function beach(t) {
    ground(52, 29, 7, 0xefbf83)
    water = -0.21
    sun = 0.16 + 0.25 * S(t / 13)
    for (let s of eachSide)
      for (let i = 0; i < 19; i++) {
        let x = s * (15 + r(i) * 3),
          z = i * 1.24 - 6
        for (let j = 0; j < 4; j++)
          B(
            x + j * s,
            0.61 + j * 0.97,
            z,
            5 - j * 0.48,
            1.44,
            2.54,
            [0xb67448, 0xc38953, 0xdb9f6b, 0x85994e][j],
          )
        bush(s * (7 + r(i)), z, 0.78)
      }
    for (let i = 0; i < 120; i++) {
      let x = r(i) * 28 - 14,
        z = -7.47 + 0.12 * sin(x * 2 + time * 2) + r(i + 31) * 0.39
      B(x, 0.02, z, 0.18 + r(i) * 0.24, 0.037, 0.089, white, 0, 0, 0, 1)
      if (i % 3 === 0)
        B(x, 0.022, z + 0.41 + 2 * r(i + 0.2), 0.086, 0.072, 0.126, i % 2 ? 0xa08565 : white, i)
    }
    for (let j = 0; j < 30; j++)
      B(
        3 + 0.91 * sin(j * 0.18) + 0.104 * (j % 2),
        0.018,
        j * 0.44 - 2,
        0.135,
        0.023,
        0.255,
        0xc88e58,
        0.16 * sin(j),
      )
    for (let i = 0; i < 8; i++)
      bird(9 - ((time * 1.92 + i * 2.3) % 22), 4.4 + sin(i + time * 0.57), -11 - i, white, 0.47)
    for (let i = 0; i < 3; i++) {
      let q = time * 1.35 + i * 4
      B(7.5 + 0.47 * sin(q), 0.09, -4.55 + 0.21 * cos(q), 0.23, 0.131, 0.17, 0xac432a)
      for (let s of eachSide)
        B(
          7.5 + 0.47 * sin(q) + s * 0.17,
          0.083,
          -4.55 + 0.21 * cos(q),
          0.104,
          0.089,
          0.147,
          clay,
          0,
          0.37 * sin(q * 3),
        )
    }
    if (t < 6) {
      whale(4.41 + 4 * S(t / 6), -0.93 - 1.41 * S((t - 2) / 4), -12.31 - 7 * S(t / 6), 0.83)
      for (let j = 0; j < 136; j++) {
        let u = cl((t - 1.13 - r(j) * 0.64) / 1.82)
        if (u > 0 && u < 1)
          B(
            -0.7 + u * 1.8 * sin(j),
            0.25 + 3 * r(j) * sin(u * PI),
            -10.7 + 5.73 * u,
            0.12,
            0.17,
            0.125,
            0x99deea,
          )
      }
    }
    for (let j = 0; j < 23; j++) {
      let w = 1.22 + sin(j * 0.37 + time * 1.34) * 0.23
      B(-13.2 + j * 1.2, 0.006, -7 + w * 0.5, 1.23, 0.019, w, 0xb58860)
      for (let i = 0; i < 5; i++)
        B(-13.65 + j * 1.2 + i * 0.24, 0.021, -7 + w * 0.87, 0.24, 0.012, 0.05, 0xe3bc88)
    }
    if (t > 1.41) {
      let q = cl((t - 1.41) / 1.95)
      figure(
        -0.61 * (1 - q),
        -0.39 + 0.42 * S((q - 0.47) / 0.37),
        -10.51 + q * 5.51,
        0,
        0,
        t < 8 ? 'pray' : '',
      )
    }
  }
  function gates(z) {
    for (let i = -5; i <= 5; i++) house(i * 4.8, z - 5, 1.19, 4 + r(i) * 4)
    for (let s of eachSide) {
      B(s * 13.85, 3.29, z, 16.9, 6.6, 2.88, 0xbf7952)
      for (let i = 0; i < 18; i++) B(s * (5.72 + i * 0.95), 6.89, z, 0.68, 0.85, 2.76, sand)
      for (let j = 0; j < 3; j++) {
        B(s * 4.33, 1.52 + j * 3, z, 4.09 - j * 0.24, 3.06, 4.25 - j * 0.13, 0xd18c52)
        B(s * 4.33, 2.82 + j * 3, z, 4.27 - j * 0.24, 0.44, 4.43 - j * 0.13, blue)
      }
      for (let j = 0; j < 5; j++) B(s * 4.33 + j * 0.77 - 1.54, 9.34, z, 0.54, 0.85, 4, 0xf2bc73)
      for (let j = 0; j < 10; j++)
        B(s * 4.33, 1.01 + j * 0.57, z + 2.16, 1.12, 0.52, 0.085, j % 2 ? blue : indigo)
      for (let j = 0; j < 3; j++) B(s * (2.08 - j * 0.29), 3.97 + j * 0.58, z, 0.67, 0.69, 3.65, 0xac6647)
      B(s * 2.47, 2.03, z + 2.18, 0.37, 4.1, 0.38, blue)
    }
    B(0, 6.27, z, 5.8, 2.08, 4.05, sand)
    B(0, 6.29, z + 2.1, 5.6, 1.2, 0.22, blue)
    for (let j = -5; j <= 5; j++) B(j * 0.48, 6.28, z + 2.23, 0.255, 0.255, 0.076, gold, 0, 0, 0.785)
  }
  // Side streets, an open workshop, a well and the governor's court.
  byId.city.bounds = [-12.86, 12.86, -9.6, 18.3]
  byId.city.notes.push(
    [
      -6,
      9,
      'Колодец',
      '3:7',
      'Для чего у колодца оставлено ведро? Откройте указ о посте и найдите в нём упоминание воды.',
    ],
    [
      7,
      4.9,
      'Ткацкая рама',
      '3:5',
      'Грубая ткань стала видимым выражением покаяния. Рассмотрите нити на раме в боковом дворе.',
    ],
    [9, -3, 'Загоны', '3:8', 'Кого, кроме людей, упоминает указ? Сравните с последним стихом книги.'],
    [
      -8.5,
      -4.2,
      'Площадь',
      '3:10',
      'В этом стихе сказано, что именно увидел Бог. Почему в нём говорится о делах жителей?',
    ],
    [
      0,
      16.4,
      'Путь через город',
      '3:3',
      'Размер города передан через время пути. В игре расстояния сокращены.',
    ],
  )
  setup.city = () => {
    courtyard()
    for (let s of eachSide) {
      for (let j = 0; j < 5; j++)
        prop(s * 15.25, -8 + 5.33 * j, 4.56, 4.19, () => house(s * 15.25, -8 + 5.33 * j, 1.14, 4 + r(j) * 4))
      for (let j = 0; j < 3; j++) {
        tree(s * 11.74, -6.67 + j * 8, 1.13)
        tree(s * 4.07, -5.62 + j * 9.39, 0.79)
      }
      prop(s * 8.33, 14.72, 5.37, 4.21, () => house(s * 8.33, 14.72, 1.34, 4))
      for (let i = 0; i < 3; i++) pack(s * (5.46 + i * 0.84), -7, 'jar', 0.76)
    }
    prop(-6, 9, 2.18, 2.1, () => well(-6, 9))
    prop(7, 4.92, 2.34, 1.18, () => {
      loom(7, 4.92)
      for (let j = 0; j < 10; j++)
        B(6.11 + j * 0.33, 3 + 0.051 * sin(time + j * 0.35), 5.31, 0.34, 0.068, 3.71, j % 2 ? 0xa95032 : rope)
    })
    for (let side of eachSide)
      for (let q of eachSide) {
        let x = 7.6 + side * 1.57,
          z = 5.31 + q * 1.73
        prop(x, z, 0.13, 0.15, () => B(x, 1.5, z, 0.13, 3, 0.15, wood))
      }
    citizen(16, 7, 5.99, PI, 'weave')
    prop(9, -3, 4.86, 3.11, () => {
      for (let s of eachSide) {
        for (let i = -2; i <= 2; i++) B(9 + i, 0.52, -3 + s * 1.49, 0.148, 1.04, 0.159, wood)
        for (let h of [0.41, 0.82]) {
          B(9, h, -3 + s * 1.49, 4.78, 0.114, 0.111, oak)
          B(9 + s * 2.33, h, -3, 0.11, 0.14, 3, wood)
        }
      }
      for (let i = -1; i <= 1; i++) {
        let x = 9 + i * 1.42,
          a = sin(time * 0.4 + i) * 0.3
        animal(x, -3, a, i === 0 ? 2 : 0, 0.74)
        if (zone.id === 'decree' && elapsed > 9) {
          B(x, 0.884, -3, 0.62, 0.089, 1.03, 0x967454, a)
          for (let s of eachSide) B(x + s * 0.29, 0.68, -3, 0.09, 0.43, 0.84, 0x947055, a)
        }
      }
    })
    solid(0, -2, 0.81, 1)
    solid(2, -6.02, 1.54, 2.61)
    for (let j = 0; j < 8; j++) {
      let s = j % 2 ? 1 : -1
      citizen(j + 1, s * (1.84 + r(j) * 1.76), j * 1.69, 0.13 + PI + 0.23 * s, 'pray')
    }
    citizen(12, -5.28, 5.46, 0.63, 'pray')
    citizen(14, -4.41, 6.58, -2.26, 'pray')
    citizen(21, -9.53, -3.3, 1.41, 'tell')
    citizen(25, -8.12, -3.27, -1.71, 'pray')
    citizen(
      24,
      -9.87,
      8.8,
      PI,
      '',
      [
        [-9.87, -1, 2.15, PI],
        [-9.87, 8.8, 1.8, 0],
      ],
      0.87,
    )
    citizen(
      28,
      5.21,
      -2.92,
      0,
      '',
      [
        [5.21, 10.36, 2, PI],
        [5.21, -2.92, 1.42, 0],
      ],
      1.18,
    )
    citizen(
      29,
      10.09,
      9.21,
      PI,
      '',
      [
        [10.09, 1.11, 0.7, -1.57],
        [10.09, 9.21, 0.8, 0],
      ],
      1.24,
    )
    citizen(30, 8.1, 11.9, PI, 'pray')
  }
  function loom(x, z) {
    for (let s of eachSide) {
      B(x + s, 1.06, z, 0.13, 2.12, 0.17, wood)
      B(x + s, 0.11, z, 0.34, 0.22, 1.09, wood)
    }
    for (let y of [0.34, 1.95]) B(x, y, z, 2.23, 0.15, 0.17, oak)
    for (let j = 0; j < 25; j++) B(x - 0.88 + j * 0.073, 1.12, z, 0.026, 1.62, 0.043, white)
    for (let i = 0; i < 11; i++)
      B(x, 0.44 + i * 0.068, z + 0.05, 0.97 * 1.92, 0.057, 0.063, i % 3 ? 0xaa7744 : rope)
    B(x + 0.41 * sin(time * 2.35), 1.19, z + 0.16, 0.47, 0.091, 0.13, wood)
  }
  function well(x, z) {
    for (let j = 0; j < 14; j++)
      for (let k = 0; k < 4; k++) {
        let a = ((j + k * 0.5) * T) / 14
        B(
          x + 0.85 * sin(a),
          0.105 + k * 0.21,
          z + 0.85 * cos(a),
          0.395,
          0.2,
          0.316,
          k === 3 ? lightStone : 0xa26b4a,
          a,
        )
      }
    B(x, 0.28, z, 1.38, 0.05, 1.33, 0x356680)
    for (let s of eachSide) B(x + 0.85 * s, 1.43, z, 0.13, 2.8, 0.16, wood)
    B(x, 2.77, z, 2.07, 0.15, 0.19, oak)
    let closed = zone?.id === 'decree' || (zone?.id === 'city' && elapsed > 8),
      y = closed ? 1.77 : 1.04 + 0.54 * sin(time * 1.1),
      sway = closed ? 0 : 0.087 * sin(time)
    line(x, 2.74, z, x + sway, y + 0.14, z, 0.038, rope)
    B(x + sway, y, z, 0.39, 0.45, 0.42, wood)
    if (closed) for (let i = 0; i < 8; i++) B(x - 0.79 + i * 0.226, 0.896, z, 0.216, 0.074, 1.61, oak)
  }
  function courtyard() {
    for (let s of eachSide) {
      for (let j = 0; j < 2; j++) {
        const x = 2 + s * 2.88,
          z = -4.48 - j * 3.86
        prop(x, z, 0.64, 0.64, () => {
          B(x, 1.98, z, 0.48, 4, 0.48, lightStone)
          for (let k = 0; k < 6; k++) B(x, 0.27 + k * 0.6, z, 0.53, 0.071, 0.53, k % 3 ? blue : rope)
          B(x, 0.23, z, 0.67, 0.46, 0.67, sand)
          for (let k = 0; k < 4; k++)
            B(x, 3.54 + 0.14 * k, z, 0.58 + 0.13 * k, 0.143, 0.58 + 0.13 * k, k % 2 ? indigo : gold)
        })
      }
    }
    scenery.push(() => {
      for (let j = 0; j < 15; j++) B(-1.41 + 0.49 * j, 4.11, -6.43, 0.48, 0.21, 5.08, j % 2 ? wood : oak)
      B(2, 4.48, -4.01, 7.36, 0.62, 0.27, indigo)
      for (let j = 0; j < 19; j++) {
        let x = -1.42 + 0.38 * j
        B(x, 4.48, -3.85, 0.21, 0.21, 0.058, j % 2 ? gold : white, 0, 0, 0.785)
        if (j % 2) B(x, 4.98, -4.12, 0.42, 0.41, 0.42, sand)
      }
      for (let s of eachSide)
        for (let k = 0; k < 9; k++)
          B(2 + 1.6 * s, 0.11 + 0.37 * k, -8.63, 0.88, 0.36, 0.19, k % 3 ? 0x85352e : rope)
      for (let j = 0; j < 25; j++) B(2, 0.03, -5.24 + 0.173 * j, 1.73, 0.039, 0.174, j % 4 ? 0x933f47 : rope)
      for (let side of eachSide) {
        B(2 + side * 0.78, 0.051, -3.18, 0.098, 0.021, 4.19, gold)
        B(2 + side * 1.6, 3.24, -8.63, 1.12, 0.104, 0.24, oak)
        line(2 + side * 2.88, 3.86, -4.46, 2 + side * 2.88, 2.52, -4.46, 0.045, rope)
      }
    })
    for (let side of eachSide) solid(2 + side * 1.6, -8.63, 1, 0.21)
    citizen(32, -1.62, -5.54, 0.3, 'guard')
    citizen(33, 4.02, -4.92, -0.38, 'guard')
    citizen(19, 3.53, -6.84, -1.18, 'tell')
    citizen(26, 0.66, -6.27, 1.27, 'call')
    citizen(15, 9.3, -0.67, PI, 'tell')
    booth(-6.49, 1.03, indigo, 0)
    booth(7.59, 10.05, 0xaa5942, 1)
    citizen(17, -6.21, 3.28, PI, 'tell')
    citizen(22, 8.52, 8.05, 0, 'tell')
    citizen(27, -7.18, 7.05, -0.28, 'water')
    citizen(10, 11.02, 4.24, -1.43, 'tell')
    for (let j = 0; j < 7; j++) {
      let x = 11.6 + 0.16 * sin(j)
      pack(x, 10.96 + j * 0.88, j % 2 ? 'jar' : 'basket', 0.78)
    }
  }
  function city(t) {
    const pre = zone.id === 'streets',
      royal = zone.id === 'decree',
      word = royal ? 100 : pre ? -1 : t
    ground(59, 63)
    gates(-12.4)
    sun = pre ? 0.41 : royal ? 0.3 : 0.69
    tracks(-10, 52, 1)
    for (let q = 0; q < 4; q++)
      for (let i = -14; i <= 14; i++) B(i * 0.81, 0.008, 2.63 * q - 3.4, 0.791, 0.021, 0.5, lightStone)
    for (let i = -3; i <= 3; i++) house(i * 4.86, 23, 1.2, 4 + r(i) * 3.5)
    figure(0, 0, -2, 0, 0, pre ? '' : royal ? '' : 'tell')
    for (let a of actors) {
      if (a.path.length) continue
      if (a.base === undefined) {
        a.base = a.job
        a.initialA = a.a
      }
      let listen = cl((word - 0.21 * a.i) / 1.84),
        changed = word > 7.23 + a.i * 0.194
      if (a.i === 32 || a.i === 33 || a.i === 26 || a.i === 19) {
        a.job = royal ? (t > 6 ? (a.i === 26 ? 'call' : 'pray') : a.base) : a.base
        continue
      }
      let da = atan2(-a.x, -2 - a.z) - a.initialA
      a.a = a.initialA + atan2(sin(da), cos(da)) * S(listen)
      a.job = changed ? 'pray' : listen > 0.45 ? '' : a.base === 'pray' ? (a.i % 2 ? 'tell' : '') : a.base
    }
    const rising = royal ? S((t - 0.8) / 1.65) : 0,
      stripped = royal && t > 3.64,
      ash = royal && t > 5.84
    B(2, 0.31, -6.8, 1.35, 0.62, 0.84, wood)
    B(2, 1.16, -7.16, 1.38, 1.72, 0.22, indigo)
    for (let s of eachSide) B(2 + s * 0.65, 0.64, -6.77, 0.16, 1.31, 0.94, gold)
    for (let j = 0; j < 7; j++) B(1.46 + j * 0.18, 1.85, -7.03, 0.12, 0.12, 0.09, gold, 0, 0, 0.785)
    for (let q = 0; q < 4; q++) B(2, 0.59 - 0.11 * q, -6.22 + 0.134 * q, 1.23, 0.12, 0.14, wood)
    figure(
      2,
      0.65 - 0.594 * rising,
      -6.67 + rising * 1.39,
      0,
      18,
      ash ? 'sit' : rising < 0.5 ? 'sit' : 'tell',
      rising * 1.39,
      rising > 0 && rising < 1 ? 1 : 0,
      0,
      stripped,
    )
    if (stripped) {
      for (let j = 0; j < 6; j++)
        B(2, 0.67 + j * 0.043, -6.78, 0.85, 0.047, 0.55, j % 2 ? 0xa64449 : rope, 0.07 * j)
      for (let j = 0; j < 37; j++)
        B(1.43 + r(j) * 1.16, 0.061, -5.71 + r(j + 0.6), 0.174, 0.066, 0.148, 0x76665e, j)
    }
    if (!pre && !royal && t < 12)
      for (let j = 0; j < 5; j++) bird(14 - t * 1.86 + j, 5 + r(j) * 2, 2 * j, 0x734937, 0.6)
  }

  byId.shelter.notes.push(
    [
      -5,
      -3,
      'Вид на Ниневию',
      '4:2',
      'Именно за городом можно вернуться к словам Ионы о причине бегства. Прочитайте их рядом с первым призывом.',
    ],
    [
      -4.5,
      4,
      'Тростник и ветви',
      '4:5',
      'Материал укрытия не указан. Переплетённые ветви в этой сцене помогают представить, как мало защиты даёт такая тень.',
    ],
  )
  byId.vine.notes.push(
    [
      -2.28,
      -2.14,
      'Засохший стебель',
      '4:7',
      'Проследите, как в книге сменяют друг друга одна ночь, заря и восход солнца.',
    ],
    [
      3.29,
      -3.62,
      'Знойный ветер',
      '4:8',
      'Снова появляется ветер. Вспомните, при каких обстоятельствах он впервые упомянут в истории Ионы.',
    ],
    [
      -5,
      3,
      'Город вдали',
      '4:11',
      'Последний вопрос книги охватывает весь город. Кто, кроме людей, упомянут в нём?',
    ],
  )
  setup.shelter = setup.vine = () => {
    solid(0, -2, 0.86, 0.92)
    for (let s of eachSide) {
      for (let q of eachSide) solid(1.46 * s, -2 + q * 1.14, 0.2, 0.2)
      for (let j = 0; j < 7; j++) stone(s * (6.47 + r(j) * 1.6), j * 2.33 - 4, 0.73 + r(j))
    }
    if (zone.id === 'vine' || zone.id === 'answer') solid(-1, -2, 0.23, 0.25)
    prop(-4.53, 4, 1.56, 1, () => {
      for (let j = 0; j < 8; j++) B(-4.52, 0.071 + j * 0.03, 4 + j * 0.051, 1.45, 0.09, 0.124, oak, j * 0.05)
    })
  }
  byId.vine.ceiling = byId.shelter.ceiling = 1.89
  function overlook(t, id) {
    if (zone.id === 'answer') t += 32
    const vine = id === 'vine',
      dry = vine ? S((t - 10) / 5) : 0
    ground(77, 65, 0, 0xc1894e)
    hills(51, -1)
    gates(-21)
    fog = 91
    for (let j = 0; j < 4; j++)
      for (let i = -6; i <= 6; i++) {
        const x = i * 4.49 + r(i) * 0.83
        B(x, 2.6, -28 - j * 4.29, 4.21, 6.1 + 2.6 * j + 3 * r(i + j), 4.1, j % 2 ? sand : lightStone)
      }
    for (let j = 0; j < 12; j++) {
      let x = -5.87 + 1.07 * j,
        z = -10.64 - r(j) * 2.12
      if (j % 2 === 0) figure(x, 0, z, PI * 0.21, 14 + j, 'tell', 0, 0, 0, true)
      else animal(x, z, 0.17, 0, 0.54)
    }
    for (let s of eachSide) {
      for (let j = 0; j < 5; j++) {
        house(s * (4.24 + j * 4.74), -15 - r(j) * 2, 1.12, 3 + r(j) * 3.1)
        palm(s * (5.2 + j * 4.68), -10 + r(j) * 2, 0.66 + r(j) * 0.44)
      }
      for (let i of eachSide) B(1.46 * s, 1.1, -2 + 1.14 * i, 0.14, 2.2, 0.14, wood)
      B(1.46 * s, 2.12, -2, 0.16, 0.12, 2.89, oak)
      for (let j = 0; j < 16; j++) bush(s * (3.74 + r(j) * 2.19), r(j + 12) * 15 - 4, 0.63, 0x92763f)
    }
    for (let j = 0; j < (id === 'shelter' && playing ? floor(S((t - 32) / 6) * 18) : 18); j++) {
      B(0, 2.23, -3.32 + j * 0.153, 3.4, 0.11, 0.123, j % 2 ? wood : rope, r(j) * 0.03)
      if (j % 2) B(j * 0.19 - 1.72, 2.31, -2, 0.078, 0.09, 2.94, wood)
    }
    for (let j = 0; j < 6; j++) B(0, 0.026, -2.46 + j * 0.21, 2.02, 0.049, 0.204, j % 2 ? 0xa6693b : 0xc38648)
    let heat = vine ? S((t - 14) / 6) : 0
    sun = 0.19 + 0.68 * heat
    night = vine ? 0.58 * sin(PI * cl(t / 12)) : 0
    figure(0, 0.053, -2, 0, 0, heat > 0.3 ? 'sit' : 'pray')
    for (let j = 0; j < 9; j++) {
      let a = time * 0.13 + j * 0.67
      bird(6.7 * sin(a), 5.6 + sin(a * 3), -13 + 3.1 * cos(a), 0x6d4a3b, 0.39)
    }
    if (!vine) return
    let k = 0.02 + S(t / 6)
    for (let j = 0; j < 17; j++)
      B(-1 + 0.064 * sin(j), k * (j + 0.5) * 0.177, -2, 0.11, k * 0.189, 0.125, dry > 0.41 ? wood : pine)
    if (t > 9 && t < 15)
      for (let q = 0; q < 7; q++)
        B(-0.92 + 0.044 * sin(q + time * 5), 0.09 + q * 0.043, -1.89, 0.062, 0.059, 0.069, 0xbb5c35)
    for (let j = 0; j < 66; j++) {
      let a = j * 2.39,
        d = (0.78 + sqrt(j / 66) * 1.5) * k
      let xx = -1 + d * sin(a),
        yy = 2.98 * k + 0.25 * cos(a * 3) * k,
        zz = -2 + d * cos(a)
      if (j % 3 === 0) line(-1, 2.67 * k, -2, xx, yy, zz, 0.056, dry > 0.5 ? wood : pine)
      let fall = j % 4 ? S((t - 10 - r(j) * 6) / 2) : 0
      let v = fall ? max(0.08, yy * (1 - fall ** 4)) : yy
      B(
        xx - fall * 4.75,
        v,
        zz,
        0.582 * k,
        0.104,
        0.41,
        j / 66 < dry ? 0x986135 : leaf,
        a,
        dry * 0.8,
        0.31 * sin(time + j),
      )
    }
    for (let j = 0; j < 113 * heat; j++)
      B(
        9 - ((time * 4.8 + 17 * r(j)) % 18),
        0.17 + 0.77 * r(j + 51),
        r(j + 27) * 13 - 5,
        0.17,
        0.018,
        0.021,
        0xffcb76,
        0,
        0,
        0,
        1,
      )
  }
  function model(name) {
    if (/Вид на|Город вдали|Площадь|через город|Царский двор/.test(name)) {
      group(0, 0, 0, 0, () => gates(0), 0.078)
      B(0, -0.041, -0.15, 3.54, 0.08, 1.01, sand)
      return [0.33, 2.95]
    }
    if (/ожидания|Тростник/.test(name)) {
      for (let x of eachSide) for (let z of eachSide) B(x * 0.59, 0.47, z * 0.5, 0.087, 0.94, 0.087, wood)
      for (let j = 0; j < 14; j++) {
        B(0, 0.94, j * 0.09 - 0.57, 1.5, 0.07, 0.086, j % 2 ? oak : wood)
        B(0.089 * j - 0.579, 1, 0, 0.043, 0.036, 1.24, rope)
        B(0, 0.016, 0.063 * j - 0.41, 1.07, 0.032, 0.062, j % 2 ? clay : rope)
      }
      return [0.48, 2.92]
    }
    if (/Гончарный круг/.test(name)) {
      B(0, 0.32, 0, 0.34, 0.64, 0.34, wood)
      for (let i = 0; i < 6; i++) B(0, 0.65, 0, 0.86, 0.093, 0.41, oak, i * 0.524)
      jar(0, 0.705, 0, 0.5)
      return [0.56, 2.49]
    }
    if (/Следы|Тропа|На суше/.test(name)) {
      for (let j = 0; j < 15; j++) {
        B(0, 0.01, -0.84 + j * 0.12, 1.37, 0.078, 0.12, j % 3 ? sand : 0xe9b56e)
        if (j % 2 === 1) {
          let side = j % 4 === 1 ? 1 : -1
          B(0.11 * side, 0.052, j * 0.12 - 0.84, 0.105, 0.018, 0.17, 0xab724f, side * 0.12)
          B(0.1 * side, 0.054, j * 0.12 - 0.734, 0.086, 0.016, 0.042, 0xab724f)
        }
      }
      B(-0.5, 0.139, -0.51, 0.19, 0.19, 0.21, oak, 0.32)
      B(0.53, 0.104, 0.18, 0.15, 0.116, 0.14, 0x966049, 0.66)
      return [0.05, 2.91]
    }
    if (/Крепление|Закреплённый/.test(name)) {
      crate(0, 0, 0)
      for (let s of eachSide)
        for (let j of eachSide) {
          line(0.29 * s, 0, 0.45 * j, 0.29 * s, 0.874, 0.45 * j, 0.054, rope)
          line(0.29 * s, 0.874, 0, 0.29 * s, 0.874, 0.45 * j, 0.054, rope)
        }
      return [0.44, 2.4]
    }
    if (/Подъёмная/.test(name)) {
      B(-0.61, 0.71, 0, 0.12, 1.42, 0.12, wood)
      B(0, 1.39, 0, 1.48, 0.118, 0.123, oak)
      line(-0.62, 0.72, 0, 0.08, 1.39, 0, 0.084, wood)
      line(0.47, 1.39, 0, 0.47, 0.8, 0, 0.034, rope)
      for (let s of eachSide) line(0.47, 0.8, 0, 0.47 + s * 0.24, 0.58, 0, 0.032, rope)
      crate(0.47, 0.1, 0, 0.48)
      return [0.72, 3.32]
    }

    if (/Путник|борта|молитва/i.test(name)) {
      figure(0, 0, 0, 0, name.startsWith('Путник') ? 0 : 7, 'tell')
      return [0.94, 3.8]
    }
    if (/Судно|Рулевое|грести/.test(name)) {
      hull(0, 0, 0, 0.7, 0.15, 0, false)
      return [0.36, 4.38]
    }
    if (/прилавок/.test(name)) {
      net(0, 0, 0, 1.5)
      fish(0.18, 0.19, 0, 1.36, 0.3)
      fish(-0.28, 0.165, 0, 1.19, -0.4)
      return [0.12, 2.55]
    }
    if (/сетей/.test(name)) {
      net(0, 0.271, 0)
      return [0.3, 2.63]
    }
    if (/Плата/.test(name)) {
      for (let j = 0; j < 17; j++)
        B((r(j) - 0.5) * 0.8, 0.13 + 0.03 * j, (r(j + 0.45) - 0.5) * 0.61, 0.16, 0.054, 0.16, gold, j)
      return [0.36, 1.77]
    }
    if (/корзинах/.test(name)) {
      basket(0, 0, 0, 1, 0xc74431)
      return [0.31, 1.97]
    }
    if (/Склад/.test(name)) {
      crate(-0.44, 0, 0)
      jar(0.41, 0, 0)
      return [0.46, 2.36]
    }
    if (/террасы/.test(name)) {
      hull(0, 0, 0, 0.47, 0.16, 0, false)
      return [0.49, 4.11]
    }
    if (/Колодец|колодца/.test(name)) {
      well(0, 0)
      return [1.32, 5.87]
    }
    if (/Ткацкая/.test(name)) {
      loom(0, 0)
      return [1.01, 4.41]
    }
    if (/Загоны/.test(name)) {
      animal(0, 0, 0, 0, 0.8)
      return [0.58, 3.62]
    }
    if (/Свёртки/.test(name)) {
      for (let i = 0; i < 12; i++) B(0, 0.13 + i * 0.058, 0, 0.86, 0.053, 0.59, i % 3 ? 0x5c6e7c : rope)
      return [0.43, 2.3]
    }
    if (/лавка|Сосуды|круг|сосудах/.test(name)) {
      jar(0, 0, 0)
      return [0.46, 2.14]
    }
    if (/груз|снасть/.test(name)) {
      crate(0, 0, 0)
      return [0.43, 2.15]
    }
    if (/Бухта/.test(name)) {
      for (let j = 0; j < 40; j++)
        B(0.48 * sin(j), 0.068 + j * 0.005, 0.48 * cos(j), 0.167, 0.151, 0.17, rope, j)
      return [0.19, 2.01]
    }
    if (/трава|стебель|ветви|ветер/.test(name)) {
      bush(0, 0, 1.3, /стебель/.test(name) ? oak : leaf)
      return [0.35, 2.2]
    }
    if (/След прибоя/.test(name)) {
      fish(0, 0.35, 0, 1.47, 1.32)
      return [0.36, 1.6]
    }
    if (/Звуки воды/.test(name)) {
      whale(0, 0.5, 0, 0.142)
      return [0.5, 4.32]
    }
    if (/Царь|Вретище|благодарности/.test(name)) {
      figure(
        0,
        0,
        0,
        0,
        name.startsWith('Царь') ? 18 : name === 'Вретище' ? 24 : 0,
        name.includes('благодарности') ? 'pray' : '',
        0,
        0,
        0,
        name === 'Вретище',
      )
      return [0.889, 3.97]
    }
    return null
  }
  K.extend(scripts.jonah, sim)
  byId.prayer.shots[2] = [7, '2:4', [2.3, 1.08, 4, 0, 1, -7], [-2, 0.31, 1, 1, 1, -7]]
  byId.prayer.shots[4] = [7, '2:6', [-2, 2, 6, 0, 0.67, 0], [1, 0.21, 4, 0, 0.76, 0]]
  byId.prayer.shots[5] = [7, '2:7', [1, 0.21, 4, 0, 0.76, 0], [2, -1, 6, 0, 1.41, 0]]
  byId.beach.shots[0] = [7, '2:11', [-4, 1.22, -2, 0, 0.28, -10], [-3, 1.37, -2, 0, 0.72, -5]]
  byId.hold.notes.push(
    [
      2.11,
      4.42,
      'Свёртки ткани',
      '1:5',
      'Сравните лежащую ровно ткань с катящимся по полу деревянным грузом. При качке хорошо видна разница между закреплёнными и свободными вещами.',
    ],
    [
      -1.9,
      -4.65,
      'Вода в сосудах',
      '1:5',
      'Сосуды у переборки стоят устойчиво. Попробуйте осторожно толкнуть одиночный сосуд в проходе.',
    ],
  )
  byId.port.notes.push(
    [
      -7.1,
      25,
      'Двор у колодца',
      '1:3',
      'В городе и на корабле нужна вода. Сравните домашние сосуды с теми, что увидите в трюме.',
    ],
    [
      -10.65,
      21.64,
      'Склад',
      '1:5',
      'В глубине склада лежат сосуды и ящики. Какие из этих предметов придётся удерживать верёвками?',
    ],
    [
      9.99,
      15.44,
      'Вид с террасы',
      '1:3',
      'С террасы видны несколько судов. Идите к тому, у которого опущены сходни.',
    ],
  )
  byId.port.shots[0][2] = [-5, 7.44, 26, 0, 1.2, 10]
  byId.port.shots[0][3] = byId.port.shots[1][2] = [-0.75, 3.03, 16, 0, 1, 2]
  byId.port.shots[1][3] = [-0.14, 2.01, 5, -2.9, 1, 0.05]

  landscapes.jonah = (id, t) => {
    id = K.areas[id] || id
    if (age > 2.5) forming = false
    if (id === 'port') port(t)
    else if (id === 'road') crossing(t)
    else if (['deck', 'lots', 'still'].includes(id)) squall(t, id)
    else if (id === 'hold' || id === 'wake') hold(t, id)
    else if (id === 'deep') deep(t)
    else if (id === 'belly' || id === 'prayer') cavern(t, id)
    else if (id === 'beach') beach(t)
    else if (id === 'city') city(t)
    else overlook(t, id)
    drawProps()
  }
  covers.jonah = () => {
    water = -1.36
    sun = 0.21
    let y = 0.106 * sin(time * 1.43)
    hull(0, y, 0, -0.83, 1, 0.5, false)
    figure(0.9, y + 0.01, 2, 0.6, 0)
    for (let i = 0; i < 6; i++) bird(-7 + i * 1.5, 6.5 + sin(i + time), -8 - i, white, 0.6)
    return [3 + sin(time * 0.3), 4.6, 16, 0, 2.82, 0]
  }
})()
