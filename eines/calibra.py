"""Calibra el model amb els partits baixats amb partits.py: qui surt de titular, qui juga i quants punts fa.
Ús:  python calibra.py partits.json lesions.json calibration.json
lesions.json és l'historial de lesions i sancions; si no hi és, o hi falten jugadors, es baixa. Després cal tornar a passar parelles.py.
Les proves es fan sempre amb partits que el model no ha vist.
"""
import collections, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import arcade as A

POS = ("GK", "DEF", "MID", "FWD")
N_Q = 41                                           # punts de cada distribució de notes: els mateixos que a docs/engine.js
AHEAD = 4                                          # pesos diferents per al partit que ve, el següent, etc.
STEPS = {"GK": (0, .5, 1), "DEF": (0, .35, .7, .9, 1), "MID": (0, .35, .7, .9, 1), "FWD": (0, .35, .7, .9, 1)}      # grups de jugadors, de menys a més punts esperats, amb la seva pròpia distribució
FIELDS = "injuries { startDate expectedEndDate } suspensions { startDate endDate competition { slug } }"
QS = (np.arange(N_Q) + .5) / N_Q
ts = lambda s: A.ts(s).timestamp()

# ---------- Dades ----------
def absences(path, slugs):
    """Historial de lesions i sancions de cada jugador, desat a path."""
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

def by_club(games, least=15):
    """Els partits de cada club, per ordre: {club: [(hora, competició, {jugador: (minuts, titular, posició)})]}. least: els clubs amb menys partits no s'hi compten."""
    out = collections.defaultdict(list)
    for g in sorted(games.values(), key=lambda g: g["date"]):
        for club in {(g[k] or {}).get("slug") for k in ("homeTeam", "awayTeam")} - {None}:
            m = {s["anyPlayer"]["slug"]: (st.get("minsPlayed"), int(bool(st.get("gameStarted"))), A.POS.get(s["position"])) for s in g["playerGameScores"] if (st := s["anyPlayerGameStats"]) and (st.get("anyTeam") or {}).get("slug") == club}
            if any(x[0] for x in m.values()): out[club].append((ts(g["date"]), g["competition"]["slug"], m))
    return {c: l for c, l in out.items() if len(l) >= least}

def who_plays(clubs, hurt):
    """Una fila per jugador disponible, partit i distància: senyals d'abans del partit, si va ser titular i si va jugar."""
    X, S, P, T, D, W = [], [], [], [], [], []
    for l in clubs.values():
        for k in range(5, len(l)):
            past = l[k - 1::-1][:A.BACK]
            for who in {p for _, _, m in past for p in m}:
                h = [((x := m.get(who)) and x[0], x[1] if x else 0, c in A.CUPS) for _, c, m in past]
                if not any(x[0] for x in h): continue
                for d in range(min(AHEAD, len(l) - k)):
                    t, c, m = l[k + d]; now = m.get(who)
                    if not now or away(hurt.get(who, {}), t, c): continue
                    X.append(A.signs(h, now[2] == "GK", A.CUPS.get(c, 0), (t - l[k + d - 1][0]) / 86400)); S.append(now[1]); P.append((now[0] or 0) > 0); T.append(l[k][0]); D.append(d); W.append((who, t))
    return np.array(X), np.array(S, float), np.array(P, float), np.array(T), np.array(D), W

