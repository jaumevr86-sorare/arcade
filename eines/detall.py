# Temporal: el desglossament de Sorare de cada jugador i partit
import json, sys, os, gzip, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import arcade as A
ids = sorted(json.load(gzip.open("resultat/partits.json.gz")).items(), key=lambda x: x[1]["date"]); ids = [i for i, _ in ids]; out = {}; names = {}
F = "playerGameScores { score ... on PlayerGameScore { allAroundScore decisiveScore { totalScore } detailedScore { stat category statValue totalScore } } anyPlayer { slug } anyPlayerGameStats { ... on PlayerGameStats { minsPlayed } } }"
size = 6
for k in range(0, len(ids), 60):
    got = A.games_by_id(ids[k:k + 60], F, size)
    for i, g in got.items():
        out[i] = {}
        for s in g["playerGameScores"]:
            if not (s["anyPlayerGameStats"] or {}).get("minsPlayed"): continue
            d = []
            for x in s.get("detailedScore") or []:
                if x["statValue"] or x["totalScore"]: n = names.setdefault(x["stat"], [len(names), x["category"]])[0]; d += [n, round(x["statValue"], 2), round(x["totalScore"], 2)]
            out[i][s["anyPlayer"]["slug"]] = [s["score"], s.get("allAroundScore"), (s.get("decisiveScore") or {}).get("totalScore"), d]
    print(len(out), flush=True)
json.dump(dict(names=names, games=out), gzip.open("resultat/detall.json.gz", "wt", 6)); print("fet", os.path.getsize("resultat/detall.json.gz"))
