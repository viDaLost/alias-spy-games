// Prototype for a future authoritative host. No networking or publishing.
// Identity is supplied by the host rather than the command payload.
function session(map, players, attempt, check) {
  if (
    players.length < 2 ||
    players.length > 6 ||
    new Set(players.map((x) => x.id)).size !== players.length
  )
    throw Error("Roster");
  let field = structuredClone(map),
    members = new Map(
      players.map((p, i) => [
        p.id,
        { kit: p.kit.slice(), dur: structuredClone(field.dur), sector: i },
      ]),
    );
  let version = 0,
    proposed = null,
    votes = new Set(),
    solved = false,
    log = [];
  function apply(id, cmd) {
    let player = members.get(id);
    if (!player || solved || cmd.revision !== version)
      return { ok: false, version };
    let effect;
    if (cmd.kind === "dig") {
      if (
        !Number.isInteger(cmd.i) ||
        cmd.i < 0 ||
        cmd.i >= field.cells.length ||
        !player.kit.includes(cmd.tool) ||
        Math.floor(cmd.i / field.n) % members.size !== player.sector
      )
        return { ok: false, version };
      const prev = field.dur;
      try {
        field.dur = player.dur;
        effect = attempt(field, cmd.i, cmd.tool);
      } finally {
        field.dur = prev;
      }
      if (effect.fail) return { ok: false, version, reason: effect.text };
      proposed = null;
      votes.clear();
    } else if (cmd.kind === "note" && typeof cmd.text === "string") {
      effect = { text: cmd.text.slice(0, 320) };
    } else if (cmd.kind === "propose") {
      proposed = structuredClone(cmd.answer);
      votes = new Set([id]);
      effect = { proposed };
    } else if (cmd.kind === "agree" && proposed && !votes.has(id)) {
      votes.add(id);
      effect = { accepted: votes.size };
      if (votes.size === members.size) {
        let reason = check(field, proposed);
        effect.reason = reason;
        solved = !reason;
        votes.clear();
        proposed = null;
      }
    } else return { ok: false, version };
    log.push({
      id,
      version: ++version,
      kind: cmd.kind,
      effect: structuredClone(effect),
    });
    return { ok: true, version, solved, effect: structuredClone(effect) };
  }
  return {
    apply,
    eventsAfter: (revision) =>
      structuredClone(log.filter((e) => e.version > revision)),
  };
}
module.exports = session;
if (require.main === module) {
  let assert = require("node:assert/strict");
  for (let n = 2; n <= 6; n++) {
    let h = session(
      { n: 9, cells: Array(81), dur: {} },
      Array.from({ length: n }, (_, id) => ({ id, kit: [1] })),
      () => ({ cost: 1 }),
      (_, answer) => (answer.event === "ok" ? "" : "wrong"),
    );
    assert(!h.apply(1, { revision: 0, kind: "dig", tool: 1, i: 0 }).ok);
    assert(h.apply(0, { revision: 0, kind: "dig", tool: 1, i: 0 }).ok);
    assert(!h.apply(0, { revision: 0, kind: "dig", tool: 1, i: 0 }).ok);
    h.apply(0, { revision: 1, kind: "propose", answer: { event: "ok" } });
    for (let id = 1; id < n; id++)
      assert.equal(
        h.apply(id, { revision: id + 1, kind: "agree" }).solved,
        id === n - 1,
      );
    assert.equal(h.eventsAfter(1).length, n);
  }
  console.log("2–6 members, sector access, stale revisions and consensus OK");
}
