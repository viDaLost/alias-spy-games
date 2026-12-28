const random = (s) => () => {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
};
function shuffle(a, r) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const tools = [
    "Лопата",
    "Совок",
    "Кисть",
    "Кирка",
    "Сито",
    "Лупа",
    "Лента",
    "Фонарь",
    "Монитор",
    "Ремнабор",
    "Метка",
  ],
  helpTools = [
    "Снимает до двух слоёв. Накладки защитят три находки, затем возможны трещины.",
    "Снимает один слой. Безопасен для хрупких находок.",
    "Проведите кистью по раскопанной части. Чистить можно и в мастерской.",
    "Дробит камень за 3 энергии.",
    "Проверяет отвал вскрытой клетки на мелкие частицы.",
    "Бесплатный осмотр грунта или открытой части.",
    "Показывает габариты предмета на вскрытой клетке.",
    "Открывает полость в расчищенной клетке за 5 энергии.",
    "За 4 энергии показывает число занятых клеток в квадрате 3 × 3.",
    "Откройте полностью найденный предмет для реставрации.",
    "Нажмите для установки или снятия флажка.",
  ],
  soils = [
    "Песок",
    "Рыхлая земля",
    "Глина",
    "Гравий",
    "Камень",
    "Влажная земля",
  ],
  costs = [1, 1, 2, 2, 3, 2],
  layers = ["Поверхность", "Верхний грунт", "Культурный слой", "Глубокий слой"],
  sizes = [5, 7, 9, 12, 15, 20],
  modes = [
    "Обучение",
    "Экспедиция",
    "Свободные раскопки",
    "Испытание дня",
    "Бесконечная экспедиция",
    "Эксперт",
    "Перепутанные эпохи",
  ],
  routes = [
    "Полость",
    "Фрагменты",
    "Торговый путь",
    "Стоянка",
    "Смешанные слои",
  ],
  objectives = [
    "Просветите полость фонарём и восстановите её содержимое.",
    "Соберите все части отмеченной находки и восстановите её узор.",
    "Просейте отвал у медного следа и расшифруйте метки на находке.",
    "Измерьте две разные находки и сопоставьте образцы главной.",
    "Найдите примеси из других историй и исключите их на доске.",
  ],
  labNames = [
    "Очистка",
    "Поворот фрагментов",
    "Строки свитка",
    "Знаки",
    "Парные осколки",
    "Снятие налёта",
  ];
const unique = (a) => [...new Set(a)],
  xy = (i, n) => [i % n, Math.floor(i / n)],
  coord = (i, n) => "АБВГДЕЖЗИКЛМНОПРСТУФ"[i % n] + (1 + Math.floor(i / n));
