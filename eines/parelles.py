"""Mesura com van juntes les puntuacions de dos jugadors del mateix partit i desa el model de parelles a calibration.json.
Ús:  python parelles.py partits.json calibration.json
Cada partit té dos atzars independents: els gols de més o de menys que fa cada equip. La nota tipificada d'un titular és
propi * (els del seu equip) - rival * (els de l'altre) + soroll, amb dos pesos per posició. Es prova amb partits que l'ajust no ha vist.
"""
import collections, json, os, sys
from statistics import NormalDist
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import arcade as A

POS, NAMES = {"Goalkeeper": 0, "Defender": 1, "Midfielder": 2, "Forward": 3}, ("GK", "DEF", "MID", "FWD")
CELLS = [(same, p, q) for same in (True, False) for p in range(4) for q in range(p, 4) if not (same and p == q == 0)]      # d'un equip només en surt un porter

def starters(games):
    """Un element per titular: partit, si és el de casa, posició, jugador, nota i gols esperats propis i del rival."""
    out = []
    for gid, g in games.items():
        home, away = ((g[k] or {}).get("slug") for k in ("homeTeam", "awayTeam")); o = g.get("homeStats") or {}
        xg = A.expected_goals(*(o.get(k) for k in ("winOddsBasisPoints", "drawOddsBasisPoints", "loseOddsBasisPoints")))
        for s in g["playerGameScores"]:
            st = s["anyPlayerGameStats"] or {}; team = (st.get("anyTeam") or {}).get("slug")
            if st.get("gameStarted") and st.get("minsPlayed") and s["position"] in POS and team in (home, away):
                out.append((gid, team == home, POS[s["position"]], s["anyPlayer"]["slug"], s["score"], *(xg if team == home else xg[::-1])))
    return out

def surprise(rows):
    """Nota de cadascú, tipificada, un cop tret el que ja s'esperava: el seu nivell als altres partits, el rival i jugar a casa."""
    by = collections.defaultdict(list); [by[r[3]].append(i) for i, r in enumerate(rows)]
    home, pos, score, own, opp = (np.array([r[k] for r in rows], float) for k in (1, 2, 4, 5, 6)); mean = np.array([score[pos == p].mean() for p in range(4)])
    level = np.zeros(len(rows)); z = np.zeros(len(rows))
    for l in by.values(): level[l] = [(score[l].sum() - score[i] + A.SHRINK * mean[int(pos[i])]) / (len(l) - 1 + A.SHRINK) for i in l]
    for p in range(4):
        k = pos == p; X = np.column_stack([np.ones(k.sum()), level[k], own[k], opp[k], home[k]]); e = score[k] - X @ np.linalg.lstsq(X, score[k], rcond=None)[0]
        z[k] = [NormalDist().inv_cdf((x + .5) / len(e)) for x in np.argsort(np.argsort(e))]
    return z

def measured(games):
    """{parella: (correlació, error)}. L'error es calcula per partits, que és el que és independent."""
    cell = collections.defaultdict(list)
    for l in games:
        s = collections.defaultdict(lambda: [0, 0])
        for i in range(len(l)):
            for j in range(i): p, q = sorted((l[i][1], l[j][1])); c = s[(l[i][0] == l[j][0], p, q)]; c[0] += l[i][2] * l[j][2]; c[1] += 1
        for k, v in s.items(): cell[k].append(v)
    out = {}
    for k in CELLS: v = np.array(cell[k]); r = v[:, 0].sum() / v[:, 1].sum(); out[k] = r, np.sqrt(((v[:, 0] - r * v[:, 1]) ** 2).sum()) / v[:, 1].sum()
    return out

def model(w): own, opp = w[:4], w[4:]; return {(s, p, q): own[p] * own[q] + opp[p] * opp[q] if s else -own[p] * opp[q] - opp[p] * own[q] for s, p, q in CELLS + [(True, 0, 0)]}

def fit(games):
    real = measured(games); err = lambda w: [(model(w)[k] - r) / max(se, .012) for k, (r, se) in real.items()] + list(.1 * w)
    return min((least_squares(err, np.random.default_rng(s).uniform(0, .5, 8)) for s in range(8)), key=lambda r: r.cost).x

def likelihood(games, m):
    """Versemblança de cada partit, comparada amb la de suposar que tothom va pel seu compte."""
    out = []
    for l in games:
        z = np.array([x[2] for x in l]); R = np.array([[1 if i == j else m[(a[0] == b[0], *sorted((a[1], b[1])))] for j, b in enumerate(l)] for i, a in enumerate(l)])
        w, U = np.linalg.eigh(R); w = np.maximum(w, .05); out.append(-.5 * (np.log(w).sum() + ((U.T @ z) ** 2 / w).sum() - (z ** 2).sum()))
    return np.array(out)

def main():
    rows = starters(json.load(open(sys.argv[1]))); by = collections.defaultdict(list)
    for r, z in zip(rows, surprise(rows)): by[r[0]].append((r[1], r[2], z))
    games = list(by.values()); w = fit(games); m = model(w); print(f"{len(games)} partits, {len(rows)} titulars")
    for k, (r, se) in measured(games).items(): print(f"  {'mateix equip' if k[0] else 'rivals':13}{NAMES[k[1]]}-{NAMES[k[2]]:5} real {r:+.3f} ± {se:.3f}   model {m[k]:+.3f}")
    fold = np.random.default_rng(0).permutation(len(games)) % 5; gain = np.concatenate([likelihood([g for g, f in zip(games, fold) if f == k], model(fit([g for g, f in zip(games, fold) if f != k]))) for k in range(5)])
    print(f"versemblança per partit no vist, comparada amb no comptar les parelles: {gain.mean():+.3f} ± {gain.std() / len(gain) ** .5:.3f}")
    cal = json.load(open(sys.argv[2])); cal["load"] = {n: [round(float(w[p]), 3), round(float(w[p + 4]), 3)] for p, n in enumerate(NAMES)}; print("pesos [gols propis, gols del rival]:", cal["load"])
    with open(sys.argv[2], "w", encoding="utf-8") as f: json.dump(cal, f, indent=1)

if __name__ == "__main__": main()
