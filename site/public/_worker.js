// dabei Deutsch – API (Cloudflare Pages advanced mode). Static files are served by Pages; only /api/* and /trial/book-data.js reach this code.
// Bindings: DB (D1), UPLOADS (R2). Secrets: SECRET, ADMIN_PASSWORD (first login), TURNSTILE_SECRET, GROQ_API_KEY, GEMINI_API_KEY (optional).

const enc = new TextEncoder();
const H = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" };
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...H, ...extra } });
const now = () => new Date().toISOString();
const str = (v, n) => String(v ?? "").trim().slice(0, n);
const int = (v, d = 0) => (Number.isFinite(+v) ? Math.round(+v) : d);
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const cookies = (req) => Object.fromEntries((req.headers.get("Cookie") || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));
const LANGS = ["ar", "en", "de"];
const lang = (v) => (LANGS.includes(v) ? v : "ar");

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
function safeEq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
async function pbkdf2(pw, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 20000 }, k, 256));
}
const tri = (ar, en, de) => ({ ar, en, de });

// ---------- defaults (all editable in the admin) ----------
const DEFAULT_SETTINGS = {
  brand: { name: "dabei Deutsch" },
  currency: tri("ج.م", "EGP", "EGP"),
  phones: {
    sales: [{ label: "مبيعات", number: "01011876425", whatsapp: true }, { label: "مبيعات", number: "01128783233", whatsapp: false }],
    support: [{ label: "دعم فني", number: "01228275295", whatsapp: true }],
    trainer: [{ label: "الترينر", number: "01128783233", whatsapp: true }],
  },
  wa_buy: tri("أهلاً، عايز أشترك في: {package} ({price}).\nالاسم: {name}\nنتيجة اختبار المستوى: {level}", "Hello, I would like to subscribe to: {package} ({price}).\nName: {name}\nPlacement result: {level}", "Hallo, ich möchte buchen: {package} ({price}).\nName: {name}\nEinstufung: {level}"),
  wa_ask: tri("أهلاً، عندي سؤال عن كورسات dabei Deutsch.", "Hello, I have a question about dabei Deutsch courses.", "Hallo, ich habe eine Frage zu den Kursen von dabei Deutsch."),
  flash: { active: true, label: tri("عرض الافتتاح", "Launch offer", "Eröffnungsangebot"), ends_at: "", note: tri("الأسعار دي لأول 100 مشترك", "These prices are for the first 100 students", "Diese Preise gelten für die ersten 100 Teilnehmenden") },
  hero: { title: tri("اتعلّم ألماني بجد… وكمّل لحد ما توصل", "Learn German for real… and keep going until you make it", "Deutsch lernen – richtig. Und dranbleiben, bis du es schaffst"),
    sub: tri("دروس مبنية على فيديوهات حقيقية من ألمانيا، ترينر خاص ومدرّب ذكي بيصحّحلك على طول، واجبات، سيشن كلام كل أسبوع، وامتحانات بنظام جوته وtelc وشهادة.", "Lessons built on real videos from Germany, a personal trainer plus an AI coach that corrects you instantly, homework, weekly speaking sessions, Goethe/telc-style exams and a certificate.", "Lektionen mit echten Videos aus Deutschland, persönlicher Trainer und KI-Coach mit Sofort-Korrektur, Hausaufgaben, wöchentliche Sprechstunden, Prüfungen im Goethe-/telc-Format und Zertifikat.") },
  stats: [{ n: "217", t: tri("درس فيديو تفاعلي", "interactive video lessons", "interaktive Video-Lektionen") }, { n: "23", t: tri("كتاب من A1 لـ B2", "books from A1 to B2", "Bücher von A1 bis B2") }, { n: "12", t: tri("سيشن كلام في الكورس", "speaking sessions per course", "Sprechstunden pro Kurs") }, { n: "24/7", t: tri("مدرّب AI متاح", "AI coach available", "KI-Coach verfügbar") }],
  faqs: [
    { q: tri("أبدأ منين لو مش عارف مستوايا؟", "Where do I start if I don't know my level?", "Wo fange ich an, wenn ich mein Niveau nicht kenne?"), a: tri("اعمل اختبار تحديد المستوى المجاني. هيطلعلك مستواك في كل مهارة، ومنين تبدأ، والباقة المناسبة، وكمان فصل مجاني تجربه 24 ساعة.", "Take the free placement test. You get your level per skill, where to start, the right package – and a free chapter for 24 hours.", "Mach den kostenlosen Einstufungstest. Du bekommst dein Niveau pro Fertigkeit, deinen Startpunkt, das passende Paket – und ein Gratis-Kapitel für 24 Stunden.") },
    { q: tri("الشهادة معتمدة؟", "Is the certificate official?", "Ist das Zertifikat offiziell?"), a: tri("الشهادة صادرة من dabei Deutsch برقم تحقق أونلاين، وبتثبت إنك خلصت المستوى ونجحت في امتحانه. الامتحانات الرسمية (جوته / telc / ÖSD) بتتعمل في مراكزها، وإحنا بنجهزك ليها بنفس الشكل.", "It is issued by dabei Deutsch with an online verification ID and proves you completed and passed the level. Official exams (Goethe / telc / ÖSD) are taken at their centres – we prepare you in exactly that format.", "Es wird von dabei Deutsch mit Online-Prüfnummer ausgestellt und bestätigt Abschluss und bestandene Prüfung. Offizielle Prüfungen (Goethe / telc / ÖSD) legst du in deren Zentren ab – wir bereiten dich im gleichen Format vor.") },
    { q: tri("مين بيصحح الواجبات؟", "Who corrects my homework?", "Wer korrigiert meine Hausaufgaben?"), a: tri("المدرّب الذكي (AI) بيصحح فورًا ويشرحلك الغلط، والترينر بتاعك بيراجع ويتابع معاك في الباقات اللي فيها ترينر.", "Our AI coach corrects instantly and explains every mistake; in trainer packages your personal trainer reviews and follows up.", "Unser KI-Coach korrigiert sofort und erklärt jeden Fehler; in Trainer-Paketen prüft dein persönlicher Trainer zusätzlich.") },
    { q: tri("الدفع إزاي؟", "How do I pay?", "Wie bezahle ich?"), a: tri("اختار الباقة أو صمّم باقتك، ودوس اشترك. هيفتح معاك واتساب على فريق المبيعات، ونكمل معاك طرق الدفع المتاحة.", "Pick or build a package and press subscribe – WhatsApp opens with our sales team and we arrange payment.", "Paket wählen oder selbst zusammenstellen, auf Buchen tippen – WhatsApp öffnet sich und wir klären die Zahlung.") },
    { q: tri("فيه C1؟", "Is there C1?", "Gibt es C1?"), a: tri("حاليًا من A1 لـ B2، وC1 جاي قريب. ابعتلنا على واتساب ونبلغك أول ما ينزل.", "Currently A1 to B2; C1 is coming soon – message us and we'll notify you.", "Aktuell A1 bis B2; C1 kommt bald – schreib uns und wir melden uns.") },
  ],
  testimonials: [],
  jobs: { title: tri("فرص شغل", "Job opportunities", "Jobchancen"), text: tri("بنساعدك تجهّز السيرة الذاتية وخطاب الدافع بالألماني، وتتدرب على مقابلات الشغل، وبنبعتلك فرص من شركائنا لما توصل للمستوى المطلوب.", "We help you prepare your German CV and cover letter, train job interviews, and share openings from our partners once you reach the required level.", "Wir helfen bei Lebenslauf und Anschreiben auf Deutsch, trainieren Vorstellungsgespräche und teilen Stellen unserer Partner, sobald du das Niveau erreichst.") },
  travel: { title: tri("السفر والجالية العربية", "Moving to Germany & Arab community", "Ankommen in Deutschland & arabische Community"), text: tri("خطوات التأشيرة والأوراق، أول أيامك في ألمانيا (Anmeldung، حساب بنك، تأمين)، والتواصل مع الجالية العربية هناك.", "Visa steps and paperwork, your first days in Germany (Anmeldung, bank account, insurance), and contact with the Arab community there.", "Visum und Unterlagen, die ersten Tage in Deutschland (Anmeldung, Konto, Versicherung) und Kontakt zur arabischen Community vor Ort.") },
  builder: {
    levels: { A1: 999, A2: 1199, B1: 1599, B2: 1799 },
    addons: [
      { id: "trainer", per_level: true, price: 1200, name: tri("ترينر خاص يتابعك ويصحح", "Personal trainer & corrections", "Persönlicher Trainer & Korrekturen") },
      { id: "speaking", per_level: true, price: 900, name: tri("12 سيشن كلام أسبوعية", "12 weekly speaking sessions", "12 wöchentliche Sprechstunden") },
      { id: "exam", per_level: false, price: 1200, name: tri("تحضير امتحان جوته / telc", "Goethe / telc exam preparation", "Prüfungsvorbereitung Goethe / telc") },
      { id: "career", per_level: false, price: 900, name: tri("CV ومقابلات شغل بالألماني", "German CV & job interviews", "Lebenslauf & Vorstellungsgespräch") },
      { id: "travel", per_level: false, price: 700, name: tri("مساعدة السفر والأوراق", "Moving & paperwork support", "Hilfe bei Umzug & Unterlagen") },
    ],
    discounts: { 2: 10, 3: 15, 4: 20 },
  },
  ai: { enabled: true, order: ["groq", "gemini"], groq_model: "llama-3.3-70b-versatile", gemini_model: "gemini-2.5-flash", whisper_model: "whisper-large-v3-turbo", daily_cap: 3000, chat: true },
  trial: { hours: 24, book: "A1.2" },
};
const PUBLIC_KEYS = ["brand", "currency", "phones", "wa_buy", "wa_ask", "flash", "hero", "stats", "faqs", "testimonials", "jobs", "travel", "builder", "trial"];
const ADMIN_KEYS = [...PUBLIC_KEYS, "ai"];

