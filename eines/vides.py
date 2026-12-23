"""Compara el que deia l'app amb el que va passar i desa a calibration.json la correcció de cada nivell (level) i què se'n sol passar segons quants partits
hi ha (pace), perquè sàpiga quantes vides gastar avui. També compara maneres de gastar-les en tandes de 10 dies seguits de veritat.
Ús:  OUT=resultats.json node prova.js jornades.json && python vides.py resultats.json jornades.json calibration.json
"""
import json, math, sys
import numpy as np

LEVELS, LIVES, PRIZE = (260, 300, 360, 400, 440, 480), 4, (.2, .5, 1, 3, 100, 1000)      # premis en euros, els dels quatre primers a ull: els mateixos que a docs/app.js
cut = lambda p: min(max(p, 1e-4), 1 - 1e-4)

logit = lambda p: math.log(cut(p) / (1 - cut(p)))

def level(results):
    """Quant s'ha de moure (en logit) el que deia l'app perquè quadri amb el que va passar, per nivell. Les alineacions d'un mateix dia s'assemblen i compten la meitat;
    amb pocs casos, com a 480, la correcció es queda curta expressament."""
    out = {}
    for T in LEVELS:
        l = [s for x in results if x["T"] == T for s in x["sent"]]; z, y, k = np.array([logit(s[0]) for s in l]), np.array([s[2] >= T for s in l]), 0.0
        for _ in range(50): p = 1 / (1 + np.exp(-z - k)); k += (.5 * (y - p).sum() - k / .4 ** 2) / (.5 * (p * (1 - p)).sum() + 1 / .4 ** 2)
        out[T] = k
    return out

def load(results, rounds, move):
    """Per dia i nivell: partits, probabilitat de passar amb les n primeres (corregida) i si haurien passat de veritat."""
    games = {w["day"]: len(w["games"]) for w in json.load(open(rounds))}; said, was = {}, {}
    for x in results:
        sent = sorted(x["sent"], key=lambda s: -s[0]); fill = lambda l: (l + l[-1:] * LIVES)[:LIVES]
        said[x["day"], x["T"]] = fill([1 / (1 + math.exp(-logit(p) - move[x["T"]])) for p in x["all"]]); was[x["day"], x["T"]] = fill([any(s[2] >= x["T"] for s in sent[:n + 1]) for n in range(len(sent))])
    days = sorted(d for d in games if all((d, T) in said for T in LEVELS)); return days, games, said, was

def fit(days, games, said):
    """logit(probabilitat) = a + b·ln(partits), per nivell i nombre d'alineacions."""
    X = np.array([[1, math.log(games[d])] for d in days])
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
    with open(sys.argv[3], encoding="utf-8") as f: cal = json.load(f)
    results = json.load(open(sys.argv[1])); move = level(results); days, games, said, was = load(results, sys.argv[2], move); pace = fit(days, games, said); print(f"{len(days)} dies")
    for T in LEVELS: print(f"{T}: passa el {100 * np.mean([was[d, T][-1] for d in days]):.0f}% dels dies; l'app deia {100 * np.mean([1 / (1 + math.exp(move[T] - logit(said[d, T][-1]))) for d in days]):.0f}% i, corregida, {100 * np.mean([said[d, T][-1] for d in days]):.0f}%")
    ways = {"totes sempre": lambda t, j, p, left: j, "totes, i una a partir de 440": lambda t, j, p, left: 1 if t > 3 and left else j, "segons els partits que queden": lambda t, j, p, left: int(np.argmax(spend(worth(left, pace), t, j, p)))}
    for name, rule in ways.items():
        a, b = runs(rule, days, games, said, was); print(f"{name:32} cops que passa cada nivell en 10 dies: " + "  ".join(f"{T}: {x:.2f} ({y:.2f} de veritat)" for T, x, y in zip(LEVELS, a, b)))
    cal["level"] = {T: round(cal.get("level", {}).get(str(T), 0) + move[T], 2) for T in LEVELS}; cal["pace"] = pace      # els resultats ja portaven la correcció que hi havia
    with open(sys.argv[3], "w", encoding="utf-8") as f: json.dump(cal, f, indent=1)

if __name__ == "__main__": main()
