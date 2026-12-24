// Comprova que cada text de la pàgina té traducció, i que cap traducció no perd els {0}:  node eines/textos.js
const fs = require("fs"), D = __dirname + "/../docs/", src = fs.readFileSync(D + "app.js", "utf8"), html = fs.readFileSync(D + "index.html", "utf8"), eng = fs.readFileSync(D + "engine.js", "utf8"); global.window = {}; eval(fs.readFileSync(D + "text.js", "utf8"));
const T = window.ARCADE_TEXT, keys = new Set(), core = k => /^\s*([^]*?)\s*$/.exec(k)[1];
// Llegeix cada tr`…`, també els que n'hi ha a dins d'un altre
function read(i) { let k = "", n = 0; for (; src[i] !== "`"; i++) { if (src[i] === "\\") { k += JSON.parse(`"${src[i + 1] === "u" ? src.slice(i, i + 6) : src[i + 1]}"`); i += src[i + 1] === "u" ? 5 : 1; } else if (src[i] === "$" && src[i + 1] === "{") { i = skip(i + 2); k += `{${n++}}`; } else k += src[i]; } keys.add(core(k)); return i; }
function skip(i) { for (let d = 1; ; i++) { const c = src[i]; if (c === "{") d++; else if (c === "}" && !--d) return i; else if (c === '"' || c === "'") { for (const q = c; src[++i] !== q;) if (src[i] === "\\") i++; } else if (c === "`") { for (i++; src[i] !== "`"; i++) if (src[i] === "\\") i++; else if (src[i] === "$" && src[i + 1] === "{") i = skip(i + 2); } } }
for (const m of src.matchAll(/\btr`/g)) read(m.index + 3);
for (const m of html.slice(html.indexOf("<body>")).matchAll(/aria-label="([^"]+)"|>([^<>]*[a-zà-ú]{2}[^<>]*)</gi)) keys.add(core(m[1] || m[2])); for (const m of eng.matchAll(/"([A-Za-zà-ú' ]*(?:onze|lesió|esionat|ancionat))"/g)) keys.add(m[1]); keys.delete("Big Chance");
let bad = 0; const say = (...x) => { bad++; console.log(...x); }, holes = s => (s.match(/\{\d\}/g) || []).sort().join();
for (const l in T) { for (const k of keys) if (T[l][k] === undefined) say(l, "falta:", k); for (const k in T[l]) { if (!keys.has(k)) say(l, "sobra:", k); else if (T[l][k] === undefined || holes(k) !== holes(T[l][k])) say(l, "no quadra:", k); } }
console.log(keys.size, "textos,", bad, "problemes"); process.exit(bad ? 1 : 0);
