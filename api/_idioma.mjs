// Els avisos en l'idioma i a l'hora de cada dispositiu. Per afegir un idioma, un bloc més aquí (vegeu docs/text.js)
const at = (one, many) => h => (/^0?1:/.test(h) ? one : many) + h.replace(/^0/, "");
const WORDS = {
  ca: { loc: "ca-ES", at: at("la ", "les "), and: " i ", off: (l, n) => `${l} ${n > 1 ? "no són titulars" : "no és titular"}`, swap: (k, T, n, h) => `Alineació ${k}, nivell ${T}. Canvia'l${n > 1 ? "s" : ""} abans de ${h}.`, xi: "Ja surten els onzes", send: h => `Partits de ${h}. Obre l'app i envia les alineacions amb els titulars confirmats.`, ok: "Els avisos funcionen", will: "T'avisarem quan surtin els onzes." },
  es: { loc: "es-ES", at: at("la ", "las "), and: " y ", off: (l, n) => `${l} ${n > 1 ? "no son titulares" : "no es titular"}`, swap: (k, T, n, h) => `Alineación ${k}, nivel ${T}. Cámbialo${n > 1 ? "s" : ""} antes de ${h}.`, xi: "Ya salen los onces", send: h => `Partidos de ${h}. Abre la app y envía las alineaciones con los titulares confirmados.`, ok: "Los avisos funcionan", will: "Te avisaremos cuando salgan los onces." },
  en: { loc: "en-GB", at: h => h, and: " and ", off: (l, n) => `${l} ${n > 1 ? "aren't" : "isn't"} starting`, swap: (k, T, n, h) => `Lineup ${k}, level ${T}. Swap before ${h}.`, xi: "Starting XIs are coming out", send: h => `Games at ${h}. Open the app and submit your lineups with confirmed starters.`, ok: "Alerts are working", will: "We'll tell you when starting XIs come out." },
  fr: { loc: "fr-FR", at: h => h, and: " et ", off: (l, n) => `${l} ${n > 1 ? "ne sont pas titulaires" : "n'est pas titulaire"}`, swap: (k, T, n, h) => `Compo ${k}, niveau ${T}. Change-${n > 1 ? "les" : "le"} avant ${h}.`, xi: "Les onze sortent", send: h => `Matchs de ${h}. Ouvre l'app et envoie tes compos avec les titulaires confirmés.`, ok: "Les alertes fonctionnent", will: "On te préviendra quand les onze sortiront." }
};
export const tongue = l => Object.hasOwn(WORDS, l) ? l : "ca", zone = z => { try { return typeof z === "string" && z.length < 60 && new Intl.DateTimeFormat("en", { timeZone: z }) ? z : "Europe/Madrid"; } catch (e) { return "Europe/Madrid"; } };
export function words(l, z) {
  const w = WORDS[tongue(l)], timeZone = zone(z);
  return { ...w, hour: t => w.at(new Intl.DateTimeFormat(w.loc, { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(t)), join: x => x.length > 1 ? x.slice(0, -1).join(", ") + (w.and === " y " && /^h?i(?![aeo])/i.test(x.at(-1)) ? " e " : w.and) + x.at(-1) : x[0] };
}
