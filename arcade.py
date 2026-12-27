"""Arcade: baixa de Sorare els partits, els onzes i les dades de tots els jugadors que hi poden jugar.
Ús:
  python3 arcade.py cal ADREÇA            # cal tornar a baixar les dades? Mira les publicades i si han sortit onzes nous
  python3 arcade.py cartes USUARI         # torna a baixar la col·lecció (collection.csv)
  python3 arcade.py dades docs            # docs/data.json, amb partits i jugadors, i docs/u/USUARI.json, amb la col·lecció
La pàgina hi tria les alineacions amb docs/engine.js. Només fa servir la llibreria estàndard de Python.
Amb la clau de Sorare a la variable SORARE_KEY va molt més de pressa; sense, també funciona.
"""
import csv, datetime as dt, json, math, os, sys, time, urllib.error, urllib.request

URL = "https://api.sorare.com/graphql"
KEY = os.environ.get("SORARE_KEY", "").strip()
PAUSE = 0.32 if KEY else 3.2     # segons entre crides: Sorare n'accepta 200 per minut amb clau i 20 sense
VERSION = 5                      # versió del format de data.json
DAYS = 8                         # dies que es preparen, comptant avui: la pàgina mira fins a una setmana
DAY_START_H = 7                  # un dia d'Arcade va de les 7:00 a les 7:00 UTC
XI_MIN = 85                      # minuts abans d'un partit a partir dels quals es mira si ha sortit l'onze
PLAY_MIN = 100                   # minuts des de l'inici d'un partit a partir dels quals es mira si ja s'ha acabat
MAX_AGE_H = 3                    # amb partits el mateix dia, les dades es refan cada 3 hores encara que no surtin onzes
CARDS_H = 20                     # la col·lecció es torna a baixar un cop al dia
POS = {"Goalkeeper": "GK", "Defender": "DEF", "Midfielder": "MID", "Forward": "FWD"}
SHORT = {"LALIGA EA Sports": "La Liga", "English League Players": "Premier", "Premier League": "Premier",
         "UEFA Champions League": "Champions", "UEFA Europa League": "Europa League", "UEFA Europa Conference League": "Conference", "UEFA Conference League": "Conference"}
UTC = dt.timezone.utc

# ---------- Sorare ----------
class ApiError(Exception): pass

