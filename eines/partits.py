"""Baixa la puntuació de tots els jugadors de cada partit ja jugat, per calibrar les parelles i les rotacions.
Ús:  python partits.py rows.json partits.json [des de, AAAA-MM-DD]
rows.json diu quins partits; si partits.json ja existeix, només baixa els que hi falten. Sense clau són uns 20 partits per minut.
"""
import datetime as dt, json, os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import arcade as A

TEAM = "{ ... on Club { slug } }"
FIELDS = f"""date competition {{ slug }} homeTeam {TEAM} awayTeam {TEAM} homeStats {{ ... on FootballTeamGameStats {{ winOddsBasisPoints drawOddsBasisPoints loseOddsBasisPoints }} }}
  playerGameScores {{ score position anyPlayer {{ slug }} anyPlayerGameStats {{ ... on PlayerGameStats {{ minsPlayed gameStarted }} anyTeam {{ slug }} }} }}"""

def main():
    src, dst = sys.argv[1:3]; since = dt.datetime.fromisoformat(sys.argv[3] if len(sys.argv) > 3 else "2026-07-25").replace(tzinfo=A.UTC).timestamp()
    out = json.load(open(dst)) if os.path.exists(dst) else {}
    when = {r["game"].split(":")[-1]: r["t"] for r in json.load(open(src)) if since < r["t"] < time.time() - 4 * 3600}
    todo = sorted((g for g in when if g not in out), key=when.get); print(len(todo), "partits per baixar,", len(out), "fets")
    for k in range(0, len(todo), 40):
        out.update(A.games_by_id(todo[k:k + 40], FIELDS, 20 if A.KEY else 1))
        with open(dst + ".tmp", "w") as f: json.dump(out, f)
        os.replace(dst + ".tmp", dst); print(len(out), flush=True)

if __name__ == "__main__": main()
