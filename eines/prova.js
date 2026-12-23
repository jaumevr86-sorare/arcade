// Prova el motor amb jornades passades, hora a hora i com es juga de debò: a cada franja se saben els onzes dels partits d'aquella hora, s'envien les alineacions que s'hi tanquen
// i les altres esperen. Compara el que deia l'app amb el que va passar. Ús: node prova.js jornades.json [nivells, separats per comes] [primer dia que es mira] [un altre motor]
// Amb OUT=resultats.json davant, hi desa els resultats de cada dia: els fa servir vides.py
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads"), path = require("path"), engine = process.argv[5] || workerData && workerData.engine, A = require(engine ? path.resolve(engine) : "../docs/engine.js"), LIVES = 4;

// Alineacions que s'haurien enviat en una jornada: [probabilitat que deia, punts que deia, punts que va fer]. all: què deia al principi, de passar amb alguna de les n primeres
function play(w, target) {
  const time = w.games.map(g => +new Date(g.t)), slots = A.squad({ games: w.games.map(g => ({ h: [""], a: [""], st: [], ...g })), players: [], params: w.params }, {}).slots, sent = []; let all = null;
  for (const slot of slots) {
    const last = slot.start + w.params.window * 6e4, live = w.players.map(p => time[p.g] < slot.start ? { ...p, off: "ja ha començat" } : time[p.g] > last ? p : p.gs ? { ...p, xi: 1, ps: 1, pp: 1, off: "" } : { ...p, off: p.off || "no surt a l'onze" });
    const e = A.engine({ players: live, games: w.games, params: w.params }), busy = {}; sent.forEach(t => t.i.forEach(i => busy[live[i].s] = (busy[live[i].s] || 0) + 1));
    const pl = e.pool(w.games.map((_, g) => g).filter(g => time[g] >= slot.start), { out: new Set(live.map((_, i) => i).filter(i => (busy[live[i].s] || 0) >= live[i].b.length)) });
    if (A.POS.some(p => !pl.some(i => live[i].p === p))) continue;
    const r = e.plan({ pl, target, n: LIVES - sent.length, busy: Object.entries(busy) }); if (r.list.length) all ??= r.then || r.all;
    for (const t of r.list) if (Math.min(...t.i.map(i => time[live[i].g])) <= last) sent.push({ i: t.i, p: t.p, e: t.e, real: t.i.reduce((s, i, k) => s + live[i].real * (t.w[k] + (i === t.cap ? w.params.captain : 0)), 0) });
    if (sent.length === LIVES) break;
  }
  return { all, sent: sent.map(t => [t.p, t.e, t.real]) };
}

if (!isMainThread) {
  const { file, levels, from, part, parts } = workerData, weeks = JSON.parse(require("fs").readFileSync(file)).filter(w => w.day >= from);
  parentPort.postMessage(weeks.filter((_, k) => k % parts === part).flatMap(w => levels.map(T => ({ day: w.day, T, ...play(w, T) }))));
} else {
  const [file, levels = A.LEVELS.join(), from = "", engine] = process.argv.slice(2), parts = require("os").cpus().length, L = levels.split(",").map(Number);
  const pc = x => (100 * x).toFixed(0).padStart(3) + "%", mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  Promise.all(Array.from({ length: parts }, (_, part) => new Promise((ok, no) => new Worker(__filename, { workerData: { file, levels: L, from, part, parts, engine } }).on("message", ok).on("error", no)))).then(r => {
    const all = r.flat().filter(x => x.sent.length); console.log(`${new Set(all.map(x => x.day)).size} jornades\nnivell   almenys una: deia  va passar      cada alineació: deia  va passar      punts: deia  va fer`);
    for (const T of L) {
      const v = all.filter(x => x.T === T), s = v.flatMap(x => x.sent); if (!v.length) continue;
      console.log(`${T}                  ${pc(mean(v.map(x => x.all.at(-1))))}   ${pc(mean(v.map(x => +x.sent.some(t => t[2] >= T))))} (${v.filter(x => x.sent.some(t => t[2] >= T)).length})                    ${pc(mean(s.map(t => t[0])))}   ${pc(mean(s.map(t => +(t[2] >= T))))} (${s.filter(t => t[2] >= T).length} de ${s.length})           ${mean(s.map(t => t[1])).toFixed(0)}  ${mean(s.map(t => t[2])).toFixed(0)}`);
    }
    if (process.env.OUT) require("fs").writeFileSync(process.env.OUT, JSON.stringify(all));
    const bins = {}; for (const x of all) for (const t of x.sent) (bins[Math.min(4, Math.floor(t[0] * 5))] ||= []).push([t[0], t[2] >= x.T]);
    console.log("quan deia → va passar: " + Object.entries(bins).map(([b, v]) => `${b * 20}-${b * 20 + 20}%: ${pc(mean(v.map(x => x[0])))} → ${pc(mean(v.map(x => +x[1])))} (${v.length})`).join("   "));
  });
}
