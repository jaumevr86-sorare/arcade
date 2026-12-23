"""Prepara jornades passades per provar el motor amb resultats reals i les cartes de la col·lecció.
Ús:  python prova.py partits.json lesions.json calibration.json jornades.json [dies per jornada, 1 si no es diu] && node prova.js jornades.json
El model de cada jornada s'ha calibrat sense els partits d'aquell tram de temps.
"""
import collections, csv, datetime as dt, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import calibra as C; A = C.A

def rounds(games, hurt, cal, cards, days=1):
    """Jornades de days dies: [{day, params, games, players}]. Cada jugador porta el que es deia abans del partit i el que va passar: gs, si va ser titular; real, la nota."""
    clubs = C.by_club(games); X, S, P, T, D, W = C.who_plays(clubs, hurt); at = {(*w, int(d)): k for k, (w, d) in enumerate(zip(W, D))}; rows = C.scores(games); out = collections.defaultdict(lambda: dict(rows=[], params=None))
    day = lambda t: dt.date.fromisoformat(A.arcade_day(dt.datetime.fromtimestamp(t, A.UTC))).toordinal() // days
    for a, b in C.folds([r["t"] for r in rows if r["xg"]]):
        c = C.points(rest := [r for r in rows if not a <= r["t"] < b]); fit = lambda Y: [C.logit(X[k], Y[k]) for d in range(C.AHEAD) for k in [(D == d) & ~((T >= a) & (T < b))]]; ws, wp = fit(S), fit(P)
        params = dict(captain=.5, window=45, per_pos=14, shrink=A.SHRINK, base_xg=A.BASE_XG, load=cal["load"], xi={**c, **C.spread(rest, c)}, bench=C.bench(rest))
        for r in rows:
            if a <= r["t"] < b and r["xg"] and r["who"] in cards: g = out[day(r["t"])]; g["params"] = g["params"] or params; g["rows"].append((r, c, ws, wp))
    for d, g in sorted(out.items()):
        when = {r["game"]: r["t"] for r, *_ in g["rows"]}; order = {k: i for i, k in enumerate(sorted(when, key=lambda k: (when[k], k)))}; turn = collections.defaultdict(set); [turn[r["team"]].add(r["t"]) for r, *_ in g["rows"]]; players = []
        for r, c, ws, wp in g["rows"]:
            n = min(C.AHEAD - 1, sorted(turn[r["team"]]).index(r["t"])); k = at.get((r["who"], r["t"], n)); ps, pp = (float(C.prob(X[k], ws[n])), float(C.prob(X[k], wp[n]))) if k is not None else (0.0, 0.0); own = cards[r["who"]]
            players.append(dict(s=r["who"], n=own["name"], p=own["pos"], b=own["boosts"], g=order[r["game"]], h=int(r["home"]), xi=0, ps=round(ps, 3), pp=round(max(ps, pp), 3), mx=round(C.expected({**r, "pos": own["pos"]}, c), 2), off="" if k is not None else "no disponible", gs=int(r["starts"]), real=r["score"]))
        yield dict(day=dt.date.fromordinal(d * days).isoformat(), params=g["params"], games=[dict(id=k, t=dt.datetime.fromtimestamp(when[k], A.UTC).isoformat()) for k in order], players=players), [r for r, *_ in g["rows"]]

def main():
    games, hurt, cal = (json.load(open(p)) for p in sys.argv[1:4]); path = os.path.join(HERE, "..", "collection.csv")
    with open(path, encoding="utf-8") as f: newest = collections.Counter(r["card_set"] for r in csv.DictReader(f)).most_common(1)[0][0]
    out = [g for g, _ in rounds(games, hurt, cal, A.load_cards(path, newest), int(sys.argv[5]) if len(sys.argv) > 5 else 1) if len(g["games"]) > 1]
    with open(sys.argv[4], "w") as f: json.dump(out, f)
    print(len(out), "jornades,", sum(len(g["games"]) for g in out), "partits i", sum(len(g["players"]) for g in out), "jugadors i partits")

if __name__ == "__main__": main()
