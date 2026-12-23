"""Prepara jornades passades per provar el motor amb resultats reals, com si s'hi jugués: a cada hora només se saben els onzes que ja han sortit.
Ús:  python prova.py partits.json lesions.json rows.json calibration.json jornades.json && node prova.js jornades.json
El model de cada jornada s'ha calibrat sense els partits d'aquell tram de temps.
"""
import collections, datetime as dt, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import calibra as C, onzes as O

def week(x):                                       # de divendres a dilluns i de dimarts a dijous
    d = dt.datetime.fromtimestamp(x, dt.timezone.utc).date(); wd = d.weekday()
    return (d - dt.timedelta(days=(wd - 4) % 7 if wd in (4, 5, 6, 0) else wd - 1)).isoformat()

def main():
    games, rows, cal = json.load(open(sys.argv[1])), [r for r in json.load(open(sys.argv[3])) if r["n"] >= 5], json.load(open(sys.argv[4])); short = lambda r: r["game"].split(":")[-1]
    seq = O.matches(games, {r["team"] for r in rows}); hurt = O.history(sys.argv[2], {p for l in seq.values() for _, _, m in l for p, x in m.items() if x[0]}); X, S, P, T, D, W = O.table(seq, hurt)
    att, dfn = O.rivals(games); xg = O.goals(games); at = {w: k for k, w in enumerate(W) if D[k] == 0}; sub = O.bench(games); now = [r for r in rows if short(r) in games]; cut = np.quantile([r["t"] for r in now], [0, .2, .4, .6, .8, 1]); cut[-1] += 1; weeks = collections.defaultdict(dict)
    for a, b in zip(cut, cut[1:]):
        tr = [r for r in rows if not a <= r["t"] < b]; c0 = C.fit(tr); c = O.starters(tr, c0["prior"], att, dfn, xg); k = (D == 0) & ~((T >= a) & (T < b)); ws, wp = O.logit(X[k], S[k]), O.logit(X[k], P[k])
        params = dict(captain=.5, window=45, per_pos=14, shrink=C.SHRINK, load=cal["load"], prior=c0["prior"], xi=c, bench=sub)
        for r in (r for r in now if a <= r["t"] < b):
            k = at.get((r["slug"], r["t"])); ps, pp = (float(O.prob(X[k], ws)), float(O.prob(X[k], wp))) if k is not None else (0.0, 0.0)
            weeks[week(r["t"])].setdefault(r["slug"], (r, dict(s=r["slug"], n=r["slug"], p=r["pos"], b=[r["boost"]], h=int(min(r["team"], r["opp"]) == r["team"]), xi=0, gs=int(r["gs"]), ps=round(ps, 3), pp=round(max(ps, pp), 3), mx=round(O.points(r, c0["prior"], c, xg), 2), off="" if k is not None else "no disponible", real=r["score"]), params))
    out = []
    for w in sorted(weeks):
        v = list(weeks[w].values()); gid = {}
        if min(collections.Counter(r["pos"] for r, _, _ in v).get(p, 0) for p in C.POSITIONS) < 5: continue
        for r, p, _ in v: p["g"] = gid.setdefault(short(r), (len(gid), r["t"]))[0]
        out.append(dict(week=w, params=v[0][2], games=[dict(id=g, t=dt.datetime.fromtimestamp(t, dt.timezone.utc).isoformat()) for g, (_, t) in gid.items()], players=[p for _, p, _ in v]))
    json.dump(out, open(sys.argv[5], "w")); print(len(out), "jornades,", sum(len(o["players"]) for o in out), "jugadors i partits")

if __name__ == "__main__": main()