function near(i, n) {
  let [x, y] = xy(i, n);
  return [-n - 1, -n, -n + 1, -1, 1, n - 1, n, n + 1]
    .map((k) => i + k)
    .filter((j) => j >= 0 && j < n * n && Math.abs(x - (j % n)) <= 1);
}
function scenario(id, v) {
  let a = stories[id].ids;
  return id === 5
    ? [
        [0, 1, 2, 3, 5],
        [1, 3, 0, 6, 4],
        [2, 5, 6, 1, 0],
        [3, 4, 0, 1, 7],
        [0, 2, 1, 3, 6],
      ][v].map((i) => a[i])
    : [
        [0, 2, 3, 4],
        [1, 3, 0, 4],
        [2, 0, 1, 3],
      ][v].map((i) => a[i]);
}
function kitFor(v, extras) {
  return unique([1, 2, 3, 5, 9, 10, [7, 6, 4, 6, 7][v], ...extras]).sort(
    (a, b) => a - b,
  );
}
function formatRoute(id, v) {
  return stories[id].variants[v];
}
function generate(seed, id, v, n, mode, extras = [0, 8], run = 1) {
  let r = random(seed),
    st = stories[id],
    ids = scenario(id, v),
    training = mode === 0;
  let outside = shuffle(
    stories.filter((a) => a.id !== id && a.hall !== st.hall),
    r,
  )
    .slice(0, v === 4 || n >= 12 ? 2 : 1)
    .map((a) => a.ids[Math.floor(r() * a.ids.length)]);
  if (mode === 6) {
    // Paired stories on either side of the Testaments are unambiguously ordered.
    let pair = shuffle(
      stories.filter((a) => a.id >= 20 !== id >= 20),
      r,
    )[0];
    outside = pair.ids.slice(0, 3);
  }
  if (training) {
    ids = [st.ids[1], st.ids[0], st.ids[2]];
    outside = [];
  }
  let g = {
    id,
    v,
    n,
    seed,
    mode,
    run,
    cells: [],
    objects: [],
    kit: kitFor(v, extras),
    tool: training ? 5 : 1,
    energy: 0,
    start: 0,
    actions: 0,
    used: 0,
    hints: 0,
    miss: 0,
    dur: { 0: 7 + ~~(r() * 6), 4: 5, 6: 8, 7: 3, 8: 2 + ~~(r() * 2) },
    patches: 3,
    links: [],
    note: "",
    draft: {},
    step: 0,
    training,
    focus: -1,
  };
  if (mode === 6) g.other = items[outside[0]].story;
  if (mode === 2) g.kit = seq(11);
  let order = shuffle(seq(n * n), r),
    wet = [3, 5, 9, 11].includes(st.region),
    shift = ~~(r() * n),
    turn = ~~(r() * 4);
  for (let i of seq(n * n)) {
    let [x, y] = xy(i, n),
      track =
        v === 2
          ? (x - y + n + shift) % n < 2
          : v === 3
            ? Math.abs(y - shift) < 2
            : v === 1
              ? x === shift
              : Math.abs(x - n / 2) + Math.abs(y - n / 2) < n * 0.37;
    let ground = [
      wet && r() < 0.32 ? 5 : r() < 0.18 ? 1 : 0,
      track ? 3 : 1 + ~~(r() * 3),
      r() < 0.39 ? 4 : wet ? 5 : 2,
      4,
    ];
    g.cells.push({
      ground,
      depth: 1 + ~~(r() * 4),
      level: 0,
      obj: -1,
      track,
      void:
        !training &&
        Math.min(x, n - 1 - x) + Math.min(y, n - 1 - y) < turn &&
        r() < 0.8,
      flag: false,
    });
  }
  for (let [j, key] of [...ids, ...outside].entries()) {
    let a = items[key],
      intruder = j >= ids.length,
      main = !j;
    let w = main
        ? [2, 2, 1, 2, 2][v]
        : [23, 12, 52].includes(a.type)
          ? 3
          : [6, 7, 63, 16, 62, 66, 60].includes(a.type)
            ? 2
            : 1,
      h = w === 2 ? 2 : 1;
    if (main && n >= 9 && [0, 4].includes(v)) w = 3;
    if (training) {
      w = main ? 2 : 1;
      h = 1;
    }
    let poss = order
      .filter((i) => !g.cells[i].void)
      .sort((a, b) => +g.cells[b].track - +g.cells[a].track);
    let parts;
    function place() {
      for (let i of training ? [[11, 12], [6], [18]][j].slice(0, 1) : poss) {
        let [x, y] = xy(i, n);
        if (x + w > n || y + h > n) continue;
        let p = seq(w * h).map((k) => i + (k % w) + Math.floor(k / w) * n);
        if (p.every((z) => g.cells[z].obj < 0 && !g.cells[z].void)) return p;
      }
    }
    parts = place();
    if (!parts) {
      w = h = 1;
      parts = place();
    }
    if (!parts) throw Error("Площадь");
    let dep = training
      ? 1
      : main && v === 0
        ? 4
        : intruder
          ? mode === 6
            ? 2 + ~~(r() * 2)
            : 1
          : 2 + ~~(r() * (wet ? 2 : 3));
    let lab = main
      ? [2, 1, 3, 4, 0][v]
      : [9, 33, 55].includes(a.type)
        ? 2
        : [11, 18, 34, 8].includes(a.type)
          ? 5
          : [6, 17, 63].includes(a.type)
            ? 1
            : ~~(r() * 5);
    let o = {
      key,
      parts,
      w,
      h,
      dep,
      lab,
      role: intruder ? 3 : main ? 2 : j < 3 ? 1 : 0,
      wear: ~~(r() * 3),
      clean: false,
      done: false,
      measured: false,
      sift: false,
      lit: false,
      broken: false,
      box:
        (main && v === 0) ||
        (!training &&
          !main &&
          g.kit.includes(7) &&
          g.objects.filter((q) => q.box).length < 3 &&
          dep === 4 &&
          r() < 0.17),
      grit: main && v === 2,
    };
    g.objects.push(o);
    let start = training ? parts[0] : parts[~~(r() * parts.length)];
    for (let i of parts)
      Object.assign(g.cells[i], {
        obj: j,
        depth: dep,
        sign: i === start ? (o.grit ? 3 : o.box ? 2 : 1) : 0,
      });
  }
  if (!training)
    for (let i of order
      .filter((i) => g.cells[i].obj < 0 && !g.cells[i].void)
      .slice(0, Math.ceil(n / 3))) {
      g.cells[i].sign = 1;
      g.cells[i].depth = 1 + ~~(r() * 2);
    }
  // Secondary finds sometimes leave only an offset survey mark.
  if (!training) {
    for (let o of g.objects.slice(1, 1 + Math.min(n >= 12 ? 3 : 2, 1 + v))) {
      let target = o.parts.find((i) => g.cells[i].sign === 1);
      if (target == null) continue;
      let [x, y] = xy(target, n),
        src = order.find((i) => {
          let a = g.cells[i],
            [u, b] = xy(i, n);
          return (
            !a.void &&
            a.obj === -1 &&
            !a.sign &&
            Math.abs(u - x) >= 1 &&
            Math.abs(b - y) >= 1 &&
            Math.abs(u - x) + Math.abs(b - y) <= 4
          );
        });
      if (src == null) continue;
      let [u, b] = xy(src, n);
      Object.assign(g.cells[src], { sign: 4, depth: 1, dx: x - u, dy: y - b });
      g.cells[target].sign = 0;
    }
  }
  if (n >= 12 && !training) placeSurvey(g, order);
  let proof = verify(g);
  g.start = g.energy =
    proof.energy +
    Math.max(
      6,
      Math.ceil(
        proof.energy *
          (mode === 5
            ? 0.06
            : mode === 4
              ? Math.max(0.06, 0.32 - run * 0.025)
              : 0.24),
      ),
    ) +
    ~~(r() * 4);
  return g;
}
// One instrument gives distances along the grid, the other counts diagonal steps.
// The overlap must be unique even if no other objects have been discovered yet.
function contour(n, i, kind, radius) {
  const [x, y] = xy(i, n),
    cells = [];
  for (let a = -radius; a <= radius; a++)
    for (let b = -radius; b <= radius; b++) {
      if (x + a < 0 || x + a >= n || y + b < 0 || y + b >= n) continue;
      if (
        (kind === 5
          ? Math.abs(a) + Math.abs(b)
          : Math.max(Math.abs(a), Math.abs(b))) === radius
      )
        cells.push(i + a + n * b);
    }
  return cells;
}
function placeSurvey(g, order) {
  const n = g.n;
  for (let o of g.objects.slice(1)) {
    // Replace a direct surface mark or an existing offset, never the main signal.
    let t = o.parts.find((i) => g.cells[i].sign === 1);
    let old;
    if (t == null) {
      old = g.cells.findIndex(
        (a, i) => a.dx && o.parts.includes(i + a.dx + a.dy * n),
      );
      if (old < 0) continue;
      t = old + g.cells[old].dx + g.cells[old].dy * n;
    }
    let [x, y] = xy(t, n),
      nearby = order.filter((i) => {
        let a = g.cells[i],
          [u, v] = xy(i, n);
        return (
          !a.void &&
          a.obj < 0 &&
          !a.sign &&
          Math.max(Math.abs(u - x), Math.abs(v - y)) <= 4
        );
      });
    const scans = (kind) =>
      nearby
        .map((i) => {
          let [u, v] = xy(i, n);
          let radius =
            kind === 5
              ? Math.abs(u - x) + Math.abs(v - y)
              : Math.max(Math.abs(u - x), Math.abs(v - y));
          if (radius < 2 || radius > 4) return null;
          let ring = contour(n, i, kind, radius);
          return ring.filter((k) => !g.cells[k].void && !g.cells[k].sign)
            .length >= 3
            ? { i, radius, ring }
            : null;
        })
        .filter(Boolean);
    let diamonds = scans(5),
      squares = scans(6);
    for (let a of diamonds)
      for (let b of squares) {
        if (
          a.i === b.i ||
          a.ring.filter((k) => b.ring.includes(k)).length !== 1
        )
          continue;
        if (old >= 0) {
          let c = g.cells[old];
          delete c.dx;
          delete c.dy;
          c.sign = 0;
        }
        g.cells[t].sign = 0;
        for (let [j, z] of [a, b].entries())
          Object.assign(g.cells[z.i], {
            sign: 5 + j,
            radius: z.radius,
            depth: 1,
          });
        return;
      }
  }
}
function surveyText(v) {
  return (
    (v.sign === 5 ? "Ромб" : "Квадрат") +
    " · радиус " +
    v.radius +
    ". Ищите общую клетку двух контуров. Повторите лупой."
  );
}
function exposed(c) {
  return c.level >= c.depth;
}
function complete(g, o) {
  return (
    o.parts.every((i) => exposed(g.cells[i])) &&
    (!o.box || o.lit) &&
    (!o.grit || o.sift)
  );
}
const found = (g) =>
    g.objects
      .filter((o) => complete(g, o))
      .sort((a, b) => (a.sequence || 0) - (b.sequence || 0)),
  shown = (g, o) => o.parts.some((i) => exposed(g.cells[i]));