const P = (id, category, name, tagline, price_old, price_new, duration, features, extra = {}) => ({ id, category, name, tagline, price_old, price_new, duration, features, highlight: 0, coming_soon: 0, badge: "", ...extra });
const DEFAULT_PACKAGES = [
  P("a1", "level", "A1 · Start", tri("من الصفر لأول جملة", "From zero to your first conversations", "Von null zu den ersten Gesprächen"), 1500, 999, tri("شهرين", "2 months", "2 Monate"),
    tri(["5 كتب A1 تفاعلية (فيديو + تفريغ + تمارين)", "فلاش كاردز واستوديو شادوينج", "مدرّب AI يصحح واجباتك فورًا", "امتحان A1 بنظام Start Deutsch 1", "شهادة إتمام برقم تحقق"], ["5 interactive A1 books (video, transcript, exercises)", "Flashcards & shadowing studio", "AI coach corrects your homework instantly", "A1 exam in Start Deutsch 1 format", "Completion certificate with verification ID"], ["5 interaktive A1-Bücher (Video, Transkript, Übungen)", "Karteikarten & Shadowing-Studio", "KI-Coach korrigiert sofort", "A1-Prüfung im Format Start Deutsch 1", "Zertifikat mit Prüfnummer"])),
  P("a2", "level", "A2 · Alltag", tri("تتعامل في الحياة اليومية", "Handle everyday life", "Den Alltag meistern"), 1800, 1199, tri("شهرين ونص", "10 weeks", "10 Wochen"),
    tri(["6 كتب A2 تفاعلية", "فلاش كاردز واستوديو شادوينج", "واجبات بتصحيح AI فوري", "امتحان A2 بنظام جوته", "شهادة إتمام برقم تحقق"], ["6 interactive A2 books", "Flashcards & shadowing studio", "Homework with instant AI correction", "A2 exam in Goethe format", "Completion certificate"], ["6 interaktive A2-Bücher", "Karteikarten & Shadowing-Studio", "Hausaufgaben mit KI-Korrektur", "A2-Prüfung im Goethe-Format", "Zertifikat"])),
  P("b1", "level", "B1 · Selbstständig", tri("المستوى المطلوب للسفر والشغل", "The level for visas and jobs", "Das Niveau für Visum und Job"), 2400, 1599, tri("3 شهور", "3 months", "3 Monate"),
    tri(["7 كتب B1 تفاعلية", "شادوينج وفلاش كاردز", "تصحيح AI للكتابة والكلام", "امتحان B1 بنظام جوته وtelc", "شهادة إتمام برقم تحقق"], ["7 interactive B1 books", "Shadowing & flashcards", "AI correction of writing and speaking", "B1 exam in Goethe/telc format", "Completion certificate"], ["7 interaktive B1-Bücher", "Shadowing & Karteikarten", "KI-Korrektur für Schreiben und Sprechen", "B1-Prüfung im Goethe-/telc-Format", "Zertifikat"]), { badge: tri("الأكثر طلبًا للسفر", "Top for moving abroad", "Beliebt fürs Ausland") }),
  P("b2", "level", "B2 · Profi", tri("للدراسة والشغل الاحترافي", "For university and professional work", "Für Studium und Beruf"), 2700, 1799, tri("3 شهور", "3 months", "3 Monate"),
    tri(["5 كتب B2 تفاعلية", "نقاشات ومواضيع متقدمة", "تصحيح AI متقدم للكتابة الرسمية", "امتحان B2 بنظام جوته وtelc", "شهادة إتمام برقم تحقق"], ["5 interactive B2 books", "Advanced discussions and topics", "Advanced AI correction of formal writing", "B2 exam in Goethe/telc format", "Completion certificate"], ["5 interaktive B2-Bücher", "Anspruchsvolle Diskussionen und Themen", "KI-Korrektur für formelle Texte", "B2-Prüfung im Goethe-/telc-Format", "Zertifikat"])),
  P("pro", "bundle", "Pro + Trainer", tri("مستوى كامل مع ترينر خاص ومتابعة", "One full level with a personal trainer", "Ein Niveau mit persönlichem Trainer"), 4500, 2999, tri("3 شهور", "3 months", "3 Monate"),
    tri(["كل مميزات باقة المستوى", "ترينر خاص يتابعك ويصحح بنفسه", "12 سيشن كلام أسبوعية", "شادوينج مع تقييم الترينر", "رسايل مباشرة مع الترينر", "امتحان المستوى + شهادة"], ["Everything in the level package", "Personal trainer who follows up and corrects", "12 weekly speaking sessions", "Shadowing reviewed by your trainer", "Direct messages with your trainer", "Level exam + certificate"], ["Alles aus dem Niveau-Paket", "Persönlicher Trainer mit Korrekturen", "12 wöchentliche Sprechstunden", "Shadowing mit Trainer-Feedback", "Direktnachrichten mit dem Trainer", "Niveau-Prüfung + Zertifikat"]), { highlight: 1, badge: tri("الأكثر طلبًا", "Most popular", "Am beliebtesten") }),
  P("ziel", "bundle", "Ziel Deutschland", tri("من الصفر لـ B1 · امتحان وسفر وشغل", "Zero to B1 · exam, visa and job", "Von null bis B1 · Prüfung, Visum, Job"), 12000, 7999, tri("6–9 شهور", "6–9 months", "6–9 Monate"),
    tri(["A1 + A2 + B1 كاملين مع ترينر", "سيشن كلام أسبوعية طول الكورس", "تحضير جوته / telc / ÖSD (Modelltests)", "CV وخطاب دافع وتدريب مقابلات", "مساعدة في خطوات السفر والأوراق", "ربطك بالجالية العربية وفرص الشغل"], ["A1 + A2 + B1 complete with trainer", "Weekly speaking sessions throughout", "Goethe / telc / ÖSD prep (mock tests)", "CV, cover letter and interview training", "Help with visa steps and paperwork", "Arab community contacts and job openings"], ["A1 + A2 + B1 komplett mit Trainer", "Wöchentliche Sprechstunden", "Vorbereitung Goethe / telc / ÖSD (Modelltests)", "Lebenslauf, Anschreiben, Interviewtraining", "Hilfe bei Visum und Unterlagen", "Community-Kontakte und Jobangebote"])),
  P("komplett", "bundle", "Komplett A1 → B2", tri("الرحلة كلها لحد B2", "The whole journey to B2", "Die ganze Reise bis B2"), 16000, 9999, tri("12 شهر", "12 months", "12 Monate"),
    tri(["كل المستويات A1 → B2 (23 كتاب)", "ترينر خاص + سيشن كلام أسبوعية", "امتحان وشهادة لكل مستوى", "تحضير امتحان B1 وB2 الرسمي", "دعم الشغل والسفر"], ["All levels A1 → B2 (23 books)", "Personal trainer + weekly speaking", "Exam and certificate for every level", "Official B1 and B2 exam prep", "Job and relocation support"], ["Alle Niveaus A1 → B2 (23 Bücher)", "Trainer + wöchentliche Sprechstunden", "Prüfung und Zertifikat je Niveau", "Vorbereitung B1- und B2-Prüfung", "Job- und Umzugshilfe"]), { badge: tri("أوفر سعر", "Best value", "Bester Preis") }),
  P("exam", "special", "Prüfungstraining", tri("تحضير امتحان B1 أو B2 الرسمي", "Official B1 or B2 exam prep", "Vorbereitung B1- oder B2-Prüfung"), 2500, 1699, tri("6 أسابيع", "6 weeks", "6 Wochen"),
    tri(["4 امتحانات تجريبية كاملة بوقت", "تصحيح كتابة وكلام (AI + ترينر)", "استراتيجيات كل جزء في الامتحان", "محاكاة الامتحان الشفهي"], ["4 full timed mock exams", "Writing and speaking correction (AI + trainer)", "Strategies for every exam part", "Oral exam simulation"], ["4 komplette Modelltests mit Zeit", "Korrektur Schreiben & Sprechen (KI + Trainer)", "Strategien für jeden Prüfungsteil", "Simulation der mündlichen Prüfung"])),
  P("club", "special", "Speaking Club", tri("اتكلم ألماني كل أسبوع", "Speak German every week", "Jede Woche Deutsch sprechen"), 900, 599, tri("شهريًا", "monthly", "monatlich"),
    tri(["4 سيشن جماعية في الشهر", "مواضيع حسب مستواك", "تصحيح ونصايح بعد كل سيشن"], ["4 group sessions per month", "Topics for your level", "Feedback after every session"], ["4 Gruppensitzungen pro Monat", "Themen nach Niveau", "Feedback nach jeder Sitzung"])),
  P("private", "special", "1:1 Privat", tri("10 حصص خاصة مع ترينر", "10 private lessons", "10 Einzelstunden"), 5000, 3500, tri("على راحتك", "flexible", "flexibel"),
    tri(["10 حصص فردية (45 دقيقة)", "خطة خاصة بيك", "مواعيد مرنة"], ["10 one-to-one lessons (45 min)", "A plan made for you", "Flexible times"], ["10 Einzelstunden (45 Min.)", "Individueller Plan", "Flexible Termine"])),
  P("c1", "level", "C1 · Fachsprache", tri("قريبًا", "Coming soon", "Demnächst"), 0, 0, tri("قريبًا", "soon", "bald"),
    tri(["محتوى أكاديمي ومهني متقدم", "تحضير امتحان C1", "سجّل اهتمامك ونبلغك أول ما ينزل"], ["Advanced academic and professional content", "C1 exam preparation", "Register your interest and we'll notify you"], ["Fortgeschrittene Inhalte für Studium und Beruf", "Vorbereitung auf C1", "Interesse melden – wir benachrichtigen dich"]), { coming_soon: 1 }),
];

