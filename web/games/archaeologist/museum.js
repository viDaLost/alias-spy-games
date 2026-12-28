let room = 0,
  displayScale = 1,
  placing = null,
  chosen = 0;
const hallOpen = (h) =>
  h === 0 || state.won.some((id) => stories[id].hall === h) || rank() >= h + 1;
function museum(h = room, auto = null) {
  if (!hallOpen(h)) h = 0;
  room = h;
  placing = auto;
  let m = (state.halls[h] ??= {
      slots: Array(6).fill(null),
      light: 0,
      decor: 0,
    }),
    slots = m.slots;
  let opts = halls
    .map(
      (s, i) =>
        `<option value="${i}" ${h === i ? "selected" : ""}>${i + 1} · ${s}${hallOpen(i) ? "" : " · закрыт"}</option>`,
    )
    .join("");
  let spots = (m.spots ??= defaultSpots());
  page(
    "museum",
    "Мой музей",
    `<select aria-label="Зал" onchange="switchHall(+this.value)">${opts}</select><div class="row"><small>${auto != null ? "Коснитесь витрины для размещения" : "Перетащите витрину на свободное место или поменяйте две местами"}</small><div class="flex">${btn("−", "scaleRoom(-.25)", "small") + btn("+", "scaleRoom(.25)", "small")}</div></div>
<div class="gallery"><div class="room light${m.light} decor${m.decor}">${sparks()}<div class="exTitle">${esc(m.title || halls[h])}</div><div class="furnish">${icon([169, 170, 171, 172, 174, 173, 167, 175, 176][h], 65)}</div>${slots.map((k, i) => `<button aria-label="Витрина ${i + 1}" class="case" data-case="${i}" style="top:${spots[i][1]}%;left:${spots[i][0]}%">${k == null ? "<b>＋</b>" : icon(items[k].pic, 69)}<span>${k == null ? "Витрина " + (i + 1) : items[k].name}</span></button>`).join("")}</div></div>
<div class="grid">${btn("Свет · " + ["Утро", "Сумерки", "Янтарь"][m.light], "roomStyle(0)", "soft") + btn("Декор · " + ["Кедр", "Лазурь", "Золото"][m.decor], "roomStyle(1)", "soft")}</div>
<div class="row">${btn("Подписать выставку", "nameExhibition()", "small") + btn("Выровнять витрины", "resetSpots()", "small")}</div>
<h3>Фонд музея</h3><div class="grid">${
      Object.keys(state.items)
        .sort(
          (a, b) =>
            +(stories[items[b].story].hall === h) -
            +(stories[items[a].story].hall === h),
        )
        .map((k) =>
          btn(
            icon(items[k].pic) + items[k].name,
            "place(" + k + ")",
            +k === auto ? "on small" : "small",
          ),
        )
        .join("") || btn("Найти первый экспонат", "tutorial()", "primary")
    }</div>`,
  );
  scaleRoom(0);
  let gal = $(".gallery");
  gal.scrollLeft = (gal.scrollWidth - gal.clientWidth) / 2;
  document.querySelectorAll(".case").forEach((el) => {
    let moved, p;
    el.onpointerdown = (e) => {
      p = [e.clientX, e.clientY];
      el.setPointerCapture(e.pointerId);
      moved = false;
    };
    el.onpointermove = (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      let dx = e.clientX - p[0],
        dy = e.clientY - p[1];
      if (Math.hypot(dx, dy) > 8) {
        moved = true;
        el.style.zIndex = 5;
        el.style.transform =
          "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px))";
      }
    };
    el.onpointerup = (e) => {
      let i = +el.dataset.case;
      if (!moved) return caseClick(i);
      el.style.pointerEvents = "none";
      let target = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest(".case");
      let rect = $(".room").getBoundingClientRect();
      let x = Math.max(
          15,
          Math.min(85, ((e.clientX - rect.x) * 100) / rect.width),
        ),
        y = Math.max(
          28,
          Math.min(80, ((e.clientY - rect.y) * 100) / rect.height),
        );
      if (target) {
        let j = +target.dataset.case;
        [slots[i], slots[j]] = [slots[j], slots[i]];
        sound(12);
      } else if (
        spots.some(
          ([u, v], k) =>
            k !== i && Math.abs(x - u) < 27 && Math.abs(y - v) < 29,
        )
      ) {
        toast("Слишком близко к соседней витрине.");
        el.style.cssText = "top:" + spots[i][1] + "%;left:" + spots[i][0] + "%";
        return;
      } else {
        spots[i] = [x, y];
        sound(11);
      }
      save();
      const scroll = [gal.scrollLeft, gal.scrollTop];
      museum(h);
      $(".gallery").scrollTo(...scroll);
    };
    el.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") caseClick(+el.dataset.case);
    };
  });
}
function defaultSpots() {
  return seq(6).map((i) => [[20, 50, 80][i % 3], i < 3 ? 48 : 78]);
}
function resetSpots() {
  state.halls[room].spots = defaultSpots();
  save();
  museum(room);
}
function nameExhibition() {
  sheet(
    "Подпись выставки",
    '<label>Название<input id="exName" maxlength="34" placeholder="' +
      halls[room] +
      '" value="' +
      esc(state.halls[room].title) +
      '"></label><p class="muted">У каждого зала своя подпись. Оставьте поле пустым, чтобы вернуть название зала.</p>' +
      btn("Сохранить подпись", "renameHall()", "wide primary"),
  );
}
function renameHall() {
  state.halls[room].title = $("#exName").value.trim().slice(0, 34);
  save();
  museum(room);
}
function switchHall(h) {
  if (!hallOpen(h)) {
    toast("Откройте историю из зала «" + halls[h] + "».");
    return museum(room);
  }
  museum(h);
}
function scaleRoom(d) {
  displayScale = Math.min(2, Math.max(1, displayScale + d));
  $(".room").style.width =
    Math.max(310, $(".gallery").clientWidth) * displayScale + "px";
}
function roomStyle(n) {
  let m = state.halls[room],
    key = n ? "decor" : "light";
  m[key] = (m[key] + 1) % 3;
  save();
  museum(room);
}
function place(k) {
  museum(room, k);
  toast("Выберите витрину для размещения");
}
function caseClick(i) {
  let slots = state.halls[room].slots,
    k = slots[i];
  if (placing != null) {
    let old = slots.indexOf(placing);
    if (old !== -1) slots[old] = k;
    slots[i] = placing;
    state.placed = true;
    sound(11);
    save();
    museum(room);
    toast("Экспонат в витрине");
    return;
  }
  if (k != null) return exhibit(k, i);
  let ks = Object.keys(state.items);
  sheet(
    "Выберите экспонат",
    ks
      .map((key) =>
        btn(
          icon(items[key].pic) + items[key].name,
          `placing=${key};caseClick(${i})`,
          "wide",
        ),
      )
      .join("") || btn("Отправиться на раскопки", "setup()", "wide primary"),
  );
}
function exhibit(k, i = -1) {
  let a = items[k],
    s = stories[a.story],
    p = state.items[k];
  chosen = k;
  sheet(
    a.name,
    `<div class="center">${icon(a.pic, 172)}<div class="row"><span class="chip">${kindNames[category(a)]}</span><b>× ${p.count}</b></div></div>
<h3>${s.title}</h3><small>${s.site} · ${halls[s.hall]} · ${s.ref}</small><p>${a.info}</p><p>${p.done ? "Восстановлено" : ["Без утрат", "Потёртости", "Сколы"][p.wear]} · ${["Обычный", "Редкий", "Очень редкий"][p.rarity]} · слой ${p.dep}</p><small>${statusText}</small>` +
      (state.won.includes(s.id)
        ? btn("Читать историю", "storyPage(" + s.id + ")", "wide soft")
        : "") +
      (!p.done ? btn("В мастерскую", "practice(" + k + ",1)", "wide") : "") +
      (i >= 0
        ? btn(
            "Убрать в фонд",
            "state.halls[room].slots[" + i + "]=null;save();museum(room)",
            "wide",
          )
        : btn(
            "Поставить в музее",
            "museum(" + s.hall + "," + k + ")",
            "wide primary",
          )),
  );
}
function collection(cat = -1) {
  let data = items.filter((a) => a && (cat === -1 || category(a) === cat)),
    have = data.filter((a) => state.items[a.key]).length;
  page(
    "collection",
    "Коллекции",
    `<select aria-label="Категория" onchange="collection(+this.value)">${["Все экспонаты", ...kindNames].map((n, i) => `<option value="${i - 1}" ${i - 1 === cat ? "selected" : ""}>${n}</option>`).join("")}</select><p>Собрано ${have} из ${data.length}</p>${bar(have / data.length)}
<p class="muted">Повторная находка восполняет утраты. После трёх экземпляров предмет восстанавливается из запасных частей.</p><div class="inventory">${data.map((a) => (state.items[a.key] ? btn(icon(a.pic, 68) + a.name, "exhibit(" + a.key + ")", "col small") : `<div class="missing">${icon(a.pic, 54)}<small>${regions[stories[a.story].region]}</small></div>`)).join("")}</div>`,
  );
}
function badges() {
  let list = [
    ["Первый след", state.won.length, 1],
    ["Хранитель", +!!state.placed, 1],
    ["Уверенная рука", state.repairs, 10],
    ["Знаток историй", state.won.length, 30],
    ["Неутомимый", state.record, 5],
    ["Без подсказок", state.solo || 0, 5],
    ["Полный фонд", Object.keys(state.items).length, 153],
  ];
  page(
    "badges",
    "Достижения",
    `<h2>${ranks[rank()]} · ${state.xp} XP</h2>${list.map(([n, x, t]) => `<div class="card"><div class="row"><b>${n}</b><span class="${x >= t ? "tag" : "chip"}">${x >= t ? "Получено" : x + " / " + t}</span></div>${bar(x / t)}</div>`).join("")}<h3>Звания</h3>${ranks.map((n, i) => `<p class="row"><span>${n}</span><span class="${rank() >= i ? "tag" : "chip"}">${threshold[i]} XP</span></p>`).join("")}<p>С 3-го звания доступен ещё один карман для инструментов. После десяти реставраций кисть становится шире.</p>`,
  );
}
function win() {
  let g = game,
    s = stories[g.id],
    before = hallOpen(s.hall),
    first = !state.won.includes(s.id),
    list = found(g),
    score = Math.max(
      0,
      2000 - g.actions * 4 - g.used * 3 - g.hints * 100 - g.miss * 150,
    );
  let xp =
    (first ? 60 : 20) +
    list.filter((o) => o.done).length * 9 +
    (g.hints ? 0 : 15) +
    (g.mode !== 2 && g.energy > g.start * 0.3 ? 10 : 0) +
    10 * g.objects.filter((o) => o.lit).length +
    (g.n >= 12 ? 20 : 0) +
    g.draft.proof.length * 4;
  if (first) state.won.push(g.id);
  if (g.mode === 6) {
    if (!state.won.includes(g.other)) {
      state.won.push(g.other);
      xp += 60;
    }
    state.notes[g.other] = {
      ...state.notes[g.other],
      keys: list
        .filter((o) => o.role === 3)
        .map((o, i) => [o.key, i === 0 ? 2 : 1]),
    };
  }
  for (let o of list) {
    let p = (state.items[o.key] ??= {
      count: 0,
      wear: o.wear,
      dep: o.dep,
      rarity: Math.min(
        2,
        +(o.dep >= 3) + +(o.box || o.parts.length >= 3 || o.lab === 3),
      ),
    });
    p.count++;
    p.wear = Math.max(0, Math.min(p.wear, o.wear) - +(p.count > 1));
    p.done = !!p.done || o.done || p.count >= 3;
  }
  if (!g.hints) state.solo = (state.solo || 0) + 1;
  if (s.ids.every((k) => state.items[k]) && !state.notes[g.id]?.set) xp += 40;
  state.notes[g.id] = {
    set: s.ids.every((k) => state.items[k]),
    log: [state.notes[g.id]?.log, g.note].filter(Boolean).join("\n"),
    keys: list.map((o) => [o.key, o.role]),
    v: g.v,
  };
  if (g.mode === 3) state.best[g.day] = Math.max(score, state.best[g.day] || 0);
  if (g.mode === 4) state.record = Math.max(state.record, g.run);
  if (g.training) state.taught = true;
  state.xp += xp;
  game = null;
  if (g.mode === 4)
    game = newGame(4, -1, Math.min(5, 1 + Math.floor(g.run / 2)), g.run + 1);
  save();
  storyPage(s.id, { xp, score, newRoom: !before, g });
  sound(11);
}
function journal(only = false) {
  page(
    "journal",
    "Мои открытия",
    btn(
      only ? "Все открытия" : "Только закладки",
      "journal(" + !only + ")",
      "wide soft",
    ) +
      state.won
        .filter((i) => !only || state.marks.includes(i))
        .map((i) =>
          btn(
            icon(items[stories[i].ids[0]].pic, 58) + stories[i].title,
            "storyPage(" + i + ")",
            "wide",
          ),
        )
        .join("") +
      (!state.won.length
        ? "<p>Здесь появятся расследованные истории и главы для чтения.</p>"
        : ""),
  );
}
function bookmark(i) {
  let a = state.marks;
  if (a.includes(i)) a.splice(a.indexOf(i), 1);
  else a.push(i);
  save();
  $("#bookmark").textContent = a.includes(i) ? "В закладках" : "В закладки";
}
function storyPage(id, award) {
  let s = stories[id],
    d = state.notes[id],
    g = award?.g,
    src = sourcesData[s.src],
    label = award
      ? `<div class="card"><strong>Расследование завершено · +${award.xp} XP</strong>${award.newRoom ? "<p>Открыт зал «" + halls[s.hall] + "»</p>" : ""}${g.mode === 3 ? "<p>Сегодня " + award.score + " очков • лучший результат " + state.best[g.day] + "</p>" : ""}${g.mode === 4 ? "<p>Серия · " + g.run + "</p>" : ""}</div>`
      : "";
  page(
    "story",
    s.title,
    `<div class="story">${label}
<div class="film">${vista(scene(s.region), sparks())}<div id="action"></div><div id="caption"></div></div>
<div class="row"><small>Художественная реконструкция</small>${btn("Повторить", "replay(" + id + ")", "bare")}</div>
${g?.mode === 6 ? btn("Вторая история · " + stories[g.other].title, "storyPage(" + g.other + ")", "wide soft") : ""}
${g?.mode === 4 ? btn("Следующий участок", "field()", "wide primary") : ""}
${g ? btn(g.training ? "Разместить первый экспонат" : "В музей", "museum(" + s.hall + "," + g.objects[0].key + ")", "wide gold") : ""}
<h3>${s.site}</h3><p>${s.events.join(". ")}.</p>
<div class="paper"><b>${s.ref}</b><p>${esc(bible[s.chapters[0]][s.verse])}</p><small>Синодальный перевод</small></div>
<div class="flex wrap">${s.chapters.map((k) => btn(refName(k), `chapter('${k}')`, "small")).join("")}${btn(state.marks.includes(id) ? "В закладках" : "В закладки", "bookmark(" + id + ")", "soft small", 'id="bookmark"')}</div>
<div class="card"><h3>Для размышления</h3><p>${s.thought}</p><b>${s.question}</b><textarea placeholder="Моя запись" oninput="state.notes[${id}].log=this.value;save()">${esc(d?.log)}</textarea></div>
<h3>Деталь рассказа</h3><p>${items[s.ids[4]].info}</p>
<h3>Исторический контекст · ${src[0]}</h3><p>${src[1]} <a target="_blank" rel="noopener" href="${src[2]}">Источник</a></p>
<h3>Разбор находок</h3><small>${statusText}</small>${(d?.keys || []).map(([k, r]) => `<div class="card"><div class="flex">${icon(items[k].pic)}<b>${items[k].name}</b></div><span class="chip">${["Косвенная", "Значимая", "Ключевая", "Посторонняя"][r]}</span><p>${items[k].info}</p>${r === 3 ? "Другой рассказ · " + stories[items[k].story].title : ""}</div>`).join("")}
${btn("В лагерь", "home()", "wide primary")}</div>`,
    "journal()",
  );
  replay(id);
}
let filmTimer;
function replay(id) {
  playFilm(id);
}
const filmOrder = [
  "124",
  "103",
  "120",
  "012",
  "012",
  "310",
  "012",
  "102",
  "201",
  "120",
  "024",
  "210",
  "130",
  "120",
  "102",
  "012",
  "210",
  "201",
  "210",
  "201",
  "203",
  "120",
  "302",
  "102",
  "210",
  "210",
  "012",
  "210",
  "120",
  "102",
];
function chapter(k) {
  sheet(
    refName(k),
    '<div class="passage">' +
      Object.entries(bible[k])
        .map(([v, t]) => `<p><small>${v}</small> ${esc(t)}</p>`)
        .join("") +
      "</div>",
  );
}
function sources() {
  sheet(
    "Источники",
    `<p>${statusText}</p><p>Главный источник повествований — Синодальный перевод. <a href="https://github.com/bibleapi/bibleapi-bibles-json" target="_blank">Электронный текст RST</a>. Нумерация Нав 6 и Ион 2 приведена к русскому делению.</p>${sourcesData.map(([n, txt, u]) => `<p><a href="${u}" target="_blank">${n}</a> · ${txt}</p>`).join("")}`,
  );
}
