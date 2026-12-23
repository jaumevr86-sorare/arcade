// El que comparteixen les funcions del servidor (Vercel): crides a l'API de Sorare amb la clau, permisos i límits.
// La clau és a Vercel (Settings, Environment Variables, SORARE_KEY) i no surt mai d'aquí.
const KEY = (process.env.SORARE_KEY || "").trim(), PAGE = "https://jaumevr86-sorare.github.io";
export const SIZE = KEY ? 100 : 40, HAS_KEY = !!KEY;      // cartes per crida: sense clau, Sorare en deixa demanar poques
export class Problem extends Error { constructor(code, text) { super(text); this.code = code; } }

const wait = ms => new Promise(ok => setTimeout(ok, ms));
export async function ask(query, variables = {}) {
  for (let n = 0; ; n++) {
    const r = await fetch("https://api.sorare.com/graphql", {
      method: "POST", body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(20000),
      headers: { "content-type": "application/json", accept: "application/json", "user-agent": "arcade-lineups/5", ...(KEY && { APIKEY: KEY }) }
    }).catch(() => null);
    if (r && r.ok) {
      const d = await r.json(); if (d.data) return d.data;
      throw new Problem(502, "Sorare: " + (d.errors?.[0]?.message || "sense dades").slice(0, 200));
    }
    if (r && r.status < 500 && r.status !== 429) throw new Problem(502, `Sorare respon ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const s = Number(r?.headers.get("retry-after")) || 0; if (n >= 3 || s > 15) throw new Problem(503, "Sorare va saturat; torna-hi d'aquí a un minut");
    await wait(s ? s * 1000 + 200 : 600 * 2 ** n);
  }
}

// Cada adreça d'internet pot fer 200 peticions per minut, per no gastar la clau si algú n'abusa
const seen = new Map();
function tooMany(ip) {
  const m = Math.floor(Date.now() / 6e4), k = ip + "|" + m; seen.set(k, (seen.get(k) || 0) + 1);
  if (seen.size > 5000) for (const x of seen.keys()) if (!x.endsWith("|" + m)) seen.delete(x);
  return seen.get(k) > 200;
}
// El cos d'una petició: text amb JSON a dins, perquè el navegador no hagi de demanar permís abans d'enviar-lo
async function body(req, max = 5e5) {
  let t = req.body; if (t === undefined) { t = ""; for await (const c of req) { t += c; if (t.length > max) break; } } if (Buffer.isBuffer(t)) t = t.toString(); if (typeof t !== "string") t = JSON.stringify(t);
  if (t.length > max) throw new Problem(413, "Massa dades"); try { return JSON.parse(t); } catch (e) { throw new Problem(400, "Petició incorrecta"); }
}
// Embolcall de cada funció: només per a la nostra pàgina, i sempre respon en JSON. Totes llegeixen; només les que tenen write reben dades
export const route = (work, cache, write = false) => async (req, res) => {
  const from = req.headers.origin; res.setHeader("access-control-allow-origin", from && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from) ? from : PAGE); res.setHeader("vary", "origin");
  try {
    if (req.method !== (write ? "POST" : "GET")) throw new Problem(405, write ? "Cal enviar dades" : "Només es pot llegir");
    if (tooMany(String(req.headers["x-forwarded-for"] || "").split(",")[0])) throw new Problem(429, "Massa peticions; espera un minut");
    const out = await work(write ? await body(req) : Object.fromEntries(new URL(req.url, "http://x").searchParams), String(req.headers["x-forwarded-for"] || "").split(",")[0].trim());
    res.setHeader("cache-control", cache ? `public, max-age=0, s-maxage=${cache}, stale-while-revalidate=${cache * 2}` : "no-store"); res.statusCode = 200; res.setHeader("content-type", "application/json; charset=utf-8"); res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = e.code >= 400 ? e.code : 500; res.setHeader("cache-control", "no-store"); res.setHeader("content-type", "application/json; charset=utf-8"); res.end(JSON.stringify({ error: e instanceof Problem ? e.message : "Error del servidor" })); if (!(e instanceof Problem)) console.error(e);
  }
};
export const list = (text, max, form) => { const l = [...new Set(String(text || "").split(",").filter(Boolean))]; if (!l.length || l.length > max || !l.every(x => form.test(x))) throw new Problem(400, "Petició incorrecta"); return l; };
export const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/, UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
