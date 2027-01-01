// Pantalla de l'app. Els números surten d'engine.js; les dades, de data.json (GitHub) i del servidor (cartes, onzes i fitxes).
"use strict";
{
const A = window.Arcade, { POS, LEVELS } = A, MIN = 6e4, HOUR = 36e5, DAY = 864e5, LIVES = 4;
const API = window.ARCADE_API || "https://arcade-alpha-eight.vercel.app/api/", VER = document.currentScript.src.split("?")[1], ver = VER ? "?" + VER : "";
// ---------- Idioma ----------
// Els textos s'escriuen aquí en català, amb tr davant, i les traduccions són a text.js. El que va darrere de ¦ només distingeix dos textos iguals que es tradueixen diferent.
// «arcade5-idioma»: el que s'ha triat a mà, o "auto": el primer idioma del dispositiu que tinguem i, si no n'hi ha cap, anglès. Qui ja feia servir l'app abans que n'hi hagués la continua veient en català
const TONGUES = { ca: "Català", es: "Español", en: "English", fr: "Français" }, LANG = (() => {
  let v = null, old = false; try { v = JSON.parse(localStorage.getItem("arcade5-idioma")); old = !!(JSON.parse(localStorage.getItem("arcade5")) || {}).user; if (!v) localStorage.setItem("arcade5-idioma", JSON.stringify(v = old ? "ca" : "auto")); } catch (e) {}
  return TONGUES[v] ? v : (navigator.languages || [navigator.language || ""]).map(x => String(x).slice(0, 2).toLowerCase()).find(x => TONGUES[x]) || "en";
})(), LOC = { ca: "ca-ES", es: "es-ES", en: "en-GB", fr: "fr-FR" }[LANG], WORDS = LANG === "ca" ? null : window.ARCADE_TEXT[LANG];
const trs = (k, v = []) => { const [, a, core, z] = /^(\s*)([^]*?)(\s*)$/.exec(k), w = WORDS && WORDS[core]; return a + (w ?? core.replace(/¦.*$/, "")).replace(/\{(\d)\}/g, (_, i) => v[i] ?? "") + z; };      // d'una cadena que ja ve feta, com els motius del motor
const elide = s => s.replace(/jusqu'à (?=à |aujourd)/g, "jusqu'").replace(/\bde (?=aujourd|[AÀEÉIOU][\wà-ÿ])/g, "d'");      // francès: «jusqu'à 17:15», «d'aujourd'hui», «d'Everton»
const tr = (l, ...v) => { const s = trs(l.reduce((a, x, i) => a + "{" + (i - 1) + "}" + x), v); return LANG === "fr" ? elide(s) : s; };
document.documentElement.lang = LANG;
if (WORDS) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeType === 3) { if (n.nodeValue.trim() && !n.parentElement.closest("script")) n.nodeValue = trs(n.nodeValue); } else if (n.hasAttribute("aria-label")) n.setAttribute("aria-label", trs(n.getAttribute("aria-label"))); }
const ONE = { GK: tr`Porter`, DEF: tr`Defensa`, MID: tr`Mig`, FWD: tr`Davanter`, EX: tr`5è home` }, MANY = { GK: tr`Porters`, DEF: tr`Defenses`, MID: tr`Migs`, FWD: tr`Davanters`, EX: tr`5è home` }, ORDER = ["GK", "DEF", "MID", "FWD", "EX"];
const $ = id => document.getElementById(id), app = $("app"), dlg = $("dlg"), sh = dlg.firstElementChild;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = x => x > 0 && x < .01 ? "<1%" : x > .99 && x < 1 ? ">99%" : Math.round(x * 100) + "%";
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1), clip = (x, a, b) => Math.min(b, Math.max(a, x)), join = l => l.join(", ").replace(/, ([^,]*)$/, { ca: " i $1", es: " y $1", en: " and $1", fr: " et $1" }[LANG]).replace(/ y (?=h?i(?![aeo]))/i, LANG === "es" ? " e " : "$&"), sum = l => l.reduce((a, b) => a + b, 0);
const local = (t, o) => new Date(t).toLocaleString(LOC, o), hour = t => local(t, { hour: "2-digit", minute: "2-digit" }), ymd = t => local(t, { year: "numeric", month: "2-digit", day: "2-digit" });
const TODAY = tr`avui`, near = t => ymd(t) === ymd(Date.now()) ? TODAY : ymd(t) === ymd(Date.now() + DAY) ? tr`demà` : "", wd = t => local(t, { weekday: "short" }), dayShort = t => near(t) || `${wd(t)} ${local(t, { day: "numeric" })}`;
const one_ = t => /^0?1:/.test(hour(t)), at = t => one_(t) ? tr`a la ${hour(t)}` : tr`a les ${hour(t)}`, dels = t => one_(t) ? tr`de la ${hour(t)}` : tr`de les ${hour(t)}`, dayLong = t => near(t) || local(t, { weekday: "long" }) + " " + local(t, { day: "numeric" }), when = t => `${dayLong(t)} ${at(t)}`;
const YEARS = "2026" + (new Date().getFullYear() > 2026 ? "–" + new Date().getFullYear() : ""), BY = `<p class="by">© ${YEARS} Jaumevr86. <span>${tr`Creador i desenvolupador de l'app.`}</span></p>`;
// Peu de totes les pantalles. El que porta «wide» només surt on hi ha lloc
const since_ = t => ymd(t) === ymd(Date.now()) ? dels(t) : ymd(t) === ymd(Date.now() - DAY) ? tr`d'ahir, ${hour(t)}` : tr`del ${local(t, { day: "numeric", month: "numeric" })}, ${hour(t)}`;
const foot = () => `<span>© ${YEARS} Jaumevr86</span><span class="wide">${tr`Creador i desenvolupador de l'app`}</span><span class="wide">${tr`Sense relació amb Sorare`}</span>${D ? `<span class="fresh">${tr`Dades ${since_(D.generated)}`}</span>` : ""}<button data-about>${tr`Sobre l'app`}</button>`;
const footer = () => { const el = $("foot"), h = foot(); if (el.html !== h) el.innerHTML = el.html = h; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
// D: dades de GitHub; MY: cartes de l'usuari; LIVE: onzes acabats de sortir; SQ i P: jugadors de l'usuari a cada partit; E: motor
// R: alineacions de les franges triades; T4: els quatre botons; cur: quin es veu; pick: el jugador que s'està canviant
let alarm = null, focus = null;             // alineació enviada que ha perdut algú, i alineació on s'ha d'anar quan estigui calculada
let D, MY, LIVE = {}, SQ, E, P = [], AT = new Map(), SEL = [], R = null, T4 = [], cur = 0, pick = null, asked = 0, liveAt = 0, scoredAt = 0, amendedAt = 0, owned = 1;      // owned: quina part dels titulars té l'usuari
// only: les hores marcades (id de cada franja de partits); buit, totes les del primer dia que se'n juguen
// plans[nivell][k]: el que has tocat o enviat de cada alineació; live: enviades que ja han començat; out: jugadors que no vols
// log: com han acabat les enviades, de la més nova a la més antiga; news: les que encara no has vist; fell: el nivell on has perdut les quatre vides, fins que tornes a enviar
const state = { user: "", target: 0, lives: LIVES, only: [], out: {}, plans: {}, live: [], log: [], news: [], fell: 0, sig: "" }, save = () => { store.set("arcade5", state); changed(); };
let film = null, feat = null;      // vegeu «Moments»

// ---------- Noms i colors ----------
const BRIEF = { "Athletic Club": "Athletic", "Atlético Madrid": "Atlético", "Celta de Vigo": "Celta", "Deportivo Alavés": "Alavés", "Deportivo La Coruña": "Deportivo", "Racing Santander": "Racing", "Rayo Vallecano": "Rayo", "Real Betis": "Betis", "Real Madrid": "R. Madrid", "Real Sociedad": "R. Sociedad",
  "Brighton & Hove Albion": "Brighton", "Crystal Palace": "C. Palace", "Manchester City": "Man. City", "Manchester United": "Man. Utd", "Newcastle United": "Newcastle", "Nottingham Forest": "Forest", "Tottenham Hotspur": "Tottenham",
  "Bayer Leverkusen": "Leverkusen", "Bayern München": "Bayern", "Borussia Dortmund": "Dortmund", "Borussia M'gladbach": "M'gladbach", "Eintracht Frankfurt": "Eintracht", "Hamburger SV": "Hamburg", "Werder Bremen": "Werder", "Olympique Lyonnais": "Lyon", "Olympique Marseille": "Marseille", "Angers SCO": "Angers" };
const brief = n => BRIEF[n] || String(n || "").replace(/^AFC | (City|Town|United)$/g, "");
const NICK = { "Alisson Becker": "Alisson", "Gabriel Magalhães": "Gabriel", "Gabriel Jesus": "Gabriel Jesus", "Igor Jesus": "Igor Jesus", "João Pedro": "João Pedro" };
const short = p => { if (NICK[p.n]) return NICK[p.n]; const w = p.n.split(" ").slice(1).join(" "); return !w || /^(jr\.?|j[uú]nior|filho|neto)$/i.test(w) ? p.n : w; };
// Color del fum de cada club. El del club, tret que sigui massa clar o massa fosc
const GLOW = { "aston-villa": "#b02a5f", "nottingham-forest": "#dd1c2a", "paris-paris": "#3b6ff0", tottenham: "#4267d6", fulham: "#c8102e", newcastle: "#3aa0d8", angers: "#b8953f", "valencia-": "#e8801f", villarreal: "#f3d01e", "real-madrid": "#e3a81c", "deportivo-la-coruna": "#2c6fd6", "le-havre": "#4f9fe0", psg: "#3159c9", juventus: "#c9a24a" }, glows = {};
const glow = club => glows[club] ||= (() => {
  const k = Object.keys(GLOW).find(k => String(club).startsWith(k)); if (k) return GLOW[k];
  const c = D && D.clubs[club] && D.clubs[club][1] || "", m = /^#?([\da-f]{6})$/i.exec(c); if (!m) return "#5b7cff";
  const v = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)), l = .3 * v[0] + .59 * v[1] + .11 * v[2]; if (l > 208) return "#8fb4e8"; if (l < 12) return "#5b7cff";
  const f = l < 66 ? 66 / l : 1; return "#" + v.map(x => Math.round(Math.min(255, x * f + (f > 1 ? 14 : 0))).toString(16).padStart(2, "0")).join("");
})();

