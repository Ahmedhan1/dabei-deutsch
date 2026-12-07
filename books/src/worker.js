var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
import ADMIN_HTML from "./admin.html";
import { page as shellPage, shellLang, T as ST, cover, LV_COL } from "./shell.js";
var SESSION_DAYS = 365, REFRESH_DAYS = 30, IDLE_DAYS = 60, SELF_REMOVALS = 2;
var enc = new TextEncoder();
var b64u = /* @__PURE__ */ __name((buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
var b64uStr = /* @__PURE__ */ __name((s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64uStr");
var unb64uStr = /* @__PURE__ */ __name((s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))), "unb64uStr");
async function hmac(env, s) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(s)));
}
__name(hmac, "hmac");
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
__name(safeEq, "safeEq");
var esc = /* @__PURE__ */ __name((s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
var normKey = /* @__PURE__ */ __name((k) => String(k || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-"), "normKey");
function newKey() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(16));
  let s = "";
  for (const x of b) s += A[x % A.length];
  return normKey(s);
}
__name(newKey, "newKey");
var maxDev = /* @__PURE__ */ __name((env) => +env.MAX_DEVICES || 3, "maxDev");
var H = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "SAMEORIGIN", "Strict-Transport-Security": "max-age=31536000", "Permissions-Policy": "camera=(), geolocation=(), payment=(), microphone=(self)" };
var json = /* @__PURE__ */ __name((o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...H, ...extra } }), "json");
var html = /* @__PURE__ */ __name((s, status = 200, extra = {}) => new Response(s, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...H, ...extra } }), "html");
var cookies = /* @__PURE__ */ __name((req) => Object.fromEntries((req.headers.get("Cookie") || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))])), "cookies");
var TYPES = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", css: "text/css; charset=utf-8", jpg: "image/jpeg", png: "image/png", svg: "image/svg+xml", ttf: "font/ttf", json: "application/json" };
var isStatic = /* @__PURE__ */ __name((path) => {
  const m = path.match(/^\/band(\d+)\//);
  return m && +m[1] >= 6;
}, "isStatic");
var PACKIDX = {};
var SLICE = new Map(), SLICE_BYTES = 0;
var LICC = new Map();
async function staticAsset(env, path) {
  if (env.ASSETS) {
    const r = await env.ASSETS.fetch(new Request("https://assets.local" + encodeURI(path)));
    if (r.ok) return r;
  }
  const m = path.match(/^\/(band\d+|_meta)\//);
  if (!m) return null;
  if (m[1] === "_meta") {
    const v = await env.BOOKS.get("pack:" + path, { cacheTtl: 300 });
    return v ? new Response(v) : null;
  }
  const b = m[1];
  let idx = PACKIDX[b];
  if (!idx || Date.now() - idx.t > 3e5) {
    const j = await env.BOOKS.get(`pack:/${b}/index`, { type: "json", cacheTtl: 300 });
    if (!j) return null;
    idx = PACKIDX[b] = { t: Date.now(), j };
  }
  const e = idx.j[path];
  if (!e) return null;
  const ck = idx.j.__v + path, hit = SLICE.get(ck);
  if (hit) { SLICE.delete(ck); SLICE.set(ck, hit); return new Response(hit); }
  const buf = await env.BOOKS.get(`pack:/${b}/${idx.j.__v}/${e[0]}`, { type: "arrayBuffer", cacheTtl: 86400 });
  if (!buf) return null;
  const part = buf.slice(e[1], e[1] + e[2]);
  if (part.byteLength < 4e6) {
    SLICE.set(ck, part); SLICE_BYTES += part.byteLength;
    for (const [k, v] of SLICE) { if (SLICE_BYTES <= 24e6) break; SLICE.delete(k); SLICE_BYTES -= v.byteLength; }
  }
  return new Response(part);
}
__name(staticAsset, "staticAsset");
async function assetText(env, path) {
  if (isStatic(path)) {
    const r = await staticAsset(env, path);
    return r ? r.text() : null;
  }
  return env.BOOKS.get("asset:" + path);
}
__name(assetText, "assetText");
async function asset(env, path) {
  if (isStatic(path)) {
    const r = await staticAsset(env, path);
    if (!r) return new Response("Not found", { status: 404 });
    return new Response(r.body, { headers: { "Content-Type": TYPES[path.split(".").pop()] || "application/octet-stream", "Cache-Control": "private, max-age=3600", ...H } });
  }
  const v = await env.BOOKS.get("asset:" + path, "arrayBuffer");
  if (!v) return new Response("Not found", { status: 404 });
  return new Response(v, { headers: { "Content-Type": TYPES[path.split(".").pop()] || "application/octet-stream", "Cache-Control": "private, max-age=3600", ...H } });
}
__name(asset, "asset");
// Kursbuch: per band JSON (cached per isolate) and page images packed ~1 MB per KV value
var KBC = {}, KBIDX = {};
async function kbBand(env, n) {
  const c = KBC[n];
  if (c && Date.now() - c.t < 3e5) return c.v;
  const raw = await env.BOOKS.get("dabei:kb:/band" + n, { cacheTtl: 300 });
  let v = null;
  if (raw) {
    const j = JSON.parse(raw), pages = /* @__PURE__ */ new Set();
    const tracks = /* @__PURE__ */ new Set();
    for (const u of j.units || []) {
      for (const pg of u.pages || []) {
        pages.add(u.book + ":p" + String(pg.n).padStart(3, "0"));
        for (const e of pg.els || []) if (e.aud) tracks.add(u.book + ":" + e.aud);
        for (const t of pg.aud || []) tracks.add(u.book + ":" + t);
      }
      for (const a of u.aud || []) tracks.add(u.book + ":" + a.tr);
    }
    v = { raw, pages, tracks, units: (j.units || []).length };
  }
  KBC[n] = { t: Date.now(), v };
  return v;
}
__name(kbBand, "kbBand");
async function kbImage(env, book, page) {
  let idx = KBIDX[book];
  if (!idx || Date.now() - idx.t > 3e5) {
    const j = await env.BOOKS.get(`dabei:kbimg:${book}:index`, { type: "json", cacheTtl: 300 });
    if (!j) return null;
    idx = KBIDX[book] = { t: Date.now(), j };
  }
  const e = idx.j[page];
  if (!e) return null;
  const ck = "kb" + idx.j.__v + book + page, hit = SLICE.get(ck);
  if (hit) return hit;
  const buf = await env.BOOKS.get(`dabei:kbimg:${book}:${idx.j.__v}:${e[0]}`, { type: "arrayBuffer", cacheTtl: 86400 });
  if (!buf) return null;
  const part = buf.slice(e[1], e[1] + e[2]);
  SLICE.set(ck, part); SLICE_BYTES += part.byteLength;
  for (const [k, v] of SLICE) { if (SLICE_BYTES <= 24e6) break; SLICE.delete(k); SLICE_BYTES -= v.byteLength; }
  return part;
}
__name(kbImage, "kbImage");
var kursbuchShell = /* @__PURE__ */ __name((n) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<link rel="icon" href="https://dabeideutsch.com/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="https://dabeideutsch.com/apple-touch-icon.png"><title>Kursbuch \xB7 dabei Deutsch</title><link rel="stylesheet" href="/_dabei/kursbuch.css"></head><body data-band="${n}"><div id="kb"><p class="kb-load">\u2026</p></div><script src="/_dabei/kursbuch.js"></script></body></html>`, "kursbuchShell");
var hex = /* @__PURE__ */ __name((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""), "hex");
async function hmacRaw(key, msg) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? enc.encode(key) : key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, enc.encode(msg));
}
__name(hmacRaw, "hmacRaw");
var sha256hex = /* @__PURE__ */ __name(async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s))), "sha256hex");
var uriEnc = /* @__PURE__ */ __name((s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()), "uriEnc");
async function presign(env, key, ttl = 21600) {
  const host = env.E2_HOST, region = env.E2_REGION, now = new Date(Math.floor(Date.now() / 36e5) * 36e5);
  const amz = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), day = amz.slice(0, 8);
  const scope = `${day}/${region}/s3/aws4_request`, path = "/" + env.E2_BUCKET + "/" + key.split("/").map(uriEnc).join("/");
  const q = [["X-Amz-Algorithm", "AWS4-HMAC-SHA256"], ["X-Amz-Credential", `${env.E2_KEY_ID}/${scope}`], ["X-Amz-Date", amz], ["X-Amz-Expires", String(ttl)], ["X-Amz-SignedHeaders", "host"]].map(([k2, v]) => `${uriEnc(k2)}=${uriEnc(v)}`).sort().join("&");
  const creq = `GET
${path}
${q}
host:${host}

host
UNSIGNED-PAYLOAD`;
  const sts = `AWS4-HMAC-SHA256
${amz}
${scope}
${await sha256hex(creq)}`;
  let k = await hmacRaw("AWS4" + env.E2_SECRET, day);
  k = await hmacRaw(k, region);
  k = await hmacRaw(k, "s3");
  k = await hmacRaw(k, "aws4_request");
  return `https://${host}${path}?${q}&X-Amz-Signature=${hex(await hmacRaw(k, sts))}`;
}
__name(presign, "presign");
async function cookieOk(env, req) {
  const c = cookies(req).egs;
  if (!c) return false;
  const [p, s] = c.split(".");
  if (!p || !s || !safeEq(await hmac(env, p), s)) return false;
  try {
    return JSON.parse(unb64uStr(p)).e > Date.now();
  } catch {
    return false;
  }
}
__name(cookieOk, "cookieOk");
var KEEP_HERE = /^\/(index\.html|book-data\.js|app\.js|app\.css)?$/;
var getLic = /* @__PURE__ */ __name(async (env, key) => {
  const v = await env.LIC.get("lic:" + normKey(key));
  return v ? JSON.parse(v) : null;
}, "getLic");
var putLic = /* @__PURE__ */ __name((env, lic) => (LICC.delete(lic.key), env.LIC.put("lic:" + lic.key, JSON.stringify(lic))), "putLic");
async function allLics(env) {
  const out = [];
  let cursor;
  do {
    const r = await env.LIC.list({ prefix: "lic:", cursor });
    for (const k of r.keys) {
      const v = await env.LIC.get(k.name);
      if (v) out.push(JSON.parse(v));
    }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return out;
}
__name(allLics, "allLics");
async function log(env, ev, data) {
  await env.LIC.put(`log:${(/* @__PURE__ */ new Date()).toISOString()}:${Math.random().toString(36).slice(2, 7)}`, JSON.stringify({ at: (/* @__PURE__ */ new Date()).toISOString(), ev, ...data }), { expirationTtl: 90 * 86400 });
}
__name(log, "log");
async function recentLog(env) {
  const r = await env.LIC.list({ prefix: "log:" });
  const keys = r.keys.slice(-200).reverse();
  return Promise.all(keys.map(async (k) => JSON.parse(await env.LIC.get(k.name) || "{}")));
}
__name(recentLog, "recentLog");
// i = issued at, n = device name: for the first minutes after a sign-in the signed cookie is enough on its own,
// because the licence with the new device can take up to ~60 s to reach every Cloudflare location (KV is eventually consistent)
var FRESH_MS = 10 * 6e4;
async function makeSession(env, key, dev, name) {
  const p = b64uStr(JSON.stringify({ k: key, d: dev, e: Date.now() + SESSION_DAYS * 864e5, i: Date.now(), n: String(name || "").slice(0, 60) }));
  return p + "." + await hmac(env, p);
}
__name(makeSession, "makeSession");
async function readSession(env, req) {
  const c = cookies(req).egs;
  if (!c) return null;
  const [p, s] = c.split(".");
  if (!p || !s || !safeEq(await hmac(env, p), s)) return null;
  const o = JSON.parse(unb64uStr(p));
  if (o.e < Date.now()) return null;
  const ck = normKey(o.k), lc = LICC.get(ck);
  let lic;
  if (lc && lc.t > Date.now() - 6e4) lic = lc.v;
  else {
    lic = await getLic(env, o.k);
    if (LICC.size > 5e3) LICC.clear();
    LICC.set(ck, { t: Date.now(), v: lic });
  }
  if (!lic || !lic.active) return null;
  if (lic.expires && Date.parse(lic.expires) < Date.now()) return null;
  let dev = lic.devices.find((d) => d.id === o.d);
  if (!dev && o.i && Date.now() - o.i < FRESH_MS && o.i <= Date.now() + 6e4) dev = { id: o.d, name: o.n || "Ger\xE4t", fresh: true };
  if (!dev) return null;
  return { lic, dev, exp: o.e };
}
__name(readSession, "readSession");
async function adminOk(env, req) {
  const h = req.headers.get("Authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  const [u, ...pw] = atob(h.slice(6)).split(":");
  return safeEq(await hmac(env, u + ":" + pw.join(":")), await hmac(env, (env.ADMIN_USER || "admin") + ":" + env.ADMIN_PASSWORD));
}
__name(adminOk, "adminOk");
// brute-force guard: only failed attempts count (20 per address per 15 minutes), so many students behind one address can still sign in
async function rateLimited(env, ip) {
  return +(await env.LIC.get("rl:" + ip + ":" + Math.floor(Date.now() / 9e5)) || 0) >= 20;
}
async function rlFail(env, ip) {
  const k = "rl:" + ip + ":" + Math.floor(Date.now() / 9e5);
  await env.LIC.put(k, String(+(await env.LIC.get(k) || 0) + 1), { expirationTtl: 1800 });
}
__name(rateLimited, "rateLimited");
var LOGIN_FN = `function devId(){let id=null;try{id=localStorage.getItem('eg-device')}catch(e){}if(!id){id=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());try{localStorage.setItem('eg-device',id)}catch(e){}}return id}
async function fp(){const s=[navigator.userAgent,navigator.platform,navigator.language,screen.width+'x'+screen.height,screen.colorDepth,Intl.DateTimeFormat().resolvedOptions().timeZone,navigator.hardwareConcurrency||0,navigator.maxTouchPoints||0].join('|');const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
async function hw(){const u=navigator.userAgent,os=/iPhone/.test(u)?'iPhone':/iPad/.test(u)||(navigator.maxTouchPoints>1&&/Mac/.test(u))?'iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Win/.test(u)?'Windows':/CrOS/.test(u)?'ChromeOS':/Linux/.test(u)?'Linux':'other';const a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);const s=[os,a+'x'+b,Intl.DateTimeFormat().resolvedOptions().timeZone,navigator.hardwareConcurrency||0,navigator.maxTouchPoints||0].join('|');const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,'0')).join('')}
function devName(){const u=navigator.userAgent;const t=/iPad|Tablet|Android(?!.*Mobile)/i.test(u)||(navigator.maxTouchPoints>1&&/Mac/.test(u))?'Tablet':/Mobi|iPhone|Android/i.test(u)?'Handy':'Computer';const b=/Edg\\//.test(u)?'Edge':/Chrome\\//.test(u)?'Chrome':/Firefox\\//.test(u)?'Firefox':/Safari\\//.test(u)?'Safari':'Browser';return t+' \xB7 '+b}
`;
var LOGIN_JS = `<script>
${LOGIN_FN}document.getElementById('f').onsubmit=async e=>{e.preventDefault();const m=document.getElementById('m'),k=document.getElementById('k'),bt=e.target.querySelector('button');if(!k.value.trim()){k.focus();return}m.className='muted';m.textContent=document.documentElement.dataset.wait||'\u2026';bt.disabled=true;try{
const r=await fetch('/api/activate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:document.getElementById('k').value,id:devId(),fp:await fp(),hw:await hw(),name:devName()})});
const j=await r.json();if(j.ok){location.href='/';return}m.className='err';m.textContent=j.error||'?'}catch(x){m.className='err';m.textContent=document.documentElement.dataset.noconn||'Network error'}bt.disabled=false}
<\/script>`;
// ---------- single sign-on from dabeideutsch.com (2-minute link, AES-GCM with a key derived from LIC "sso:secret") ----------
var MAIN = "https://dabeideutsch.com";
var SSO_K = null;
async function ssoSecret(env) {
  if (SSO_K && SSO_K.v && SSO_K.t > Date.now() - 6e5) return SSO_K.v;
  const v = await env.LIC.get("sso:secret");
  SSO_K = { t: v ? Date.now() : Date.now() - 54e4, v };
  return v;
}
__name(ssoSecret, "ssoSecret");
var unb64u = /* @__PURE__ */ __name((s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "unb64u");
async function ssoAes(env, use) {
  const sec = await ssoSecret(env);
  return sec ? crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("sso-aes:" + sec)), "AES-GCM", false, [use]) : null;
}
__name(ssoAes, "ssoAes");
async function ssoRead(env, t) {
  try {
    const [iv, ct] = String(t || "").split("."), k = iv && ct && await ssoAes(env, "decrypt");
    if (!k) return null;
    const o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv) }, k, unb64u(ct))));
    return o && o.k && o.e > Date.now() ? o : null;
  } catch {
    return null;
  }
}
__name(ssoRead, "ssoRead");
async function ssoMake(env, key, name) {
  const k = await ssoAes(env, "encrypt");
  if (!k) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return b64u(iv) + "." + b64u(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify({ k: key, n: String(name || "").slice(0, 40), e: Date.now() + 12e4 }))));
}
__name(ssoMake, "ssoMake");
var SSO_TO = /^\/(a1|a2|b1|b2|kompass\/(a1|a2|b1|b2)|band\d{1,3}\/(#k\d{1,3}|\?review=1)?)?$/;
var LOGIN_BOX = /* @__PURE__ */ __name((max, lang = "en", note = "") => {
  const t = ST[lang] || ST.en;
  return `<div class="gate"><section><span class="kick">${t.gateK}</span><h1>${t.gateH}</h1><p class="lead">${t.gateP}</p><ul class="feats">${t.feats.map((f) => `<li>${f}</li>`).join("")}</ul>
<div class="pills">${Object.entries(LV_COL).map(([k, c]) => `<span class="pill" style="--c:${c[0]}">${k}</span>`).join("")}</div></section>
<section class="card" aria-labelledby="gh">${note}<h2 id="gh" style="font-size:20px;margin-bottom:4px">${t.ssoH}</h2><p class="muted">${t.ssoX}</p>
<a class="btn full" href="${MAIN}/api/me/books">${t.sso}</a><div class="or">${t.or}</div>
<form id="f" novalidate><label for="k" style="font-weight:700;display:block;margin-bottom:6px">${t.keyL}</label><input id="k" class="in" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" required dir="ltr" aria-describedby="kx m"><p id="kx" class="muted" style="margin:6px 0 12px">${t.keyX(max)}</p><button class="btn ghost full" type="submit">${t.act}</button></form><p id="m" class="muted" role="status" aria-live="polite" style="margin-top:10px"></p></section></div>`;
}, "LOGIN_BOX");
var BOOKS_CACHE = null;
async function books(env, req) {
  if (BOOKS_CACHE && BOOKS_CACHE.t > Date.now() - 6e5) return BOOKS_CACHE.v;
  let out = [];
  const meta = await staticAsset(env, "/_meta/books.json");
  if (meta) out = await meta.json();
  else for (let n = 1; n <= 40; n++) {
    const s = await assetText(env, `/band${n}/book-data.js`);
    if (s) {
      const m = s.match(/"book": (\{[^}]*\})/);
      out.push(m ? JSON.parse(m[1]) : { no: n, label: "Band " + n, code: "A1." + n, subtitle: "" });
    }
  }
  out.forEach((b) => {
    b.level = b.level || String(b.code || "A1").split(".")[0];
  });
  BOOKS_CACHE = { t: Date.now(), v: out };
  return out;
}
__name(books, "books");
var LEVELS = {
  A1: { name: "A1", de: "Anf\xE4nger", en: "Beginners", ar: "\u0645\u0628\u062A\u062F\u0626", color: "#2F6B26", dark: "#0E3909" },
  A2: { name: "A2", de: "Fortgeschrittene Anf\xE4nger", en: "Advanced beginners", ar: "\u0645\u0627 \u0628\u0639\u062F \u0627\u0644\u0645\u0628\u062A\u062F\u0626", color: "#1F4E8C", dark: "#0B2545" },
  B1: { name: "B1", de: "Mittelstufe", en: "Intermediate", ar: "\u0645\u062A\u0648\u0633\u0637", color: "#5B3A8E", dark: "#2E1A4D" },
  B2: { name: "B2", de: "Selbstst\xE4ndige Sprachverwendung", en: "Upper intermediate", ar: "\u0641\u0648\u0642 \u0627\u0644\u0645\u062A\u0648\u0633\u0637", color: "#8E2B2B", dark: "#3E0D10" }
};
// Library: further licensed books (bands 101+), shown page by page in the Kursbuch reader. Open to a licence that holds
// any band of the same level. Content only in KV (dabei:kb:/band<N>, dabei:kbimg:<BOOK>:*, dabei:kbaud:<BOOK>:*).
var LIB = {
  101: { lv: "A1", t: "Netzwerk neu A1 \xB7 Kursbuch", pub: "Klett" },
  102: { lv: "A1", t: "Netzwerk neu A1 \xB7 \xDCbungsbuch", pub: "Klett" },
  103: { lv: "A1", t: "Fit f\xFCrs Goethe-Zertifikat A1", pub: "Hueber" },
  104: { lv: "A2", t: "Netzwerk neu A2 \xB7 Kursbuch", pub: "Klett" },
  105: { lv: "A2", t: "Netzwerk neu A2 \xB7 \xDCbungsbuch", pub: "Klett" },
  106: { lv: "A2", t: "Pr\xFCfungstraining Goethe-Zertifikat A2", pub: "Cornelsen" },
  107: { lv: "B1", t: "Spektrum Deutsch B1+", pub: "Schubert" },
  108: { lv: "B1", t: "Zertifikat B1 neu \xB7 15 \xDCbungspr\xFCfungen", pub: "Hueber" },
  109: { lv: "B1", t: "Menschen im Beruf \xB7 Pflege B1", pub: "Hueber" },
  110: { lv: "B2", t: "Spektrum Deutsch B2", pub: "Schubert" }
};
// Publishers: every book under its own publisher, with its real cover (/_dabei/covers/<code>.webp, see kursbuch/covers).
// Begegnungen / Erkundungen (Schubert) live in the Kursbuch of the dabei bands: listed here as their own books.
var PUBS = [
  { id: "easy-german", name: "Easy German", note: { ar: "كتب dabei Deutsch التفاعلية المبنية على فيديوهات Easy German الحقيقية", en: "dabei Deutsch interactive books built on real Easy German videos", de: "Interaktive dabei-Deutsch-Bücher mit echten Easy-German-Videos" } },
  { id: "schubert", name: "Schubert-Verlag", books: [
    { c: "BEG-A1", kb: "A1", t: "Begegnungen A1+", lv: "A1", sub: "Integriertes Kurs- und Arbeitsbuch", bands: [1, 2, 3, 4, 5] },
    { c: "BEG-A2", kb: "A2", t: "Begegnungen A2+", lv: "A2", sub: "Integriertes Kurs- und Arbeitsbuch", bands: [6, 7, 8, 9, 10, 11] },
    { c: "BEG-B1", kb: "B1-1,B1-2", t: "Begegnungen B1+", lv: "B1", sub: "Integriertes Kurs- und Arbeitsbuch", bands: [21, 22, 23, 24, 25, 26, 27] },
    { c: "ERK-B2", kb: "B2", t: "Erkundungen B2", lv: "B2", sub: "Integriertes Kurs- und Arbeitsbuch", bands: [12, 13, 14, 15, 16] },
    { c: "SP-B1", n: 107 }, { c: "SP-B2", n: 110 }] },
  { id: "klett", name: "Klett", books: [{ c: "NW-A1", n: 101 }, { c: "NWU-A1", n: 102 }, { c: "NW-A2", n: 104 }, { c: "NWU-A2", n: 105 }] },
  { id: "hueber", name: "Hueber", books: [{ c: "FIT-A1", n: 103 }, { c: "ZB1", n: 108 }, { c: "MIB-P", n: 109 }] },
  { id: "cornelsen", name: "Cornelsen", books: [{ c: "PT-A2", n: 106 }] }
];
var PT = {
  ar: { pubs: "الكتب حسب دار النشر", pubsX: "كل كتاب في مكانه الصح عند الناشر بتاعه، بغلافه الحقيقي.", books: (n) => `${n} كتاب`, units: "الوحدات", openU: "افتح", kap: "الفصل", front: "مقدمة وملاحق", lvl: "المستوى", inLib: "متاح لو عندك أي كتاب من نفس المستوى", eg: "كتب dabei Deutsch × Easy German موجودة في صفحة كل مستوى" },
  en: { pubs: "Books by publisher", pubsX: "Every book under its own publisher, with its real cover.", books: (n) => `${n} books`, units: "Units", openU: "Open", kap: "Chapter", front: "Front and back matter", lvl: "Level", inLib: "Open with any book of the same level", eg: "The dabei Deutsch × Easy German books are on each level page" },
  de: { pubs: "Bücher nach Verlag", pubsX: "Jedes Buch bei seinem Verlag, mit echtem Cover.", books: (n) => `${n} Bücher`, units: "Einheiten", openU: "Öffnen", kap: "Kapitel", front: "Vorspann und Anhang", lvl: "Niveau", inLib: "Offen mit jedem Buch derselben Stufe", eg: "Die Bücher dabei Deutsch × Easy German stehen auf der Seite jeder Stufe" }
};
var pubTiles = /* @__PURE__ */ __name(async (env, req, lic, lang) => {
  const X = PT[lang] || PT.en;
  const tiles = PUBS.filter((p) => p.books).map((p) => `<a class="pub" href="/verlag/${p.id}"><span class="covs">${p.books.slice(0, 4).map((b) => `<img src="/_dabei/covers/${b.c}.webp" alt="" loading="lazy">`).join("")}</span><b>${esc(p.name)}</b><span class="muted">${X.books(p.books.length)}</span></a>`).join("");
  return `<h2 style="font-size:22px;margin:34px 0 4px">${X.pubs}</h2><p class="muted" style="margin:0 0 14px">${X.pubsX} ${X.eg}.</p><div class="pubgrid">${tiles}</div>`;
}, "pubTiles");
var pubBook = /* @__PURE__ */ __name((b) => b.n ? { ...b, t: LIB[b.n].t, lv: LIB[b.n].lv, href: `/band${b.n}/` } : { ...b, href: `/buch/${b.c.toLowerCase()}` }, "pubBook");
var pubOf = /* @__PURE__ */ __name((c) => PUBS.find((p) => (p.books || []).some((b) => b.c === c)), "pubOf");
var realCover = /* @__PURE__ */ __name((b, pub, open, lockTxt) => `<a class="bk${open ? "" : " lock"}"${b.n ? ` data-lib="${b.n}"` : ` data-book="${b.c}"`} href="${open ? b.href : "#"}"${open ? "" : ' aria-disabled="true" tabindex="-1"'}>${open ? "" : `<span class="lk">\u{1F512} ${esc(lockTxt)}</span>`}<span class="cvw real"><img src="/_dabei/covers/${b.c}.webp" alt="${esc(b.t)}" loading="lazy" decoding="async"></span><span class="meta"><b><bdi lang="de" dir="ltr">${esc(b.t)}</bdi></b><span>${esc(pub)} \xB7 ${b.lv}</span></span></a>`, "realCover");
// the free trial (licence written by the platform with note …:trial) opens book A1.1 only: no extra books, no Compass
var isTrialLic = (lic) => /:trial$/.test(String(lic && lic.note || ""));
// the free trial reads only the first TRIAL_CHAPTERS chapters: the other chapters are not sent at all,
// the book knows how many there are (BOOK.trial) so the reader can show the locked ones and the subscribe step
var TRIAL_CHAPTERS = 2;
var trialBook = (js) => {
  const a = js.indexOf("{"), b = js.lastIndexOf("}");
  try {
    const d = JSON.parse(js.slice(a, b + 1)), all = d.chapters || [];
    d.trial = { open: Math.min(TRIAL_CHAPTERS, all.length), total: all.length, locked: all.slice(TRIAL_CHAPTERS).map((c) => ({ kap: c.kap, title_de: c.title_de, title_en: c.title_en })) };
    d.chapters = all.slice(0, TRIAL_CHAPTERS);
    return js.slice(0, a) + JSON.stringify(d) + js.slice(b + 1);
  } catch { return "window.BOOK=null;"; }   // never send the full book to a trial if it cannot be cut
};
// what students see of a book is cleaned when it is served (the book in KV stays untouched):
// - no "Pilot edition … (pre-QA)" label (audit #11)
// - no "unklar" marks on transcript lines: the text was already edited, the mark was a note for the editors (audit #12)
// - no advertising in the transcripts: sponsor reads (WERBUNG, NordVPN, …) and the channel's membership plugs (audit #13);
//   lines between two ad lines less than 90 s apart belong to the same ad block and go too
// - two chapters with the same title get "· Teil 2" so they can be told apart (audit #10)
var AD_UP = /\bWERBUNG\b|\bANZEIGE\b/, AD_RE = /NordVPN|Lingopi|Incogni|Seedlang|italki|Babbel|Rabattcode|Gutscheincode|Patreon|Mitgliedschaft|Mitglied (?:von|bei) Easy German|Euro im Monat|in der Infobox|unten in der Beschreibung/i;
var cleanBook = (js) => {
  const a = js.indexOf("{"), b = js.lastIndexOf("}");
  let d;
  try { d = JSON.parse(js.slice(a, b + 1)); } catch { return js; }
  if (!d || !Array.isArray(d.chapters)) return js;
  if (/pilot|pre-qa|\(pre/i.test(String(d.edition || ""))) d.edition = "dabei Deutsch";
  const seen = {};
  for (const c of d.chapters) {
    const k = String(c.title_de || "").trim().toLowerCase();
    if (k) { seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) c.title_de += " \xB7 Teil " + seen[k]; }
    if (!Array.isArray(c.transcript)) continue;
    const T = c.transcript, ad = T.map((x) => { const t = String(x && x.text || ""); return AD_UP.test(t) || AD_RE.test(t); });
    for (let i = 0; i < T.length; i++) if (ad[i]) for (let j = i + 1; j < T.length && (+T[j].t || 0) - (+T[i].t || 0) < 90; j++) if (ad[j]) { for (let m = i + 1; m < j; m++) ad[m] = true; break; }
    c.transcript = T.filter((x, i) => !ad[i]).map((x) => { if (x && x.flag) { const y = { ...x }; delete y.flag; delete y.note; return y; } return x; });
  }
  return js.slice(0, a) + JSON.stringify(d) + js.slice(b + 1);
};
// the Grammar Compass of a level opens with a paid book of that level (same rule as the books)
var kompassOpen = (lic, bs) => !isTrialLic(lic) && bs.some((b) => (lic.books || []).includes(b.no));
async function canOpen(env, req, lic, n) {
  const own = lic.books || [];
  if (own.includes(n)) return true;
  if (isTrialLic(lic)) return false;
  const L = LIB[n];
  if (!L) return false;
  return (await books(env, req)).some((b) => b.level === L.lv && own.includes(b.no));
}
__name(canOpen, "canOpen");
var libList = /* @__PURE__ */ __name((L, open) => {
  const ls = Object.entries(LIB).filter(([, b]) => b.lv === L.name);
  if (!ls.length) return "";
  return `<h2 style="margin-top:28px">Weitere B\xFCcher <span class="muted">\xB7 More books \xB7 <bdi dir="rtl">\u0643\u062A\u0628 \u0625\u0636\u0627\u0641\u064A\u0629</bdi></span></h2><p class="muted">${open ? "Originalseiten mit den Audios des Verlags, Notizen und Fortschritt \xB7 Original pages with the publisher's audio, notes and progress" : "Mit einem Band dieses Niveaus freigeschaltet \xB7 Unlocked with any book of this level"}</p><div class="grid">${ls.map(([n, b]) => `<a class="bk${open ? "" : " lock"}" href="${open ? `/band${n}/` : "#"}" data-lib="${n}"><b>${esc(b.t)}<br><span class="muted">${esc(b.pub)}</span></b></a>`).join("")}</div>`;
}, "libList");
var SESS = new WeakMap();
// ---------- dabei layer on top of the book pages (book content in KV stays untouched) ----------
// index.html of every book: our brand, the right privacy text (progress is synced), and the reader layer (/_dabei/reader.js)
function bookPage(h) {
  return String(h)
    .replace(/<span class="logo">EASY<br>GERMAN<\/span>/, '<span class="logo">DABEI<br>DEUTSCH</span>')
    .replace(/<title>Easy German /, '<link rel="icon" href="https://dabeideutsch.com/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="https://dabeideutsch.com/apple-touch-icon.png"><title>dabei Deutsch \xB7 Easy German ')
    .replace(/Your progress, notes and recordings are stored only in this browser on this device\. Nothing is uploaded\./, "Your progress and notes are saved with your licence and appear on all your devices. Recordings stay on this device.")
    .replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="app.css"><link rel="stylesheet" href="/_dabei/reader.css">')
    .replace('<script src="app.js"></script>', '<script src="/_dabei/reader.js"></script><script src="app.js"></script>');
}
// videos per grammar topic: defaults from KV (dabei:videos, built from i18n/videos.txt), changed by the admin in the
// platform (D1 settings "videos": {topic: [{id, c, t, d}]} – a topic listed there replaces the default list, [] = no video)
var VID_CACHE = null;
async function videoOverrides(env) {
  if (VID_CACHE && Date.now() - VID_CACHE.t < 6e4) return VID_CACHE.v;
  let v = {};
  try { const r = env.PDB && await env.PDB.prepare("SELECT value FROM settings WHERE key = 'videos'").first(); if (r) v = JSON.parse(r.value) || {}; } catch (e) {}
  VID_CACHE = { t: Date.now(), v };
  return v;
}
__name(videoOverrides, "videoOverrides");
function withVideos(list, ov) {
  const o = {};
  for (const k of Object.keys(list || {})) o[k] = list[k];
  for (const k of Object.keys(ov || {})) if (Array.isArray(ov[k]) && (k in o || ov[k].length)) o[k] = ov[k].filter((x) => x && /^[\w-]{11}$/.test(x.id)).map((x) => ({ id: x.id, c: String(x.c || "").slice(0, 80), t: String(x.t || "").slice(0, 160), d: String(x.d || "").slice(0, 8) }));
  return o;
}
__name(withVideos, "withVideos");
var KOMPASS_T = {
  en: { h: "Grammar Compass", sub: "All the grammar of this level in the order of the exam syllabus. Each topic: a short explanation, a table, examples, videos by native German teachers and the chapters of your books where you meet it.", inbooks: "In your books", locked: "not in your licence", step: "Step", ex: "Examples", back: "\u2190 Library", q: "Check yourself", show: "Show answer", isnew: "New", vids: "Native speakers explain it" },
  de: { h: "Grammatik-Kompass", sub: "Die ganze Grammatik dieses Niveaus in der Reihenfolge der Pr\xFCfung. Zu jedem Thema: eine kurze Erkl\xE4rung, eine Tabelle, Beispiele, Videos von deutschen Lehrerinnen und Lehrern und die Kapitel deiner B\xFCcher, in denen es vorkommt.", inbooks: "In deinen B\xFCchern", locked: "nicht in deiner Lizenz", step: "Schritt", ex: "Beispiele", back: "\u2190 Bibliothek", q: "Teste dich", show: "L\xF6sung", isnew: "Neu", vids: "Muttersprachler erkl\xE4ren es" },
  ar: { h: "\u0628\u0648\u0635\u0644\u0629 \u0627\u0644\u0642\u0648\u0627\u0639\u062F", sub: "\u0643\u0644 \u0642\u0648\u0627\u0639\u062F \u0627\u0644\u0645\u0633\u062A\u0648\u0649 \u062F\u0647 \u0628\u062A\u0631\u062A\u064A\u0628 \u0645\u0646\u0647\u062C \u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646. \u0643\u0644 \u0645\u0648\u0636\u0648\u0639: \u0634\u0631\u062D \u0642\u0635\u064A\u0631 \u0648\u062C\u062F\u0648\u0644 \u0648\u0623\u0645\u062B\u0644\u0629 \u0648\u0627\u0644\u0641\u0635\u0648\u0644 \u0627\u0644\u0644\u064A \u0647\u062A\u0642\u0627\u0628\u0644\u0647 \u0641\u064A\u0647\u0627 \u0641\u064A \u0643\u062A\u0628\u0643.", inbooks: "\u0641\u064A \u0643\u062A\u0628\u0643", locked: "\u0645\u0634 \u0641\u064A \u0627\u0634\u062A\u0631\u0627\u0643\u0643", step: "\u062E\u0637\u0648\u0629", ex: "\u0623\u0645\u062B\u0644\u0629", back: "\u0627\u0644\u0645\u0643\u062A\u0628\u0629 \u2192", q: "\u0627\u062E\u062A\u0628\u0631 \u0646\u0641\u0633\u0643", show: "\u0627\u0644\u0625\u062C\u0627\u0628\u0629", isnew: "\u062C\u062F\u064A\u062F", vids: "\u0645\u062F\u0631\u0633\u064A\u0646 \u0623\u0644\u0645\u0627\u0646 \u0628\u064A\u0634\u0631\u062D\u0648\u0647\u0627" }
};
function kompassPage(K, L, lic, lang, vids) {
  const T = KOMPASS_T[lang] || KOMPASS_T.en, ar = lang === "ar", tx = (x, f) => x[f + "_" + lang] || x[f + "_en"];
  const vid = (x) => { const l = (vids || {})[x.id] || []; return l.length ? `<p class="lab">\u{1F3AC} ${T.vids}</p><div class="vids">${l.map((v) => `<div class="vd"><button type="button" class="vp" data-id="${esc(v.id)}" style="background-image:url(https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg)" aria-label="\u25B6 ${esc(v.t)}"><span aria-hidden="true">\u25B6</span></button><p lang="de" dir="auto"><b>${esc(v.t)}</b><br><span class="muted">${esc(v.c)}${v.d ? " \xB7 " + esc(v.d) : ""}</span></p></div>`).join("")}</div>` : ""; };
  const tbl = (t) => t && t.head ? `<div class="tw" dir="ltr"><table><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  const topics = (K.topics || []).map((x, i) => {
    const own = (x.ch || []).filter((c) => lic.books.includes(c.b)), other = (x.ch || []).length - own.length;
    return `<section class="tp" id="${esc(x.id)}"><div class="n">${T.step} ${i + 1}${x.note_en ? ` \xB7 <span class="new">${T.isnew}</span>` : ""}</div><h2 lang="de" dir="auto">${esc(x.de)}</h2>${lang === "de" ? "" : `<p class="t2" dir="auto">${esc(ar ? x.ar || x.en : x.en)}</p>`}
      <p dir="auto">${esc(tx(x, "x"))}</p>${tbl(x.table)}
      ${x.ex && x.ex.length ? `<p class="lab">${T.ex}</p><ul lang="de" dir="ltr">${x.ex.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
      ${x.tip_en ? `<p class="pit" dir="auto">\u26A0 ${esc(tx(x, "tip"))}</p>` : ""}${vid(x)}
      ${x.q && x.q.length ? `<p class="lab">${T.q}</p>${x.q.map((q) => `<details class="qz"><summary lang="de" dir="ltr">${esc(q.q)}</summary><p lang="de" dir="ltr"><b>${T.show}:</b> ${esc(q.a)}</p></details>`).join("")}` : ""}
      ${x.note_en ? `<p class="nw" dir="auto">\u2728 ${esc(tx(x, "note"))}</p>` : ""}
      ${(x.ch || []).length ? `<p class="lab">${T.inbooks}</p><div class="chs" dir="ltr">${own.slice(0, 12).map((c) => `<a href="/band${c.b}/#k${c.k}/grammar" lang="de">${esc(c.code)} \xB7 Kap. ${c.k}: ${esc(c.t)}</a>`).join("")}${other ? `<span class="muted">+${other} ${T.locked}</span>` : ""}</div>` : ""}</section>`;
  }).join("");
  const toc = (K.topics || []).map((x, i) => `<li><a href="#${esc(x.id)}"><b>${i + 1}.</b> <span lang="de">${esc(x.de)}</span>${x.note_en ? " \u2728" : ""}</a></li>`).join("");
  const c = LV_COL[L.name];
  return `<style>.kp{display:grid;grid-template-columns:260px minmax(0,1fr);gap:28px;align-items:start;--c:${c[0]};--d:${c[1]};--a:${c[2]}}
    .kside{position:sticky;top:78px;max-height:calc(100vh - 96px);overflow:auto;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 10px;box-shadow:var(--sh)}.kside summary{font-weight:800;font-size:14px;padding:2px 8px 8px;list-style:none;cursor:default}.kside summary::-webkit-details-marker{display:none}
    .toc{list-style:none;padding:0;margin:0;counter-reset:t}.toc a{display:flex;gap:8px;text-decoration:none;color:var(--ink2);font-size:14px;line-height:1.35;padding:6px 8px;border-radius:8px}.toc a:hover,.toc a.on{background:#F1F4F8;color:var(--ink)}.toc a.on{box-shadow:inset 3px 0 0 var(--c)}html[dir=rtl] .toc a.on{box-shadow:inset -3px 0 0 var(--c)}.toc b{color:var(--c);min-width:1.6em}
    .khead{border-radius:18px;color:#fff;padding:22px 24px;background:linear-gradient(140deg,var(--c),var(--d));margin-bottom:6px}.khead h1{font-size:clamp(24px,3vw,30px)}.khead .big{font:900 20px/1 Impact,"Arial Narrow",sans-serif;color:var(--a);letter-spacing:.04em}.khead p{margin:8px 0 0;opacity:.9;max-width:680px}
    .tp{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px 22px;margin:16px 0;box-shadow:var(--sh);scroll-margin-top:84px}.tp .n{font-size:12px;font-weight:800;color:var(--c);text-transform:uppercase;letter-spacing:.08em}.tp h2{margin:4px 0 0;color:var(--d);font-size:22px}.tp .t2{margin:2px 0 10px;color:var(--muted);font-weight:600}
    .tp .tw{overflow-x:auto;margin:12px 0;border:1px solid var(--line);border-radius:10px}.tp table{border-collapse:collapse;width:100%;font-size:15px}.tp th,.tp td{border-bottom:1px solid var(--line);padding:8px 12px;text-align:start;white-space:nowrap}.tp tr:last-child td{border-bottom:0}.tp th{background:#F6F8FA;font-size:13px;color:var(--ink2)}.tp td:first-child{font-weight:600}
    .lab{font-weight:800;margin:16px 0 6px;font-size:13px;color:var(--ink2);text-transform:uppercase;letter-spacing:.05em}.tp ul{margin:0;padding-inline-start:20px}.tp li{margin:2px 0}.pit{background:#FFF6E5;border:1px solid #F7DFAE;border-radius:10px;padding:10px 14px;margin-top:12px}.nw{background:#EAF7EE;border:1px solid #CBE9D3;border-radius:10px;padding:10px 14px}.new{background:#1E8E3E;color:#fff;border-radius:10px;padding:1px 8px;letter-spacing:0;text-transform:none}
    .qz{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:6px 0}.qz summary{cursor:pointer;font-weight:600}.qz[open] summary{margin-bottom:6px}
    .chs{display:flex;flex-wrap:wrap;gap:6px}.chs a{background:#EEF3FA;border-radius:20px;padding:5px 12px;text-decoration:none;color:var(--d);font-size:14px;font-weight:600}.chs a:hover{background:#E1E9F5}
    .vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.vd p{margin:6px 0 0;font-size:14px;line-height:1.4}.vp,.vd iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;background:#111 center/cover no-repeat;cursor:pointer;position:relative}.vp span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;background:rgba(200,30,30,.92);color:#fff;font-size:22px;line-height:54px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.3)}
    [dir=auto]{unicode-bidi:plaintext;text-align:start}
    @media (max-width:900px){.kp{grid-template-columns:minmax(0,1fr);gap:0}.kside{position:static;max-height:none;padding:6px}.kside summary{cursor:pointer;padding:10px 12px}.kside summary::after{content:" ▾"}.kside[open] summary{border-bottom:1px solid var(--line);margin-bottom:6px}.toc{max-height:50vh;overflow:auto}.tp{padding:16px}.tp h2{font-size:20px}}</style>
    <div class="khead" style="--c:${c[0]};--d:${c[1]};--a:${c[2]}"><span class="big">${L.name}</span><h1>${T.h}</h1><p dir="auto">${T.sub}</p></div>
    <div class="kp"><details class="kside" id="ktoc" open><summary>${T.h} \xB7 ${(K.topics || []).length}</summary><ol class="toc">${toc}</ol></details><div>${topics}</div></div>
    <script>(function(){var d=document.getElementById("ktoc");if(matchMedia("(max-width:900px)").matches)d.removeAttribute("open");d.addEventListener("click",function(e){if(e.target.closest("a")&&matchMedia("(max-width:900px)").matches)d.removeAttribute("open")});
    if("IntersectionObserver" in window){var L={};d.querySelectorAll(".toc a").forEach(function(a){L[a.getAttribute("href").slice(1)]=a});var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){d.querySelectorAll(".toc a.on").forEach(function(a){a.classList.remove("on")});var a=L[x.target.id];if(a){a.classList.add("on");if(!matchMedia("(max-width:900px)").matches)a.scrollIntoView({block:"nearest"})}}})},{rootMargin:"-30% 0px -60% 0px"});document.querySelectorAll("section.tp").forEach(function(s){io.observe(s)})}})();</script>
    <script>document.addEventListener("click",function(e){var b=e.target.closest(".vp");if(!b)return;var f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+b.dataset.id+"?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.title=b.getAttribute("aria-label");b.replaceWith(f)});</script>`;
}
var worker_default = {
  async fetch(req, env, ctx) {
    // capacity meter for the platform admin (sampled: 10% of requests count 10)
    if (env.PDB && ctx && Math.random() < 0.1) ctx.waitUntil(env.PDB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, 10, ?2) ON CONFLICT(k) DO UPDATE SET n = n + 10").bind("m:req_books:" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), Math.floor(Date.now() / 1e3) + 40 * 86400).run().catch(() => {}));
    const res = await handle(req, env);
    const s = SESS.get(req);
    if (s && s.exp - Date.now() < (SESSION_DAYS - REFRESH_DAYS) * 864e5 && !res.headers.has("Set-Cookie")) {
      const lic = await getLic(env, s.lic.key), d = lic && lic.devices.find((x) => x.id === s.dev.id);
      if (d) { d.last = (/* @__PURE__ */ new Date()).toISOString(); await putLic(env, lic); }
      const r = new Response(res.body, res);
      r.headers.append("Set-Cookie", `egs=${await makeSession(env, s.lic.key, s.dev.id, s.dev.name)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
      return r;
    }
    return res;
  }
};
async function handle(req, env) {
  {
    const u = new URL(req.url), p = decodeURIComponent(u.pathname), ip = req.headers.get("CF-Connecting-IP") || "0";
    MAIN = String(env.MAIN_URL || "https://dabeideutsch.com").replace(/\/+$/, "");
    // site icon: the same files as dabeideutsch.com (browsers and search engines ask for /favicon.ico)
    if (/^\/(favicon\.ico|favicon\.svg|favicon-\d+x\d+\.png|apple-touch-icon\.png)$/.test(p)) return Response.redirect(MAIN + p, 301);
    if (!env.SECRET || env.SECRET.length < 24 || !env.ADMIN_PASSWORD) return new Response("Server not configured: set SECRET and ADMIN_PASSWORD.", { status: 500 });
    // ---------- progress sync: one copy per licence key and book, newest write wins, merged on the device ----------
    if (p === "/api/progress") {
      const s = await readSession(env, req);
      if (!s) return json({ ok: false, error: "login" }, 401);
      if (!env.PDB) return json({ ok: false, error: "sync off" }, 503);
      const band = parseInt(u.searchParams.get("band") || "0", 10);
      if (!(band >= 1 && band <= 40 || LIB[band]) || !await canOpen(env, req, s.lic, band)) return json({ ok: false }, 403);
      const k = normKey(s.lic.key);
      if (req.method === "GET") {
        const r = await env.PDB.prepare("SELECT data, updated FROM book_progress WHERE lic_key = ?1 AND band = ?2").bind(k, band).first();
        return json({ ok: true, data: r ? JSON.parse(r.data) : null, updated: r ? r.updated : 0 }, 200, { "Cache-Control": "no-store" });
      }
      if (req.method === "PUT" || req.method === "POST") {
        const txt = await req.text();
        if (txt.length > 400000) return json({ ok: false, error: "too large" }, 413);
        let b; try { b = JSON.parse(txt); } catch (e) { return json({ ok: false }, 400); }
        if (!b || typeof b.data !== "object" || Array.isArray(b.data)) return json({ ok: false }, 400);
        const upd = Math.min(Date.now() + 6e4, +b.updated || Date.now());
        await env.PDB.prepare("INSERT INTO book_progress (lic_key, band, data, updated) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(lic_key, band) DO UPDATE SET data = excluded.data, updated = excluded.updated WHERE excluded.updated >= book_progress.updated").bind(k, band, JSON.stringify(b.data), upd).run();
        return json({ ok: true, updated: upd });
      }
      return json({ ok: false }, 405);
    }
    // ---------- word bank (saved words of all books, with their review schedule): one copy per licence key,
    // stored as band 0 in book_progress; the device merges word by word (newest change of each word wins) ----------
    if (p === "/api/words") {
      const s = await readSession(env, req);
      if (!s) return json({ ok: false, error: "login" }, 401);
      if (!env.PDB) return json({ ok: false, error: "sync off" }, 503);
      const k = normKey(s.lic.key);
      if (req.method === "GET") {
        const r = await env.PDB.prepare("SELECT data, updated FROM book_progress WHERE lic_key = ?1 AND band = 0").bind(k).first();
        return json({ ok: true, data: r ? JSON.parse(r.data) : null, updated: r ? r.updated : 0 }, 200, { "Cache-Control": "no-store" });
      }
      if (req.method === "PUT" || req.method === "POST") {
        const txt = await req.text();
        if (txt.length > 600000) return json({ ok: false, error: "too large" }, 413);
        let b; try { b = JSON.parse(txt); } catch (e) { return json({ ok: false }, 400); }
        if (!b || !b.data || typeof b.data.w !== "object" || Array.isArray(b.data.w) || Object.keys(b.data.w).length > 5000) return json({ ok: false }, 400);
        const upd = Math.min(Date.now() + 6e4, +b.updated || Date.now());
        await env.PDB.prepare("INSERT INTO book_progress (lic_key, band, data, updated) VALUES (?1, 0, ?2, ?3) ON CONFLICT(lic_key, band) DO UPDATE SET data = excluded.data, updated = excluded.updated").bind(k, JSON.stringify({ w: b.data.w }), upd).run();
        return json({ ok: true, updated: upd });
      }
      return json({ ok: false }, 405);
    }
    if (p === "/api/activate" && req.method === "POST") {
      const AT = ST[shellLang(req, u).lang];
      if (await rateLimited(env, ip)) return json({ ok: false, code: "many", error: AT.errMany }, 429);
      const b = await req.json().catch(() => ({}));
      if (b.sso) {
        const t = await ssoRead(env, b.sso);
        if (!t) { await rlFail(env, ip); return json({ ok: false, sso: "expired", code: "link", error: AT.errLink }, 403); }
        b.key = t.k;
      }
      const lic = await getLic(env, b.key);
      if (!lic || !lic.active) {
        await log(env, "activate_fail", { ip }); await rlFail(env, ip);
        return json({ ok: false, code: "key", error: AT.errKey }, 403);
      }
      // a key that belongs to a platform account opens only through that account (sign-in link), never by typing it
      if (!b.sso && /^dabei:user:/.test(String(lic.note || ""))) { await log(env, "activate_bound_key", { ip }); return json({ ok: false, code: "account", error: AT.errAcct || AT.errKey }, 403); }
      if (lic.expires && Date.parse(lic.expires) < Date.now()) return json({ ok: false, code: "expired", error: AT.errExp }, 403);
      const dev = { id: String(b.id || "").replace(/[^\w-]/g, "").slice(0, 64) || newKey(), fp: String(b.fp || "").slice(0, 64), hw: String(b.hw || "").slice(0, 64), ua: (req.headers.get("User-Agent") || "").slice(0, 200), name: String(b.name || "").slice(0, 60) };
      let d = lic.devices.find((x) => x.id === dev.id) || dev.hw && lic.devices.find((x) => x.hw === dev.hw) || dev.fp && lic.devices.find((x) => x.fp === dev.fp && x.ua === dev.ua);
      let added = false;
      if (!d && lic.devices.length >= (lic.maxDevices || maxDev(env))) {
        const idle = lic.devices.filter((x) => Date.parse(x.last || x.first || 0) < Date.now() - IDLE_DAYS * 864e5).sort((p, q) => Date.parse(p.last || p.first || 0) - Date.parse(q.last || q.first || 0))[0];
        if (idle) {
          lic.devices = lic.devices.filter((x) => x !== idle);
          await log(env, "device_replaced", { ip, key: lic.key, name: lic.name, device: idle.name });
        }
      }
      if (!d) {
        if (lic.devices.length >= (lic.maxDevices || maxDev(env))) {
          await log(env, "device_limit", { ip, key: lic.key, name: lic.name });
          return json({ ok: false, code: "full", error: AT.errFull(lic.maxDevices || maxDev(env)) }, 403);
        }
        d = { ...dev, first: (/* @__PURE__ */ new Date()).toISOString() };
        lic.devices.push(d);
        added = true;
      }
      d.id = dev.id;
      if (dev.hw) d.hw = dev.hw;
      if (dev.fp) { d.fp = dev.fp; d.ua = dev.ua; }
      d.last = (/* @__PURE__ */ new Date()).toISOString();
      await putLic(env, lic);
      await log(env, added ? "device_added" : "device_login", { ip, key: lic.key, name: lic.name, device: d.name });
      return json({ ok: true }, 200, { "Set-Cookie": `egs=${await makeSession(env, lic.key, d.id, d.name)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}` });
    }
    if (p === "/logout") return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": "egs=; Path=/; Max-Age=0" } });
    if (p.startsWith("/admin")) {
      // password guessing: a wrong admin password counts like a wrong key (20 per 15 min and address, then 429)
      if (await rateLimited(env, ip)) return new Response("Too many attempts – try again in 15 minutes.", { status: 429 });
      if (!await adminOk(env, req)) { if (req.headers.get("Authorization")) await rlFail(env, ip); return new Response("Admin login required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Easy German Admin"' } }); }
      if (p === "/admin" || p === "/admin/") return html(ADMIN_HTML);
      if (p === "/admin/api/state") return json({ licences: await allLics(env), books: await books(env, req), defaultMax: maxDev(env), log: await recentLog(env) });
      if (p === "/admin/api/create" && req.method === "POST") {
        const b = await req.json();
        const lic = {
          key: newKey(),
          name: String(b.name || "").slice(0, 80),
          email: String(b.email || "").slice(0, 120),
          note: String(b.note || "").slice(0, 200),
          books: (b.books || []).map(Number).filter((n) => n >= 1 && n <= 40),
          maxDevices: Math.max(1, Math.min(10, +b.maxDevices || maxDev(env))),
          expires: b.expires || null,
          active: true,
          created: (/* @__PURE__ */ new Date()).toISOString(),
          devices: []
        };
        await putLic(env, lic);
        await log(env, "licence_created", { key: lic.key, name: lic.name });
        return json(lic);
      }
      if (p === "/admin/api/update" && req.method === "POST") {
        const b = await req.json(), lic = await getLic(env, b.key);
        if (!lic) return json({ error: "not found" }, 404);
        if ("active" in b) lic.active = !!b.active;
        if (b.removeDevice) lic.devices = lic.devices.filter((d) => d.id !== b.removeDevice);
        if (b.resetDevices) lic.devices = [];
        if (b.books) lic.books = b.books.map(Number);
        if (b.maxDevices) lic.maxDevices = Math.max(1, Math.min(10, +b.maxDevices));
        if ("expires" in b) lic.expires = b.expires || null;
        await putLic(env, lic);
        await log(env, "licence_updated", { key: lic.key, name: lic.name, change: Object.keys(b).join(",") });
        return json(lic);
      }
      return new Response("Not found", { status: 404 });
    }
    const am = p.match(/^\/band(\d+)(\/.+)$/);
    if (am && env.E2_KEY_ID && env.E2_SECRET && !KEEP_HERE.test(am[2])) {
      if (!await cookieOk(env, req)) return new Response(null, { status: 302, headers: { Location: "/" } });
      return new Response(null, { status: 302, headers: { Location: await presign(env, `site/band${am[1]}${am[2]}`), "Cache-Control": "private, max-age=3000" } });
    }
    const s = await readSession(env, req);
    if (s) SESS.set(req, s);
    const SL = shellLang(req, u), lang = SL.lang, t = ST[lang];
    const P = (o, status = 200, extra = {}) => html(shellPage({ lang, s: o.anon ? null : s, path: u.pathname, main: MAIN, ...o }).replace("<html ", `<html data-wait="${t.wait}" data-noconn="${t.noConn}" `), status, { ...(SL.set ? { "Set-Cookie": SL.set } : {}), ...extra });
    const lvName = (L) => L[lang] || L.en;
    // one books address: pages on an old host (easydeutsch.pages.dev, workers.dev, easygerman.eu.org) move to CANONICAL_HOST, signed in when they were
    const canon = env.CANONICAL_HOST;
    if (canon && u.hostname !== canon && /\.(pages|workers)\.dev$|(^|\.)easygerman\.eu\.org$/.test(u.hostname) && req.method === "GET" && SSO_TO.test(p.replace(/index\.html$/, ""))) {
      const to = p.replace(/index\.html$/, ""), t = s && await ssoMake(env, s.lic.key, s.lic.name);
      return new Response(null, { status: 302, headers: { Location: t ? `https://${canon}/sso?t=${encodeURIComponent(t)}&to=${encodeURIComponent(to)}` : `https://${canon}${to}`, "Cache-Control": "no-store" } });
    }
    if (p === "/sso" && req.method === "GET") {
      const tk = u.searchParams.get("t") || "", to = SSO_TO.test(u.searchParams.get("to") || "") ? u.searchParams.get("to") : "/", t = await ssoRead(env, tk);
      if (t && s && normKey(s.lic.key) === normKey(t.k)) return new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store" } });
      if (!t) return P({ title: "dabei Deutsch \u2013 " + ST[lang].books, anon: true, body: LOGIN_BOX(maxDev(env), lang, `<p class="err" role="alert">${ST[lang].expired}</p>`) + LOGIN_JS }, 200, { "Referrer-Policy": "no-referrer" });
      return P({ title: "dabei Deutsch \u2013 " + ST[lang].books, anon: true, body: `<div class="card msg"><div class="ic" aria-hidden="true">\u{1F4DA}</div><h1>${esc(t.n || "")}</h1><p id="m" class="muted" role="status">${ST[lang].opening}</p></div>
<script>${LOGIN_FN}(async()=>{const m=document.getElementById('m');try{const r=await fetch('/api/activate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sso:${JSON.stringify(tk).replace(/</g, "\\u003c")},id:devId(),fp:await fp(),hw:await hw(),name:devName()})});const j=await r.json();if(j.ok){history.replaceState(null,'','/');location.replace(${JSON.stringify(to)});return}m.className='err';m.textContent=j.error||'?'}catch(e){m.className='err';m.textContent=${JSON.stringify(ST[lang].noConn)}}})();<\/script>` }, 200, { "Referrer-Policy": "no-referrer" });
    }
    if (p === "/api/device/remove" && req.method === "POST") {
      if (!s) return json({ ok: false }, 401);
      const b = await req.json().catch(() => ({})), lic = await getLic(env, s.lic.key);
      if (!b.id || b.id === s.dev.id || !lic.devices.some((x) => x.id === b.id)) return json({ ok: false, error: "?" }, 400);
      lic.rm = (lic.rm || []).filter((t) => Date.parse(t) > Date.now() - 30 * 864e5);
      if (lic.rm.length >= SELF_REMOVALS) return json({ ok: false, error: "Maximal " + SELF_REMOVALS + " pro Monat. Bitte wende dich an uns. / Max " + SELF_REMOVALS + " per month, please contact us." }, 429);
      const gone = lic.devices.find((x) => x.id === b.id);
      lic.devices = lic.devices.filter((x) => x.id !== b.id);
      lic.rm.push((/* @__PURE__ */ new Date()).toISOString());
      await putLic(env, lic);
      await log(env, "device_removed_by_user", { ip, key: lic.key, name: lic.name, device: gone.name });
      return json({ ok: true });
    }
    if (p === "/api/check") return json({ ok: !!s, name: s && s.lic.name }, s ? 200 : 401);
    if (p === "/" || p === "/index.html") {
      if (!s) return P({ title: "dabei Deutsch – " + t.books, body: LOGIN_BOX(maxDev(env), lang) + LOGIN_JS });
      const all = await books(env, req), mx = s.lic.maxDevices || maxDev(env);
      const tiles = Object.values(LEVELS).map((L) => {
        const bs = all.filter((b) => b.level === L.name), own = bs.filter((b) => s.lic.books.includes(b.no)), first = own[0] || bs[0], c = LV_COL[L.name];
        return `<a class="lv${own.length ? "" : " off"}" href="/${L.name.toLowerCase()}" style="--c:${c[0]};--d:${c[1]};--a:${c[2]}"><span class="big">${L.name}</span><span class="nm">${esc(lvName(L))}</span>${lang === "de" ? "" : `<span class="sub" lang="de">${esc(L.de)}</span>`}
          <span class="st">${own.length ? `<span class="bar" aria-hidden="true"><i style="width:${Math.round(100 * own.length / Math.max(1, bs.length))}%"></i></span>${t.unl(own.length, bs.length)}` : `\u{1F512} ${t.notUnl}`}</span>${first ? `<span class="stack"><img src="/band${first.no}/img/cover.jpg" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>` : ""}</a>`;
      }).join("");
      return P({ title: "dabei Deutsch – " + t.choose, body: `<div class="hello"><div><h1>${t.hi(esc(s.lic.name))}</h1><p class="muted" style="margin:6px 0 0;font-size:15px">${t.hiX}</p></div>
        <div class="acc"><span>${t.licFor} <b>${esc(s.lic.name)}</b></span><span>${t.devN(s.lic.devices.length, mx)}</span><a class="btn ghost sm" href="/account">${t.manage}</a></div></div>
        <h2 class="sr" style="font-size:20px;margin:0 0 12px">${t.choose}</h2><div class="lvgrid">${tiles}</div>${await pubTiles(env, req, s.lic, lang)}` });
    }
    if (p === "/account" || p === "/account/") {
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      const mx = s.lic.maxDevices || maxDev(env), d10 = (x) => esc((x || "").slice(0, 10));
      const devs = s.lic.devices.map((x) => `<li><span class="n">${esc(x.name || "?")}</span><span class="muted">${t.lastUsed}: <bdi>${d10(x.last || x.first)}</bdi></span>${x.id === s.dev.id ? `<span class="tag">${t.thisDev}</span>` : `<button type="button" class="btn danger sm" data-rm="${String(x.id).replace(/[^\w-]/g, "")}">${t.remove}</button>`}</li>`).join("");
      return P({ title: "dabei Deutsch – " + t.acct, crumbs: [["/", t.lib], [null, t.acct]], body: `<h1 style="font-size:28px;margin-bottom:18px">${t.acct}</h1><div class="cols">
        <section class="card"><h2 style="font-size:19px">${t.key}</h2>${/^dabei:user:/.test(String(s.lic.note || "")) ? `<p class="muted">${t.keyAcct || t.keyUse}</p>` : `<p class="muted">${t.keyUse}</p><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><code id="lk" class="key">${esc(s.lic.key)}</code><button type="button" class="btn sm" id="cp">${t.copy}</button></div>`}
        <p style="margin:16px 0 0">${t.licFor} <b>${esc(s.lic.name)}</b><br><span class="muted">${t.valid}: <bdi>${s.lic.expires ? d10(s.lic.expires) : t.forever}</bdi></span></p></section>
        <section class="card"><h2 style="font-size:19px">${t.devices}</h2><p class="muted">${t.devN(s.lic.devices.length, mx)}</p><ul class="devs">${devs}</ul><p class="muted" style="margin-top:12px">${t.devX(IDLE_DAYS)}</p></section></div>
        <p style="margin-top:22px"><a class="btn ghost" href="/logout">${t.out}</a></p>
        <script>if(document.getElementById('cp'))document.getElementById('cp').onclick=function(){var b=this,k=document.getElementById('lk'),done=function(){b.textContent=${JSON.stringify(t.copied)}},old=function(){var r=document.createRange();r.selectNodeContents(k);var g=getSelection();g.removeAllRanges();g.addRange(r);try{document.execCommand('copy')}catch(x){}done()};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(k.textContent.trim()).then(done,old):old()};
        document.addEventListener('click',async function(e){var b=e.target.closest('[data-rm]');if(!b||!confirm(${JSON.stringify(t.rmQ)}))return;b.disabled=true;try{var r=await fetch('/api/device/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.rm})});var j=await r.json();if(j.ok)b.closest('li').remove();else{alert(j.error||'Error');b.disabled=false}}catch(x){alert(${JSON.stringify(t.noConn)});b.disabled=false}});<\/script>` });
    }
    const lv = p.match(/^\/(a1|a2|b1|b2)\/?$/);
    if (lv) {
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      const L = LEVELS[lv[1].toUpperCase()], c = LV_COL[L.name], bs = (await books(env, req)).filter((b) => b.level === L.name);
      const hasK = !!(await env.BOOKS.get("dabei:kompass:" + L.name, { cacheTtl: 300 }));
      const list = bs.map((b) => {
        const ok = s.lic.books.includes(b.no);
        return `<a class="bk${ok ? "" : " lock"}" href="${ok ? `/band${b.no}/` : "#"}"${ok ? "" : ' aria-disabled="true" tabindex="-1"'}>${ok ? "" : `<span class="lk">\u{1F512} ${t.locked}</span>`}${cover(L.name, b.code, b.subtitle, `${t.band} ${b.no}`, `/band${b.no}/img/cover.jpg`)}<span class="meta"><b lang="de">${esc(b.subtitle || b.label)}</b><span>${esc(b.label)} \xB7 ${esc(b.code)}</span></span></a>`;
      }).join("");
      const open = !isTrialLic(s.lic) && bs.some((b) => s.lic.books.includes(b.no)), kOpen = kompassOpen(s.lic, bs), ls = Object.entries(LIB).filter(([, b]) => b.lv === L.name);
      const extra = PUBS.flatMap((pb) => (pb.books || []).map((b) => [pb.name, pubBook(b)])).filter(([, b]) => b.lv === L.name);
      const lib = extra.length ? `<div class="sec" style="margin-top:34px"><h2>${t.more}</h2><span class="muted">${open ? t.moreOpen : t.moreLock}</span></div><div class="grid">${extra.map(([pn, b]) => realCover(b, pn, open || (!isTrialLic(s.lic) && (b.bands || []).some((n) => s.lic.books.includes(n))), t.locked)).join("")}</div>` : "";
      return P({ title: `dabei Deutsch ${L.name} – ${t.lib}`, lv: L.name, crumbs: [["/", t.lib], [null, L.name]], body: `<div class="hero" style="--c:${c[0]};--d:${c[1]};--a:${c[2]}"><span class="big">${L.name}</span><div><h1>${esc(lvName(L))}</h1><p>${t.nBooks(bs.length)}${lang === "de" ? "" : ` \xB7 <span lang="de">${esc(L.de)}</span>`}</p></div></div>
        ${hasK && kOpen ? `<a class="kcard" href="/kompass/${lv[1]}" style="--c:${c[0]}"><span class="ic" aria-hidden="true">\u{1F9ED}</span><span><b>${t.kompass} ${L.name}</b><span class="muted">${t.kompassX}</span></span><span class="go" aria-hidden="true">→</span></a>` : ""}
        <div class="sec"><h2>${t.yourBooks}</h2></div><div class="grid">${list || `<p class="muted">${t.noBooks}</p>`}</div>${lib}` });
    }
    const vg = p.match(/^\/verlag\/([a-z-]+)\/?$/), vpb = vg && PUBS.find((x) => x.id === vg[1]);
    if (vpb) {
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      if (!vpb.books) return new Response(null, { status: 302, headers: { Location: "/a1" } });
      const X = PT[lang] || PT.en, all = await books(env, req), own = s.lic.books || [];
      const cards = vpb.books.map(pubBook).map((b) => realCover(b, vpb.name, !isTrialLic(s.lic) && (b.bands ? b.bands.some((n) => own.includes(n)) : own.includes(b.n) || all.some((x) => x.level === b.lv && own.includes(x.no))), t.locked)).join("");
      return P({ title: `${vpb.name} – dabei Deutsch`, crumbs: [["/", t.lib], [null, vpb.name]], body: `<h1 style="font-size:30px;margin:0 0 6px">${esc(vpb.name)}</h1><p class="muted" style="margin:0 0 20px">${X.books(vpb.books.length)}</p><div class="grid">${cards}</div>` });
    }
    const bu = p.match(/^\/buch\/([a-z0-9-]+)\/?$/), bpb = bu && pubOf(bu[1].toUpperCase()), bb = bpb && bpb.books.find((x) => x.c === bu[1].toUpperCase());
    if (bb && bb.n) return new Response(null, { status: 302, headers: { Location: `/band${bb.n}/` } });
    if (bb) {
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      const X = PT[lang] || PT.en, own = isTrialLic(s.lic) ? [] : s.lic.books || [], kbs = bb.kb.split(","), rows = [];
      for (const n of bb.bands) {
        const kb = await kbBand(env, n);
        if (!kb) continue;
        for (const u of JSON.parse(kb.raw).units || []) if (kbs.includes(u.book)) rows.push({ n, u, ok: own.includes(n) });
      }
      const byK = {};
      for (const r of rows) (byK[r.u.k] = byK[r.u.k] || []).push(r);
      const list = Object.keys(byK).sort((a, c) => (+a || 99) - (+c || 99)).map((k) => `<section class="card" style="margin-bottom:12px"><h2 style="font-size:18px;margin:0 0 8px">${+k ? `${X.kap} ${k}` : X.front}</h2><ul class="units">${byK[k].map((r) => `<li>${r.ok ? `<a href="/band${r.n}/kursbuch#u=${encodeURIComponent(r.u.id)}">` : "<span>"}<b><bdi lang="de" dir="ltr">${esc(r.u.title)}</bdi></b>${r.u.teil && r.u.teil !== "-" ? ` <span class="muted">${esc(r.u.teil)}</span>` : ""}<span class="muted"> · ${(r.u.pages || []).length} S.</span>${r.ok ? "</a>" : " \u{1F512}</span>"}</li>`).join("")}</ul></section>`).join("");
      return P({ title: `${bb.t} – ${bpb.name}`, crumbs: [["/", t.lib], [`/verlag/${bpb.id}`, bpb.name], [null, bb.t]], body: `<div class="bookhead"><img src="/_dabei/covers/${bb.c}.webp" alt="" width="150"><div><h1 style="font-size:30px;margin:0"><bdi lang="de" dir="ltr">${esc(bb.t)}</bdi></h1><p class="muted" style="margin:6px 0"><bdi lang="de" dir="ltr">${esc(bb.sub)} · ${esc(bpb.name)}</bdi></p><p style="margin:0">${X.lvl}: <b>${bb.lv}</b> · ${rows.length} ${X.units}</p></div></div>${list}` });
    }
    const kp = p.match(/^\/kompass\/(a1|a2|b1|b2)\/?$/);
    if (kp) {
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      const L = LEVELS[kp[1].toUpperCase()], K = await env.BOOKS.get("dabei:kompass:" + L.name, { type: "json", cacheTtl: 300 });
      if (!K) return new Response(null, { status: 302, headers: { Location: "/" + kp[1] } });
      if (!kompassOpen(s.lic, (await books(env, req)).filter((b) => b.level === L.name))) return P({ title: "dabei Deutsch \u2013 " + t.forbidden, body: `<div class="card msg"><div class="ic" aria-hidden="true">\u{1F512}</div><h1>${t.forbidden}</h1><p class="muted">${t.forbX}</p><p><a class="btn" href="/">${t.back}</a></p></div>` }, 403);
      const V = withVideos(Object.fromEntries((K.topics || []).map((x) => [x.id, x.vids || []])), await videoOverrides(env));
      return P({ title: `dabei Deutsch ${L.name} – ${t.kompass}`, lv: L.name, crumbs: [["/", t.lib], [`/${kp[1]}`, L.name], [null, t.kompass]], body: kompassPage(K, L, s.lic, lang, V) });
    }
    const m = p.match(/^\/band(\d+)(\/.*)?$/);
    if (m) {
      const n = +m[1];
      let rest = m[2] || "/";
      if (!s) return new Response(null, { status: 302, headers: { Location: "/" } });
      if (!await canOpen(env, req, s.lic, n)) return P({ title: "dabei Deutsch \u2013 " + t.forbidden, body: `<div class="card msg"><div class="ic" aria-hidden="true">\u{1F512}</div><h1>${t.forbidden}</h1><p class="muted">${t.forbX}</p><p><a class="btn" href="/">${t.back}</a></p></div>` }, 403);
      if (rest === "/") rest = LIB[n] ? "/kursbuch" : "/index.html";
      // ---------- Kursbuch: licensed course book pages of this band (page image + electronic layer) ----------
      if (rest === "/kursbuch" || rest === "/kursbuch/") return new Response(kursbuchShell(n), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, max-age=300", ...H } });
      if (rest === "/kursbuch.json") {
        const kb = await kbBand(env, n);
        if (!kb) return json({ v: 1, units: [] }, 404);
        return new Response(kb.raw, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, max-age=300", ...H } });
      }
      const kbi = rest.match(/^\/kb\/([A-Z0-9-]{2,8})\/(p\d{3})\.webp$/);
      if (kbi) {
        const kb = await kbBand(env, n);
        if (!kb || !kb.pages.has(kbi[1] + ":" + kbi[2])) return new Response("Not found", { status: 404 });
        const part = await kbImage(env, kbi[1], kbi[2]);
        if (!part) return new Response("Not found", { status: 404 });
        return new Response(part, { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=86400", ...H } });
      }
      const kba = rest.match(/^\/kba\/([A-Z0-9-]{2,8})\/(\d(?:\.\d{2}|\d))\.mp3$/);
      if (kba) {
        // course book audio (publisher MP3s): only tracks of this band's Kursbuch, behind the licence
        const kb = await kbBand(env, n);
        if (!kb || !kb.tracks.has(kba[1] + ":" + kba[2])) return new Response("Not found", { status: 404 });
        const buf = await env.BOOKS.get(`dabei:kbaud:${kba[1]}:${kba[2]}`, { type: "arrayBuffer", cacheTtl: 86400 });
        if (!buf) return new Response("Not found", { status: 404 });
        const len = buf.byteLength, rg = (req.headers.get("Range") || "").match(/bytes=(\d*)-(\d*)/);
        const AH = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=86400", ...H };
        if (rg && (rg[1] || rg[2])) {
          let a = rg[1] ? +rg[1] : len - +rg[2], b = rg[1] && rg[2] ? Math.min(+rg[2], len - 1) : len - 1;
          if (a < 0) a = 0;
          if (a >= len || a > b) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${len}`, ...H } });
          return new Response(buf.slice(a, b + 1), { status: 206, headers: { ...AH, "Content-Range": `bytes ${a}-${b}/${len}`, "Content-Length": String(b - a + 1) } });
        }
        return new Response(buf, { headers: { ...AH, "Content-Length": String(len) } });
      }
      if (rest === "/dabei.json") {
        const x = await env.BOOKS.get("dabei:/band" + n, { type: "json", cacheTtl: 300 }) || {};
        const kbx = await kbBand(env, n);
        if (kbx) x.kb = kbx.units;
        if (x.k) {
          const ov = await videoOverrides(env), used = new Set(Object.values(x.k)), own = {};
          for (const k of Object.keys(ov)) if (used.has(k)) own[k] = ov[k];
          x.vids = withVideos(x.vids, own);
        }
        return new Response(JSON.stringify(x), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, max-age=120", ...H } });
      }
      if (rest === "/index.html") {
        const h = await assetText(env, `/band${n}/index.html`);
        if (!h) return new Response("Not found", { status: 404 });
        return new Response(bookPage(h), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, max-age=300", ...H } });
      }
      if (rest === "/book-data.js") {
        let js = await assetText(env, `/band${n}/book-data.js`);
        if (!js) return new Response("Not found", { status: 404 });
        js = cleanBook(js);
        if (isTrialLic(s.lic)) js = trialBook(js);
        return new Response(js + `
window.LICENSEE=${JSON.stringify({ name: s.lic.name, device: s.dev.name })};
`, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store", ...H } });
      }
      return asset(env, `/band${n}${rest}`);
    }
    if (req.method === "GET" && /text\/html/.test(req.headers.get("Accept") || "")) return P({ title: "dabei Deutsch \u2013 " + t.notFound, body: `<div class="card msg"><div class="ic" aria-hidden="true">\u{1F9ED}</div><h1>${t.notFound}</h1><p class="muted">${t.notFoundX}</p><p><a class="btn" href="/">${t.back}</a></p></div>` }, 404);
    return new Response("Not found", { status: 404 });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
