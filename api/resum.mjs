// Com encerta l'app amb tothom, sense noms:  GET /api/resum
//   n alineacions de quants testers; per nivell i per percentatge, quantes n'han passat i quantes n'esperava l'app; per posició, punts esperats i fets de mitjana
import { route } from "./_sorare.mjs";
import { redis } from "./_dades.mjs";

const r1 = v => Math.round(v * 10) / 10, sum = (l, f) => l.reduce((a, x) => a + f(x), 0), hit = e => e.ok ?? e.got >= e.T;
const group = (l, f) => { const g = {}; for (const x of l) (g[f(x)] ||= []).push(x); return Object.entries(g).sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true })); };
const passed = l => ({ n: l.length, passades: l.filter(hit).length, esperades: r1(sum(l, e => e.say)) }), points = l => ({ n: l.length, esperats: r1(sum(l, q => q.pt) / l.length), fets: r1(sum(l, q => q.got) / l.length) });
export default route(async () => {
  const h = await redis("HGETALL", "resultats") || [], l = [], who = new Set(); for (let k = 0; k < h.length; k += 2) { who.add(h[k].split(":")[0]); l.push(JSON.parse(h[k + 1])); } if (!l.length) return { n: 0 };
  const all = l.flatMap(e => e.who), days = l.map(e => e.at).sort((a, b) => a - b);
  return { testers: who.size, des_de: new Date(days[0]).toISOString().slice(0, 10), fins: new Date(days.at(-1)).toISOString().slice(0, 10), ...passed(l), per_nivell: Object.fromEntries(group(l, e => e.T).map(([k, v]) => [k, passed(v)])),
    per_percentatge: Object.fromEntries(group(l, e => Math.min(9, Math.floor(e.say * 10)) * 10).map(([k, v]) => [k + "-" + (+k + 10), passed(v)])), punts: { ...points(l.map(e => ({ pt: sum(e.who, q => q.pt), got: e.got }))) }, per_posicio: Object.fromEntries(group(all, q => q.s).map(([k, v]) => [k, points(v)])), capitans: points(all.filter(q => q.c)) };
}, 60);
