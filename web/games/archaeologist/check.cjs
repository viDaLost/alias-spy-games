const seq = (n) => Array.from({ length: n }, (_, i) => i);
const fs = require("fs"),
  assert = require("node:assert/strict");
eval(
  ["bible", "stories", "engine"]
    .map((x) => fs.readFileSync(__dirname + "/" + x + ".js", "utf8"))
    .join("\n") +
    "\n(" +
    run.toString() +
    ")()",
);
function run() {
  const result = {
      fields: 0,
      perSize: {},
      stories: stories.length,
      scenarios: 0,
      items: items.filter(Boolean).length,
      surveys: 0,
      minReserve: 999,
      soils: [],
      tools: [],
      jobs: [],
      minCost: 1000,
      maxCost: 0,
    },
    fingerprints = new Set(),
    r = random(9371);
  result.illustrations = new Set(items.filter(Boolean).map((a) => a.pic)).size;
  assert.equal(result.illustrations, result.items);
  for (let s of stories) {
    assert.equal(interpret(s.title), s.id, s.title);
    assert(bible[s.chapters[0]][s.verse]);
    assert(s.chapters.every((k) => bible[k]));
    assert(s.ids.every((k) => category(items[k]) >= 0));
    assert(s.variants.length >= 3);
    assert.equal(s.events.length, 3);
    for (let v in s.variants) {
      v = +v;
      result.scenarios++;
      for (let m = 0; m < 18; m++) {
        let mode = m < 15 ? [1, 2, 3, 4, 5][m % 5] : 6,
          n = sizes[m < 15 ? 1 + ((m + v) % 5) : 2 + ((m + v) % 4)],
          seed = Math.floor(r() * 2 ** 31),
          args = [seed, s.id, v, n, mode, m % 2 ? [0, 8] : [7, 6], m + 1],
          g = generate(...args),
          t = verify(g);
        assert.deepEqual(g, generate(...args));
        assert(t.energy <= g.energy);
        const idx = JSON.stringify(
          g.objects.map((o) => [o.key, o.parts, o.dep]),
        );
        assert(!fingerprints.has(idx));
        fingerprints.add(idx);
        for (let [i, k] of t.steps) {
          assert(g.kit.includes(k));
          const a = visible(g, i);
          if (!a.open) result.soils.push(a.soil);
          result.tools.push(k);
          const z = act(g, i, k);
          assert(!z.fail);
          assert.equal(
            visible(g, i).count,
            near(i, n).filter((j) => g.objects.some((o) => o.parts.includes(j)))
              .length,
          );
        }
        if (n >= 12) {
          let rings = g.cells.map((c, i) => [c, i]).filter(([c]) => c.radius);
          assert.equal(rings.length, 2);
          const valid = rings.map(([a, i]) => {
            assert(exposed(a));
            const point = xy(i, n);
            return seq(n * n).filter((k) => {
              let [x, y] = xy(k, n),
                dx = Math.abs(x - point[0]),
                dy = Math.abs(y - point[1]);
              return a.radius === (a.sign === 5 ? dx + dy : Math.max(dx, dy));
            });
          });
          const common = valid[0].filter((k) => valid[1].includes(k));
          assert.equal(common.length, 1);
          assert(g.cells[common[0]].obj > 0);
          result.surveys++;
        }
        assert.equal(g.used, t.energy);
        assert.equal(found(g).length, g.objects.length);
        assert.equal(g.energy, mode === 2 ? g.start : g.start - t.energy);
        for (let o of g.objects) {
          result.jobs.push(o.lab);
          assert(labNames[o.lab]);
          if (v === 3) assert(!act(g, o.parts[0], 6).fail);
          o.reject = items[o.key].story !== g.id;
        }
        // Isolated verdict test. The browser suite performs the restoration with controls.
        g.objects[0].done = true;
        let d = {
          choice: s.id,
          who: s.who,
          place: s.site,
          book: s.book,
          order: [0, 1, 2],
          proof: g.objects.slice(0, needed(g)).map((o) => o.key),
        };
        if (mode === 6) {
          assert(judge(g, d));
          d.other = stories[g.other].title;
          d.before = s.id < 20 ? "Основное событие" : "Второе событие";
        }
        assert.equal(judge(g, d), "");
        assert(judge(g, { ...d, choice: (s.id + 1) % 30 }));
        assert(judge(g, { ...d, proof: [] }));
        assert(judge(g, { ...d, proof: [...d.proof, g.objects.at(-1).key] }));
        if (mode !== 2) {
          g.energy = 0;
          let j = g.cells.findIndex((a) => !a.level && !a.void);
          if (j >= 0) assert(act(g, j, 1).fail);
        }
        result.minReserve = Math.min(result.minReserve, g.start - t.energy);
        result.minCost = Math.min(result.minCost, t.energy);
        result.maxCost = Math.max(result.maxCost, t.energy);
        result.perSize[n] = (result.perSize[n] || 0) + 1;
        result.fields++;
      }
    }
  }
  for (let k of ["soils", "tools", "jobs"])
    result[k] = unique(result[k]).sort();
  result.unique = fingerprints.size;
  result.answers = {};
  for (let [s, v] of [
    ["Иосиф", -1],
    ["Иосифа продали в Египет", 5],
    ["Братья продали Иосифа", 5],
    ["Падение стен Иерихна", 13],
    ["Освобождение Петра", 28],
    ["На свадьбе в Кане", 22],
    ["семь тучных коров", 6],
    ["Павел и Сила", 29],
    ["Не знаю", -1],
  ]) {
    result.answers[s] = interpret(s);
    assert.equal(result.answers[s], v, s);
  }
  console.log(JSON.stringify(result, null, 2));
}
