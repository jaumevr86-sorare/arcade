"""Calibra qui surt de titular, qui juga i quants punts fa un titular, amb tots els jugadors dels partits baixats amb partits.py.
Ús:  python onzes.py partits.json lesions.json rows.json calibration.json
lesions.json és l'historial de lesions i sancions; si no hi és, o hi falten jugadors, es baixa. Els pesos s'afegeixen a calibration.json, després de calibra.py.
Les proves es fan sempre amb partits que el model no ha vist.
"""
import collections, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import arcade as A
import calibra as C

AHEAD = 4                                          # pesos diferents per al partit que ve, el següent, etc.
FIELDS = "injuries { startDate expectedEndDate } suspensions { startDate endDate competition { slug } }"
ts = lambda s: A.ts(s).timestamp()

def history(path, slugs):
    out = json.load(open(path)) if os.path.exists(path) else {}; todo = sorted(set(slugs) - out.keys())
    for k in range(0, len(todo), 100):
        got = A.players(todo[k:k + 100], FIELDS, 100 if A.KEY else 8); out.update({s: got.get(s) or {} for s in todo[k:k + 100]})
        with open(path, "w") as f: json.dump(out, f)
        print("lesions", k + len(got), "de", len(todo), flush=True)
    return out

def away(q, t, league):
    """Si abans del partit ja se sabia que no hi podia ser."""
    until = lambda s: ts(s) if s else 9e18
    return any(ts(x["startDate"]) < t - 43200 and until(x["expectedEndDate"]) > t for x in q.get("injuries") or []) or \
        any(ts(x["startDate"]) <= t < until(x["endDate"]) and (not x["competition"] or x["competition"]["slug"] == league) for x in q.get("suspensions") or [])

def matches(games, clubs):
    """Els partits de cada club, per ordre: {club: [(hora, competició, {jugador: (minuts, titular, posició, punts)})]}"""
    out = collections.defaultdict(list)
    for g in sorted(games.values(), key=lambda g: g["date"]):
        for k in ("homeTeam", "awayTeam"):
            club = (g[k] or {}).get("slug")
            if club in clubs: out[club].append((ts(g["date"]), g["competition"]["slug"], {s["anyPlayer"]["slug"]: (s["anyPlayerGameStats"].get("minsPlayed"), int(bool(s["anyPlayerGameStats"].get("gameStarted"))), A.POS.get(s["position"]), s["score"])
                for s in g["playerGameScores"] if s["anyPlayerGameStats"] and (s["anyPlayerGameStats"].get("anyTeam") or {}).get("slug") == club}))
    return out

def table(seq, hurt):
    """Una fila per jugador disponible, partit i distància: senyals d'abans del partit i què va passar."""
    X, S, P, T, D, W = [], [], [], [], [], []
    for club, l in seq.items():
        for k in range(5, len(l)):
            past = l[k - 1::-1][:A.BACK] if k else []
            for who in {p for _, _, m in past for p in m}:
                h = [((x := m.get(who)) and x[0], x[1] if x else 0, c in A.CUPS) for _, c, m in past]
                if not any(x[0] for x in h): continue
                for d in range(min(AHEAD, len(l) - k)):
                    t, c, m = l[k + d]; now = m.get(who)
                    if not now or away(hurt.get(who, {}), t, c): continue
                    X.append(A.signs(h, now[2] == "GK", A.CUPS.get(c, 0), (t - l[k + d - 1][0]) / 86400)); S.append(now[1]); P.append((now[0] or 0) > 0); T.append(l[k][0]); D.append(d); W.append((who, t))
    return np.array(X), np.array(S, float), np.array(P, float), np.array(T), np.array(D), W

def logit(X, y, ridge=2.0):
    w = np.zeros(X.shape[1]); R = ridge * np.eye(len(w)); R[0, 0] = 1e-6
    for _ in range(15):
        p = 1 / (1 + np.exp(-np.clip(X @ w, -30, 30))); w -= np.linalg.solve((X * (p * (1 - p))[:, None]).T @ X + R, X.T @ (p - y) + R @ w)
    return w

