"""Mira què se sol passar de cada nivell segons quants partits hi ha i ho desa a calibration.json (pace), perquè l'app sàpiga quantes vides gastar avui.
També compara maneres de gastar-les en tandes de 10 dies seguits de veritat.
Ús:  OUT=resultats.json node prova.js jornades.json && python vides.py resultats.json jornades.json calibration.json
"""
import json, math, sys
import numpy as np

LEVELS, LIVES, PRIZE = (260, 300, 360, 400, 440, 480), 4, (.2, .5, 1, 3, 100, 1000)      # premis en euros, els dels quatre primers a ull: els mateixos que a docs/app.js
cut = lambda p: min(max(p, 1e-4), 1 - 1e-4)

def load(results, rounds):
    """Per dia i nivell: partits, probabilitat de passar amb les n primeres i si haurien passat de veritat."""
    games = {w["day"]: len(w["games"]) for w in json.load(open(rounds))}; said, was = {}, {}
    for x in json.load(open(results)):
        sent = sorted(x["sent"], key=lambda s: -s[0]); fill = lambda l: (l + l[-1:] * LIVES)[:LIVES]
        said[x["day"], x["T"]] = fill(x["all"]); was[x["day"], x["T"]] = fill([any(s[2] >= x["T"] for s in sent[:n + 1]) for n in range(len(sent))])
    days = sorted(d for d in games if all((d, T) in said for T in LEVELS)); return days, games, said, was

def fit(days, games, said):
    """logit(probabilitat) = a + b·ln(partits), per nivell i nombre d'alineacions."""
    X = np.array([[1, math.log(games[d])] for d in days]); logit = lambda p: math.log(cut(p) / (1 - cut(p)))
    return {T: [[round(float(v), 2) for v in np.linalg.lstsq(X, np.array([logit(said[d, T][n]) for d in days]), rcond=None)[0]] for n in range(LIVES)] for T in LEVELS}

def spend(v, t, j, p):
    """Valor d'enviar-ne 0, 1, 2… amb j vides: passar i pujar, o quedar-se amb les que restin. El mateix que a docs/app.js."""
    return [v[t][j]] + [p[n - 1] * (PRIZE[t] + v[(t + 1) % 6][LIVES]) + (1 - p[n - 1]) * (v[t][j - n] if n < j else v[0][LIVES]) for n in range(1, j + 1)]

def worth(left, pace):
    v = [[0.0] * (LIVES + 1) for _ in LEVELS]
    for m in reversed(left): usual = [[1 / (1 + math.exp(-a - b * math.log(m))) for a, b in pace[T]] for T in LEVELS]; v = [[0.0] + [max(spend(v, t, j, usual[t])) for j in range(1, LIVES + 1)] for t in range(6)]
    return v

def runs(rule, days, games, said, was, length=10):
    """Vegades que passa cada nivell en length dies seguits, començant pel primer: [segons el que deia l'app, de veritat]."""
    out = []
    for truth in (said, was):
        tot, n = np.zeros(6), 0
        for s in range(len(days) - length + 1):
            state = {(0, LIVES): 1.0}; n += 1
            for k in range(length):
                new, left = {}, [games[d] for d in days[s + k + 1:s + length]]
                for (t, j), q in state.items():
                    d = days[s + k], LEVELS[t]; send = rule(t, j, said[d], left); p = float(truth[d][send - 1]) if send else 0.0; tot[t] += q * p
                    for to, w in (((t + 1) % 6, LIVES), p), ((t, j - send) if j > send else (0, LIVES), 1 - p): new[to] = new.get(to, 0) + q * w
                state = new
        out.append(tot / n)
    return out

def main():
    days, games, said, was = load(*sys.argv[1:3]); pace = fit(days, games, said); print(f"{len(days)} dies")
    ways = {"totes sempre": lambda t, j, p, left: j, "totes, i una a partir de 440": lambda t, j, p, left: 1 if t > 3 and left else j, "segons els partits que queden": lambda t, j, p, left: int(np.argmax(spend(worth(left, pace), t, j, p)))}
    for name, rule in ways.items():
        a, b = runs(rule, days, games, said, was); print(f"{name:32} cops que passa cada nivell en 10 dies: " + "  ".join(f"{T}: {x:.2f} ({y:.2f} de veritat)" for T, x, y in zip(LEVELS, a, b)))
    with open(sys.argv[3], encoding="utf-8") as f: cal = json.load(f)
    cal["pace"] = pace
    with open(sys.argv[3], "w", encoding="utf-8") as f: json.dump(cal, f, indent=1)

if __name__ == "__main__": main()
