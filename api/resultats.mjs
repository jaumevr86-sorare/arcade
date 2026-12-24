// Els resultats de tothom, per saber si els percentatges encerten:  POST /api/resultats amb { u: usuari, l: alineacions acabades, x: les esborrades de l'historial }
// No es desa cap nom d'usuari: només una empremta feta amb la clau del servidor, per no comptar dos cops la mateixa alineació. El resum és a /api/resum.
import { createHmac } from "node:crypto";
import { route, Problem } from "./_sorare.mjs";
import { redis, limit, mark } from "./_dades.mjs";

const secret = process.env.SORARE_KEY || process.env.KV_REST_API_TOKEN || "", print = t => createHmac("sha256", secret).update("resultats|" + t).digest("base64url").slice(0, 16);
const wrong = () => { throw new Problem(400, "Petició incorrecta"); }, num = (v, a, b) => typeof v === "number" && v >= a && v <= b ? Math.round(v * 1000) / 1000 : wrong(), SLOT = /^(GK|DEF|MID|FWD|EX)$/, ID = e => typeof e === "string" && e.length > 0 && e.length <= 700 ? e : wrong();
const clean = e => { if (!e || !Array.isArray(e.who) || e.who.length !== 5) wrong(); return { T: num(e.T, 200, 600), at: num(e.at, 1.7e12, Date.now()), ok: typeof e.ok === "boolean" ? e.ok : null, got: num(e.got, -200, 1500), say: num(e.say, 0, 1), who: e.who.map(q => ({ s: SLOT.test(q.slot) ? q.slot : wrong(), n: String(q.n || "").slice(0, 60), c: q.cap ? 1 : 0, pt: num(q.pt, -100, 500), got: num(q.got, -100, 500) })) }; };
export default route(async (q, ip) => {
  const u = q && String(q.u || "").toLowerCase(), l = q && q.l || [], x = q && q.x || []; if (!/^[a-z0-9_.-]{1,60}$/.test(u) || !Array.isArray(l) || !Array.isArray(x) || l.length > 50 || x.length > 50 || !l.length && !x.length) wrong();
  await limit("resultats:" + mark(ip).slice(0, 16), 30); const p = print(u), key = id => p + ":" + print(u + "|" + ID(id)), rows = l.flatMap(e => [key(e && e.id), JSON.stringify(clean(e))]);
  if (rows.length) { if (await redis("HLEN", "resultats") > 20000) throw new Problem(507, "No hi caben més resultats"); await redis("HSET", "resultats", ...rows); } if (x.length) await redis("HDEL", "resultats", ...x.map(key)); return { ok: 1 };
}, 0, true);