def rivals(games):
    """Punts que guanya un titular per cada gol esperat del seu equip i els que perd per cada un del rival, segons la posició."""
    seen, rows = collections.defaultdict(list), collections.defaultdict(list)
    for g in sorted(games.values(), key=lambda g: g["date"]):
        o = g["homeStats"] or {}; odds = [o.get(k) for k in ("winOddsBasisPoints", "drawOddsBasisPoints", "loseOddsBasisPoints")]; xg = A.expected_goals(*odds); new = []; home = (g["homeTeam"] or {}).get("slug")
        for s in g["playerGameScores"]:
            st, pos, who = s["anyPlayerGameStats"] or {}, A.POS.get(s["position"]), s["anyPlayer"]["slug"]
            if not pos or not st.get("minsPlayed"): continue
            h = seen[who]; own, opp = xg if (st.get("anyTeam") or {}).get("slug") == home else xg[::-1]
            if st.get("gameStarted") and odds[0] and len(h) >= 4: rows[pos].append((s["score"], len(h), np.mean(h), own - A.BASE_XG, opp - A.BASE_XG))
            new.append((who, s["score"]))
        for who, x in new: seen[who].append(x)
    att, dfn = {}, {}
    for p, r in rows.items():
        y, n, a, own, opp = np.array(r).T; X = np.column_stack([np.ones(len(y)), n * (a - y.mean()) / (n + A.SHRINK), own, opp]); b = np.linalg.lstsq(X, y, rcond=None)[0]; att[p], dfn[p] = round(max(0.0, float(b[2])), 2), round(max(0.0, float(-b[3])), 2)
    return att, dfn

def starters(rows, prior, att, dfn, xg):
    """Nivell, forma i constant de cada posició d'un titular, i com es reparteixen els punts al voltant del que s'espera."""
    ok = [r for r in rows if r["gs"] and r["score"] > 0]; pos = np.array([r["pos"] for r in ok]); y = np.array([r["score"] for r in ok]); X, r0 = [], []
    for r in ok:
        lv = (r["n40"] * r["a40"] + A.SHRINK * prior[r["pos"]]) / (r["n40"] + A.SHRINK); g = xg.get((r["game"].split(":")[-1], r["team"]))
        r0.append(att[r["pos"]] * (g[0] - A.BASE_XG) - dfn[r["pos"]] * (g[1] - A.BASE_XG) if g else r["adj"]); X.append([*(float(r["pos"] == p) for p in C.POSITIONS), lv - prior[r["pos"]], (r["a5"] - lv) * r["n5"] / 5 if r["n5"] else 0.0])
    X, r0 = np.array(X), np.array(r0); start = np.array([*(prior[p] + 1 for p in C.POSITIONS), .5, .1]); s = np.maximum((X ** 2).mean(0), 1e-6) * 60; w = np.linalg.solve(X.T @ X + np.diag(s), X.T @ (y - r0) + s * start)
    mu = np.clip(X @ w + r0, 5, 95); err = y - mu; slope, mid = np.polyfit(mu - 50, np.abs(err), 1); spread = float(np.clip(slope / mid, 0, .04)); e = err / np.clip(1 + spread * (mu - 50), .7, 1.35); qs = (np.arange(C.N_Q) + .5) / C.N_Q
    return dict(base={p: round(float(w[k]), 2) for k, p in enumerate(C.POSITIONS)}, level=round(float(w[4]), 3), form=round(max(0.0, float(w[5])), 3), att=att, dfn=dfn, spread=round(spread, 4),
                resid={p: [round(float(v), 2) for v in np.quantile(e[pos == p], qs) - e[pos == p].mean()] for p in C.POSITIONS})

def points(r, prior, c, xg):
    p = r["pos"]; lv = (r["n40"] * r["a40"] + A.SHRINK * prior[p]) / (r["n40"] + A.SHRINK); g = xg.get((r["game"].split(":")[-1], r["team"])); rival = c["att"][p] * (g[0] - A.BASE_XG) - c["dfn"][p] * (g[1] - A.BASE_XG) if g else r["adj"]
    return float(np.clip(c["base"][p] + c["level"] * (lv - prior[p]) + (c["form"] * (r["a5"] - lv) * r["n5"] / 5 if r["n5"] else 0) + rival, 5, 95))

