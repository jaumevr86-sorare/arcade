// Per comprovar que el servidor funciona:  /api/estat
import { ask, route, HAS_KEY } from "./_sorare.mjs";

export default route(async () => { const d = await ask("{ cardSet { currentSet(sport: FOOTBALL) { slug name } } }"); return { ok: true, clau: HAS_KEY, set: d.cardSet.currentSet }; });
