const imgs = {};
const sprites = ["icons", "extras", "inv0", "inv1", "inv2"];
for (let k of [...sprites, "ground", "places"]) {
  let im = (imgs[k] = new Image());
  im.onload = () => {
    if (screen === "field") paint();
  };
  im.src = "assets/" + k + ".webp";
}
function sprite(c, p, x, y, w, h = w) {
  let im = imgs[sprites[Math.floor(p / 36)]];
  if (!im.naturalWidth) return;
  let s = im.naturalWidth / 6;
  c.drawImage(im, (p % 6) * s, Math.floor((p % 36) / 6) * s, s, s, x, y, w, h);
}
let frame,
  canvas,
  base,
  cam,
  prev,
  ro,
  hit,
  points = {},
  dragged,
  lastPinch,
  activeFX,
  blink;
function field(reset = true) {
  hide();
  if (!game) return home();
  screen = "field";
  let g = game;
  app.innerHTML = `<div class="dig"><header class="digtop">${btn(svg("home"), "home()", "round", 'aria-label="В лагерь"')}<div class="grow"><h3>${regions[stories[g.id].region]}</h3><small>${modes[g.mode]} · ${g.n}×${g.n}</small></div><div class="energy" id="energy"></div>${btn(svg("help"), "tips()", "round", 'aria-label="Помощь"')}</header><div class="digmain"><div class="viewport"><canvas id="field" aria-label="Раскоп. Меняйте масштаб двумя пальцами или кнопками"></canvas><div class="zoom">${btn("−", "zoom(.74)") + btn("⊙", "centerCam()") + btn("+", "zoom(1.35)")}</div></div><div class="controls"><div id="mission"></div><div id="note"></div><div class="toolbelt"></div><div class="grid" id="actions"></div></div></div></div>`;
  canvas = $("#field");
  points = {};
  if (reset) {
    blink = null;
    activeFX = null;
  }
  if (reset || !cam) cam = { z: 1, x: 0, y: 0 };
  ro?.disconnect();
  ro = new ResizeObserver(() => {
    if (screen === "field") paint();
  });
  ro.observe(canvas);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (!Object.keys(points).length) dragged = false;
    points[e.pointerId] = [e.clientX, e.clientY];
    lastPinch = distance();
    if (lastPinch) dragged = true;
  };
  canvas.onpointermove = (e) => {
    let p = points[e.pointerId];
    if (!p) return;
    let dx = e.clientX - p[0],
      dy = e.clientY - p[1];
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true;
    points[e.pointerId] = [e.clientX, e.clientY];
    let d = distance();
    if (d && lastPinch) zoom(d / lastPinch);
    else {
      cam.x += dx;
      cam.y += dy;
      schedule();
    }
    lastPinch = d;
  };
  canvas.onpointercancel = (e) => {
    delete points[e.pointerId];
    dragged = true;
  };
  canvas.onpointerup = (e) => {
    delete points[e.pointerId];
    if (dragged || !hit) return;
    let b = canvas.getBoundingClientRect(),
      x = Math.floor((e.clientX - b.left - hit.x) / hit.w),
      y = Math.floor((e.clientY - b.top - hit.y) / hit.h);
    if (x >= 0 && y >= 0 && x < g.n && y < g.n) tap(y * g.n + x);
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 0.85);
  };
  scrollTo(0, 0);
  if (reset) base = null;
  refresh(g.message);
  paint();
}
function distance() {
  let [a, b] = Object.values(points);
  return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
}
function schedule() {
  if (!frame)
    frame = requestAnimationFrame(() => {
      frame = null;
      if (screen === "field") paint();
    });
}
function zoom(f) {
  let z = cam.z;
  cam.z = Math.max(1, Math.min(5, z * f));
  cam.x *= cam.z / z;
  cam.y *= cam.z / z;
  schedule();
}
function centerCam() {
  cam = { z: 1, x: 0, y: 0 };
  schedule();
}
function focusCell(i) {
  let [x, y] = xy(i, game.n);
  if (game.n >= 12) cam.z = game.n / 8;
  let b = canvas.getBoundingClientRect(),
    s = (Math.min(b.width, b.height / 0.94) * cam.z * 0.77) / game.n;
  cam.x = (game.n / 2 - x - 0.5) * s;
  cam.y = (game.n / 2 - y - 0.5) * s * 0.94;
  schedule();
}
function terrain(g, B, dirty = -1) {
  let S = 52,
    n = g.n;
  if (!B) {
    B = document.createElement("canvas");
    B.width = B.height = n * S;
    dirty = -1;
  }
  let c = B.getContext("2d");
  c.imageSmoothingEnabled = false;
  let palettes = [
    "#eeb665",
    "#d89a55",
    "#c67a4c",
    "#b78b66",
    "#8e7c72",
    "#99805e",
  ];
  for (let [i, a] of g.cells.entries()) {
    if (a.void || (dirty >= 0 && dirty !== i)) continue;
    let x = (i % n) * S,
      y = Math.floor(i / n) * S,
      r = random((i + 73) * 17333 + g.seed),
      d = a.level,
      k = a.ground[d] ?? 4,
      dep = Math.min(9, d * 3),
      open = exposed(a);
    c.save();
    c.translate(x, y);
    c.fillStyle = "#653a24";
    c.fillRect(0, 0, S, S);
    c.fillStyle = open ? "#79442c" : palettes[k];
    c.fillRect(1, 1 + dep, S - 2, S - 3 - dep);
    c.fillStyle = "rgba(69,28,21," + (d * 0.095 + r() * 0.09) + ")";
    c.fillRect(1, 1, S - 2, S - 2);
    if (a.track && !d) {
      c.fillStyle = "#fff5cb31";
      c.fillRect(2, 2, S - 4, S - 5);
    }
    for (let j = 0; j < 90; j++) {
      c.fillStyle = r() < 0.45 ? "#fff5b422" : "#63321519";
      c.fillRect(
        2 + ~~(r() * 46),
        2 + ~~(r() * 46),
        1 + ~~(r() * 4),
        1 + ~~(r() * 2),
      );
    }
    c.fillStyle = "#fff2ac66";
    c.fillRect(1, 1 + dep, 49, 2);
    c.fillRect(1, 2 + dep, 2, 47 - dep);
    c.fillStyle = "#52201145";
    c.fillRect(1, 48, 50, 3);
    if (!open) {
      for (let j = 0; j < [3, 5, 4, 13, 9, 3][k]; j++) {
        let z = ~~(r() * (k === 4 ? 15 : k === 3 ? 6 : 5)) + 3,
          X = ~~(r() * (47 - z)) + 2,
          Y = ~~(r() * (44 - z - dep)) + dep + 3;
        c.fillStyle = k === 4 ? "#574843" : "#793b235d";
        c.fillRect(X, Y + 2, z, z * 0.69);
        c.fillStyle = k === 4 ? "#b8a797" : "#d59458";
        c.fillRect(X + 1, Y, z - 1, z * 0.52);
        c.fillStyle = "#fff5c88c";
        c.fillRect(X + 1, Y, z * 0.62, 2);
      }
      if (k === 1 || k === 5) {
        c.strokeStyle = "#694022a6";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(11, 14);
        c.lineTo(21, 24);
        c.lineTo(19, 31);
        c.lineTo(29, 38);
        c.moveTo(21, 24);
        c.lineTo(34, 21);
        c.stroke();
      }
      if (a.sign) {
        c.fillStyle = "#6b381c83";
        c.beginPath();
        c.ellipse(26, 29, 18, 10, -0.3, 0, 7);
        c.fill();
        c.fillStyle = [
          "",
          "#2c6881",
          "#302638",
          "#ad5423",
          "#9b2e39",
          "#6d2fb8",
          "#008674",
        ][a.sign];
        c.beginPath();
        c.moveTo(13, 31);
        c.lineTo(24, 18);
        c.lineTo(38, 22);
        c.lineTo(31, 35);
        c.closePath();
        c.fill();
        c.strokeStyle = "#ffdc86";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(15, 30);
        c.lineTo(25, 20);
        c.lineTo(37, 23);
        c.stroke();
        c.fillStyle = "#fff7d1";
        c.fillRect(37, 11, 3, 11);
        c.fillRect(33, 15, 11, 3);
        if (a.radius) {
          c.strokeStyle = a.sign === 5 ? "#40187c" : "#075348";
          c.lineWidth = 7;
          let path = new Path2D(
            a.sign === 5 ? "M24 7L42 25L24 43L6 25Z" : "M10 10H40V40H10Z",
          );
          c.stroke(path);
          c.strokeStyle = "#fff";
          c.lineWidth = 3;
          c.stroke(path);
        }
      }
    }
    c.restore();
  }
  for (let o of g.objects) {
    if (dirty >= 0 && !o.parts.includes(dirty)) continue;
    let p = o.parts.filter((i) => exposed(g.cells[i]));
    if (!p.length) continue;
    let [x, y] = xy(o.parts[0], n);
    c.save();
    c.beginPath();
    p.forEach((i) => c.rect((i % n) * S, Math.floor(i / n) * S, S, S));
    c.clip();
    c.fillStyle = complete(g, o) ? "#205555" : "#4a2d21";
    c.fillRect(x * S + 1, y * S + 1, o.w * S - 2, o.h * S - 2);
    if ((o.box && !o.lit) || (o.grit && !o.sift))
      p.forEach((i) =>
        sprite(
          c,
          o.box ? 43 : 40,
          (i % n) * S + 8,
          Math.floor(i / n) * S + 8,
          36,
        ),
      );
    else {
      sprite(
        c,
        items[o.key].pic,
        x * S + 3,
        y * S + 3,
        o.w * S - 6,
        o.h * S - 6,
      );
      if (!o.clean) {
        c.fillStyle = "#92512f55";
        c.fillRect(x * S, y * S, o.w * S, o.h * S);
      }
    }
    c.restore();
  }
  return B;
}
function paint() {
  if (!canvas || !game || screen !== "field") return;
  let g = game,
    n = g.n,
    b = canvas.getBoundingClientRect(),
    W = b.width,
    H = b.height,
    pr = Math.min(devicePixelRatio || 1, 2);
  if (
    canvas.width !== Math.round(W * pr) ||
    canvas.height !== Math.round(H * pr)
  ) {
    canvas.width = Math.round(W * pr);
    canvas.height = Math.round(H * pr);
  }
  let c = canvas.getContext("2d"),
    s = Math.min(W, H / 0.94) * cam.z,
    w = (s * 0.77) / n,
    h = w * 0.94;
  c.setTransform(pr, 0, 0, pr, 0, 0);
  c.imageSmoothingEnabled = false;
  c.fillStyle = "#78432b";
  c.fillRect(0, 0, W, H);
  cam.x =
    Math.sign(cam.x) * Math.min(Math.abs(cam.x), Math.max(0, (s - W) / 2));
  cam.y =
    Math.sign(cam.y) *
    Math.min(Math.abs(cam.y), Math.max(0, (s * 0.94 - H) / 2));
  let X = (W - w * n) / 2 + cam.x,
    Y = (H - h * n) / 2 + cam.y;
  hit = { x: X, y: Y, w, h };
  if (imgs.ground.naturalWidth) {
    c.drawImage(imgs.ground, 0, 0, W, H);
    c.drawImage(
      imgs.ground,
      W / 2 + cam.x - s / 2,
      H / 2 + cam.y - s * 0.47,
      s,
      s * 0.94,
    );
  }
  c.fillStyle = "#42231199";
  c.fillRect(X - 2, Y - 1, w * n + 4, h * n + 6);
  if (!base) base = terrain(g);
  c.drawImage(base, X, Y, w * n, h * n);
  let reg = stories[g.id].region;
  if (imgs.places.naturalWidth && cam.z < 1.05) {
    let a = scene(reg),
      sh = imgs.places.naturalHeight / 4,
      sw = imgs.places.naturalWidth / 3;
    c.drawImage(
      imgs.places,
      (a % 3) * sw,
      Math.floor(a / 3) * sh + sh * 0.32,
      sw,
      sh * 0.27,
      0,
      0,
      W,
      Y,
    );
    c.fillStyle = "#43231388";
    c.fillRect(0, Y - 3, W, 3);
  }
  c.fillStyle = [
    "#545c9a21",
    "#e54b0a15",
    "#a1b72116",
    "#fac1150c",
    "#e9512014",
    "#41745d23",
    "#fbbf240a",
    "#a7b82a11",
    "#41216b32",
    "#0e8aaf18",
    "#fdce640d",
    "#2e829922",
  ][reg];
  c.fillRect(0, 0, W, H);
  let target = tutorTarget(),
    v = g.focus >= 0 ? visible(g, g.focus) : null;
  for (let [i, a] of g.cells.entries()) {
    let x = X + (i % n) * w,
      y = Y + Math.floor(i / n) * h;
    if (a.void || x + w < 0 || x > W || y + h < 0 || y > H) continue;
    if ((a.level && a.obj < 0 && exposed(a)) || a.scan != null) {
      let num = a.scan ?? visible(g, i).count;
      c.font = "bold " + Math.min(21, w * 0.48) + "px sans-serif";
      c.textAlign = "center";
      c.fillStyle = a.scan != null ? "#65ffff" : "#fff";
      c.shadowColor = "#502b16";
      c.shadowBlur = 4;
      c.fillText(num, x + w * 0.5, y + h * 0.68);
      c.shadowBlur = 0;
    }
    if (a.flag) sprite(c, 46, x + w * 0.5, y, w * 0.5);
    if (a.dx && exposed(a)) {
      c.font = "bold " + Math.min(14, w * 0.29) + "px sans-serif";
      c.fillStyle = "#ffdb81";
      c.textAlign = "center";
      c.fillText("✥", x + w * 0.21, y + h * 0.32);
    }
    let mark = i === target || i === blink || v?.next.includes(i);
    if (mark || i === g.focus) {
      c.lineWidth = mark ? 3 : 2;
      c.strokeStyle = mark ? "#fff069" : "#fff";
      c.strokeRect(x + 2, y + 2, w - 4, h - 4);
      if (mark) {
        c.fillStyle = "#fffba331";
        c.fillRect(x, y, w, h);
      }
    }
  }
  // Show both measured contours while consulting either mark. No hidden target is read.
  if (v?.radius)
    for (let j = 0; j < g.cells.length; j++) {
      const a = g.cells[j];
      if (!a.radius || !exposed(a)) continue;
      const k = a.sign === 5,
        ink = k ? "#652ac6" : "#00796a";
      for (let i of contour(n, j, a.sign, a.radius)) {
        if (g.cells[i].void) continue;
        let x = X + (i % n) * w,
          y = Y + Math.floor(i / n) * h,
          p = k ? 0.09 : 0.21;
        c.strokeStyle = ink;
        c.lineWidth = Math.max(1.5, w * 0.06);
        c.strokeRect(x + p * w, y + p * h, w * (1 - p * 2), h * (1 - p * 2));
      }
      let x = X + ((j % n) + 0.5) * w,
        y = Y + (Math.floor(j / n) + 0.5) * h;
      c.fillStyle = ink;
      c.fillRect(x - w * 0.5, y - h * 0.5, w, h);
      c.textAlign = "center";
      c.fillStyle = "#fff";
      c.font = "bold " + Math.max(9, w * 0.36) + "px sans-serif";
      c.fillText((k ? "◇" : "□") + a.radius, x, y + h * 0.13);
    }
  if (activeFX && !state.options.still) {
    let { i, tool, start } = activeFX,
      t = (performance.now() - start) / 460;
    if (t < 1) {
      let x = X + ((i % n) + 0.5) * w,
        y = Y + (Math.floor(i / n) + 0.5) * h;
      c.save();
      c.translate(x, y);
      c.globalAlpha = 1 - t;
      for (let j = 0; j < 17; j++) {
        c.fillStyle = j % 3 ? "#ffe0a2" : "#a06539";
        c.fillRect(
          Math.sin(j * 3) * w * t,
          (-Math.abs(Math.cos(j)) * 1.6 * t + 1.5 * t * t) * h,
          3 + (j % 3),
          4,
        );
      }
      c.rotate(
        [-0.7, 0.45, 0.2, -1, 0.1, 0.15, 0.4, 0.1, 1, 0.6, -0.2][tool] *
          Math.sin(t * 5),
      );
      sprite(
        c,
        36 + tool,
        -21 + Math.sin(t * 15) * (tool === 4 ? 10 : 2),
        -48 + 22 * Math.sin(t * 3),
        46,
      );
      c.restore();
      schedule();
    } else activeFX = null;
  }
}
function tutorTarget() {
  if (!game?.training) return -1;
  return [11, 11, 11, 11, 12, 12, 6, 6, -1][game.step] ?? -1;
}
const instructions = [
  "Выберите совок. Он снимает землю по одному слою.",
  "Коснитесь жёлтой клетки с синим осколком.",
  "Открылся край ткани. Выберите кисть.",
  "Коснитесь ткани и смахните пыль пальцем.",
  "Жёлтая рамка справа отмечает продолжение. Выберите совок.",
  "Раскопайте соседнюю часть, затем поверните лоскуты.",
  "Теперь откройте второй след совком.",
  "Нажмите «Доска» и свяжите две находки.",
  "Откройте «Я знаю ответ». Выберите историю и две улики.",
];
function refresh(msg) {
  let g = game,
    inf = g.mode === 2 || g.training;
  if (screen !== "field") return;
  $("#energy").innerHTML = svg("bolt") + (inf ? "∞" : g.energy);
  $("#mission").innerHTML =
    `<div class="obj"><div class="row"><b>${g.training ? "Обучение · " + (g.step + 1) + "/9" : formatRoute(g.id, g.v)}</b>${btn(g.training ? "Пропустить" : "Задача", g.training ? "skip()" : "task()", "bare small", 'style="min-height:20px;padding:2px"')}</div><small>${g.training ? "Идите по подсвеченным шагам" : g.mode === 6 ? "Извлеките всё и разделите истории на доске. " + found(g).length + " из " + g.objects.length : objectiveDone(g) ? "Задача выполнена. Проверьте свою версию." : objectives[g.v]}</small></div>`;
  $("#note").textContent = g.training
    ? instructions[g.step]
    : msg ||
      "Копайте совком у искр. Красный след даст направление, синий может скрывать предмет.";
  $(".toolbelt").innerHTML = g.kit
    .map((k) =>
      btn(
        icon(36 + k, 34) +
          tools[k] +
          (!inf && g.dur[k] != null ? `<sup>${g.dur[k]}</sup>` : ""),
        "pick(" + k + ")",
        (g.tool === k ? "on " : "") +
          (g.training && { 0: 1, 2: 2, 4: 1 }[g.step] === k ? "pulse" : ""),
        'data-tool="' + k + '"',
      ),
    )
    .join("");
  $("#actions").innerHTML =
    btn(
      svg("book") + "Доска · " + found(g).length,
      "board()",
      "soft " + (g.training && g.step === 7 ? "pulse" : ""),
    ) +
    btn(
      "Я знаю ответ",
      "answer()",
      "primary " + (g.training && g.step === 8 ? "pulse" : ""),
    );
  schedule();
}
function pick(k) {
  let g = game;
  g.tool = k;
  if (g.training && { 0: 1, 2: 2, 4: 1 }[g.step] === k) g.step++;
  g.message = tools[k] + " · " + helpTools[k];
  refresh(g.message);
  save();
}
function tap(i) {
  let g = game,
    k = g.tool;
  if (
    g.training &&
    (![1, 3, 5, 6].includes(g.step) ||
      i !== tutorTarget() ||
      k !== (g.step === 3 ? 2 : 1))
  )
    return toast(instructions[g.step]);
  let z = act(g, i, k);
  if (z.fail) {
    toast(z.text);
    if (z.text.startsWith("Энергии")) endPanel();
    return;
  }
  let o = g.objects[g.cells[i].obj];
  g.focus = i;
  blink = null;
  activeFX = { i, tool: k, start: performance.now() };
  sound(k);
  if (g.training && g.step === 1) g.step = 2;
  if (g.training && g.step === 6) g.step = 7;
  base = terrain(g, base, i);
  g.message = coord(i, g.n) + " · " + z.text;
  refresh(g.message);
  paint();
  save();
  if (z.event === "magnify") return magnify(o);
  if (z.event === "clean") return o.done ? inspect(o) : lab(o, true);
  if (z.event === "lab")
    return complete(g, o)
      ? o.done
        ? inspect(o)
        : lab(o)
      : toast("Сначала откройте весь контур.");
  if (z.event === "found" || (z.event === "look" && complete(g, o))) inspect(o);
  else if (z.event === "look" && o && exposed(g.cells[i]))
    toast(
      z.text +
        " " +
        visible(g, i)
          .next.map((j) => coord(j, g.n))
          .join(", "),
    );
}
function task() {
  let g = game;
  sheet(
    formatRoute(g.id, g.v),
    `<p>${objectives[g.v]}</p><p>Главный след — ${["тёмный провал", "синий край крупного предмета", "медный блеск", "один из следов на тропе", "несколько разных слоёв"][g.v]}. Основной предмет отмечен в карточке после извлечения.</p><p>Подтвердите версию двумя уликами, включая основную, на поле от 12 × 12 — тремя. Восстановление можно выполнить на доске.</p><small>Укрепляющие накладки для лопаты · ${g.patches} / 3<br>Код участка · ${g.seed}</small>` +
      btn("Инструменты и обозначения", "guide()", "wide") +
      btn("Завершить попытку", "endPanel()", "wide"),
  );
}
function endPanel() {
  sheet(
    "Завершить раскопки?",
    `<p>Даже без энергии можно работать с находками и выдвинуть версию. Новая попытка доступна сразу.</p>` +
      btn("Вернуться к находкам", "board()", "wide primary") +
      btn("Повторить участок", "retry()", "wide") +
      btn("Завершить без результата", "abandon()", "wide"),
  );
}
function retry() {
  let g = game;
  game = generate(g.seed, g.id, g.v, g.n, g.mode, g.kit, g.run);
  if (g.mode === 3) game.day = g.day;
  save();
  field();
}
function abandon() {
  game = null;
  save();
  home();
}
