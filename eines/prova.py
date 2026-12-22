"""Prepara jornades passades per provar el motor amb resultats reals.
Ús:  python prova.py rows.json jornades.json && node prova.js jornades.json
El model de cada jornada s'ha calibrat sense els partits d'aquell tram de temps.
"""
import collections, datetime as dt, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import calibra as C

rows = [r for r in json.load(open(sys.argv[1])) if r["n"] >= 5]; t = np.array([r["t"] for r in rows]); cut = np.quantile(t, [0, .2, .4, .6, .8, 1]); cut[-1] += 1
def week(x):                                       # de divendres a dilluns i de dimarts a dijous
    d = dt.datetime.fromtimestamp(x, dt.timezone.utc).date(); wd = d.weekday()
    return (d - dt.timedelta(days=(wd - 4) % 7 if wd in (4, 5, 6, 0) else wd - 1)).isoformat()
weeks = collections.defaultdict(dict)
for a, b in zip(cut, cut[1:]):
    te = (t >= a) & (t < b); cal = C.fit([r for r, x in zip(rows, te) if not x]); sel = [r for r, x in zip(rows, te) if x]
    for r, m, x in zip(sel, C.predict(sel, cal), C.predict(sel, cal, True)): weeks[week(r["t"])].setdefault(r["slug"], (r, float(m), float(x), cal))
out = []
for w in sorted(weeks):
    v = list(weeks[w].values())
    if min(collections.Counter(r["pos"] for r, *_ in v).get(p, 0) for p in C.POSITIONS) < 5: continue
    gid = {}; players = []
    for r, m, x, cal in v:
        k = gid.setdefault(r["game"], len(gid)); home = min(r["team"], r["opp"]) == r["team"]
        players.append(dict(s=r["slug"], n=r["slug"], p=r["pos"], b=[r["boost"]], g=k, h=int(home), xi=0, gs=int(r["gs"]), pp=cal["p_play"][int(round(5 * r["n5"] / max(1, r["n5t"])))], mu=m, mx=x, real=r["score"]))
    cal = v[0][3]
    out.append(dict(week=w, params=dict(captain=.5, **{k: cal[k] for k in ("resid", "resid_xi", "spread", "spread_xi", "rho_back", "rho_front", "rho_cross", "rho_opp")}), games=[dict(id=g) for g in gid], players=players))
json.dump(out, open(sys.argv[2], "w")); print(len(out), "jornades,", sum(len(o["players"]) for o in out), "jugadors i partits")