def call(query, variables=None, _last=[0.0]):
    """Una crida a l'API pública, amb pausa i reintents. Si Sorare demana esperar, s'espera."""
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    head = {"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "arcade-lineups/5", **({"APIKEY": KEY} if KEY else {})}
    for attempt in range(5):
        time.sleep(max(0.0, PAUSE - (time.monotonic() - _last[0]))); _last[0] = time.monotonic()
        try:
            with urllib.request.urlopen(urllib.request.Request(URL, body, head), timeout=60) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500: raise ApiError(f"HTTP {e.code}: {e.read()[:300]!r}")
            wait = e.headers.get("Retry-After") or ""; why = f"HTTP {e.code}"
            time.sleep(min(90, int(wait) + 1 if wait.isdigit() else 8 * (attempt + 1)))
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e: why = str(e); time.sleep(5 * (attempt + 1))
    raise ApiError(f"Sorare no respon ({why})")

def too_big(res): return any("complexity" in (e.get("message") or "").lower() for e in res.get("errors") or [])

def data(res):
    if res.get("errors") and not res.get("data"): raise ApiError(json.dumps(res["errors"])[:400])
    return res["data"]

def in_batches(items, size, ask):
    """Demana els elements per lots; si Sorare diu que el lot és massa gran, el fa més petit."""
    out, i = [], 0
    while i < len(items):
        res = ask(items[i:i + size])
        if too_big(res):
            if size == 1: raise ApiError(res["errors"][0]["message"])
            size = max(1, size * 2 // 3); continue
        out.append(data(res)); i += size
    return out

def games_by_id(ids, fields, size):
    """{id: partit} amb els camps demanats."""
    ask = lambda part: call("{ football { " + " ".join(f"g{k}: game(id: {json.dumps(i)}) {{ id {fields} }}" for k, i in enumerate(part)) + " } }")
    return {g["id"].split(":")[-1]: g for d in in_batches(list(ids), size, ask) for g in d["football"].values() if g}

def players(slugs, fields, size):
    ask = lambda part: call("query P($s: [String!]) { players(slugs: $s) { ... on Player { slug " + fields + " } } }", {"s": part})
    return {p["slug"]: p for d in in_batches(list(slugs), size, ask) for p in d["players"] if p}

def squads(clubs, fields, size, first=45):
    """Tots els jugadors en actiu de cada club: {club: {name, color, picture, games, near, players}}. games: els últims partits, del més recent al més antic; near: els dos últims i els dos que venen, amb l'estat."""
    out, todo = {}, [(c, None) for c in clubs]
    while todo:
        ask = lambda part: call("{ football { " + " ".join(f'c{k}: club(slug: {json.dumps(c)}) {{ slug shortName name styleGuideColor pictureUrl latestGames(first: {BACK}) {{ nodes {{ id date statusTyped competition {{ slug }} }} }} upcomingGames(first: 2) {{ id date statusTyped }} activePlayers(first: {first}{", after: " + json.dumps(a) if a else ""}) {{ nodes {{ slug {fields} }} pageInfo {{ hasNextPage endCursor }} }} }}' for k, (c, a) in enumerate(part)) + " } }")
        res, todo = in_batches(todo, size, ask), []
        for c in (c for d in res for c in d["football"].values()):
            out.setdefault(c["slug"], dict(name=c["shortName"] or c["name"], color=c["styleGuideColor"], picture=c["pictureUrl"], games=[(g["date"], g["competition"]["slug"] in CUPS) for g in c["latestGames"]["nodes"]], near=c["latestGames"]["nodes"][:2] + c["upcomingGames"], players=[]))["players"] += c["activePlayers"]["nodes"]
            if c["activePlayers"]["pageInfo"]["hasNextPage"]: todo.append((c["slug"], c["activePlayers"]["pageInfo"]["endCursor"]))
    return out

def ts(s): return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
def over(g, now):
    """Si un partit ja s'ha acabat. Sense clau no se'n demana l'estat, i es compta que dura dues hores."""
    return g["statusTyped"] == "played" if g.get("statusTyped") else now - ts(g["date"]) > dt.timedelta(hours=2)
def arcade_day(t): return (t - dt.timedelta(hours=DAY_START_H)).date().isoformat()

# ---------- Partits ----------
def current_set():
    s = data(call("{ cardSet { currentSet(sport: FOOTBALL) { slug name lastGameDate matchdays { date } } } }"))["cardSet"]["currentSet"]
    return s and dict(slug=s["slug"], name=s["name"], last=s["lastGameDate"], days=[d["date"] for d in s["matchdays"]])

def day_games(days):
    """Partits d'aquests dies que compten a Arcade: {dia: [(id, inici, lliga)]}."""
    q = " ".join(f'd{k}: competitionGames(matchday: "{d}") {{ competition {{ displayName }} games {{ id date }} }}' for k, d in enumerate(days))
    s = data(call("{ cardSet { currentSet(sport: FOOTBALL) { " + q + " } } }"))["cardSet"]["currentSet"]
    return {d: [(g["id"].split(":")[-1], ts(g["date"]), SHORT.get(c["competition"]["displayName"], c["competition"]["displayName"])) for c in s[f"d{k}"] for g in c["games"]] for k, d in enumerate(days)}

TEAM = "{ ... on Club { slug name shortName } }"
GAME = f"""homeTeam {TEAM} awayTeam {TEAM} homeFormation {{ startingLineupAvailable }} awayFormation {{ startingLineupAvailable }}
  homeStats {{ ... on FootballTeamGameStats {{ winOddsBasisPoints drawOddsBasisPoints loseOddsBasisPoints }} }}"""

def season(cset, now):
    """Partits d'Arcade per començar de cada dia que queda de temporada: {dia: [(id, inici, lliga)]}."""
    days = [d for d in cset["days"] if d >= arcade_day(now)]; step = 7 if KEY else 2
    return {d: [g for g in l if g[1] > now] for k in range(0, len(days), step) for d, l in day_games(days[k:k + step]).items()}

def next_games(left, now):
    """Els partits dels pròxims dies, amb equips i quotes. Si no n'hi ha cap, els del primer dia que ve. left: el que torna season()."""
    last = arcade_day(now + dt.timedelta(days=DAYS)); found = []
    for part in [[d for d in left if d < last]] + [[d] for d in left if d >= last]:
        if found: break
        info = games_by_id([g for d in part for g, _, _ in left[d]], GAME, 100 if KEY else 20)
        for day in part:
            for gid, t, league in left[day]:
                g = info.get(gid)
                if not g or not (g["homeTeam"] or {}).get("slug") or not (g["awayTeam"] or {}).get("slug"): continue
                o = g["homeStats"] or {}; side = lambda k: [g[k]["slug"], g[k].get("shortName") or g[k].get("name") or "?"]
                found.append(dict(id=gid, t=t, day=day, league=league, teams=(side("homeTeam"), side("awayTeam")), xg=expected_goals(o.get("winOddsBasisPoints"), o.get("drawOddsBasisPoints"), o.get("loseOddsBasisPoints")), odds=bool(o.get("winOddsBasisPoints")),
                                  xi=[g[f]["startingLineupAvailable"] for f in ("homeFormation", "awayFormation")]))
    return sorted(found, key=lambda g: (g["t"], g["id"]))

def official(ids):
    """Onzes oficials: {id: [titulars de casa, titulars de fora]}; None si encara no ha sortit."""
    side = "{ startingLineupAvailable startingLineup { slug } }"
    pick = lambda f: [p["slug"] for row in f["startingLineup"] for p in row] if f["startingLineupAvailable"] else None
    return {i: [pick(g["homeFormation"]), pick(g["awayFormation"])] for i, g in games_by_id(ids, f"homeFormation {side} awayFormation {side}", 100 if KEY else 14).items()}

# ---------- Model ----------
BASE_XG = 1.35
ATT = {"GK": 0.0, "DEF": 2.0, "MID": 5.0, "FWD": 7.0}
DEF = {"GK": 9.0, "DEF": 7.0, "MID": 2.0, "FWD": 0.0}
SHRINK = 6                       # partits "ficticis" a la mitjana de la posició: frena les mostres curtes
BACK = 8                         # partits del club que es miren per saber qui sortirà de titular
CUPS = {"uefa-champions-league": 1, "uefa-europa-league": 2, "uefa-europa-conference-league": 2}
CUP = {"Champions": 1, "Europa League": 2, "Conference": 2}

def poisson(m, n=13):
    p = [math.exp(-m)]
    for k in range(1, n): p.append(p[-1] * m / k)
    return p

GRID = [0.2 + 0.05 * i for i in range(77)]
PMF = [poisson(m) for m in GRID]
CUM = [[sum(p[:i]) for i in range(len(p))] for p in PMF]

def expected_goals(win, draw, lose, _seen={}):
    """Gols esperats (casa, fora) que millor expliquen les quotes. Sense quotes, un partit mitjà."""
    if not (win and draw and lose): return BASE_XG, BASE_XG
    key = (win, draw, lose)
    if key not in _seen:
        t = sum(key); w, d, l = (x / t for x in key); best = (9.0, BASE_XG, BASE_XG)
        for i, a in enumerate(PMF):
            for j, b in enumerate(PMF):
                pw = sum(x * c for x, c in zip(a, CUM[j])); pd = sum(x * y for x, y in zip(a, b))
                e = (pw - w) ** 2 + (pd - d) ** 2 + (max(1 - pw - pd, 0) - l) ** 2
                if e < best[0]: best = (e, GRID[i], GRID[j])
        _seen[key] = best[1:]
    return _seen[key]

def signs(h, keeper, cup, rest):
    """Els senyals que diuen si un jugador sortirà de titular. Ho calibra eines/calibra.py amb aquesta mateixa funció.
    h: els últims 8 partits del seu club, del més recent al més antic: (minuts, o None si no hi estava convocat; si va ser titular; si era europeu).
    cup: 0 lliga, 1 Champions, 2 Europa League o Conference; rest: dies des de l'últim partit del club."""
    m, s = [x[0] or 0 for x in h], [x[1] for x in h]; fade = [.8 ** k for k in range(len(h))]
    mean = sum(a * b for a, b in zip(fade, s)) / sum(fade); like = [.85 ** k * (bool(x[2]) == (cup > 0)) for k, x in enumerate(h)]; same = (sum(a * b for a, b in zip(like, s)) + 1.5 * mean) / (sum(like) + 1.5)
    on = [x for x in m if x][:5]; tight = min(1.0, max(0.0, (7 - rest) / 4)); low = cup == 2
    return [1.0, sum(m[:3]) / 270, same, sum(s[:5]) / 5, sum(x > 0 for x in m[:5]) / 5, s[0], float(not s[0] and m[0] > 0), float(s[0] and m[0] < 60), sum(on) / len(on) / 90 if on else 0.0, float(h[0][0] is None),
            float(keeper), keeper * same, tight, tight * s[0], float(low), low * same]

def chances(h, keeper, cup, rest, ahead, cal):
    """(titular, juga) per al partit que ve (ahead = 0), el següent, etc. Com més lluny, menys pesa el que ha passat últimament."""
    if not h: return 0.0, 0.0
    x = signs(h, keeper, cup, rest); p = [1 / (1 + math.exp(-sum(a * b for a, b in zip(cal[k][min(ahead, len(cal[k]) - 1)], x)))) for k in ("start", "play")]
    return p[0], max(p)

# Els titulars habituals que tornen d'una lesió: signs() compta les baixes com si l'entrenador no els volgués, i són titulars i juguen més del que en surt.
# Amb 454 casos (titulars en el 70% o més dels partits d'abans, 3 baixes o més dels últims 8), en deia un 40% de titular i en va ser un 55%; de jugar, un 60% i un 84%.
# Els pesos: [fix, el que en deia], en logit. Provats amb partits que no havien vist: queda en un 50% i un 83%
BACK_IN = dict(start=(.99, 1.16), play=(1.62, .64), usual=.7, missed=3)

def back(past, injuries):
    """Si és un titular habitual que torna d'una lesió. past: els partits amb el club, del més recent al més antic: (hora, minuts, titular); injuries: l'historial de lesions."""
    span = [(ts(i["startDate"]) - dt.timedelta(hours=12), ts(i["expectedEndDate"]) if i.get("expectedEndDate") else None) for i in injuries if i.get("startDate")]
    out = [not m and any(a <= t and (b is None or t <= b) for a, b in span) for t, m, _ in past]
    if sum(out[:BACK]) < BACK_IN["missed"]: return False
    k = out.index(True); fit = [s for (_, _, s), o in zip(past[k:], out[k:]) if not o][:BACK]      # els d'abans de la lesió
    return len(fit) >= 3 and sum(fit) / len(fit) >= BACK_IN["usual"]

def back_in(start, play):
    """(titular, juga) d'un titular habitual que torna d'una lesió, a partir del que en diu chances()."""
    a, b = (1 / (1 + math.exp(-(w[0] + w[1] * math.log(p / (1 - p))))) for w, p in ((BACK_IN["start"], min(.99, max(.01, start))), (BACK_IN["play"], min(.99, max(.01, play)))))
    return a, max(a, b)

# ---------- Col·lecció ----------
FIELDS = ("card", "player", "name", "pos", "club", "card_set", "boost_pct")

def cards_of(user, extra="", known=None, size=100 if KEY else 42):
    """Cartes de futbol d'un usuari. extra: filtre de la consulta. known: s'atura a la primera pàgina que ja es coneix sencera."""
    nodes = "nodes { slug anyPositions cardSet { slug } skinEdition { bonus } anyPlayer { slug displayName ... on Player { activeClub { slug } } } } pageInfo { hasNextPage endCursor }"
    rows, after = [], None
    while True:
        seen = len(rows)
        res = call("query C($u: String!, $n: Int, $a: String) { user(slug: $u) { cards(first: $n, after: $a, sport: FOOTBALL" + extra + ") { " + nodes + " } } }", {"u": user.lower(), "n": size, "a": after})
        if too_big(res) and size > 1: size = max(1, size * 2 // 3); continue
        page = (data(res).get("user") or {}).get("cards")
        if page is None: raise ApiError("No trobo aquest usuari de Sorare.")
        for c in page["nodes"]:
            p = c.get("anyPlayer") or {}; bonus = (c.get("skinEdition") or {}).get("bonus") or 1.0
            rows.append(dict(zip(FIELDS, (c["slug"], p.get("slug") or "", p.get("displayName") or "", (c.get("anyPositions") or [""])[0], (p.get("activeClub") or {}).get("slug") or "", (c.get("cardSet") or {}).get("slug") or "", round(bonus * 100 - 100, 1)))))
        if not page["pageInfo"]["hasNextPage"] or known is not None and all(r["card"] in known for r in rows[seen:]): return rows
        after = page["pageInfo"]["endCursor"]

def fetch_cards(user, path, now):
    rows = sorted(cards_of(user), key=lambda r: r["card"])          # sempre en el mateix ordre: a GitHub només es veuen els canvis reals
    if not rows: raise ApiError("0 cartes: el perfil no és públic o l'usuari no és correcte.")
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n"); w.writeheader(); w.writerows(rows)
    with open("collection.date", "w") as f: f.write(now.isoformat(timespec="seconds") + "\n")
    print(f"{path}: {len(rows)} cartes, {len({r['player'] for r in rows})} jugadors")

def read(path):
    try:
        with open(path, encoding="utf-8") as f: return f.read().strip()
    except FileNotFoundError: return ""

def load_cards(path, set_slug, user="", since=""):
    """{jugador: posició, club i boost de cada unitat, de més a menys}, només amb cartes de la temporada en curs.
    El fitxer es refà un cop al dia; aquí s'hi sumen les cartes noves (Sorare les posa al principi) i se'n treuen les que ja no té."""
    with open(path, encoding="utf-8-sig") as f: rows = {r["card"]: r for r in csv.DictReader(f)}
    if user and since:
        fresh = cards_of(user, known=rows); gone = {r["card"] for r in cards_of(user, f", transferredOutAfter: {json.dumps(since)}")} - {r["card"] for r in fresh}
        print(f"Des de l'última baixada: {sum(r['card'] not in rows for r in fresh)} cartes noves, {len(gone & rows.keys())} que ja no hi són")
        rows.update((r["card"], r) for r in fresh); rows = {k: r for k, r in rows.items() if k not in gone}
    out = {}
    for r in rows.values():
        if r["card_set"] != set_slug or r["pos"] not in POS or not r["player"]: continue
        c = out.setdefault(r["player"], dict(name=r["name"], pos=POS[r["pos"]], club=r["club"], boosts=[]))
        c["boosts"].append(float(r.get("boost_pct") or 0))
    for c in out.values(): c["boosts"].sort(reverse=True)
    return out

# ---------- Dades per a l'app ----------
LIGHT = """displayName squaredPictureUrl anyPositions l40: averageScore(type: LAST_FORTY_SO5_AVERAGE_SCORE) l5: averageScore(type: LAST_FIVE_SO5_AVERAGE_SCORE)
  lastFortySo5Appearances lastFiveSo5Appearances"""
PICTURES = "https://assets.sorare.com/playerpicture/"
# Accions decisives d'un partit: el nom que tenen a l'API i el de la pàgina, que és el que fa servir Sorare al desglossament de punts
ACTS = dict(goals="goals", goalAssist="goal_assist", cleanSheet60="clean_sheet_60", penaltySave="penalty_save", assistPenaltyWon="assist_penalty_won", clearanceOffLine="clearance_off_line",
            lastManTackle="last_man_tackle", redCard="red_card", ownGoals="own_goals", penaltyConceded="penalty_conceded", errorLeadToGoal="error_lead_to_goal")
DETAIL = f"""activeInjuries {{ status expectedEndDate }} activeSuspensions {{ competition {{ displayName }} }}
  gameStats(last: 10) {{ ... on PlayerGameStats {{ minsPlayed gameStarted {" ".join(ACTS) + " anyTeam { slug }" if KEY else ""} anyGame {{ id date{" statusTyped" if KEY else ""} }} playerGameScore {{ score }} }} }}"""
SIDE = "{ ... on Club { slug shortName name } ... on NationalTeam { slug shortName country { code } } }"

def lived(d, games):
    """Els últims partits del club tal com els va viure un jugador: (minuts, o None si no hi estava convocat; titular; europeu). games: només els que ja tenen estadístiques."""
    by = {s["anyGame"]["date"]: (s["minsPlayed"], int(bool(s["gameStarted"]))) for s in d.get("gameStats") or [] if s and s.get("anyGame")}; first = min(by, default="")
    return [(*by.get(t, (None, 0)), cup) for t, cup in games if by and t >= first][:BACK]

def scores(d, pos, now):
    """Els últims 10 partits d'un jugador, amb el club o la selecció, del més recent al més antic. El que encara es juga i els que Sorare no puntua no hi surten. Tres llistes:
    les notes, [nota, titular] o 0 si no va jugar, amb un decimal tallat, sense arrodonir, perquè el color de cada nota surt del tram on cau de debò; què hi va fer: [id del partit, minuts (sense, si no hi estava convocat), acció, quantes, acció, quantes…], amb l'acció com a posició dins d'ACTS; i amb quin equip."""
    l = [s for s in d.get("gameStats") or [] if s and s.get("anyGame") and over(s["anyGame"], now) and not (s["minsPlayed"] and not s.get("playerGameScore"))]
    cut = lambda x: int(x) if x == int(x) else int(x * 10 + 1e-6) / 10
    did = lambda s: [x for k, a in enumerate(ACTS) if s.get(a) and (a != "cleanSheet60" or pos in ("GK", "DEF")) for x in (k, s[a])] if s["minsPlayed"] else []
    return ([[cut(s["playerGameScore"]["score"]), int(bool(s["gameStarted"]))] if s["minsPlayed"] else 0 for s in l],
            [[s["anyGame"]["id"].split(":")[-1], *([] if s["minsPlayed"] is None else [s["minsPlayed"]]), *did(s)] for s in l], [(s.get("anyTeam") or {}).get("slug") for s in l])

def matches(players):
    """Els partits que surten al camp e dels jugadors, [data, casa, fora, gols de casa, gols de fora]; de les seleccions, el codi del país.
    A cada jugador hi deixa la posició del partit en comptes de l'id i, a h, un 1 per cada partit a casa i un 0 per cada un a fora: així se sap qui era el rival."""
    ids = sorted({x[0] for p in players for x in p.get("e", [])}); found = games_by_id(ids, f"date homeGoals awayGoals homeTeam {SIDE} awayTeam {SIDE}", 60 if KEY else 20)
    name = lambda t: ((t or {}).get("country") or {}).get("code") or (t or {}).get("shortName") or (t or {}).get("name") or "?"
    left = sorted((i for i in ids if i in found), key=lambda i: (found[i]["date"], i), reverse=True); at = {i: k for k, i in enumerate(left)}
    for p in players:
        if "e" in p: p["h"] = "".join(str(int(x[0] in found and (found[x[0]]["homeTeam"] or {}).get("slug") == t)) for x, t in zip(p["e"], p["h"])); p["e"] = [[at.get(x[0], -1), *x[1:]] for x in p["e"]]
    return [[g["date"], name(g["homeTeam"]), name(g["awayTeam"]), g["homeGoals"], g["awayGoals"]] for g in (found[i] for i in left)]

def returning(clubs, now):
    """Dels jugadors amb moltes baixes, els titulars habituals que ja tornen d'una lesió. clubs: {jugador: el seu club}. Qui encara consta com a lesionat no hi entra."""
    got = players(sorted(clubs), "injuries { active startDate expectedEndDate } gameStats(last: 30) { ... on PlayerGameStats { minsPlayed gameStarted anyGame { date } anyTeam { slug } } }", 60 if KEY else 5); out = set()
    for who, p in got.items():
        past = sorted(((ts(s["anyGame"]["date"]), s["minsPlayed"] or 0, int(bool(s["gameStarted"]))) for s in p.get("gameStats") or [] if s and s.get("anyGame") and (s.get("anyTeam") or {}).get("slug") == clubs[who] and ts(s["anyGame"]["date"]) < now), reverse=True)
        if not any(i.get("active") for i in p.get("injuries") or []) and back(past[:24], p.get("injuries") or []): out.add(who)
    return out

def person(p, club, d, h, coming, cal, now, home=False):
    """Fitxa curta d'un jugador. a: partits i mitjana dels últims 40 i dels últims 5; j: probabilitat de sortir de titular i de jugar a cada partit que ve;
    l: els últims 5 partits del club (T titular, S suplent que surt, B banqueta, N no convocat); r, e i h: les notes, què va fer a cada partit i si era a casa, de scores() i matches(); i: lesions [dubte, fins quan]; x: competicions on està sancionat (buit: totes).
    d: les dades del detall, si s'han demanat; h: els últims partits, de lived(); coming: els partits que venen del seu club, (copa europea, dies de descans); home: si és un titular habitual que torna d'una lesió."""
    pos = POS.get((p.get("anyPositions") or [""])[0])
    if not pos: return None
    out = dict(s=p["slug"], n=p["displayName"], p=pos, c=club, a=[min(p["lastFortySo5Appearances"] or 0, 40), round(p["l40"] or 0, 1), p["lastFiveSo5Appearances"] or 0, round(p["l5"] or 0, 1)])
    if p["squaredPictureUrl"]: out["f"] = p["squaredPictureUrl"].replace(PICTURES, "")
    mins = [m for m in ((s or {}).get("minsPlayed") or 0 for s in d.get("gameStats") or []) if m > 0][:5]
    if mins: out["m"] = round(sum(mins) / len(mins), 1)            # ja no es fa servir: és per a les pàgines d'abans que encara estiguin obertes
    odds = [chances(h, pos == "GK", cup, rest, k, cal) for k, (cup, rest) in enumerate(coming)]
    out["j"] = [[round(x, 2) for x in (back_in(*o) if home else o)] for o in odds]; out["l"] = "".join("N" if m is None else "T" if s else "S" if m else "B" for m, s, _ in h[:5])
    hurt = [[int(any(w in (i.get("status") or "").lower() for w in ("doubt", "question", "probable"))), i.get("expectedEndDate")] for i in d.get("activeInjuries") or []]
    ban = [SHORT.get(c, c) for c in ((s.get("competition") or {}).get("displayName") or "" for s in d.get("activeSuspensions") or [])]
    last, did, side = scores(d, pos, now)
    if last: out["r"] = last
    if did and KEY: out["e"], out["h"] = did, side
    if hurt: out["i"] = hurt
    if ban: out["x"] = ban
    return out

def build(now, cal_path="calibration.json"):
    with open(cal_path, encoding="utf-8") as f: cal = json.load(f)
    out = dict(v=VERSION, generated=now.isoformat(timespec="seconds"), cards_at=read("collection.date") or None, set=None, pictures=PICTURES, days=[], games=[], clubs={}, players=[], params=dict(
        captain=0.5, lives=4, game_len_h=2.0, window=45, per_pos=14, xi_min=60, save_from=440, good=0.75, min=0.5, base_xg=BASE_XG, shrink=SHRINK, att=ATT, dfn=DEF, **{k: v for k, v in cal.items() if k not in ("n_rows", "fins")}))
    cset = current_set()
    if not cset: return out
    out["set"] = {k: cset[k] for k in ("slug", "name", "last")}; left = season(cset, now) if cset["last"] and ts(cset["last"]) > now else {}; games = next_games(left, now); out["days"] = [[d, len(l)] for d, l in left.items() if l]
    print(f"{cset['name']}: {len(games)} partits en {len({g['day'] for g in games})} dies" + ("" if KEY else ", sense clau"))
    if not games: return out
    ready = [g["id"] for g in games if any(g["xi"])]; xi = official(ready) if ready else {}
    out["games"] = [dict(id=g["id"], t=g["t"].isoformat().replace("+00:00", "Z"), day=g["day"], league=g["league"], h=g["teams"][0], a=g["teams"][1], xg=[round(x, 2) for x in g["xg"]], odds=int(g["odds"]), st=xi.get(g["id"], [None, None])) for g in games]
    teams = squads(sorted({t[0] for g in games for t in g["teams"]}), LIGHT + " " + DETAIL if KEY else LIGHT, 3 if KEY else 1)
    detail = {p["slug"]: p for t in teams.values() for p in t["players"]}
    if not KEY:                                                     # sense clau, el detall només dels que juguen habitualment
        detail = players(sorted(p["slug"] for t in teams.values() for p in t["players"] if p["lastFiveSo5Appearances"] or (p["lastFortySo5Appearances"] or 0) >= 15), DETAIL, 7)
    seen, wait, on = set(), {}, {s for g in out["games"] for l in g["st"] if l for s in l}
    lately = lambda p: [s for s in detail.get(p["slug"], {}).get("gameStats") or [] if s and s.get("anyGame") and over(s["anyGame"], now)][:BACK]
    missed = {p["slug"]: c for c, t in teams.items() for p in t["players"] if (p["lastFortySo5Appearances"] or 0) >= 3 and sum(not s["minsPlayed"] for s in lately(p)) >= BACK_IN["missed"] and not detail.get(p["slug"], {}).get("activeInjuries")}; home = set()
    try: home = returning(missed, now)
    except ApiError as e: print(f"Sense la correcció dels que tornen d'una lesió ({e})", file=sys.stderr)
    for club, t in sorted(teams.items()):
        done = {s["anyGame"]["date"] for p in t["players"] for s in detail.get(p["slug"], {}).get("gameStats") or [] if s and s.get("anyGame") and over(s["anyGame"], now)}; past = [g for g in t["games"] if g[0] in done]      # els que ja tenen estadístiques
        out["clubs"][club] = [t["name"], t["color"], t["picture"], past[0][0] if past else None]; coming, last = [], max((ts(d) for d in [g[0] for g in past[:1]] + [g["date"] for g in t["near"]] if ts(d) <= now), default=None)
        for g in (g for g in games if club in (g["teams"][0][0], g["teams"][1][0])): coming.append((CUP.get(g["league"], 0), (g["t"] - last).total_seconds() / 86400 if last else 7)); last = g["t"]
        for g in t["near"]:                                          # should_run() fa refer les dades quan s'acaben. Un d'acabat s'hi queda fins que n'arriben les estadístiques, 4 hores com a molt
            ago = (now - ts(g["date"])).total_seconds() / 3600
            if -24 < ago < (12 if g["statusTyped"] != "played" else 4 if g["date"] not in done else -24): wait[g["id"].split(":")[-1]] = g["date"]
        for p in t["players"]:
            if not (p["lastFortySo5Appearances"] or p["lastFiveSo5Appearances"] or p["slug"] in on): continue      # no juga mai
            d = detail.get(p["slug"], {}); q = person(p, club, d, lived(d, past), coming, cal, now, p["slug"] in home)
            if q and q["s"] not in seen: seen.add(q["s"]); out["players"].append(q)
    out["wait"] = sorted(wait.items(), key=lambda x: (x[1], x[0]))
    if KEY:
        try: out["past"], out["acts"] = matches(out["players"]), list(ACTS.values())
        except ApiError as e:                                      # només és el detall de les notes: sense això, l'app funciona igual
            print(f"Sense el detall dels últims partits ({e})", file=sys.stderr)
            for p in out["players"]: p.pop("e", None); p.pop("h", None)
    print(f"{len(out['players'])} jugadors de {len(teams)} equips, {len(detail)} amb detall, {len(home)} titulars que tornen d'una lesió; {sum(s is not None for g in out['games'] for s in g['st'])} onzes confirmats")
    return out

def mine(user, set_slug):
    """La col·lecció de l'usuari per a la pàgina: posició i boost de cada unitat."""
    cards = load_cards("collection.csv", set_slug, user, read("collection.date"))
    return dict(u=user.lower(), name=user, set=set_slug, at=dt.datetime.now(UTC).isoformat(timespec="seconds"), cards={k: [c["pos"], c["boosts"]] for k, c in sorted(cards.items())})

# ---------- Cal tornar a baixar les dades? ----------
def should_run(live, now):
    """(sí o no, motiu, si cal baixar també la col·lecció). live: el data.json publicat, o None."""
    if not live or live.get("v") != VERSION: return True, "encara no hi ha dades d'aquesta versió", False
    age = (now - ts(live["generated"])).total_seconds() / 3600; cards = (now - ts(live["cards_at"])).total_seconds() / 3600 if live.get("cards_at") else 1e9
    todo = [g for g in live["games"] if ts(g["t"]) > now]; soon = min((ts(g["t"]) for g in todo), default=None); hours = (soon - now).total_seconds() / 3600 if soon else 1e9
    near = [g for g in todo if ts(g["t"]) - now <= dt.timedelta(minutes=XI_MIN) and not all(g["st"])]
    if near:
        fresh = games_by_id([g["id"] for g in near], "homeFormation { startingLineupAvailable } awayFormation { startingLineupAvailable }", 40)
        for g in near:
            f = fresh.get(g["id"])
            if f and [f["homeFormation"]["startingLineupAvailable"], f["awayFormation"]["startingLineupAvailable"]] != [x is not None for x in g["st"]]: return True, "han sortit onzes nous", False
    late = [i for i, t in live.get("wait") or [] if dt.timedelta(minutes=PLAY_MIN) < now - ts(t) < dt.timedelta(hours=12)]
    if late and (n := sum(g["statusTyped"] == "played" for g in games_by_id(late, "statusTyped", 40).values())): return True, f"partits acabats: {n}", False
    if cards >= CARDS_H and hours > 2: return True, "toca repassar la col·lecció", True
    if age >= (MAX_AGE_H if hours < 15 else 12): return True, f"les dades tenen {age:.0f} hores", False
    return False, "res de nou", False

def read_live(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(f"{url}?t={int(time.time())}", headers={"User-Agent": "arcade-lineups/5", "Cache-Control": "no-cache"}), timeout=30) as r: return json.load(r)
    except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e: print(f"Sense dades publicades ({e})", file=sys.stderr); return None

def main():
    a, now = sys.argv[1:], ts(os.environ["ARCADE_ARA"]) if os.environ.get("ARCADE_ARA") else dt.datetime.now(UTC)      # ARCADE_ARA: per fer proves amb un dia passat
    if len(a) != 2 or a[0] not in ("cal", "cartes", "dades"): raise SystemExit(__doc__)
    if a[0] == "cal":
        run, why, cards = should_run(read_live(a[1]), now)
        print(f"calcula={'si' if run else 'no'}\ncartes={'si' if cards else 'no'}\nmotiu={why}")
    elif a[0] == "cartes": fetch_cards(a[1], "collection.csv", now)
    else:
        user, out = read("usuari.txt"), build(now); os.makedirs(f"{a[1]}/u", exist_ok=True)
        files = {f"{a[1]}/data.json": out, **({f"{a[1]}/u/{user.lower()}.json": mine(user, out["set"]["slug"])} if user and out["set"] else {})}
        for path, x in files.items():
            with open(path, "w", encoding="utf-8") as f: json.dump(x, f, ensure_ascii=False, separators=(",", ":"))
            print(f"Escrit {path}: {os.path.getsize(path) // 1024} KB")

if __name__ == "__main__":
    try: main()
    except ApiError as e: raise SystemExit(f"Error de Sorare: {e}")
