// Three visual beats per narrative, hand-authored movement and scenery cues.
const shots = [
  "build flood bird",
  "walk build scatter",
  "walk carry ram",
  "well offer kneel",
  "sleep sky stone",
  "walk pit caravan",
  "dream tell stock",
  "cradle river rescue",
  "sheep fire tell",
  "river night walk",
  "pursuit cross shore",
  "crowd manna stock",
  "river cross stone",
  "march march collapse",
  "troop night torches",
  "harvest offer carry",
  "walk stone sling",
  "tell build temple",
  "kneel den safe",
  "sail storm shore",
  "walk cradle sheep",
  "star kneel journey",
  "meal fill offer",
  "sail catch fleet",
  "crowd offer stock",
  "crowd roof walk",
  "carry march palms",
  "meal bread cup",
  "kneel release gate",
  "gate quake meal",
];
let reel = 0;
function playFilm(id) {
  let s = stories[id],
    el = $("#action"),
    label = $("#caption"),
    v = document.createElement("canvas");
  v.width = 320;
  v.height = 160;
  el.replaceChildren(v);
  let c = v.getContext("2d");
  c.imageSmoothingEnabled = false;
  let r = ++reel,
    begin = performance.now(),
    last = 0;
  function rect(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function prop(p, x, y, w) {
    sprite(c, p, x - w / 2, y - w, w);
  }
  function person(x, y, z, color, pace, pose = 0) {
    let step = Math.sin(pace) * 2;
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(z, z);
    c.fillStyle = "#2d1f2988";
    c.beginPath();
    c.ellipse(0, 0, 13, 3, 0, 0, 7);
    c.fill();
    if (pose === 1) c.scale(1, 0.72);
    if (pose === 2) {
      c.translate(-12, -7);
      c.rotate(Math.PI / 2);
    }
    let skin = "#d6975f",
      shade = "#50342c";
    rect(-7 + step, -5, 6, 6, shade);
    rect(2 - step, -5, 6, 6, shade);
    rect(-9, -25, 17, 21, shade);
    rect(-8, -27, 15, 21, color);
    rect(-5, -27, 4, 20, "#fff5b74d");
    rect(4, -25, 3, 20, "#30245350");
    rect(-8, -18, 15, 3, "#824322");
    rect(-3, -18, 3, 2, "#ffd57b");
    rect(-6, -37, 13, 12, shade);
    rect(-4, -36, 12, 9, skin);
    rect(7, -32, 2, 2, skin);
    rect(4, -33, 2, 2, "#281324");
    rect(0, -29, 7, 5, shade);
    rect(-8, -38, 15, 4, "#eed0a2");
    rect(-5, -40, 10, 3, "#fff4d8");
    rect(-8, -34, 6, 14, "#dbc19b");
    rect(-8, -36, 16, 2, color);
    rect(-2, -24, 5, 9, color);
    rect(2, -22 + step, 8, 4, skin);
    rect(1, -23 + step, 5, 5, "#ffecb6");
    c.restore();
  }
  const still =
    state.options.still ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  function run(now) {
    if (r !== reel || !v.isConnected) return;
    let elapsed = (now - begin) / 1000;
    if (elapsed < 10.75) requestAnimationFrame(run);
    if (now - last < 40 && elapsed < 10.75) return;
    last = now;
    let j = Math.min(2, Math.floor(elapsed / 3.55)),
      t = Math.min(1, (elapsed - j * 3.55) / 3.55),
      type = shots[id].split(" ")[j],
      a = items[s.ids[filmOrder[id][j]]];
    if (still) t = 0.65;
    if (label.textContent !== s.events[j]) label.textContent = s.events[j];
    c.clearRect(0, 0, 320, 160);
    let walk = [
        "walk",
        "journey",
        "march",
        "palms",
        "cross",
        "carry",
        "sheep",
        "pursuit",
        "troop",
        "caravan",
        "scatter",
        "harvest",
        "shore",
      ].includes(type),
      water = [
        "cross",
        "sail",
        "storm",
        "fleet",
        "catch",
        "river",
        "flood",
        "shore",
      ].includes(type),
      night = [
        "sky",
        "star",
        "dream",
        "night",
        "torches",
        "release",
        "den",
        "sleep",
        "storm",
        "quake",
      ].includes(type);
    if (night) {
      rect(0, 0, 320, 160, "#101438ac");
      for (let h = 0; h < 35; h++)
        rect((h * 93) % 320, (h * 53) % 69, 1, 1, "#ffeeac");
    }
    let h = c.createLinearGradient(0, 90, 0, 160);
    h.addColorStop(0, "#1b142000");
    h.addColorStop(1, "#231320e8");
    rect(0, 90, 320, 70, h);
    if (water) {
      for (let u = 0; u < 44; u++) {
        let y = 116 + u,
          left = type === "cross" ? 80 + 90 * t : 0;
        rect(0, y, 320 - left, 1, u % 6 === 0 ? "#62c6ca" : "#137698");
        rect(320 - left * 0.67, y, left * 0.67, 1, "#1a8da4");
        rect((u * 77 + ~~(t * 85)) % (320 - left), y, 6, 1, "#ffffffaa");
      }
    }
    let x = walk ? 55 + t * 182 : 83,
      bob = Math.sin(t * 16);
    if (["sail", "storm", "fleet", "catch", "flood"].includes(type)) {
      prop(0, 100 + t * 65, 143 + bob * 3, 98);
      if (type === "fleet") prop(0, 242 - t * 25, 131 - bob * 3, 65);
      if (type === "catch") {
        prop(27, 203, 156 - 29 * t, 43);
        prop(26, 212, 150 - 25 * t, 25);
      }
      if (type === "storm")
        for (let u = 0; u < 85; u++)
          rect((u * 47) % 320, (u * 21 + t * 450) % 160, 1, 6, "#a8ceeb88");
    } else {
      if (["collapse", "build", "temple"].includes(type))
        for (let u = 0; u < 14; u++) {
          let z =
            type === "collapse"
              ? Math.min(1, Math.max(0, t * 1.7 - u * 0.03))
              : type === "temple"
                ? 0
                : Math.max(0, 1 - t * 2 + u * 0.06);
          rect(
            168 + (u % 5) * 21 + z * 13,
            114 - ~~(u / 5) * 17 + z * 36,
            20,
            16,
            u % 2 ? "#cc8d53" : "#eec180",
          );
          rect(
            168 + (u % 5) * 21 + z * 13,
            114 - ~~(u / 5) * 17 + z * 36,
            20,
            2,
            "#ffe7a4",
          );
        }
      if (["gate", "release", "quake"].includes(type)) {
        prop(60, 247, 139, 92);
        prop(28, 188 + Math.sin(30 * t) * 3, 108 + Math.min(1, t * 2) * 28, 33);
      }
      if (["safe", "den", "well"].includes(type)) prop(7, 178, 143, 69);
      if (type === "pit") {
        c.fillStyle = "#261820";
        c.beginPath();
        c.ellipse(163, 135, 32, 8, 0, 0, 7);
        c.fill();
        c.save();
        c.beginPath();
        c.rect(118, 58, 87, 77);
        c.clip();
        person(163, 121 + 50 * t, 0.9, "#a55143", 0, 1);
        c.restore();
        prop(10, 216, 139, 40);
      }
      if (type === "safe" || type === "den") prop(69, 223 + 15 * t, 144, 63);
      if (type === "fire") {
        prop(64, 200, 138, 69);
        prop(21, 194, 120, 54 + 5 * bob);
      }
      if (type === "sky" || type === "star") {
        prop(type === "sky" ? 52 : 55, 194, 93, type === "sky" ? 90 : 43);
        for (let u = 0; u < 22; u++)
          rect(
            164 + ((u * 47) % 61),
            (u * 47 - 120 * t + 160) % 115,
            2,
            3,
            "#ffeda1",
          );
      }
      if (type === "manna")
        for (let u = 0; u < 63; u++)
          rect(50 + ((u * 31) % 240), 124 + ((u * 9) % 29), 2, 2, "#ffefdd");
      if (type === "roof") prop(59, 188, 35 + 93 * t, 69);
      let count = [
        "march",
        "torches",
        "palms",
        "crowd",
        "meal",
        "caravan",
        "troop",
        "scatter",
        "stock",
      ].includes(type)
        ? 6
        : [
              "tell",
              "offer",
              "kneel",
              "bread",
              "cup",
              "rescue",
              "fill",
              "pit",
              "walk",
              "pursuit",
            ].includes(type)
          ? 2
          : 1;
      for (let u = 0; u < count; u++) {
        let q = walk ? x - u * 32 : count === 6 ? 50 + u * 43 : 83 + u * 125;
        if (type === "scatter") q = 162 + (u - 2.5) * t * 54;
        person(
          q,
          134 - (u % 2) * 6,
          (walk || u % 2 === 0 ? 1 : -1) * (u ? 0.95 : 1.2),
          ["#2c8593", "#a94832", "#7862a9", "#d6ae6e"][u % 4],
          walk ? 18 * t + u : 0,
          type === "kneel" ? 1 : ["sleep", "dream"].includes(type) ? 2 : 0,
        );
        if (type === "torches" || type === "palms")
          prop(type === "palms" ? 56 : 21, q + 10, 100 + bob * 2, 36);
      }
      if (type === "sling") {
        person(238, 137, -1.7, "#99523b", 0, t > 0.8 ? 1 : 0);
        rect(
          95 + t * 170,
          107 - t * 36 - 14 * Math.sin(t * 3),
          5,
          5,
          "#eee0bd",
        );
      }
      if (type === "sheep" || type === "ram")
        prop(61, type === "ram" ? 191 : 34 + t * 92, 141, 42);
      if (type === "bird") {
        prop(48, 260 - 118 * t, 105, 24);
        rect(247 - 118 * t, 85 + bob * 5, 13, 6, "white");
      }
      if (["stock", "fill", "harvest"].includes(type))
        for (let u = 0; u < 5; u++)
          prop(
            type === "stock" ? 13 : type === "fill" ? 63 : 24,
            111 + u * 33,
            149,
            32,
          );
      if (
        [
          "meal",
          "offer",
          "bread",
          "cup",
          "cradle",
          "stone",
          "rescue",
          "carry",
          "dream",
          "river",
          "journey",
          "night",
          "kneel",
          "tell",
          "harvest",
          "caravan",
        ].includes(type)
      )
        prop(
          a.pic,
          type === "offer" ? 103 + t * 84 : walk ? x + 14 : 159,
          walk ? 115 : 132 + bob * 2,
          walk ? 28 : 51,
        );
    }
    if (t < 0.08)
      rect(0, 0, 320, 160, "rgba(255,235,195," + (0.35 - t * 4) + ")");
  }
  requestAnimationFrame(run);
}