def scores(games):
    """Una fila per jugador i partit: el que se sabia abans (nivell, forma i gols esperats) i la nota que va fer. xg és None si el partit no té quotes."""
    seen, out = collections.defaultdict(list), []; mean = lambda l: float(np.mean([x[1] for x in l])) if l else 0.0
    for i, g in sorted(games.items(), key=lambda x: x[1]["date"]):
        o = g["homeStats"] or {}; odds = [o.get(k) for k in ("winOddsBasisPoints", "drawOddsBasisPoints", "loseOddsBasisPoints")]; xg = A.expected_goals(*odds) if odds[0] else None; home, away_ = ((g[k] or {}).get("slug") for k in ("homeTeam", "awayTeam")); new = []
        for s in g["playerGameScores"]:
            st, pos, who = s["anyPlayerGameStats"] or {}, A.POS.get(s["position"]), s["anyPlayer"]["slug"]; team = (st.get("anyTeam") or {}).get("slug")
            if not pos or team not in (home, away_): continue
            l40, l5 = ([x for x in seen[who][-n:] if x[0]] for n in (40, 5)); m = st.get("minsPlayed") or 0
            out.append(dict(game=i, t=ts(g["date"]), who=who, pos=pos, team=team, home=team == home, a=(len(l40), mean(l40), len(l5), mean(l5)), n=len(seen[who]), xg=xg and (xg if team == home else xg[::-1]), mins=m, starts=bool(st.get("gameStarted")), score=s["score"] or 0.0)); new.append((who, (m, s["score"] or 0.0)))
        for who, x in new: seen[who].append(x)
    return out

# ---------- Ajustos ----------
def logit(X, y, ridge=2.0):
    w = np.zeros(X.shape[1]); R = ridge * np.eye(len(w)); R[0, 0] = 1e-6
    for _ in range(15):
        p = 1 / (1 + np.exp(-np.clip(X @ w, -30, 30))); w -= np.linalg.solve((X * (p * (1 - p))[:, None]).T @ X + R, X.T @ (p - y) + R @ w)
    return w

def prob(X, w): return 1 / (1 + np.exp(-X @ w))
def starter(r): return r["starts"] and r["score"] > 0 and r["xg"] and r["n"] >= 5

def points(rows):
    """Què pesa cada cosa en la nota d'un titular: el nivell dels últims 40 partits, la forma dels últims 5 i els gols que s'esperen de cada equip."""
    by = lambda sel, val: {p: round(float(np.mean([val(r) for r in rows if r["pos"] == p and sel(r)])), 2) for p in POS}
    c = dict(prior=by(lambda r: r["mins"] and r["a"][0] < 10, lambda r: r["score"]), mid=dict.fromkeys(POS, 0)); c["mid"] = by(starter, lambda r: parts(r, c)[0])      # prior: qui té pocs partits s'acosta a la nota dels poc habituals; mid: el nivell normal d'un titular
    ok = [r for r in rows if starter(r)]; Z = np.array([parts(r, c) for r in ok]); k = np.array([POS.index(r["pos"]) for r in ok]); y = np.array([r["score"] for r in ok]); P = np.eye(4)[k]
    X = np.column_stack([P, *(P * Z[:, [j]] for j in (0, 2, 3)), Z[:, 1]]); w = np.linalg.solve(X.T @ X + np.eye(X.shape[1]), X.T @ y); per = lambda j, sign=1, n=2: {p: round(max(0.0, sign * float(w[4 * j + i])), n) for i, p in enumerate(POS)}
    return dict(**c, base=per(0), level=per(1, 1, 3), form=round(max(0.0, float(w[16])), 3), att=per(2), dfn=per(3, -1))

def parts(r, c):
    n40, a40, n5, a5 = r["a"]; p = r["pos"]; level = (n40 * a40 + A.SHRINK * c["prior"][p]) / (n40 + A.SHRINK); own, opp = r["xg"] or (A.BASE_XG, A.BASE_XG)
    return level - c["mid"][p], (a5 - level) * n5 / 5 if n5 else 0.0, own - A.BASE_XG, opp - A.BASE_XG

def expected(r, c):
    """Punts esperats si és titular: el mateix càlcul que expected() a docs/engine.js."""
    lv, form, own, opp = parts(r, c); p = r["pos"]; return min(95.0, max(5.0, c["base"][p] + c["level"][p] * lv + c["form"] * form + c["att"][p] * own - c["dfn"][p] * opp))

