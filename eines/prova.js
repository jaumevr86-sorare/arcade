// Prova el motor amb jornades passades: què deia i què va passar. Ús: node prova.js jornades.json [0 sense onzes | 1 amb onzes]
const A = require("../docs/engine.js"), W = JSON.parse(require("fs").readFileSync(process.argv[2]));
const pc = x => (100 * x).toFixed(0).padStart(3) + "%", mean = v => v.reduce((a, b) => a + b, 0) / v.length;
for (const [name, only] of [["Sense saber els onzes", false], ["Amb els onzes", true]].filter((_, k) => process.argv[3] == null || k == process.argv[3])) {
  const out = {}, bins = {};
  for (const w of W) {
    const pl = w.players.map((p, i) => i).filter(i => !only || w.players[i].gs), d = { ...w, players: w.players.map(p => ({ ...p, xi: only ? 1 : 0 })) }, e = A.engine(d);
    if (A.POS.some(p => pl.filter(i => w.players[i].p === p).length < 4)) continue;
    for (const T of A.LEVELS) {
      const r = e.plan({ pl, target: T, n: 4 }), real = r.list.map(t => t.i.reduce((s, i, k) => s + w.players[i].real * (t.w[k] + (i === t.cap ? .5 : 0)), 0));
      (out[T] ||= []).push({ p1: r.list[0].p, r1: real[0] >= T, p4: r.all.at(-1), r4: real.some(x => x >= T), e: r.list[0].e, x: real[0], n: r.list.length });
      for (const [p, ok] of [[r.list[0].p, real[0] >= T], [r.all.at(-1), real.some(x => x >= T)]]) { const b = Math.min(4, Math.floor(p * 5)); (bins[b] ||= []).push([p, ok]); }
    }
  }
  console.log(`\n${name}: ${out[260].length} jornades\nnivell   1 alineació: deia  va passar     4 alhora: deia  va passar   punts esperats i reals de la primera`);
  for (const T of A.LEVELS) { const v = out[T]; console.log(`${T}                 ${pc(mean(v.map(x => x.p1)))}   ${pc(mean(v.map(x => +x.r1)))} (${v.filter(x => x.r1).length})              ${pc(mean(v.map(x => x.p4)))}   ${pc(mean(v.map(x => +x.r4)))} (${v.filter(x => x.r4).length})      ${mean(v.map(x => x.e)).toFixed(0)}  ${mean(v.map(x => x.x)).toFixed(0)}`); }
  console.log("quan deia → va passar: " + Object.entries(bins).map(([b, v]) => `${b * 20}-${b * 20 + 20}%: ${pc(mean(v.map(x => x[0])))}→${pc(mean(v.map(x => +x[1])))} (${v.length})`).join("  "));
}
