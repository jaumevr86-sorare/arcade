"""Arcade: baixa de Sorare els partits, els onzes i les dades dels teus jugadors.
Ús:
  python3 arcade.py cal ADREÇA            # cal tornar a calcular? Mira les dades publicades i si han sortit onzes nous
  python3 arcade.py cartes USUARI         # torna a baixar la col·lecció (collection.csv)
  python3 arcade.py dades docs/data.json  # partits i jugadors, per dies i tandes d'horari
Després, `node lineups.js docs/data.json` hi afegeix les alineacions. Només fa servir la llibreria estàndard de Python.
"""
import csv, datetime as dt, json, math, os, sys, time, urllib.error, urllib.request

URL = "https://api.sorare.com/graphql"
PAUSE = 3.2                      # segons entre crides: sense clau, Sorare n'accepta unes 20 per minut
VERSION = 4                      # versió del format de data.json
DAYS = 2                         # dies d'Arcade amb partits que es preparen
DAY_START_H = 7                  # un dia d'Arcade va de les 7:00 a les 7:00 UTC
WINDOW_MIN = 45                  # una tanda: partits que comencen com a molt 45 minuts després del primer (els onzes surten 1 h abans)
PER_POS = 14                     # jugadors que es miren a fons a cada tanda i posició
XI_MIN = 85                      # minuts abans d'un partit a partir dels quals es mira si ha sortit l'onze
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
    head = {"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "arcade-lineups/4"}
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

def ts(s): return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
def arcade_day(t): return (t - dt.timedelta(hours=DAY_START_H)).date().isoformat()

# ---------- Partits ----------
def current_set():
    s = data(call("{ cardSet { currentSet(sport: FOOTBALL) { slug name endDate lastGameDate matchdays { date } } } }"))["cardSet"]["currentSet"]
    return s and dict(slug=s["slug"], name=s["name"], end=s["endDate"], last=s["lastGameDate"], days=[d["date"] for d in s["matchdays"]])

def day_games(days):
    """Partits d'aquests dies que compten a Arcade: {dia: [(id, inici, lliga)]}."""
    q = " ".join(f'd{k}: competitionGames(matchday: "{d}") {{ competition {{ displayName }} games {{ id date }} }}' for k, d in enumerate(days))
    s = data(call("{ cardSet { currentSet(sport: FOOTBALL) { " + q + " } } }"))["cardSet"]["currentSet"]
    return {d: [(g["id"].split(":")[-1], ts(g["date"]), SHORT.get(c["competition"]["displayName"], c["competition"]["displayName"])) for c in s[f"d{k}"] for g in c["games"]] for k, d in enumerate(days)}

TEAM = "{ ... on Club { slug name shortName } }"
GAME = f"""homeTeam {TEAM} awayTeam {TEAM} homeFormation {{ startingLineupAvailable }} awayFormation {{ startingLineupAvailable }}
  homeStats {{ ... on FootballTeamGameStats {{ winOddsBasisPoints drawOddsBasisPoints loseOddsBasisPoints }} }}"""

def next_games(cset, clubs, now):
    """Partits dels teus equips en els pròxims dies d'Arcade amb partits, encara per començar."""
    days, found, used = [d for d in cset["days"] if d >= arcade_day(now)], [], 0
    for i in range(0, len(days), 2):
        raw = day_games(days[i:i + 2])
        info = games_by_id([g for d in raw.values() for g, t, _ in d if t > now], GAME, 20)
        for day in days[i:i + 2]:
            mine = []
            for gid, t, league in raw[day]:
                g = info.get(gid)
                if not g or not {(g["homeTeam"] or {}).get("slug"), (g["awayTeam"] or {}).get("slug")} & clubs: continue
                o = g["homeStats"] or {}; hx, ax = expected_goals(o.get("winOddsBasisPoints"), o.get("drawOddsBasisPoints"), o.get("loseOddsBasisPoints"))
                side = lambda k: ((g[k] or {}).get("slug") or "?", (g[k] or {}).get("shortName") or (g[k] or {}).get("name") or "?")
                mine.append(dict(id=gid, t=t, day=day, league=league, teams=(side("homeTeam"), side("awayTeam")), xg=(hx, ax),
                                 xi=[g[f]["startingLineupAvailable"] for f in ("homeFormation", "awayFormation")]))
            if mine and used < DAYS: found += mine; used += 1
        if used >= DAYS: break
    return sorted(found, key=lambda g: (g["t"], g["id"]))

def official(ids):
    """Onzes oficials: {id: [titulars de casa, titulars de fora]}; None si encara no ha sortit."""
    side = "{ startingLineupAvailable startingLineup { slug } }"
    pick = lambda f: {p["slug"] for row in f["startingLineup"] for p in row} if f["startingLineupAvailable"] else None
    return {i: [pick(g["homeFormation"]), pick(g["awayFormation"])] for i, g in games_by_id(ids, f"homeFormation {side} awayFormation {side}", 14).items()}

def windows(games):
    """Agrupa els partits d'un dia en tandes: els que comencen com a molt WINDOW_MIN minuts després del primer."""
    out = []
    for g in games:
        if out and g["day"] == out[-1][0]["day"] and g["t"] - out[-1][0]["t"] <= dt.timedelta(minutes=WINDOW_MIN): out[-1].append(g)
        else: out.append([g])
    return out

# ---------- Model ----------
BASE_XG = 1.35
ATT = {"GK": 0.0, "DEF": 2.0, "MID": 5.0, "FWD": 7.0}
DEF = {"GK": 9.0, "DEF": 7.0, "MID": 2.0, "FWD": 0.0}
SHRINK = 6                       # partits "ficticis" a la mitjana de la posició: frena les mostres curtes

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

def points(pos, avg, xg, mins, cal, w):
    """Punts esperats si juga: nivell dels últims 40 partits, últims 5, rival i minuts habituals. xg: gols esperats (propis, rebuts)."""
    prior = cal["prior"][pos]; n40, a40, n5, a5 = avg
    level = (n40 * a40 + SHRINK * prior) / (n40 + SHRINK)
    adj = ATT[pos] * (xg[0] - BASE_XG) - DEF[pos] * (xg[1] - BASE_XG)
    x = (1.0, level - prior, (a5 - level) * n5 / 5 if n5 else 0.0, adj, (mins - 75) / 15 if mins is not None else 0.0)
    return min(95.0, max(5.0, prior + sum(a * b for a, b in zip(w, x))))

def availability(p, t, league):
    """(factor, text) per lesions actives i sancions a la mateixa competició."""
    for s in p.get("activeSuspensions") or []:
        c = (s.get("competition") or {}).get("displayName"); c = c and SHORT.get(c, c)
        if not c or c == league: return 0.0, "Sancionat"
    for i in p.get("activeInjuries") or []:
        end = i.get("expectedEndDate")
        if end and ts(end if "T" in end else end + "T00:00:00Z") < t: continue
        doubt = any(w in (i.get("status") or "").lower() for w in ("doubt", "question", "probable"))
        return (0.5 if doubt else 0.0), "Dubte per lesió" if doubt else "Lesionat"
    return 1.0, ""

# ---------- Col·lecció ----------
FIELDS = ("card", "player", "name", "pos", "club", "card_set", "boost_pct")

def cards_of(user, extra="", known=None, size=42):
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
AVERAGES = """activeClub { slug } l40: averageScore(type: LAST_FORTY_SO5_AVERAGE_SCORE) l5: averageScore(type: LAST_FIVE_SO5_AVERAGE_SCORE)
  lastFortySo5Appearances lastFiveSo5Appearances"""
CARD = """displayName squaredPictureUrl nextClassicFixturePlayingStatusOdds { starterOddsBasisPoints substituteOddsBasisPoints }
  activeInjuries { status expectedEndDate } activeSuspensions { competition { displayName } } gameStats(last: 8) { ... on PlayerGameStats { minsPlayed } }"""

def build(now, cards_path="collection.csv", cal_path="calibration.json"):
    with open(cal_path, encoding="utf-8") as f: cal = json.load(f)
    out = dict(v=VERSION, generated=now.isoformat(timespec="seconds"), set=None, params=dict(
        captain=0.5, game_len_h=2.0, lives=4, save_from=440, good=0.75, min=0.5, xi_min=60, **{k: cal[k] for k in ("resid", "resid_xi", "spread", "spread_xi", "rho_back", "rho_front", "rho_cross", "rho_opp")}), games=[], players=[], slates=[])
    cset = current_set()
    if not cset: return out
    cards = load_cards(cards_path, cset["slug"], read("usuari.txt"), read("collection.date")); clubs = {c["club"] for c in cards.values()}
    out["cards_at"] = read("collection.date") or None; out["set"] = {k: cset[k] for k in ("slug", "name", "end", "last")}; out["cards"] = dict(total=sum(len(c["boosts"]) for c in cards.values()), players=len(cards))
    games = next_games(cset, clubs, now) if ts(cset["end"]) > now else []
    print(f"{cset['name']}: {out['cards']['total']} cartes de {len(cards)} jugadors; {len(games)} partits dels teus equips en {len({g['day'] for g in games})} dies")
    if not games: return out
    ready = [g["id"] for g in games if any(g["xi"])]; xi = official(ready) if ready else {}
    where = {}                                                     # club -> els seus partits, el primer primer
    for k, g in enumerate(games):
        for side in (0, 1): where.setdefault(g["teams"][side][0], []).append((k, side))
    starters = {(k, side): (xi.get(g["id"]) or [None, None])[side] for k, g in enumerate(games) for side in (0, 1)}
    base = players(sorted(s for s, c in cards.items() if c["club"] in where), AVERAGES, 70)

    # Primera passada: tots els jugadors amb partit, amb les mitjanes. off: els que no jugaran, per avisar si ja els havies fet servir
    pool, off = {}, {}
    for slug, p in base.items():
        pos = cards[slug]["pos"]; avg = (min(p["lastFortySo5Appearances"] or 0, 40), p["l40"] or 0, p["lastFiveSo5Appearances"] or 0, p["l5"] or 0)
        for n, (k, side) in enumerate(where.get((p["activeClub"] or {}).get("slug"), [])):
            sure = starters[k, side]
            if sure is not None and slug not in sure: off[slug, k] = "no surt a l'onze"; continue
            xg = games[k]["xg"]; pool[slug, k] = dict(side=side, avg=avg, xg=(xg[side], xg[1 - side]), xi=sure is not None, first=n == 0)
            play = 1.0 if sure is not None else cal["p_play"][min(avg[2], 5)]
            pool[slug, k]["rough"] = play * points(pos, avg, pool[slug, k]["xg"], None, cal, cal["w_xi" if sure is not None else "w"]) * (1 + cards[slug]["boosts"][0] / 100)

    # Segona passada: fitxa dels millors de cada tanda i posició. Si algun és baixa, entra el següent
    at, slates, full = {g["id"]: k for k, g in enumerate(games)}, windows(games), {}
    chosen = {}
    for _ in range(4):
        need = set()
        for w, slate in enumerate(slates):
            ks = {at[g["id"]] for g in slate}
            for pos in ("GK", "DEF", "MID", "FWD"):
                order = sorted((key for key in pool if key[1] in ks and cards[key[0]]["pos"] == pos), key=lambda key: (-pool[key]["rough"], key))
                ok = [key for key in order if key[0] not in full or pool[key]["xi"] or availability(full[key[0]], games[key[1]]["t"], games[key[1]]["league"])[0] > 0][:PER_POS]
                chosen[w, pos] = ok; need |= {key[0] for key in ok if key[0] not in full}
        if not need: break
        full.update(players(sorted(need), CARD, 18))

    index = {}
    def add(key):
        slug, k = key; a, c, g = pool[key], cards[slug], games[k]; p = full.get(slug)
        if not p: return None
        if key not in index:
            mins = [m for m in ((s or {}).get("minsPlayed") or 0 for s in p["gameStats"] or []) if m > 0][:5]; mins = sum(mins) / len(mins) if mins else None
            odds = p["nextClassicFixturePlayingStatusOdds"] if a["first"] else None
            play = (odds["starterOddsBasisPoints"] + odds["substituteOddsBasisPoints"]) / 1e4 if odds else cal["p_play"][min(a["avg"][2], 5)]
            f, why = (1.0, "") if a["xi"] else availability(p, g["t"], g["league"])
            index[key] = len(out["players"])
            out["players"].append(dict(s=slug, n=p["displayName"], p=c["pos"], b=c["boosts"][:4], g=k, h=1 - a["side"], xi=int(a["xi"]), pp=round(1.0 if a["xi"] else min(1.0, play) * f, 3), av=why, pic=p["squaredPictureUrl"] or "",
                                       mu=round(points(c["pos"], a["avg"], a["xg"], mins, cal, cal["w"]), 2), mx=round(points(c["pos"], a["avg"], a["xg"], mins, cal, cal["w_xi"]), 2)))
        return index[key]
    out["games"] = [dict(id=g["id"], t=g["t"].isoformat().replace("+00:00", "Z"), day=g["day"], league=g["league"], h=list(g["teams"][0]), a=list(g["teams"][1]), xi=[starters[k, 0] is not None, starters[k, 1] is not None]) for k, g in enumerate(games)]
    by_day = {}
    for w, slate in enumerate(slates):
        pl = [i for pos in ("GK", "DEF", "MID", "FWD") for i in map(add, chosen[w, pos]) if i is not None]
        out["slates"].append(dict(id=out["games"][at[slate[0]["id"]]]["t"], day=slate[0]["day"], kind="tanda", games=[at[g["id"]] for g in slate], pl=pl)); by_day.setdefault(slate[0]["day"], []).append(out["slates"][-1])
    for day, l in by_day.items():                                   # tot el dia, per si no pots entrar a l'app abans de cada partit
        if len(l) < 2: continue
        value = lambda i: -out["players"][i]["pp"] * (out["players"][i]["mx"] if out["players"][i]["xi"] else out["players"][i]["mu"]) * (1 + out["players"][i]["b"][0] / 100)
        pl = [i for pos in ("GK", "DEF", "MID", "FWD") for i in sorted((i for s in l for i in s["pl"] if out["players"][i]["p"] == pos), key=value)[:PER_POS]]
        out["slates"].append(dict(id="dia-" + day, day=day, kind="dia", games=[k for s in l for k in s["games"]], pl=pl))
    off.update({(slug, k): "està sancionat" if why == "Sancionat" else "està lesionat" for slug, k in pool if slug in full and not pool[slug, k]["xi"] for f, why in [availability(full[slug], games[k]["t"], games[k]["league"])] if f == 0})
    out["off"] = [[slug, k, why] for (slug, k), why in off.items()]
    print(f"{len(slates)} tandes, {len(out['players'])} jugadors, {sum(p['xi'] for p in out['players'])} titulars confirmats")
    return out

# ---------- Cal tornar a calcular? ----------
def should_run(live, now):
    """(sí o no, motiu, si cal baixar també la col·lecció). live: el data.json publicat, o None."""
    if not live or live.get("v") != VERSION: return True, "encara no hi ha dades d'aquesta versió", False
    age = (now - ts(live["generated"])).total_seconds() / 3600; cards = (now - ts(live["cards_at"])).total_seconds() / 3600 if live.get("cards_at") else 1e9
    todo = [g for g in live["games"] if ts(g["t"]) > now]; soon = min((ts(g["t"]) for g in todo), default=None); hours = (soon - now).total_seconds() / 3600 if soon else 1e9
    near = [g for g in todo if ts(g["t"]) - now <= dt.timedelta(minutes=XI_MIN) and not all(g["xi"])]
    if near:
        fresh = games_by_id([g["id"] for g in near], "homeFormation { startingLineupAvailable } awayFormation { startingLineupAvailable }", 40)
        for g in near:
            f = fresh.get(g["id"])
            if f and [f["homeFormation"]["startingLineupAvailable"], f["awayFormation"]["startingLineupAvailable"]] != g["xi"]: return True, "han sortit onzes nous", False
    if cards >= CARDS_H and hours > 2: return True, "toca repassar la col·lecció", True
    if any(ts(g["t"]) <= now for g in live["games"]) and age > 0.5: return True, "ja ha començat una tanda", False
    if age >= (MAX_AGE_H if hours < 15 else 12): return True, f"les dades tenen {age:.0f} hores", False
    return False, "res de nou", False

def read_live(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(f"{url}?t={int(time.time())}", headers={"User-Agent": "arcade-lineups/4", "Cache-Control": "no-cache"}), timeout=30) as r: return json.load(r)
    except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e: print(f"Sense dades publicades ({e})", file=sys.stderr); return None

def main():
    a, now = sys.argv[1:], ts(os.environ["ARCADE_ARA"]) if os.environ.get("ARCADE_ARA") else dt.datetime.now(UTC)      # ARCADE_ARA: per fer proves amb un dia passat
    if len(a) != 2 or a[0] not in ("cal", "cartes", "dades"): raise SystemExit(__doc__)
    if a[0] == "cal":
        run, why, cards = should_run(read_live(a[1]), now)
        print(f"calcula={'si' if run else 'no'}\ncartes={'si' if cards else 'no'}\nmotiu={why}")
    elif a[0] == "cartes": fetch_cards(a[1], "collection.csv", now)
    else:
        out = build(now)
        os.makedirs(os.path.dirname(a[1]) or ".", exist_ok=True)
        with open(a[1], "w", encoding="utf-8") as f: json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        print(f"Escrit {a[1]}")

if __name__ == "__main__":
    try: main()
    except ApiError as e: raise SystemExit(f"Error de Sorare: {e}")