def goals(games):
    out = {}
    for i, g in games.items():
        o = g["homeStats"] or {}; odds = [o.get(k) for k in ("winOddsBasisPoints", "drawOddsBasisPoints", "loseOddsBasisPoints")]
        if odds[0]: a, b = A.expected_goals(*odds); out[i, (g["homeTeam"] or {}).get("slug")] = (a, b); out[i, (g["awayTeam"] or {}).get("slug")] = (b, a)
    return out

def bench(games):
    """Punts dels que surten de la banqueta."""
    v = collections.defaultdict(list)
    for g in games.values():
        for s in g["playerGameScores"]:
            st, p = s["anyPlayerGameStats"] or {}, A.POS.get(s["position"])
            if p and st.get("minsPlayed") and not st.get("gameStarted"): v[p].append(s["score"])
    return {p: [round(float(x), 1) for x in np.quantile(v[p], (np.arange(C.N_Q) + .5) / C.N_Q)] for p in C.POSITIONS}

def weights(X, Y, D): return [[round(float(x), 3) for x in logit(X[D == d], Y[D == d])] for d in range(AHEAD)]
prob = lambda X, w: 1 / (1 + np.exp(-X @ w))

def main():
    games, rows = json.load(open(sys.argv[1])), [r for r in json.load(open(sys.argv[3])) if r["n"] >= 5]; cal = json.load(open(sys.argv[4])); seq = matches(games, {r["team"] for r in rows})
    hurt = history(sys.argv[2], {p for l in seq.values() for _, _, m in l for p, x in m.items() if x[0]}); X, S, P, T, D, _ = table(seq, hurt); cut = np.quantile(T[D == 0], [0, .2, .4, .6, .8, 1]); cut[-1] += 1; print(len(X), "files de", len(seq), "clubs")
    loss = lambda p, y: -(y * np.log(np.clip(p, 1e-3, 1)) + (1 - y) * np.log(np.clip(1 - p, 1e-3, 1))).mean()
    for name, Y in (("titular", S), ("juga", P)):
        for d in range(AHEAD):
            Q = np.full(len(X), np.nan)
            for a, b in zip(cut, cut[1:]): te = (T >= a) & (T < b); Q[te & (D == d)] = prob(X[te & (D == d)], logit(X[~te & (D == d)], Y[~te & (D == d)]))
            k = D == d; print(f"  {name}, partit {d + 1}: {k.sum()} casos, error {loss(Q[k], Y[k]):.4f}, diu {Q[k].mean():.3f} i és {Y[k].mean():.3f}; quan diu més del 80%, {Q[k & (Q > .8)].mean():.3f} i {Y[k & (Q > .8)].mean():.3f}")
    att, dfn = rivals(games); xg = goals(games); t = np.array([r["t"] for r in rows]); cut = np.quantile(t, [0, .2, .4, .6, .8, 1]); cut[-1] += 1; new, old, real, pos = [], [], [], []
    for a, b in zip(cut, cut[1:]):
        tr, te = [r for r in rows if not a <= r["t"] < b], [r for r in rows if a <= r["t"] < b and r["gs"] and r["score"] > 0]; c0 = C.fit(tr); c = starters(tr, c0["prior"], att, dfn, xg)
        new += [points(r, c0["prior"], c, xg) for r in te]; old += list(C.predict(te, c0, True)); real += [r["score"] for r in te]; pos += [r["pos"] for r in te]
    new, old, real, pos = map(np.array, (new, old, real, pos))
    for name, m in (("abans", old), ("ara", new)): print(f"  punts d'un titular, {name}: error {np.abs(real - m).mean():.3f}, quadràtic {((real - m) ** 2).mean() ** .5:.3f};", ", ".join(f"{p} espera {m[pos == p].mean():.1f} i fa {real[pos == p].mean():.1f}" for p in C.POSITIONS))
    cal.update(start=weights(X, S, D), play=weights(X, P, D), xi=starters(rows, cal["prior"], att, dfn, xg), bench=bench(games))
    with open(sys.argv[4], "w", encoding="utf-8") as f: json.dump(cal, f, indent=1)
    print("rival", att, dfn, "\ntitular", {k: v for k, v in cal["xi"].items() if k not in ("resid", "att", "dfn")}, "\nbanqueta, mitjana", {p: round(float(np.mean(v)), 1) for p, v in cal["bench"].items()})

if __name__ == "__main__": main()
