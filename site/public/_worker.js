// Dabei Deutsch – API (Cloudflare Pages advanced mode). Static files are served by Pages; only /api/* reaches this code.
// Bindings: DB (D1), UPLOADS (R2), SECRET (secret), ADMIN_PASSWORD (secret, first login only), TURNSTILE_SECRET (optional).

const enc = new TextEncoder();
const H = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" };
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...H, ...extra } });
const now = () => new Date().toISOString();
const str = (v, n) => String(v ?? "").trim().slice(0, n);
const int = (v, d = 0) => (Number.isFinite(+v) ? Math.round(+v) : d);
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const cookies = (req) => Object.fromEntries((req.headers.get("Cookie") || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
function safeEq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
async function pbkdf2(pw, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 20000 }, k, 256));
}

// ---------- settings ----------
const DEFAULT_SETTINGS = {
  brand: { name: "dabei Deutsch", tagline: "Ich bin dabei · أنا معاكم" },
  currency: "ج.م",
  phones: {
    sales: [{ label: "مبيعات", number: "01011876425", whatsapp: true }, { label: "مبيعات", number: "01128783233", whatsapp: false }],
    support: [{ label: "دعم فني", number: "01228275295", whatsapp: true }],
    trainer: [{ label: "الترينر", number: "01128783233", whatsapp: true }],
  },
  wa_buy: "أهلاً، عايز أشترك في باقة {package} ({price}).\nالاسم: {name}\nنتيجة اختبار المستوى: {level}",
  wa_ask: "أهلاً، عندي سؤال عن كورسات dabei Deutsch.",
  flash: { active: true, label: "عرض الافتتاح", ends_at: "", note: "الأسعار دي لأول 100 مشترك" },
  hero: { title: "اتعلّم ألماني بجد… وكمّل لحد ما توصل", sub: "كتب تفاعلية مبنية على فيديوهات حقيقية بلغة أهلها، ترينر خاص بيك، واجبات وتصحيح، سيشن كلام كل أسبوع، وامتحانات بنظام جوته وtelc وشهادة في الآخر." },
  stats: [{ n: "217", t: "درس فيديو تفاعلي" }, { n: "23", t: "كتاب من A1 لـ B2" }, { n: "12", t: "سيشن كلام في الكورس" }, { n: "24/7", t: "منصة متاحة" }],
  faqs: [
    { q: "أبدأ منين لو مش عارف مستوايا؟", a: "اعمل اختبار تحديد المستوى المجاني، هيطلعلك مستواك في كل مهارة، ومنين تبدأ، والباقة المناسبة ليك." },
    { q: "الشهادة معتمدة؟", a: "الشهادة صادرة من dabei Deutsch وبتثبت إنك خلصت المستوى ونجحت في امتحانه، وليها رقم تحقق أونلاين. الامتحانات الرسمية (جوته / telc / ÖSD) بتتعمل في مراكزها، وإحنا بنجهزك ليها بنفس الشكل." },
    { q: "الدفع إزاي؟", a: "تختار الباقة، وتدوس اشترك، فيفتح معاك واتساب على فريق المبيعات وبنكمل معاك طرق الدفع المتاحة." },
    { q: "أقدر أفتح على كذا جهاز؟", a: "أيوه، حسابك يشتغل على الموبايل واللابتوب والتابلت." },
    { q: "لو اتأخرت في الواجبات؟", a: "المنصة بتفكرك، والترينر بيتابع معاك. ومش هتعدّي للمستوى اللي بعده غير لما تخلص واجباتك وتنجح في امتحان المستوى." },
  ],
  testimonials: [],
  jobs: { title: "فرص شغل وسفر", text: "بنساعدك تجهّز السيرة الذاتية بالألماني، وتتدرب على مقابلات الشغل، وبنبعتلك فرص من شركائنا لما توصل للمستوى المطلوب." },
  travel: { title: "مساعدة اللي مسافر والجالية العربية", text: "خطوات التأشيرة والأوراق، أول أيام في ألمانيا، التسجيل (Anmeldung)، فتح حساب بنك، والتواصل مع الجالية العربية هناك." },
};
async function getSettings(env) {
  const rows = (await env.DB.prepare("SELECT key, value FROM settings").all()).results || [];
  const s = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) { try { s[r.key] = JSON.parse(r.value); } catch {} }
  return s;
}
const PUBLIC_KEYS = ["brand", "currency", "phones", "wa_buy", "wa_ask", "flash", "hero", "stats", "faqs", "testimonials", "jobs", "travel"];