// ---------- Fotos i fum ----------
const NOBODY = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><path fill="#4a4a5a" d="M160 20c35 0 56 27 56 62s-22 70-56 70-56-35-56-70 21-62 56-62zM20 320c0-84 48-138 140-138s140 54 140 138z"/></svg>');
// Foto oficial de Sorare, sense retocar. Si la petita no carrega es prova la sencera
function photo(img, f, w) {
  const u = f ? (D ? D.pictures : "https://assets.sorare.com/playerpicture/") + f : "", tries = u ? [u.replace("sorare.com/", "sorare.com/image-resize/") + "?width=" + w, u, NOBODY] : [NOBODY];
  img.onerror = () => { if (tries.length) img.src = tries.shift(); }; img.src = tries.shift();
}
const pic = (p, w = 320) => `<img alt="" decoding="async" referrerpolicy="no-referrer" data-f="${esc(p.f || "")}" data-w="${w}">`, load = root => root.querySelectorAll("img[data-f]").forEach(i => { photo(i, i.dataset.f, i.dataset.w); delete i.dataset.f; });
// Fum d'estadi en moviment del color del club, fet amb la targeta gràfica a poca resolució; si no es pot, una imatge fixa tenyida
const fumImg = new Image(); fumImg.src = "fum.webp";
const fums = {}, fum = c => fums[c] ||= (() => {
  const v = document.createElement("canvas"); v.width = 230; v.height = 350; const x = v.getContext("2d"); x.fillStyle = c; x.fillRect(0, 0, 230, 350); if (!fumImg.naturalWidth) { fumImg.addEventListener("load", () => delete fums[c], { once: true }); return `linear-gradient(${c},#000)`; }
  x.globalCompositeOperation = "multiply"; x.drawImage(fumImg, 0, 0, 230, 350); x.globalCompositeOperation = "screen"; x.globalAlpha = .3; x.drawImage(fumImg, 0, 0, 230, 350); return `url(${v.toDataURL("image/jpeg", .8)})`;
})();
const smoke = (() => {
  const cv = $("smoke"), gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  let col = [.2, .2, .25], to = col, burst = 0, side = 0, last = 0, u;
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform vec3 c;uniform float t,b,x;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float m(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+9.;a*=.5;}return s;}
float ray(vec2 u,vec2 l,vec2 d,float w){vec2 v=u-l;return smoothstep(w,1.,dot(normalize(v),normalize(d)))*(1.-smoothstep(.1,1.35,length(v)));}
void main(){vec2 u=(gl_FragCoord.xy-.5*r)/r.y;float s=r.x/r.y;vec2 p=vec2(u.x+x,u.y)*2.5+vec2(3.,-t*.09);
vec2 q=vec2(m(p+vec2(0.,t*.05)),m(p+vec2(5.2,1.3-t*.03)));float f=m(p+2.2*q+vec2(t*.03,-t*.06));
float d=smoothstep(.26,.84,f+b*.1),v=1.-smoothstep(.1,1.05,length(u*vec2(.95,.85)-vec2(0.,.05)));
vec3 k=c*d*(.3+1.05*v)+(c*.6+.12)*pow(max(0.,d-.5)*1.7,2.)*(.4+v);
float g=ray(u,vec2(-.5*s,.62),vec2(.55,-1.),.955)+ray(u,vec2(.5*s,.62),vec2(-.55,-1.),.955)+.6*ray(u,vec2(0.,.75),vec2(0.,-1.),.93);
k+=(c*.7+.3)*g*(.18+.5*d)*(.9+b*.7);gl_FragColor=vec4(k,1.);}`;
  if (gl) {
    const sdr = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sdr(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(pr, sdr(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0); u = Object.fromEntries(["r", "c", "t", "b", "x"].map(k => [k, gl.getUniformLocation(pr, k)])); }
  }
  function draw(ms) {
    const w = Math.round(cv.clientWidth * .45), h = Math.round(cv.clientHeight * .45); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    col = col.map((x, i) => x + (to[i] - x) * (still ? 1 : .09)); burst *= .94; gl.uniform2f(u.r, w, h); gl.uniform3f(u.c, ...col); gl.uniform1f(u.t, still ? 20 : ms / 1000 + 20); gl.uniform1f(u.b, burst); gl.uniform1f(u.x, side); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const loop = ms => { requestAnimationFrame(loop); if (document.hidden || app.hidden || dlg.open || scrollY > cv.clientHeight || ms - last < 32) return; last = ms; draw(ms); };
  if (u && !still) requestAnimationFrame(loop);
  return { color(c) { to = rgb(c); burst = 1; if (!u) { cv.style.background = `${fum(c)} center/cover`; if (!fumImg.naturalWidth) fumImg.addEventListener("load", () => this.color(c), { once: true }); } else if (still) requestAnimationFrame(draw); }, shift(x) { side = x; }, flash(x = 2.4) { burst = x; }, snap() { col = to; if (u) draw(performance.now()); }, redraw() { if (u && still) requestAnimationFrame(draw); } };
})();
// Els cinc noms de sota la foto van a la mateixa mida: la que fa cabre el més llarg. Si és tan llarg que no es llegirien, es talla amb punts suspensius
function fit(root) {
  root.style.removeProperty("--k"); const k = Math.min(1, ...[...root.querySelectorAll(".nm")].filter(x => x.clientWidth).map(x => (x.clientWidth - 6) / x.scrollWidth)); if (k < 1) root.style.setProperty("--k", Math.max(.8, k).toFixed(3));
}
function count(el, to, f, ms = 420) {                 // els números corren fins al valor nou
  const from = el.v ?? to; el.v = to; if (still || from === to || document.hidden) { el.textContent = f(to); return; }
  ms *= pace(); const t0 = performance.now(), id = el.id_ = Symbol(), step = t => { if (el.id_ !== id) return; const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = f(k < 1 ? from + (to - from) * e : to); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}

// ---------- Partits que es fan servir ----------
const startOf = g => +new Date(SQ.games[g].t), openGames = s => s.games.filter(g => startOf(g) > Date.now()), begins = s => Math.min(...openGames(s).map(startOf));
// Franges amb partits per jugar, fins a una setmana vista. Si en una setmana no n'hi ha cap, el primer dia que ve
function openSlots() { const l = SQ ? SQ.slots.filter(s => openGames(s).length) : [], week = l.filter(s => begins(s) <= Date.now() + 7 * DAY); return week.length ? week : l.filter(s => s.day === l[0].day); }
// Els partits que es fan servir: les hores marcades o, si no n'hi ha cap de marcada que encara es pugui jugar, totes les del primer dia
const firstDay = l => l.filter(s => s.day === l[0].day);
function chosen() { const l = openSlots(), on = l.filter(s => state.only.includes(s.id)); return on.length ? on : l.length ? firstDay(l) : l; }
const byHand = () => openSlots().some(s => state.only.includes(s.id));
const RESULT = 130 * MIN;      // de l'inici d'un partit fins que Sorare el dona per bo passen unes dues hores, i deu minuts més per enviar la següent

// ---------- Càlcul, en un fil a part ----------
const planOf = (T = state.target) => state.plans[T] || [];
const idx = (s, g) => AT.get(s + "|" + g), solved = new Map(), memo = new Map(), touch = () => memo.clear();
let worker = null, running = null, queue = [];
// Unitats ocupades per alineacions enviades a un altre nivell i per les que ja són en joc
function busy(T) {
  const u = new Map(), add = x => Object.keys(x.pins).forEach(s => u.set(s, (u.get(s) || 0) + 1)); state.live.forEach(x => !x.void && x.until > Date.now() && add(x));
  for (const k in state.plans) if (+k !== T) state.plans[k].forEach(x => x && x.sent && add(x));
  return u;
}
const later_ = (p, on) => P.some(x => x.s === p.s && on.has(x.g) && startOf(x.g) < startOf(p.g));
function question(ids, T) {
  const key = ids.join(" ") + "|" + T; if (memo.has(key)) return memo.get(key);
  // Una alineació enviada i els jugadors que has posat tu es queden encara que canviïs els partits que mires
  const games = openSlots().filter(s => ids.includes(s.id)).flatMap(openGames), on = new Set(games), plan = planOf(T), used = busy(T), get = x => x ? Object.entries(x.pins).map(([s, g]) => idx(s, g)).filter(i => i !== undefined && startOf(P[i].g) > Date.now() && (x.sent || (x.hand || {})[P[i].s] || on.has(P[i].g))) : [];
  const pins = Array.from({ length: LIVES }, (_, k) => get(plan[k])), caps = pins.map((l, k) => l.find(i => plan[k] && P[i].s === capOf(plan[k])) ?? -1), keep = new Set(pins.flat()), out = new Set();
  // Amb dos partits a la vista, cada jugador surt només amb el més pròxim
  P.forEach(p => { if (on.has(p.g) && !keep.has(p.i) && (later_(p, on) || gone(p) || (used.get(p.s) || 0) >= p.b.length)) out.add(p.i); });
  const pl = E.pool(games, { out, keep }); keep.forEach(i => pl.includes(i) || pl.push(i)); const q = { pl, target: T, n: LIVES, busy: [...used], pins, caps }, r = { q, key: JSON.stringify(q), games }; memo.set(key, r); return r;
}
const answer = (ids, T) => solved.get(question(ids, T).key) || null;
// Un dia dels que venen, tot sol i amb les teves cartes, sense res del que ja has enviat o triat: serveix per saber si val més esperar-s'hi
function alone(day, T) {
  const key = "+" + day + "|" + T; if (memo.has(key)) return memo.get(key); const games = openSlots().filter(s => s.day === day).flatMap(openGames), on = new Set(games), out = new Set(P.filter(p => on.has(p.g) && (gone(p) || later_(p, on))).map(p => p.i)), none = Array.from({ length: LIVES }, () => []);
  const q = { pl: E.pool(games, { out, keep: new Set() }), target: T, n: LIVES, busy: [], pins: none, caps: none.map(() => -1) }, r = { q, key: key + JSON.stringify(q), games, day, T }; memo.set(key, r); return r;
}
function run(job) {
  running = job; if (worker) return worker.postMessage({ key: job.key, q: job.q });
  setTimeout(() => done(job.key, E.plan(job.q)), 20);
}
function done(key, r) {
  const job = running; if (!job || job.key !== key) return; running = null; solved.set(key, r); if (!SQ) return; if (job.day) { keepDay(job, r); if (!running && SEL.length && answer(SEL, state.target) && !(film && film.paint)) { coach(); strips(); } return pump(); }
  if (SEL.length && question(SEL, state.target).key === key) render(); else if (T4.length && !(film && film.paint)) coach(); if (dlg.open && sh.classList.contains("level-sheet")) openLevel(); pump();
}
// Primer el que es veu; després, la millor manera de combinar dies: dels partits de tota la setmana se'n treuen els dies que fan servir les alineacions que pots enviar
const idsOf = l => l.map(s => s.id), week = () => byHand() ? [] : idsOf(openSlots());
function mixDays() {
  const all = week(), r = all.length && left() ? answer(all, state.target) : null; if (!r || !r.list.length) return []; const l = openSlots(), used = new Set(r.list.slice(0, left()).flatMap(t => t.i.map(i => P[i].g)));
  const days = new Set(l.filter(s => s.games.some(g => used.has(g))).map(s => s.day)); const best_ = l.filter(s => days.has(s.day)); return best_.every(s => SEL.includes(s.id)) ? [] : best_;
}
function pump() {
  if (running || !SEL.length || !state.target) return;
  const jobs = [[SEL, state.target], ...(dlg.open && sh.classList.contains("level-sheet") ? LEVELS.map(T => [SEL, T]) : []), ...waiting().map(d => [d, state.target]), ...(planOf().some(x => x && x.sent) ? [] : [week(), idsOf(mixDays())]).filter(l => l.length).map(l => [l, state.target])];
  for (const [l, T] of jobs) { const q = typeof l === "string" ? alone(l, T) : question(l, T); if (!solved.has(q.key)) return run(q); }
}
function rebuild() {
  if (!D || !MY) return; const old = P, now_ = i => old[i] && idx(old[i].s, old[i].gid); SQ = A.squad(D, MY.cards, LIVE); E = A.engine(SQ); solved.clear(); touch(); running = null;
  P = SQ.players.map((p, i) => { const g = SQ.games[p.g], [me, op] = p.h ? [g.h, g.a] : [g.a, g.h]; return { ...p, i, gid: g.id, t: +new Date(g.t), f: p.q.f, club: me[0], team: D.clubs[me[0]] ? D.clubs[me[0]][0] : me[1], opp: op[1] }; });
  const first = D.players.filter(p => p.j[0] && p.j[0][0] > .5); owned = first.filter(p => MY.cards[p.s]).length / Math.max(1, first.length); AT = new Map(P.map(p => [p.s + "|" + p.gid, p.i]));
  // Mentre no arriba el càlcul nou es veu el d'abans: cada jugador es busca a la llista nova, on pot tenir un altre lloc. Si algun ja no hi és, no es toca la pantalla fins que arribi
  ranked = null; if (pick) pick.i = now_(pick.i) ?? -1; if (R) { const m = new Map(R.list.map(t => [t, { ...t, i: t.i.map(now_), cap: now_(t.cap) }])); if ([...m.values()].some(t => t.i.includes(undefined))) { R = null; T4 = []; } else { R = { ...R, list: [...m.values()] }; T4 = T4.map(z => z.t ? { t: m.get(z.t) } : z).filter(z => z.live || z.t); } }
  if (worker) worker.terminate();
  try { worker = new Worker("worker.js" + ver); worker.onmessage = ({ data: m }) => running && running.key === m.key && done(m.key, m.r); worker.onerror = () => { worker = null; if (running) run(running); }; worker.postMessage({ squad: { games: SQ.games, params: SQ.params, players: SQ.players.map(({ q, ...p }) => p) } }); } catch (e) { worker = null; }
  checkSent();
}

// ---------- Alineacions ----------
const upTo = (r, n) => r && r.all.length ? r.all[Math.min(n, r.all.length) - 1] : 0;
const inPlay = () => state.live.filter(x => !x.void && x.T === state.target), left = () => Math.max(0, state.lives - inPlay().length);
// ---------- Quantes enviar ----------
// Una que falla costa una vida, i una vida guardada val el que donaria un altre dia. Per saber-ho es mira el que queda de temporada: quants partits hi ha cada dia
// i què hi passaries amb les teves cartes (alone) o, si encara no se sap, què se sol passar de cada nivell amb tants partits (params.pace, de jornades passades). PRIZE: el premi de cada nivell en euros; els dels quatre primers, a ull
const PRIZE = [.2, .5, 1, 3, 100, 1000], logit = p => Math.log(clip(p, .001, .999) / (1 - clip(p, .001, .999)));
const usual = (t, n, games, less = 0) => { const [a, b] = D.params.pace[LEVELS[t]][n - 1]; return 1 / (1 + Math.exp(-a - b * Math.log(games) - less)); };
const daysAfter = ids => { const l = openSlots().filter(s => ids.includes(s.id)); return l.length ? (D.days || []).filter(([d]) => d > l.at(-1).day) : []; };
// El que val enviar-ne 0, 1, 2… amb j vides al nivell t: el premi i pujar, o quedar-se amb les vides que restin. Sense vides es torna al primer nivell
const spend = (v, t, j, p) => Array.from({ length: j + 1 }, (_, n) => n ? p(n) * (PRIZE[t] + v[(t + 1) % LEVELS.length][LIVES]) + (1 - p(n)) * (n < j ? v[t][j - n] : v[0][LIVES]) : v[t][j]);
const best = l => l.indexOf(Math.max(...l)), worths = {};
// Els dies que venen amb els partits a la vista, i què hi passaries al teu nivell: { then, all }, amb 1, 2, 3 i 4 alineacions. Es desa, perquè en tornar a obrir l'app el consell no balli
const waiting = () => { const l = new Set(openSlots().map(s => s.day)); return daysAfter(SEL).map(([d]) => d).filter(d => l.has(d)); }, four = l => Array.from({ length: LIVES }, (_, k) => l.length ? l[Math.min(k, l.length - 1)] : 0);
let coming = null; const slotOf = (d, T = state.target) => [state.user, T, d].join("|"), dayOdds = d => (coming ||= store.get("arcade5-dies", {}))[slotOf(d)];
function keepDay({ day, T }, r) { dayOdds(day); const now = (openSlots()[0] || { day }).day; for (const k in coming) if (k.split("|")[2] < now) delete coming[k]; coming[slotOf(day, T)] = { then: four(r.then), all: four(r.all) }; store.set("arcade5-dies", coming); }
// Què es passa cada dia, p(nivell, quantes): al teu nivell, el que hi passaries tu; als altres, el que se'n sol passar
const forecast = (days, less) => days.map(([d, m]) => { const o = dayOdds(d), t0 = LEVELS.indexOf(state.target); return { d, m, p: (t, n) => o && t === t0 ? o.then[n - 1] : usual(t, n, m, less), key: m + "/" + less + (o ? "/" + t0 + ":" + o.then.map(x => x.toFixed(3)) : "") }; });
// Valor de cada nivell i vides amb aquests dies per davant, de l'últim dia al primer
function worth(l) {
  const none = LEVELS.map(() => Array(LIVES + 1).fill(0)); return worths[l.map(x => x.key).join(";")] ||= [...l].reverse().reduce((v, x) => LEVELS.map((_, t) => none[t].map((_, j) => j ? Math.max(...spend(v, t, j, n => x.p(t, n))) : 0)), none);
}
// Si avui no passes, quins dies gastaries les vides que queden
function saveFor(j) {
  const l = forecast(daysAfter(SEL), discount(SEL, R, state.target)), t = LEVELS.indexOf(state.target), out = []; l.forEach((x, k) => { const n = j ? best(spend(worth(l.slice(k + 1)), t, j, n => x.p(t, n))) : 0; if (n) { out.push(x); j -= n; } }); return out;
}
// Amb poques cartes tots els dies són pitjors que els normals, i es descompta el mateix que avui
const most = r => Math.min(left(), r.then.length), discount = (ids, r, T) => owned < .7 && most(r) ? Math.min(0, Math.round(4 * (logit(r.then[most(r) - 1]) - logit(usual(LEVELS.indexOf(T), most(r), question(ids, T).games.length)))) / 4) : 0;
function toSend(ids, r, T = state.target) {
  const m = most(r); return m ? best(spend(worth(forecast(daysAfter(ids), discount(ids, r, T))), LEVELS.indexOf(T), left(), n => r.then[Math.min(n, m) - 1]).slice(0, m + 1)) : 0;
}
const sure = p => !!p.xi, points = (i, w = E.weight(i, 0)) => P[i].off ? 0 : E.mean(i) * w;
const view = () => T4[cur] || null, mineAt = k => { const l = state.plans[state.target] ||= []; while (l.length <= k) l.push(null); return l[k] ||= { pins: {}, hand: {}, cap: null }; };
// Els cinc d'una alineació amb el lloc de cadascú i la columna on surt: el capità, sempre al mig
function five(t) {
  const m = E.slots(t), l = t.i.map((i, k) => ({ ...P[i], slot: m.get(i), w: t.w[k], cap: i === t.cap, pt: points(i, t.w[k] + (i === t.cap ? D.params.captain : 0)) })).sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
  return columns(l);
}
const columns = l => {
  const rest = l.filter(x => !x.cap), order = [rest[0], rest[1], l.find(x => x.cap), rest[2], rest[3]].filter(Boolean); order.forEach((x, c) => x.col = c); if (!pick || !pick.at) return order;
  // Mentre en canvies un, tothom es queda on era i el nou ocupa el lloc del que treus
  const free = [0, 1, 2, 3, 4].filter(c => !l.some(x => pick.at[x.s] === c)); l.forEach(x => x.col = pick.at[x.s] ?? free.shift()); pick.at = Object.fromEntries(l.map(x => [x.s, x.col])); return [...l].sort((a, b) => a.col - b.col);
};
function score(t) { return { p: E.real(E.chance(t, state.target)[0], state.target) }; }
const taken = (s, k) => R.list.filter(t => t.k !== k && t.i.some(i => P[i].s === s)).length + (busy(state.target).get(s) || 0);      // unitats que ja fan servir les altres alineacions
function pin(x, p) {                        // si no queden unitats, deixa d'estar fixat a les altres alineacions no enviades
  x.pins[p.s] = p.gid; const over = planOf().filter(y => y && y.pins[p.s]).length - p.b.length; if (over > 0) planOf().filter(y => y && y !== x && !y.sent && y.pins[p.s]).slice(0, over).forEach(y => unpin(y, p.s));
}
const edited = t => { const x = t && planOf()[t.k]; return !!x && !x.sent && !x.lost && t.i.some(i => x.pins[P[i].s] === P[i].gid); };
// out: jugadors trets, i equips sencers amb una @ al davant
const gone = p => !!(state.out[p.s] || state.out["@" + p.club]);
const unpin = (x, s) => { delete x.pins[s]; delete x.hand[s]; if (x.cap === s) x.cap = null; };
// Capità que no s'ha de tocar: el que s'ha triat a mà (star) o el d'una alineació que ja s'ha enviat. Si no n'hi ha, és el de més punts esperats sense boost
const capOf = x => x && x.cap && (x.sent || x.was || x.star === x.cap) ? x.cap : null;
function freeze(t) { const x = mineAt(t.k); x.pins = {}; t.i.forEach(i => pin(x, P[i])); x.cap = P[t.cap].s; return x; }
const copy = x => ({ s: x.s, n: x.n, p: x.p, f: x.f, club: x.club, team: x.team, opp: x.opp, h: x.h, t: x.t, gid: x.gid, slot: x.slot, w: x.w, cap: x.cap, pt: x.pt });

// Les enviades que ja han començat passen a «en joc» i les seves cartes queden ocupades fins que acaben els partits
function sweep() {
  const now = Date.now(); state.live = state.live.filter(x => x.until > now - 14 * DAY);
  for (const k in state.plans) state.plans[k] = state.plans[k].map(x => {
    const l = x && x.sent ? Object.values(x.who || {}) : []; if (!l.length || Math.min(...l.map(q => q.t)) > now) return x;
    state.live.push({ pins: x.pins, who: x.who, cap: x.cap, T: +k, say: x.say, ...(x.oid && { oid: x.oid }), until: Math.max(...l.map(q => q.t)) + ((D ? D.params.game_len_h : 2) * 60 + 15) * MIN }); return null;
  });
}
// ---------- En joc i historial ----------
// Com a Sorare: el total, amb dos decimals, i on no hi caben es tallen, perquè 299,6 no sembli 300
const whole = n => Math.floor(n + 1e-6);
// who[jugador].real: [punts sense boost, 1 si són definitius, estat del partit, minut, gols de casa, gols de fora]
const cast5 = x => Object.values(x.who), begun = q => q.t <= Date.now(), gets = q => (q.real ? q.real[0] : 0) * (q.w + (q.cap ? D.params.captain : 0));
const ended = q => !!q.real && (!!q.real[1] || q.real[2] === "played" || q.real[2] === "cancelled"), reach = x => Math.round(sum(cast5(x).map(gets)) * 100) / 100, scored = x => cast5(x).some(q => q.real);
// Sorare compara els punts amb el nivell 5 minuts després de l'últim xiulet; els definitius triguen dies, i només poden fer passar una que havia fallat.
// on: l'últim cop que s'ha vist algú jugant; due: quan ho valida Sorare; seen: l'app ha vist el final en directe i llegeix els mateixos punts
const over = x => cast5(x).every(q => q.real && q.real[1]) || !!x.due && x.due <= Date.now();
// Un cop per minut es llegeixen els punts dels jugadors en joc
async function scores() {
  const now = Date.now(), l = state.live.flatMap(cast5).filter(q => begun(q) && !(q.real && q.real[1])); if (!l.length || now - scoredAt < 55e3) return false; scoredAt = now;
  const r = await call("punts", { x: [...new Set(l.map(q => q.gid + ":" + q.s))].slice(0, 40).join(",") }, 1).catch(() => null); if (!r) return false;
  for (const q of l) { const p = r.p[q.gid + ":" + q.s], g = r.g[q.gid]; if (p && g) q.real = [...p, ...g]; }
  for (const x of state.live) if (!cast5(x).every(ended)) { x.on = now; x.due = 0; } else if (!x.due) { x.seen = now - (x.on || 0) < 3 * MIN; x.due = x.seen ? now + 5 * MIN : Math.min(now + 5 * MIN, Math.max(now, x.until)); }
  return true;
}
// Es tanca sola: puja el nivell o gasta la vida. Si va d'un pèl, ho dius tu: per l'arrodoniment o perquè, amb l'app tancada al final, els punts poden haver baixat quan Sorare ja l'havia validat
const close_ = x => { const d = reach(x) - x.T; return Math.abs(d) < .5 || !(x.seen && Date.now() - x.due < 10 * MIN) && d < 0 && d > -3; }, doubt = () => knows() ? undefined : state.live.find(x => !x.void && (over(x) ? close_(x) : Date.now() > x.until + 90 * MIN));
function finish() {
  let n = 0; for (const x of [...state.live].sort((a, b) => a.until - b.until)) if (state.live.includes(x) && over(x) && (x.void || !knows() && !close_(x))) { settle(x, reach(x) >= x.T); n++; } return n > 0;
}
function settle(x, ok) {
  const here = !x.void && x.T === state.target, l = cast5(x); state.live = state.live.filter(y => y !== x);
  let id = `${x.T}-${x.until}-${Object.keys(x.pins).sort().join("_")}`; while (state.log.some(y => y.id === id)) id += "+";      // el mateix a tots els dispositius enllaçats
  const e = { id, ...(x.oid && { oid: x.oid }), T: x.T, at: Math.min(...l.map(q => q.t)), ok: x.void ? null : ok, got: l.every(ended) ? reach(x) : null, say: x.say, who: l.map(q => ({ n: q.n, f: q.f, club: q.club, slot: q.slot, cap: q.cap, pt: Math.round(q.pt), got: ended(q) ? Math.round(gets(q)) : null })) };
  if (e.ok === false) { e.lock = locks(Math.max(...l.map(q => q.t))); e.fix = l.map(q => [q.gid, q.s, q.w + (q.cap ? D.params.captain : 0)]); }
  state.log = [e, ...state.log].slice(0, 300); if (!here) return; state.sig = ""; state.news = [e.id, ...state.news];
  if (ok) rise(x.T); else { feat ||= { T: x.T, from: state.lives }; if (--state.lives < 1) { state.lives = LIVES; state.target = LEVELS[0]; state.fell = x.T; feat.left = 0; } else feat.left = state.lives; }
  cur = 0; touch();
}
// Els resultats acabats s'envien al servidor, sense el nom, per saber si els percentatges encerten; si Sorare els corregeix, es tornen a enviar, i si s'esborren de l'historial, també allà
let telling = false;
async function report() {
  if (telling || !state.user || !D) return; const all = store.get("arcade5-resultats", {}), had = all[state.user] || {}, sign = e => `${e.ok}|${e.got}|${(e.who.find(q => q.cap) || {}).n}`, u = state.user;
  const l = state.log.filter(e => e.got !== null && e.say != null && e.who.length === 5 && e.who.every(q => q.got !== null) && had[e.id] !== sign(e)).slice(0, 40), x = state.log.length < 300 ? Object.keys(had).filter(id => !state.log.some(e => e.id === id)).slice(0, 40) : []; if (!l.length && !x.length) return;
  telling = true; try { await post({ u, l: l.map(e => ({ id: e.id, T: e.T, at: e.at, ok: e.ok, got: e.got, say: e.say, who: e.who.map(q => ({ n: q.n, slot: q.slot, cap: q.cap, pt: q.pt, got: q.got })) })), x }, "resultats"); for (const e of l) had[e.id] = sign(e); for (const id of x) delete had[id]; all[u] = had; store.set("arcade5-resultats", all); } catch (e) {} telling = false;
}
const forget = e => { delete e.fix; delete e.lock; }, restart = () => { if (state.fell) { state.fell = 0; state.log.forEach(forget); } };      // si tornes a començar, Sorare ja no salva les d'abans
// Nivell passat: s'obre el següent amb totes les vides, i Sorare anul·la les altres alineacions d'aquell nivell
function rise(T) {
  feat = { up: true, T, from: feat ? feat.from : state.lives }; delete state.plans[T]; state.live.forEach(y => y.T === T && (y.void = 1)); state.log.forEach(e => e.T === T && forget(e)); state.target = LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(T) + 1)]; state.lives = LIVES; state.fell = 0;
}
// Sorare corregeix punts fins al dimarts o el divendres a les 20 h de París, segons si l'últim partit és abans o després de les 16 h d'aquests dies
function locks(t) {
  const paris = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", hourCycle: "h23" }); let h = Math.floor(t / HOUR) * HOUR; for (let k = 0; k < 170; k++) { h += HOUR; if (/^(Tue|Fri)\D+16/.test(paris.format(h))) break; } return h + 4 * HOUR;
}
// Fins llavors, una que no hi ha arribat passa sola si amb la correcció hi arriba. Quan ja són tancats es mira un últim cop
async function amend() {
  if (knows()) return false; const now = Date.now(), l = state.log.filter(e => e.fix).slice(0, 8); if (!l.length || now - amendedAt < 10 * MIN) return false; amendedAt = now;
  const r = await call("punts", { x: [...new Set(l.flatMap(e => e.fix.map(([g, s]) => g + ":" + s)))].join(",") }, 1).catch(() => null); if (!r) return false; let news = false;
  for (const e of l) {
    if (!e.fix) continue; const real = e.fix.map(([g, s]) => r.p[g + ":" + s] && r.g[g] ? [...r.p[g + ":" + s], ...r.g[g]] : null); if (!real.every(x => ended({ real: x }))) continue;
    const pts = real.map((x, k) => x[0] * e.fix[k][2]); e.got = Math.round(sum(pts) * 100) / 100; e.who.forEach((q, k) => q.got = Math.round(pts[k])); if (now > e.lock) forget(e); if (e.got < e.T + .5) continue;
    e.ok = true; forget(e); if (e.T !== state.target && e.T !== state.fell) continue; e.late = 1; rise(e.T); state.news = [e.id, ...state.news.filter(id => id !== e.id)]; cur = 0; touch(); news = true;
  }
  save(); return news;
}
// ---------- El que té Sorare ----------
// El nivell, les vides, les alineacions enviades i si han passat es llegeixen del perfil públic (api/nivell.mjs): no cal marcar res, i mana sobre el que calcula l'app. Si no respon, l'app ho fa sola com abans.
// heard: l'últim cop que ha respost. x.oid: quina alineació de Sorare és. state.sig: l'últim nivell i vides que ha dit; mentre no canviïn, es respecta el que hagis triat tu
let heard = 0, asking = 0, stray = false;
const knows = () => Date.now() - heard < 5 * MIN, slugs = l => [...l].sort().join("_"), fiveIn = e => e.id.split("-").slice(2).join("-").replace(/\++$/, ""), ends = l => Math.max(...l.map(q => +new Date(q.t))) + (D.params.game_len_h * 60 + 15) * MIN;
async function official(now) {
  if (!D || !D.set || !MY || Date.now() - asking < (now ? 0 : state.live.length ? 55e3 : 2 * MIN)) return false; asking = Date.now(); const u = state.user;
  const r = await call("nivell", { u, ...(now && { t: asking }) }, 1).catch(() => null); if (!r || !r.T || r.set !== MY.set || u !== state.user || !free_() || film) return false;
  heard = Date.now(); return heed(r);
}
// Els cinc d'una alineació de Sorare, amb el que l'app en sap
const people = o => Object.fromEntries(o.who.map(a => {
  const i = idx(a.s, a.gid), h = +(a.club !== a.away[0]), [me, op] = h ? [a.home, a.away] : [a.away, a.home], q = D.players.find(x => x.s === a.s), w = a.w + (a.cap ? D.params.captain : 0);
  return [a.s, { s: a.s, n: a.n, p: a.p, f: a.f, club: me[0], team: D.clubs[me[0]] ? D.clubs[me[0]][0] : me[1], opp: op[1], h, t: +new Date(a.t), gid: a.gid, slot: ORDER[a.k], w: a.w, cap: a.cap, pt: i !== undefined ? points(i, w) : q ? q.m * w : 0 }];
}));
const lineup = (o, T) => {
  const who = people(o), i = o.who.map(a => idx(a.s, a.gid)), cap = o.who.find(a => a.cap)?.s ?? null, known = cap && i.every(n => n !== undefined && !P[n].off);
  return { oid: o.id, pins: Object.fromEntries(o.who.map(a => [a.s, a.gid])), who, cap, say: known ? E.real(E.chance({ i, w: o.who.map(a => a.w), cap: idx(cap, who[cap].gid) }, T)[0], T) : null };
};
function heed(r) {
  const before = exact(shared()), now = Date.now(), fresh = []; sweep();
  for (const [T, , all] of r.steps) {
    const l = all.map(o => ({ ...o, key: slugs(o.who.map(a => a.s)), at: Math.min(...o.who.map(a => +new Date(a.t))) })), of = x => l.find(o => o.id === x.oid) || !x.oid && l.find(o => o.key === slugs(Object.keys(x.who || x.pins))), told_ = new Map();
    // En joc: les que Sorare no té no compten, i les acabades passen a l'historial
    state.live = state.live.filter(y => {
      if (y.T !== T) return true; const o = of(y); if (!o) return false; y.oid = o.id; if (o.s === "CANCELLED") { y.void = 1; return true; }
      if (y.cap !== (o.who.find(a => a.cap) || {}).s) { const x = lineup(o, T); for (const s in x.who) if (y.who[s]) x.who[s].real = y.who[s].real; Object.assign(y, x); }
      if (o.s === "READY") return true; told_.set(o.id, y); return false;
    });
    for (const o of l) {
      if (o.s !== "SUCCESSFUL" && o.s !== "FAILED") continue; const ok = o.s === "SUCCESSFUL", y = told_.get(o.id); let e = state.log.find(e => e.oid === o.id) || state.log.find(e => !e.oid && e.T === T && e.at === o.at && fiveIn(e) === o.key);
      if (!e) {
        const x = y || lineup(o, T); e = { id: `${T}-${ends(o.who)}-${o.key}`, T, at: o.at, say: y ? y.say : null, who: Object.values(x.who).map(q => ({ n: q.n, f: q.f, club: q.club, slot: q.slot, cap: q.cap, pt: Math.round(q.pt) })) }; while (state.log.some(z => z.id === e.id)) e.id += "+"; state.log.push(e); if (y) fresh.push(e);
        if (!ok) { e.lock = locks(Math.max(...o.who.map(a => +new Date(a.t)))); e.fix = o.who.map(a => [a.gid, a.s, a.w + (a.cap ? D.params.captain : 0)]); }
      } else if (e.ok !== ok) { if (ok) e.late = 1; fresh.push(e); }
      Object.assign(e, { oid: o.id, ok, got: o.got }); e.who.forEach(q => { const a = o.who.find(a => a.n === q.n) || o.who.find(a => ORDER[a.k] === q.slot), c = D.params.captain; if (!!q.cap !== a.cap) { q.pt = Math.round(q.pt * (a.w + (a.cap ? c : 0)) / (a.w + (a.cap ? 0 : c))); q.cap = a.cap; } q.got = Math.round(a.pt); });      // el capità, el que es va enviar
      if (ok || e.lock < now) forget(e);
    }
    // De l'historial en surten les que l'app seguia i no es van enviar mai
    if (l.length) { const from = Math.min(...l.map(o => o.at)); state.log = state.log.filter(e => e.T !== T || e.ok === null || e.at < from || l.some(o => o.id === e.oid || !e.oid && o.key === fiveIn(e))); }
    // Enviades que encara no han començat: hi són totes les de Sorare i cap més
    const open_ = l.filter(o => o.s === "READY" && !state.live.some(y => y.oid === o.id)), plan = state.plans[T] || [], mine = new Map();
    plan.forEach((x, k) => { if (!x || !x.sent && !x.lost) return; const o = of(x); if (o && open_.includes(o) && !mine.has(o)) mine.set(o, k); else plan[k] = null; });
    for (const o of open_) {
      const begun_ = o.at <= now, x = plan[mine.get(o)], cap = (o.who.find(a => a.cap) || {}).s; if (!begun_ && o.who.some(a => idx(a.s, a.gid) === undefined)) { stray = true; if (x) plan[mine.get(o)] = null; continue; }      // una carta que l'app encara no ha llegit
      if (x && x.who && o.key === slugs(Object.keys(x.who)) && x.cap === cap && (!x.lost || !begun_)) { x.oid = o.id; continue; }
      const l_ = state.plans[T] ||= []; while (l_.length < LIVES) l_.push(null);
      const same_ = R && T === state.target ? R.list.find(t => !(l_[t.k] || {}).sent && slugs(t.i.map(i => P[i].s)) === o.key) : null, spot = mine.get(o) ?? (same_ ? same_.k : [z => !full(z), z => !(z && z.sent)].map(f => l_.findIndex(f)).find(k => k >= 0)); if (spot === undefined) continue;
      const z = l_[spot] = { ...lineup(o, T), hand: {}, sent: true, lost: null, was: false }; if (T === state.target) for (const s in z.pins) { const i = idx(s, z.pins[s]); if (i !== undefined) pin(z, P[i]); }
    }
  }
  sweep(); state.log.sort((a, b) => b.at - a.at); state.log = state.log.slice(0, 300); state.news = state.news.filter(id => state.log.some(e => e.id === id));
  const sig = [r.T, r.lives, r.fell].join(); if (sig !== state.sig) {
    const { target: was, lives: from } = state, won = r.T > was || r.fell ? null : 0; state.sig = sig; Object.assign(state, { target: r.T, lives: r.lives, fell: r.fell });
    if (won === null && !r.fell) { const e = state.log.find(e => e.ok && e.T < r.T && e.at > now - 3 * DAY); if (e) { feat = { up: true, T: e.T, from }; state.news = [e.id]; } }
    else if (r.fell ? was === r.fell : r.T === was && r.lives < from) feat = { T: was, from, left: r.fell ? 0 : r.lives };
    for (const T in state.plans) if (T < r.T) delete state.plans[T]; cur = 0;
  }
  if (!(feat && feat.up)) for (const e of fresh) if (e.T === (state.fell || state.target) && !state.news.includes(e.id)) state.news.unshift(e.id);
  if (stray && Date.now() - new Date(MY.at) > 2 * MIN) refreshCards(true).then(() => { stray = false; asking = 0; }, () => {});
  touch(); if (SQ) checkSent(); return before !== exact(shared()) || !!feat;
}
// Com va el partit d'un jugador en joc
const HALT = { cancelled: tr`anul·lat`, postponed: tr`ajornat`, suspended: tr`suspès` };
const course = x => { const [, , st, min, a, b] = x.real || [], res = a == null ? "" : `, ${a}-${b}`; return !begun(x) ? ["", `${dayShort(x.t)} ${hour(x.t)}`] : HALT[st] ? ["bad", HALT[st]] : st === "played" ? ["", tr`acabat` + res] : st === "playing" ? ["good", (min ? tr`min ${min}` : tr`en joc`) + res] : ["", tr`en joc`]; };

// Un jugador enviat o fixat que ja no jugarà: surt de l'alineació, el motor hi posa el millor que queda i s'avisa
function checkSent() {
  for (const k in state.plans) {
    for (const [n, x] of state.plans[k].entries()) if (x) for (const [s, g] of Object.entries(x.pins)) {
      const i = idx(s, g), q = (x.who || {})[s]; if (i === undefined) { if (!x.sent) unpin(x, s); continue; } if (!P[i].off) continue;
      if (x.sent || x.lost) { x.was = x.sent || x.was; x.lost = [...(x.lost || []), { n: q ? q.n : P[i].n, why: P[i].off, cap: x.cap === s }]; if (x.was) alarm = [k, n]; } x.sent = false; unpin(x, s);
    }
  }
}

// ---------- Pantalla ----------
// Capçalera: quant falta perquè surtin els pròxims onzes o, si ja han sortit, perquè es tanqui l'alineació; i les vides
const inFor = ms => { const m = Math.max(1, Math.ceil(ms / MIN)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d ? tr`${d} d ${h % 24} h` : h ? tr`${h} h ${m % 60} min` : tr`${m} min`; }, firstOf = t => Math.min(...t.i.map(i => P[i].t));
function head() {
  const plan = planOf(), done = t => (plan[t.k] || {}).sent && t.i.every(i => sure(P[i]) || P[i].t - firstOf(t) > D.params.window * MIN), l = T4.filter(z => z.t && !done(z.t)).map(z => firstOf(z.t)), first = l.length ? Math.min(...l) : 0, xi = first - D.params.xi_min * MIN, now = Date.now(), soon = first && now >= xi, live = inPlay();
  const [a, b, c] = first ? soon ? [tr`per tancar`, inFor(first - now), at(first)] : [tr`per als onzes`, inFor(xi - now), `${near(xi) === TODAY ? "" : dayShort(xi) + " "}${at(xi)}`] : live.length ? Math.max(...live.map(x => x.until)) > now ? [tr`fi dels partits`, at(Math.max(...live.map(x => x.until))), ""] : [tr`falten els punts`, tr`Acabats`, ""] : ["", "", ""];
  $("clock").innerHTML = `<b>${b}</b><small>${a}</small><em>${c}</em>`; $("clock").classList.toggle("hot", !!soon); $("clock").setAttribute("aria-label", tr`${first ? tr`Falten ` : ""}${b} ${a}${c ? ", " + c : ""}. Toca per veure els partits`);
  $("life").innerHTML = Array.from({ length: LIVES }, (_, i) => i < (feat ? feat.from : state.lives) ? HEART.replace("<svg", '<svg class="y"') : HEART).join(""); $("life").setAttribute("aria-label", tr`${state.lives} ${state.lives > 1 ? tr`vides` : tr`vida`}. Toca per canviar-les`); $("mine").textContent = MY ? MY.name : "";
}
function render(way = 0) {
  if (film && film.paint) { save(); if (SQ) pump(); return; }
  stale(); owed = false;
  if (!SQ) return; if (feat && !free(!team.length)) feat = null; const first = !team.length, was = first ? null : feat; if (was) { feat = null; if (was.up && free()) return climb(was, way); }      // en obrir l'app encara no hi ha res pintat: primer entra com estava
  sweep(); const all = openSlots(); $("none").hidden = !!all.length; app.hidden = !all.length; if (!all.length) { $("none").innerHTML = nothing() + `<footer class="foot">${foot()}</footer>`; return; }
  if (alarm && !pick) { state.target = +alarm[0]; focus = alarm[1]; alarm = null; touch(); } SEL = chosen().map(s => s.id);
  games(); const r = answer(SEL, state.target); app.classList.toggle("wait", !r); if (r) R = r; pump(); if (!R) return;
  const n = left(); T4 = [...inPlay().map(x => ({ live: x })), ...R.list.slice(0, n).map(t => ({ t }))]; if (r && focus !== null) { const k = T4.findIndex(z => z.t && z.t.k === focus); if (k >= 0) cur = k; focus = null; } cur = clip(cur, 0, Math.max(0, T4.length - 1));
  head(); stage(way); tiles(); summary(); coach(); strips(); footer(); if (pick) picker(); save();
  if (was && !was.up && free()) crack(was); if (first && feat && team.length) { const x = feat; feat = null; x.up ? climb(x, way) : crack(x, true); }
}
const nothing = () => !D.set ? `<h2>${tr`Ara no hi ha cap temporada d'Arcade en marxa`}</h2><p class="mut">${tr`Quan Sorare n'obri una de nova, aquí sortiran els partits.`}</p>`
  : `<h2>${tr`No queden partits`}</h2><p class="mut">${+new Date(D.set.last) < Date.now() ? tr`La temporada ${esc(D.set.name)} ja no té més partits.` : tr`Els dels pròxims dies arribaran sols.`}</p>`;
// Quins partits: a dalt els dies i, a sota, les hores de cada dia marcat. Un toc hi posa o en treu
function games() {
  const all = openSlots(), l = chosen(), on = new Set(idsOf(l)), days = [...new Set(all.map(s => s.day))], mine = days.filter(d => l.some(s => s.day === d)), of = d => all.filter(s => s.day === d), name = d => cap1(dayShort(begins(of(d)[0])));
  put($("days"), days.map(d => `<button data-day="${d}">${name(d)}</button>`).join(""));
  // Una franja aplega els partits que comencen amb menys de tres quarts de diferència: se'n diu el primer i l'últim inici
  const face = s => { const a = hour(begins(s)), z = hour(Math.max(...openGames(s).map(startOf))), n = openGames(s).length; return `${a === z ? a : `${a}–${z}`}${n > 1 ? `<small aria-label="${n} ${tr`partits`}">${n}</small>` : ""}`; };
  const pickers = (d, x) => x.length < 4 ? "" : `<div class="span">${["from", "to"].map((k, n) => `<label>${n ? tr`a` : tr`De`} <select data-${k}="${d}" aria-label="${n ? tr`Última hora` : tr`Primera hora`}">${x.map(s => `<option value="${esc(s.id)}">${hour(begins(s))}</option>`).join("")}</select></label>`).join("")}</div>`;
  put($("times"), mine.map(d => `<div role="group" aria-label="${name(d)}">${mine.length > 1 ? `<b>${name(d)}</b>` : ""}<div>${pickers(d, of(d))}<p>${of(d).map(s => `<button data-time="${esc(s.id)}">${face(s)}</button>`).join("")}</p></div></div>`).join(""));
  for (const d of mine) { const x = of(d).filter(s => on.has(s.id)), a = $("times").querySelector(`[data-from="${d}"]`); if (a) { a.value = x[0].id; $("times").querySelector(`[data-to="${d}"]`).value = x.at(-1).id; } }
  const lit_ = (b, x) => { b.classList.toggle("on", x); b.setAttribute("aria-pressed", x); }; $("days").querySelectorAll("button").forEach(b => lit_(b, mine.includes(b.dataset.day))); $("times").querySelectorAll("button").forEach(b => lit_(b, on.has(b.dataset.time)));
  // Els equips trets es veuen sempre, perquè no quedi cap fora sense saber-ho
  const none = Object.keys(state.out).filter(k => k[0] === "@").map(k => [k, (P.find(p => "@" + p.club === k) || {}).team]).filter(x => x[1]);
  put($("outs"), none.map(([k, n]) => `<button data-back="${esc(k)}" aria-label="${tr`Torna a posar ${esc(n)}`}">${tr`Sense ${esc(brief(n))}`} <span aria-hidden="true">✕</span></button>`).join(""));
  const count = l => sum(l.map(s => openGames(s).length)), n = count(l), m = count(all.filter(s => mine.includes(s.day))), end = Math.max(...l.flatMap(openGames).map(startOf)), day = of(mine.at(-1)), next = mine.length === 1 && day.find(s => begins(s) >= end + RESULT), split = !byHand() && day.some(s => begins(s) >= begins(day[0]) + RESULT);
  $("when").textContent = `${n < m ? tr`${n} de ${m} partits` : `${n} ${n > 1 ? tr`partits` : tr`partit`}`}. ${next ? tr`Sabràs si passes cap a les ${hour(end + RESULT - 10 * MIN)}. Llavors, tria ${hour(begins(next))}.` : split ? tr`Per pujar més d'un nivell el mateix dia, deixa només les primeres hores i, si passes, tria les següents.` : ""}`;
}
let later = 0;
// Els botons canvien a l'instant; el càlcul s'espera que acabis de tocar. Si marques tot el primer dia i prou, torna a ser el de sempre, i demà es mirarà el dia que toqui
function use(ids) {
  const all = openSlots(), l = all.filter(s => ids.includes(s.id)); if (!l.length) return; const first = firstDay(all); state.only = l.length === first.length && l.every(s => first.includes(s)) ? [] : idsOf(l);
  games(); clearTimeout(later); later = setTimeout(() => { touch(); render(1); }, 250);
}
// Mínima i màxima d'un dia. Si es creuen, l'altra la segueix
$("times").addEventListener("change", e => {
  const d = e.target.dataset, day = d.from || d.to; if (!day) return; const x = openSlots().filter(s => s.day === day), at = k => x.findIndex(s => s.id === $("times").querySelector(`[data-${k}="${day}"]`).value); let a = at("from"), z = at("to"); if (a > z) d.from ? z = a : a = z;
  use([...idsOf(chosen().filter(s => s.day !== day)), ...idsOf(x.slice(a, z + 1))]);
});
function flip(ids) { const on = idsOf(chosen()), off = ids.some(x => on.includes(x)); use(off ? on.filter(x => !ids.includes(x)) : [...on, ...ids]); }
const status = (x, mixed, days) => { if (x.live) return course(x); const h = (days ? dayShort(x.t) + " " : "") + hour(x.t); return sure(x) ? ["good", mixed ? "✓ " + h : tr`Titular`] : x.off ? ["bad", cap1(trs(x.off))] : x.av ? ["bad", tr`Dubte`] : x.ps < .7 ? ["bad", tr`Titular ${pct(x.ps)}`] : ["", h]; };
const figs = new Map(), warm = new Map(), portrait = () => { const img = new Image(); img.alt = ""; img.referrerPolicy = "no-referrer"; return img; };      // warm: fotos ja carregades, a punt per a la foto gran
function cast(team, way) {
  const want = new Set(team.map(x => x.s)); figs.forEach((el, s) => { if (want.has(s)) return; figs.delete(s); el.style.setProperty("--way", way || 1); el.classList.add("gone"); setTimeout(() => el.remove(), 330 * pace()); });
  for (const x of team) {
    let el = figs.get(x.s); if (!el && (el = soon.get(x.s))) { soon.delete(x.s); figs.set(x.s, el); el.classList.remove("soon"); const img = el.firstChild; if (img.complete && img.naturalWidth) el.classList.remove("in"); }
    if (!el) { el = document.createElement("div"); el.style.setProperty("--way", way || 1); let img = warm.get(x.s); el.className = img ? "fig" : "fig in"; if (!img) { img = portrait(); img.onload = () => requestAnimationFrame(() => el.classList.remove("in")); photo(img, x.f, 665); } el.append(img); $("cast").append(el); figs.set(x.s, el); }
    el.dataset.c = x.col; el.style.setProperty("--c", x.col); el.classList.toggle("sel", !!pick && pick.i === x.i);
  }
}
// El boost de la carta i el +50% de capità ja són dins dels punts que es veuen, i es diu sempre al costat
const boost = w => w > 1.0001 ? tr`boost\u00a0+${Math.round((w - 1) * 100)}%` : tr`sense\u00a0boost`, CAPT = tr`capità\u00a0+50%`;
const added = x => !x.cap ? x.w > 1.0001 ? boost(x.w) + tr`, ja\u00a0sumat` : boost(x.w) : x.w > 1.0001 ? tr`${boost(x.w)} i ${CAPT}, ja\u00a0sumats` : CAPT + tr`, ja\u00a0sumat`;
// En joc es veuen els punts de veritat, i al costat els que l'app n'esperava
const shows = x => !x.live ? Math.round(x.pt) : x.real ? whole(gets(x)) : "–", notes = x => x.live ? tr`n'esperava\u00a0${Math.round(x.pt)}` : added(x);
// ---------- Notes dels últims partits ----------
// Com les pinta Sorare: una barra fina de punta rodona per partit, amb l'alçada i el color de la nota. La que es mira es queda encesa i les altres s'apaguen.
// bouts: els últims deu, del més antic al més nou. v: nota (null si no va jugar); st: titular; m: minuts; d: dia; t: [casa, fora, gols, gols]; o: rival; did: accions decisives
const LAST = 5, bouts = x => {
  const p = x.q || D.players.find(p => p.s === x.s) || {}; return (p.r || []).map((r, k) => {
    const [g, m, ...a] = (p.e || [])[k] || [], b = (D.past || [])[g]; return { v: r ? r[0] : null, st: r ? r[1] : 0, m, d: b && b[0], t: b && b.slice(1), o: b && p.h && b[p.h[k] === "1" ? 2 : 1], did: a.flatMap((n, i) => i % 2 ? [] : [[D.acts[n], a[i + 1]]]) };
  }).reverse();
};
const band = v => v === null ? 0 : 1 + [20, 35, 50, 60, 75, 100].filter(x => v >= x).length, note = v => v === null ? "–" : Math.round(v);      // els set colors de Sorare; 0, no va jugar
const stick = (g, k) => `<i class="n${band(g.v)}${g.v === null || g.st ? "" : " su"}" style="--v:${clip(g.v ?? 0, 0, 100)};--k:${k}"><b>${note(g.v)}</b></i>`;
// Què hi va fer, amb un dibuix per a cada mena d'acció: pilota, gol; bota, assistència o penal provocat; escut, jugada decisiva en defensa; guant, porteria a zero o, en blau, penal aturat. En vermell, les que resten
const ICON = { goals: "gol", goal_assist: "ass", assist_penalty_won: "ass", last_man_tackle: "def", clearance_off_line: "def", clean_sheet_60: "cs", penalty_save: "cs cy", red_card: "red", own_goals: "gol bad", penalty_conceded: "err", error_lead_to_goal: "err" };
const draw = (c, n = 1) => `${n > 1 ? `<em>${n}</em>` : ""}<svg class="${c}"><use href="#i-${c.split(" ")[0]}"/></svg>`, icons = did => { const m = new Map(); did.forEach(([k, n]) => ICON[k] && m.set(ICON[k], (m.get(ICON[k]) || 0) + n)); return `<span class="ic">${[...m].map(([c, n]) => `<span>${draw(c, n)}</span>`).join("")}</span>`; };
const said = l => l.map(g => `${g.v === null ? tr`no va jugar` : note(g.v)}${g.o ? ` ${tr`contra ${side(g.o)}`}` : ""}`).join(", "), said5 = x => { const l = bouts(x).slice(-LAST); return l.length ? tr`, últimes notes: ${l.map(g => g.v === null ? tr`no va jugar` : note(g.v)).join(", ")}` : ""; };
// Un partit de la gràfica: la barra amb la nota, què hi va fer i contra qui. old: els que a la foto del PC només surten quan la càmera va al jugador
const match = (g, k, l, tag) => `<${tag} style="--k:${k}" class="m${tag === "span" && l.length - k > LAST ? " old" : ""}${g.v === null ? " no" : ""}"${tag === "button" ? ` data-bar="${k}" aria-label="${esc(said([g]))}${g.did.length ? `: ${esc(join(g.did.map(many)))}` : ""}"` : ""}>${stick(g, k)}${icons(g.did)}<span class="op">${g.o ? esc(side(g.o)) : ""}</span></${tag}>`;
// form: a la foto, de costat i del més antic al més nou. log: a les fitxes, un per línia, amb el més nou a dalt; tocar-ne un en diu el resultat i la resta
const form = x => { const l = bouts(x); return l.length ? `<span class="fm ten" data-fm="${esc(x.s)}">${l.map((g, k) => match(g, k, l, "span")).join("")}</span>` : ""; };
const log = (l, id = "") => `<div class="fm log" data-fm="${esc(id)}">${l.map((g, k) => match(g, k, l, "button")).join("")}</div>`;
// La curta, per a les llistes: només les barres dels últims cinc
// Quan juga, a sota del nom: el dia (al mòbil, sense el número) i l'hora; amb el partit començat, com va
const kick = x => { const go = x.live && begun(x); return `<span class="hr${go ? " " + course(x)[0] : ""}">${go ? esc(course(x)[1]) : `${wd(x.t)} <i>${local(x.t, { day: "numeric" })}</i> ${hour(x.t)}`}</span>`; };
const spark = x => { const l = bouts(x).slice(-LAST); return l.length ? `<span class="fm" data-fm="${esc(x.s)}">${l.map(stick).join("")}</span>` : ""; };
const mini = x => { const v = x.q && x.q.a[3], l = spark(x); return l ? `<span class="mini">${l}${v ? `<b class="n${band(v)}">${note(v)}</b>` : ""}</span>` : ""; };
const recap = l => { const p = l.filter(g => g.v !== null), v = p.length && sum(p.map(g => g.v)) / p.length; return `<strong>${tr`Últims ${l.length} partits`}</strong><span>${v ? `${tr`mitjana`} <b class="n${band(v)}">${note(v)}</b>` : tr`no n'ha jugat cap`}</span>`; };
const LAND = { "gb-eng": tr`Anglaterra`, "gb-sct": tr`Escòcia`, "gb-wls": tr`Gal·les`, "gb-nir": tr`Irlanda del Nord` }, side = n => /^[a-z]{2}(-|$)/.test(n) ? LAND[n] || new Intl.DisplayNames([LANG], { type: "region" }).of(n.slice(0, 2).toUpperCase()) : brief(n);
const result = t => `${esc(side(t[0]))}\u00a0${t[2]}-${t[3]}\u00a0${esc(side(t[1]))}`, dayOf = t => local(t, { day: "numeric", month: "short" });
const AGAINST = ["red_card", "own_goals", "penalty_conceded", "error_lead_to_goal"], feats = g => g.did.map(a => `<em${AGAINST.includes(a[0]) ? ' class="bad"' : ""}>${many(a)}</em>`).join(", ");
const told = g => `<span>${g.t ? `<strong>${result(g.t)}</strong>` : ""}${g.d ? ` · ${local(g.d, { day: "numeric", month: "numeric" })}` : ""}</span><span>${g.v === null ? !g.t ? tr`no va jugar` : g.m === 0 ? tr`a la banqueta` : tr`no convocat` : `${g.st ? tr`titular` : tr`suplent`}${g.m ? tr`, ${g.m} min` : ""}`}${g.did.length ? ` · ${feats(g)}` : ""}</span>`;
const which = (el, x) => { const l = [...el.children], k = l.findIndex(c => x < c.getBoundingClientRect().right); return k < 0 ? l.length - 1 : k; }, of = el => el.l ||= bouts({ s: el.dataset.fm }).slice(-el.children.length);      // de cada gràfica, els partits en el mateix ordre que les barres
function mark(el, k = null) { if ((el.k ?? null) === k) return; el.k = k; el.classList.toggle("look", k !== null); [...el.children].forEach((c, n) => c.classList.toggle("on", n === k)); }
// El primer cop, una onada de llum recorre les barres de la primera fitxa que es mira: així es veu que es poden tocar
function hint(el) { if (still || !el || store.get("arcade5-forma")) return; store.set("arcade5-forma", 1); [...of(el), 0].forEach((_, k, l) => setTimeout(() => looked.has(el.dataset.fm) || mark(el, k < l.length - 1 ? k : null), 300 + k * 110)); }
// PC: el ratolí encén una barra i surt quin partit era
const tip = document.createElement("div"); tip.id = "tip"; tip.hidden = true; document.body.append(tip); let aim = null;
function leave() { if (aim) mark(aim); aim = null; tip.hidden = true; }
function hover(el, k) {
  if (aim !== el) leave(); aim = el; mark(el, k); const g = of(el)[k]; if (tip.of !== g || tip.hidden) { tip.of = g; tip.innerHTML = told(g); tip.hidden = false; }
  const r = el.getBoundingClientRect(), c = el.children[k].getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, x = clip(c.left + c.width / 2 - w / 2, 10, innerWidth - w - 10), y = r.bottom + h + 4 < innerHeight ? Math.min(r.bottom + 10, innerHeight - h - 3) : r.top - h - 8; tip.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
// Fitxes: tocar un partit n'obre o en tanca el detall. looked: el que hi ha obert de cada jugador
const looked = new Map();
function unfold(el, k) {
  el.querySelector(".dt")?.remove(); mark(el, k); [...el.children].forEach((c, n) => c.setAttribute("aria-expanded", n === k)); store.set("arcade5-forma", 1); if (k !== null) el.children[k].insertAdjacentHTML("beforeend", `<span class="dt">${told(of(el)[k])}</span>`);
  if (el.dataset.fm) k === null ? looked.delete(el.dataset.fm) : looked.set(el.dataset.fm, k);
}
let team = [], shown = "", five_ = "";      // qui surt a la foto, amb quin color i, per saber si ha canviat, tots cinc noms
// ---------- Moviment ----------
// Una alineació que encara no has vist es presenta jugador per jugador, amb el nom en gran, i al final la càmera s'obre a tots cinc. Si ja la coneixes, entren de cop. Mai no bloqueja res: un toc atura la presentació
const small = matchMedia("(max-width:1023px)"), again = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
let scene = 0, opened = false, finale = null, halted = 0;
async function arrive(live) {
  finale = null; if (small.matches) centre(-1); else camera(null); if (still) return;
  const me = ++scene, st = $("stage"), on = () => me === scene, grown = [$("names"), $("rows")], tour = !live && store.get("arcade5-vist") !== five_;
  const grow = () => { grown.forEach(el => again(el, "neo")); setTimeout(() => on() && grown.forEach(el => el.classList.remove("neo")), 1800); };
  const all = () => { grow(); const v = view(), b = $("odds").querySelector("b"); if (v && v.t && b) { b.v = 0; count(b, v.t.p, x => pct(x), 1100); } setTimeout(() => on() && st.classList.remove("play"), 1500); };
  st.classList.remove("dark", "play", "tour"); if (opened) { smoke.flash(1.1); return grow(); } opened = true;
  st.classList.add("dark"); await Promise.race([Promise.allSettled([...$("cast").querySelectorAll(".fig:not(.gone) img")].map(i => i.decode())), wait(1800)]); if (!on()) return;
  st.classList.replace("dark", "play"); smoke.flash(1.5); if (!tour) return all();
  st.classList.add("tour"); finale = all; for (const x of [...team].sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot))) { camera(x.col); await wait(x.slot === "GK" ? 820 : 640); if (!on() || !finale) return; } skip();
}
// S'acaba la presentació, sola o amb un toc: la càmera s'obre i surt tota la resta
function skip(e) { if (!finale) return; const all = finale; finale = null; if (e && e.type === "pointerdown") halted = Date.now(); store.set("arcade5-vist", five_); $("stage").classList.remove("tour"); camera(null); all(); }
// La càmera va al jugador d'aquesta columna i deixa els altres a les fosques; sense columna, s'obre a tots cinc
function camera(col) {
  const st = $("stage"), x = team.find(x => x.col === col), f = x ? String(col) : ""; if ((st.dataset.f || "") === f) return;
  st.dataset.f = f; st.style.setProperty("--at", x ? col : 2); st.classList.toggle("one", !!x); figs.forEach(el => el.classList.toggle("hot", !!x && +el.dataset.c === col)); lit(); if (!x) return shown && smoke.color(shown);
  const g = glow(x.club); st.style.setProperty("--h", g); smoke.color(g); $("big").innerHTML = `<small>${x.cap ? tr`Capità` : ONE[x.slot]}</small><b>${esc(short(x))}</b>`; $("big").style.setProperty("--n", Math.max(6, short(x).length)); again($("big"), "in");
}
// Al mòbil, les fitxes es passen amb el dit i la càmera les segueix. here: la que hi ha al mig, per columna; -1, la de l'equip
let here = -1, sliding = 0;
const lit = () => [...$("names").children].forEach((el, k) => { el.classList.toggle("hot", $("stage").dataset.f === String(k)); el.classList.toggle("now", small.matches && k === here); });
const front = () => here < 0 ? $("team") : $("cards").children[here];
function stand(col) { if (col === here && $("stage").dataset.f === (col < 0 ? "" : String(col))) return; here = col; camera(col < 0 ? null : col); lit(); tall(); $("dots").style.setProperty("--i", col + 1); if (col >= 0) hint(front()?.querySelector(".fm")); }
// La filera fa l'alçada de la fitxa que es mira: la de l'equip és curta i les dels jugadors, llargues
const tall = () => { const el = small.matches && front(); if (el) $("rows").style.setProperty("--H", el.scrollHeight + "px"); }, sized = new ResizeObserver(tall); [$("sum"), $("coach")].forEach(el => sized.observe(el));
function centre(col, smooth) { const r = $("rows"), el = col < 0 ? $("team") : $("cards").children[col]; if (!el) return; if (!smooth) { stand(col); sliding = Date.now() + 400; } r.scrollTo({ left: el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2, behavior: smooth && !still ? "smooth" : "auto" }); }
$("rows").addEventListener("scroll", () => { if (!small.matches || pick || Date.now() < sliding) return; const r = $("rows"), mid = r.scrollLeft + r.clientWidth / 2, off = el => Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid), l = [$("team"), ...$("cards").children]; stand(l.indexOf(l.reduce((a, b) => off(b) < off(a) ? b : a)) - 1); }, { passive: true });
// El que es veu de l'equip (punts esperats i què has de fer) és la primera fitxa al mòbil i, al PC, va a la dreta
const place = () => { (small.matches ? $("sum") : $("coach")).append($("others")); if (small.matches) $("team").append($("sum"), $("coach")); else { $("view").before($("sum")); $("view").after($("coach")); camera(null); } lit(); };
place(); small.addEventListener("change", place);
// PC: la càmera va al jugador que assenyales, i la foto té fondària i segueix el ratolí
const colAt = x => [...$("names").children].findIndex(el => x < el.getBoundingClientRect().right);
// aiming: el ratolí baixa cap a la gràfica oberta. Pel camí pot passar per sobre d'un altre jugador: la càmera no hi va si no s'hi para
let trail = [], late = 0;
function aiming(e) {
  trail.push([e.clientX, e.clientY]); const [x, y] = trail.length > 4 ? trail.shift() : trail[0], dy = e.clientY - y, r = $("names").querySelector(".hot .fm")?.getBoundingClientRect(); if (!r || dy <= 0) return false;
  const at = e.clientX + (e.clientX - x) / dy * Math.max(0, r.top - e.clientY); return at > r.left && at < r.right;
}
document.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || small.matches || dlg.open) return; const st = $("stage"), r = st.getBoundingClientRect(); if (st.classList.contains("tour")) return;
  clearTimeout(late); if (!pick) {
    const down = aiming(e), own = e.target.closest("#names .fm"), k = own ? [...$("names").children].indexOf(own.closest(".who")) : e.target.closest("#stage") && !e.target.closest("#level") && e.clientY > r.top + r.height * .28 ? colAt(e.clientX) : null;
    if (down && !own && k !== null) late = setTimeout(() => pick || camera(k), 250); else camera(k);
  }
  if (still) return;
  st.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(3)); st.style.setProperty("--my", (e.clientY / innerHeight * 2 - 1).toFixed(3)); if (!pick) smoke.shift((e.clientX / innerWidth - .5) * .05);
}, { passive: true });
addEventListener("scroll", () => $("tiles").classList.toggle("stuck", scrollY > 38), { passive: true });      // enganxat a dalt, el selector porta fons
["pointerdown", "wheel", "keydown"].forEach(k => document.addEventListener(k, skip, { passive: true, capture: true }));
// Només es torna a pintar el que ha canviat: si no, cada mig minut les barres tornarien a créixer
const put = (el, html) => { if (el.html === html) return false; el.innerHTML = el.html = html; load(el); return true; };
function stage(way) {
  const v = view(), T = feat ? feat.T : state.target; $("level").innerHTML = `<b>${T}</b><small>${tr`Nivell`} <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></small>`; $("level").setAttribute("aria-label", tr`Nivell ${T}. Toca per canviar el nivell o les vides`);
  if (!v) { team = []; cast([], way); put($("names"), ""); put($("cards"), ""); $("odds").hidden = true; five_ = ""; return; }
  $("odds").hidden = false; team = v.live ? columns(Object.values(v.live.who).map(x => ({ ...x, live: true })).sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot))) : five(v.t);
  const star = pick && team.find(x => x.i === pick.i) || team.find(x => x.cap) || team[0], g = glow(star.club), mixed = new Set(team.map(x => x.t)).size > 1, days = new Set(team.map(x => dayShort(x.t))).size > 1; $("stage").style.setProperty("--g", g); $("stage").dataset.sel = pick ? star.col : ""; if (g !== shown) { shown = g; smoke.color(g); } else smoke.redraw();
  cast(team, way); put($("names"), team.map(x => { const [c, s] = status(x, mixed, days), more = c && !x.live ? status(x)[1] : ""; return `<button style="--i:${x.col}" class="who ${x.cap ? "cap" : ""} ${pick && pick.i === x.i ? "sel" : ""}" data-p="${x.live ? "" : x.i}" aria-label="${tr`${x.cap ? tr`Capità, ` : ""}${ONE[x.slot]}: ${esc(x.n)}, ${esc(x.team)} contra ${esc(x.opp)}, ${x.live && x.real ? `${tr`${shows(x)} punts,`} ` : ""}${Math.round(x.pt)} punts esperats${s ? ", " + s : ""}${said5(x)}`}"><span class="pos ${x.slot === "EX" ? "ex" : ""}">${ONE[x.slot]}</span><span class="nm">${esc(short(x))}</span>${kick(x)}<span class="tm">${esc(brief(x.team))}</span><span class="ln"><span class="vs">${tr`vs ${esc(brief(x.opp))}`}</span><span class="st ${c}">${more}</span></span><span class="pt">${shows(x)}</span><span class="bo">${notes(x)}</span>${form(x)}</button>`; }).join("")); rows();
  $("odds").classList.toggle("live", !!v.live); if (v.live) { const x = v.live; $("odds").innerHTML = scored(x) ? `<b>${whole(reach(x))}</b><small>${tr`de ${x.T} punts`}</small>` : `<b class="say">${tr`En joc`}</b><small>${tr`fins ${at(x.until)}`}</small>`; } else { if (!$("odds").querySelector("small")) $("odds").innerHTML = "<b></b><small></small>"; count($("odds").querySelector("b"), v.t.p, x => pct(x)); $("odds").querySelector("small").textContent = tr`de passar`; }
  fit($("names")); lit(); const now = team.map(x => x.s).join(); if (now === five_) return; five_ = now; looked.clear(); leave(); arrive(!!v.live);
}
// Al mòbil, una fitxa per jugador, en el mateix ordre que la foto
function rows() {
  const v = view(), sent_ = !v || !!v.live || !!(planOf()[v.t.k] || {}).sent;
  const fresh = put($("cards"), [...team].sort((a, b) => a.col - b.col).map(x => {
    const [c, s] = x.live ? begun(x) ? course(x) : ["", ""] : sure(x) ? ["good", tr`titular`] : x.off ? ["bad", trs(x.off)] : x.av ? ["bad", tr`dubte`] : x.ps < .7 ? ["bad", tr`titular ${pct(x.ps)}`] : ["", ""];
    return `<article class="line ${x.cap ? "cap" : ""}" style="--g:${glow(x.club)}" data-p="${x.live ? "" : x.i}"><div class="tx"><span class="k"><b class="${x.slot === "EX" ? "ex" : ""}">${ONE[x.slot]}</b>${x.cap ? `<i>${tr`Capità`}</i>` : ""}</span><span class="nm">${esc(short(x))}</span><span class="tm">${esc(brief(x.team))} <span>${tr`vs ${esc(brief(x.opp))}`}</span></span><span class="vs">${x.live && begun(x) ? `<span class="${c}">${esc(s)}</span>` : `${dayShort(x.t)} ${hour(x.t)}${s ? ` <b class="${c}">${esc(s)}</b>` : ""}`}</span></div><span class="pt">${shows(x)}<small>${notes(x)}</small></span>${x.live ? "" : `<div class="do">${x.cap || sent_ ? "" : `<button class="btn" data-cap="${x.i}">${tr`Fes-lo capità`}</button>`}<button class="btn" data-pick="${x.i}">${tr`Canvia'l`}</button><button class="btn" data-card="${x.i}">${tr`Fitxa`}</button></div>`}${bouts(x).length ? `<div class="last"><p>${recap(bouts(x))}</p>${log(bouts(x).reverse(), x.s)}</div>` : ""}</article>`;
  }).join("")); if (fresh) $("cards").querySelectorAll(".log").forEach(el => { sized.observe(el); el.l = bouts({ s: el.dataset.fm }).reverse(); if (looked.has(el.dataset.fm)) unfold(el, looked.get(el.dataset.fm)); });
}
// El selector: al mòbil, quatre pestanyes sota la capçalera, i la que es mira porta el nom sencer; al PC, una llista. Els botons no es tornen a crear: així el nom i la ratlla llisquen d'un a l'altre
function tiles() {
  const plan = planOf(), el = $("tiles"); if (!el.firstChild) el.innerHTML = "<button></button>".repeat(LIVES); el.style.setProperty("--i", cur);
  [...el.children].forEach((b, k) => {
    const v = T4[k], live = v && v.live, real = live && scored(live), x = v && !live ? plan[v.t.k] : null, st = !v ? "off" : live ? "live" : x && x.lost ? "lost" : x && x.sent ? "sent" : "", none = k >= state.lives ? tr`gastada` : tr`buida`, got = real ? whole(reach(live)) : 0;
    const c = v && (live ? live.who[live.cap] || Object.values(live.who)[0] : P[v.t.cap]), say = !v ? none === tr`buida` ? tr`: no hi ha prou cartes` : tr`: vida gastada` : tr`, capità ${c.n}${live ? tr`, en joc${real ? tr`, ${got} punts de ${live.T}` : ""}` : tr`, ${pct(v.t.p)} de passar${st === "sent" ? tr`, enviada` : st ? tr`, amb un canvi` : ""}`}`;
    b.className = `tile ${st}${v && k === cur ? " on" : ""}${real && reach(live) >= live.T ? " done" : ""}`; if (v) { b.dataset.go = k; delete b.dataset.level; } else { b.dataset.level = ""; delete b.dataset.go; }
    b.setAttribute("aria-pressed", !!v && k === cur); b.setAttribute("aria-label", tr`Alineació ${k + 1}${say}`); b.style.setProperty("--v", real ? clip(reach(live) / live.T, 0, 1) : 0);
    put(b, `<span class="w">${tr`Alineació&nbsp;`}</span><span class="n">${k + 1}</span>${st === "sent" ? '<i class="tag">✓</i>' : st === "lost" ? '<i class="tag al">!</i>' : ""}<span class="q">${!v ? none : !live ? pct(v.t.p) : real ? `${got}<small>/${live.T}</small>` : tr`en joc`}</span>`);
  });
}
function summary() {
  const v = view(), el = $("sum").firstElementChild; $("others").hidden = !v || !!v.live; if (!v) { el.innerHTML = ""; return; }
  const said = sum(team.map(x => Math.round(x.pt || 0))), real = v.live && scored(v.live); if (!el.querySelector("b")) el.innerHTML = '<p><span></span><b></b></p><div class="way" aria-hidden="true"><i></i><small></small></div>';
  el.querySelector("span").innerHTML = real ? `${tr`Punts fins ara`}<small>${tr`de ${said} esperats`}</small>` : `${tr`Punts esperats`}<small>${tr`boost i capità ja sumats`}</small>`; 
  // La ratlla: fins on arriben els punts i on és el nivell
  const T = v.live ? v.live.T : state.target, n = real ? reach(v.live) : said, top = Math.max(T, said) * 1.06, way = el.lastElementChild; way.style.setProperty("--v", clip(n / top, 0, 1)); way.style.setProperty("--t", T / top); way.className = "way" + (real ? n >= T ? " done" : " run" : ""); way.lastElementChild.textContent = tr`nivell ` + T;
  count(el.querySelector("b"), n, x => real ? dec(x, 2) : Math.round(x));
}
// Quantes de les primeres val la pena enviar, comptant les que ja ho estan
const advised = () => Math.max(toSend(SEL, R), R.list.map(t => !!(planOf()[t.k] || {}).sent).lastIndexOf(true) + 1);
// La frase que diu què has de fer ara
function coach() {
  if (!R) return; const el = $("coach").firstElementChild, v = view(), plan = planOf(), gone = R.list.map(t => !!(plan[t.k] || {}).sent), n = advised(), q = upTo(R, n), out = gone.filter(Boolean).length, btn = $("sent"), t = v && v.t, x = t && plan[t.k]; $("coach").classList.remove("alert");
  btn.hidden = !t; if (t) { btn.classList.toggle("yes", !!x?.sent); btn.classList.toggle("on", !x?.sent && Date.now() >= firstOf(t) - D.params.xi_min * MIN); btn.firstElementChild.textContent = x?.sent ? tr`✓ Enviada` : tr`Ja l'he enviat`; btn.setAttribute("aria-pressed", !!x?.sent); btn.disabled = !!(x?.sent && x.oid && knows()); }
  const bad = R.list.map((t, k) => [t, plan[t.k]]).find(([, y]) => y && y.lost);
  if (bad) { const [t, y] = bad, now = t.i.filter(i => !y.pins[P[i].s]).map(i => esc(short(P[i]))), k = T4.findIndex(z => z.t === t) + 1; $("coach").classList.add("alert"); el.innerHTML = `<b>${tr`Alineació ${k}: ${join(y.lost.map(z => `${esc(z.n)} ${esc(trs(z.why))}`))}.`}</b> ${y.was ? tr`Canvia-ho a Sorare: posa-hi` : tr`Hi ha entrat`} ${join(now)}${y.lost.some(z => z.cap) ? tr`, amb ${esc(short(P[t.cap]))} de capità` : ""}${y.was && !y.oid ? tr`, i torna-la a marcar` : ""}.`; return; }
  const seen = state.log.filter(y => state.news.includes(y.id)), won = seen.find(y => y.ok), n_ = seen.length, two = (l, r) => `<div class="yn">${l}${r}</div>`;
  const slim = seen.find(y => y.fix && y.got !== null && y.T - y.got <= 5), saved = slim ? ` ${tr`${state.fell ? tr`Si a Sorare no tornes a començar, una` : tr`Una`} correcció de punts encara la pot salvar, fins ${when(slim.lock)}.`}` : "";
  if (n_) { btn.hidden = true; el.innerHTML = `<b>${won ? tr`Nivell ${won.T} passat${won.got ? ` ${tr`amb ${dec(won.got, 2)} punts`}` : ""}!` : `${n_ > 1 ? tr`${n_} alineacions no hi han arribat` : tr`No hi ha arribat`}${seen.every(y => y.got !== null) ? tr`: ${join(seen.map(y => dec(y.got, 2)))} de ${seen[0].T}` : ""}.`}</b> ${won ? won.T === state.target ? tr`És l'últim.` : tr`${won.late ? tr`Sorare n'ha corregit els punts. ` : ""}Ara vas pel ${state.target}, amb ${state.lives} vides.` : (state.fell ? tr`Era l'última vida: tornes al ${state.target}, amb ${state.lives}.` : tr`Et ${state.lives > 1 ? tr`queden ${state.lives} vides` : tr`queda 1 vida`}.`) + saved}${two(`<button class="btn" data-log><span>${tr`Historial`}</span></button>`, `<button class="btn" data-seen><span>${tr`D'acord`}</span></button>`)}`; return; }
  const old = doubt(); if (old) { btn.hidden = true; el.innerHTML = `<b>${tr`Ha passat l'alineació de ${esc(short(old.who[old.cap] || cast5(old)[0]))}${scored(old) ? tr`, amb ${dec(reach(old), 2)} punts` : ""}?`}</b>${two(`<button class="btn" data-won="1"><span>${tr`Sí, ha passat`}</span></button>`, `<button class="btn" data-won="0"><span>${tr`No, ha fallat`}</span></button>`)}`; return; }
  if (v && v.live) {
    const y = v.live, got = reach(y), go_ = cast5(y).filter(q => !ended(q)), wait_ = go_.length ? tr`${go_.length > 1 ? tr`Queden ${go_.length} jugadors` : tr`Queda 1 jugador`} per acabar.` : tr`Sorare ho valida 5 minuts després de l'últim xiulet.`;
    el.innerHTML = !scored(y) ? `<b>${tr`En joc.`}</b> ${tr`Aquí sortiran els punts de cadascú.`}` : got >= y.T ? `<b>${tr`Ja hi arriba: ${dec(got, 2)} de ${y.T}.`}</b> ${wait_}` : go_.length ? `<b>${tr`Falten ${dec(y.T - got, 2)} punts.`}</b> ${wait_}` : `<b>${tr`Es queda en ${dec(got, 2)} de ${y.T}.`}</b> ${wait_}`; return;
  }
  if (!R.list.length) { el.innerHTML = left() ? `<b>${tr`Falten jugadors${R.missing && R.missing.length ? ": " + join(R.missing.map(k => MANY[k].toLowerCase())) : ""}.`}</b> ${tr`Marca més hores o més dies.`}` : `<b>${tr`Totes les vides són en joc.`}</b> ${tr`Quan acabin els partits podràs tornar a enviar.`}`; return; }
  if (!out && waiting().some(d => !dayOdds(d))) { el.innerHTML = `<b>${tr`Mirant els dies que venen`}…</b> ${tr`Així sabràs quantes n'has d'enviar.`}`; return; }
  const only = n < Math.min(left(), R.list.length), odds = tr`${pct(q)} de passar`;
  // Quantes avui i per a quins dies es guarden les altres
  const spared = left() - n, days = only || !n ? saveFor(spared) : [], dayName = d => { const t = +new Date(d + "T12:00:00Z"); return near(t) || (t - Date.now() < 6 * DAY ? local(t, { weekday: "long" }) : dayLong(t)); }, rest = join(days.map(x => dayName(x.d))), all_ = Math.min(left(), R.list.length);
  // La millor combinació de dies, encara que surti més a compte esperar: tu tries. Enviant totes les vides que queden
  const mix = out ? [] : mixDays(), r_ = mix.length ? answer(idsOf(mix), state.target) : null, p_ = r_ ? upTo(r_, left()) : 0, on_ = [...new Set(mix.map(s => s.day))], many = r_ ? Math.min(left(), r_.list.length) : 0;
  const mixed = r_ && p_ >= upTo(R, all_) + .02 ? `<div class="yn"><button class="btn" data-use="${esc(idsOf(mix).join(" "))}"><span>${on_.length > 1 ? tr`Combina ${join(on_.map(d => dayShort(begins(mix.find(s => s.day === d)))))}` : tr`Mira ${dayShort(begins(mix[0]))}`}: ${many > 1 ? tr`${pct(p_)} amb ${many}` : pct(p_)}</span></button></div>` : "";
  if (!n) {
    const top = days.map(x => [x.d, dayOdds(x.d) ? dayOdds(x.d).all[all_ - 1] : x.p(LEVELS.indexOf(state.target), all_)]).sort((a, b) => b[1] - a[1])[0], now = SEL.every(id => near(begins(openSlots().find(s => s.id === id))) === TODAY);
    el.innerHTML = `<b>${now ? tr`Avui, cap.` : tr`Amb aquests partits, cap.`}</b> ${top ? `${spared > 1 ? tr`Guarda les ${spared} vides per a ${rest}.` : tr`Guarda la vida per a ${rest}.`} ${tr`${all_ > 1 ? tr`Si n'envies ${all_}` : tr`Si l'envies`}, ${pct(upTo(R, all_))} de passar; ${dayName(top[0])}, ${pct(top[1])}.`}` : tr`Guarda les vides.`}${mixed}`; return;
  }
  const head = out === n ? `${n > 1 ? tr`Les ${n} enviades` : tr`Enviada`}: ${odds}` : out ? tr`Envia'n ${n - out} més: ${odds}` : only ? n > 1 ? tr`Envia només les ${n} primeres: ${odds}` : tr`Envia només la primera: ${odds}` : n > 1 ? tr`Envia les ${n}: ${odds}` : tr`Envia-la: ${odds}`;
  const mine = edited(t), first = t ? Math.min(...t.i.map(i => P[i].t)) : 0, late = t ? t.i.filter(i => P[i].t - first > 45 * MIN && !sure(P[i])).length : 0, shut = `${near(first) === TODAY ? "" : dayShort(first) + " "}${at(first)}`;
  const tail = mine ? `${tr`L'has canviada tu.`} <button data-undo>${tr`Torna a la proposta`}</button>`
    : t.i.every(i => sure(P[i])) ? tr`Onzes confirmats. Tanca ${shut}.` : late ? tr`Es tanca ${shut}, amb el primer partit.` : tr`Onzes ${near(first) === TODAY ? "" : dayShort(first - D.params.xi_min * MIN) + " "}${at(first - D.params.xi_min * MIN)}. Tanca ${at(first)}.`;
  el.innerHTML = `<b>${head}.</b> ${only && !mine ? (days.length ? spared > 1 ? tr`Guarda les altres ${spared} vides per a ${rest}.` : tr`Guarda l'altra vida per a ${rest}.` : tr`Guarda les altres vides.`) + " " : ""}${tail}${mine ? "" : mixed}`;
}
// ---------- Moments ----------
// Enviar, nivell passat i vida perduda. Quan comencen, tot ja és desat: només tapen el canvi, i un toc els salta.
// feat: què ha passat i encara no s'ha vist. film: el moment que es veu ara; paint: encara falta pintar la pantalla nova, i mentrestant render() no toca res; move: encara falta passar a l'altra alineació
// La lentitud va amb durades (--slow al full d'estils): si es canvia la velocitat d'una transició en marxa, Safari fa un parpelleig
const OUT = "cubic-bezier(.2,.9,.2,1)", INTO = "cubic-bezier(.4,0,1,1)", MID = "cubic-bezier(.4,0,.2,1)";
function pace() { return film ? film.k : 1; }
const free = off => !still && !film && !pick && !dlg.open && !document.hidden && !app.hidden && $("hello").hidden && (off || scrollY < $("stage").clientHeight / 2);
function roll(k, play, paint = null) {
  save(); const f = film = { k, paint, l: [], x: [] }; app.style.setProperty("--slow", k); app.classList.add("rolling");
  f.wait = ms => new Promise(r => setTimeout(() => film === f && r(), ms * k)); f.show = () => { const p = f.paint; f.paint = null; p(f); };
  f.move_ = (el, kf, ms, late = 0, easing = OUT) => { const a = el.animate(kf, { duration: ms * k, delay: late * k, easing, fill: "both" }); f.l.push(a); return a; };
  f.add = (html, to) => { const t = document.createElement("template"); t.innerHTML = html; const el = t.content.firstChild; f.x.push(el); to.append(el); return el; };
  f.quiet = async () => { f.k = 1; app.style.removeProperty("--slow"); for (let n = 0; n < 120 && $("stage").matches(".dark,.play,.tour"); n++) await new Promise(r => setTimeout(() => film === f && r(), 100)); f.k = k; app.style.setProperty("--slow", k); };      // primer s'acaba l'entrada, a la seva velocitat
  play(f).catch(e => console.error(e)).then(() => film === f && cut());
}
// S'acaba, sol o amb un toc, i sempre deixa la pantalla com ha de ser. stay: sense passar a l'altra alineació
function cut(stay) {
  const f = film; if (!f) return; film = null; f.l.forEach(a => a.cancel()); f.x.forEach(el => el.remove()); app.style.removeProperty("--slow"); app.classList.remove("rolling");
  if (f.wide) { $("stage").classList.remove("tour", "film", "home"); camera(null); } if (f.paint) f.paint(f); if (f.move && !stay) f.move(); soon.forEach(el => el.remove()); soon.clear();
}
document.addEventListener("pointerdown", e => { if (!film) return; const own = !film.paint && !film.move, to = e.target.closest("#tiles,#head"); cut(!!to); if (own || to) return; halted = Date.now(); e.stopPropagation(); }, { capture: true, passive: true });      // si encara faltava el canvi, el toc no fa res més
document.addEventListener("keydown", () => cut(), true); document.addEventListener("visibilitychange", () => document.hidden && cut());
// Els que han d'entrar es posen abans, gairebé invisibles: així Safari ja els té pintats i no hi ha cap instant sense jugadors
const soon = new Map();
function ahead(l) { for (const x of l) if (!figs.has(x.s) && !soon.has(x.s)) { const el = document.createElement("div"), img = portrait(); el.className = "fig in soon"; el.dataset.c = x.col; el.style.setProperty("--c", x.col); el.style.setProperty("--way", 1); img.onload = () => soon.has(x.s) || requestAnimationFrame(() => el.classList.remove("in")); photo(img, x.f, 665); el.append(img); $("cast").append(el); soon.set(x.s, el); } }
// Enviar: el botó s'omple, es dibuixa el ✓, s'encén el de la pestanya i, al cap de 2 segons, passa a la següent
function stamp(next, on) {
  roll(2.17, async f => {
    const b = $("sent"); f.move_(b, [{ scale: 1 }, { scale: .98, offset: .35 }, { scale: 1 }], 230);
    const s = f.add(`<span class="sweep" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>${tr`Enviada`}</span>`, b); f.move_(s, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], 340, 60, MID); f.move_(s.querySelector("path"), [{ strokeDashoffset: 20 }, { strokeDashoffset: 0 }], 200, 340);
    await f.wait(360); f.show(); const tag = $("tiles").children[cur].querySelector(".tag"); if (tag) f.move_(tag, [{ scale: .5, opacity: 0 }, { scale: 1, opacity: 1 }], 260); if (!f.move) { await f.wait(200); f.move_(s, [{ opacity: 1 }, { opacity: 0 }], 160); return f.wait(160); }
    ahead(five(T4[next()].t)); await f.wait(560); s.remove(); const m = f.move; f.move = null; m(); await f.wait(680);
  }, f => { render(); const k = next(); if (k > 0) f.move = () => on(k, true); });
}
// Nivell passat: el número vell s'omple i marxa, puja el nou i torna al seu lloc amb les vides plenes
function climb({ T: up, from }, way) {
  roll(1 / .3, async f => {
    const st = $("stage"); await f.quiet();
    f.wide = true; if (small.matches && here >= 0) centre(-1); camera(null); camera(2); st.classList.add("tour", "film"); const glow_ = () => st.style.setProperty("--gl", getComputedStyle(st).getPropertyValue("--g")); glow_();
    const v = f.add('<div class="veil"></div>', st), o = f.add(`<div id="feat" aria-hidden="true"><small>${tr`Nivell passat`}</small><div><b>${up}</b><b class="glow">${up}</b><b class="fill">${up}</b></div></div>`, st), [s, box] = o.children, [a, g, l] = box.children, edge = st.querySelector(".edge"), next = state.target;
    f.move_(edge, [{ opacity: 1 }, { opacity: 0 }], 300); f.move_(v, [{ opacity: 0 }, { opacity: .5 }], 450); f.move_(s, [{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], 400, 200); f.move_(a, [{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], 400, 120);
    f.move_(l, [{ "--ple": "0%" }, { "--ple": "135%" }], 650, 520, MID); f.move_(g, [{ opacity: 0 }, { opacity: 1 }], 650, 520, MID);      // la resplendor va a part: retallada amb el farciment, deixava una ratlla de banda a banda
    await f.wait(1500); for (const e of [a, g, l]) f.move_(e, [{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -45%" }], 260, 0, INTO); f.move_(s, [{ opacity: 1 }, { opacity: 0 }], 200, 0, INTO);
    await f.wait(160); const n = f.add(`<b>${next}</b>`, box); f.move_(n, [{ opacity: 0, translate: "0 45%" }, { opacity: 1, translate: "0 0" }], 420); let r; for (let k = 0; k < 30 && !(r = answer(SEL, state.target)); k++) await new Promise(r => setTimeout(() => film === f && r(), 100)); if (r && r.list[0]) ahead(five(r.list[0]));
    await f.wait(760); st.classList.remove("tour"); st.classList.add("home"); camera(null); f.show(); glow_(); f.move_(v, [{ opacity: .5 }, { opacity: 0 }], 500); f.move_(edge, [{ opacity: 0 }, { opacity: 1 }], 500);
    const b = $("level").querySelector("b"), x = document.createRange(); x.selectNodeContents(b); const to = x.getBoundingClientRect(), at = n.getBoundingClientRect(); f.move_(n, [{ transform: "none" }, { transform: `translate(${to.left + to.width / 2 - at.left - at.width / 2}px,${to.top + to.height / 2 - at.top - at.height / 2}px) scale(${b.offsetHeight / n.offsetHeight})` }], 520, 0, MID);
    [...$("life").children].slice(from, state.lives).forEach((h, k) => f.move_(h, [{ scale: 0 }, { scale: 1.35, offset: .55 }, { scale: 1 }], 320, k * 110)); await f.wait(520); st.classList.remove("home"); o.remove(); await f.wait(200);
  }, () => render(way));
}
// Vida perduda: el cor es parteix i cau. Si era l'última, després tornen a sortir totes quatre
function crack({ from, left }, first) {
  if ($("life").getBoundingClientRect().bottom <= 0) return;
  roll(1, async f => {
    if (first) { await f.quiet(); f.show(); } const l = [...$("life").children];
    f.move_($("coach").firstElementChild, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], 260, 190);
    for (const h of l.slice(left, from)) { const r = h.getBoundingClientRect(); for (const [cp, x, a] of [["polygon(0 0,58% 0,40% 38%,60% 60%,48% 100%,0 100%)", -9, -38], ["polygon(58% 0,100% 0,100% 100%,48% 100%,60% 60%,40% 38%)", 9, 38]]) f.move_(f.add(`<span class="half" aria-hidden="true" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:${cp}">${HEART}</span>`, document.body), [{ transform: "none", opacity: 1 }, { transform: "scale(1.9)", opacity: 1, offset: .25 }, { transform: `translate(${x * .4}px,0) rotate(${a * .3}deg) scale(1.9)`, opacity: 1, offset: .42, easing: INTO }, { transform: `translate(${x}px,34px) rotate(${a}deg) scale(1.4)`, opacity: 0 }], 640, 0, "ease-out"); }
    if (!left) l.forEach((h, k) => f.move_(h, [{ scale: 0 }, { scale: 1.35, offset: .55 }, { scale: 1 }], 320, 560 + k * 70)); await f.wait(left ? 680 : 1100);
  }, first ? () => render() : null);
}

// ---------- Totes, o una de sola ----------
// La pantalla principal té la primera en gran i, a sota, les altres en bàsic: les cares, com arriben i quantes opcions tenen. Tocar-ne una (o la seva pestanya) l'obre sencera, i «‹ Totes» torna on eres
const seen_ = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("up"); seen_.unobserve(e.target); } }), { threshold: .3 });
function strips() {
  const el = $("rest"), l = cur || pick ? [] : T4.slice(1), plan = planOf(), n = R ? advised() : 0; trace(); app.classList.toggle("solo", cur > 0); app.classList.toggle("all", l.length > 0); el.hidden = !l.length; if (!l.length) return;
  while (el.children.length > l.length) el.lastChild.remove(); while (el.children.length < l.length) { const b = document.createElement("button"); b.className = "strip"; b.innerHTML = '<span class="ti"></span><span class="pics"></span><span class="txt"></span>'; el.append(b); if (still) b.classList.add("up"); else seen_.observe(b); }
  l.forEach((v, j) => {
    const b = el.children[j], [name, pics, txt] = b.children, k = j + 1, live = v.live, real = live && scored(live), x = live ? null : plan[v.t.k], st = live ? "live" : x && x.lost ? "lost" : x && x.sent ? "sent" : "", five5 = live ? columns(Object.values(live.who).map(q => ({ ...q, live: true })).sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot))) : five(v.t);
    const star = five5.find(q => q.cap) || five5[0], g = glow(star.club), pts = sum(five5.map(q => Math.round(q.pt || 0))), first = Math.min(...five5.map(q => q.t)), spare = !live && st !== "sent" && R.list.indexOf(v.t) >= n, big = live ? real ? `<b>${whole(reach(live))}</b><small>${tr`de ${live.T} punts`}</small>` : `<b class="say">${tr`En joc`}</b><small>${tr`fins ${at(live.until)}`}</small>` : `<b>${pct(v.t.p)}</b><small>${tr`de passar`}</small>`;
    const foot = live ? [tr`n'esperava ${pts}`, ""] : [tr`${pts} punts esperats`, st === "lost" ? `<span class="bad">${tr`Cal un canvi`}</span>` : st === "sent" ? tr`Enviada` : spare ? tr`Millor guardar la vida` : tr`Es tanca ${near(first) === TODAY ? "" : dayShort(first) + " "}${at(first)}`];
    b.dataset.open = k; b.five = five5; b.classList.toggle("live", !!live); b.style.setProperty("--g", g); b.style.setProperty("--v", real ? clip(reach(live) / live.T, 0, 1) : 0); b.classList.toggle("done", !!real && reach(live) >= live.T);
    b.setAttribute("aria-label", tr`Alineació ${k + 1}, ${live ? real ? tr`${whole(reach(live))} de ${live.T} punts` : tr`en joc` : tr`${pct(v.t.p)} de passar`}: ${join(five5.map(q => q.n + (q.cap ? tr`, capità` : "")))}. Toca per obrir-la`);
    // el títol, a sobre de la targeta. Les cares i els textos, per separat: en joc, quan canvien els punts no s'han de tornar a carregar les fotos
    put(name, tr`Alineació ${k + 1}${st === "sent" ? '<i class="tag">✓</i>' : st === "lost" ? '<i class="tag al">!</i>' : ""}`);
    put(pics, `<span class="bg" style="background-image:${fum(g).replace(/"/g, "")}"></span><span class="crew">${five5.map(q => `<span class="f" data-c="${q.col}" style="--c:${q.col}">${pic(q, 665).replace("<img", '<img loading="lazy"')}</span>`).join("")}</span><span class="fl"></span>`);
    put(txt, `<span class="od">${big}</span><span class="nms">${five5.map(q => `<span class="${q.cap ? "cap" : ""}"><span class="nm">${esc(short(q))}</span>${kick(q)}${spark(q)}</span>`).join("")}</span><span class="ft"><span>${foot[0]}</span><span>${foot[1]}</span></span>`);
  });
}
if (!fumImg.complete) fumImg.addEventListener("load", () => { document.querySelectorAll(".strip .pics").forEach(x => x.html = null); if (T4.length) strips(); }, { once: true });
let from = 0, leaving = false;              // from: on eres de la pantalla principal quan n'has obert una; leaving: s'està traient de l'historial del navegador la que s'ha tancat
// La petita que toques puja i creix fins a fer-se la gran; en tornar, s'encén un moment perquè vegis d'on venies
// born: mentre creix, els jugadors, el color i els números ja són els que has tocat, sense passar pels de l'altra
const grow = b => { const st = $("stage"), r = b.getBoundingClientRect(); if (still) return () => {}; st.classList.add("born"); document.querySelectorAll("#odds b,#sum b").forEach(x => x.v = null); setTimeout(() => st.classList.remove("born"), 600); return () => smoke.snap() || st.animate([{ transform: `translateY(${Math.round(r.top)}px) scale(${r.width / st.clientWidth})`, clipPath: `inset(0 0 ${Math.round(Math.max(0, st.clientHeight - r.height))}px 0 round 30px)` }, { transform: "none", clipPath: "inset(0 0 0 0 round 0px)" }], { duration: 480, easing: "cubic-bezier(.2,.9,.2,1)" }); };
// Amb el selector o lliscant, l'alçada no es mou, tret que ja fossis avall, amb les petites a la vista
function go(k, own) {
  if (film && !own) cut(true);
  k = clip(k, 0, T4.length - 1); if (k === cur) return; const w = Math.sign(k - cur), low = !cur && !$("rest").hidden && $("rest").getBoundingClientRect().top < innerHeight * .6; if (!cur) from = scrollY; cur = k; if (pick) pick = null, document.body.classList.remove("edit"); stage(w); tiles(); summary(); coach(); strips(); if (low) scrollTo(0, 0);
}
async function openOne(b) {
  const k = +b.dataset.open, was = cur; if (k >= T4.length) return;
  // Les fotos ja són a la petita, però Safari triga uns instants a posar-les en un altre lloc: s'esperen perquè la gran no surti buida
  if (!still) { const l = b.five.map(x => { const img = portrait(); photo(img, x.f, 665); return [x.s, img]; }); await Promise.race([Promise.allSettled(l.map(([, img]) => img.decode())), wait(150)]); if (cur !== was || pick || dlg.open || k >= T4.length) return; l.forEach(([s, img]) => img.complete && img.naturalWidth && warm.set(s, img)); }
  const up = grow(b); go(k); warm.clear(); scrollTo(0, 0); up(); $("back").focus({ preventScroll: true });
}
function openAll() { const k = cur; if (!k) return; go(0); scrollTo(0, from); const b = $("rest").querySelector(`[data-open="${k}"]`); if (!b) return; b.focus({ preventScroll: true }); still || b.animate([{ filter: "brightness(1.6)" }, { filter: "none" }], 600); }
// «Enrere», del mòbil o del navegador, també torna a totes. Si hi ha una finestra oberta o s'està canviant un jugador, primer tanca això
const deep = () => !!(window.history.state || {}).solo;
function trace() { if (leaving) return; if (cur && !deep()) window.history.pushState({ solo: 1 }, ""); else if (!cur && deep()) { leaving = true; window.history.back(); } }
if (deep()) window.history.replaceState(null, ""); window.history.scrollRestoration = "manual";
addEventListener("popstate", () => { if (leaving) { leaving = false; return trace(); } if (!cur || deep()) return; if (dlg.open) { dlg.close(); return trace(); } if (pick) { closePick(); return trace(); } openAll(); });

