// Motor d'Arcade: prepara els jugadors, simula els partits i tria les alineacions.
// El fan servir la pàgina, el seu fil de càlcul (worker.js) i les proves, amb els mateixos números a l'atzar: els resultats coincideixen.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Arcade = make(); })(typeof self === "object" ? self : this, function () {
"use strict";
const POS = ["GK", "DEF", "MID", "FWD"], LEVELS = [260, 300, 360, 400, 440, 480];
const HALF = 6000, N = 2 * HALF;       // amb la primera meitat de partits simulats es tria; amb la segona, que no s'ha vist, es calculen les probabilitats
const TOP = [7, 12, 12, 12], KEEP = 120, FINE = 24;   // cartes per posició, alineacions que passen de l'aproximació a la simulació i quantes d'aquestes es calculen a fons
const TIE = .005;                      // per sota d'aquesta diferència de probabilitat dues alineacions són iguals i desempata la ratxa
const QUICK = [4, 5, 5, 5], DEEP = 3;      // cartes per posició de la primera ullada a cada hora de tancament, i quantes hores es miren a fons
const BIN = .5;                        // punts de cada graó en combinar partits
const Q = 41;                          // punts de la distribució de puntuacions de calibration.json

const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
// Lloc de cada valor, de més petit a més gran (els que només es diferencien en mil·lèsimes, per ordre d'arribada), i una barreja a l'atzar
const STEPS = 4096, step = x => clip(Math.floor((x + 5) * STEPS / 10), 0, STEPS - 1);
function order(z) { const c = new Uint32Array(STEPS + 1), out = new Uint16Array(z.length); for (const x of z) c[step(x) + 1]++; for (let k = 0; k < STEPS; k++) c[k + 1] += c[k]; for (let j = 0; j < z.length; j++) out[c[step(z[j])]++] = j; return out; }
function shuffled(r) { const v = Uint16Array.from({ length: HALF }, (_, j) => j); for (let j = HALF - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)), x = v[j]; v[j] = v[k]; v[k] = x; } return v; }
const clip = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Dades ----------
// Punts esperats si surt de titular: el nivell dels últims 40 partits, la forma dels últims 5 i el rival (gols esperats segons les quotes).
// Retorna [punts, i què hi posa cada cosa]: serveix per calcular i per explicar-ho
function expected(par, pos, a, xg) {
  const w = par.xi, [n40, a40, n5, a5] = a, level = (n40 * a40 + par.shrink * w.prior[pos]) / (n40 + par.shrink);
  const parts = { base: w.base[pos], level: w.level[pos] * (level - w.mid[pos]), form: n5 ? w.form * (a5 - level) * n5 / 5 : 0, rival: w.att[pos] * (xg[0] - par.base_xg) - w.dfn[pos] * (xg[1] - par.base_xg) };
  return [clip(parts.base + parts.level + parts.form + parts.rival, 5, 95), parts];
}
// [factor, motiu] per lesions i per sancions a la mateixa competició
function available(q, g) {
  if ((q.x || []).some(c => !c || c === g.league)) return [0, "Sancionat"];
  const hurt = (q.i || []).filter(([, end]) => !end || new Date(end) >= new Date(g.t)); if (!hurt.length) return [1, ""];
  return hurt.every(x => x[0]) ? [.5, "Dubte per lesió"] : [0, "Lesionat"];      // amb dues lesions, mana la que el deixa fora
}
// Franges: partits que comencen com a molt 45 minuts després del primer. Els onzes surten una hora abans: són els que es poden saber tots
function slots(games, par) {
  const out = [];
  games.forEach((g, i) => { const t = +new Date(g.t), l = out.at(-1); if (l && l.day === g.day && t - l.start <= par.window * 6e4) { l.games.push(i); l.end = t; } else out.push({ id: g.t, day: g.day, start: t, end: t, games: [i] }); });
  return out;
}
// Un element per jugador de l'usuari i partit. cards: { jugador: [posició, [boost de cada unitat]] }; live: onzes més nous que els de les dades, { partit: [casa, fora] }
// fm: la mitjana dels últims 5 partits, per desempatar; ps: probabilitat de ser titular; pp: de jugar, encara que sigui sortint de la banqueta; mx: punts esperats si és titular
function squad(d, cards, live = {}) {
  const at = {}, games = d.games.map(g => ({ ...g, st: [0, 1].map(k => live[g.id] && live[g.id][k] || g.st[k]) })), players = [], round = (x, k) => Math.round(x * k) / k;
  games.forEach((g, k) => [g.h, g.a].forEach((t, side) => (at[t[0]] ||= []).push([k, side])));
  for (const q of d.players) {
    const c = cards[q.s]; if (!c || !at[q.c]) continue;
    at[q.c].forEach(([k, side], n) => {
      const g = games[k], xi = g.st[side], on = !!xi && xi.includes(q.s), [f, why] = on ? [1, ""] : available(q, g), [ps, pp] = on ? [1, 1] : q.j[n];
      players.push({ s: q.s, n: q.n, p: c[0], b: c[1], g: k, h: 1 - side, xi: on ? 1 : 0, ps: round(ps * f, 1e3), pp: round(pp * f, 1e3), mx: round(expected(d.params, c[0], q.a, side ? [g.xg[1], g.xg[0]] : g.xg)[0], 100),
        fm: q.a[2] > 2 ? q.a[3] : q.a[1], av: why, off: xi && !on ? "no surt a l'onze" : f ? "" : why === "Sancionat" ? "està sancionat" : "està lesionat", q });
    });
  }
  return { games, players, params: d.params, slots: slots(games, d.params) };
}

