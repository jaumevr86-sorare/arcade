"""Baixa els partits ja jugats dels clubs de la col·lecció, amb els minuts i la puntuació de tots els jugadors, per calibrar i provar el model.
Ús:  python partits.py partits.json [des de, AAAA-MM-DD]
Si partits.json ja existeix, només baixa els que hi falten i, per si Sorare n'ha corregit les notes, els dels últims quatre dies. Amb la clau són uns 1.500 partits per minut; sense, uns 20.
"""
import csv, datetime as dt, json, os, sys, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); sys.path.insert(0, ROOT); import arcade as A

TEAM = "{ ... on Club { slug } }"
FIELDS = f"""date competition {{ slug }} homeTeam {TEAM} awayTeam {TEAM} homeStats {{ ... on FootballTeamGameStats {{ winOddsBasisPoints drawOddsBasisPoints loseOddsBasisPoints }} }}
  playerGameScores {{ score position anyPlayer {{ slug }} anyPlayerGameStats {{ ... on PlayerGameStats {{ minsPlayed gameStarted }} anyTeam {{ slug }} }} }}"""

def played(clubs, since):
    """{identificador: hora} dels partits d'aquests clubs, des d'un dia i ja acabats."""
    ask = lambda part: A.call("{ football { " + " ".join(f"c{k}: club(slug: {json.dumps(c)}) {{ latestGames(first: 80) {{ nodes {{ id date }} }} }}" for k, c in enumerate(part)) + " } }")
    when = {g["id"].split(":")[-1]: A.ts(g["date"]).timestamp() for d in A.in_batches(clubs, 20 if A.KEY else 1, ask) for c in d["football"].values() if c for g in c["latestGames"]["nodes"]}
    return {i: t for i, t in when.items() if since < t < time.time() - 4 * 3600}

def main():
    dst, since = sys.argv[1], dt.datetime.fromisoformat(sys.argv[2] if len(sys.argv) > 2 else "2025-08-01").replace(tzinfo=A.UTC).timestamp()
    with open(os.path.join(ROOT, "collection.csv"), encoding="utf-8") as f: clubs = sorted({r["club"] for r in csv.DictReader(f)} - {""})
    out = json.load(open(dst)) if os.path.exists(dst) else {}; when = played(clubs, since); todo = sorted((g for g, t in when.items() if g not in out or t > time.time() - 4 * 86400), key=when.get); print(f"{len(clubs)} clubs, {len(todo)} partits per baixar, {len(out)} fets")
    for k in range(0, len(todo), 40):
        out.update(A.games_by_id(todo[k:k + 40], FIELDS, 20 if A.KEY else 1))
        with open(dst + ".tmp", "w") as f: json.dump(out, f)
        os.replace(dst + ".tmp", dst); print(len(out), flush=True)

if __name__ == "__main__": main()