function visible(g, i) {
  let c = g.cells[i],
    o = g.objects[c.obj],
    seen = exposed(c) && o,
    around = near(i, g.n),
    next = seen
      ? around.filter((j) => g.cells[j].obj === c.obj && !exposed(g.cells[j]))
      : [];
  return {
    i,
    offset: c.dx && exposed(c) ? [c.dx, c.dy] : null,
    sign: c.sign || 0,
    radius: exposed(c) ? c.radius : undefined,
    soil: c.ground[c.level],
    open: exposed(c),
    level: c.level,
    seen: !!seen,
    next,
    count: c.level ? around.filter((j) => g.cells[j].obj >= 0).length : null,
    dark: !!seen && o.box && !o.lit,
    grit: !!seen && o.grit && !o.sift,
  };
}
function verify(g) {
  // A single observer operates on signs and exposed edges only. Private cells stay behind visible() until the audit.
  let t = JSON.parse(JSON.stringify(g)),
    queue = seq(t.n * t.n).filter((i) => visible(t, i).sign),
    visited = new Set(),
    energy = 0,
    steps = [],
    rings = [];
  t.energy = 99999;
  while (queue.length) {
    let i = queue.shift();
    if (visited.has(i)) continue;
    visited.add(i);
    let view = visible(t, i);
    while (!view.open || view.dark || view.grit) {
      let tool = !view.open ? (view.soil === 4 ? 3 : 1) : view.dark ? 7 : 4;
      if (!g.kit.includes(tool)) throw Error("Комплект");
      let z = act(t, i, tool);
      if (z.fail) throw Error(z.text);
      steps.push([i, tool]);
      energy += z.cost;
      view = visible(t, i);
    }
    if (view.radius) {
      rings.push(contour(t.n, i, view.sign, view.radius));
      if (rings.length === 2) {
        const intersection = rings[0].filter((k) => rings[1].includes(k));
        if (intersection.length !== 1) throw Error("Неоднозначный замер");
        queue.push(...intersection);
      }
    }
    queue.push(...view.next);
    if (view.offset) queue.push(i + view.offset[0] + view.offset[1] * t.n);
  }
  let all = t.objects.flatMap((o) => o.parts);
  if (
    new Set(all).size !== all.length ||
    found(t).length !== t.objects.length ||
    !g.kit.includes(9) ||
    !g.kit.includes(2) ||
    (g.v === 3 && !g.kit.includes(6))
  )
    throw Error("Маршрут");
  if (t.objects.filter((o) => items[o.key].story === t.id).length < 3)
    throw Error("Улики");
  return { energy, steps };
}
function act(g, i, tool) {
  let c = g.cells[i],
    o = g.objects[c.obj],
    v = visible(g, i),
    free = g.mode === 2 || g.training;
  let ok = (text, cost = 0, event = "") => ({ text, cost, event }),
    bad = (text) => ({ fail: true, text, cost: 0 });
  if (c.void) return bad("Граница раскопа");
  if (tool === 10) {
    c.flag = !c.flag;
    return ok(c.flag ? "Установлен флажок" : "Метка снята");
  }
  if (tool === 5 && v.seen && complete(g, o))
    return ok("Увеличение", 0, "magnify");
  if (tool === 5 && v.radius) return ok(surveyText(v));
  if (tool === 5 && v.offset) return ok(bearing(v));
  if (tool === 5)
    return ok(
      v.seen
        ? o.box && !o.lit
          ? "Внизу полость. Нужен фонарь."
          : o.grit && !o.sift
            ? "Есть мелкие частицы. Возьмите сито."
            : "Рассмотрите открытый край"
        : v.open
          ? "Пусто. Смотрите число вокруг."
          : soils[v.soil] +
            " · " +
            layers[c.level] +
            (c.sign ? " • Нарушенная поверхность" : " • Однородный участок"),
      0,
      v.seen ? "look" : "",
    );
  if ([2, 9].includes(tool))
    return v.seen && !v.dark && !v.grit
      ? ok("", 0, tool === 2 ? "clean" : "lab")
      : bad("Сначала откройте предмет");
  let cost = 0,
    level = c.level;
  if ([0, 1, 3].includes(tool)) {
    if (v.open)
      return v.seen ? ok("", 0, "look") : bad("Здесь уже всё открыто");
    if ((v.soil === 4) !== (tool === 3))
      return bad(
        v.soil === 4 ? "Камень. Возьмите кирку." : "Здесь достаточно совка.",
      );
    level++;
    cost = costs[v.soil];
    if (tool === 0 && level < c.depth && c.ground[level] !== 4) {
      level++;
      cost++;
    }
  } else if (tool === 7) {
    if (!v.dark) return bad("Вскрытой полости здесь нет");
    cost = 5;
  } else if (tool === 4) {
    if (!c.level || c.sieved)
      return bad("Нужен свежий отвал. Сначала копните.");
    if (c.sign === 3 && !v.open)
      return bad("Дойдите до основания, затем просейте грунт.");
  } else if (tool === 8) {
    if (c.scan != null) return ok("Занятых клеток в квадрате 3 × 3: " + c.scan);
    cost = 4;
  } else if (tool === 6) {
    if (!v.seen) return bad("Найдите край объекта");
    if (o.measured) return ok("Размеры · " + o.w + " × " + o.h);
  }
  if (!free && cost > g.energy)
    return bad("Энергии мало. Откройте доску или завершите попытку.");
  if (
    !free &&
    tool === 4 &&
    !v.grit &&
    g.dur[4] <= g.objects.filter((q) => q.grit && !q.sift).length
  )
    return bad("Последнее сито оставьте для медного следа.");
  if (!free && g.dur[tool] === 0) return bad("Ресурс исчерпан");
  if (!free && g.dur[tool] != null) g.dur[tool]--;
  if (!free) g.energy -= cost;
  g.used += cost;
  g.actions++;
  c.level = level;
  if ([0, 1, 3].includes(tool)) c.flag = false;
  if (tool === 8) {
    c.scan = [i, ...near(i, g.n)].filter((j) => g.cells[j].obj >= 0).length;
    return ok("Сигналов в квадрате 3 × 3: " + c.scan, cost);
  }
  if (tool === 6) {
    o.measured = true;
    return ok("Размеры · " + o.w + " × " + o.h + " • слой " + o.dep);
  }
  if (tool === 7) o.lit = true;
  if (tool === 4) {
    c.sieved = true;
    if (v.grit) o.sift = true;
    else {
      return ok(
        "Отвал проверен. Соседних занятых клеток: " + visible(g, i).count,
      );
    }
  }
  if (tool === 0 && o && exposed(c) && !o.done && !o.broken) {
    if (!o.braced) {
      if (g.patches > 0) {
        g.patches--;
        o.braced = true;
      } else o.broken = true;
    }
  }
  if (o && complete(g, o)) o.sequence ??= g.actions;
  let a = visible(g, i);
  if (a.radius) return ok(surveyText(a), cost, "dig");
  if (a.offset) return ok(bearing(a), cost, "dig");
  return ok(
    a.dark
      ? "Полость! Осветите её фонарём."
      : a.grit
        ? "Частицы в грунте. Используйте сито."
        : a.seen
          ? complete(g, o)
            ? "Находка извлечена!"
            : "Край предмета. Ищите рядом."
          : a.open
            ? "Пусто. Число показывает занятые клетки вокруг."
            : soils[a.soil] +
              " • " +
              (a.soil === 4 ? "Теперь нужна кирка" : layers[c.level]),
    cost,
    a.seen && complete(g, o) ? "found" : "dig",
  );
}