// ---------- Canviar un jugador ----------
let filter = "", term = "", ranked = null, back = 0;
function openPick(i) {
  camera(null);
  const v = view(); if (!v || v.live) return; const x = team.find(x => x.i === i) || team[0], was = pick; if (!was) back = scrollY; pick = { i: x.i, slot: x.slot, at: Object.fromEntries(team.map(x => [x.s, x.col])) }; filter = ""; term = ""; ranked = null;
  document.body.classList.add("edit"); strips(); scrollTo(0, 0); stage(0); picker(); if (!was) { const f = $("pick").querySelector("[data-close]"); f && f.focus({ preventScroll: true }); } setTimeout(() => { smoke.redraw(); fit($("names")); }, 60);
}
function closePick() { pick = null; document.body.classList.remove("edit"); stage(0); if (small.matches) centre(here); tiles(); summary(); coach(); strips(); scrollTo(0, back); setTimeout(() => fit($("names")), 60); }
// Tots els teus jugadors que hi poden anar, de més a menys punts esperats
function rivals() {
  const t = view().t, old = P[pick.i], allow = pick.slot === "EX" ? ["DEF", "MID", "FWD"] : [old.p], on = new Set(question(SEL, state.target).games), mine = new Set(t.i.filter(i => i !== pick.i).map(i => P[i].s)), used = busy(state.target), held = p => p.i !== pick.i && planOf().filter((x, k) => x && x.sent && k !== t.k && x.pins[p.s]).length + (used.get(p.s) || 0) >= p.b.length;
  return P.filter(p => (on.has(p.g) && !later_(p, on) || p.i === pick.i) && allow.includes(p.p) && (p.i === pick.i || !mine.has(p.s))).map(p => { const u = p.i === pick.i ? t.w[t.i.indexOf(p.i)] : E.weight(p.i, Math.min(taken(p.s, t.k), p.b.length - 1)); return { p, w: u, pt: points(p.i, u), held: held(p), no: !!p.off || gone(p) || held(p), full: p.i !== pick.i && taken(p.s, t.k) >= p.b.length }; }).sort((a, b) => a.no - b.no || b.pt - a.pt);
}
function swapped(t, a, b, w) { const i = t.i.map(z => z === a ? b : z), ws = t.i.map((z, k) => z === a ? w : t.w[k]); return { ...t, i, w: ws, cap: t.cap !== a && capOf(planOf()[t.k]) ? t.cap : E.captain(i) }; }
function picker() {
  const v = view(); if (!v || v.live) return closePick(); if (!v.t.i.includes(pick.i)) { const x = team.find(x => x.slot === pick.slot) || team[0]; pick = { ...pick, i: x.i, slot: x.slot }; ranked = null; stage(0); }
  const t = v.t, p = P[pick.i], x = planOf()[t.k], own = edited(t), sent = x && x.sent, box = $("pick"), key = JSON.stringify([pick.i, pick.slot, SEL, state.target, t.i, t.cap, R.list.length, solved.size && question(SEL, state.target).key]); if (box.key !== key) { ranked = null; box.key = key; }
  if (!box.querySelector("#cands") || box.sent !== !!sent || box.slot !== pick.slot + t.k) {
    box.slot = pick.slot + t.k; box.sent = !!sent; box.innerHTML = `<div class="ph"><h2></h2><button class="btn on" data-close><span>${tr`Fet`}</span></button></div><div class="acts"></div>${sent ? "" : `<div class="filt row ${pick.slot === "EX" ? "ex" : ""}"><input id="find" type="search" placeholder="${tr`Busca un jugador teu`}" aria-label="${tr`Busca un jugador teu`}" autocomplete="off">${pick.slot === "EX" ? ["", "DEF", "MID", "FWD"].map(k => `<button class="btn" data-filter="${k}"><span>${k ? MANY[k] : tr`Tots`}</span></button>`).join("") : ""}</div>`}${sent ? "" : `<div class="hd"><span></span><span>${tr`punts`}</span><span>${tr`passar`}</span></div>`}<div id="cands"></div>`; $("cands").scrollTop = 0;
  }
  box.querySelector("h2").textContent = tr`${pick.slot === "EX" ? tr`5è home` : MANY[p.p]}: ara, ${short(p)}`;
  box.querySelector(".acts").innerHTML = sent ? `<p class="mut">${knows() ? tr`Aquesta ja és a Sorare. Canvia-la allà i aquí es posarà al dia sola.` : tr`Aquesta alineació està marcada com a enviada. Desmarca-la per canviar-la.`}</p>` : `<button class="btn ${t.cap === p.i ? "go" : ""}" data-cap="${p.i}" aria-pressed="${t.cap === p.i}"><span>${t.cap === p.i ? tr`És el capità` : tr`Capità`}</span></button><button class="btn" data-out="${esc(p.s)}"><span>${tr`No el vull`}</span></button><button class="btn" data-out="@${esc(p.club)}"><span>${tr`Sense ${esc(brief(p.team))}`}</span></button>${own ? `<button class="btn" data-undo><span>${tr`Refés-la`}</span></button>` : ""}<button class="btn" data-card="${p.i}"><span>${tr`Fitxa`}</span></button>`;
  if (sent) { $("cands").innerHTML = ""; return; } box.querySelector(".hd").firstElementChild.textContent = t.cap === p.i ? tr`Boost sumat, sense el +50% de capità` : tr`Boost ja sumat als punts`;
  if (!ranked) ranked = rivals(); box.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b.dataset.filter === filter)); list();
}
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function list() {
  const t = view().t, l = ranked.filter(c => (!filter || c.p.p === filter) && (!term || plain(c.p.n + " " + c.p.team).includes(plain(term)))).slice(0, 60), dayed = new Set(l.map(c => dayShort(c.p.t))).size > 1, job = list.job = Symbol();
  $("cands").innerHTML = l.map(({ p, w, pt, no, full, held }) => {
    const now = p.i === pick.i, other = full && R.list.findIndex(z => z.k !== t.k && z.i.some(i => P[i].s === p.s)) + 1, [c, say] = state.out["@" + p.club] ? ["bad", tr`Equip tret. Toca per tornar-lo`] : state.out[p.s] ? ["bad", tr`Tret. Toca per tornar-lo`] : held ? ["", tr`Ja el tens enviat`] : other ? ["", tr`És a la ${other}`] : status(p, true, dayed);
    return `<button class="card ${now ? "now" : ""} ${no ? "no" : ""}" style="--g:${glow(p.club)}" data-p="${p.i}" ${gone(p) ? `data-back="${esc(state.out["@" + p.club] ? "@" + p.club : p.s)}"` : now || p.off || held ? "data-info" : `data-swap="${p.i}"`} aria-label="${tr`${esc(p.n)}, ${esc(p.team)} contra ${esc(p.opp)}, ${Math.round(pt)} punts esperats, ${boost(w)}${said5(p)}`}"><span class="im">${pic(p)}</span><span class="tx"><b>${esc(short(p))}</b><small>${tr`${esc(brief(p.team))} vs ${esc(brief(p.opp))}`}</small><span class="lo"><small class="${c}">${say}</small>${no ? "" : mini(p)}</span></span><span class="pt">${p.off ? "–" : Math.round(pt)}<small>${boost(w)}</small></span><span class="q" data-q="${p.i}">${no ? "" : now ? pct(t.p) : "…"}</span></button>`;
  }).join("") || `<p class="mut">${tr`No tens cap jugador així en aquests partits.`}</p>${filter || term ? `<button class="btn" data-clear><span>${tr`Mostra'ls tots`}</span></button>` : ""}`; load($("cands"));
  // Què passaria amb cadascun, sense aturar la pantalla
  const todo = l.filter(c => !c.no && c.p.i !== pick.i), step = () => { if (list.job !== job || !pick) return; const t0 = performance.now(); while (todo.length && performance.now() - t0 < 14) { const c = todo.shift(), q = c.q ??= score(swapped(t, pick.i, c.p.i, c.w)).p, el = $("cands").querySelector(`[data-q="${c.p.i}"]`); if (el) { el.textContent = pct(q); el.className = "q " + (q > t.p + .004 ? "good" : q < t.p - .004 ? "bad" : ""); } } if (todo.length) setTimeout(step, 0); }; setTimeout(step, 30);
}
// El canvi es veu a l'instant; les altres alineacions es refan darrere
function swap(b) {
  const t = view().t, a = pick.i, c = ranked.find(c => c.p.i === b), n = swapped(t, a, b, c ? c.w : E.weight(b, 0)); Object.assign(n, score(n)); const k = R.list.indexOf(t); R = { ...R, list: R.list.with ? R.list.with(k, n) : R.list.map(z => z === t ? n : z) };
  const old = mineAt(t.k).hand || {}, x = freeze(n); x.hand = { ...old, [P[b].s]: 1 }; delete x.hand[P[a].s]; x.lost = null; x.was = false; pick = { ...pick, i: b }; ranked = null; touch(); T4 = T4.map(z => z.t === t ? { t: n } : z); render(1);
}

