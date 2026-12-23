// Activar els avisos en un dispositiu:  POST /api/avisos amb { o: operació, ... }
//   clau {}: → { k }, la clau pública       activa { id, s }: s és la subscripció del navegador       desactiva { id, e }: e és l'adreça de la subscripció       prova { id, e }: n'envia un ara
import { route, Problem } from "./_sorare.mjs";
import { redis, limit, mark, room, KEEP } from "./_dades.mjs";
import { vapid, push, good } from "./_push.mjs";

const mine = id => room(id).slice(2), point = e => { if (typeof e !== "string" || e.length > 1000) throw new Problem(400, "Petició incorrecta"); return mark(e); };
async function drop(m, h) { await redis("HDEL", "p:" + m, h); await redis("DEL", "e:" + h); if (!await redis("HLEN", "p:" + m)) await redis("SREM", "actius", m); }

const DO = {
  async clau() { return { k: (await vapid()).pub }; },
  async activa({ id, s }) {
    const m = mine(id); if (!s || !good(s)) throw new Problem(400, "Aquest navegador no pot rebre avisos"); await limit("activa:" + m.slice(0, 16), 20); if (!await redis("EXISTS", "s:" + m)) throw new Problem(404, "Aquest enllaç ja no existeix");
    const h = mark(s.endpoint), old = await redis("GET", "e:" + h); if (old && old !== m) await drop(old, h); else if (!old && await redis("HLEN", "p:" + m) >= 10) throw new Problem(400, "Massa dispositius");
    await redis("HSET", "p:" + m, h, JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } })); await redis("EXPIRE", "p:" + m, KEEP); await redis("SET", "e:" + h, m, "EX", KEEP); await redis("SADD", "actius", m); return { ok: 1 };
  },
  async desactiva({ id, e }) { await drop(mine(id), point(e)); return { ok: 1 }; },
  async prova({ id, e }) {
    const m = mine(id), h = point(e); await limit("prova:" + m.slice(0, 16), 10); const t = await redis("HGET", "p:" + m, h); if (!t) throw new Problem(404, "Aquest dispositiu no té els avisos activats");
    const r = await push(JSON.parse(t), { t: "Els avisos funcionen", b: "T'avisarem quan surtin els onzes.", k: "prova" }, 120); if (r === "fora") await drop(m, h); if (r !== "ok") throw new Problem(502, "L'avís no s'ha pogut enviar"); return { ok: 1 };
  }
};
export default route(async q => { if (!q || !Object.hasOwn(DO, q.o)) throw new Problem(400, "Petició incorrecta"); return DO[q.o](q); }, 0, true);
export { drop };
