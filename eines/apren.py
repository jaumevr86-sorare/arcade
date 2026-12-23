"""Aprèn dels partits nous: refà els pesos del model i només es queda els que encerten més que els d'ara en partits que cap dels dos havia vist.
Ús:  python apren.py CARPETA          # hi desa els partits (partits.json) i les lesions (lesions.json), i actualitza calibration.json
El fa córrer cada nit .github/workflows/apren.yml. fins, a calibration.json, diu fins quin partit ha après cada part: amb els d'abans no se la pot comparar.
Per a cada part, els partits jugats des de llavors es reparteixen en tandes; cada tanda es prediu amb els pesos d'ara i amb els que sortirien de tot el que s'havia jugat abans.
Si els nous s'equivoquen menys, es refan amb tots els partits i es publiquen. Si no, es queden els d'ara i l'endemà es torna a mirar, amb un dia més de partits.
"""
import csv, datetime as dt, json, math, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, ".."); sys.path.insert(0, HERE); import calibra as C, parelles as P, prova, vides as V; A = C.A

LEAST = 30                       # partits nous que calen per comparar uns pesos
LEAST_DAYS, HISTORY = 8, 150     # el mateix per als percentatges de cada nivell, en dies; i els dies passats que calen per calcular-los
STEPS = 8                        # tandes com a molt
NAMES = dict(start="qui surt de titular", play="qui juga", xi="punts de cadascú", load="com van juntes les notes", level="percentatge de cada nivell")

