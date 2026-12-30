// Mira els onzes i avisa qui calgui:  GET /api/avisa. La crida cada minut el workflow «Avisa» de GitHub mentre poden sortir onzes. No rep ni torna cap dada de ningú,
// i cridar-la més cops no fa res: només treballa un cop cada 40 segons i cada avís s'envia una sola vegada.
import { route, Problem, UUID } from "./_sorare.mjs";
import { redis, HAS_DATA } from "./_dades.mjs";
import { elevens } from "./onzes.mjs";
import { level } from "./nivell.mjs";
import { push } from "./_push.mjs";
import { drop } from "./avisos.mjs";
import { words } from "./_idioma.mjs";

const PAGE = process.env.PAGINA || "https://jaumevr86-sorare.github.io/arcade/", MIN = 6e4, AHEAD = 80 * MIN;      // els onzes surten una hora abans, minut amunt minut avall
const today = t => new Intl.DateTimeFormat("ca-ES", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
let games = null, readAt = 0;
async function soon(now) {
  if (!games || now - readAt > 10 * MIN) { const r = await fetch(PAGE + "data.json?t=" + now, { signal: AbortSignal.timeout(15000) }).catch(() => null), d = r && r.ok && await r.json().catch(() => null); if (d) { games = d.games.map(g => ({ id: g.id, t: +new Date(g.t) })).filter(g => UUID.test(g.id)); readAt = now; } else if (!games) throw new Problem(503, "No es poden llegir els partits"); }
  return games.filter(g => g.t > now && g.t - now < AHEAD);
}
// La còpia d'un usuari amb el que té Sorare ara mateix (r, de nivell.mjs): així també s'avisa de les que ha enviat sense tornar a obrir l'app.
// k: quina alineació és a l'app. Si l'app encara no l'ha vist, no en té, i se'n diu el capità
const five = l => [...l].sort().join();
export function real(d, r, now) {
  if (!r || !r.T) return d; const T = r.T, mine = (d.plans && d.plans[T]) || [], l = r.steps.find(x => x[0] === T)[2].filter(o => o.s === "READY").map(o => ({ ...o, t0: Math.min(...o.who.map(a => +new Date(a.t))) }));
  const plan = l.filter(o => o.t0 > now).map(o => {
    const k = mine.findIndex(x => x && (x.oid === o.id || !x.oid && x.sent && x.who && five(Object.keys(x.who)) === five(o.who.map(a => a.s)))), cap = o.who.find(a => a.cap);
    return { oid: o.id, sent: true, k: k < 0 ? null : k, cap: (cap || o.who[0]).n, who: Object.fromEntries(o.who.map(a => [a.s, { n: a.n, gid: a.gid, t: +new Date(a.t) }])) };
  });
  return { u: d.u, at: { target: T, lives: r.lives }, plans: { [T]: plan }, live: l.filter(o => o.t0 <= now).map(() => ({ T, until: Infinity })) };
}
// Què s'ha de dir a un usuari: [clau de l'avís, què posa en cada idioma i hora, etiqueta]. d: la seva còpia; xi: { partit: titulars de tots dos equips, si ja han sortit }
export function news(d, xi, near, now) {
  const out = [], T = d.at && d.at.target, l = (d.plans && d.plans[T]) || []; let sent = 0;
  l.forEach((x, n) => {
    if (!x || !x.sent || !x.who) return; const k = x.k === undefined ? n : x.k, five = Object.entries(x.who), lock = Math.min(...five.map(([, q]) => q.t)); sent++; if (!(lock > now)) return;
    const off = five.filter(([s, q]) => xi[q.gid] && !xi[q.gid].has(s)); if (!off.length) return; const names = off.map(([, q]) => String(q.n || "").slice(0, 40).split(" ").at(-1));
    out.push([off.map(([s, q]) => q.gid + s).sort().join() + "|" + T + "|" + (x.oid || k), w => ({ t: w.off(w.join(names), names.length), b: w.swap(k === null ? w.of(String(x.cap).slice(0, 40).split(" ").at(-1)) : w.nth(k + 1), T, names.length, w.hour(lock)), k: "a" + T + (k ?? x.oid) })]);
  });
  // Si encara li queda alguna alineació per enviar, un avís al dia, quan surten els primers onzes
  const live = (d.live || []).filter(x => !x.void && x.T === T && x.until > now).length, first = near.filter(g => xi[g.id]).sort((a, b) => a.t - b.t)[0];
  if (first && (d.at.lives || 0) - live - sent > 0) out.push(["dia|" + today(now), w => ({ t: w.xi, b: w.send(w.hour(first.t)), k: "dia" })]);
  return out;
}
export default route(async () => {
  if (!HAS_DATA) throw new Problem(501, "Encara no hi ha base de dades"); const now = Date.now(), near = await soon(now); if (!near.length) return { partits: 0 };
  if (!await redis("SET", "torn", "1", "NX", "EX", 40)) return { partits: near.length, torn: 1 }; const users = await redis("SMEMBERS", "actius"); if (!users.length) return { partits: near.length, avisos: 0 };
  const xi = {}; for (const [id, [h, a]] of Object.entries(await elevens(near.map(g => g.id)))) if (h && a) xi[id] = new Set([...h, ...a]); if (!Object.keys(xi).length) return { partits: near.length, onzes: 0 };
  let n = 0, bad = 0;
  await Promise.all(users.map(async m => {
    try {
      const t = await redis("HGET", "s:" + m, "d"), all = await redis("HGETALL", "p:" + m), subs = []; for (let k = 0; k < all.length; k += 2) subs.push([all[k], JSON.parse(all[k + 1])]); if (!t || !subs.length) return redis("SREM", "actius", m);
      const d = JSON.parse(t), r = await Promise.race([level(d.u).catch(() => null), new Promise(ok => setTimeout(ok, 12000))]);      // si Sorare no ho diu a temps, val el que tenia l'app
      for (const [key, message] of news(real(d, r, now), xi, near, now)) {
        if (!await redis("SADD", "v:" + m, key)) continue; await redis("EXPIRE", "v:" + m, 4 * 86400); let done = 0;
        for (const r of await Promise.all(subs.map(async ([h, s]) => { const r = await push(s, { ...message(words(s.l, s.z)), l: s.l || "ca" }); if (r === "fora") await drop(m, h); return r; }))) if (r === "ok") done++; else if (r === "error") bad++;
        if (done) n++; else await redis("SREM", "v:" + m, key);      // si no ha arribat a cap, es torna a provar d'aquí a un minut
      }
    } catch (e) { bad++; console.error("avisa", e.message); }
  }));
  return { partits: near.length, onzes: Object.keys(xi).length, avisos: n, errors: bad };
});