function engine(data) {
  const { players, games, params } = data, CAP = params.captain, WINDOW = (params.window || 45) * 6e4, start = players.map(p => +new Date(games[p.g].t || 0));

  // ---------- Simulació ----------
  // Cada partit té dos atzars: els gols de més o de menys que fa cada equip. Pugen la nota dels seus, sobretot la del davanter, i baixen la dels rivals,
  // sobretot la del porter. Per això porter i defensa del mateix equip van junts i un davanter contra el teu porter et resta opcions.
  const factors = {}, draws = {}, sims = {}, chains = {}, spreads = {}, load = params.load;                                                 // load: [gols propis, gols del rival]
  const factor = g => factors[g] ||= (r => [0, 1].map(() => Float32Array.from({ length: N }, () => gauss(r))))(rng(hash(games[g].id)));
  // Distribució de la nota d'un titular, entre 0 i 100 i amb mitjana mu: la que han fet els de la seva posició quan se n'esperava el mateix
  function quantiles(mu, pos) {
    const at = params.xi.at[pos], dev = params.xi.dev[pos], m = clip(mu, at[0], at.at(-1)), j = Math.max(0, at.findIndex(x => x >= m) - 1), u = (m - at[j]) / (at[j + 1] - at[j]), e = dev[j].map((x, k) => x + u * (dev[j + 1][k] - x)); let lo = mu - 60, hi = mu + 60;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; let s = 0; for (const x of e) s += clip(m + x, 0, 100); if (s / Q < mu) lo = m; else hi = m; }
    return e.map(x => clip((lo + hi) / 2 + x, 0, 100));
  }
  // Nota d'un jugador, sense boost, en cada partit simulat: de titular, sortint de la banqueta o zero si no juga. on: en quins és titular
  function draw(i) {
    return draws[i] ||= (() => {
      const p = players[i], r = rng(hash(p.s) ^ hash(games[p.g].id)), raw = new Float32Array(N), on = new Uint8Array(N), q = quantiles(p.mx, p.p), bench = params.bench[p.p];
      const F = factor(p.g), own = F[p.h ? 0 : 1], opp = F[p.h ? 1 : 0], [a, b] = load[p.p], c = Math.sqrt(1 - a * a - b * b), z = new Float64Array(HALF);
      // A cada meitat hi ha totes les notes possibles repartides per igual, i jugar o no surt exactament les vegades que toca: l'atzar només decideix en quin partit cau cada cosa
      for (const from of [0, HALF]) {
        for (let j = 0; j < HALF; j++) z[j] = a * own[from + j] - b * opp[from + j] + c * gauss(r);
        const at = order(z), who = shuffled(r);
        for (let j = 0; j < HALF; j++) {
          const k = from + at[j], x = clip((j + .5) / HALF * Q - .5, 0, Q - 1), n = Math.min(Q - 2, Math.floor(x)), u = (who[j] + .5) / HALF, l = u < p.ps ? q : u < p.pp ? bench : null;
          if (l) raw[k] = l[n] + (x - n) * (l[n + 1] - l[n]); if (l === q) on[k] = 1;
        }
      }
      return { raw, on };
    })();
  }
  // Punts esperats d'un jugador tal com està, de titular o sortint de la banqueta, sense boost
  const sub = Object.fromEntries(POS.map(p => [p, params.bench[p].reduce((a, b) => a + b) / Q])), mean = i => { const p = players[i]; return p.ps * p.mx + (p.pp - p.ps) * sub[p.p]; };
  // Qui hi posaries si, amb els onzes a la mà, no hi surt: els següents de la mateixa posició i hora. Es compta que els primers ja són en altres alineacions
  const weight = (i, unit) => 1 + players[i].b[unit] / 100, sameTime = (i, j) => Math.abs(start[i] - start[j]) <= 18e5;
  function chain(i) {
    return chains[i] ||= (() => {
      const l = players.map((p, j) => j).filter(j => players[j].p === players[i].p && !players[j].off && sameTime(i, j)).sort((a, b) => players[b].mx * weight(b, 0) - players[a].mx * weight(a, 0) || a - b), r = l.indexOf(i);
      return l.slice(Math.max(r, players[i].p === "GK" ? 0 : 1) + 1).filter(j => players[j].s !== players[i].s).slice(0, 3);
    })();
  }
  // ids: els cinc de l'alineació. Qui ja hi és no pot entrar pel que no surt: els seus punts s'hi comptarien dos cops
  const spare = (i, ids = []) => chain(i).filter(j => !ids.some(k => players[k].s === players[j].s));
  // known: juga quan es tanca l'alineació, o poc després. Llavors se'n sabrà l'onze a temps de canviar-lo i es compta amb el canvi
  function sim(i, known, ids) {
    const p = players[i], swap = known && !p.xi && p.ps < 1, subs = swap ? spare(i, ids) : []; return sims[i + (swap ? "+" + subs.join() : "")] ||= (() => {
      const { raw, on } = draw(i); let v = raw;
      if (swap) { v = raw.slice(); const l = subs.map(j => [draw(j), weight(j, 0) / weight(i, 0)]); for (let k = 0; k < N; k++) if (!on[k]) for (const [d, w] of l) if (d.on[k]) { v[k] = d.raw[k] * w; break; } }
      let s = 0; for (let k = 0; k < N; k++) s += v[k]; return { raw: v, mean: s / N };
    })();
  }
  const lockOf = ids => Math.min(...ids.map(i => start[i])), known = (i, lock) => start[i] <= lock + WINDOW;

  // ---------- Cerca ----------
  // El que s'espera d'una carta amb el seu boost, tal com està o, amb swap, comptant amb qui hi posaries si no surt a l'onze
  function value(i, swap) {
    const p = players[i]; if (!swap || p.xi || p.ps >= 1) return mean(i) * weight(i, 0); let v = p.ps * p.mx * weight(i, 0), no = 1 - p.ps;
    for (const j of chain(i)) { const q = players[j]; v += no * q.ps * q.mx * weight(j, 0); no *= 1 - q.ps; } return v + no * (p.pp - p.ps) / (1 - p.ps) * sub[p.p] * weight(i, 0);
  }
  // Els que poden anar a alguna alineació d'aquests partits: els millors de cada posició i, a cada hora, els millors si es tanqués llavors, amb els onzes i sense. keep: els que hi han de ser igualment
  function pool(list, { out = new Set(), keep = new Set() } = {}) {
    const on = new Set(list), all = players.map((p, i) => i).filter(i => on.has(players[i].g) && !out.has(i) && (!players[i].off || keep.has(i))), pick = new Set(keep), top = (l, k, n) => l.sort((a, b) => value(b, k) - value(a, k) || a - b).slice(0, n).forEach(i => pick.add(i));
    for (const p of POS) { const l = all.filter(i => players[i].p === p); top([...l], false, params.per_pos); for (const t of new Set(l.map(i => start[i]))) { const h = l.filter(i => start[i] === t); top([...h], true, 7); top(h, false, 5); } }
    return all.filter(i => pick.has(i));
  }
  // o: { pl: jugadors de la tanda, target, n: quantes alineacions, out: exclosos, pins: [fixats de cada alineació], caps: [capità fixat de cada alineació],
  //      busy: [[identificador del jugador, unitats que ja són en altres alineacions enviades]] }
  // Un jugador pot tenir dos partits dins la tria: són dos elements, però les unitats són les mateixes i en una alineació només hi pot sortir un cop
  function plan(o) {
    const out = new Set(o.out || []), pins = Array.from({ length: o.n }, (_, k) => new Set((o.pins || [])[k] || [])), caps = Array.from({ length: o.n }, (_, k) => (o.caps || [])[k] ?? -1);
    caps.forEach((c, k) => { if (c >= 0) pins[k].add(c); });
    const pl = o.pl.filter(i => !out.has(i) || pins.some(s => s.has(i))), T = o.target, n = pl.length, at = new Map(pl.map((i, k) => [i, k])), locks = [...new Set(pl.map(i => start[i]))].sort((a, b) => a - b);
    // Mitjana i covariància de cadascú, sabent-ne l'onze o no. Dos jugadors de partits diferents van cadascun pel seu compte
    const M = [false, true].map(k => pl.map(i => { const x = sim(i, k).raw; let v = 0; for (let j = 0; j < HALF; j++) v += x[j]; return v / HALF; }));
    const V = [0, 1].map(k => { const v = new Float64Array(n * n); for (let a = 0; a < n; a++) for (let b = 0; b <= a; b++) if (players[pl[a]].g === players[pl[b]].g) { const x = sim(pl[a], !!k).raw, y = sim(pl[b], !!k).raw; let c = 0; for (let j = 0; j < HALF; j++) c += x[j] * y[j]; v[a * n + b] = v[b * n + a] = c / HALF - M[k][a] * M[k][b]; } return v; });
    const add = (u, i) => u.set(players[i].s, (u.get(players[i].s) || 0) + 1), teams = [], need = () => { const u = new Map(o.busy || []); teams.forEach(t => t && t.i.forEach(i => add(u, i))); return u; };

    // Dos rivals no van mai a la mateixa alineació: el que fa punts l'un, sobretot un davanter o un mig, els treu al porter i als defenses de l'altre. Només si els has posat tu tots dos,
    // si no hi ha cap altra alineació possible o si tot surt d'un sol partit: allà prohibir-ho fa passar menys
    const clash = (x, y) => { const p = players[x.i], q = players[y.i]; return p.g === q.g && p.h !== q.h && !(x.must && y.must); };
    const many = pl.some(i => players[i].g !== players[pl[0]].g);
    // Les millors alineacions que es tanquen a l'hora lock, segons mitjana i variància: [marge fins a l'objectiu, porter, quatre de camp i capità].
    // swaps: comptant que en tancar-la canviaries els que no surten a l'onze
    function search(free, lock, top, keep, count, cap, swaps, any = false) {
      const now = free.filter(c => c.t >= lock).map(c => { const k = swaps && c.t <= lock + WINDOW ? 1 : 0; return { ...c, k, e: M[k][c.a], base: mean(c.i) }; });
      const by = POS.map((p, k) => now.filter(c => c.p === p).sort((x, y) => y.must - x.must || y.w * y.e - x.w * x.e || x.a - y.a).slice(0, top[k])); if (by.some(l => !l.length)) return [];
      const C = by.flat(), m = C.length, E = C.map(c => c.w * c.e), B = C.map(c => CAP * c.e), W = new Float64Array(m * m), X = new Float64Array(m * m), must = C.map(c => c.must ? 1 : 0), capAt = cap < 0 ? -1 : C.findIndex(c => c.i === cap);
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const v = V[C[a].k][C[a].a * n + C[b].a]; W[a * m + b] = C[a].w * C[b].w * v; X[a * m + b] = 2 * CAP * C[a].w * v; }   // X: el que hi afegeix el capità b
      const no = new Uint8Array(m * m), rule = !any && many; if (rule) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) no[a * m + b] = clash(C[a], C[b]);
      const U = C.map(c => CAP * CAP * V[c.k][c.a * n + c.a]), rank = C.map((_, j) => j).sort((x, y) => C[y].base - C[x].base || x - y), R = new Int32Array(m), ids = []; rank.forEach((x, j) => R[x] = j); let s = 0; for (const l of by) { ids.push(l.map((_, j) => s + j)); s += l.length; }
      let z = [], id = [], th = Infinity; const t = [0, 0, 0, 0, 0];
      const cut = () => { const o = z.map((_, j) => j).sort((x, y) => z[x] - z[y]).slice(0, keep); id = o.map(j => id[j]); z = o.map(j => z[j]); if (z.length === keep) th = z[keep - 1]; };
      for (let two = 1; two < 4; two++) {                 // la posició que posa el 5è home
        const A = ids[two], [G, D] = [1, 2, 3].filter(x => x !== two).map(x => ids[x]);
        for (let ia = 0; ia < A.length; ia++) for (let ib = ia + 1; ib < A.length; ib++) {
          const a = A[ia], b = A[ib]; if (C[a].s === C[b].s || no[a * m + b]) continue;
          const e2 = E[a] + E[b], v2 = W[a * m + a] + W[b * m + b] + 2 * W[a * m + b];
          for (const c of G) {
            if (no[a * m + c] || no[b * m + c]) continue;
            const e3 = e2 + E[c], v3 = v2 + W[c * m + c] + 2 * (W[a * m + c] + W[b * m + c]);
            for (const d of D) {
              if (no[a * m + d] || no[b * m + d] || no[c * m + d]) continue;
              const e4 = e3 + E[d], f4 = [a, b, c, d].reduce((x, y) => R[y] < R[x] ? y : x), v4 = v3 + W[d * m + d] + 2 * (W[a * m + d] + W[b * m + d] + W[c * m + d]), q = must[a] + must[b] + must[c] + must[d];
              for (const g of ids[0]) {
                if (q + must[g] !== count || no[g * m + a] || no[g * m + b] || no[g * m + c] || no[g * m + d]) continue;
                const e5 = e4 + E[g], v5 = v4 + W[g * m + g] + 2 * (W[a * m + g] + W[b * m + g] + W[c * m + g] + W[d * m + g]);
                t[0] = g; t[1] = a; t[2] = b; t[3] = c; t[4] = d;
                const x = capAt >= 0 ? t.includes(capAt) ? capAt : -1 : R[g] < R[f4] ? g : f4;      // capità: el de més punts esperats sense boost, si no n'hi ha un de triat a mà
                if (x >= 0) {
                  const y = (T - e5 - B[x]) / Math.sqrt(v5 + U[x] + X[g * m + x] + X[a * m + x] + X[b * m + x] + X[c * m + x] + X[d * m + x] + 1e-6);
                  if (y < th) { z.push(y); id.push([g, a, b, c, d, x]); if (z.length >= 4 * keep) cut(); }
                }
              }
            }
          }
        }
      }
      cut(); if (!id.length && rule) return search(free, lock, top, keep, count, cap, swaps, true); return id.map((l, j) => [z[j], ...l.map(x => C[x])]);
    }
    // Millor alineació amb les unitats que queden, sabent en quins casos ja en passa alguna altra (open = 1: encara cap)
    function best(k, open) {
      const used = need(), free = []; pins.forEach((s, j) => { if (j > k) s.forEach(i => add(used, i)); });
      for (const i of pl) { const p = players[i], u = used.get(p.s) || 0, must = pins[k].has(i); if (must || !out.has(i) && u < p.b.length) free.push({ i, a: at.get(i), s: p.s, p: p.p, t: start[i], w: weight(i, Math.min(u, p.b.length - 1)), must }); }
      const count = free.reduce((s, c) => s + c.must, 0), last = Math.min(...free.filter(c => c.must).map(c => c.t)), go = (t, top, keep, swaps) => search(free, t, top, keep, count, caps[k], swaps), seen = new Set();
      // Si un company del mateix equip i posició és tant o més bo en tot i encara no surt a cap alineació, hi va ell: entre dos de tan semblants, l'atzar de la simulació podia triar el pitjor
      const better = x => {
        for (let n = 0; n < x.i.length; n++) {
          const p = players[x.i[n]]; if (pins[k].has(x.i[n])) continue;
          const l = free.filter(c => { const q = players[c.i]; return q.p === p.p && q.g === p.g && q.h === p.h && !used.get(q.s) && !x.i.includes(c.i) && q.mx >= p.mx && q.ps >= p.ps && q.pp >= p.pp && c.w >= x.w[n] && mean(c.i) * c.w > mean(x.i[n]) * x.w[n]; });
          if (!l.length) continue; const c = l.reduce((a, b) => mean(b.i) * b.w > mean(a.i) * a.w ? b : a);
          x.i[n] = c.i; x.w[n] = c.w; if (caps[k] < 0) x.cap = captain(x.i);
        }
        return x;
      };
      const pick = (t, swaps) => {
        let b = null; const near = [];
        for (const [, ...l] of go(t, TOP, KEEP, swaps)) {
          const x = { i: l.slice(0, 5).map(c => c.i), w: l.slice(0, 5).map(c => c.w), cap: l[5].i }, key = [...x.i].sort((a, b) => a - b).join() + "/" + x.cap + swaps; if (seen.has(key)) continue; seen.add(key);
          const lock = lockOf(x.i), [r0, r1, r2, r3, r4] = x.i.map(i => sim(i, swaps && known(i, lock), x.i).raw), [w0, w1, w2, w3, w4] = x.w.map((w, j) => w + (x.i[j] === x.cap ? CAP : 0)); x.hit = 0; x.lock = lock;
          for (let j = 0; j < HALF; j++) if ((!open || open[j]) && w0 * r0[j] + w1 * r1[j] + w2 * r2[j] + w3 * r3[j] + w4 * r4[j] >= T) x.hit++;
          near.push(x);
        }
        // Entre les millors, l'atzar no hi ha de dir res: la probabilitat de cadascuna es calcula combinant tots els resultats dels seus partits
        for (const x of near.sort((x, y) => y.hit - x.hit).slice(0, FINE)) { const [p, n] = chance(x, T, 0, swaps); x.p = p; x.hit = n ? p * x.hit / n : 0; if (!b || x.hit > b.hit) b = x; }
        // Quan van gairebé iguals, la dels jugadors en ratxa: els últims partits no diuen res més dels punts que faran, però tampoc no costa res
        const form = x => x.i.reduce((s, i) => s + (players[i].fm || 0), 0), top = b; for (const x of near.slice(0, FINE)) if (top.hit - x.hit < TIE * HALF && top.p - x.p < TIE && form(x) > form(b)) b = x;
        return b;
      };
      // Primer, una ullada a cada hora de tancament possible; després, a fons les que prometen més
      const when = locks.filter(t => t <= last).map(t => [t, go(t, QUICK, 1, true)[0]]).filter(x => x[1]).sort((a, b) => a[1][0] - b[1][0]).slice(0, DEEP); let top = null;
      for (const [t] of when) { const b = pick(t, true); if (b && (!top || b.hit > top.hit)) top = b; } if (!top) return null;
      // Decidida l'hora, si encara no se'n saben els onzes es proposa la millor tal com està: que no hi hagi ningú que segurament no hi sortirà
      const lock = lockOf(top.i), now = top.i.some(i => known(i, lock) && players[i].ps < 1) && pick(lock, false) || top; if (now !== top) better(now); return { ...better(top), ...now, plan: top };
    }

    for (let k = 0, open = null; k < o.n; k++) {
      const t = best(k, open); if (!t) { if (pins.slice(k + 1).some(s => s.size)) { teams.push(null); continue; } break; }
      t.k = k; teams.push(t); const v = totals(t.plan, 0, true); open ||= new Uint8Array(HALF).fill(1); for (let j = 0; j < HALF; j++) if (v[j] >= T) open[j] = 0;
    }
    // La 1 és la de més punts esperats, i així fins a l'última. Les que tens tocades o enviades no es mouen de lloc: s'ordenen les altres als llocs que queden
    const pts = t => t.i.reduce((s, i, j) => s + Math.round(mean(i) * (t.w[j] + (i === t.cap ? CAP : 0))), 0), free = teams.map((_, k) => k).filter(k => teams[k] && !pins[k].size);
    free.map(k => teams[k]).sort((a, b) => pts(b) - pts(a)).forEach((t, j) => { teams[t.k = free[j]] = t; });
    const list = teams.filter(Boolean); if (!list.length) return { list: [], all: [], then: [], missing: POS.filter(p => !pl.some(i => players[i].p === p && !out.has(i))) };

    // Probabilitats, amb la meitat dels partits simulats que no s'ha fet servir per triar. all[k]: que en passi almenys una de les k + 1 primeres, tal com estan;
    // then[k]: el mateix, comptant amb els canvis que faries en tancar-les
    const all = [], then = [], some = [0, 1].map(() => new Uint8Array(HALF)), any = [0, 0], sum = [[0, 0], [0, 0]];
    const count = (t, k) => {
      const swaps = k === 1, v = totals(t, HALF, swaps), [p, n, e] = chance(t, T, HALF, swaps); for (let j = 0; j < HALF; j++) if (v[j] >= T && !some[k][j]) { some[k][j] = 1; any[k]++; }
      sum[k][0] += p; sum[k][1] += n; return [p, e, Math.min(1, sum[k][1] ? any[k] / HALF * sum[k][0] / sum[k][1] : 0)];
    };
    for (const t of list) { const [p, e, a] = count(t, 0); t.p = real(p, T); t.e = e; all.push(real(Math.max(a, p), T)); then.push(real(count(t.plan, 1)[2], T)); delete t.plan; }
    for (const l of [all, then]) l.forEach((p, k) => l[k] = Math.max(p, k ? l[k - 1] : 0));
    return { list, all, then };
  }

  // Els partits simulats es queden una mica curts a 360 i es passen als dos nivells més alts: params.level hi posa la diferència amb el que ha passat en jornades de veritat
  function real(p, T) { return p > 0 && p < 1 ? 1 / (1 + (1 - p) / p * Math.exp(-((params.level || {})[T] || 0))) : p; }

  // Capità d'una alineació: de qui més punts s'esperen sense boost. El +50% es calcula sobre aquests punts i el boost de la carta s'hi suma a part
  function captain(ids) { return ids.reduce((a, b) => mean(b) > mean(a) ? b : a); }

  // Probabilitat que una alineació arribi a T, sense que hi compti l'atzar de la simulació. Els partits diferents són independents: de cada un se'n sap com es reparteixen els punts,
  // i combinant-los tots contra tots surten milions de resultats en lloc de HALF. Torna també la mateixa probabilitat comptada a la simulació, i els punts esperats
  function spread(v) {
    let top = 0; for (const x of v) if (x > top) top = x; const h = new Float64Array(Math.ceil(top / BIN) + 2);
    for (const x of v) { const y = x > 0 ? x / BIN : 0, b = Math.floor(y); h[b] += (1 - y + b) / HALF; h[b + 1] += (y - b) / HALF; } return h;
  }
  function chance(t, T, from = HALF, swaps = false) {
    const lock = lockOf(t.i), groups = [];
    const one = t.i.map((i, k) => {
      const swap = swaps && known(i, lock) && !players[i].xi && players[i].ps < 1, w = t.w[k] + (i === t.cap ? CAP : 0), subs = swap ? spare(i, t.i) : [], x = sim(i, swap, t.i).raw.subarray(from, from + HALF);
      return { x, w, key: [i, w, from, swap, ...subs].join(), on: new Set([players[i].g, ...subs.map(j => players[j].g)]) };
    });
    for (const o of one) { const g = { on: o.on, l: [o] }; for (let q = groups.length - 1; q >= 0; q--) if ([...g.on].some(x => groups[q].on.has(x))) { const z = groups.splice(q, 1)[0]; g.l.push(...z.l); g.on = new Set([...g.on, ...z.on]); } groups.push(g); }
    let n = 0, e = 0; const [a, b, c, d, f] = one, A = a.x, B = b.x, C = c.x, D = d.x, F = f.x;
    for (let j = 0; j < HALF; j++) { const s = a.w * A[j] + b.w * B[j] + c.w * C[j] + d.w * D[j] + f.w * F[j]; e += s; if (s >= T) n++; } n /= HALF; e /= HALF;
    if (groups.length === 1) return [n, n, e];
    const h = groups.map(({ l }) => l.length === 1 ? spreads[l[0].key] ||= spread(l[0].x.map(x => x * l[0].w)) : spread(l[0].x.map((_, j) => l.reduce((s, o) => s + o.w * o.x[j], 0)))).sort((x, y) => x.length - y.length), last = h.pop(); let q = h[0];
    for (const o of h.slice(1)) { const z = new Float64Array(q.length + o.length - 1); for (let x = 0; x < q.length; x++) { const y = q[x]; if (y) for (let k = 0; k < o.length; k++) z[x + k] += y * o[k]; } q = z; }
    // over[k]: que l'últim grup faci k graons o més; el graó just de l'objectiu compta la meitat
    const over = new Float64Array(last.length + 1); for (let k = last.length - 1; k >= 0; k--) over[k] = over[k + 1] + last[k]; let p = 0; const goal = T / BIN;
    for (let x = 0; x < q.length; x++) { const k = goal - x; p += q[x] * (k < 0 ? 1 : k < last.length ? over[k] - last[k] / 2 : 0); }
    return [Math.min(1, p), n, e];
  }

  // Suma de l'alineació, tal com està, en cada partit simulat. from: la meitat que es fa servir; per defecte, la que no serveix per triar. swaps: amb els canvis que faries en tancar-la
  function totals(t, from = HALF, swaps = false) {
    const v = new Float32Array(HALF), lock = lockOf(t.i);
    t.i.forEach((i, k) => { const x = sim(i, swaps && known(i, lock), t.i).raw, w = t.w[k] + (i === t.cap ? CAP : 0); for (let j = 0; j < HALF; j++) v[j] += w * x[from + j]; });
    return v;
  }
  // Lloc de cadascú: GK, DEF, MID, FWD i EX, el 5è home. El capità sempre surt a la seva posició
  function slots(t) {
    const out = new Map(t.i.map(i => [i, players[i].p])), two = POS.find(p => t.i.filter(i => players[i].p === p).length === 2);
    const pair = t.i.filter(i => players[i].p === two).sort((a, b) => (b === t.cap) - (a === t.cap) || mean(b) - mean(a));
    return out.set(pair[1], "EX");
  }
  return { sim, mean, plan, totals, chance, real, slots, weight, pool, captain };
}
return { engine, squad, expected, POS, LEVELS, HALF };
});
