let work,
  practicing = false,
  returnLab,
  boardPick = null,
  selectedItem;
function inspect(o) {
  let g = game,
    a = items[o.key],
    full = complete(g, o),
    main = o === g.objects[0];
  selectedItem = o;
  if (!full) return toast("Откройте весь контур.");
  let body = `<div class="center">${icon(a.pic, 112)}<div><span class="chip">${coord(o.parts[0], g.n)} · слой ${o.dep}</span> ${main ? '<span class="tag">Цель задания</span>' : ""}</div></div><p>${o.done ? a.info : o.clean ? "Пыль снята. Разберите детали в мастерской." : "Поверхность под слоем земли."}</p>${o.broken ? "<p>Лопата оставила трещину. Для укрепления нужен дополнительный этап.</p>" : ""}`;
  if (o.braced) body += "<small>Край закреплён накладкой.</small>";
  if (!o.done)
    body += btn(
      (o.clean ? "Восстановить" : "Очистить") + " в мастерской",
      "lab(selectedItem)",
      "primary wide",
    );
  else body += `<small>Игровая реконструкция • принадлежность условна</small>`;
  body += btn("Рассмотреть под лупой", "magnify(selectedItem)", "wide");
  if (g.v === 3 && !o.measured)
    body += btn("Измерить лентой", "measureSelected()", "wide");
  if (!g.training || o.done || g.step >= 7)
    body += btn(
      g.training && g.step === 7
        ? "Сопоставить на доске"
        : "Доска расследования",
      "board()",
      "soft wide",
    );
  body += btn("На раскоп", "hide();field(false)", "wide");
  sheet(a.name, body, () => {
    if (
      g.training &&
      g.step === 5 &&
      complete(g, g.objects[0]) &&
      !g.objects[0].done
    )
      lab(g.objects[0]);
  });
}
function measureSelected() {
  let z = act(game, selectedItem.parts[0], 6);
  save();
  toast(z.text);
  inspect(selectedItem);
}
function lab(o, cleanOnly = false, practice = false) {
  work = o;
  practicing = practice;
  if (!practice && o.lab === 0 && o.clean && !o.broken && complete(game, o))
    return finishLab();
  returnLab = cleanOnly;
  let a = items[o.key],
    r = random((practice ? o.key * 433 : game.seed) + o.key);
  o.puzzle ??= {
    mask: [],
    rot: seq(4).map(() => 1 + ~~(r() * 3)),
    order: [],
    pairs: [],
    patina: [],
    seed: ~~(r() * 99999),
  };
  renderLab();
}
function renderLab() {
  let o = work,
    a = items[o.key],
    p = o.puzzle,
    r = random(p.seed),
    t = !o.clean ? 0 : o.broken ? 1 : o.lab,
    body = "",
    desc = "";
  let size = `<div class="center"><b>${a.name}</b></div>`;
  if (t === 0) {
    desc = "Проведите кистью по земле, пока не проявится рисунок.";
    body =
      '<canvas id="dust" width="300" height="300"></canvas><div class="bar"><i id="dustPct"></i></div>';
  }
  if (t === 1) {
    desc =
      (o.broken ? "Укрепите трещину. " : "") +
      "Нажимайте фрагменты, пока они не сложатся в изображение. Тонкая линия должна пройти по внешнему краю.";
    body = `<div class="tiles">${p.rot.map((x, j) => btn(`<div style="transform:rotate(${x * 90}deg);border-${j < 2 ? "top" : "bottom"}:2px solid #ffc96a;border-${j % 2 ? "right" : "left"}:2px solid #ffc96a"><span style="left:${(-j % 2) * 100}%;top:${-Math.floor(j / 2) * 100}%">${icon(a.pic, 220)}</span></div>`, "turnTile(" + j + ")", "tile", 'aria-label="Фрагмент ' + (j + 1) + '"')).join("")}</div>`;
  }
  if (t === 2) {
    desc =
      "Соберите полевую запись по смыслу. Выберите полоски в порядке чтения. Совместите разрывы на полях.";
    let words = a.info.split(" "),
      m = Math.min(4, words.length),
      cuts = seq(m).map((i) =>
        words
          .slice(
            Math.floor((words.length * i) / m),
            Math.floor((words.length * (i + 1)) / m),
          )
          .join(" "),
      );
    let order = shuffle(seq(m), r);
    if (order[0] === 0) order.reverse();
    body =
      `<div class="paper">${p.order.map((i) => cuts[i]).join(" ") || "Начало записи…"}</div>` +
      order
        .map((i) =>
          btn(
            "◇◐◒◢"[i] + " &nbsp; " + cuts[i] + " &nbsp; " + "◐◒◢◆"[i],
            "strip(" + i + "," + m + ")",
            "wide",
            p.order.includes(i) ? "disabled" : "",
          ),
        )
        .join("") +
      btn("Начать заново", "work.puzzle.order=[];renderLab()", "wide soft");
  }
  if (t === 3) {
    desc =
      "Условный шифр экспедиции. Прочитайте ряд знаков слева направо по ключу и наберите цифры.";
    let marks = shuffle(["⋈", "⊙", "△", "⊕", "ϟ"], r),
      code = seq(4).map(() => ~~(r() * 5));
    body = `<p class="paper center" style="font-size:23px">${marks.map((m, i) => m + "=" + (i + 1)).join("　")}</p><h2 class="center">${code.map((i) => marks[i]).join("　")}</h2><p class="center">${p.order.map((i) => i + 1).join(" ") || "—"}</p><div class="row">${seq(
      5,
    )
      .map((i) => btn(i + 1, `digit(${i},'${code.join("")}')`, "round"))
      .join("")}</div>`;
  }
  if (t === 4) {
    desc =
      "Сопоставьте левые и правые осколки трёх предметов по их форме и цвету.";
    let pics = [
      a.pic,
      ...shuffle(
        [6, 8, 18, 19, 30, 31, 34, 11].filter((x) => x !== a.pic),
        r,
      ).slice(0, 2),
    ];
    let L = shuffle(seq(3), r),
      R = shuffle(seq(3), r);
    body = `<div class="grid">${seq(6)
      .map((i) => {
        let side = i % 2,
          j = (side ? R : L)[~~(i / 2)];
        return btn(
          `<div style="width:39px;overflow:hidden"><div style="width:78px;margin-left:${-side * 39}px">${icon(pics[j], 78)}</div></div>`,
          "pair(" + j + "," + side + ")",
          p.pairs.includes(j)
            ? "soft"
            : p.first === j && p.side === side
              ? "on"
              : "",
          p.pairs.includes(j)
            ? "disabled"
            : 'aria-label="Осколок ' + (i + 1) + '"',
        );
      })
      .join("")}</div>`;
  }
  if (t === 5) {
    desc =
      "Снимите отложения от самого светлого к самому тёмному. Ошибка возвращает последний слой.";
    let order = shuffle(seq(5), r);
    body = `<div class="patina">${icon(a.pic, 200)}${order.map((i, j) => (p.patina.includes(i) ? "" : btn("", `chipOff(${i})`, "round", `aria-label="Участок ${j + 1}" style="position:absolute;background:hsl(34,48%,${85 - i * 16}%);left:${[25, 56, 40, 18, 66][j]}%;top:${[24, 19, 47, 63, 59][j]}%"`))).join("")}</div>`;
  }
  sheet(labNames[t], size + "<p>" + desc + "</p>" + body, () => {
    if (practicing) return workshop();
    if (game.training && [3, 5].includes(game.step))
      toast("Коснитесь жёлтой клетки, чтобы продолжить.");
    field(false);
  });
  if (t === 0) dust();
}
function dust() {
  let d = $("#dust"),
    c = d.getContext("2d"),
    o = work,
    p = o.puzzle;
  function draw() {
    c.fillStyle = "#213249";
    c.fillRect(0, 0, 300, 300);
    sprite(c, items[o.key].pic, 18, 18, 264);
    let r = random(p.seed);
    for (let i = 0; i < 225; i++) {
      if (p.mask.includes(i)) continue;
      let x = (i % 15) * 20,
        y = ~~(i / 15) * 20;
      c.fillStyle = ["#a67547", "#95613b", "#bc8b53"][~~(r() * 3)];
      c.fillRect(x, y, 20, 20);
      for (let z = 0; z < 12; z++) {
        c.fillStyle = r() < 0.5 ? "#53372845" : "#ffe8a944";
        c.fillRect(x + ~~(r() * 18), y + ~~(r() * 18), 3, 2);
      }
    }
    $("#dustPct").style.width = Math.min(100, p.mask.length / 1.53) + "%";
  }
  function rub(e) {
    if (!d.hasPointerCapture(e.pointerId)) return;
    let b = d.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width) * 15,
      y = ((e.clientY - b.top) / b.height) * 15;
    let count = p.mask.length;
    for (let i = 0; i < 225; i++)
      if (
        !p.mask.includes(i) &&
        Math.hypot((i % 15) + 0.5 - x, ~~(i / 15) + 0.5 - y) <
          (state.repairs >= 10 && (practicing || game.mode !== 3) ? 2.75 : 2.28)
      )
        p.mask.push(i);
    if (count === p.mask.length) return;
    if (count % 4 === 0) sound(2);
    draw();
    if (p.mask.length >= 153) {
      o.clean = true;
      base = null;
      d.releasePointerCapture(e.pointerId);
      if (!practicing && game.training && game.step === 3) game.step = 4;
      if (returnLab && !practicing) {
        if (o.lab === 0 && !o.broken && complete(game, o)) return finishLab();
        save();
        field(false);
        return;
      }
      if (o.lab === 0 && !o.broken) return finishLab();
      save();
      renderLab();
    }
  }
  d.onpointerdown = (e) => {
    d.setPointerCapture(e.pointerId);
    rub(e);
  };
  d.onpointermove = rub;
  d.onpointerup = () => save();
  draw();
}
function turnTile(j) {
  sound(12);
  let o = work,
    p = o.puzzle;
  p.rot[j] = (p.rot[j] + 1) % 4;
  if (p.rot.every((x) => !x)) {
    if (o.broken) {
      o.broken = false;
      p.rot = [1, 3, 2, 1];
      if (o.lab !== 0) {
        save();
        return renderLab();
      }
    }
    return finishLab();
  }
  save();
  let e = document.querySelectorAll(".tile>div")[j];
  e.style.transform = "rotate(" + p.rot[j] * 90 + "deg)";
}
function strip(i, n) {
  let p = work.puzzle;
  p.order.push(i);
  sound(4);
  if (p.order.length === n) {
    if (p.order.every((v, i) => v === i)) return finishLab();
    p.order = [];
    toast("Края не совпадают. Начните со знака ◇.");
  }
  save();
  renderLab();
}
function digit(i, code) {
  let p = work.puzzle;
  p.order.push(i);
  if (!code.startsWith(p.order.join(""))) {
    p.order = [];
    toast("Сверьтесь с ключом");
  } else if (p.order.length === 4) return finishLab();
  save();
  renderLab();
}
function pair(i, side) {
  let p = work.puzzle;
  if (p.first == null || p.side === side) {
    p.first = i;
    p.side = side;
  } else {
    if (i === p.first) p.pairs.push(i);
    else toast("Срезы разные");
    p.first = null;
  }
  if (p.pairs.length === 3) return finishLab();
  save();
  renderLab();
}
function chipOff(i) {
  let a = work.puzzle.patina;
  sound(11);
  if (i === a.length) a.push(i);
  else {
    a.pop();
    toast("Начинайте со светлого участка");
  }
  if (a.length === 5) return finishLab();
  save();
  renderLab();
}
function finishLab() {
  let o = work;
  o.clean = o.done = true;
  state.repairs++;
  base = null;
  sound(11);
  if (practicing) {
    if (!o.sample && state.items[o.key]) state.items[o.key].done = true;
    save();
    return sheet(
      "Восстановлено",
      `<div class="center">${icon(items[o.key].pic, 125)}<h3>${items[o.key].name}</h3></div><p>${items[o.key].info}</p>` +
        btn("К другим предметам", "workshop()", "wide primary"),
      workshop,
    );
  }
  if (game.training && game.step === 5) game.step = 6;
  save();
  field(false);
  inspect(o);
}
function workshop() {
  let list = game ? found(game).filter((o) => !o.done) : [],
    stock = Object.keys(state.items).filter((k) => !state.items[k].done);
  page(
    "lab",
    "Мастерская",
    `<h3>Находки экспедиции</h3>${list.map((o) => btn(icon(items[o.key].pic) + items[o.key].name, "lab(game.objects[" + game.objects.indexOf(o) + "])", "wide")).join("") || '<p class="muted">Нет неоконченных работ на раскопе.</p>'}
${stock.length ? "<h3>Музейный фонд</h3>" + stock.map((k) => btn(icon(items[k].pic) + items[k].name, "practice(" + k + ",1)", "wide")).join("") : ""}
<h3>Учебные образцы</h3><p class="muted">Тренируйтесь без расхода материалов. Образцы не попадают в коллекцию.</p><div class="grid">${labNames.map((x, i) => btn(icon([35, 6, 9, 33, 8, 34][i], 55) + x, "practice(-1," + i + ")", "col")).join("")}</div>`,
  );
}
function practice(key, t) {
  let sample = [35, 6, 9, 33, 8, 34][t],
    a =
      key < 0
        ? items.find((a) => a && a.pic === sample) || items[0]
        : items[key];
  lab({ key: a.key, lab: t, clean: t !== 0, sample: key < 0 }, false, true);
}