def batches(when, since):
    """Reparteix els moments posteriors a since en tandes seguides, sense partir cap dia: [(inici, final)]."""
    days = sorted({t // 86400 * 86400 for t in when if t > since}); cuts = [l[0] for l in np.array_split(days, min(STEPS, len(days))) if len(l)]
    return [(max(a, since + 1), b) for a, b in zip(cuts, cuts[1:] + [9e18])]

def compare(when, since, fit, loss, now_, least=LEAST, unit="partits"):
    """(error dels pesos d'ara, dels nous, quants casos nous), o None si encara n'hi ha pocs. fit(t): pesos apresos només amb el que hi havia abans de t; loss(pesos, a, b): l'error de cada cas entre a i b."""
    n = len({t for t in when if t[0] > since}); old, new = [], []
    if n < least: return None, n
    for a, b in batches([t for t, *_ in when], since): old += list(loss(now_, a, b)); new += list(loss(fit(a), a, b))
    return (float(np.mean(old)), float(np.mean(new))), n

# ---------- Les parts del model ----------
class Data:
    def __init__(self, games, hurt):
        self.games = games; self.X, self.S, self.P, _, self.D, W = C.who_plays(C.by_club(games), hurt); self.T = np.array([t for _, t in W]); self.rows = C.scores(games)
        self.when = {(C.ts(g["date"]), i) for i, g in games.items()}; self.last = max(t for t, _ in self.when)
        by = {}; r = P.starters(games)
        for x, z in zip(r, P.surprise(r)): by.setdefault(x[0], []).append((x[1], x[2], z))
        self.pairs = sorted(((C.ts(games[i]["date"]), l) for i, l in by.items()), key=lambda x: x[0])

    def who(self, Y):
        """Qui surt de titular, o qui juga: un joc de pesos per a cada distància."""
        near = lambda w, a, b: np.concatenate([self.miss(self.X[k], Y[k], w[d]) for d in range(C.AHEAD) for k in [(self.D == d) & (self.T >= a) & (self.T < b)]])
        return lambda t: [[round(float(x), 3) for x in C.logit(self.X[k], Y[k])] for d in range(C.AHEAD) for k in [(self.D == d) & (self.T < t)]], near

    @staticmethod
    def miss(X, y, w): p = np.clip(C.prob(X, np.array(w)), 1e-3, 1 - 1e-3); return -(y * np.log(p) + (1 - y) * np.log(1 - p))

    def points(self):
        """Els punts d'un titular: el que s'espera i com s'hi reparteixen les notes, tal com ho fa docs/engine.js. L'error és el de tota la distribució, no només el de la mitjana."""
        def fit(t): rest = [r for r in self.rows if r["t"] < t]; c = C.points(rest); return {**c, **C.spread(rest, c)}
        def loss(c, a, b):
            out = []
            for r in self.rows:
                if not (a <= r["t"] < b and C.starter(r)): continue
                mu, at, dev = C.expected(r, c), c["at"][r["pos"]], np.array(c["dev"][r["pos"]]); q = mu + np.array([np.interp(mu, at, dev[:, k]) for k in range(C.N_Q)]); e = r["score"] - q; out.append(np.maximum(C.QS * e, (C.QS - 1) * e).mean())
            return out
        return fit, loss

    def together(self):
        """Com van juntes les notes d'un partit."""
        pack = lambda w: {n: [round(float(w[p]), 3), round(float(w[p + 4]), 3)] for p, n in enumerate(P.NAMES)}
        unpack = lambda l: np.array([l[n][k] for k in (0, 1) for n in P.NAMES])
        return lambda t: pack(P.fit([l for x, l in self.pairs if x < t])), lambda l, a, b: -P.likelihood([g for x, g in self.pairs if a <= x < b], P.model(unpack(l)))

def replay(folder, games, hurt, cal):
    """Juga tots els dies passats amb les cartes de la col·lecció: els resultats de prova.js i les jornades."""
    with open(os.path.join(ROOT, "collection.csv"), encoding="utf-8") as f: sets = [r["card_set"] for r in csv.DictReader(f)]
    cards = A.load_cards(os.path.join(ROOT, "collection.csv"), max(set(sets), key=sets.count)); rounds, res = (os.path.join(folder, n) for n in ("jornades.json", "resultats.json"))
    with open(rounds, "w") as f: json.dump([g for g, _ in prova.rounds(games, hurt, cal, cards) if len(g["games"]) > 1], f)
    subprocess.run(["node", os.path.join(HERE, "prova.js"), rounds], env={**os.environ, "OUT": res}, check=True, timeout=2700)
    with open(res) as f: return json.load(f), rounds

def levels(results, rounds, cal, since):
    """La correcció del percentatge de cada nivell (level) i què se'n sol passar segons els partits que hi ha (pace)."""
    at = lambda x: dt.datetime.fromisoformat(x["day"]).replace(tzinfo=A.UTC).timestamp() + A.DAY_START_H * 3600; fit = lambda t: {str(T): round(m, 2) for T, m in V.level([x for x in results if at(x) < t]).items()}
    def loss(move, a, b): return [Data.miss(np.array([[V.logit(s[0]), 1.0]]), float(s[2] >= x["T"]), [1.0, move[str(x["T"])]])[0] for x in results if a <= at(x) < b for s in x["sent"]]
    score, n = compare({(at(x), x["day"]) for x in results}, since, fit, loss, cal["level"], LEAST_DAYS); move = fit(9e18); days, games, said, _ = V.load(results, rounds, {T: move[str(T)] for T in V.LEVELS})
    return score, n, dict(level=move, pace={str(T): l for T, l in V.fit(days, games, said).items()})

# ---------- Cada nit ----------
def learn(cal, data, folder=None, hurt=None):
    """Torna (pesos, un text per a cada part). No toca cal."""
    new = json.loads(json.dumps(cal)); fins = new["fins"]; said = []; since = lambda k: C.ts(fins[k]); stamp = dt.datetime.fromtimestamp(data.last, A.UTC).isoformat().replace("+00:00", "Z")
    def tell(k, score, n, unit, least):
        win = score is not None and all(map(math.isfinite, score)) and score[1] < score[0]
        said.append((NAMES[k], n, unit, f"encara en calen {least}" if score is None else f"error {score[0]:.4f} ara, {score[1]:.4f} amb els nous: " + ("canvia" if win else "es queda igual"))); return win
    for k, (fit, loss) in dict(start=data.who(data.S), play=data.who(data.P), xi=data.points(), load=data.together()).items():
        score, n = compare(data.when, since(k), fit, loss, cal[k])
        if tell(k, score, n, "partits", LEAST): new[k] = fit(9e18); fins[k] = stamp; new.update(bench=C.bench(data.rows)) if k == "xi" else None
    if folder and len({t // 86400 for t, _ in data.when if t > since("level")}) >= LEAST_DAYS:      # tornar a jugar tots els dies costa uns minuts: només quan n'hi ha prou de nous
        results, rounds = replay(folder, data.games, hurt, new)
        if len({x["day"] for x in results}) >= HISTORY:
            score, n, got = levels(results, rounds, cal, since("level"))
            if tell("level", score, n, "dies", LEAST_DAYS): new.update(got); fins["level"] = stamp
    return new, said

def main():
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True); games_, hurt_ = (os.path.join(folder, n) for n in ("partits.json", "lesions.json")); path = os.path.join(ROOT, "calibration.json")
    subprocess.run([sys.executable, os.path.join(HERE, "partits.py"), games_], check=True)
    if os.path.exists(hurt_): os.remove(hurt_)                      # les lesions canvien cada dia: es tornen a baixar senceres
    with open(games_) as f: games = json.load(f)
    with open(path, encoding="utf-8") as f: cal = json.load(f)
    hurt = C.absences(hurt_, {s["anyPlayer"]["slug"] for g in games.values() for s in g["playerGameScores"] if (s["anyPlayerGameStats"] or {}).get("minsPlayed")})
    new, said = learn(cal, Data(games, hurt), folder, hurt); lines = [f"{len(games)} partits, l'últim del {max(g['date'] for g in games.values())[:10]}", "", "| Què | Casos nous | Resultat |", "| --- | --- | --- |"] + [f"| {name} | {n} {unit} | {text} |" for name, n, unit, text in said]
    print("\n".join(lines))
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f: f.write("\n".join(lines) + "\n")
    if new != cal:
        with open(path, "w", encoding="utf-8") as f: json.dump(new, f, indent=1)

if __name__ == "__main__": main()
