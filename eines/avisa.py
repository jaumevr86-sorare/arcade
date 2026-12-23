"""Mentre poden sortir onzes, demana cada minut al servidor que els miri i avisi qui calgui. L'horari de GitHub arriba sovint tard: per això, si falta poc, s'espera.
Ús:  python avisa.py [minuts com a molt]
"""
import json, sys, time, urllib.error, urllib.request
from datetime import datetime

PAGE, SERVER = "https://jaumevr86-sorare.github.io/arcade/data.json", "https://arcade-alpha-eight.vercel.app/api/avisa"
BEFORE, WAIT = 78 * 60, 100 * 60          # segons abans del partit que es comença a mirar, i com a molt quant s'espera que hi arribi l'hora

def read(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "arcade-lineups/5"}), timeout=60) as r: return json.load(r)

def main(limit):
    end, games, at, last, wrong = time.time() + limit * 60, [], 0, None, 0
    while time.time() < end:
        now = time.time()
        if now - at > 1200:
            try: games, at = [datetime.fromisoformat(g["t"].replace("Z", "+00:00")).timestamp() for g in read(f"{PAGE}?t={int(now)}")["games"]], now
            except Exception as e: print("No es poden llegir els partits:", e); at = now - 1140
        left = min((t - now for t in games if t > now), default=None)
        if left is None and games or left is not None and left > BEFORE + WAIT: print("Cap partit a prop"); return 0
        if left is None or left > BEFORE: time.sleep(min(300, max(20, (left or 0) - BEFORE))); continue
        try:
            r = read(f"{SERVER}?t={int(now)}"); wrong = 0
            if r != last: print(time.strftime("%H:%M"), r, flush=True)
            last = r
        except urllib.error.HTTPError as e:
            if e.code == 501: print("Encara no hi ha base de dades: no hi ha res a fer"); return 0
            wrong += 1; print(time.strftime("%H:%M"), "el servidor respon", e.code, flush=True)
        except Exception as e: wrong += 1; print(time.strftime("%H:%M"), "el servidor no respon:", e, flush=True)
        if wrong >= 20: return 1
        time.sleep(max(1, 60 - (time.time() - now)))
    return 0

if __name__ == "__main__": sys.exit(main(float(sys.argv[1]) if len(sys.argv) > 1 else 330))
