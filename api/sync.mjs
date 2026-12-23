// Les alineacions, el nivell i les vides d'un usuari en més d'un dispositiu:  POST /api/sync amb { o: operació, ... }
//   crea { d }: desa una còpia nova            → { id, r }       llegeix { id, r }: → { r } si no hi ha res de nou, o { r, d }
//   desa { id, r, d }: → { r } nova, o { r, d, xoc: 1 } si un altre dispositiu ha desat abans
//   codi { id }: codi de 6 lletres, de 10 minuts i d'un sol ús → { c }       entra { c }: → { id, r, d }
// id és l'única clau que obre la còpia: la fa el servidor, es queda als dispositius enllaçats i a la base de dades només n'hi ha l'empremta.
// La base de dades és Upstash Redis, connectada des de Vercel: ella posa KV_REST_API_URL i KV_REST_API_TOKEN
import { createHash, randomBytes, randomInt } from "node:crypto";
import { route, Problem } from "./_sorare.mjs";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEEP = 180 * 86400, CODE = 600, ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", ID = /^[A-Za-z0-9_-]{32}$/, FORM = /^[A-HJKMNP-Z2-9]{6}$/;
const mark = x => createHash("sha256").update(x).digest("base64url"), room = id => { if (typeof id !== "string" || !ID.test(id)) throw new Problem(400, "Petició incorrecta"); return "s:" + mark(id); };
const data = d => { if (!d || typeof d !== "object" || Array.isArray(d) || !/^[a-z0-9_.-]{1,60}$/i.test(d.u || "")) throw new Problem(400, "Petició incorrecta"); return JSON.stringify(d); };

async function redis(...command) {
  if (!URL_ || !TOKEN) throw new Problem(501, "Encara no hi ha base de dades");
  const r = await fetch(URL_, { method: "POST", headers: { authorization: "Bearer " + TOKEN, "content-type": "application/json" }, body: JSON.stringify(command), signal: AbortSignal.timeout(8000) }).catch(() => null), d = r && await r.json().catch(() => null);
  if (!d || d.error) { console.error("redis", r && r.status, d && d.error); throw new Problem(503, "La base de dades no respon"); } return d.result;
}
// Com a molt n cops cada 10 minuts: que no es puguin provar codis ni omplir la base de dades
async function limit(what, n) { const k = `n:${what}:${Math.floor(Date.now() / 6e5)}`, x = await redis("INCR", k); if (x === 1) await redis("EXPIRE", k, 600); if (x > n) throw new Problem(429, "Massa intents. Torna-hi d'aquí a deu minuts"); }
const READ = `local r = redis.call("HGET", KEYS[1], "r") if not r then return {} end redis.call("EXPIRE", KEYS[1], ARGV[2]) if r == ARGV[1] then return {r} end return {r, redis.call("HGET", KEYS[1], "d")}`;
const WRITE = `local r = redis.call("HGET", KEYS[1], "r") if not r then return {} end if r ~= ARGV[1] then return {r, redis.call("HGET", KEYS[1], "d")} end
local n = redis.call("HINCRBY", KEYS[1], "r", 1) redis.call("HSET", KEYS[1], "d", ARGV[3]) redis.call("EXPIRE", KEYS[1], ARGV[2]) return {tostring(n)}`;
const reply = l => { if (!l || !l.length) throw new Problem(404, "Aquest enllaç ja no existeix"); return { r: +l[0], ...(l[1] && { d: JSON.parse(l[1]) }) }; };

const DO = {
  async crea({ d }, ip) { const t = data(d); await limit("crea:" + mark(ip).slice(0, 16), 10); const id = randomBytes(24).toString("base64url"), k = room(id); await redis("HSET", k, "r", "1", "d", t); await redis("EXPIRE", k, KEEP); return { id, r: 1 }; },
  async llegeix({ id, r }) { return reply(await redis("EVAL", READ, 1, room(id), String(+r || 0), KEEP)); },
  async desa({ id, r, d }) { const o = reply(await redis("EVAL", WRITE, 1, room(id), String(+r || 0), KEEP, data(d))); return o.d ? { ...o, xoc: 1 } : o; },
  async codi({ id }) {
    const k = room(id); await limit("codi:" + k.slice(2, 18), 20); if (!await redis("EXISTS", k)) throw new Problem(404, "Aquest enllaç ja no existeix");
    for (let n = 0; n < 5; n++) { const c = Array.from({ length: 6 }, () => ABC[randomInt(ABC.length)]).join(""); if (await redis("SET", "c:" + c, id, "EX", CODE, "NX")) return { c }; } throw new Problem(503, "Torna-ho a provar");
  },
  async entra({ c }, ip) {
    c = String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); await limit("entra:" + mark(ip).slice(0, 16), 10); await limit("entra", 300); if (!FORM.test(c)) throw new Problem(404, "Codi incorrecte");
    const id = await redis("GETDEL", "c:" + c); if (!id) throw new Problem(404, "Codi incorrecte o caducat"); return { id, ...reply(await redis("EVAL", READ, 1, room(id), "0", KEEP)) };
  }
};
export default route(async (q, ip) => { if (!q || !Object.hasOwn(DO, q.o)) throw new Problem(400, "Petició incorrecta"); return DO[q.o](q, ip); }, 0, true);