function board() {
  if (!game) return home();
  let g = game,
    list = found(g);
  boardPick = null;
  let msg =
    g.mode === 6
      ? "Отнесите предметы из другой истории ко второй группе кнопками под доской. Цель задания остаётся в первой."
      : g.training
        ? "Нажмите на две карточки по очереди, чтобы связать их."
        : "Передвигайте карточки. Нажмите на две, чтобы связать их или снять связь. Через список ниже можно исключить примеси.";
  list.forEach(
    (o, j) => (o.pos ??= [j % 2 ? 74 : 26, 10 + Math.floor(j / 2) * 23]),
  );
  page(
    "board",
    "Доска расследования",
    `<p class="muted">${msg}</p>
<div class="board" style="height:${Math.max(180, Math.ceil(list.length / 2) * 127)}px"><svg id="threads"></svg>${list.map((o, i) => `<div role="button" tabindex="0" data-card="${o.key}" class="pin ${o.reject ? "reject" : ""}" style="left:${o.pos[0]}%;top:${o.pos[1] * 5.2 + 14}px">${icon(items[o.key].pic, 48)}<b>${items[o.key].name}</b><small>${coord(o.parts[0], g.n)} · слой ${o.dep}</small></div>`).join("") || '<p class="center" style="color:white">Здесь появятся извлечённые предметы.</p>'}</div>
<div class="row"><small id="pairs"></small>${btn("Упорядочить", "arrange()", "bare")}</div>
<div class="grid">${btn("На раскоп", "field(false)", "wide") + btn("Я знаю ответ", "answer()", "wide primary")}</div>
<details><summary>План участка и периоды</summary><canvas id="mini" width="360" height="360" style="width:100%;max-width:330px"></canvas><label>Моя датировка<select onchange="game.era=this.value;save()">${["Не определена", ...halls].map((h) => `<option ${g.era === h ? "selected" : ""}>${h}</option>`).join("")}</select></label></details>
<textarea placeholder="Моя версия, связи и сомнения…" oninput="game.note=this.value;save()">${esc(g.note)}</textarea>
${list.map((o) => `<section class="card"><div class="row"><b>${items[o.key].name}</b><span class="chip">${o.done ? "Изучено" : labNames[o.lab]}</span></div><p>${o.done ? items[o.key].info : "Слой " + o.dep + " • " + (o.measured ? o.w + " × " + o.h : "размер не измерен")}</p><div class="row">${btn("Осмотр", "inspect(game.objects[" + g.objects.indexOf(o) + "])", "soft small") + btn(g.mode === 6 ? (o.reject ? "В первую группу" : "Во вторую группу") : o.reject ? "Вернуть" : "Исключить", "reject(" + o.key + ")", "small")}</div></section>`).join("")}`,
    "field(false)",
  );
  $("#mini").getContext("2d").drawImage(terrain(g), 0, 0, 360, 360);
  document.querySelectorAll(".pin").forEach((el) => {
    let k = +el.dataset.card,
      o = list.find((o) => o.key === k),
      drag = false,
      p;
    el.onpointerdown = (e) => {
      p = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
      drag = false;
    };
    el.onpointermove = (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      let b = $(".board").getBoundingClientRect();
      if (!drag && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 7) return;
      drag = true;
      let x = Math.max(
          21,
          Math.min(79, ((e.clientX - b.left) / b.width) * 100),
        ),
        y = Math.max(55, Math.min(b.height - 55, e.clientY - b.top));
      el.style.left = x + "%";
      el.style.top = y + "px";
      o.pos = [x, (y - 14) / 5.2];
      threads();
    };
    el.onpointerup = () => {
      if (!drag) connect(k);
      save();
    };
    el.onkeydown = (e) => {
      if (e.key === "Enter") connect(k);
    };
  });
  threads();
}
function arrange() {
  game.objects.forEach((o) => delete o.pos);
  save();
  board();
}
function reject(k) {
  let o = game.objects.find((o) => o.key === k);
  o.reject = !o.reject;
  save();
  board();
}
function connect(k) {
  if (!boardPick && boardPick !== 0) {
    boardPick = k;
    document.querySelector('[data-card="' + k + '"]').classList.add("picked");
    return;
  }
  if (k !== boardPick) {
    let line = [boardPick, k].sort((a, b) => a - b).join(":"),
      a = game.links,
      i = a.indexOf(line);
    if (i >= 0) a.splice(i, 1);
    else a.push(line);
    if (game.training && a.length) {
      game.step = 8;
      toast("Улики связаны. Нажмите «Я знаю ответ».");
    }
  }
  boardPick = null;
  document
    .querySelectorAll(".pin")
    .forEach((e) => e.classList.remove("picked"));
  threads();
  save();
}
function threads() {
  if (screen !== "board") return;
  $("#pairs").textContent = "Связей · " + game.links.length;
  $("#threads").innerHTML = game.links
    .map((line) => {
      let [a, b] = line
        .split(":")
        .map((k) => document.querySelector('[data-card="' + k + '"]'));
      return a && b
        ? `<line stroke="#fcce64" stroke-width="4" x1="${a.offsetLeft}" y1="${a.offsetTop}" x2="${b.offsetLeft}" y2="${b.offsetTop}"/>`
        : "";
    })
    .join("");
}
addEventListener("resize", threads);
function answer() {
  let g = game,
    d = g.draft,
    s = stories[g.id],
    r = random(g.seed + 88),
    choices = shuffle(
      [
        g.id,
        ...shuffle(
          stories.map((s) => s.id).filter((i) => i !== g.id),
          r,
        ).slice(0, 3),
      ],
      r,
    );
  if (g.mode === 5) d.manual = true;
  d.proof ??= [];
  d.order ??= [];
  let select = (k, l, arr) =>
    `<label>${l}<select onchange="game.draft.${k}=this.value;save()"><option value="">Выберите…</option>${unique(
      arr,
    )
      .map((v) => `<option ${d[k] === v ? "selected" : ""}>${v}</option>`)
      .join("")}</select></label>`;
  let form =
    (g.mode !== 5
      ? btn(
          d.manual ? "Выбрать из списка" : "Написать своими словами",
          "game.draft.manual=!game.draft.manual;answer()",
          "bare",
        )
      : "") +
    (d.manual
      ? `<input placeholder="Какое это событие?" value="${esc(d.text)}" oninput="game.draft.text=this.value;save()">`
      : choices
          .map((k) =>
            btn(
              stories[k].title,
              "game.draft.choice=" + k + ";save();answer()",
              "wide " + (k === d.choice ? "on" : ""),
            ),
          )
          .join(""));
  form +=
    `<h3>Подтверждения · от ${needed(g)}</h3><small>Включите цель задания и характерную улику.</small>` +
    found(g)
      .map((o) =>
        btn(
          icon(items[o.key].pic, 32) +
            items[o.key].name +
            (o === g.objects[0] ? " • цель" : ""),
          "proof(" + o.key + ")",
          "wide small " + (d.proof.includes(o.key) ? "on" : ""),
        ),
      )
      .join("");
  if (!found(g).length)
    form += "<p>Находок пока нет. Версию можно сохранить до раскопок.</p>";
  if (g.n >= 9 || g.mode === 5)
    form += ["who", "book", "place"]
      .map((k, i) =>
        select(
          k,
          ["Персонаж", "Книга", "Место"][i],
          shuffle(
            choices.map((id) => stories[id][i === 2 ? "site" : k]),
            r,
          ),
        ),
      )
      .join("");
  if (
    (g.n >= 12 || g.mode === 5) &&
    d.proof.length >= needed(g) &&
    objectiveDone(g)
  )
    form +=
      "<h3>Что было раньше?</h3><small>Расставьте события по порядку.</small>" +
      shuffle([0, 1, 2], r)
        .map((i) =>
          btn(
            (d.order.includes(i) ? d.order.indexOf(i) + 1 + " · " : "") +
              s.events[i],
            "chron(" + i + ")",
            "wide small " + (d.order.includes(i) ? "soft" : ""),
          ),
        )
        .join("");
  if (
    (g.n >= 12 || g.mode === 5) &&
    !(d.proof.length >= needed(g) && objectiveDone(g))
  )
    form +=
      '<p class="muted">Хронология откроется после полевого задания и выбора улик.</p>';
  if (g.mode === 6) {
    let pool = shuffle(
      stories
        .filter((a) => a.id !== g.other && a.id !== g.id)
        .map((a) => a.title),
      r,
    );
    form +=
      "<h3>Вторая группа</h3>" +
      select(
        "other",
        "Какое это событие?",
        shuffle([stories[g.other].title, ...pool.slice(0, 4)], r),
      ) +
      select("before", "Что произошло раньше?", [
        "Основное событие",
        "Второе событие",
      ]);
  }
  sheet(
    "Моя версия",
    form +
      '<div id="verdict" role="status"></div>' +
      btn("Проверить версию", "submitAnswer()", "primary wide") +
      btn("Продолжить поиск", "field(false)", "wide"),
  );
}
function proof(k) {
  let a = game.draft.proof,
    i = a.indexOf(k);
  i < 0 ? a.push(k) : a.splice(i, 1);
  let top = $(".sheet").scrollTop;
  save();
  answer();
  $(".sheet").scrollTop = top;
}
function chron(i) {
  let a = game.draft.order;
  if (a.includes(i)) a.splice(a.indexOf(i), 1);
  else a.push(i);
  let top = $(".sheet").scrollTop;
  save();
  answer();
  $(".sheet").scrollTop = top;
}
function submitAnswer() {
  let g = game,
    reason = judge(g, g.draft);
  if (reason) {
    g.miss++;
    save();
    $("#verdict").innerHTML = '<p style="color:#a53621">' + reason + "</p>";
    $("#verdict").scrollIntoView({ block: "nearest" });
    return;
  }
  win();
}
function tips() {
  sheet(
    "Полевая помощь",
    btn("Правила и инструменты", "guide()", "wide soft") +
      ["Направление поиска", "Связь находок", "Библейский контекст"]
        .slice(0, game.mode === 5 ? 1 : 3)
        .map((x, i) => btn(i + 1 + " · " + x, "hint(" + i + ")", "wide"))
        .join("") +
      '<p class="muted">Помощь не тратит энергию. В испытании дня она влияет на результат.</p>' +
      btn("Завершить попытку", "endPanel()", "wide"),
  );
}
function hint(i) {
  let g = game,
    s = stories[g.id],
    list = found(g).filter((o) => o.role !== 3);
  g.hints++;
  save();
  if (i === 0) {
    let a = g.objects.find((o) => !complete(g, o));
    if (!a) return toast("Все предметы найдены. Проверьте доску.");
    blink = a.parts.find((i) => !exposed(g.cells[i])) ?? a.parts[0];
    hide();
    focusCell(blink);
    refresh("Изучите " + coord(blink, g.n) + " и соседние клетки.");
    return;
  }
  sheet(
    "Наблюдение",
    `<p>${i === 2 ? "Ищите среди повествований раздела «" + halls[s.hall] + "». " + s.events[0] + "." : list.length >= 2 ? "Сравните «" + items[list[0].key].name + "» и «" + items[list[1].key].name + "». Что могло их объединить? " + items[list[1].key].info : "Извлеките ещё предметы, чтобы установить связь."}</p>` +
      btn("К раскопкам", "field(false)", "wide"),
  );
}

function magnify(o) {
  let a = items[o.key];
  selectedItem = o;
  sheet(
    "Осмотр · " + a.name,
    `<div class="scope" style="border-radius:24px;overflow:auto;background:radial-gradient(#415774,#13243b);height:252px;text-align:center;padding:8px">${icon(a.pic, 230)}</div><label>Увеличение<input type="range" min="230" max="630" value="230" oninput="document.querySelector('.scope .icon').style.setProperty('--sz',this.value+'px')"></label><p>Слой ${o.dep} · ${o.measured ? o.w + " × " + o.h + " · " : ""}${o.done ? "Восстановлено" : o.broken ? "Нужна склейка" : o.clean ? "Очищено" : "Следы грунта"}</p><p>${o.done ? a.info : "Для уточнения деталей пройдите реставрацию."}</p>` +
      btn("Вернуться к находке", "inspect(selectedItem)", "wide"),
  );
}