async function getSettings(env) {
  const rows = (await env.DB.prepare("SELECT key, value FROM settings").all()).results || [];
  const s = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) { try { s[r.key] = JSON.parse(r.value); } catch {} }
  return s;
}
async function getPackages(env, all = false) {
  const r = (await env.DB.prepare(`SELECT * FROM packages2 ${all ? "" : "WHERE active = 1"} ORDER BY sort`).all()).results || [];
  if (!r.length) return DEFAULT_PACKAGES.map((p) => ({ ...p, active: 1 }));
  return r.map((x) => ({ ...JSON.parse(x.data), id: x.id, active: x.active }));
}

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
async function body(req, max = 200000) { const t = await req.text(); if (t.length > max) throw new Error("too large"); return JSON.parse(t || "{}"); }
const M = {
  ar: { many: "محاولات كتير، جرب بعد شوية.", ts: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني.", contact: "اكتب الاسم ورقم موبايل صحيح.", q: "اكتب سؤالك ورقم موبايل صحيح.", taken: "الميعاد ده اتحجز، اختار ميعاد تاني.", trialUsed: "الرقم ده خد الفصل المجاني قبل كده.", trial: "لازم تعمل اختبار المستوى الأول عشان تفتح الفصل المجاني.", ai: "المدرّب الذكي مش متاح دلوقتي، جرب بعد شوية." },
  en: { many: "Too many attempts, please try again later.", ts: "Security check failed – reload and try again.", contact: "Please enter your name and a valid mobile number.", q: "Please enter your question and a valid mobile number.", taken: "That slot was just booked – pick another one.", trialUsed: "This number already used the free chapter.", trial: "Take the placement test first to unlock the free chapter.", ai: "The AI coach is not available right now – try again shortly." },
  de: { many: "Zu viele Versuche – bitte später erneut.", ts: "Sicherheitsprüfung fehlgeschlagen – Seite neu laden.", contact: "Bitte Name und gültige Handynummer eingeben.", q: "Bitte Frage und gültige Handynummer eingeben.", taken: "Der Termin ist schon vergeben – bitte einen anderen wählen.", trialUsed: "Diese Nummer hat das Gratis-Kapitel schon genutzt.", trial: "Mach zuerst den Einstufungstest, um das Gratis-Kapitel freizuschalten.", ai: "Der KI-Coach ist gerade nicht verfügbar – bitte gleich nochmal." },
};
const msg = (req, k) => M[lang(new URL(req.url).searchParams.get("lang") || (req.headers.get("Accept-Language") || "").slice(0, 2))][k];

// ---------- trial pass (24 h, one per phone) ----------
async function trialPass(env, req) {
  const c = cookies(req).ddt; if (!c) return null;
  const [exp, id, s] = c.split(".");
  if (!exp || !s || !safeEq(await hmac(env.SECRET, `trial:${exp}:${id}`), s)) return null;
  return +exp > Date.now() ? { exp: +exp, id: +id } : null;
}
async function trialCookie(env, exp, id) { return `ddt=${exp}.${id}.${await hmac(env.SECRET, `trial:${exp}:${id}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.max(0, Math.round((exp - Date.now()) / 1000))}`; }

// ---------- AI (Groq first, Gemini as fallback; both have free tiers) ----------
async function aiBudget(env, cfg) {
  const day = new Date().toISOString().slice(0, 10);
  const r = await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind("ai:" + day, Math.floor(Date.now() / 1000) + 172800).first();
  return r.n <= (cfg.daily_cap || 3000);
}
async function llm(env, cfg, system, turns, wantJson) {
  if (env.AI_MOCK) return mockAI(system, wantJson);
  const errors = [];
  for (const prov of cfg.order || ["groq", "gemini"]) {
    try {
      if (prov === "groq" && env.GROQ_API_KEY) {
        const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + env.GROQ_API_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ model: cfg.groq_model, temperature: 0.3, max_tokens: 1800, messages: [{ role: "system", content: system }, ...turns], ...(wantJson ? { response_format: { type: "json_object" } } : {}) }) });
        if (!r.ok) throw new Error("groq " + r.status);
        return { text: (await r.json()).choices[0].message.content, provider: "groq" };
      }
      if (prov === "gemini" && env.GEMINI_API_KEY) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.gemini_model}:generateContent`, { method: "POST", headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
            generationConfig: { temperature: 0.3, maxOutputTokens: 1800, ...(wantJson ? { responseMimeType: "application/json" } : {}) } }) });
        if (!r.ok) throw new Error("gemini " + r.status);
        const j = await r.json();
        return { text: j.candidates[0].content.parts.map((p) => p.text || "").join(""), provider: "gemini" };
      }
    } catch (e) { errors.push(String(e.message || e)); }
  }
  throw new Error("no AI provider: " + errors.join("; "));
}
async function stt(env, cfg, blob, type) {
  if (env.AI_MOCK) return "Ich heiße Sara und ich komme aus Kairo. Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.";
  if (env.GROQ_API_KEY) {
    const fd = new FormData(); fd.append("file", new File([blob], "audio." + (type.split("/")[1] || "webm"), { type })); fd.append("model", cfg.whisper_model || "whisper-large-v3-turbo"); fd.append("language", "de"); fd.append("response_format", "json");
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + env.GROQ_API_KEY }, body: fd });
    if (r.ok) return (await r.json()).text || "";
  }
  if (env.GEMINI_API_KEY) {
    const b = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.gemini_model}:generateContent`, { method: "POST", headers: { "x-goog-api-key": env.GEMINI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ inline_data: { mime_type: type, data: btoa(s) } }, { text: "Transcribe this German speech exactly. Output only the transcript." }] }] }) });
    if (r.ok) { const j = await r.json(); return j.candidates[0].content.parts.map((p) => p.text || "").join("").trim(); }
  }
  throw new Error("no speech-to-text provider");
}
const parseJson = (t) => { try { return JSON.parse(t); } catch { const m = String(t).match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } };
const LANG_NAME = { ar: "Egyptian Arabic (simple, friendly)", en: "English", de: "German (simple)" };
const WRITING_SYS = (L) => `You are an experienced Goethe/telc examiner and German teacher for Arabic speakers. Assess the learner's German text.
Return ONLY JSON: {"cefr":"A1|A2|B1|B2|C1","score":0-100,"task_fulfilment":0-100,"grammar":0-100,"vocabulary":0-100,"coherence":0-100,
"summary":"2 sentences","strengths":["..."],"improve":["..."],"corrections":[{"original":"exact wrong part","corrected":"fixed","explanation":"short rule"}],"improved_text":"the learner's text corrected and slightly improved, same level"}
Write summary, strengths, improve and explanation in ${LANG_NAME[L]}. Max 8 corrections, most important first. Be encouraging but honest. If the text is empty or not German, score 0.`;
const SPEAKING_SYS = (L) => `You are a Goethe/telc oral examiner. You get an automatic transcript of a learner's spoken German answer (pronunciation cannot be heard, judge from the transcript).
Return ONLY JSON: {"cefr":"A1|A2|B1|B2|C1","fluency":0-100,"grammar":0-100,"vocabulary":0-100,"task":0-100,"summary":"2 sentences","tips":["3 concrete tips"],"corrections":[{"original":"...","corrected":"...","explanation":"..."}]}
Write summary, tips and explanation in ${LANG_NAME[L]}. Max 5 corrections.`;
const CHAT_SYS = (L) => `You are "dabei Coach", the AI German tutor of dabei Deutsch, for Arabic-speaking learners (levels A1–B2).
Answer in ${LANG_NAME[L]}; put German examples in German. Be short, clear and friendly; use small examples and tables in plain text.
Correct German sentences the learner writes and explain the rule simply. Only help with learning German, studying, exams (Goethe/telc/ÖSD) and life in Germany.
For prices, payment or subscriptions, tell them to contact the sales team on WhatsApp. Never invent facts about the company; never claim to be human.`;
function mockAI(system, wantJson) {
  if (!wantJson) return { text: "أهلاً! ده رد تجريبي من المدرّب الذكي (وضع الاختبار). مثال: «Ich habe Hunger» = أنا جعان.", provider: "mock" };
  if (system.includes("oral examiner")) return { text: JSON.stringify({ cefr: "A2", fluency: 62, grammar: 58, vocabulary: 60, task: 70, summary: "إجابة واضحة ومفهومة، بس محتاج جمل أطول.", tips: ["استخدم weil و dass", "اربط الجمل", "اتكلم أبطأ شوية"], corrections: [{ original: "ich komme aus Kairo", corrected: "Ich komme aus Kairo", explanation: "الأسماء والجمل بتبدأ بحرف كبير" }] }), provider: "mock" };
  return { text: JSON.stringify({ cefr: "B1", score: 74, task_fulfilment: 80, grammar: 68, vocabulary: 75, coherence: 72, summary: "نص كويس ومترابط، فيه أخطاء بسيطة في ترتيب الكلمات.", strengths: ["استخدام أدوات ربط", "رأي واضح"], improve: ["ترتيب الفعل بعد weil", "حروف الجر"], corrections: [{ original: "weil ich habe keine Zeit", corrected: "weil ich keine Zeit habe", explanation: "بعد weil الفعل بيروح آخر الجملة" }], improved_text: "Ich finde Homeoffice gut, weil ich keine Zeit im Verkehr verliere." }), provider: "mock" };
}
async function assessWriting(env, cfg, L, task, level, text) {
  const r = await llm(env, cfg, WRITING_SYS(L), [{ role: "user", content: `Target level: ${level}\nTask: ${task}\n\nLearner text:\n${text}` }], true);
  return { ...(parseJson(r.text) || {}), provider: r.provider };
}
async function assessSpeaking(env, cfg, L, task, level, transcript) {
  const r = await llm(env, cfg, SPEAKING_SYS(L), [{ role: "user", content: `Target level: ${level}\nTask: ${task}\n\nTranscript:\n${transcript}` }], true);
  return { ...(parseJson(r.text) || {}), transcript, provider: r.provider };
}

// ---------- admin session ----------
async function adminSession(env, req) {
  const c = cookies(req).dda; if (!c) return false;
  const [p, s] = c.split(".");
  if (!p || !s || !safeEq(await hmac(env.SECRET, "admin:" + p), s)) return false;
  return +p > Date.now();
}
async function adminHash(env) { const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_hash'").first(); return r ? JSON.parse(r.value) : null; }

// ---------- handlers ----------
async function api(req, env, ctx, p) {
  const ip = req.headers.get("CF-Connecting-IP") || "0", Mth = req.method;

  if (p === "/trial/book-data.js") {
    const t = await trialPass(env, req);
    if (!t) return new Response(`location.replace("/test/?trial=1");`, { headers: { "Content-Type": "application/javascript", "Cache-Control": "no-store" } });
    const o = await env.UPLOADS.get("private/trial-book-data.js");
    if (!o) return new Response("/* missing */", { status: 404 });
    return new Response(await o.text() + `\nwindow.TRIAL_UNTIL=${t.exp};\n`, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "private, no-store", ...H } });
  }

  if (p === "/api/config" && Mth === "GET") {
    const s = await getSettings(env), pub = {};
    PUBLIC_KEYS.forEach((k) => (pub[k] = s[k]));
    pub.packages = await getPackages(env);
    pub.turnstile = env.TURNSTILE_SITEKEY || "";
    pub.ai = !!(s.ai.enabled && (env.GROQ_API_KEY || env.GEMINI_API_KEY || env.AI_MOCK));
    return json(pub, 200, { "Cache-Control": "public, max-age=60" });
  }

  if (p === "/api/trial/status") { const t = await trialPass(env, req); return json({ active: !!t, until: t ? t.exp : null }); }

  if (p === "/api/lead" && Mth === "POST") {
    if (await limited(env, "lead:" + ip, 8, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: msg(req, "ts") }, 403);
    const name = str(b.name, 80), phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (name.length < 2 || phone.length < 8) return json({ ok: false, error: msg(req, "contact") }, 400);
    const s = await getSettings(env), hours = +(s.trial?.hours || 24);
    const prev = await env.DB.prepare("SELECT trial_until FROM leads WHERE phone = ?1 AND trial_until IS NOT NULL ORDER BY id LIMIT 1").bind(phone).first();
    let until = prev ? Date.parse(prev.trial_until) : Date.now() + hours * 3600e3, trial = until > Date.now() ? "active" : "used";
    const r = await env.DB.prepare("INSERT INTO leads (created, name, phone, email, goal, level, scores, detail, writing, speaking_key, package, trial_until, lang) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13) RETURNING id")
      .bind(now(), name, phone, str(b.email, 120), str(b.goal, 80), str(b.level, 10), JSON.stringify(b.scores || {}).slice(0, 4000), JSON.stringify(b.detail || {}).slice(0, 20000),
        str(b.writing, 4000), /^tests\/[\w.-]+$/.test(b.speaking_key || "") ? b.speaking_key : null, str(b.package, 40), new Date(until).toISOString(), lang(b.lang)).first();
    const token = await hmac(env.SECRET, "lead:" + r.id), extra = trial === "active" ? { "Set-Cookie": await trialCookie(env, until, r.id) } : {};
    return json({ ok: true, id: r.id, token, trial, trial_until: until }, 200, extra);
  }

  if (p === "/api/upload" && Mth === "POST") {
    const kind = new URL(req.url).searchParams.get("kind") === "hw" ? "hw" : "tests";
    if (kind === "hw" && !(await trialPass(env, req))) return json({ ok: false, error: msg(req, "trial") }, 403);
    if (await limited(env, "up:" + ip, 12, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const type = (req.headers.get("Content-Type") || "").split(";")[0];
    if (!/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)$/.test(type)) return json({ ok: false, error: "unsupported" }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 3e6 || buf.byteLength < 1000) return json({ ok: false, error: "size" }, 413);
    const key = `${kind}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${type.split("/")[1].replace("x-", "")}`;
    await env.UPLOADS.put(key, buf, { httpMetadata: { contentType: type }, customMetadata: { ip, kind } });
    return json({ ok: true, key });
  }

  // ----- AI -----
  if (p.startsWith("/api/ai/") && Mth === "POST") {
    const s = await getSettings(env), cfg = s.ai || DEFAULT_SETTINGS.ai, b = await body(req, 60000), L = lang(b.lang);
    if (!cfg.enabled || !(env.GROQ_API_KEY || env.GEMINI_API_KEY || env.AI_MOCK)) return json({ ok: false, error: msg(req, "ai") }, 503);
    try {
      if (p === "/api/ai/assess") {
        if (!b.id || !safeEq(String(b.token || ""), await hmac(env.SECRET, "lead:" + int(b.id)))) return json({ ok: false }, 403);
        if (await limited(env, "aa:" + ip, 6, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
        const lead = await env.DB.prepare("SELECT * FROM leads WHERE id = ?1").bind(int(b.id)).first();
        if (!lead) return json({ ok: false }, 404);
        if (lead.ai) return json({ ok: true, ai: JSON.parse(lead.ai) });
        const out = {}, task = str(b.task, 600), sp = str(b.speak_task, 400), lv = lead.level || "A2";
        const jobs = [];
        if (lead.writing && lead.writing.length > 10) jobs.push(assessWriting(env, cfg, L, task, lv, lead.writing).then((x) => (out.writing = x)).catch(() => {}));
        if (lead.speaking_key) jobs.push((async () => { const o = await env.UPLOADS.get(lead.speaking_key); if (!o) return; const tr = await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm"); out.speaking = await assessSpeaking(env, cfg, L, sp, lv, tr); })().catch(() => {}));
        await Promise.all(jobs);
        if (Object.keys(out).length) await env.DB.prepare("UPDATE leads SET ai = ?2 WHERE id = ?1").bind(lead.id, JSON.stringify(out).slice(0, 30000)).run();
        return json({ ok: true, ai: out });
      }
      if (!(await trialPass(env, req))) return json({ ok: false, error: msg(req, "trial") }, 403);
      if (p === "/api/ai/homework") {
        if (await limited(env, "ah:" + ip, 12, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
        const out = {}, lv = str(b.level, 4) || "A1";
        if (str(b.text, 4000).length > 10) out.writing = await assessWriting(env, cfg, L, str(b.task, 600), lv, str(b.text, 4000));
        if (/^hw\/[\w.-]+$/.test(b.audio_key || "")) { const o = await env.UPLOADS.get(b.audio_key); if (o) out.speaking = await assessSpeaking(env, cfg, L, str(b.task, 600), lv, await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm")); }
        return json({ ok: true, ai: out });
      }
      if (p === "/api/ai/chat") {
        if (!cfg.chat) return json({ ok: false, error: msg(req, "ai") }, 503);
        if (await limited(env, "ac:" + ip, 40, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
        const turns = (b.messages || []).slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: str(m.content, 1500) })).filter((m) => m.content);
        if (!turns.length || turns[turns.length - 1].role !== "user") return json({ ok: false }, 400);
        const r = await llm(env, cfg, CHAT_SYS(L), turns, false);
        return json({ ok: true, reply: r.text, provider: r.provider });
      }
    } catch (e) { return json({ ok: false, error: msg(req, "ai") }, 502); }
  }

  if (p === "/api/question" && Mth === "POST") {
    if (await limited(env, "q:" + ip, 6, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 20000);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: msg(req, "ts") }, 403);
    const m = str(b.message, 3000), phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (m.length < 5 || phone.length < 8) return json({ ok: false, error: msg(req, "q") }, 400);
    await env.DB.prepare("INSERT INTO questions (created, name, phone, topic, message) VALUES (?1,?2,?3,?4,?5)").bind(now(), str(b.name, 80), phone, str(b.topic, 60), m).run();
    return json({ ok: true });
  }
  if (p === "/api/slots" && Mth === "GET") {
    const r = await env.DB.prepare("SELECT id, starts_at, minutes FROM slots WHERE kind = 'consult' AND booked < capacity AND starts_at > ?1 ORDER BY starts_at LIMIT 60").bind(now()).all();
    return json({ slots: r.results || [] });
  }
  if (p === "/api/book" && Mth === "POST") {
    if (await limited(env, "b:" + ip, 4, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 20000);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: msg(req, "ts") }, 403);
    const phone = str(b.phone, 30).replace(/[^\d+]/g, "");
    if (str(b.name, 80).length < 2 || phone.length < 8) return json({ ok: false, error: msg(req, "contact") }, 400);
    const upd = await env.DB.prepare("UPDATE slots SET booked = booked + 1 WHERE id = ?1 AND booked < capacity AND starts_at > ?2").bind(int(b.slot_id), now()).run();
    if (!upd.meta.changes) return json({ ok: false, error: msg(req, "taken") }, 409);
    await env.DB.prepare("INSERT INTO bookings (slot_id, created, name, phone, note) VALUES (?1,?2,?3,?4,?5)").bind(int(b.slot_id), now(), str(b.name, 80), phone, str(b.note, 500)).run();
    return json({ ok: true });
  }

  // ----- admin -----
  if (p === "/api/admin/login" && Mth === "POST") {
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
    if (p === "/api/admin/password" && Mth === "POST") {
      const b = await body(req, 2000), pw = String(b.password || "");
      if (pw.length < 10) return json({ ok: false, error: "الباسورد لازم 10 حروف على الأقل." }, 400);
      const salt = crypto.randomUUID();
      await DB.prepare("INSERT INTO settings (key, value) VALUES ('admin_hash', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify({ salt, hash: await pbkdf2(pw, salt) })).run();
      return json({ ok: true });
    }
    if (p === "/api/admin/overview") {
      const q = (sql, ...a) => DB.prepare(sql).bind(...a).first();
      const day = new Date(Date.now() - 864e5).toISOString(), week = new Date(Date.now() - 7 * 864e5).toISOString(), today = new Date().toISOString().slice(0, 10);
      return json({
        leads_total: (await q("SELECT COUNT(*) n FROM leads")).n, leads_24h: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", day)).n,
        leads_7d: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", week)).n, leads_new: (await q("SELECT COUNT(*) n FROM leads WHERE status = 'new'")).n,
        won: (await q("SELECT COUNT(*) n FROM leads WHERE status = 'won'")).n, trials_active: (await q("SELECT COUNT(*) n FROM leads WHERE trial_until > ?1", now())).n,
        questions_new: (await q("SELECT COUNT(*) n FROM questions WHERE status = 'new'")).n,
        bookings_next: (await q("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.starts_at > ?1 AND b.status = 'booked'", now())).n,
        ai_today: ((await q("SELECT n FROM hits WHERE k = ?1", "ai:" + today)) || { n: 0 }).n,
        ai_ready: { groq: !!env.GROQ_API_KEY, gemini: !!env.GEMINI_API_KEY, mock: !!env.AI_MOCK },
        levels: (await DB.prepare("SELECT level, COUNT(*) n FROM leads GROUP BY level ORDER BY level").all()).results,
        goals: (await DB.prepare("SELECT goal, COUNT(*) n FROM leads GROUP BY goal ORDER BY n DESC LIMIT 6").all()).results,
      });
    }
    if (p === "/api/admin/settings") {
      if (Mth === "GET") { const s = await getSettings(env); delete s.admin_hash; return json(s); }
      if (Mth === "PUT") {
        const b = await body(req, 400000);
        for (const k of ADMIN_KEYS) if (k in b) await DB.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, JSON.stringify(b[k])).run();
        return json({ ok: true });
      }
    }
    if (p === "/api/admin/packages") {
      if (Mth === "GET") return json(await getPackages(env, true));
      if (Mth === "PUT") {
        const list = ((await body(req, 400000)).packages || []).slice(0, 30);
        const stmts = [DB.prepare("DELETE FROM packages2")];
        list.forEach((x, i) => { const id = str(x.id, 30).replace(/[^\w-]/g, "") || "p" + i; const d = { ...x }; delete d.id; delete d.active;
          stmts.push(DB.prepare("INSERT INTO packages2 (id, sort, data, active) VALUES (?1, ?2, ?3, ?4)").bind(id, i, JSON.stringify(d).slice(0, 20000), x.active === 0 || x.active === false ? 0 : 1)); });
        await DB.batch(stmts);
        return json({ ok: true });
      }
    }
    if (p === "/api/admin/leads") {
      if (Mth === "GET") return json((await DB.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 500").all()).results);
      if (Mth === "POST") { const b = await body(req, 5000); await DB.prepare("UPDATE leads SET status = ?2, note = ?3 WHERE id = ?1").bind(int(b.id), str(b.status, 20), str(b.note, 1000)).run(); return json({ ok: true }); }
    }
    if (p === "/api/admin/questions") {
      if (Mth === "GET") return json((await DB.prepare("SELECT * FROM questions ORDER BY id DESC LIMIT 500").all()).results);
      if (Mth === "POST") { const b = await body(req, 8000); await DB.prepare("UPDATE questions SET status = ?2, answer = ?3 WHERE id = ?1").bind(int(b.id), str(b.status, 20), str(b.answer, 3000)).run(); return json({ ok: true }); }
    }
    if (p === "/api/admin/slots") {
      if (Mth === "GET") return json({
        slots: (await DB.prepare("SELECT * FROM slots WHERE starts_at > ?1 ORDER BY starts_at").bind(new Date(Date.now() - 864e5).toISOString()).all()).results,
        bookings: (await DB.prepare("SELECT b.*, s.starts_at FROM bookings b JOIN slots s ON s.id = b.slot_id ORDER BY s.starts_at DESC LIMIT 300").all()).results });
      if (Mth === "POST") {
        const b = await body(req, 20000);
        if (b.delete) { await DB.prepare("DELETE FROM slots WHERE id = ?1 AND booked = 0").bind(int(b.delete)).run(); return json({ ok: true }); }
        const list = (b.starts || []).filter((x) => !isNaN(Date.parse(x))).slice(0, 100);
        if (list.length) await DB.batch(list.map((x) => DB.prepare("INSERT INTO slots (starts_at, minutes, capacity) VALUES (?1, ?2, 1)").bind(new Date(x).toISOString(), int(b.minutes, 20))));
        return json({ ok: true, added: list.length });
      }
    }
    if (p === "/api/admin/ai-test" && Mth === "POST") {
      const s = await getSettings(env);
      try { const r = await llm(env, s.ai, "Reply with one short German sentence.", [{ role: "user", content: "Say hello to a new student." }], false); return json({ ok: true, provider: r.provider, text: r.text }); }
      catch (e) { return json({ ok: false, error: String(e.message || e) }); }
    }
    if (p === "/api/admin/file" && Mth === "GET") {
      const key = new URL(req.url).searchParams.get("key") || "";
      if (!/^(tests|hw)\/[\w.-]+$/.test(key)) return json({ ok: false }, 400);
      const o = await env.UPLOADS.get(key);
      if (!o) return json({ ok: false }, 404);
      return new Response(o.body, { headers: { "Content-Type": o.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "private, max-age=3600", ...H } });
    }
    return json({ ok: false, error: "not found" }, 404);
  }
  return json({ ok: false, error: "not found" }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const p = new URL(req.url).pathname;
    if (!p.startsWith("/api/") && p !== "/trial/book-data.js") return env.ASSETS.fetch(req);
    if (!env.SECRET || env.SECRET.length < 24) return json({ ok: false, error: "server not configured" }, 500);
    try { return await api(req, env, ctx, p); }
    catch (e) { return json({ ok: false, error: "bad request" }, 400); }
  },
};