const DEFAULT_PACKAGES = [
  { id: "start", sort: 1, name: "Start", tagline: "مستوى واحد تذاكره على راحتك", price_old: 1800, price_new: 1199, duration: "شهر ونص",
    features: ["كتب المستوى التفاعلية كاملة (فيديو + تفريغ + تمارين)", "فلاش كاردز وشادوينج ذاتي", "واجبات أسبوعية بتصحيح تلقائي", "امتحان نهاية المستوى + شهادة", "دعم فني على واتساب"], highlight: 0 },
  { id: "pro", sort: 2, name: "Pro + Trainer", tagline: "الأكثر طلبًا · ترينر خاص ومتابعة أسبوعية", price_old: 4500, price_new: 2999, duration: "3 شهور",
    features: ["كل مميزات Start", "ترينر خاص بيك يتابعك ويصحح واجباتك", "سيشن كلام أسبوعية (12 سيشن)", "شادوينج مع تقييم الترينر لنطقك", "رسايل مباشرة مع الترينر", "امتحانات بنظام جوته وtelc", "شهادة إتمام بلوجو dabei Deutsch ورقم تحقق"], highlight: 1 },
  { id: "ziel", sort: 3, name: "Ziel Deutschland", tagline: "من الصفر لـ B1 · تحضير امتحان وسفر وشغل", price_old: 12000, price_new: 7999, duration: "6–9 شهور",
    features: ["كل مميزات Pro لكل المستويات A1 → B1", "تحضير امتحان جوته / telc / ÖSD (Modelltests)", "مراجعة السيرة الذاتية وخطاب الدافع بالألماني", "تدريب على مقابلات الشغل", "مساعدة في خطوات السفر والأوراق", "ربطك بالجالية العربية وفرص الشغل مع شركائنا"], highlight: 0 },
];

// ---------- helpers ----------
async function limited(env, key, max, windowSec) {
  const t = Math.floor(Date.now() / 1000), k = key + ":" + Math.floor(t / windowSec);
  const r = await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k, t + windowSec).first();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM hits WHERE exp < ?1").bind(t).run();
  return r && r.n > max;
}
async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  const fd = new FormData(); fd.append("secret", env.TURNSTILE_SECRET); fd.append("response", token || ""); fd.append("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: fd }).then((x) => x.json()).catch(() => ({}));
  return !!r.success;
}
async function body(req, max = 200000) {
  const t = await req.text();
  if (t.length > max) throw new Error("too large");
  return JSON.parse(t || "{}");
}

// ---------- admin session ----------
async function adminSession(env, req) {
  const c = cookies(req).dda; if (!c) return false;
  const [p, s] = c.split(".");
  if (!p || !s || !safeEq(await hmac(env.SECRET, "admin:" + p), s)) return false;
  return +p > Date.now();
}
async function adminHash(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_hash'").first();
  return r ? JSON.parse(r.value) : null;
}

