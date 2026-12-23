// Onzes oficials de fins a 30 partits:  /api/onzes?g=id,id
// Retorna { id: [titulars de casa, titulars de fora] }, amb null si encara no ha sortit
import { ask, route, list, UUID } from "./_sorare.mjs";
const SIDE = "{ startingLineupAvailable startingLineup { slug } }", pick = f => f?.startingLineupAvailable ? f.startingLineup.flat().map(p => p.slug) : null;

export async function elevens(ids) {
  const out = {}, step = 14, parts = []; for (let i = 0; i < ids.length; i += step) parts.push(ids.slice(i, i + step));
  await Promise.all(parts.map(async l => { const d = await ask("{ football { " + l.map((id, k) => `g${k}: game(id: "${id}") { id homeFormation ${SIDE} awayFormation ${SIDE} }`).join(" ") + " } }"); for (const x of Object.values(d.football)) if (x) out[x.id.split(":").pop()] = [pick(x.homeFormation), pick(x.awayFormation)]; }));
  return out;
}
export default route(({ g }) => elevens(list(g, 30, UUID)), 20);
