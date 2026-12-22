// Cartes de futbol d'un usuari, pàgina a pàgina:  /api/cartes?u=usuari&p=Defender&a=cursor
// Retorna { n: cartes de l'usuari, set: col·lecció en curs, next: cursor de la pàgina següent, cards: [[jugador, boost en %]] }
import { ask, route, SIZE, SLUG, Problem } from "./_sorare.mjs";
const POS = ["Goalkeeper", "Defender", "Midfielder", "Forward"];

export default route(async ({ u = "", p, a }) => {
  const slug = u.trim().toLowerCase().replace(/^@/, "").replace(/[\s_.]+/g, "-"); if (!SLUG.test(slug)) throw new Problem(400, "Aquest nom d'usuari no és vàlid"); if (!POS.includes(p)) throw new Problem(400, "Petició incorrecta");
  const d = await ask(`query C($u: String!, $p: [Position!], $n: Int, $a: String) { cardSet { currentSet(sport: FOOTBALL) { slug } }
    user(slug: $u) { slug nickname cardCounts(sport: FOOTBALL) { common } cards(first: $n, after: $a, sport: FOOTBALL, rarities: [common], positions: $p) { nodes { cardSet { slug } skinEdition { bonus } anyPlayer { slug } } pageInfo { hasNextPage endCursor } } } }`, { u: slug, p: [p], n: SIZE, a: a || null }).catch(e => { if (/not.?found|couldn't find/i.test(e.message)) throw new Problem(404, "Sorare no té cap usuari amb aquest nom"); throw e; });
  if (!d.user) throw new Problem(404, "Sorare no té cap usuari amb aquest nom");
  const set = d.cardSet.currentSet?.slug || null, c = d.user.cards;
  return { u: d.user.slug, name: d.user.nickname, set, n: d.user.cardCounts.common, next: c.pageInfo.hasNextPage ? c.pageInfo.endCursor : null, read: c.nodes.length,
    cards: c.nodes.filter(x => x.cardSet?.slug === set && x.anyPlayer?.slug).map(x => [x.anyPlayer.slug, Math.round(((x.skinEdition?.bonus || 1) * 100 - 100) * 10) / 10]) };
});
