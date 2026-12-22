// Motor d'Arcade: prepara els jugadors, simula els partits i tria les alineacions.
// El fan servir la pàgina, el seu fil de càlcul (worker.js) i les proves, amb els mateixos números a l'atzar: els resultats coincideixen.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Arcade = make(); })(typeof self === "object" ? self : this, function () {
"use strict";
const POS = ["GK", "DEF", "MID", "FWD"], LEVELS = [260, 300, 360, 400, 440, 480];
const HALF = 3000, N = 2 * HALF;       // amb la primera meitat de partits simulats es tria; amb la segona, que no s'ha vist, es calculen les probabilitats
const TOP = 12, KEEP = 120;            // cartes per posició i alineacions que passen de l'aproximació a la simulació
const Q = 41;                          // punts de la distribució de puntuacions de calibration.json

const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
function ncdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804 * Math.exp(-z * z / 2);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}
const clip = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Dades ----------
// Punts esperats si juga: nivell dels últims 40 partits, forma dels últims 5, rival (gols esperats segons les quotes) i minuts habituals.
// Retorna [punts, i què hi posa cada cosa]: serveix per calcular i per explicar-ho
function expected(par, pos, a, xg, mins, xi) {
  const w = xi ? par.w_xi : par.w, prior = par.prior[pos], [n40, a40, n5, a5] = a, level = (n40 * a40 + par.shrink * prior) / (n40 + par.shrink);
  const parts = { base: prior + w[0], level: w[1] * (level - prior), form: n5 ? w[2] * (a5 - level) * n5 / 5 : 0, rival: w[3] * (par.att[pos] * (xg[0] - par.base_xg) - par.dfn[pos] * (xg[1] - par.base_xg)), mins: mins == null ? 0 : w[4] * (mins - 75) / 15 };
  return [clip(parts.base + parts.level + parts.form + parts.rival + parts.mins, 5, 95), parts];
}
// [factor, motiu] per lesions i per sancions a la mateixa competició
function available(q, g) {
  if ((q.x || []).some(c => !c || c === g.league)) return [0, "Sancionat"];
  for (const [doubt, end] of q.i || []) { if (end && new Date(end) < new Date(g.t)) continue; return doubt ? [.5, "Dubte per lesió"] : [0, "Lesionat"]; }
  return [1, ""];
}
// Franges: partits que comencen com a molt 45 minuts després del primer. Els onzes surten una hora abans: són els que es poden saber tots
function slots(games, par) {
  const out = [];
  games.forEach((g, i) => { const t = +new Date(g.t), l = out.at(-1); if (l && l.day === g.day && t - l.start <= par.window * 6e4) { l.games.push(i); l.end = t; } else out.push({ id: g.t, day: g.day, start: t, end: t, games: [i] }); });
  return out;
}
// Un element per jugador de l'usuari i partit. cards: { jugador: [posició, [boost de cada unitat]] }; live: onzes més nous que els de les dades, { partit: [casa, fora] }
function squad(d, cards, live = {}) {
  const at = {}, games = d.games.map(g => ({ ...g, st: [0, 1].map(k => live[g.id] && live[g.id][k] || g.st[k]) })), players = [];
  games.forEach((g, k) => [g.h, g.a].forEach((t, side) => (at[t[0]] ||= []).push([k, side])));
  for (const q of d.players) {
    const c = cards[q.s]; if (!c || !at[q.c]) continue;
    at[q.c].forEach(([k, side], n) => {
      const g = games[k], xi = g.st[side], on = !!xi && xi.includes(q.s), xg = side ? [g.xg[1], g.xg[0]] : g.xg, [f, why] = on ? [1, ""] : available(q, g), play = !n && q.o ? Math.min(1, q.o[0] + q.o[1]) : d.params.p_play[Math.min(q.a[2], 5)];
      players.push({ s: q.s, n: q.n, p: c[0], b: c[1], g: k, h: 1 - side, xi: on ? 1 : 0, pp: Math.round((on ? 1 : play * f) * 1e3) / 1e3, av: why, off: xi && !on ? "no surt a l'onze" : f ? "" : why === "Sancionat" ? "està sancionat" : "està lesionat",
        mu: Math.round(expected(d.params, c[0], q.a, xg, q.m, false)[0] * 100) / 100, mx: Math.round(expected(d.params, c[0], q.a, xg, q.m, true)[0] * 100) / 100, q });
    });
  }
  return { games, players, params: d.params, slots: slots(games, d.params) };
}

