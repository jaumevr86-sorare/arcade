// Mira els onzes i avisa qui calgui:  GET /api/avisa. La crida cada minut el workflow «Avisa» de GitHub mentre poden sortir onzes. No rep ni torna cap dada de ningú,
// i cridar-la més cops no fa res: només treballa un cop cada 40 segons i cada avís s'envia una sola vegada.
import { route, Problem, UUID } from "./_sorare.mjs";
import { redis, HAS_DATA } from "./_dades.mjs";
import { elevens } from "./onzes.mjs";
import { push } from "./_push.mjs";
import { drop } from "./avisos.mjs";

const PAGE = process.env.PAGINA || "https://jaumevr86-sorare.github.io/arcade/", MIN = 6e4, AHEAD = 80 * MIN;      // els onzes surten una hora abans, minut amunt minut avall
const say = (t, o) => new Intl.DateTimeFormat("ca-ES", { timeZone: "Europe/Madrid", ...o }).format(t), hour = t => say(t, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), at = t => (/^0?1:/.test(hour(t)) ? "la " : "les ") + hour(t).replace(/^0/, "");
const join = l => l.length > 1 ? l.slice(0, -1).join(", ") + " i " + l.at(-1) : l[0];
let games = null, readAt = 0;
async function soon(now) {
  if (!games || now - readAt > 10 * MIN) { const r = await fetch(PAGE + "data.json?t=" + now, { signal: AbortSignal.timeout(15000) }).catch(() => null), d = r && r.ok && await r.json().catch(() => null); if (d) { games = d.games.map(g => ({ id: g.id, t: +new Date(g.t) })).filter(g => UUID.test(g.id)); readAt = now; } else if (!games) throw new Problem(503, "No es poden llegir els partits"); }
  return games.filter(g => g.t > now && g.t - now < AHEAD);
}
// Què s'ha de dir a un usuari: [clau de l'avís, missatge]. d: la seva còpia; xi: { partit: titulars de tots dos equips, si ja han sortit }
export function news(d, xi, near, now) {
  const out = [], T = d.at && d.at.target, l = (d.plans && d.plans[T]) || []; let sent = 0;
  l.forEach((x, k) => {
    if (!x || !x.sent || !x.who) return; const five = Object.entries(x.who), lock = Math.min(...five.map(([, q]) => q.t)); sent++; if (!(lock > now)) return;
    const off = five.filter(([s, q]) => xi[q.gid] && !xi[q.gid].has(s)); if (!off.length) return; const names = off.map(([, q]) => String(q.n || "").slice(0, 40).split(" ").at(-1));
    out.push([off.map(([s, q]) => q.gid + s).sort().join() + "|" + T + "|" + k, { t: `${join(names)} ${names.length > 1 ? "no són titulars" : "no és titular"}`, b: `Alineació ${k + 1}, nivell ${T}. Canvia'l${names.length > 1 ? "s" : ""} abans de ${at(lock)}.`, k: "a" + T + k }]);
  });
  // Si encara li queda alguna alineació per enviar, un avís al dia, quan surten els primers onzes
  const live = (d.live || []).filter(x => !x.void && x.T === T && x.until > now).length, first = near.filter(g => xi[g.id]).sort((a, b) => a.t - b.t)[0];
  if (first && (d.at.lives || 0) - live - sent > 0) out.push(["dia|" + say(now, { year: "numeric", month: "2-digit", day: "2-digit" }), { t: "Ja surten els onzes", b: `Partits de ${at(first.t)}. Obre l'app i envia les alineacions amb els titulars confirmats.`, k: "dia" }]);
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
      for (const [key, message] of news(JSON.parse(t), xi, near, now)) {
        if (!await redis("SADD", "v:" + m, key)) continue; await redis("EXPIRE", "v:" + m, 4 * 86400); let done = 0;
        for (const r of await Promise.all(subs.map(async ([h, s]) => { const r = await push(s, message); if (r === "fora") await drop(m, h); return r; }))) if (r === "ok") done++; else if (r === "error") bad++;
        if (done) n++; else await redis("SREM", "v:" + m, key);      // si no ha arribat a cap, es torna a provar d'aquí a un minut
      }
    } catch (e) { bad++; console.error("avisa", e.message); }
  }));
  return { partits: near.length, onzes: Object.keys(xi).length, avisos: n, errors: bad };
});
