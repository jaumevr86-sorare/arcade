// La base de dades: Upstash Redis, connectada des de Vercel, que hi posa KV_REST_API_URL i KV_REST_API_TOKEN.
// s:<empremta> la còpia d'un usuari (r, d) · p:<empremta> els seus dispositius amb avisos · v:<empremta> avisos ja enviats · e:<dispositiu> de quina còpia és · c:<codi> per enllaçar
import { createHash } from "node:crypto";
import { Problem } from "./_sorare.mjs";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN, ID = /^[A-Za-z0-9_-]{32}$/;
export const HAS_DATA = !!(URL_ && TOKEN), KEEP = 180 * 86400;      // segons que es guarda una còpia des de l'últim cop que s'obre
export const mark = x => createHash("sha256").update(x).digest("base64url"), room = id => { if (typeof id !== "string" || !ID.test(id)) throw new Problem(400, "Petició incorrecta"); return "s:" + mark(id); };
export async function redis(...command) {
  if (!URL_ || !TOKEN) throw new Problem(501, "Encara no hi ha base de dades");
  const r = await fetch(URL_, { method: "POST", headers: { authorization: "Bearer " + TOKEN, "content-type": "application/json" }, body: JSON.stringify(command), signal: AbortSignal.timeout(8000) }).catch(() => null), d = r && await r.json().catch(() => null);
  if (!d || d.error) { console.error("redis", r && r.status, d && d.error); throw new Problem(503, "La base de dades no respon"); } return d.result;
}
// Com a molt n cops cada 10 minuts: que no es puguin provar codis ni omplir la base de dades
export async function limit(what, n) { const k = `n:${what}:${Math.floor(Date.now() / 6e5)}`, x = await redis("INCR", k); if (x === 1) await redis("EXPIRE", k, 600); if (x > n) throw new Problem(429, "Massa intents. Torna-hi d'aquí a deu minuts"); }
