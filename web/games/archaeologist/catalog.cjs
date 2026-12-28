const fs = require("fs");
process.chdir(__dirname);
fs.mkdirSync("dist", { recursive: true });
eval(
  ["stories", "engine"]
    .map((x) => fs.readFileSync(x + ".js", "utf8"))
    .join("\n") +
    "\n(" +
    tables.toString() +
    ")()",
);
function tables() {
  const names = ["Истории", "Сценарии", "Экспонаты", "Источники"];
  const data = [
    [
      [
        "№",
        "Событие",
        "География",
        "Писание",
        "Главы",
        "Ход событий",
        "Для размышления",
        "Вопрос",
        "Справка",
      ],
      ...stories.map((s) => [
        s.id + 1,
        s.title,
        s.site,
        s.ref,
        s.chapters.map(refName).join(", "),
        s.events.join(". ") + ".",
        s.thought,
        s.question,
        s.src + 1,
      ]),
    ],
    [
      [
        "Событие",
        "Вариант",
        "Задача",
        "Объект",
        "Маршрут",
        "Инструмент в комплекте",
        "В мастерской",
        "Основные находки",
      ],
      ...stories.flatMap((s) =>
        s.variants.map((v, i) => [
          s.title,
          v,
          objectives[i],
          items[scenario(s.id, i)[0]].name,
          [
            "Локальная зона до 4-го слоя",
            "Полоса стыков",
            "Диагональная дорога",
            "Горизонтальная стоянка",
            "Наложение слоёв",
          ][i],
          tools[[7, 6, 4, 6, 7][i]],
          labNames[[2, 1, 3, 4, 0][i]],
          scenario(s.id, i)
            .map((k) => items[k].name)
            .join(" • "),
        ]),
      ),
    ],
    [
      [
        "Код",
        "Экспонат",
        "Группа",
        "Сюжет",
        "Место в рассказе",
        "Связь с текстом",
        "Стих истории",
        "Статус",
      ],
      ...items.filter(Boolean).map((a) => {
        let s = stories[a.story];
        return [
          a.key,
          a.name,
          kindNames[category(a)],
          s.title,
          s.site,
          a.info,
          s.ref,
          "Художественная реконструкция",
        ];
      }),
    ],
    [
      ["№", "Контекст", "Справка", "Источник"],
      ...sourcesData.map(([n, d, u], i) => [i + 1, n, d, u]),
      [
        "Б",
        "Текст глав",
        "Синодальный перевод RST. Выбранные главы, исправления пробелов в Нав 4, русское деление Нав 6 и Ион 2.",
        "https://github.com/bibleapi/bibleapi-bibles-json/blob/master/rst.json",
      ],
      ["Б", "Сверка", "Нав 4, стих 7", "https://bible.by/verse/6/4/7/"],
      ["Б", "Сверка", "Нав 6", "https://bible.by/synu/6/6/"],
      ["Б", "Сверка", "Иона 2", "https://bible.by/syn-77/32/2/"],
    ],
  ];
  const esc = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const asset = (n) =>
    "url(data:image/webp;base64," +
    fs.readFileSync("assets/" + n + ".webp").toString("base64") +
    ")";
  function cell(v, i, j) {
    let t = String(v).startsWith("https:")
      ? `<a href="${v}" rel="noopener" target="_blank">Открыть источник</a>`
      : esc(v);
    if (i === 2 && !j) {
      let p = items[v].pic;
      t =
        `<i class="art${Math.floor(p / 36)}" style="background-position:${(p % 6) * 20}% ${Math.floor((p % 36) / 6) * 20}%"></i>` +
        t;
    }
    return "<td>" + t + "</td>";
  }
  let html = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Библейский археолог · Каталог Preview</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#142339;background:#f2f7ff;font:15px/1.5 system-ui,sans-serif}main{max-width:1450px;margin:auto;padding:16px}header{color:white;padding:28px 20px;border-radius:20px;background:linear-gradient(90deg,#11233ee8,#13254844),${asset("cover")} center/cover}h1{font-size:clamp(26px,4vw,47px);letter-spacing:-.03em;line-height:1;margin:13px 0}article{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}button,input{padding:10px 12px;border:1px solid #d5dff2;background:white;border-radius:12px;font:inherit;cursor:pointer}input{flex:1;min-width:170px}button.on{background:#4f46e5;color:white}table{border-collapse:separate;border-spacing:0;background:white;min-width:100%;font-size:14px}th,td{text-align:left;padding:13px 12px;min-width:145px;max-width:340px;vertical-align:top;border-bottom:1px solid #dfe6f6}td:first-child,th:first-child{min-width:70px;font-weight:bold}td:nth-child(2){font-weight:600;min-width:150px}tr:nth-child(even){background:#f5f8ff}section{overflow:auto;max-height:68vh;border:1px solid #d6e0f3;border-radius:15px}th{position:sticky;top:0;background:#1a3055;color:white;z-index:2}a{color:#4338ca}small{color:#415679}i{display:block;width:60px;height:60px;background-size:600% 600%}
${["icons", "extras", "inv0", "inv1", "inv2"].map((n, i) => ".art" + i + "{background-image:" + asset(n) + "}").join("")}
</style>
<main><header>БИБЛЕЙСКИЕ ИГРЫ &nbsp; / &nbsp; PREVIEW<h1>Библейский археолог</h1>30 историй &nbsp; · &nbsp; 92 расследования &nbsp; · &nbsp; 153 предмета</header>
<p>Каталог раскрывает ответы. Локации, предметы и записи в игре условны. Номер справки связывает историю с музейным или историческим источником. Справки дают контекст эпохи или региона и не подтверждают принадлежность вещей персонажам.</p>
<article>${names.map((n, i) => '<button onclick="show(' + i + ')">' + n + "</button>").join("")}<input type="search" placeholder="Поиск по таблице" oninput="filterRows()"></article>
<small id="count"></small>
${data.map(([cols, ...rows], i) => "<section hidden><table><thead><tr>" + cols.map((c) => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>" + rows.map((row) => "<tr>" + row.map((v, j) => cell(v, i, j)).join("") + "</tr>").join("") + "</tbody></table></section>").join("")}
<script>
function show(i){document.querySelectorAll('section').forEach((el,k)=>el.hidden=i!==k);document.querySelectorAll('button').forEach((el,k)=>el.classList.toggle('on',i===k));document.querySelector('input').value='';filterRows()}
function filterRows(){let q=document.querySelector('input').value.toLowerCase().replaceAll('ё','е'),n=0;document.querySelectorAll('section:not([hidden]) tbody tr').forEach(el=>{el.hidden=!el.textContent.toLowerCase().replaceAll('ё','е').includes(q);if(!el.hidden)n++});document.querySelector('#count').innerText='Найдено строк · '+n}
show(0)</script></main></html>`;
  fs.writeFileSync("dist/Archaeologist-Catalog.html", html);
  let files = ["Stories", "Scenarios", "Items", "Sources"];
  data.forEach((t, i) =>
    fs.writeFileSync(
      "dist/" + files[i] + ".csv",
      "\ufeff" +
        t
          .map((row) =>
            row
              .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
              .join(";"),
          )
          .join("\r\n"),
    ),
  );
}