// ---------- Fitxa del jugador ----------
const STAT = { goals: [tr`gol`, tr`gols`], goal_assist: [tr`assistència`, tr`assistències`], assist_penalty_won: [tr`penal provocat`, tr`penals provocats`], clearance_off_line: [tr`gol evitat sota pals`, tr`gols evitats sota pals`], last_man_tackle: [tr`entrada salvadora`, tr`entrades salvadores`], penalty_save: [tr`penal aturat`, tr`penals aturats`], clean_sheet_60: [tr`porteria a zero`, tr`porteries a zero`],
  red_card: [tr`vermella`, tr`vermelles`], own_goals: [tr`gol en pròpia`, tr`gols en pròpia`], penalty_conceded: [tr`penal comès`, tr`penals comesos`], error_lead_to_goal: [tr`error que acaba en gol`, tr`errors que acaben en gol`] };
const NAME = { mins_played: tr`Minuts jugats`, yellow_card: tr`Targetes grogues`, fouls: tr`Faltes comeses`, was_fouled: tr`Faltes rebudes`, error_lead_to_shot: tr`Errors que acaben en xut`, double_double: tr`Doble doble`, triple_double: tr`Triple doble`, triple_triple: tr`Triple triple`, poss_lost_ctrl: tr`Pilotes perdudes`, poss_won: tr`Pilotes recuperades`, long_pass_own_to_opp_success: tr`Passades llargues al camp rival`, duel_lost: tr`Duels perduts`, duel_won: tr`Duels guanyats`, interception_won: tr`Intercepcions`, big_chance_created: tr`Grans ocasions creades`, adjusted_total_att_assist: tr`Passades de xut`, accurate_pass: tr`Passades bones`, successful_final_third_passes: tr`Passades a l'últim terç`, accurate_long_balls: tr`Passades llargues bones`, missed_pass: tr`Passades fallades`, ontarget_scoring_att: tr`Xuts a porteria`, won_contest: tr`Regats bons`, pen_area_entries: tr`Entrades a l'àrea`, penalty_kick_missed: tr`Penals fallats`, big_chance_missed: tr`Grans ocasions fallades`, saves: tr`Aturades`, saved_ibox: tr`Aturades de xuts dins l'àrea`, good_high_claim: tr`Pilotes altes agafades`, punches: tr`Refusos de puny`, dive_save: tr`Estirades`, dive_catch: tr`Pilotes blocades en estirada`, cross_not_claimed: tr`Centres mal sortits`, six_second_violation: tr`Retenir massa la pilota`, gk_smother: tr`Sortides als peus`, accurate_keeper_sweeper: tr`Sortides fora de l'àrea`, goals_conceded: tr`Gols encaixats`, penalty_won: tr`Penals guanyats`, blocked_scoring_att: tr`Xuts bloquejats`, effective_clearance: tr`Refusos`, outfielder_block: tr`Xuts tapats`, won_tackle: tr`Entrades guanyades`, blocked_cross: tr`Centres tapats` };
const dec = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString(LOC), signed = n => (n >= .05 ? "+" : n <= -.05 ? "−" : "") + dec(Math.abs(n)), many = ([k, n]) => `${n} ${(STAT[k] || [k, k])[n > 1 ? 1 : 0]}`;
const cardsRead = {};
function open(html, cls = "") { sh.className = "sh " + cls; dlg.className = cls; sh.innerHTML = `<div class="xx"><button class="x" data-close aria-label="${tr`Tanca`}">✕</button></div>` + html; load(sh); if (!dlg.open) dlg.showModal(); sh.focus({ preventScroll: true }); dlg.scrollTop = 0; }
// Per què té aquests punts esperats: el que hi posa cada cosa
function why(p, w) {
  const g = SQ.games[p.g], xg = p.h ? g.xg : [g.xg[1], g.xg[0]], q = p.q, [tot, x] = A.expected(D.params, p.p, q.a, xg), ONEP = { GK: tr`un porter`, DEF: tr`una defensa`, MID: tr`un mig`, FWD: tr`un davanter` }[p.p], rows = [
    [tr`El normal per a ${ONEP} titular`, "", x.base, 1], [tr`El seu nivell`, q.a[0] ? tr`Mitjana de ${dec(q.a[1])} en ${q.a[0]} partits` : tr`Encara no té partits`, x.level], [tr`Forma`, q.a[2] ? tr`${dec(q.a[3])} de mitjana en ${q.a[2] > 1 ? tr`els últims ${q.a[2]} que ha jugat` : tr`l'últim que ha jugat`}` : tr`No ha jugat els últims partits`, x.form],
    [tr`Rival`, tr`${esc(brief(p.team))} fa ${dec(xg[0])} gols esperats i ${esc(brief(p.opp))}, ${dec(xg[1])}${g.odds ? tr`, segons les quotes` : ""}`, x.rival]];
  const share = sure(p) ? tr`És titular` : tr`Titular ${pct(p.ps)}`, e = p.off ? 0 : points(p.i, w);
  return `<div class="why">${rows.map(([a, b, v, first]) => `<div><span>${a}${b ? `<small>${b}</small>` : ""}</span><b class="${first ? "" : v >= .5 ? "good" : v <= -.5 ? "bad" : "mut"}">${first ? dec(v, 0) : signed(v)}</b></div>`).join("")}<div class="tot"><span>${tr`Punts esperats`}<small>${tr`${share}${w > 1.0001 ? tr`, boost +${dec((w - 1) * 100, 0)}%` : ""}. Si surt d'inici, ${dec(tot, 0)} sense boost`}</small></span><b>${Math.round(e)}</b></div></div>`;
}
// Per què sortirà o no de titular: què ha fet als últims partits del club i quants dies descansa
const DID = { T: tr`titular`, S: tr`suplent`, B: tr`banqueta`, N: tr`no convocat` };
function starts(p) {
  const l = p.q.l || "", n = l.split("T").length - 1, before = SQ.games.filter(g => [g.h[0], g.a[0]].includes(p.club) && new Date(g.t) < p.t).map(g => +new Date(g.t)), last_ = Math.max(0, ...before, +new Date(D.clubs[p.club][3] || 0)), rest = last_ ? Math.round((p.t - last_) / DAY) : 0; if (!l) return "";
  return `<h3>${tr`Sortirà de titular?`}</h3><p class="mut">${tr`${sure(p) ? tr`Ja és a l'onze.` : p.off ? tr`No: ${esc(trs(p.off))}.` : tr`${pct(p.ps)} de ser-ho i ${pct(p.pp)} de jugar.`} Als últims ${l.length} partits del ${esc(brief(p.team))} ha estat titular ${n === 1 ? tr`1 cop` : tr`${n} cops`}.${rest ? ` ${tr`L'equip hi arriba amb ${rest} ${rest > 1 ? tr`dies` : tr`dia`} de descans.`}` : ""}`}</p><div class="l5">${[...l].reverse().map(x => `<span class="${x}">${DID[x]}</span>`).join("")}</div>`;
}
function openCard(i, day) {                 // day: el partit que s'ha de veure primer, si s'hi ve des d'una línia de forma
  const p = P[i], x = team.find(x => x.i === i), w = x ? x.w : E.weight(i, 0), q = p.q, now = view(), can = pick && now && now.t && !x && !p.off && ranked && ranked.some(c => c.p.i === i && !c.no);
  const raw = Float32Array.from(E.sim(i).raw).sort(), good = Math.round(raw[Math.floor(raw.length * .9)] * w);
  open(`<div class="face"><div class="fum" style="background-image:${fum(glow(p.club))}"></div>${pic(p, 665)}<div class="ttl"><h2>${esc(p.n)}</h2><p><b>${esc(p.team)}</b><br>${ONE[p.p]}<span id="age"></span><br>${p.h ? tr`A casa contra` : tr`Fora contra`} ${esc(brief(p.opp))}<br>${cap1(when(p.t))}</p></div></div>
    <div class="k3"><div><b>${p.off ? 0 : Math.round(points(i, w))}</b>${tr`punts esperats${x && x.cap ? tr`, ${Math.round(x.pt)} de capità` : ""}`}</div><div><b>${p.off ? "–" : good}</b>${tr`en un bon partit`}</div><div><b class="${sure(p) ? "good" : p.off ? "bad" : ""}">${sure(p) ? tr`Sí` : p.off ? tr`No` : pct(p.ps)}</b>${sure(p) ? tr`surt a l'onze` : p.off ? esc(trs(p.off)) : tr`de ser titular`}</div></div>
    ${can ? `<button class="btn on" style="width:100%;min-height:52px" data-put="${i}"><span>${tr`Posa'l a l'alineació`}</span></button>` : ""}
    <p class="mut" style="margin:12px 0 0">${tr`Tens ${p.b.length > 1 ? tr`${p.b.length} unitats` : tr`1 unitat`}${p.b.some(b => b) ? ` (${p.b.slice(0, 6).map(b => b ? `+${b}%` : tr`sense boost`).join(", ")}${p.b.length > 6 ? "…" : ""})` : ""}.${p.av && !p.off ? ` <span class="bad">${esc(trs(p.av))}.</span>` : ""}`}</p>
    <h3>${tr`D'on surten els punts`}</h3>${why(p, w)}${starts(p)}<div id="more"><h3>${tr`Últims partits`}</h3><div class="skel"></div></div>`, "card-sheet");
  dlg.dataset.i = i; const s = p.s; (cardsRead[s] ||= call("fitxa", { j: s }).catch(e => { delete cardsRead[s]; throw e; })).then(c => { if (dlg.open && +dlg.dataset.i === i && $("more")) history(p, c, day); }).catch(() => { if ($("more") && +dlg.dataset.i === i) $("more").innerHTML = `<h3>${tr`Últims partits`}</h3><p class="mut">${tr`Ara no es poden llegir. Mitjana: ${dec(q.a[3])} en els últims ${q.a[2]} i ${dec(q.a[1])} en els últims ${q.a[0]}.`}</p>`; });
}
function history(p, c, day) {
  if (c.age) $("age").textContent = tr`, ${c.age} anys`; const l = c.games.map(g => ({ v: g.m ? g.sc : null, st: g.st, m: g.m || (g.b ? 0 : undefined), d: g.d, t: g.t, o: g.t ? g.t[g.h ? 1 : 0] : g.o, did: [...(g.plus || []), ...(g.minus || [])] })), played = c.games.filter(g => g.m > 0), tot = k => { const m = new Map(); c.games.forEach(g => (g[k] || []).forEach(([s, n]) => m.set(s, (m.get(s) || 0) + n))); return [...m].sort((a, b) => b[1] - a[1]); }, plus = tot("plus"), minus = tot("minus"), n = c.games.length, starts = c.games.filter(g => g.st).length;
  const known = c.games.some(g => g.cat), top = Math.max(1, ...c.stats.map(s => Math.abs(s[2])));
  const cat = {}; played.forEach(g => Object.entries(g.cat || {}).forEach(([k, v]) => cat[k] = (cat[k] || 0) + v)); const CAT = { GENERAL: tr`General`, DEFENDING: tr`Defensa¦joc`, POSSESSION: tr`Possessió`, PASSING: tr`Passada`, ATTACKING: tr`Atac`, GOALKEEPING: tr`Porteria` }, cats = Object.entries(CAT).filter(([k]) => cat[k]).map(([k, v]) => [v, cat[k] / Math.max(1, played.length)]), mc = Math.max(1, ...cats.map(x => Math.abs(x[1])));
  $("more").innerHTML = `<div class="k3"><div><b>${dec(c.l5, 0)}</b>${tr`mitjana últims&nbsp;5`}</div><div><b>${dec(c.l15, 0)}</b>${tr`mitjana últims&nbsp;15`}</div><div><b>${dec(c.l40, 0)}</b>${tr`mitjana últims&nbsp;40`}</div></div>
    <h3>${tr`Últims ${n} partits`}</h3><p class="mut">${tr`Titular en ${starts} de ${n}. Toca'n un per veure'l.`}</p>${log(l)}
    ${known ? `<h3>${tr`Jugades decisives`}</h3><div class="dec"><div><p class="good">${tr`A favor`}</p>${plus.length ? plus.map(x => `<p>${many(x).replace(/^(\d+)/, "<b>$1</b>")}</p>`).join("") : `<p class="mut">${tr`Cap en ${n} partits`}</p>`}</div><div><p class="bad">${tr`En contra`}</p>${minus.length ? minus.map(x => `<p>${many(x).replace(/^(\d+)/, "<b>$1</b>")}</p>`).join("") : `<p class="mut">${tr`Cap en ${n} partits`}</p>`}</div></div>
    ${cats.length ? `<h3>${tr`Què li dona punts a Sorare`}</h3><p class="mut">${tr`Punts per partit, a part de les jugades decisives.`}</p><div class="st2">${cats.map(([k, v]) => bar(k, signed(v), v, mc)).join("")}</div>` : ""}
    ${c.stats.length ? `<h3>${tr`Les estadístiques que hi pesen més`}</h3><div class="st2">${[...c.stats].sort((a, b) => Math.abs(b[2]) - Math.abs(a[2])).slice(0, 10).map(([k, , v, a]) => bar(`${NAME[k] || (STAT[k] ? cap1(STAT[k][1]) : cap1(k.replace(/_/g, " ")))} <span class="mut">${tr`${dec(a)} per partit`}</span>`, signed(v), v, top)).join("")}</div>` : ""}` : ""}`;
  const k = l.findIndex(g => g.d === day), el = $("more").querySelector(".log"); el.l = l; if (k >= 0) { unfold(el, k); $("more").scrollIntoView({ behavior: still ? "auto" : "smooth" }); }
}
const bar = (name, val, v, top) => `<div class="${v < 0 ? "n" : ""}"><span>${name}</span><span class="${v < 0 ? "bad" : "good"}">${val}</span><u><i style="left:0;width:${Math.abs(v) / top * 100}%"></i></u></div>`;

// ---------- Nivell, vides i compte ----------
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.2 12.3A5.6 5.6 0 0 1 11.1 4.4l.9.9.9-.9a5.6 5.6 0 0 1 7.9 7.9z"/></svg>';
const lifeRow = () => `<div class="lives">${Array.from({ length: LIVES }, (_, i) => `<button data-life="${i + 1}" class="${i < state.lives ? "y" : ""}" aria-pressed="${i < state.lives}" aria-label="${i + 1} ${i ? tr`vides` : tr`vida`}">${HEART}</button>`).join("")}</div>`;
function openLevel() {
  const cell = T => { const r = SQ && SEL.length ? answer(SEL, T) : null, n = r ? toSend(SEL, r, T) || 1 : 0; return `<button data-t="${T}" class="${T === state.target ? "on" : ""}" aria-pressed="${T === state.target}"><b>${T}</b><span>${r ? pct(upTo(r, n)) : "…"}</span></button>`; };
  const first = !dlg.open; if (first) open(`<h2>${tr`A quin nivell ets?`}</h2><p class="sub">${tr`Probabilitat de passar-lo amb els partits que tens triats.`}</p><div class="lv"></div><h2>${tr`Quantes vides et queden?`}</h2>${lifeRow()}<p class="mut">${tr`Cada alineació que envies en gasta una si falla. Si les perds totes, tornes a ${LEVELS[0]}.`}${knows() ? ` ${tr`El nivell i les vides es posen al dia sols, amb el que hi ha a Sorare.`}` : ""}</p>`, "level-sheet");
  sh.querySelector(".lv").innerHTML = LEVELS.map(cell).join(""); pump();
}
// Què va dir l'app de cada alineació enviada i què va passar
function openLog() {
  const l = state.log, known = l.filter(x => x.got !== null || x.ok !== null), hit = x => x.ok ?? x.got >= x.T, said = known.filter(x => x.say != null), row = q => `<p><span>${ONE[q.slot]}${q.cap ? tr`, capità` : ""}</span><b>${esc(q.n)}</b><i>${q.got ?? "–"}</i><small>${q.pt}</small></p>`;
  open(`<h2>${tr`Historial`}</h2>${l.length ? `<div class="k3"><div><b>${known.length}</b>${known.length === 1 ? tr`acabada` : tr`acabades`}</div><div><b>${known.filter(hit).length}</b>${tr`hi han arribat`}</div><div><b>${said.length ? dec(sum(said.map(x => x.say))) : "–"}</b>${tr`n'esperava l'app`}</div></div>${known.length < 20 ? `<p class="mut">${tr`Amb menys de 20 alineacions, la comparació encara depèn molt de la sort.`}</p>` : ""}
    <div class="log">${l.map(x => { const c = x.who.find(q => q.cap) || x.who[0], ok = hit(x); return `<details style="--g:${glow(c.club)}"><summary><span class="im">${pic(c).replace("<img", '<img loading="lazy"')}</span><span class="tx"><b>${esc(short(c))}</b><small>${tr`${cap1(dayLong(x.at))}, nivell ${x.T}`}</small><small>${x.say != null ? tr`L'app hi donava ${pct(x.say)}` : tr`Sense probabilitat guardada`}</small></span><span class="pt ${ok ? "good" : ""}">${x.got === null ? "–" : dec(x.got, 2)}<small>${x.ok === null ? tr`anul·lada` : ok ? tr`passada` : tr`no hi arriba`}</small></span></summary><div class="five"><p class="hd5"><span></span><b></b><i>${tr`fets`}</i><small>${tr`esperats`}</small></p>${[...x.who].sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot)).map(row).join("")}${x.oid && knows() ? "" : `<button data-forget="${esc(x.id)}">${tr`Esborra-la de l'historial`}</button>`}</div></details>`; }).join("")}</div><p class="mut">${tr`Els resultats s'envien sols i sense el teu nom, per saber si els percentatges de l'app encerten.`}</p>` : `<p class="sub">${tr`Encara no n'hi ha cap. Les que enviïs a Sorare hi sortiran soles: durant els partits en veuràs els punts i, en acabar, quedaran aquí amb el que l'app n'esperava.`}</p>`}`, "log-sheet");
}
// Tria de l'idioma: es desa i es torna a obrir la pàgina. Els avisos passen al nou idioma
const tongues = () => `<div class="tongues" role="group" aria-label="${tr`Idioma`}">${Object.entries(TONGUES).map(([k, n]) => `<button lang="${k}" data-tongue="${k}" class="${k === LANG ? "on" : ""}" aria-pressed="${k === LANG}">${n}</button>`).join("")}</div>`;
const openMenu = () => open(`<svg class="mark" aria-hidden="true"><use href="#mark"/></svg><nav><button data-home>${tr`Inici`}</button><button data-level>${tr`Nivell i vides`}</button><button data-log>${tr`Historial`}</button><button id="me">${tr`Compte i cartes`}</button><button data-bell>${tr`Avisos`}</button><button data-link>${tr`Enllaça un altre dispositiu`}</button><button data-help>${tr`Com funciona`}</button><button data-update>${tr`Actualitza`}</button></nav>${tongues()}${BY}`, "menu-sheet");
const KEY = [["gol", tr`Gol; en vermell, en pròpia porta`], ["ass", tr`Assistència o penal provocat`], ["def", tr`Jugada decisiva en defensa: treure un gol de la línia o aturar qui anava sol`], ["cs", tr`Porteria a zero`], ["cs cy", tr`Penal aturat`], ["red", tr`Targeta vermella`], ["err", tr`Penal comès o errada que acaba en gol`]];
const HELP = [[tr`Les quatre alineacions`, tr`La 1 surt en gran i, si baixes, hi ha les altres en petit. Toca'n una per obrir-la sencera, i «Totes», a dalt a l'esquerra, per tornar on eres. També les pots obrir amb el selector de dalt (al PC, a la dreta) o lliscant el dit sobre la foto. ✓ vol dir que ja l'has enviada, i ! que hi ha un canvi.`], [tr`La foto i les fitxes`, tr`Al mòbil, passa les fitxes amb el dit o toca un jugador i la càmera hi va; toca'l un altre cop per canviar-lo. Al PC n'hi ha prou d'assenyalar-lo i clicar.`], [tr`Quantes enviar`, tr`Cada una que falla costa una vida. L'app mira el nivell, les vides i els partits que queden de temporada, i et diu quantes en surten a compte. A partir de 400 sovint val més guardar vides per als dies amb molts partits.`], [tr`Punts esperats`, tr`Els que cada jugador hauria de fer de mitjana. El boost de la carta i el +50% del capità ja hi són sumats. El capità és el de més punts esperats sense comptar el boost, si no en tries un altre.`], [tr`Els últims 10 partits`, `${tr`De cada partit, el rival, la nota de Sorare i què hi va fer. Al mòbil són a la fitxa de cada jugador, amb el més nou a dalt. Al PC surten quan assenyales un jugador, amb el més nou a la dreta. Toca'n un, o posa-hi el ratolí, per veure'n el resultat i els minuts.`}</p><ul class="key">${KEY.map(([c, t]) => `<li>${draw(c)}${t}</li>`).join("")}</ul><p>${tr`Els colors són els de Sorare: vermell i taronja per sota de 35, groc fins a 49, verds de 50 a 74, blau de 75 amunt i blanc el 100. Una barra buida vol dir que va sortir de suplent, i un guió, que no va jugar.`}`], [tr`Quins partits`, tr`Toca els dies que vols i, a sota, treu o torna a posar les hores. Una alineació pot barrejar jugadors de tots els partits marcats.`], [tr`Canviar un jugador`, tr`La llista va de més a menys punts esperats, amb la probabilitat de passar que tindries amb cadascun. Mantén un jugador premut per veure'n la fitxa. «Reinicia», al costat de «Quins partits», treu tots els canvis fets a mà i torna a calcular les quatre alineacions. Les enviades no es toquen. Per tenir les últimes dades, estira la pantalla cap avall des de dalt de tot (a l'app instal·lada) o toca «Actualitza» al menú; de totes maneres, es posen al dia soles. Si fas servir l'app en més d'un lloc, «Enllaça un altre dispositiu», al menú, fa que comparteixin alineacions, nivell, vides i historial. A «Avisos», també al menú, pots demanar que t'avisi quan un jugador que has enviat no surt a l'onze.`],
  [tr`Les que envies`, tr`Envia-les a Sorare: l'app no ho pot fer per tu. Quan tornis a l'app, les llegeix soles del teu perfil públic, encara que no siguin les que et proposava. Si no surten de seguida, toca «Ja l'he enviat». Si algú no surt a l'onze, t'avisa i et proposa el canvi. Durant els partits en veus els punts i, quan Sorare les dona per bones o per fallades, l'app puja el nivell o treu la vida. Totes queden a l'historial.`], [tr`Probabilitat de passar`, tr`Cada partit se simula milers de vegades amb la mitjana de cada jugador, si sortirà de titular (lesions, descans i últims partits), el rival segons les quotes i qui juga contra qui: un davanter contra el teu porter resta. Compta l'alineació tal com està: quan surten els onzes i canvies qui no hi és, puja. El percentatge gran és d'aquesta alineació sola; el de la frase, de totes juntes.`]];
const openHelp = () => open(`<h2>${tr`Com funciona`}</h2>${HELP.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join("")}${BY}`, "help-sheet");
const ABOUT = [[tr`El nom`, tr`A les estadístiques de futbol, una «big chance» és una ocasió clara, de les que s'haurien de marcar. Aquí, són les alineacions amb més opcions de passar de nivell.`], [tr`Autoria`, tr`Creada i desenvolupada per Jaumevr86. © ${YEARS}, tots els drets reservats.`], [tr`Sorare`, tr`És una app independent: Sorare no l'ha feta ni hi té cap relació. Les dades i les fotos dels jugadors venen de Sorare i són dels seus propietaris.`],
  [tr`Les teves dades`, tr`No et demana contrasenya ni correu. Llegeix les cartes de l'usuari que escrius, que a Sorare són públiques. El nivell, les vides, les alineacions que marques i l'historial es queden en aquest aparell. Si n'enllaces un altre, també se'n desa una còpia al servidor de l'app, que només obren els teus dispositius i s'esborra si no s'obre en sis mesos. Amb els avisos activats, també l'adreça que dona el teu navegador per rebre'ls. Els resultats de les alineacions acabades s'envien sense el teu nom.`], [tr`Els càlculs`, tr`Les probabilitats són estimacions fetes amb partits ja jugats. No asseguren cap resultat.`]];
const openAbout = () => { const v = document.documentElement.dataset.v, day = t => `${local(t, { day: "numeric", month: "long", year: "numeric" })}, ${hour(t)}`; open(`<h2>${tr`Sobre l'app`}</h2>${ABOUT.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join("")}<p class="mut" style="margin-top:22px">${v ? `${tr`Versió: ${day(v)}.`}<br>` : ""}${D ? tr`Partits i jugadors: ${day(D.generated)}.` : ""}</p>`, "help-sheet"); };
const ago = t => `${near(t) === TODAY ? TODAY : dayLong(t)} ${at(t)}`;
function openMe() {
  const n = sum(Object.values(MY.cards).map(c => c[1].length)), app_ = matchMedia("(display-mode:standalone)").matches || navigator.standalone;
  open(`<h2>${esc(MY.name)}</h2><p style="margin-top:10px">${tr`${n.toLocaleString(LOC)} cartes${D.set ? ` ${tr`de la temporada ${esc(D.set.name)}, amb partits fins al ${local(D.set.last, { day: "numeric", month: "long" })}`}` : ""}.`}</p><p class="mut">${tr`Cartes llegides ${ago(MY.at)}. Partits i quotes, ${ago(D.generated)}.`}</p>
    <div class="list"><button class="btn" data-reread><span>${tr`Torna a llegir les meves cartes`}</span></button>${Object.keys(state.out).length || Object.keys(state.plans).length ? `<button class="btn" data-reset><span>${tr`Esborra els canvis que he fet`}</span></button>` : ""}<button class="btn" data-user><span>${tr`Canvia d'usuari`}</span></button></div><p id="note" class="mut" style="margin-top:14px" aria-live="polite">${app_ ? "" : tr`Per tenir-la com una app: Comparteix, i Afegeix a la pantalla d'inici.`}</p>`);
}

// ---------- Benvinguda ----------
function hello(step = "user", msg = "", typed = state.user) {
  const el = $("hello"); el.hidden = false; app.hidden = true; $("none").hidden = true; const bg = '<div class="fum"></div><div class="crew" aria-hidden="true"></div>', g = "#ff2d3f"; el.style.setProperty("--g", g);
  if (step === "user") {
    el.innerHTML = `${bg}<form><h1 class="logo"><img src="logo.svg" alt="Big Chance"><img src="pilota.svg" alt=""></h1><p>${tr`Les quatre millors alineacions amb les teves cartes de Sorare, amb la probabilitat de passar de nivell.`}</p><input id="user" aria-label="${tr`El teu usuari de Sorare`}" placeholder="${tr`El teu usuari de Sorare`}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${esc(typed)}"${msg ? ' class="no" aria-invalid="true"' : ""} aria-describedby="hint"><p id="hint" class="hint ${msg ? "err" : ""}" ${msg ? 'role="alert"' : ""}>${msg ? esc(msg) : tr`Només el nom, no cal contrasenya.`}</p><button class="btn on"><span>${tr`Llegeix les meves cartes`}</span></button></form>${tongues()}<footer class="foot">${foot()}</footer>`;
    const logo = el.querySelector(".logo"); Promise.allSettled([...logo.children].map(i => i.decode())).then(() => logo.classList.add("go"));       // la pilota entra quan el logo ja s'ha baixat
    el.querySelector("form").onsubmit = e => { e.preventDefault(); const u = $("user").value.trim().replace(/^@/, ""); if (u && MY && SQ && u.toLowerCase() === MY.u) { el.hidden = true; app.hidden = false; refreshCards().catch(() => {}); return render(1); } if (u) enter(u); };
  }
  if (step === "read") el.innerHTML = `${bg}<div class="box"><h2>${tr`Llegint les cartes de ${esc(msg)}`}</h2><div class="prog"><i></i></div><p id="read" aria-live="polite">${tr`Connectant amb Sorare`}</p></div>`;
  if (step === "level") el.innerHTML = `${bg}<div class="box"><h2>${tr`A quin nivell ets?`}</h2><div class="lv">${LEVELS.map(T => `<button data-lv="${T}" class="${T === (state.target || LEVELS[0]) ? "on" : ""}"><b>${T}</b><span>${tr`punts`}</span></button>`).join("")}</div><h2>${tr`Quantes vides et queden?`}</h2>${lifeRow()}<button class="btn on" data-start style="margin-top:14px"><span>${tr`Mostra les alineacions`}</span></button></div>`;
  const f = el.querySelector(".fum"), paint = () => f.style.backgroundImage = fum(g); if (fumImg.naturalWidth) paint(); else fumImg.addEventListener("load", paint, { once: true });
  data.then(() => { const c = el.querySelector(".crew"), l = D.players.filter(p => p.a[0] >= 20 && p.f).sort((a, b) => b.a[1] + b.a[3] / 4 - a.a[1] - a.a[3] / 4), one = l.filter((p, i) => l.findIndex(q => q.c === p.c) === i).slice(0, 5); if (c) c.innerHTML = [3, 1, 0, 2, 4].map((k, col) => one[k] ? `<div class="fig in" data-c="${col}" style="--c:${col}"><img alt="" referrerpolicy="no-referrer" data-f="${esc(one[k].f)}" data-w="665"></div>` : "").join(""); c.querySelectorAll("img").forEach(i => i.addEventListener("load", () => requestAnimationFrame(() => i.parentNode.classList.remove("in")))); load(c); }).catch(() => {});
}
async function enter(u) {
  hello("read", u); const tell = (r, n) => { if ($("read")) { $("read").textContent = tr`${r.toLocaleString(LOC)} de ${n.toLocaleString(LOC)} cartes`; $("hello").querySelector(".prog i").style.width = Math.min(100, r / Math.max(1, n) * 100) + "%"; } };
  try {
    const c = await readCards(u, tell); if (!Object.keys(c.cards).length) return hello("user", tr`Aquest usuari no té cartes de la temporada actual d'Arcade. Prova amb un altre nom.`, u);
    if (state.user && state.user !== c.u) { store.set("arcade5:" + state.user, state); Object.assign(state, { target: 0, lives: LIVES, only: [], out: {}, plans: {}, live: [], log: [], news: [], fell: 0, sig: "" }, store.get("arcade5:" + c.u, {})); } state.user = c.u; MY = c; store.set("arcade5-cartes", c); save(); const r = await call("nivell", { u: c.u }, 1).catch(() => null); if (r && r.T && r.set === c.set) Object.assign(state, { target: r.T, lives: r.lives }); await data; hello("level");
  } catch (e) { hello("user", e.status === 404 ? tr`Sorare no té cap usuari amb aquest nom. Copia'l del teu perfil de Sorare.` : e.status === 400 ? tr`Aquest nom no és vàlid. Escriu-lo com surt al teu perfil de Sorare, sense espais.` : tr`Ara no es poden llegir les cartes. Torna-ho a provar d'aquí a un minut.`, u); }
}

// ---------- Dades ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
async function call(path, q, tries = 4) {
  for (let k = 1; ; k++) {
    const r = await fetch(API + path + "?" + new URLSearchParams(q)).catch(() => null); if (r && r.ok) return r.json(); const st = r ? r.status : 0; if (k >= tries || st >= 400 && st < 429 || st === 404) throw Object.assign(Error("servidor " + st), { status: st });
    await wait((+(r && r.headers.get("retry-after")) || k) * 1000 + Math.random() * 400);
  }
}
async function readCards(user, tell) {
  const cards = {}; let read = 0, head;
  await Promise.all(["Goalkeeper", "Defender", "Midfielder", "Forward"].map(async (p, k) => { let a = ""; do { const r = await call("cartes", { u: user, p, ...(a && { a }) }); head = r; read += r.read; for (const [s, b] of r.cards) (cards[s] ||= [POS[k], []])[1].push(b); tell && tell(read, r.n); a = r.next; } while (a); }));
  for (const s in cards) cards[s][1].sort((x, y) => y - x); return { u: head.u, name: head.name, set: head.set, at: new Date().toISOString(), cards };
}
// Les cartes es tornen a llegir soles si fa més de sis hores; si res no ha canviat, la pantalla no es toca
async function refreshCards(force) {
  if (!MY || !force && Date.now() - new Date(MY.at) < 6 * HOUR) return false; const c = await readCards(state.user), same_ = JSON.stringify(c.cards) === JSON.stringify(MY.cards); MY = c; store.set("arcade5-cartes", c); if (!same_) { rebuild(); render(); } return !same_;
}
// Versió nova publicada: es recarrega sola, també des de la pantalla d'inici de l'iPhone. Si estàs fent alguna cosa, s'espera
let newer = "";
function renew(v, now) {
  if (film) return;
  if (v) newer = VER && VER !== "v=" + v ? v : ""; if (!newer || document.hidden || dlg.open || pick || document.activeElement === $("user")) return;
  const [was, t] = store.get("arcade5-versio", []); if (!now && was === newer && Date.now() - t < 5 * MIN) return;
  store.set("arcade5-versio", [newer, Date.now(), T4[cur] && T4[cur].t ? T4[cur].t.k : null]); const go = () => location.replace("./?v=" + newer); fetch("./", { cache: "reload" }).then(go, go);
}
async function getData(fresh) {
  if (fresh) asked = Date.now(); const r = await fetch("data.json" + (fresh ? "?t=" + asked : ver), fresh ? { cache: "no-store" } : {}); if (!r.ok) throw Error("data " + r.status); const d = await r.json(); if (fresh) renew(d.app); if (d.v !== 5 || !d.params.xi) throw Error("versió"); if (D && new Date(d.generated) <= new Date(D.generated)) return false; D = d; for (const k in LIVE) if (!d.games.some(g => g.id === k)) delete LIVE[k]; return true;
}
// Onzes al moment: l'hora abans de cada partit es demanen al servidor cada mig minut
async function lineups() {
  const l = D && SQ ? SQ.games.filter(g => { const t = new Date(g.t) - Date.now(); return t > 0 && t < 70 * MIN && !g.st.every(Boolean); }).map(g => g.id) : []; if (!l.length || Date.now() - liveAt < 25e3) return false; liveAt = Date.now();
  const r = await call("onzes", { g: l.slice(0, 30).join(",") }, 1).catch(() => null); if (!r) return false; let news = false; for (const [g, x] of Object.entries(r)) { const old = SQ.games.find(z => z.id === g); if (x.some((y, k) => y && !old.st[k])) { LIVE[g] = x; news = true; } } return news;
}
// Amb una finestra oberta no es refà res, perquè el que s'hi veu continuï valent: owed diu que en tancar-la cal tornar a pintar
let last = "", owed = false;
async function tick() {
  if (film || document.hidden || !MY || !$("hello").hidden || !SQ) return; await sync(); if (document.hidden || !$("hello").hidden || !SQ) return; const now = chosen().map(s => s.id + openGames(s).length).join(); let news = now !== last; if (news) { last = now; touch(); }
  sweep(); if (!pick && await scores()) news = true; if (!pick && !dlg.open) { if (await official()) news = true; if (await amend()) news = true; if (finish()) news = true; } if (!dlg.open && await lineups()) { rebuild(); news = true; } if (!dlg.open && Date.now() - asked > 10 * MIN && await getData(true).catch(() => false)) { rebuild(); news = true; }
  if (news && dlg.open) owed = true; else if (news) render(); else if (!news && !pick && !film && !app.hidden && R) { head(); games(); coach(); } renew();
  report();
}

// ---------- Dispositius enllaçats ----------
// Qui té l'app en més d'un lloc els enllaça amb un codi, un sol cop: a partir d'aquí comparteixen alineacions, nivell, vides, hores i historial (api/sync.mjs).
// link: { u: usuari, id: la clau, r: número de l'última còpia vista, base: aquella còpia }. Amb base se sap qui ha canviat què, i s'ajunta
const linked = () => { const l = store.get("arcade5-lligam", null); return l && l.id && l.u === state.user ? l : null; };
const VARY = ["real", "on", "due", "seen"], bare = o => Object.fromEntries(Object.entries(o).filter(([k]) => !VARY.includes(k))), exact = x => JSON.stringify(x, (_, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v), same = (a, b) => exact(a) === exact(b);
const full = x => x && (x.sent || (x.lost && x.lost.length) || Object.keys(x.pins).length) ? x : null;
// El que es comparteix. Els punts en directe no: cada dispositiu se'ls llegeix
function shared() {
  const plans = {}; for (const T in state.plans) { const l = state.plans[T].map(full); while (l.length && !l.at(-1)) l.pop(); if (l.length) plans[T] = l; }
  // hours, skip i extra ja no es fan servir, però un aparell que encara no s'ha actualitzat els espera
  const { target, lives, fell, only, out, log, news } = state;
  return JSON.parse(JSON.stringify({ u: state.user, at: { target, lives, fell }, hours: 24, picked: { skip: [], extra: [], only }, out, plans, live: state.live.map(x => ({ ...bare(x), who: Object.fromEntries(Object.entries(x.who).map(([s, q]) => [s, bare(q)])) })), log, news }));
}
// Ajunta el que hi ha aquí (l) i el que hi ha desat (r), que surten de la mateixa còpia (b): val el que hagi canviat. Si han canviat tots dos, mana aquest dispositiu
const keyed = l => { const m = new Map(); for (const x of l || []) { let k = x && x.id || (x && x.pins ? x.T + exact(x.pins) : exact(x)); while (m.has(k)) k += "+"; m.set(k, x); } return m; };
function blend(b, l, r) {
  const one = (b, l, r, both = l) => same(l, b) ? r : same(r, b) || same(l, r) ? l : both, lists = (k, both = (x, y) => x) => { const B = keyed(b[k]), L = keyed(l[k]), out = []; for (const [i, x] of L) { const y = keyed(r[k]).get(i); if (y || !B.has(i)) out.push(y ? one(B.get(i), x, y, both(x, y)) : x); } for (const [i, y] of keyed(r[k])) if (!L.has(i) && !B.has(i)) out.push(y); return out; };
  const at = one(b.at, l.at, r.at, l.at.target === r.at.target ? { ...l.at, lives: Math.min(l.at.lives, r.at.lives) } : l.at), out = {}, plans = {};
  for (const s of new Set([...Object.keys(l.out), ...Object.keys(r.out)])) { const v = one(b.out[s], l.out[s], r.out[s]); if (v) out[s] = v; }
  for (const T of new Set([...Object.keys(l.plans), ...Object.keys(r.plans)])) {      // cada alineació, sencera: mai mitja d'un lloc i mitja de l'altre. Si una és enviada, aquella
    const g = (o, n) => (o.plans[T] || [])[n] || null, v = Array.from({ length: LIVES }, (_, n) => { const x = g(l, n), y = g(r, n); return one(g(b, n), x, y, y && y.sent && !(x && x.sent) ? y : x); }); if (v.some(Boolean)) plans[T] = v;
  }
  return { u: l.u, at, hours: 24, picked: one(b.picked, l.picked, r.picked), out, plans, live: lists("live"), log: lists("log", (x, y) => y.ok && !x.ok ? y : x).sort((x, y) => y.at - x.at).slice(0, 300), news: lists("news") };
}
function adopt(d) {
  if (same(d, shared())) return false; const old = keyed(state.live), live = [...keyed(d.live)].map(([k, x]) => { const o = old.get(k); return o ? { ...x, ...Object.fromEntries(VARY.filter(v => v in o).map(v => [v, o[v]])), who: Object.fromEntries(Object.entries(x.who).map(([s, q]) => [s, o.who[s] && o.who[s].real ? { ...q, real: o.who[s].real } : q])) } : x; });
  Object.assign(state, { ...d.at, only: d.picked && d.picked.only || [], out: d.out, plans: d.plans, live, log: d.log, news: d.news }); undo = null; ranked = null; cur = Math.min(cur, LIVES - 1); touch(); if (SQ) checkSent(); return true;
}
const post = async (o, to = "sync") => { const r = await fetch(API + to, { method: "POST", body: JSON.stringify(o), signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }).catch(() => null), d = r && await r.json().catch(() => null); if (!r || !r.ok || !d) throw Object.assign(Error("sync"), { status: r ? r.status : 0 }); return d; };
let syncing = null, dirtyAt = 0;
const changed = () => { const l = linked(); if (!l || syncing) return; clearTimeout(dirtyAt); dirtyAt = setTimeout(() => { const l = linked(); if (l && !same(l.base, shared())) sync(); }, 700); };
// Mentre s'està canviant un jugador o hi ha una finestra oberta no es toca res del que es veu: es fa en tancar-la
const free_ = () => !pick && !dlg.open && $("hello").hidden;
function sync() {
  return syncing ||= (async () => {
    for (let n = 0; n < 4; n++) {
      const l = linked(); if (!l || !free_()) return false; const mine = shared(), dirty = !same(mine, l.base); let r;
      try { r = await post(dirty ? { o: "desa", id: l.id, r: l.r, d: mine } : { o: "llegeix", id: l.id, r: l.r }); } catch (e) { if (e.status === 404) store.set("arcade5-lligam", null); return false; }
      const k = linked(); if (!k || k.id !== l.id) return false;
      if (!r.d) { if (dirty) store.set("arcade5-lligam", { ...l, r: r.r, base: mine }); if (!dirty || same(mine, shared())) return true; continue; }
      if (!free_()) return false; const d = blend(l.base, shared(), r.d); store.set("arcade5-lligam", { ...l, r: r.r, base: r.d }); if (adopt(d)) { if (SQ && !app.hidden) render(); else store.set("arcade5", state); } if (same(d, r.d)) return true;
    }
    return true;
  })().finally(() => { syncing = null; changed(); });
}
const spell = c => c.slice(0, 3) + "-" + c.slice(3), WHY = { 404: tr`Aquest codi no és correcte, ja s'ha fet servir o ha caducat. Demana'n un de nou a l'altre dispositiu.`, 429: tr`Massa intents. Torna-hi d'aquí a deu minuts.`, 501: tr`Encara no està activat. Aviat ho podràs fer servir.` }, trouble = e => WHY[e.status] || tr`Ara no es pot connectar. Torna-ho a provar d'aquí a un minut.`;
function openLink(msg = "") {
  const k = linked(), l = k && !k.solo; open(`<h2>${l ? tr`Dispositiu enllaçat` : tr`Enllaça un altre dispositiu`}</h2><p style="margin-top:10px">${l ? tr`Les alineacions, el nivell, les vides i l'historial són els mateixos a tots els dispositius enllaçats.` : tr`Perquè la web, l'app i l'ordinador tinguin les mateixes alineacions, nivell, vides i historial. Només cal fer-ho un cop.`}</p>
    <h3>${l ? tr`Vols afegir-n'hi un altre?` : tr`Aquest té les alineacions bones`}</h3><p>${tr`Demana un codi aquí i escriu-lo a l'altre dispositiu, en aquesta mateixa pantalla.`}</p><div id="code"><button class="btn on" data-code><span>${tr`Dona'm un codi`}</span></button></div>
    ${l ? `<h3>${tr`Vols deixar-ho?`}</h3><div class="list"><button class="btn" data-unlink><span>${tr`Desenllaça aquest dispositiu`}</span></button></div>` : `<h3>${tr`Les bones són a l'altre`}</h3><p>${tr`Escriu el codi que et dona l'altre. Aquest dispositiu agafarà el que hi ha allà i perdrà les alineacions i l'historial que té ara.`}</p><form id="join"><input id="key" aria-label="${tr`Codi de l'altre dispositiu`}" placeholder="ABC-234" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="9"><button class="btn"><span>${tr`Enllaça`}</span></button></form>`}<p id="note" class="mut" style="margin-top:14px" aria-live="polite">${esc(msg)}</p>`, "link-sheet");
  const f = $("join"); if (f) f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector("button"), say = t => { if ($("note")) $("note").textContent = t; }, c = $("key").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.length !== 6) return say(tr`El codi té sis lletres i números.`); b.disabled = true; say(tr`Enllaçant…`);
    try {
      const r = await post({ o: "entra", c }); if (r.d.u !== state.user) { say(tr`Aquest codi és de l'usuari ${r.d.u}. Canvia d'usuari a «Compte i cartes» i demana un codi nou.`); b.disabled = false; return; }
      store.set("arcade5-abans", state); adopt(r.d); store.set("arcade5-lligam", { u: state.user, id: r.id, r: r.r, base: r.d }); store.set("arcade5", state); dlg.close(); render(1); scrollTo(0, 0); tell(tr`Enllaçat: ja teniu el mateix`); pullAt = setTimeout(() => tell(null), 2600); rebell(true); refreshCards(true).catch(() => {});
    } catch (e) { say(trouble(e)); b.disabled = false; }
  };
}
// La còpia d'aquest usuari al servidor: si encara no en té, es fa ara
async function own(solo = 0) { let l = linked(); if (!l) { const d = shared(), n = await post({ o: "crea", d }); l = { u: state.user, id: n.id, r: n.r, base: d, solo }; store.set("arcade5-lligam", l); } return l; }
async function giveCode() {
  const el = $("code"), b = el.querySelector("button"); if (b.disabled) return; b.disabled = true; $("note").textContent = "";
  try {
    const l = await own(); if (l.solo) store.set("arcade5-lligam", { ...linked(), solo: 0 }); const { c } = await post({ o: "codi", id: l.id }); if (!$("code")) return; $("code").innerHTML = `<output>${spell(c)}</output><p class="mut">${tr`Val per a un sol dispositiu, durant 10 minuts.`}</p>`; const f = $("join"); if (f) { f.previousElementSibling.previousElementSibling.remove(); f.previousElementSibling.remove(); f.remove(); }
  } catch (e) { if (e.status === 404) store.set("arcade5-lligam", null); if ($("note")) $("note").textContent = trouble(e); b.disabled = false; }
}
// ---------- Avisos ----------
// El servidor mira els onzes cada minut (api/avisa.mjs) i avisa si un jugador d'una alineació enviada no és titular. Per saber quines són, fa servir la mateixa còpia que els dispositius enllaçats
const CAN = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window, IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent);
let pushKey = null; const bell = async () => { const w = CAN && await navigator.serviceWorker.getRegistration("./").catch(() => null); return w ? w.pushManager.getSubscription().catch(() => null) : null; };
const ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid", TOLD = LANG + "|" + ZONE;
const unkey = k => Uint8Array.from(atob(k.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function openBell(msg = "") {
  const s = await bell(), on = !!s && Notification.permission === "granted" && !!linked();
  const how = CAN ? Notification.permission === "denied" ? `<p class="bad">${tr`Els tens bloquejats en aquest dispositiu. Permet-los a la configuració del telèfon o del navegador, a l'apartat de notificacions, i torna aquí.`}</p>` : on ? `<div class="list"><button class="btn" data-ring="prova"><span>${tr`Envia'm un avís de prova`}</span></button><button class="btn" data-ring="no"><span>${tr`Desactiva els avisos`}</span></button></div>` : `<div style="margin-top:16px"><button class="btn on" data-ring="si"><span>${tr`Activa els avisos`}</span></button></div>`
    : IPHONE ? `<h3>${tr`Primer, posa l'app a la pantalla d'inici`}</h3><p>${tr`A l'iPhone i a l'iPad només en poden rebre les apps instal·lades. Al Safari, toca Comparteix i «Afegeix a la pantalla d'inici»; després obre-la des d'allà i torna a aquest menú.`}</p>` : `<p class="bad">${tr`Aquest navegador no pot rebre avisos.`}</p>`;
  open(`<h2>${on ? tr`Avisos activats` : tr`Avisos`}</h2><p style="margin-top:10px">${tr`Quan surten els onzes, una hora abans de cada partit, t'avisem si algun jugador d'una alineació enviada no és titular, perquè el puguis canviar a temps.`}</p><p>${tr`I un cop al dia, si encara tens vides per gastar, quan surten els primers onzes.`}</p>${how}<p id="note" class="mut" style="margin-top:14px" aria-live="polite">${esc(msg)}</p>`, "link-sheet");
  if (CAN && !on) { navigator.serviceWorker.register("sw.js").catch(() => {}); if (!pushKey) post({ o: "clau" }, "avisos").then(r => pushKey = r.k, () => {}); }      // a punt abans del toc: l'iPhone només deixa demanar permís en el mateix toc
}
async function ring(b) {
  const what = b.dataset.ring, say = t => { if ($("note")) $("note").textContent = t; }; b.disabled = true;
  try {
    if (what === "si") {
      const ask = Notification.requestPermission(); say(tr`Activant…`); if (await ask !== "granted") return openBell(); pushKey ||= (await post({ o: "clau" }, "avisos")).k; await navigator.serviceWorker.register("sw.js"); const w = await navigator.serviceWorker.ready; let s = await w.pushManager.getSubscription();
      if (s && s.options.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(unkey(pushKey))) { await s.unsubscribe(); s = null; }
      s ||= await w.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unkey(pushKey) }); const l = await own(1); await post({ o: "activa", id: l.id, s: s.toJSON(), l: LANG, z: ZONE }, "avisos"); store.set("arcade5-avisos", Date.now()); store.set("arcade5-avisos-en", TOLD); return openBell(tr`Fet. Envia-te'n un de prova per veure que arriba.`);
    }
    const s = await bell(), l = linked(); if (!s || !l) return openBell(); if (what === "prova") { await post({ o: "prova", id: l.id, e: s.endpoint }, "avisos"); say(tr`Enviat. Ha d'arribar en uns segons.`); }
    if (what === "no") { await post({ o: "desactiva", id: l.id, e: s.endpoint }, "avisos").catch(() => {}); await s.unsubscribe(); store.set("arcade5-avisos", null); return openBell(tr`Desactivats en aquest dispositiu.`); }
  } catch (e) { say(e.status === 404 ? tr`S'ha perdut l'enllaç amb el servidor. Desactiva'ls i torna'ls a activar.` : e.status === undefined ? tr`Aquest dispositiu no ha pogut activar els avisos.` : trouble(e)); } b.disabled = false;
}
// Un cop per setmana, i quan canvia l'enllaç, es torna a dir al servidor que aquest dispositiu en vol
async function rebell(now) {
  const t = store.get("arcade5-avisos", 0); if (!t || !now && Date.now() - t < 7 * DAY && store.get("arcade5-avisos-en", "ca|Europe/Madrid") === TOLD) return; try { const s = await bell(); if (!s) return store.set("arcade5-avisos", null); const l = await own(1); await post({ o: "activa", id: l.id, s: s.toJSON(), l: LANG, z: ZONE }, "avisos"); store.set("arcade5-avisos", Date.now()); store.set("arcade5-avisos-en", TOLD); } catch (e) { if (e.status === 404) store.set("arcade5-lligam", null); }
}
dlg.addEventListener("close", () => { if (owed && SQ && !app.hidden) render(); setTimeout(tick, 50); });

// ---------- Actualitzar a mà ----------
// Dades, onzes, punts i versió de l'app, sense tocar els canvis de l'usuari. Les cartes, si fa més de deu minuts que es van llegir, segueixen soles al darrere
let updating = false, pullAt = 0;
function tell(text, y) { const el = $("pull"); clearTimeout(pullAt); el.hidden = text === null; el.classList.toggle("on", updating); el.style.setProperty("--y", y ?? 1); if (text !== null && el.lastElementChild.textContent !== text) el.lastElementChild.textContent = text; }
async function update() {
  if (updating || !D || !MY || !$("hello").hidden) return; updating = true; tell(tr`Actualitzant…`); const from = Date.now(); let ok = true, news = false; liveAt = scoredAt = 0;
  await sync(); try { news = await getData(true); } catch (e) { ok = false; }
  if (await lineups()) news = true; if (news) rebuild(); if (await scores()) news = true; if (await official(true)) news = true; if (await amend()) news = true; if (finish()) news = true;
  if (news && dlg.open) owed = true; else if (news) render(); await wait(Math.max(0, 600 - Date.now() + from)); updating = false;
  tell(ok ? news ? tr`Fet: hi havia novetats` : tr`Ja ho tens tot al dia` : tr`Sense connexió. Torna-ho a provar`); pullAt = setTimeout(() => tell(null), 2200);
  if (ok) renew("", true); if (Date.now() - new Date(MY.at) > 10 * MIN) refreshCards(true).catch(() => {});
}
// A l'app instal·lada no hi ha el gest del Safari: estirar cap avall des de dalt de tot fa el mateix
if (matchMedia("(display-mode:standalone)").matches || navigator.standalone) {
  const FAR = 90; let from = null, far = 0; const end = go => { if (from === null) return; from = null; if (updating) return; if (go && far >= FAR) update(); else if (far > 0) tell(null); far = 0; };
  addEventListener("touchstart", e => { end(false); const s = e.target.closest && e.target.closest("#pick,dialog,input"); if (e.touches.length === 1 && scrollY <= 0 && !s && !pick && !dlg.open && !updating && !$("app").hidden && $("hello").hidden) from = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  addEventListener("touchmove", e => {
    if (!from) return; const x = Math.abs(e.touches[0].clientX - from.x), y = e.touches[0].clientY - from.y; if (e.touches.length > 1 || scrollY > 0 || !far && (x > 12 && x > y || y < -12)) return end(false); if (y < 24) { if (far) tell(null); far = 0; return; }
    far = y; tell(y >= FAR ? tr`Deixa anar per actualitzar` : tr`Estira per actualitzar`, Math.min(1, y / FAR));
  }, { passive: true });
  addEventListener("touchend", () => end(true), { passive: true }); addEventListener("touchcancel", () => end(false), { passive: true });
}

// ---------- Reiniciar ----------
// Treu tot el que s'ha canviat a mà (jugadors, capitans, descartats i partits triats) i ho torna a calcular amb les dades més noves. Les enviades, el nivell i les vides no es toquen.
// Torna el que hi havia, o null si no hi havia res a treure. Durant uns segons, el mateix botó ho desfà
const mineNow = () => JSON.stringify({ out: state.out, plans: state.plans, only: state.only });
function reset() {
  const old = mineNow(), plans = {};
  for (const T in state.plans) { const l = state.plans[T].map(x => x && x.sent ? x : null); if (l.some(Boolean)) plans[T] = l; }
  const some = Object.keys(state.out).length || state.only.length || Object.values(state.plans).flat().some(x => x && !x.sent && (Object.keys(x.pins).length || x.lost));
  Object.assign(state, { out: {}, plans, only: [] }); ranked = null; touch(); return some ? old : null;
}
let undo = null, undoAt = 0, undoIf = "";
// Si entremig s'ha canviat o enviat res, ja no es pot desfer
const stale = () => { if (undo && undoIf !== mineNow()) { undo = null; clearTimeout(undoAt); $("again").firstElementChild.textContent = tr`Reinicia`; } };
async function again_() {
  const b = $("again"), say = t => b.firstElementChild.textContent = t; if (b.disabled) return; clearTimeout(undoAt);
  if (undo) { Object.assign(state, JSON.parse(undo)); undo = null; say(tr`Reinicia`); touch(); return render(); }
  b.disabled = true; say(tr`Calculant…`); const old = reset(); save(); if (await getData(true).catch(() => false)) rebuild(); render(); undo = old; undoIf = mineNow();
  b.disabled = false; say(undo ? tr`Desfés` : tr`Al dia`); undoAt = setTimeout(() => { undo = null; say(tr`Reinicia`); }, undo ? 10000 : 2500);
}

// ---------- Tocs ----------
const target = e => { const b = e.target.closest("[data-p]"); if (b) return b.dataset.p === "" ? null : +b.dataset.p; if (!e.target.closest("#stage") || e.target.closest("#level") || !team.length) return null; return hit(e.clientX)?.i ?? null; };
// El jugador de la foto que hi ha en aquest punt: el que es mira en gran o, si es veuen tots, el capità al mig i els altres per columnes
function hit(x) {
  if (!small.matches) return team.find(z => z.col === colAt(x)); const big = !pick && team.find(z => z.col === here), f = big && figs.get(big.s)?.getBoundingClientRect(); if (f && Math.abs(x - f.left - f.width / 2) < f.width * .3) return big;
  const r = $("stage").getBoundingClientRect(), u = (x - r.left) / r.width, c = !pick && here < 0 && team.find(z => z.cap); return c && Math.abs(u - .5) < Math.min(.16, .17 * r.height / r.width) ? c : team[clip(Math.floor(u * 5), 0, 4)];
}
let hold = 0, held = false, sx = 0, sy = 0, drag = 0, kind = "mouse", mx = 0;      // kind: ratolí o dit; mx: on és el ratolí
document.addEventListener("pointerdown", e => {
  if (e.button) return; kind = e.pointerType; if (kind !== "mouse" && !tip.hidden) leave();
  held = false; sx = e.clientX; sy = e.clientY; drag = e.target.closest("#stage") ? 1 : 0; clearTimeout(hold); const i = target(e); if (i == null) return;
  hold = setTimeout(() => { held = true; drag = 0; openCard(i); }, 430);
});
document.addEventListener("pointermove", e => {
  if (e.pointerType === "mouse" && !e.buttons) { const f = e.target.closest(".fm:not(.log)"); mx = e.clientX; return f ? hover(f, which(f, mx)) : aim && leave(); }
  const dx = e.clientX - sx; if (Math.hypot(dx, e.clientY - sy) > 9) clearTimeout(hold); if (!drag || !(e.buttons || e.pointerType === "touch")) return;
  if (drag === 1 && Math.abs(dx) > 9) { drag = 2; $("stage").classList.add("drag"); } if (drag === 2) { $("stage").style.setProperty("--dx", dx * .6 + "px"); smoke.shift(-dx / 900); }
});
const release = e => { clearTimeout(hold); if (drag === 2) { const dx = e.clientX - sx; $("stage").classList.remove("drag"); $("stage").style.setProperty("--dx", "0px"); smoke.shift(0); held = true; if (e.type === "pointerup" && Math.abs(dx) > 44) go(cur + (dx < 0 ? 1 : -1)); } drag = 0; };
// La gràfica s'eixampla sota el ratolí quan la càmera hi arriba: quan acaba, es torna a mirar quina barra hi ha a sota
document.addEventListener("transitionend", e => { if (aim && e.propertyName === "width" && aim.contains(e.target)) hover(aim, which(aim, mx)); });
document.addEventListener("pointerup", release); document.addEventListener("pointercancel", release); document.addEventListener("scroll", () => { clearTimeout(hold); if (aim) leave(); }, true); document.documentElement.addEventListener("mouseleave", leave);
document.addEventListener("contextmenu", e => { if (e.target.closest("input")) return; const i = target(e); e.preventDefault(); if (i != null && !dlg.open) { held = false; openCard(i); } });
document.addEventListener("click", async e => {
  const q = s => e.target.closest(s); let b; if (held || Date.now() - halted < 700 && !q("#head")) { held = false; halted = 0; e.preventDefault(); return; }      // el toc que atura la presentació no fa res més
  // Barres de la foto, al PC: porten a la fitxa sencera, i amb el dit en surt el detall
  if (!small.matches && (b = q("#names .fm"))) { const k = which(b, e.clientX), i = target(e); if (kind !== "mouse") return hover(b, k); leave(); return i != null ? openCard(i, of(b)[k].d) : 0; }
  if (b = q("[data-bar]")) return unfold(q(".log"), b.classList.contains("on") ? null : +b.dataset.bar);
  if (e.target === dlg) return dlg.close(); if (q("[data-close]")) return q("#dlg") ? dlg.close() : closePick();
  if (q("#menu")) return openMenu(); if (q("#home") || q("[data-home]")) { if (dlg.open) dlg.close(); return hello(); } if (q("[data-help]")) return openHelp(); if (q("[data-about]")) return openAbout();
  // Nivell i vides
  if (q("#level") || q("[data-level]")) { if (q("#dlg")) dlg.close(); return pick ? 0 : openLevel(); }
  if (b = q("[data-t]")) { if (state.target !== +b.dataset.t) { state.lives = LIVES; restart(); } state.target = +b.dataset.t; cur = 0; touch(); dlg.close(); return render(1); }
  if (b = q("[data-life]")) { state.lives = +b.dataset.life; q(".lives").outerHTML = lifeRow(); save(); if (SQ && $("hello").hidden) { touch(); render(); } return; }
  if (b = q("[data-lv]")) { state.target = +b.dataset.lv; $("hello").querySelectorAll("[data-lv]").forEach(x => x.classList.toggle("on", x === b)); return save(); }
  if (q("[data-start]")) { state.target ||= LEVELS[0]; $("hello").hidden = true; app.hidden = false; R = null; T4 = []; rebuild(); return render(1); }
  // Compte
  if (q("#me") || q("#mine")) return openMe(); if (q("[data-user]")) { dlg.close(); return hello(); }
  if (b = q("[data-reread]")) { b.disabled = true; $("note").textContent = tr`Llegint les cartes…`; const r = await refreshCards(true).then(c => c ? tr`Fet: hi havia canvis i les alineacions ja són noves.` : tr`Fet: tens les mateixes cartes.`, () => tr`Ara no es poden llegir. Torna-ho a provar d'aquí a un minut.`); if ($("note")) $("note").textContent = r; b.disabled = false; return; }
  if (q("[data-reset]")) { reset(); dlg.close(); return render(); }
  if (b = q("[data-tongue]")) { if (b.dataset.tongue === LANG) return; save(); store.set("arcade5-idioma", b.dataset.tongue); return location.reload(); }
  if (q("[data-bell]")) return openBell(); if (b = q("[data-ring]")) return ring(b);
  if (q("[data-link]")) return openLink(); if (q("[data-code]")) return giveCode(); if (q("[data-unlink]")) { store.set("arcade5-lligam", null); return openLink(tr`Desenllaçat. Aquí es queda tot com està, però ja no es posa d'acord amb els altres.`); }
  if (q("#again")) return again_(); if (q("[data-update]")) { dlg.close(); scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); return update(); }
  // Partits que es fan servir
  if (q("#clock")) return $("view").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); if (b = q("[data-day]")) return flip(idsOf(openSlots().filter(s => s.day === b.dataset.day))); if (b = q("[data-time]")) return flip([b.dataset.time]); if (b = q("[data-use]")) return use(b.dataset.use.split(" "));
  // Alineacions
  if (b = q("[data-go]")) return go(+b.dataset.go); if (b = q("[data-open]")) return openOne(b); if (q("#back")) return openAll();
  if (q("#others")) return openPick(team[0] && team[0].i);
  if (q("#sent") && knows()) { const b = $("sent"); b.disabled = true; b.firstElementChild.textContent = tr`Mirant a Sorare…`; const n = () => sum(Object.values(state.plans).flat().map(x => +!!(x && x.sent))) + state.live.length, had = n(); heard = 0; await official(true); if (knows()) { render(); if (n() <= had) { tell(tr`A Sorare encara no hi és`); clearTimeout(pullAt); pullAt = setTimeout(() => tell(null), 2600); } return; } b.disabled = false; }      // si Sorare no respon, es marca a mà
  if (q("#sent")) { const t = view().t, x = freeze(t), on = !x.sent; Object.assign(x, on ? { sent: true, say: t.p, lost: null, was: false, who: Object.fromEntries(team.map(z => [z.s, copy(z)])) } : { sent: false, who: null, pins: {}, hand: {}, cap: null }); if (on) restart(); touch(); const next = () => T4.findIndex((z, n) => n > cur && z.t && !(planOf()[z.t.k] || {}).sent), on_ = (k, own) => { go(k, own); scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); };
    if (on && team.length && free(true)) return stamp(next, on_); render(); if (on) { const k = next(); if (k > 0) setTimeout(() => on_(k), 350); } return; }
  if (b = q("[data-won]")) { const x = doubt(), old = state.news; if (x) settle(x, !!+b.dataset.won); state.news = old; return render(1); }
  if (q("[data-seen]")) { state.news = []; return render(); } if (q("[data-log]")) { state.news = []; if (!pick && !app.hidden) render(); return openLog(); }
  if (b = q("[data-forget]")) { state.log = state.log.filter(x => x.id !== b.dataset.forget); save(); return openLog(); }
  if (q("[data-undo]")) { const k = view().t.k; planOf()[k] = null; ranked = null; touch(); return render(1); }
  // Canviar un jugador
  if (b = q("[data-cap]")) { const t = view().t, x = freeze({ ...t, cap: +b.dataset.cap }); x.star = x.cap; x.lost = null; const n = { ...t, cap: +b.dataset.cap }; Object.assign(n, score(n)); R = { ...R, list: R.list.map(z => z === t ? n : z) }; T4 = T4.map(z => z.t === t ? { t: n } : z); touch(); return render(1); }
  if (b = q("[data-out]")) { const o = b.dataset.out, l = P.filter(p => o === p.s || o === "@" + p.club).map(p => p.s); state.out[o] = 1; planOf().forEach(x => x && !x.sent && l.forEach(s => unpin(x, s))); touch(); return render(1); }
  if (b = q("[data-back]")) { delete state.out[b.dataset.back]; touch(); ranked = null; return render(); }
  if (b = q("[data-filter]")) { filter = b.dataset.filter; $("cands").scrollTop = 0; return picker(); }
  if (q("[data-clear]")) { filter = term = $("find").value = ""; return picker(); }
  if (b = q("[data-card]")) return openCard(+b.dataset.card);
  if (b = q("[data-put]")) { dlg.close(); return swap(+b.dataset.put); }
  if (b = q("[data-swap]")) return swap(+b.dataset.swap); if (b = q("[data-info]")) return openCard(+b.dataset.p);
  if (b = q("[data-pick]")) return openPick(+b.dataset.pick);
  // A la foto: al mòbil, el primer toc hi porta la càmera i el segon el canvia; al PC la càmera ja hi és
  if (q("#stage")) { const n = q("#names .who"), x = n ? team[[...$("names").children].indexOf(n)] : hit(e.clientX); if (x && small.matches && !pick && here !== x.col) return centre(x.col, true); if (x && x.i != null) return openPick(x.i); }
});
[$("stage"), dlg].forEach(el => el.addEventListener("click", () => {}));      // sense un oient propi, l'iPhone no envia el clic quan es toca la foto o fora d'una finestra
document.addEventListener("input", e => { if (e.target.id === "find") { term = e.target.value; list(); } });
document.addEventListener("keydown", e => { if (dlg.open || !$("hello").hidden || e.target.tagName === "INPUT") return; if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); if (e.key === "Escape") pick ? closePick() : openAll(); });
let wide = innerWidth; addEventListener("resize", () => { fit($("names")); smoke.redraw(); if (wide !== innerWidth) { wide = innerWidth; leave(); } if (small.matches && !pick) centre(here); }); document.fonts.addEventListener("loadingdone", () => fit($("names")));
document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (Date.now() - asked > MIN) asked = 0; if (Date.now() - asking > 5e3) asking = 0; tick(); refreshCards().catch(() => {}); } }); setInterval(tick, 3e4);