// ---------- handlers ----------
async function api(req, env, p) {
  const ip = req.headers.get("CF-Connecting-IP") || "0", M = req.method;

  if (p === "/api/config" && M === "GET") {
    const s = await getSettings(env), pub = {};
    PUBLIC_KEYS.forEach((k) => (pub[k] = s[k]));
    const pk = (await env.DB.prepare("SELECT * FROM packages WHERE active = 1 ORDER BY sort").all()).results || [];
    pub.packages = (pk.length ? pk : DEFAULT_PACKAGES).map((x) => ({ ...x, features: typeof x.features === "string" ? JSON.parse(x.features) : x.features }));
    pub.turnstile = env.TURNSTILE_SITEKEY || "";
    return json(pub, 200, { "Cache-Control": "public, max-age=60" });
  }

  if (p === "/api/lead" && M === "POST") {
    if (await limited(env, "lead:" + ip, 8, 3600)) return json({ ok: false, error: "محاولات كتير، جرب بعد شوية." }, 429);
    const b = await body(req);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني." }, 403);
    const name = str(b.name, 80), phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (name.length < 2 || phone.length < 8) return json({ ok: false, error: "اكتب الاسم ورقم موبايل صحيح." }, 400);
    const r = await env.DB.prepare("INSERT INTO leads (created, name, phone, email, goal, level, scores, detail, writing, speaking_key, package) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11) RETURNING id")
      .bind(now(), name, phone, str(b.email, 120), str(b.goal, 80), str(b.level, 10), JSON.stringify(b.scores || {}).slice(0, 4000), JSON.stringify(b.detail || {}).slice(0, 20000),
        str(b.writing, 4000), /^tests\/[\w.-]+$/.test(b.speaking_key || "") ? b.speaking_key : null, str(b.package, 40)).first();
    return json({ ok: true, id: r.id });
  }

  if (p === "/api/upload" && M === "POST") {
    if (await limited(env, "up:" + ip, 6, 3600)) return json({ ok: false, error: "محاولات كتير." }, 429);
    const type = (req.headers.get("Content-Type") || "").split(";")[0];
    if (!/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)$/.test(type)) return json({ ok: false, error: "نوع ملف غير مدعوم" }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 3e6 || buf.byteLength < 1000) return json({ ok: false, error: "التسجيل طويل جدًا أو فاضي (الحد 3 دقايق)." }, 413);
    const key = `tests/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${type.split("/")[1].replace("x-", "")}`;
    await env.UPLOADS.put(key, buf, { httpMetadata: { contentType: type }, customMetadata: { ip, kind: "placement-speaking" } });
    return json({ ok: true, key });
  }

  if (p === "/api/question" && M === "POST") {
    if (await limited(env, "q:" + ip, 6, 3600)) return json({ ok: false, error: "محاولات كتير، جرب بعد شوية." }, 429);
    const b = await body(req, 20000);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني." }, 403);
    const msg = str(b.message, 3000), phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (msg.length < 5 || phone.length < 8) return json({ ok: false, error: "اكتب سؤالك ورقم موبايل صحيح." }, 400);
    await env.DB.prepare("INSERT INTO questions (created, name, phone, topic, message) VALUES (?1,?2,?3,?4,?5)").bind(now(), str(b.name, 80), phone, str(b.topic, 40), msg).run();
    return json({ ok: true });
  }

  if (p === "/api/slots" && M === "GET") {
    const r = await env.DB.prepare("SELECT id, starts_at, minutes FROM slots WHERE kind = 'consult' AND booked < capacity AND starts_at > ?1 ORDER BY starts_at LIMIT 60").bind(now()).all();
    return json({ slots: r.results || [] });
  }

  if (p === "/api/book" && M === "POST") {
    if (await limited(env, "b:" + ip, 4, 3600)) return json({ ok: false, error: "محاولات كتير، جرب بعد شوية." }, 429);
    const b = await body(req, 20000);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني." }, 403);
    const phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (str(b.name, 80).length < 2 || phone.length < 8) return json({ ok: false, error: "اكتب الاسم ورقم موبايل صحيح." }, 400);
    const upd = await env.DB.prepare("UPDATE slots SET booked = booked + 1 WHERE id = ?1 AND booked < capacity AND starts_at > ?2").bind(int(b.slot_id), now()).run();
    if (!upd.meta.changes) return json({ ok: false, error: "الميعاد ده اتحجز، اختار ميعاد تاني." }, 409);
    await env.DB.prepare("INSERT INTO bookings (slot_id, created, name, phone, note) VALUES (?1,?2,?3,?4,?5)").bind(int(b.slot_id), now(), str(b.name, 80), phone, str(b.note, 500)).run();
    return json({ ok: true });
  }

  // ----- admin -----
  if (p === "/api/admin/login" && M === "POST") {
    if (await limited(env, "al:" + ip, 10, 900)) return json({ ok: false, error: "محاولات كتير، استنى ربع ساعة." }, 429);
    const b = await body(req, 2000), pw = String(b.password || "");
    const h = await adminHash(env);
    const ok = h ? safeEq(await pbkdf2(pw, h.salt), h.hash) : !!env.ADMIN_PASSWORD && safeEq(await hmac(env.SECRET, pw), await hmac(env.SECRET, env.ADMIN_PASSWORD));
    if (!ok) return json({ ok: false, error: "الباسورد غلط." }, 403);
    const exp = String(Date.now() + 7 * 864e5);
    return json({ ok: true }, 200, { "Set-Cookie": `dda=${exp}.${await hmac(env.SECRET, "admin:" + exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${7 * 86400}` });
  }
  if (p.startsWith("/api/admin/")) {
    if (!(await adminSession(env, req))) return json({ ok: false, error: "login" }, 401);
    const DB = env.DB;
    if (p === "/api/admin/logout") return json({ ok: true }, 200, { "Set-Cookie": "dda=; Path=/; Max-Age=0" });
    if (p === "/api/admin/password" && M === "POST") {
      const b = await body(req, 2000), pw = String(b.password || "");
      if (pw.length < 10) return json({ ok: false, error: "الباسورد لازم 10 حروف على الأقل." }, 400);
      const salt = crypto.randomUUID();
      await DB.prepare("INSERT INTO settings (key, value) VALUES ('admin_hash', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify({ salt, hash: await pbkdf2(pw, salt) })).run();
      return json({ ok: true });
    }
    if (p === "/api/admin/overview") {
      const q = (sql, ...a) => DB.prepare(sql).bind(...a).first();
      const day = new Date(Date.now() - 864e5).toISOString(), week = new Date(Date.now() - 7 * 864e5).toISOString();
      return json({
        leads_total: (await q("SELECT COUNT(*) n FROM leads")).n, leads_24h: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", day)).n,
        leads_7d: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", week)).n, leads_new: (await q("SELECT COUNT(*) n FROM leads WHERE status = 'new'")).n,
        questions_new: (await q("SELECT COUNT(*) n FROM questions WHERE status = 'new'")).n,
        bookings_next: (await q("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.starts_at > ?1 AND b.status = 'booked'", now())).n,
        levels: (await DB.prepare("SELECT level, COUNT(*) n FROM leads GROUP BY level").all()).results,
      });
    }
    if (p === "/api/admin/settings") {
      if (M === "GET") { const s = await getSettings(env); delete s.admin_hash; return json(s); }
      if (M === "PUT") {
        const b = await body(req);
        for (const k of PUBLIC_KEYS) if (k in b) await DB.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, JSON.stringify(b[k])).run();
        return json({ ok: true });
      }
    }
    if (p === "/api/admin/packages") {
      if (M === "GET") {
        let r = (await DB.prepare("SELECT * FROM packages ORDER BY sort").all()).results || [];
        if (!r.length) r = DEFAULT_PACKAGES.map((x) => ({ ...x, features: JSON.stringify(x.features), active: 1 }));
        return json(r.map((x) => ({ ...x, features: JSON.parse(x.features) })));
      }
      if (M === "PUT") {
        const list = (await body(req)).packages || [];
        const stmts = [DB.prepare("DELETE FROM packages")];
        list.slice(0, 12).forEach((x, i) => stmts.push(DB.prepare("INSERT INTO packages (id, sort, name, tagline, price_old, price_new, duration, features, highlight, active) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)")
          .bind(str(x.id, 30).replace(/[^\w-]/g, "") || "p" + i, i, str(x.name, 60), str(x.tagline, 120), int(x.price_old), int(x.price_new), str(x.duration, 40),
            JSON.stringify((x.features || []).map((f) => str(f, 160)).filter(Boolean).slice(0, 15)), x.highlight ? 1 : 0, x.active === false || x.active === 0 ? 0 : 1)));
        await DB.batch(stmts);
        return json({ ok: true });
      }
    }
    if (p === "/api/admin/leads") {
      if (M === "GET") return json((await DB.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 500").all()).results);
      if (M === "POST") { const b = await body(req, 5000); await DB.prepare("UPDATE leads SET status = ?2, note = ?3 WHERE id = ?1").bind(int(b.id), str(b.status, 20), str(b.note, 1000)).run(); return json({ ok: true }); }
    }
    if (p === "/api/admin/questions") {
      if (M === "GET") return json((await DB.prepare("SELECT * FROM questions ORDER BY id DESC LIMIT 500").all()).results);
      if (M === "POST") { const b = await body(req, 8000); await DB.prepare("UPDATE questions SET status = ?2, answer = ?3 WHERE id = ?1").bind(int(b.id), str(b.status, 20), str(b.answer, 3000)).run(); return json({ ok: true }); }
    }
    if (p === "/api/admin/slots") {
      if (M === "GET") return json({
        slots: (await DB.prepare("SELECT * FROM slots WHERE starts_at > ?1 ORDER BY starts_at").bind(new Date(Date.now() - 864e5).toISOString()).all()).results,
        bookings: (await DB.prepare("SELECT b.*, s.starts_at FROM bookings b JOIN slots s ON s.id = b.slot_id ORDER BY s.starts_at DESC LIMIT 300").all()).results });
      if (M === "POST") {
        const b = await body(req, 20000);
        if (b.delete) { await DB.prepare("DELETE FROM slots WHERE id = ?1 AND booked = 0").bind(int(b.delete)).run(); return json({ ok: true }); }
        const list = (b.starts || []).filter((x) => !isNaN(Date.parse(x))).slice(0, 100);
        if (list.length) await DB.batch(list.map((x) => DB.prepare("INSERT INTO slots (starts_at, minutes, capacity) VALUES (?1, ?2, 1)").bind(new Date(x).toISOString(), int(b.minutes, 20))));
        return json({ ok: true, added: list.length });
      }
    }
    if (p === "/api/admin/file" && M === "GET") {
      const key = new URL(req.url).searchParams.get("key") || "";
      if (!/^tests\/[\w.-]+$/.test(key)) return json({ ok: false }, 400);
      const o = await env.UPLOADS.get(key);
      if (!o) return json({ ok: false }, 404);
      return new Response(o.body, { headers: { "Content-Type": o.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "private, max-age=3600", ...H } });
    }
    return json({ ok: false, error: "not found" }, 404);
  }
  return json({ ok: false, error: "not found" }, 404);
}

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (!p.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (!env.SECRET || env.SECRET.length < 24) return json({ ok: false, error: "server not configured" }, 500);
    try { return await api(req, env, p); }
    catch (e) { return json({ ok: false, error: "bad request" }, 400); }
  },
};
