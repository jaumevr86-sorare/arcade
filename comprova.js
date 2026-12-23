// Comprova les dades noves abans de publicar-les: fa les alineacions de cada franja amb les cartes de l'usuari i mira que compleixin les regles.
// Ús:  node comprova.js docs
const fs = require("fs"), A = require("./docs/engine.js"), dir = process.argv[2] || "docs", read = f => JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
const d = read("data.json"), who = fs.existsSync(`${dir}/u`) ? fs.readdirSync(`${dir}/u`).filter(f => f.endsWith(".json")) : [], bad = m => { console.error("ERROR: " + m); process.exitCode = 1; };
if (d.v !== 5 || !Array.isArray(d.games) || !d.params || !d.params.xi || !d.params.pace || !Array.isArray(d.days)) bad("data.json no té el format que espera la pàgina");
if (d.games.length && !d.days.some(([day]) => day === d.games[0].day)) bad("falten els partits que queden de temporada");
if (d.games.length && d.players.length < 11 * d.games.length / 4) bad(`hi ha ${d.games.length} partits i només ${d.players.length} jugadors`);
// De cada equip n'han de sortir uns onze titulars: si no, és que les dades dels últims partits han arribat malament
const starters = {}; for (const q of d.players) if (q.j && q.j[0]) starters[q.c] = (starters[q.c] || 0) + ((q.i || []).some(x => !x[0]) || q.x ? 0 : q.j[0][0]);
const odd = Object.entries(starters).filter(([, n]) => n < 8 || n > 14); if (odd.length > Object.keys(starters).length / 4) bad(`titulars esperats estranys: ${odd.map(([c, n]) => `${c} ${n.toFixed(1)}`).join(", ")}`);
for (const f of d.games.length ? who : []) {
  const u = read("u/" + f), s = A.squad(d, u.cards), e = A.engine(s), P = s.players, stop = Date.now() + 9e4; let n = 0;
  console.log(`${Object.keys(u.cards).length} jugadors a la col·lecció, ${P.length} amb partit`);
  for (const x of s.slots) {
    if (Date.now() > stop) break; const row = [];
    for (const T of [300, 400]) {
      const r = e.plan({ pl: e.pool(x.games), target: T, n: d.params.lives }), units = {}; row.push(r.list.length ? `${T}: ${Math.round(100 * r.list[0].p)}%, ${r.list.length} alhora ${Math.round(100 * r.all.at(-1))}%` : `${T}: -`);
      for (const t of r.list) {
        const pos = k => t.i.filter(i => P[i].p === k).length; n++; t.i.forEach(i => units[P[i].s] = (units[P[i].s] || 0) + 1);
        if (new Set(t.i.map(i => P[i].s)).size !== 5 || pos("GK") !== 1 || ["DEF", "MID", "FWD"].some(k => !pos(k)) || !t.i.includes(t.cap) || t.i.some(i => P[i].off || !x.games.includes(P[i].g)) || !(t.p >= 0 && t.p <= 1 && t.e > 0)) bad(`alineació incorrecta a ${x.id}: ${t.i.map(i => P[i].n).join(", ")}`);
      }
      for (const k in units) if (units[k] > u.cards[k][1].length) bad(`${k} surt a ${units[k]} alineacions i només n'hi ha ${u.cards[k][1].length} unitats`);
    }
    console.log(x.id.slice(0, 16).padEnd(18) + row.join("   "));
  }
  console.log(`${n} alineacions correctes`);
}