// ---------- Inici ----------
if (location.search) { window.history.replaceState(null, "", location.pathname); const [, t, k] = store.get("arcade5-versio", []); if (Date.now() - t < MIN) focus = k; }   // després de recarregar-se torna a l'alineació que miraves
const kept = store.get("arcade5", null); if (kept) for (const k in state) if (kept[k] != null) state[k] = kept[k];
if (kept && kept.sel) { const old = state.plans; state.plans = {}; for (const k in old) { const T = k.split("|").pop(); if (!state.plans[T] || old[k].some(x => x && x.sent)) state.plans[T] = old[k]; } }   // abans es guardaven per franges
if (!kept) { const o = store.get("arcade4", {}); if (LEVELS.includes(o.target)) state.target = o.target; if (o.lives > 0) state.lives = Math.min(LIVES, o.lives); }
const data = getData(false).catch(() => getData(true)); MY = store.get("arcade5-cartes", null); if (MY && MY.u !== state.user) MY = null;
(async () => {
  if (!state.user) hello(); await data; if (!state.user) return getData(true).catch(() => {});
  if (!MY) { const r = await fetch(`u/${state.user}.json${ver}`).catch(() => null); MY = r && r.ok ? await r.json() : null; if (!MY) return enter(state.user); store.set("arcade5-cartes", MY); }
  state.target ||= LEVELS[0]; app.hidden = false; rebuild(); render();
  if (await getData(true).catch(() => false)) { rebuild(); render(); } tick(); refreshCards().catch(() => {}); rebell();
})().catch(() => { app.hidden = true; $("none").hidden = false; $("none").innerHTML = `<h2>${tr`Ara no hi ha dades`}</h2><p class="mut">${tr`Torna-ho a provar d'aquí a uns minuts.`}</p>`; });

}
