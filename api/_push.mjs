// Avisos al mòbil (Web Push), sense cap llibreria: el missatge va xifrat per a cada dispositiu (RFC 8291) i signat amb la clau de l'app (VAPID, RFC 8292)
import { createCipheriv, createPrivateKey, createECDH, generateKeyPairSync, hkdfSync, randomBytes, sign } from "node:crypto";
import { redis } from "./_dades.mjs";

const PAGE = "https://jaumevr86-sorare.github.io/arcade/", b64 = x => Buffer.from(x).toString("base64url"), un64 = x => Buffer.from(x, "base64url");
const HOSTS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;      // els serveis d'avisos dels navegadors, i cap altra adreça
export function good(s) { try { const u = new URL(s.endpoint); return u.protocol === "https:" && !u.port && HOSTS.test(u.hostname) && s.endpoint.length < 1000 && un64(s.keys.p256dh).length === 65 && un64(s.keys.auth).length === 16; } catch (e) { return false; } }

// La clau es fa sola el primer cop i es queda a la base de dades
let keys = null;
export async function vapid() {
  if (keys) return keys; let t = await redis("GET", "vapid");
  if (!t) { await redis("SET", "vapid", JSON.stringify(generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ format: "jwk" })), "NX"); t = await redis("GET", "vapid"); }
  const jwk = JSON.parse(t); return keys = { priv: createPrivateKey({ key: jwk, format: "jwk" }), pub: b64(Buffer.concat([Buffer.from([4]), un64(jwk.x), un64(jwk.y)])) };
}
export function seal(text, sub, salt = randomBytes(16), me = createECDH("prime256v1"), secret) {
  if (secret) me.setPrivateKey(secret); else me.generateKeys(); const pub = me.getPublicKey(), to = un64(sub.keys.p256dh), hk = (k, s, i, n) => Buffer.from(hkdfSync("sha256", k, s, i, n));
  const ikm = hk(me.computeSecret(to), un64(sub.keys.auth), Buffer.concat([Buffer.from("WebPush: info\0"), to, pub]), 32), key = hk(ikm, salt, "Content-Encoding: aes128gcm\0", 16), nonce = hk(ikm, salt, "Content-Encoding: nonce\0", 12);
  const c = createCipheriv("aes-128-gcm", key, nonce), size = Buffer.alloc(4); size.writeUInt32BE(4096); return Buffer.concat([salt, size, Buffer.from([pub.length]), pub, c.update(text), c.update(Buffer.from([2])), c.final(), c.getAuthTag()]);
}
// Torna "ok", "fora" si el dispositiu ja no en vol, o "error"
export async function push(sub, message, ttl = 3600) {
  if (!good(sub)) return "fora"; const { priv, pub } = await vapid(), head = b64('{"typ":"JWT","alg":"ES256"}') + "." + b64(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: PAGE }));
  const jwt = head + "." + b64(sign("sha256", Buffer.from(head), { key: priv, dsaEncoding: "ieee-p1363" }));
  const r = await fetch(sub.endpoint, { method: "POST", redirect: "error", headers: { authorization: `vapid t=${jwt}, k=${pub}`, "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: String(ttl), urgency: "high" }, body: seal(JSON.stringify(message), sub), signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (r && r.ok) return "ok"; if (r && (r.status === 404 || r.status === 410)) return "fora"; console.error("push", r && r.status, r && (await r.text().catch(() => "")).slice(0, 200)); return "error";
}
