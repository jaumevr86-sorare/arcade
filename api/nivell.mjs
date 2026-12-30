// Com va un usuari a Arcade, tal com ho té Sorare:  /api/nivell?u=usuari
// Retorna { u, set, T: nivell on és, lives: vides que li queden, fell: si les ha perdut totes, el nivell on era, steps: [[nivell, 1 si és passat, [alineació]]] }
// alineació: { id, s: READY (enviada o en joc), SUCCESSFUL, FAILED o CANCELLED, got: punts, who: [{ s, n, p, f, club, gid, t, home, away: [slug, nom], k: lloc de 0 a 4, cap, w: boost sense el capità, pt: punts amb boost }] }
import { ask, route, SLUG, Problem } from "./_sorare.mjs";
const POS = { Goalkeeper: "GK", Defender: "DEF", Midfielder: "MID", Forward: "FWD" }, LIVES = 4, CAPTAIN = .5, PICTURES = "https://assets.sorare.com/playerpicture/", team = c => [c?.slug || "", c?.name || ""];

export function read(board) {
  const steps = (board?.steps || []).filter(x => x.myTask?.taskLineups).map(({ target, myTask: x }) => [target, +(x.aasmState === "CLAIMED" || x.aasmState === "COMPLETED"), x.taskLineups.map(l => ({ id: l.id.split(":").pop(), s: l.aasmState, got: Math.round(l.score * 100) / 100, who: l.taskAppearances.filter(a => a.anyPlayer && a.game).map(a => ({
    s: a.anyPlayer.slug, n: a.anyPlayer.displayName, p: POS[a.position] || "MID", f: (a.anyPlayer.squaredPictureUrl || "").replace(PICTURES, ""), club: a.anyPlayer.activeClub?.slug || "", gid: a.game.id.split(":").pop(), t: a.game.date, home: team(a.game.homeTeam), away: team(a.game.awayTeam),
    k: a.index, cap: a.captain, w: Math.round(((a.bonus || 1) - (a.captain ? CAPTAIN : 0)) * 1000) / 1000, pt: a.score })) })).filter(l => l.who.length === 5)]);
  if (!steps.length) return null;
  // El nivell és el primer que no és passat. Amb les quatre vides perdudes, Sorare fa tornar al primer
  const now = steps.find(x => !x[1]) || steps.at(-1), lost = now[2].filter(l => l.s === "FAILED").length, fell = !now[1] && lost >= LIVES ? now[0] : 0;
  return { T: fell ? steps[0][0] : now[0], lives: fell || now[1] ? LIVES : LIVES - lost, fell, steps };
}
export async function level(u) {
  if (!SLUG.test(u || "")) throw new Problem(400, "Aquest nom d'usuari no és vàlid");
  const d = await ask(`query N($u: String!) { cardSet { currentSet(sport: FOOTBALL) { slug } } user(slug: $u) { slug setBoard(mode: CAREER, sport: FOOTBALL) { steps { target ... on CareerStep { myTask { aasmState ... on ThresholdPickerTask { taskLineups { id aasmState score
    taskAppearances { index position captain bonus score anyPlayer { slug displayName squaredPictureUrl activeClub { slug } } game { id date homeTeam { slug name } awayTeam { slug name } } } } } } } } } } }`, { u });
  if (!d.user) throw new Problem(404, "Sorare no té cap usuari amb aquest nom");
  return { u: d.user.slug, set: d.cardSet.currentSet?.slug || null, ...(read(d.user.setBoard) || { T: 0 }) };
}
export default route(({ u = "" }) => level(u), 15);