def spread(rows, c):
    """Com es reparteixen les notes al voltant del que s'espera: no és igual per a un davanter de 45 que per a un de 65."""
    ok = [r for r in rows if starter(r)]; mu = np.array([expected(r, c) for r in ok]); y = np.array([r["score"] for r in ok]); pos = np.array([r["pos"] for r in ok]); at, dev = {}, {}
    for p in POS:
        k = pos == p; edge = np.quantile(mu[k], STEPS[p]); edge[-1] += 1; at[p], dev[p] = [], []
        for a, b in zip(edge, edge[1:]): z = k & (mu >= a) & (mu < b); at[p].append(round(float(mu[z].mean()), 1)); dev[p].append([round(float(x), 1) for x in np.quantile(y[z] - mu[z], QS)])
    return dict(at=at, dev=dev)

def bench(rows):
    """Notes dels que surten de la banqueta."""
    return {p: [round(float(x), 1) for x in np.quantile([r["score"] for r in rows if r["pos"] == p and r["mins"] and not r["starts"]], QS)] for p in POS}

def folds(t, n=5): cut = np.quantile(t, np.linspace(0, 1, n + 1)); cut[-1] += 1; return list(zip(cut, cut[1:]))

# ---------- Proves i calibratge final ----------
def main():
    games, cal = json.load(open(sys.argv[1])), json.load(open(sys.argv[3])); clubs = by_club(games); hurt = absences(sys.argv[2], {p for l in clubs.values() for _, _, m in l for p, x in m.items() if x[0]})
    X, S, P, T, D, _ = who_plays(clubs, hurt); print(f"{len(games)} partits de {len(clubs)} clubs, {len(X)} casos de qui juga")
    loss = lambda p, y: -(y * np.log(np.clip(p, 1e-3, 1)) + (1 - y) * np.log(np.clip(1 - p, 1e-3, 1))).mean()
    for name, Y in (("titular", S), ("juga", P)):
        for d in range(AHEAD):
            k, Q = D == d, np.full(len(X), np.nan)
            for a, b in folds(T[D == 0]): te = (T >= a) & (T < b); Q[te & k] = prob(X[te & k], logit(X[~te & k], Y[~te & k]))
            print(f"  {name}, partit {d + 1}: error {loss(Q[k], Y[k]):.4f}, diu {Q[k].mean():.3f} i és {Y[k].mean():.3f}; quan diu més del 80%, {Q[k & (Q > .8)].mean():.3f} i {Y[k & (Q > .8)].mean():.3f}")
    rows = scores(games); ok = [r for r in rows if starter(r)]; mu, y, pos = [], np.array([r["score"] for r in ok]), np.array([r["pos"] for r in ok])
    for a, b in folds([r["t"] for r in ok]): c = points([r for r in rows if not a <= r["t"] < b]); mu += [expected(r, c) for r in ok if a <= r["t"] < b]
    mu = np.array(mu); print(f"  punts de {len(ok)} titulars: error {np.abs(y - mu).mean():.2f}, explica el {1 - ((y - mu) ** 2).mean() / y.var():.1%} del que canvia d'un dia a l'altre")
    for p in POS: k = pos == p; top = k & (mu >= np.quantile(mu[k], .95)); print(f"    {p}: espera {mu[k].mean():.1f} i fa {y[k].mean():.1f}; els 5 de cada 100 millors, {mu[top].mean():.1f} i {y[top].mean():.1f}")
    c = points(rows); weights = lambda Y: [[round(float(x), 3) for x in logit(X[D == d], Y[D == d])] for d in range(AHEAD)]
    cal.update(start=weights(S), play=weights(P), xi={**c, **spread(rows, c)}, bench=bench(rows))
    with open(sys.argv[3], "w", encoding="utf-8") as f: json.dump(cal, f, indent=1)
    print("titular", c, "\nbanqueta, mitjana", {p: round(float(np.mean(v)), 1) for p, v in cal["bench"].items()})

if __name__ == "__main__": main()