function engine(data) {
  const { players, games, params } = data, CAP = params.captain;

  // ---------- Simulació ----------
  // El porter i les defenses d'un equip comparteixen un bon o mal dia (porteria a zero); els migs i davanters, un altre (gols).
  const L = (() => {                   // arrel de la correlació entre darrere i davant de l'equip de casa, i darrere i davant del de fora
    const k = Math.sqrt(Math.max(params.rho_back, 1e-6) * Math.max(params.rho_front, 1e-6));
    let x = params.rho_cross / k, y = params.rho_opp / k; const f = Math.min(1, .95 / Math.max(Math.abs(x) + Math.abs(y), 1e-9)); x *= f; y *= f;
    const C = [[1, x, 0, y], [x, 1, y, 0], [0, y, 1, x], [y, 0, x, 1]], l = C.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { let v = C[i][j]; for (let h = 0; h < j; h++) v -= l[i][h] * l[j][h]; l[i][j] = i === j ? Math.sqrt(v) : v / l[j][j]; }
    return l;
  })();
  const factors = {}, sims = {};
  function factor(g) {
    return factors[g] ||= (() => {
      const r = rng(hash(games[g].id)), F = L.map(() => new Float32Array(N)), z = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) { for (let k = 0; k < 4; k++) z[k] = gauss(r); for (let k = 0; k < 4; k++) { let v = 0; for (let h = 0; h <= k; h++) v += L[k][h] * z[h]; F[k][i] = v; } }
      return F;
    })();
  }
  function quantiles(mu, pos, xi) {    // distribució de la puntuació si juga, entre 0 i 100 i amb mitjana mu
    const w = clip(1 + (xi ? params.spread_xi : params.spread) * (mu - 48), .7, 1.35), e = (xi ? params.resid_xi : params.resid)[pos].map(x => x * w);
    let lo = mu - 60, hi = mu + 60;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; let s = 0; for (const x of e) s += clip(m + x, 0, 100); if (s / Q < mu) lo = m; else hi = m; }
    return e.map(x => clip((lo + hi) / 2 + x, 0, 100));
  }
  // Puntuacions simulades d'un jugador, sense boost. sure: se sap que surt a l'onze
  function sim(i, sure) {
    const p = players[i], xi = !!(p.xi || sure), key = i + (xi ? "+" : "");
    return sims[key] ||= (() => {
      const r = rng(hash(p.s) ^ hash(games[p.g].id)), raw = new Float32Array(N), q = quantiles(xi ? p.mx : p.mu, p.p, xi), play = xi ? 1 : p.pp;
      const f = factor(p.g)[(p.h ? 0 : 2) + (p.p === "MID" || p.p === "FWD" ? 1 : 0)], rho = p.p === "MID" || p.p === "FWD" ? params.rho_front : params.rho_back, a = Math.sqrt(rho), b = Math.sqrt(1 - rho);
      let sum = 0;
      for (let k = 0; k < N; k++) {
        const x = clip(ncdf(a * f[k] + b * gauss(r)) * Q - .5, 0, Q - 1), n = Math.min(Q - 2, Math.floor(x));
        raw[k] = r() >= play ? 0 : q[n] + (x - n) * (q[n + 1] - q[n]); sum += raw[k];
      }
      return { raw, mean: sum / N };
    })();
  }

  // ---------- Cerca ----------
  const weight = (i, unit) => 1 + players[i].b[unit] / 100;
  const worth = (i, sure) => { const p = players[i]; return (p.xi || sure ? p.mx : p.mu * p.pp) * weight(i, 0); };
  // Els millors de cada posició en aquests partits. keep: els que hi han de ser igualment; sure: titulars marcats a mà
  function pool(list, { out = new Set(), keep = new Set(), sure = new Set() } = {}) {
    const on = new Set(list), all = players.map((p, i) => i).filter(i => on.has(players[i].g) && !out.has(i) && (!players[i].off || keep.has(i)));
    return POS.flatMap(k => all.filter(i => players[i].p === k).sort((a, b) => worth(b, sure.has(b)) - worth(a, sure.has(a)) || a - b).filter((i, n) => n < params.per_pos || keep.has(i)));
  }
  // o: { pl: jugadors de la tanda, target, n: quantes alineacions, out: exclosos, sure: titulars marcats, pins: [fixats de cada alineació], caps: [capità fixat de cada alineació],
  //      busy: [[identificador del jugador, unitats que ja són en altres alineacions enviades]] }
  // Un jugador pot tenir dos partits dins la tria: són dos elements, però les unitats són les mateixes i en una alineació només hi pot sortir un cop
  function plan(o) {
    const out = new Set(o.out || []), sure = new Set(o.sure || []), pins = Array.from({ length: o.n }, (_, k) => new Set((o.pins || [])[k] || [])), caps = Array.from({ length: o.n }, (_, k) => (o.caps || [])[k] ?? -1);
    caps.forEach((c, k) => { if (c >= 0) pins[k].add(c); });
    const pl = o.pl.filter(i => !out.has(i) || pins.some(s => s.has(i))), T = o.target, n = pl.length, S = pl.map(i => sim(i, sure.has(i))), at = new Map(pl.map((i, k) => [i, k]));
    const mean = S.map(s => { let v = 0; for (let k = 0; k < HALF; k++) v += s.raw[k]; return v / HALF; }), V = new Float64Array(n * n);
    for (let a = 0; a < n; a++) for (let b = 0; b <= a; b++) { let v = 0; const x = S[a].raw, y = S[b].raw; for (let k = 0; k < HALF; k++) v += x[k] * y[k]; V[a * n + b] = V[b * n + a] = v / HALF - mean[a] * mean[b]; }
    const add = (u, i) => u.set(players[i].s, (u.get(players[i].s) || 0) + 1), teams = [], need = () => { const u = new Map(o.busy || []); teams.forEach(t => t && t.i.forEach(i => add(u, i))); return u; };
    const total = (t, from) => { const v = new Float32Array(HALF); t.i.forEach((i, k) => { const x = S[at.get(i)].raw, w = t.w[k] + (i === t.cap ? CAP : 0); for (let j = 0; j < HALF; j++) v[j] += w * x[from + j]; }); return v; };

    // Millor alineació amb les unitats que queden, sabent en quins casos ja en passa alguna altra (open = 1: encara cap)
    function best(k, open) {
      const used = need(), free = [];
      pins.forEach((s, j) => { if (j > k) s.forEach(i => add(used, i)); });
      for (const i of pl) { const u = used.get(players[i].s) || 0, must = pins[k].has(i); if (must || !out.has(i) && u < players[i].b.length) free.push({ i, a: at.get(i), w: weight(i, Math.min(u, players[i].b.length - 1)), must }); }
      const by = POS.map(p => free.filter(c => players[c.i].p === p).sort((x, y) => y.must - x.must || y.w * mean[y.a] - x.w * mean[x.a] || x.a - y.a).slice(0, TOP));
      const C = by.flat(), m = C.length, E = C.map(c => c.w * mean[c.a]), M = C.map(c => CAP * mean[c.a]), W = new Float64Array(m * m), X = new Float64Array(m * m), must = C.map(c => c.must ? 1 : 0), count = must.reduce((a, b) => a + b, 0), capAt = caps[k] < 0 ? -1 : C.findIndex(c => c.i === caps[k]);
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const v = V[C[a].a * n + C[b].a]; W[a * m + b] = C[a].w * C[b].w * v; X[a * m + b] = 2 * CAP * C[a].w * v; }   // X: el que hi afegeix el capità b
      const U = C.map(c => CAP * CAP * V[c.a * n + c.a]), ids = []; let s = 0; for (const l of by) { ids.push(l.map((_, j) => s + j)); s += l.length; }
      let z = [], id = [], th = Infinity; const t = [0, 0, 0, 0, 0];
      const cut = () => { const o = z.map((_, j) => j).sort((x, y) => z[x] - z[y]).slice(0, KEEP); id = o.map(j => id[j]); z = o.map(j => z[j]); if (z.length === KEEP) th = z[KEEP - 1]; };
      for (let two = 1; two < 4; two++) {                 // la posició que posa el 5è home
        const A = ids[two], [B, D] = [1, 2, 3].filter(x => x !== two).map(x => ids[x]);
        for (let ia = 0; ia < A.length; ia++) for (let ib = ia + 1; ib < A.length; ib++) {
          const a = A[ia], b = A[ib]; if (players[C[a].i].s === players[C[b].i].s) continue;
          const e2 = E[a] + E[b], v2 = W[a * m + a] + W[b * m + b] + 2 * W[a * m + b];
          for (const c of B) {
            const e3 = e2 + E[c], v3 = v2 + W[c * m + c] + 2 * (W[a * m + c] + W[b * m + c]);
            for (const d of D) {
              const e4 = e3 + E[d], v4 = v3 + W[d * m + d] + 2 * (W[a * m + d] + W[b * m + d] + W[c * m + d]), q = must[a] + must[b] + must[c] + must[d];
              for (const g of ids[0]) {
                if (q + must[g] !== count) continue;
                const e5 = e4 + E[g], v5 = v4 + W[g * m + g] + 2 * (W[a * m + g] + W[b * m + g] + W[c * m + g] + W[d * m + g]);
                t[0] = g; t[1] = a; t[2] = b; t[3] = c; t[4] = d;
                for (let h = 0; h < 5; h++) {
                  const x = t[h]; if (capAt >= 0 && x !== capAt) continue;
                  const y = (T - e5 - M[x]) / Math.sqrt(v5 + U[x] + X[g * m + x] + X[a * m + x] + X[b * m + x] + X[c * m + x] + X[d * m + x] + 1e-6);
                  if (y < th) { z.push(y); id.push([g, a, b, c, d, x]); if (z.length >= 4 * KEEP) cut(); }
                }
              }
            }
          }
        }
      }
      cut(); let top = null;
      for (const l of id) {
        const R = l.slice(0, 5).map(x => S[C[x].a].raw), w = l.slice(0, 5).map(x => C[x].w + (x === l[5] ? CAP : 0)), [r0, r1, r2, r3, r4] = R; let hit = 0;
        for (let j = 0; j < HALF; j++) if ((!open || open[j]) && w[0] * r0[j] + w[1] * r1[j] + w[2] * r2[j] + w[3] * r3[j] + w[4] * r4[j] >= T) hit++;
        if (!top || hit > top.hit) top = { hit, i: l.slice(0, 5).map(x => C[x].i), w: l.slice(0, 5).map(x => C[x].w), cap: C[l[5]].i };
      }
      return top;
    }

    for (let k = 0, open = null; k < o.n; k++) {
      const t = best(k, open); if (!t) { if (pins.slice(k + 1).some(s => s.size)) { teams.push(null); continue; } break; }
      t.k = k; teams.push(t); const v = total(t, 0); open ||= new Uint8Array(HALF).fill(1); for (let j = 0; j < HALF; j++) if (v[j] >= T) open[j] = 0;
    }
    const list = teams.filter(Boolean); if (!list.length) return { list: [], all: [], missing: POS.filter(p => !pl.some(i => players[i].p === p && !out.has(i))) };

    // Probabilitats, amb la meitat dels partits simulats que no s'ha fet servir per triar. all[k]: que en passi almenys una de les k + 1 primeres
    const some = new Uint8Array(HALF), all = []; let any = 0;
    for (const t of list) {
      const v = total(t, HALF); let hit = 0, sum = 0;
      for (let j = 0; j < HALF; j++) { sum += v[j]; if (v[j] >= T) { hit++; if (!some[j]) { some[j] = 1; any++; } } }
      t.p = hit / HALF; t.e = sum / HALF; all.push(any / HALF);
    }
    return { list, all };
  }

  // Suma de l'alineació en cada partit simulat (la meitat que no s'ha fet servir per triar)
  function totals(t, sure) {
    const v = new Float32Array(HALF);
    t.i.forEach((i, k) => { const x = sim(i, sure && sure.has(i)).raw, w = t.w[k] + (i === t.cap ? CAP : 0); for (let j = 0; j < HALF; j++) v[j] += w * x[HALF + j]; });
    return v;
  }
  // Lloc de cadascú: GK, DEF, MID, FWD i EX, el 5è home. El capità sempre surt a la seva posició
  function slots(t) {
    const out = new Map(t.i.map(i => [i, players[i].p])), two = POS.find(p => t.i.filter(i => players[i].p === p).length === 2);
    const pair = t.i.filter(i => players[i].p === two).sort((a, b) => (b === t.cap) - (a === t.cap) || sim(b).mean - sim(a).mean);
    return out.set(pair[1], "EX");
  }
  return { sim, plan, totals, slots, weight, worth, pool };
}
return { engine, squad, expected, POS, LEVELS, HALF };
});
