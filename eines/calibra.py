"""Calibra el model de la v4 (només mitjanes i minuts) amb partits reals.
Ús:  python calibra.py rows.json calibration.json
Cada fila és un jugador en un partit: el que se sabia abans i la puntuació que va fer. Les proves es fan sempre amb partits que el model no ha vist.
"""
import collections, json, sys
from statistics import NormalDist
import numpy as np

POSITIONS = ("GK", "DEF", "MID", "FWD"); BACK = ("GK", "DEF")
PRIOR = {"GK": 50.0, "DEF": 48.0, "MID": 48.0, "FWD": 46.0}
SHRINK, N_Q = 6, 41
START = [0.0, 0.6, 0.17, 0.72, 0.8]            # punt de partida dels pesos: constant, nivell, últims 5, rival, minuts
P_PLAY = [0.05, 0.20, 0.40, 0.60, 0.78, 0.92]
RHO = dict(rho_back=0.25, rho_front=0.20, rho_cross=0.05, rho_opp=-0.10)

def features(r, prior):
    p = prior[r["pos"]]; level = (r["n40"] * r["a40"] + SHRINK * p) / (r["n40"] + SHRINK)
    return [1.0, level - p, (r["a5"] - level) * r["n5"] / 5 if r["n5"] else 0.0, r["adj"], r["mins"]]

def ridge(X, y, w0, strength=60):
    s = np.maximum((X ** 2).mean(0), 1e-6) * strength
    return np.linalg.solve(X.T @ X + np.diag(s), X.T @ y + s * np.asarray(w0))

def width(mu, spread): return np.clip(1 + spread * (np.asarray(mu) - 48), 0.7, 1.35)

def fit(rows):
    ok = [r for r in rows if r["score"] > 0]; c = {}
    c["prior"] = {p: round((sum(r["score"] for r in ok if r["pos"] == p) + 30 * PRIOR[p]) / (sum(r["pos"] == p for r in ok) + 30), 2) for p in POSITIONS}
    prior = np.array([c["prior"][r["pos"]] for r in ok]); X = np.array([features(r, c["prior"]) for r in ok]); y = np.array([r["score"] for r in ok]) - prior; on = np.array([r["gs"] for r in ok])
    c["w"] = ridge(X, y, START).round(4).tolist(); c["w_xi"] = ridge(X[on], y[on], c["w"]).round(4).tolist()
    pos, qs, z = np.array([r["pos"] for r in ok]), (np.arange(N_Q) + 0.5) / N_Q, np.zeros(len(ok))
    for tag, w, sel in (("", c["w"], np.ones(len(ok), bool)), ("_xi", c["w_xi"], on)):       # dispersió de tothom i dels titulars confirmats
        mu = np.clip((prior + X @ w)[sel], 5, 95); err = (y + prior)[sel] - mu; n = len(err)
        slope, base = np.polyfit(mu - 48, np.abs(err), 1); c["spread" + tag] = round(float(np.clip((n * slope / base + 300 * 0.015) / (n + 300), 0, 0.04)), 4)
        e = err / width(mu, c["spread" + tag]); c["resid" + tag] = {}
        for p in POSITIONS:
            k = pos[sel] == p; v = np.sort(e[k]); c["resid" + tag][p] = [round(float(x), 2) for x in np.quantile(v, qs) - v.mean()]
            if not tag: z[k] = [NormalDist().inv_cdf(float(np.clip((np.searchsorted(v, x) + 0.5) / (len(v) + 1), 0.005, 0.995))) for x in e[k]]
    tab = np.zeros((6, 2))
    for r in rows: tab[int(round(5 * r["n5"] / max(1, r["n5t"])))] += (r["score"] > 0, 1)
    c["p_play"] = [round(float((a + 20 * d) / (n + 20)), 3) for (a, n), d in zip(tab, P_PLAY)]
    games, pairs = collections.defaultdict(list), {k: [] for k in RHO}
    for r, v in zip(ok, z): games[r["game"]].append((r["team"], r["pos"] in BACK, v))
    for g in games.values():
        for i in range(len(g)):
            for j in range(i):
                (ta, ba, za), (tb, bb, zb) = g[i], g[j]
                if ta == tb: pairs["rho_cross" if ba != bb else "rho_back" if ba else "rho_front"].append(za * zb)
                elif ba != bb: pairs["rho_opp"].append(za * zb)
    for k, v in pairs.items(): c[k] = round(float(np.clip((sum(v) + 100 * RHO[k]) / (len(v) + 100), 0 if k in ("rho_back", "rho_front") else -1, 0.6)), 3)
    c["n_rows"] = len(ok); return c

def predict(rows, c, xi=False):
    return np.clip([c["prior"][r["pos"]] + np.dot(c["w_xi" if xi else "w"], features(r, c["prior"])) for r in rows], 5, 95)

def main():
    rows = [r for r in json.load(open(sys.argv[1])) if r["n"] >= 5]; t = np.array([r["t"] for r in rows]); cut = np.quantile(t, [0, .2, .4, .6, .8, 1]); cut[-1] += 1
    P, S = np.full(len(rows), np.nan), np.full(len(rows), np.nan); Q = np.full(len(rows), np.nan); QS = np.full(len(rows), np.nan)
    for a, b in zip(cut, cut[1:]):
        te = (t >= a) & (t < b); c = fit([r for r, x in zip(rows, te) if not x]); sel = [r for r, x in zip(rows, te) if x]
        for arr, q, xi in ((P, Q, False), (S, QS, True)):
            mu = predict(sel, c, xi); arr[te] = mu; k = "_xi" if xi else ""; q[te] = [np.searchsorted(np.asarray(c["resid" + k][r["pos"]]) * width(m, c["spread" + k]) + m, r["score"]) / N_Q for r, m in zip(sel, mu)]
    y = np.array([r["score"] for r in rows]); on = y > 0; st = on & np.array([r["gs"] for r in rows])
    print(f"{len(rows)} files, {on.sum()} partits jugats, {st.sum()} com a titular")
    for name, sel, mu, q in (("si juga", on, P, Q), ("titular, sense saber-ho", st, P, Q), ("titular confirmat", st, S, QS)):
        e = y[sel] - mu[sel]; print(f"  {name:24} esperat {mu[sel].mean():.2f} real {y[sel].mean():.2f}  error {np.abs(e).mean():.3f}  quadràtic {(e ** 2).mean() ** .5:.3f}  per sota del 10%: {(q[sel] < .1).mean():.0%}, del 50%: {(q[sel] < .5).mean():.0%}, per sobre del 90%: {(q[sel] > .9).mean():.0%}")
    c = fit(rows)
    with open(sys.argv[2], "w", encoding="utf-8") as f: json.dump(c, f, indent=1)
    print("pesos si juga", c["w"], "\npesos titular", c["w_xi"], "\njuga", c["p_play"], "dispersió", c["spread"], c["spread_xi"], {k: c[k] for k in RHO}, "nivells", c["prior"])

if __name__ == "__main__": main()
