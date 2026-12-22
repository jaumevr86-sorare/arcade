// Afegeix a data.json les millors alineacions de cada tanda i nivell, perquè l'app s'obri a l'instant.
// Ús:  node lineups.js docs/data.json
const fs = require("fs"), A = require("./docs/engine.js"), file = process.argv[2];
const d = JSON.parse(fs.readFileSync(file, "utf8")), e = A.engine(d), round = x => Math.round(x * 1e4) / 1e4;
for (const s of d.slates) {
  s.best = {};
  for (const T of A.LEVELS) { const r = e.plan({ pl: s.pl, target: T, n: d.params.lives }); s.best[T] = { a: r.all.map(round), l: r.list.map(t => [...t.i, t.cap, round(t.p), Math.round(t.e)]) }; }
  console.log(s.id.slice(0, 16).padEnd(17) + A.LEVELS.map(T => `${T}: ${s.best[T].l.length ? Math.round(100 * s.best[T].l[0][6]) + "%, " + s.best[T].l.length + " alhora " + Math.round(100 * s.best[T].a.at(-1)) + "%" : "-"}`).join("  "));
}
d.slates = d.slates.filter(s => s.best[A.LEVELS[0]].l.length);          // sense porter o sense prou jugadors no hi ha tanda
fs.writeFileSync(file, JSON.stringify(d));
