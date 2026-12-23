// Per comprovar que el servidor funciona:  /api/estat
import { ask, route, HAS_KEY } from "./_sorare.mjs";

export default route(async () => { const d = await ask("{ cardSet { currentSet(sport: FOOTBALL) { slug name } } }"); return { ok: true, clau: HAS_KEY, dades: !!(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL), set: d.cardSet.currentSet }; });
