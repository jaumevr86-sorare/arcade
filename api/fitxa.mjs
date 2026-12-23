// Fitxa d'un jugador amb els seus últims partits:  /api/fitxa?j=identificador
// Cada partit: data, equips i resultat, rival, si és a casa, minuts, si era titular, punts, i les accions decisives i la resta de punts tal com els compta Sorare
import { ask, route, list, SLUG, HAS_KEY, Problem } from "./_sorare.mjs";
const LAST = 12, TEAM = "{ ... on Club { slug name shortName } ... on NationalTeam { slug name shortName country { code } } }";
const FULL = "allAroundScore decisiveScore { totalScore } detailedScore { category stat statValue totalScore }";
const BASIC = "minsPlayed gameStarted onGameSheet fieldStatus";
const DECISIVE = { goals: "goals", goalAssist: "goal_assist", cleanSheet60: "clean_sheet_60", penaltySave: "penalty_save", assistPenaltyWon: "assist_penalty_won", clearanceOffLine: "clearance_off_line", lastManTackle: "last_man_tackle" };
const AGAINST = { redCard: "red_card", ownGoals: "own_goals", penaltyConceded: "penalty_conceded", errorLeadToGoal: "error_lead_to_goal" };
const round = x => Math.round(x * 10) / 10, name = t => t?.country?.code || t?.shortName || t?.name || "?";      // de les seleccions, el codi del país: la pàgina en posa el nom en català

export default route(async ({ j }) => {
  const [slug] = list(j, 1, SLUG);
  // Sense clau, Sorare no deixa demanar el desglossament: només els punts i les accions decisives
  const last = HAS_KEY ? LAST : 6, extra = HAS_KEY ? `playerGameScore { score scoreStatus ... on PlayerGameScore { ${FULL} } }` : `${Object.keys(DECISIVE).join(" ")} ${Object.keys(AGAINST).join(" ")} playerGameScore { score scoreStatus }`;
  const d = await ask(`query F($s: [String!]) { players(slugs: $s) { ... on Player { slug displayName age country { code } activeClub { slug } l5: averageScore(type: LAST_FIVE_SO5_AVERAGE_SCORE) l15: averageScore(type: LAST_FIFTEEN_SO5_AVERAGE_SCORE) l40: averageScore(type: LAST_FORTY_SO5_AVERAGE_SCORE)
    n5: lastFiveSo5Appearances n15: lastFifteenSo5Appearances n40: lastFortySo5Appearances gameStats(last: ${last}) { ... on PlayerGameStats { ${BASIC} ${extra} anyTeam { slug } anyGame { date homeScore awayScore homeTeam ${TEAM} awayTeam ${TEAM} } } } } } }`, { s: [slug] });
  const p = d.players[0]; if (!p) throw new Problem(404, "Sorare no té aquest jugador");
  const sums = {}, games = (p.gameStats || []).filter(Boolean).map(s => {
    const g = s.anyGame, home = s.anyTeam?.slug === g.homeTeam?.slug, opp = home ? g.awayTeam : g.homeTeam, q = s.playerGameScore, mins = s.minsPlayed || 0, x = q?.detailedScore || [], cat = {};
    const plus = HAS_KEY ? x.filter(z => z.category === "POSITIVE_DECISIVE_STAT" && z.statValue > 0).map(z => [z.stat, z.statValue]) : Object.entries(DECISIVE).filter(([k]) => s[k] > 0).map(([k, v]) => [v, s[k]]);
    const minus = HAS_KEY ? x.filter(z => z.category === "NEGATIVE_DECISIVE_STAT" && z.statValue > 0).map(z => [z.stat, z.statValue]) : Object.entries(AGAINST).filter(([k]) => s[k] > 0).map(([k, v]) => [v, s[k]]);
    if (mins > 0) for (const z of x) if (!/DECISIVE|UNKNOWN/.test(z.category) && z.totalScore) { cat[z.category] = (cat[z.category] || 0) + z.totalScore; const m = sums[z.stat] ||= [z.category, 0, 0]; m[1] += z.totalScore; m[2] += z.statValue; }
    return { d: g.date, t: [name(g.homeTeam), name(g.awayTeam), g.homeScore, g.awayScore], o: opp?.shortName || opp?.name || "?", h: home ? 1 : 0, m: mins, st: s.gameStarted ? 1 : 0, b: s.onGameSheet ? 1 : 0, sc: mins > 0 && q ? round(q.score) : null, ds: q?.decisiveScore?.totalScore ?? null, aa: q?.allAroundScore != null ? round(q.allAroundScore) : null, plus, minus, cat: Object.fromEntries(Object.entries(cat).map(([k, v]) => [k, round(v)])) };
  }), played = games.filter(g => g.m > 0).length || 1;
  return { s: p.slug, n: p.displayName, age: p.age, l5: p.l5, l15: p.l15, l40: p.l40, n5: p.n5, n15: p.n15, n40: p.n40, games, stats: Object.entries(sums).map(([k, [c, t, v]]) => [k, c, round(t / played), round(v / played)]).filter(z => Math.abs(z[2]) >= .1).sort((a, b) => b[2] - a[2]) };
}, 1800);