function words(s) {
  return s
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^а-я0-9 ]/g, " ")
    .split(/ +/)
    .filter(
      (w) =>
        w.length >= 3 &&
        ![
          "про",
          "как",
          "это",
          "был",
          "его",
          "при",
          "для",
          "или",
          "что",
          "когда",
          "над",
          "под",
        ].includes(w),
    )
    .map(
      (w) =>
        w.replace(
          /(иями|ами|ями|ыми|его|ого|ому|ему|ого|ов|ей|ом|ем|ий|ая|ый|ое|ую|ть|а|я|е|ы|и|у|ю|ь)$/,
          "",
        ) || w,
    );
}
function dist(a, b) {
  let v = seq(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    let p = v;
    v = [i];
    for (let j = 1; j <= b.length; j++)
      v.push(
        Math.min(
          p[j] + 1,
          v[j - 1] + 1,
          p[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0),
        ),
      );
  }
  return v[b.length];
}
function interpret(text) {
  let a = words(text);
  if (!a.length) return -1;
  let scores = stories.map((s) =>
    Math.max(
      ...[s.title, ...s.aliases].map((str) => {
        let b = words(str),
          matches = b.filter((w) =>
            a.some(
              (x) =>
                x === w ||
                (Math.min(w.length, x.length) >= 4 &&
                  (x.startsWith(w) ||
                    w.startsWith(x) ||
                    dist(w, x) <= Math.max(1, Math.floor(w.length / 5)))),
            ),
          );
        return matches.length && matches.length >= b.length * 0.5
          ? matches.length + matches.length / b.length
          : 0;
      }),
    ),
  );
  let m = Math.max(...scores);
  return !m || scores.lastIndexOf(m) !== scores.indexOf(m)
    ? -1
    : scores.indexOf(m);
}
function needed(g) {
  return g.n >= 12 ? 3 : 2;
}
function judge(g, d) {
  let s = stories[g.id],
    guess = d.manual ? interpret(d.text || "") : Number(d.choice ?? -1);
  if (guess < 0) return "Уточните событие. Одного имени иногда мало.";
  if (found(g).length < needed(g) || !complete(g, g.objects[0]))
    return (
      "Пока мало улик. Найдите цель задания и ещё хотя бы " +
      (needed(g) - 1) +
      ". Версия сохранена."
    );
  if (guess !== g.id)
    return "Версия не согласуется со следами. Сравните находки ещё раз.";
  if (g.mode === 6) {
    if (found(g).length !== g.objects.length)
      return "Для двух историй извлеките все находки.";
    if (!g.objects.every((o) => !!o.reject === (o.role === 3)))
      return "Перенесите все находки второго события в отдельную группу на доске.";
    if (d.other !== stories[g.other].title) return "Уточните вторую историю.";
    if (d.before !== (g.id < 20 ? "Основное событие" : "Второе событие"))
      return "Сопоставьте время двух повествований.";
  }
  if (!objectiveDone(g))
    return g.training
      ? "Сначала восстановите ткань и соедините обе находки на доске."
      : objectives[g.v];
  let proofs = found(g).filter((o) => d.proof?.includes(o.key));
  if (proofs.length < needed(g) || !proofs.includes(g.objects[0]))
    return "Нужны основная находка и подтверждающие предметы.";
  if (proofs.some((o) => o.role === 3 || o.reject))
    return "В набор попала улика из другой истории или из исключённых.";
  if (proofs.every((o) => o.role === 0 || o.role === 2))
    return "Подберите более характерное подтверждение.";
  if (g.n >= 9 || g.mode === 5) {
    if (d.who !== s.who || d.book !== s.book || d.place !== s.site)
      return "Уточните героя, книгу и место.";
  }
  if (g.n >= 12 || g.mode === 5) {
    if (d.order?.join("") !== "012") return "Восстановите порядок событий.";
  }
  return "";
}

function objectiveDone(g) {
  let a = g.objects[0];
  return g.training
    ? a.done && found(g).length >= 2 && g.links.length > 0
    : [
        a.lit && a.done,
        a.done,
        a.sift && a.done,
        g.objects.filter((o) => o.measured).length >= 2 && a.done,
        g.objects.every((o) => !!o.reject === (o.role === 3)) &&
          g.objects.filter((o) => o.role === 3).every((o) => complete(g, o)),
      ][g.v];
}
function bearing(v) {
  let [a, b] = v.offset;
  return (
    "Отсюда " +
    Math.abs(a) +
    (a > 0 ? " вправо" : " влево") +
    ", затем " +
    Math.abs(b) +
    (b > 0 ? " вниз" : " вверх") +
    ". Там край. Повторить замер можно лупой."
  );
}
