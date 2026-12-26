// Punts dels jugadors de les alineacions en joc:  /api/punts?x=partit:jugador,partit:jugador
// Retorna { g: { partit: [estat, minut, gols de casa, gols de fora] }, p: { "partit:jugador": [punts sense boost, 1 si ja són definitius] } }
import { ask, route, list, UUID, SLUG } from "./_sorare.mjs";
const PAIR = { test: x => { const [g, s, more] = x.split(":"); return more === undefined && UUID.test(g) && SLUG.test(s || ""); } };

export default route(async ({ x }) => {
  const games = {}; for (const k of list(x, 40, PAIR)) { const [g, s] = k.split(":"); (games[g] ||= []).push(s); }
  const d = await ask("{ football { " + Object.entries(games).map(([id, l], k) => `g${k}: game(id: "${id}") { id statusTyped minute homeGoals awayGoals ${l.map((s, n) => `p${n}: playerGameScore(playerSlug: "${s}") { score scoreStatus }`).join(" ")} }`).join(" ") + " } }");
  const out = { g: {}, p: {} };
  for (const g of Object.values(d.football)) {
    if (!g) continue; const id = g.id.split(":").pop(), over = g.statusTyped === "played" || g.statusTyped === "cancelled"; out.g[id] = [g.statusTyped, g.minute, g.homeGoals, g.awayGoals];
    games[id].forEach((s, n) => { const q = g["p" + n]; out.p[id + ":" + s] = [q ? Math.round(q.score * 100) / 100 : 0, q ? +(q.scoreStatus === "FINAL" || over && q.scoreStatus !== "PENDING" && q.scoreStatus !== "REVIEWING") : +over]; });
  }
  return out;
}, 30);
