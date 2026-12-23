// Per comprovar que el servidor funciona:  /api/estat
import { ask, route, HAS_KEY } from "./_sorare.mjs";
import { HAS_DATA } from "./_dades.mjs";

export default route(async () => { const d = await ask("{ cardSet { currentSet(sport: FOOTBALL) { slug name } } }"); return { ok: true, clau: HAS_KEY, dades: HAS_DATA, set: d.cardSet.currentSet }; });
