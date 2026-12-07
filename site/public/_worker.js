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
    sub: tri("دروس مبنية على فيديوهات حقيقية من ألمانيا، ترينرز بيتابعوك 24 ساعة، واجبات بتصحيح فوري، سيشن كلام كل أسبوع، محاكاة مقابلات، وامتحانات بنظام جوته وtelc وشهادة.", "Lessons built on real videos from Germany, trainers who follow you 24/7, homework with instant feedback, weekly speaking sessions, interview simulations, Goethe/telc-style exams and a certificate.", "Lektionen mit echten Videos aus Deutschland, Trainer, die dich rund um die Uhr begleiten, Hausaufgaben mit Sofortkorrektur, wöchentliche Sprechstunden, Interview-Simulationen, Prüfungen im Goethe-/telc-Format und Zertifikat.") },
  stats: [{ n: "217", t: tri("درس فيديو تفاعلي", "interactive video lessons", "interaktive Video-Lektionen") }, { n: "23", t: tri("كتاب من A1 لـ B2", "books from A1 to B2", "Bücher von A1 bis B2") }, { n: "12", t: tri("سيشن كلام في باقة الـ3 شهور", "speaking sessions in a 3-month package", "Sprechstunden im 3-Monats-Paket") }, { n: "24/7", t: tri("ترينرز للمشتركين", "trainers for subscribers", "Trainer für Abonnenten") }],
  faqs: [
    { q: tri("أبدأ منين لو مش عارف مستوايا؟", "Where do I start if I don't know my level?", "Wo fange ich an, wenn ich mein Niveau nicht kenne?"), a: tri("اعمل اختبار تحديد المستوى المجاني. هيطلعلك مستواك في كل مهارة، ومنين تبدأ، والباقة المناسبة، وكمان تقدر تجرّب أول وحدة A1.1 ببلاش.", "Take the free placement test. You get your level per skill, where to start, the right package – and you can try the first unit (A1.1) for free.", "Mach den kostenlosen Einstufungstest. Du bekommst dein Niveau pro Fertigkeit, deinen Startpunkt, das passende Paket – und du kannst die erste Einheit (A1.1) gratis testen.") },
    { q: tri("الشهادة معتمدة؟", "Is the certificate official?", "Ist das Zertifikat offiziell?"), a: tri("الشهادة صادرة من dabei Deutsch برقم تحقق أونلاين، وبتثبت إنك خلصت المستوى ونجحت في امتحانه. الامتحانات الرسمية (جوته / telc / ÖSD) بتتعمل في مراكزها، وإحنا بنجهزك ليها بنفس الشكل.", "It is issued by dabei Deutsch with an online verification ID and proves you completed and passed the level. Official exams (Goethe / telc / ÖSD) are taken at their centres – we prepare you in exactly that format.", "Es wird von dabei Deutsch mit Online-Prüfnummer ausgestellt und bestätigt Abschluss und bestandene Prüfung. Offizielle Prüfungen (Goethe / telc / ÖSD) legst du in deren Zentren ab – wir bereiten dich im gleichen Format vor.") },
    { q: tri("مين بيصحح الواجبات؟", "Who corrects my homework?", "Wer korrigiert meine Hausaufgaben?"), a: tri("الواجب بيتصحح فورًا مع شرح كل غلطة، والترينر بتاعك بيراجع ويتابع معاك.", "Homework is corrected instantly with every mistake explained, and your trainer reviews it and follows up.", "Hausaufgaben werden sofort korrigiert, jeder Fehler wird erklärt, und dein Trainer prüft nach und begleitet dich.") },
    { q: tri("الدفع إزاي؟", "How do I pay?", "Wie bezahle ich?"), a: tri("اختار الباقة من حسابك ودوس «اشترك»، وحوّل المبلغ بـ InstaPay وارفع صورة الإيصال. فريقنا بيراجع التحويل وبيفعّل اشتراكك، وتقدر تتابع حالة الطلب من حسابك. لو عندك سؤال كلّمنا على واتساب.", "Choose a package in your account and press subscribe, pay by InstaPay and upload the receipt. Our team checks the transfer and activates your subscription – you can follow the status in your account. Questions? Message us on WhatsApp.", "Paket in deinem Konto wählen, auf Buchen tippen, per InstaPay bezahlen und den Beleg hochladen. Unser Team prüft die Überweisung und schaltet dein Abo frei – den Status siehst du in deinem Konto. Fragen? Schreib uns auf WhatsApp.") },
    { q: tri("فيه C1؟", "Is there C1?", "Gibt es C1?"), a: tri("حاليًا من A1 لـ B2، وC1 جاي قريب. ابعتلنا على واتساب ونبلغك أول ما ينزل.", "Currently A1 to B2; C1 is coming soon – message us and we'll notify you.", "Aktuell A1 bis B2; C1 kommt bald – schreib uns und wir melden uns.") },
  ],
  testimonials: [],
  jobs: { title: tri("فرص شغل", "Job opportunities", "Jobchancen"), text: tri("بنساعدك تجهّز السيرة الذاتية وخطاب الدافع بالألماني، وتتدرب على مقابلات الشغل، وبنبعتلك فرص من شركائنا لما توصل للمستوى المطلوب.", "We help you prepare your German CV and cover letter, train job interviews, and share openings from our partners once you reach the required level.", "Wir helfen bei Lebenslauf und Anschreiben auf Deutsch, trainieren Vorstellungsgespräche und teilen Stellen unserer Partner, sobald du das Niveau erreichst.") },
  travel: { title: tri("السفر والجالية العربية", "Moving to Germany & Arab community", "Ankommen in Deutschland & arabische Community"), text: tri("خطوات التأشيرة والأوراق، أول أيامك في ألمانيا (Anmeldung، حساب بنك، تأمين)، والتواصل مع الجالية العربية هناك.", "Visa steps and paperwork, your first days in Germany (Anmeldung, bank account, insurance), and contact with the Arab community there.", "Visum und Unterlagen, die ersten Tage in Deutschland (Anmeldung, Konto, Versicherung) und Kontakt zur arabischen Community vor Ort.") },
  builder: {
    levels: { A1: 999, A2: 1199, B1: 1599, B2: 1799 },
    addons: [
      { id: "trainer", per_level: true, price: 1200, name: tri("ترينر خاص يتابعك ويصحح", "Personal trainer & corrections", "Persönlicher Trainer & Korrekturen") },
      { id: "speaking", per_level: true, price: 900, name: tri("12 سيشن كلام على 3 شهور (سيشن كل أسبوع)", "12 speaking sessions over 3 months (one a week)", "12 Sprechstunden in 3 Monaten (eine pro Woche)") },
      { id: "exam", per_level: false, price: 1200, name: tri("تحضير امتحان جوته / telc", "Goethe / telc exam preparation", "Prüfungsvorbereitung Goethe / telc") },
      { id: "career", per_level: false, price: 900, name: tri("CV ومقابلات شغل بالألماني", "German CV & job interviews", "Lebenslauf & Vorstellungsgespräch") },
      { id: "travel", per_level: false, price: 700, name: tri("مساعدة السفر والأوراق", "Moving & paperwork support", "Hilfe bei Umzug & Unterlagen") },
    ],
    discounts: { 2: 10, 3: 15, 4: 20 },
  },
  ai: { enabled: true, order: ["groq", "openrouter", "gemini"], openrouter_model: "", groq_model: "openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b", gemini_model: "gemini-3.8-flash,gemini-flash-latest,gemini-3.5-flash", whisper_model: "whisper-large-v3-turbo,whisper-large-v3", daily_cap: 3000, chat: true },
  signature: { img: "", name: "", title: "" },
  links: { books: "https://books.dabeideutsch.com/" },
  alerts: { email: "" },
  trial: { hours: 24, book: "A1.1" },
  // paid access ends with the subscription (enrolment end date) plus a few grace days; the team can switch this off
  access: { enforce_end: true, grace_days: 7 },
};
const PUBLIC_KEYS = ["links", "brand", "currency", "phones", "wa_buy", "wa_ask", "flash", "hero", "stats", "faqs", "testimonials", "jobs", "travel", "builder", "trial"];
const ADMIN_KEYS = [...PUBLIC_KEYS, "ai", "signature", "alerts", "access", "arcade"];

const P = (id, category, name, tagline, price_old, price_new, duration, features, extra = {}) => ({ id, category, name, tagline, price_old, price_new, duration, features, highlight: 0, coming_soon: 0, badge: "", ...extra });
const DEFAULT_PACKAGES = [
  P("a1", "level", "A1 · Start", tri("من الصفر لأول جملة", "From zero to your first conversations", "Von null zu den ersten Gesprächen"), 1500, 999, tri("شهرين", "2 months", "2 Monate"),
    tri(["5 كتب A1 تفاعلية (فيديو + تفريغ + تمارين)", "فلاش كاردز واستوديو شادوينج", "واجباتك بتتصحح فورًا", "امتحان A1 بنظام Start Deutsch 1", "شهادة إتمام برقم تحقق"], ["5 interactive A1 books (video, transcript, exercises)", "Flashcards & shadowing studio", "Homework corrected instantly", "A1 exam in Start Deutsch 1 format", "Completion certificate with verification ID"], ["5 interaktive A1-Bücher (Video, Transkript, Übungen)", "Karteikarten & Shadowing-Studio", "Hausaufgaben sofort korrigiert", "A1-Prüfung im Format Start Deutsch 1", "Zertifikat mit Prüfnummer"])),
  P("a2", "level", "A2 · Alltag", tri("تتعامل في الحياة اليومية", "Handle everyday life", "Den Alltag meistern"), 1800, 1199, tri("3 شهور", "3 months", "3 Monate"),
    tri(["6 كتب A2 تفاعلية", "فلاش كاردز واستوديو شادوينج", "واجبات بتصحيح فوري", "امتحان A2 بنظام جوته", "شهادة إتمام برقم تحقق"], ["6 interactive A2 books", "Flashcards & shadowing studio", "Homework with instant feedback", "A2 exam in Goethe format", "Completion certificate"], ["6 interaktive A2-Bücher", "Karteikarten & Shadowing-Studio", "Hausaufgaben mit Sofortkorrektur", "A2-Prüfung im Goethe-Format", "Zertifikat"])),
  P("b1", "level", "B1 · Selbstständig", tri("المستوى المطلوب للسفر والشغل", "The level for visas and jobs", "Das Niveau für Visum und Job"), 2400, 1599, tri("3 شهور", "3 months", "3 Monate"),
    tri(["7 كتب B1 تفاعلية", "شادوينج وفلاش كاردز", "تصحيح فوري للكتابة والكلام + مراجعة الترينر", "امتحان B1 بنظام جوته وtelc", "شهادة إتمام برقم تحقق"], ["7 interactive B1 books", "Shadowing & flashcards", "Instant feedback on writing and speaking + trainer review", "B1 exam in Goethe/telc format", "Completion certificate"], ["7 interaktive B1-Bücher", "Shadowing & Karteikarten", "Sofortkorrektur für Schreiben und Sprechen + Trainer", "B1-Prüfung im Goethe-/telc-Format", "Zertifikat"]), { badge: tri("الأكثر طلبًا للسفر", "Top for moving abroad", "Beliebt fürs Ausland") }),
  P("b2", "level", "B2 · Profi", tri("للدراسة والشغل الاحترافي", "For university and professional work", "Für Studium und Beruf"), 2700, 1799, tri("3 شهور", "3 months", "3 Monate"),
    tri(["5 كتب B2 تفاعلية", "نقاشات ومواضيع متقدمة", "تصحيح متقدم للكتابة الرسمية", "امتحان B2 بنظام جوته وtelc", "شهادة إتمام برقم تحقق"], ["5 interactive B2 books", "Advanced discussions and topics", "Advanced correction of formal writing", "B2 exam in Goethe/telc format", "Completion certificate"], ["5 interaktive B2-Bücher", "Anspruchsvolle Diskussionen und Themen", "Korrektur formeller Texte", "B2-Prüfung im Goethe-/telc-Format", "Zertifikat"])),
  P("pro", "bundle", "Pro + Trainer", tri("مستوى كامل مع ترينر خاص ومتابعة", "One full level with a personal trainer", "Ein Niveau mit persönlichem Trainer"), 4500, 2999, tri("3 شهور", "3 months", "3 Monate"),
    tri(["كل مميزات باقة المستوى", "ترينر خاص يتابعك ويصحح بنفسه", "12 سيشن كلام أسبوعية", "شادوينج مع تقييم الترينر", "رسايل مباشرة مع الترينر", "امتحان المستوى + شهادة"], ["Everything in the level package", "Personal trainer who follows up and corrects", "12 weekly speaking sessions", "Shadowing reviewed by your trainer", "Direct messages with your trainer", "Level exam + certificate"], ["Alles aus dem Niveau-Paket", "Persönlicher Trainer mit Korrekturen", "12 wöchentliche Sprechstunden", "Shadowing mit Trainer-Feedback", "Direktnachrichten mit dem Trainer", "Niveau-Prüfung + Zertifikat"]), { highlight: 1, badge: tri("الأكثر طلبًا", "Most popular", "Am beliebtesten") }),
  P("ziel", "bundle", "Ziel Deutschland", tri("من الصفر لـ B1 · امتحان وسفر وشغل", "Zero to B1 · exam, visa and job", "Von null bis B1 · Prüfung, Visum, Job"), 12000, 7999, tri("6–9 شهور", "6–9 months", "6–9 Monate"),
    tri(["A1 + A2 + B1 كاملين مع ترينر", "سيشن كلام أسبوعية طول الكورس", "تحضير جوته / telc / ÖSD (Modelltests)", "CV وخطاب دافع وتدريب مقابلات", "مساعدة في خطوات السفر والأوراق", "ربطك بالجالية العربية وفرص الشغل"], ["A1 + A2 + B1 complete with trainer", "Weekly speaking sessions throughout", "Goethe / telc / ÖSD prep (mock tests)", "CV, cover letter and interview training", "Help with visa steps and paperwork", "Arab community contacts and job openings"], ["A1 + A2 + B1 komplett mit Trainer", "Wöchentliche Sprechstunden", "Vorbereitung Goethe / telc / ÖSD (Modelltests)", "Lebenslauf, Anschreiben, Interviewtraining", "Hilfe bei Visum und Unterlagen", "Community-Kontakte und Jobangebote"])),
  P("komplett", "bundle", "Komplett A1 → B2", tri("الرحلة كلها لحد B2", "The whole journey to B2", "Die ganze Reise bis B2"), 16000, 9999, tri("12 شهر", "12 months", "12 Monate"),
    tri(["كل المستويات A1 → B2 (23 كتاب)", "ترينر خاص + سيشن كلام أسبوعية", "امتحان وشهادة لكل مستوى", "تحضير امتحان B1 وB2 الرسمي", "دعم الشغل والسفر"], ["All levels A1 → B2 (23 books)", "Personal trainer + weekly speaking", "Exam and certificate for every level", "Official B1 and B2 exam prep", "Job and relocation support"], ["Alle Niveaus A1 → B2 (23 Bücher)", "Trainer + wöchentliche Sprechstunden", "Prüfung und Zertifikat je Niveau", "Vorbereitung B1- und B2-Prüfung", "Job- und Umzugshilfe"]), { badge: tri("أوفر سعر", "Best value", "Bester Preis") }),
  P("exam", "special", "Prüfungstraining", tri("تحضير امتحان B1 أو B2 الرسمي", "Official B1 or B2 exam prep", "Vorbereitung B1- oder B2-Prüfung"), 2500, 1699, tri("6 أسابيع", "6 weeks", "6 Wochen"),
    tri(["4 امتحانات تجريبية كاملة بوقت", "تصحيح كتابة وكلام (فوري + ترينر)", "استراتيجيات كل جزء في الامتحان", "محاكاة الامتحان الشفهي"], ["4 full timed mock exams", "Writing and speaking correction (instant + trainer)", "Strategies for every exam part", "Oral exam simulation"], ["4 komplette Modelltests mit Zeit", "Korrektur Schreiben & Sprechen (sofort + Trainer)", "Strategien für jeden Prüfungsteil", "Simulation der mündlichen Prüfung"])),
  P("club", "special", "Speaking Club", tri("اتكلم ألماني كل أسبوع", "Speak German every week", "Jede Woche Deutsch sprechen"), 900, 599, tri("شهريًا", "monthly", "monatlich"),
    tri(["4 سيشن جماعية في الشهر", "مواضيع حسب مستواك", "تصحيح ونصايح بعد كل سيشن"], ["4 group sessions per month", "Topics for your level", "Feedback after every session"], ["4 Gruppensitzungen pro Monat", "Themen nach Niveau", "Feedback nach jeder Sitzung"])),
  P("private", "special", "1:1 Privat", tri("10 حصص خاصة مع ترينر", "10 private lessons", "10 Einzelstunden"), 5000, 3500, tri("على راحتك", "flexible", "flexibel"),
    tri(["10 حصص فردية (45 دقيقة)", "خطة خاصة بيك", "مواعيد مرنة"], ["10 one-to-one lessons (45 min)", "A plan made for you", "Flexible times"], ["10 Einzelstunden (45 Min.)", "Individueller Plan", "Flexible Termine"])),
  P("c1", "level", "C1 · Fachsprache", tri("قريبًا", "Coming soon", "Demnächst"), 0, 0, tri("قريبًا", "soon", "bald"),
    tri(["محتوى أكاديمي ومهني متقدم", "تحضير امتحان C1", "سجّل اهتمامك ونبلغك أول ما ينزل"], ["Advanced academic and professional content", "C1 exam preparation", "Register your interest and we'll notify you"], ["Fortgeschrittene Inhalte für Studium und Beruf", "Vorbereitung auf C1", "Interesse melden – wir benachrichtigen dich"]), { coming_soon: 1 }),
];

// native-speaker videos per grammar topic: default list /app/videos.json (built with the books' Grammar Compass),
// the admin's changes in settings "videos" ({topic: [{id, c, t, d}]}; a topic listed there replaces the default, [] = none).
// The books site reads the same settings row, so a change shows in the Compass, the books and the student app.
async function videoList(env, req) {
  const base = await env.ASSETS.fetch(new Request(new URL("/app/videos.json", req.url))).then((r) => (r.ok ? r.json() : { topics: [] })).catch(() => ({ topics: [] }));
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'videos'").first().catch(() => null);
  let ov = {}; try { ov = r ? JSON.parse(r.value) || {} : {}; } catch {}
  for (const t of base.topics || []) { t.def = t.vids; if (Array.isArray(ov[t.id])) { t.vids = ov[t.id]; t.custom = true; } }
  return { topics: base.topics || [], ov };
}
const cleanVid = (x) => ({ id: String(x.id || ""), c: String(x.c || "").slice(0, 80), t: String(x.t || "").slice(0, 160), d: String(x.d || "").slice(0, 8) });
async function getSettings(env) {
  const rows = (await env.DB.prepare("SELECT key, value FROM settings").all()).results || [];
  const s = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) { if (r.key === "ai_keys" || r.key === "client_errors" || r.key === "trainer_perms") continue; try { s[r.key] = JSON.parse(r.value); } catch {} }  // API keys never leave the server
  if (s.ai.groq_model === "openai/gpt-oss-120b") s.ai.groq_model = DEFAULT_SETTINGS.ai.groq_model;
  if (s.ai.whisper_model === "whisper-large-v3-turbo") s.ai.whisper_model = DEFAULT_SETTINGS.ai.whisper_model;
  if (/llama-3\.3|^gemini-2\.5-flash$/.test(String(s.ai.groq_model) + "|" + String(s.ai.gemini_model))) { s.ai.groq_model = DEFAULT_SETTINGS.ai.groq_model; s.ai.gemini_model = DEFAULT_SETTINGS.ai.gemini_model; }
  return s;
}
// what each package gives (the entitlement behind the price): levels (or a list the student picks one level from),
// months of access, speaking sessions, a personal trainer. «manual» = the team sets the levels when approving (club, 1:1).
const PKG_ENT = {
  a1: { levels: ["A1"], months: 2, sessions: 0 }, a2: { levels: ["A2"], months: 3, sessions: 0 }, b1: { levels: ["B1"], months: 3, sessions: 0 }, b2: { levels: ["B2"], months: 3, sessions: 0 },
  pro: { pick: ["A1", "A2", "B1", "B2"], months: 3, sessions: 12, trainer: 1 }, ziel: { levels: ["A1", "A2", "B1"], months: 9, sessions: 36, trainer: 1 },
  komplett: { levels: ["A1", "A2", "B1", "B2"], months: 12, sessions: 48, trainer: 1 }, exam: { pick: ["B1", "B2"], months: 2, sessions: 4, trainer: 1 },
  club: { manual: 1, months: 1, sessions: 4 }, private: { manual: 1, months: 3, sessions: 10, trainer: 1 },
};
const pkgEnt = (pk) => { const d = PKG_ENT[pk.id] || { manual: 1, months: 3, sessions: 0 }, o = pk.ent || {};
  const lv = (a) => (Array.isArray(a) ? a.filter((l) => LEVELS.includes(l)) : null);
  return { levels: lv(o.levels) || d.levels || [], pick: lv(o.pick) || d.pick || null, months: Math.max(1, int(o.months, d.months || 3)), sessions: Math.max(0, int(o.sessions, d.sessions || 0)), trainer: o.trainer != null ? !!o.trainer : !!d.trainer, manual: o.manual != null ? !!o.manual : !!d.manual }; };
async function getPackages(env, all = false) {
  const r = (await env.DB.prepare(`SELECT * FROM packages2 ${all ? "" : "WHERE active = 1"} ORDER BY sort`).all()).results || [];
  if (!r.length) return DEFAULT_PACKAGES.map((p) => ({ ...p, active: 1, ent: pkgEnt(p) }));
  return r.map((x) => { const d = { ...JSON.parse(x.data), id: x.id, active: x.active }; return { ...d, ent: pkgEnt(d) }; });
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
// learning-area progress (reading, tests, writing, videos, words, streak) per student; created on first use
let learnReady = false;
async function learnTable(DB) {
  if (learnReady) return;
  await DB.prepare("CREATE TABLE IF NOT EXISTS learn_progress (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, summary TEXT, updated INTEGER NOT NULL)").run();
  learnReady = true;
}
let adminReady = false;
async function adminTables(DB) {
  if (adminReady) return;
  await DB.prepare("CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, actor TEXT, action TEXT NOT NULL, target TEXT, detail TEXT)").run();
  try { await DB.prepare("ALTER TABLE users ADD COLUMN is_test INTEGER DEFAULT 0").run(); } catch {}
  adminReady = true;
}
async function audit(env, staff, action, target, detail) {
  await adminTables(env.DB);
  await env.DB.prepare("INSERT INTO audit (created, actor, action, target, detail) VALUES (?1,?2,?3,?4,?5)").bind(now(), staff ? (staff.role === "admin" ? "admin" : staff.role + ":" + staff.uid) : "system", action, String(target || ""), JSON.stringify(detail || {}).slice(0, 4000)).run();
}
const maskMail = (e) => String(e || "").replace(/^(.).*?(@.*)$/, "$1***$2");
const maskPhone = (p) => String(p || "").replace(/^(.*)(\d{3})$/, (m, a, b) => "*".repeat(Math.max(0, a.length)) + b);
// looks like a test account (shown as a hint in the admin; only the admin's own mark counts for deleting)
const looksTest = (u) => /@(example\.(com|org|net)|test\.|mailinator)/i.test(u.email || "") || /\b(test|qa|demo|تجرب|تست)\b/i.test([u.name, u.first_name, u.last_name, u.note].join(" "));
function learnSummary(d) {
  const n = (o) => Object.keys((o && typeof o === "object") ? o : {}).length;
  const tests = Object.values(d.test || {}).filter((v) => typeof v === "number");
  const days = Object.keys(d.days || {}).sort();
  let streak = 0; for (let t = Date.now(); (d.days || {})[new Date(t).toISOString().slice(0, 10)] || (streak === 0 && (d.days || {})[new Date(t - 864e5).toISOString().slice(0, 10)]); t -= 864e5) { if ((d.days || {})[new Date(t).toISOString().slice(0, 10)]) streak++; else if (streak) break; if (streak > 400) break; }
  return { read: n(d.read), tests: tests.length, avg: tests.length ? Math.round(tests.reduce((a, b) => a + b, 0) / tests.length) : null, write: n(d.write), fun: n(d.fun), words: n(d.words), dict: n(d.dict), speak: n(d.speak), hear: n(d.hear), beruf: n(d.beruf), gram: n(d.gram), voc: n(d.voc), streak, last: days[days.length - 1] || null };
}
async function body(req, max = 200000) { const t = await req.text(); if (t.length > max) throw new Error("too large"); return JSON.parse(t || "{}"); }
const M = {
  ar: { busy: "الأسئلة السريعة مقفولة النهارده بسبب الضغط. ابعت سؤالك للترينر من «الترينر» في لوحتك وهيرد عليك.", many: "محاولات كتير، جرب بعد شوية.", ts: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني.", contact: "اكتب الاسم ورقم موبايل صحيح.", q: "اكتب سؤالك ورقم موبايل صحيح.", taken: "الميعاد ده اتحجز، اختار ميعاد تاني.", trialUsed: "الرقم ده خد الفصل المجاني قبل كده.", trial: "لازم تعمل اختبار المستوى الأول عشان تفتح الفصل المجاني.", ai: "التصحيح الفوري مش متاح دلوقتي، جرب بعد شوية، والترينر هيراجع معاك.", reg: "اكتب الاسم، ورقم موبايل صحيح، وباسورد 8 حروف على الأقل.", exists: "الرقم أو الإيميل ده عليه حساب قبل كده. سجّل دخول.", badlogin: "البيانات غلط. جرّب تاني.", empty: "اكتب أو سجّل حاجة الأول.", late_cancel: "مينفعش تلغي قبل الميعاد بأقل من 12 ساعة.", no_sessions: "خلّصت كل السيشنز اللي في باقتك.", dl_limit: "وصلت للحد الأقصى لتحميل الملف ده." },
  en: { busy: "Quick questions are paused for today because of high demand. Send your question to your trainer from “Trainer” in your dashboard.", many: "Too many attempts, please try again later.", ts: "Security check failed – reload and try again.", contact: "Please enter your name and a valid mobile number.", q: "Please enter your question and a valid mobile number.", taken: "That slot was just booked – pick another one.", trialUsed: "This number already used the free chapter.", trial: "Take the placement test first to unlock the free chapter.", ai: "Instant feedback isn't available right now – try again shortly; your trainer will review it.", reg: "Enter your name, a valid mobile number and a password of at least 8 characters.", exists: "This number or email already has an account – please log in.", badlogin: "Wrong login details – try again.", empty: "Write or record something first.", late_cancel: "You can't cancel less than 12 hours before the session.", no_sessions: "You have used all sessions in your package.", dl_limit: "Download limit reached for this file." },
  de: { busy: "Schnelle Fragen sind heute wegen hoher Nachfrage pausiert. Schick deine Frage über „Trainer“ in deinem Bereich an deinen Trainer.", many: "Zu viele Versuche – bitte später erneut.", ts: "Sicherheitsprüfung fehlgeschlagen – Seite neu laden.", contact: "Bitte Name und gültige Handynummer eingeben.", q: "Bitte Frage und gültige Handynummer eingeben.", taken: "Der Termin ist schon vergeben – bitte einen anderen wählen.", trialUsed: "Diese Nummer hat das Gratis-Kapitel schon genutzt.", trial: "Mach zuerst den Einstufungstest, um das Gratis-Kapitel freizuschalten.", ai: "Die Sofortkorrektur ist gerade nicht verfügbar – bitte gleich nochmal; dein Trainer prüft nach.", reg: "Bitte Name, gültige Handynummer und ein Passwort mit mindestens 8 Zeichen eingeben.", exists: "Für diese Nummer oder E-Mail gibt es schon ein Konto – bitte einloggen.", badlogin: "Falsche Zugangsdaten – bitte erneut.", empty: "Bitte zuerst etwas schreiben oder aufnehmen.", late_cancel: "Absagen ist nur bis 12 Stunden vorher möglich.", no_sessions: "Alle Sitzungen deines Pakets sind verbraucht.", dl_limit: "Download-Limit für diese Datei erreicht." },
};
const Mfor = (req, b) => M[lang((b && b.lang) || new URL(req.url).searchParams.get("lang") || (req.headers.get("Accept-Language") || "").slice(0, 2))];
const msg = (req, k) => M[lang(new URL(req.url).searchParams.get("lang") || (req.headers.get("Accept-Language") || "").slice(0, 2))][k];

// ---------- trial pass (24 h, one per phone) ----------
async function trialPass(env, req) {
  const c = cookies(req).ddt; if (!c) return null;
  const [exp, id, s] = c.split(".");
  if (!exp || !s || !safeEq(await hmac(env.SECRET, `trial:${exp}:${id}`), s)) return null;
  return +exp > Date.now() ? { exp: +exp, id: +id } : null;
}
// Start (or continue) the free trial of an account: the A1.1 sample in the app plus a key for book A1.1 only.
// Paid students and the preview account keep what they have. { ent, cookie?, used? }
async function startTrial(env, req, u) {
  if (u.role === "preview") return { ent: await entitlements(env, req, u) };
  const E0 = await entitlements(env, req, u); if (E0.paid) return { ent: E0 };
  const t = await accountTrial(env, req, u);
  if (!(t.exp > Date.now())) return { ent: E0, used: true };
  if (!u.lic_key && env.LIC) {   // a trial key that opens book A1.1 only; never replaces a key the student already has
    const key = await grantTrialBook(env, u, t.exp); if (key) await env.DB.prepare("UPDATE users SET lic_key = ?2 WHERE id = ?1 AND lic_key IS NULL").bind(u.id, key).run();
  }
  return { ent: await entitlements(env, req, u), cookie: await trialCookie(env, t.exp, t.id) };
}
// A logged-in account gets the free chapter once (24 h from the first open), on any device.
async function accountTrial(env, req, u) {
  if (u.role === "preview") return { exp: Date.now() + 864e5, id: 0 };   // preview: open, but never stored as a lead
  const prev = await env.DB.prepare("SELECT id, trial_until FROM leads WHERE (user_id = ?1 OR phone = ?2) AND trial_until IS NOT NULL ORDER BY id LIMIT 1").bind(u.id, u.phone || "-").first();
  if (prev) return { exp: Date.parse(prev.trial_until), id: prev.id };
  const s = await getSettings(env), until = Date.now() + (+(s.trial?.hours || 24)) * 3600e3;
  const r = await env.DB.prepare("INSERT INTO leads (created, name, phone, email, goal, trial_until, lang, user_id, review, country, city) VALUES (?1,?2,?3,?4,'free chapter',?5,?6,?7,'trial',?8,?9) RETURNING id")
    .bind(new Date().toISOString(), [u.first_name, u.last_name].filter(Boolean).join(" ") || u.name || "", u.phone || "", u.email || "", new Date(until).toISOString(), lang((req.headers.get("Accept-Language") || "").slice(0, 2)), u.id, u.country || "", u.city || "").first();
  return { exp: until, id: r.id };
}
async function trialCookie(env, exp, id) { return `ddt=${exp}.${id}.${await hmac(env.SECRET, `trial:${exp}:${id}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.max(0, Math.round((exp - Date.now()) / 1000))}`; }

// ---------- AI (Groq first, Gemini as fallback; both have free tiers) ----------
// ---------- capacity: daily meters, limits of the free plans, alarms ----------
const today = () => new Date().toISOString().slice(0, 10);
async function meter(env, name, n = 1) {
  await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET n = n + ?2").bind(`m:${name}:${today()}`, n, Math.floor(Date.now() / 1000) + 40 * 86400).run();
}
const meterGet = async (env, name, day) => ((await env.DB.prepare("SELECT n FROM hits WHERE k = ?1").bind(`m:${name}:${day || today()}`).first()) || { n: 0 }).n;
// free-plan limits (Cloudflare Workers/D1/R2, Groq per model, Resend free)
const LIMITS = { req: 100000, tok_per_model: 200000, mail_day: 100, mail_month: 3000, d1_bytes: 500 * 1024 * 1024, r2_bytes: 10 * 1024 ** 3 };
async function capacity(env, fresh) {
  const s = await getSettings(env), models = String(s.ai.groq_model || "").split(",").filter((x) => x.trim()).length || 1, d = today(), month = d.slice(0, 7);
  const q1 = async (sql, ...a) => ((await env.DB.prepare(sql).bind(...a).first()) || {}).n || 0;
  const req = (await meterGet(env, "req")) + (await meterGet(env, "req_books"));
  const tok = await meterGet(env, "tok"), mailD = await q1("SELECT COUNT(*) n FROM mail_log WHERE status = 'sent' AND created >= ?1", d), mailM = await q1("SELECT COUNT(*) n FROM mail_log WHERE status = 'sent' AND created >= ?1", month);
  let d1 = 0; try { d1 = ((await env.DB.prepare("SELECT 1").run()).meta || {}).size_after || 0; } catch {}
  let r2 = await meterGet(env, "r2bytes", "cache");
  if (fresh || !r2) { r2 = 0; try { let cur; for (let i = 0; i < 30; i++) { const l = await env.UPLOADS.list({ limit: 1000, cursor: cur }); for (const o of l.objects) r2 += o.size; if (!l.truncated) break; cur = l.cursor; } } catch {}
    await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES ('m:r2bytes:cache', ?1, ?2) ON CONFLICT(k) DO UPDATE SET n = ?1, exp = ?2").bind(r2, Math.floor(Date.now() / 1000) + 3600).run(); }
  const M = (key, label, used, limit, unit, fix) => ({ key, label, used, limit, pct: limit ? Math.round((used / limit) * 1000) / 10 : 0, unit, fix });
  // own server (12_ops selfhost): no request/database/R2 quotas, the disk is the limit
  if (env.SELF_HOSTED && env.HOST) {
    let disk = {}; try { disk = await (await env.HOST.fetch("http://host/disk")).json(); } catch {}
    return [
      M("disk", "مساحة السيرفر (قاعدة البيانات + الكتب + التسجيلات)", disk.disk_used || 0, disk.disk_total || 0, "بايت", "امسح النسخ الاحتياطية القديمة من /opt/dabei/backups أو كبّر مساحة السيرفر من لوحة شركة الاستضافة."),
      M("tok", "التصحيح الفوري النهارده (توكنز، Groq)", tok, await tokCap(env, s.ai), "توكن", "عند 90% الأسئلة السريعة بتتقفل لوحدها والتصحيح بيكمل للواجبات. دائمًا: ضيف مفتاح Groq تاني من «التصحيح الفوري (إعدادات)» أو فعّل الدفع في Groq."),
      M("mail_day", "إيميلات النهارده", mailD, LIMITS.mail_day, "إيميل", "عند 95 إيميل الإيميلات التأكيدية بتقف ويفضل استرجاع الباسورد شغال. دائمًا: خطة Resend أعلى."),
      M("mail_month", "إيميلات الشهر ده", mailM, LIMITS.mail_month, "إيميل", "خطة Resend أعلى أو مزوّد تاني."),
    ];
  }
  return [
    M("req", "طلبات السيرفر النهارده (الموقع + الكتب، تقديري)", req, LIMITS.req, "طلب", "مؤقتًا: اقفل الأسئلة السريعة من «التصحيح الفوري (إعدادات)». دائمًا: خطة Workers Paid (5$) أو انقل لسيرفر بأداة النقل."),
    M("tok", "التصحيح الفوري النهارده (توكنز، Groq)", tok, await tokCap(env, s.ai), "توكن", "عند 90% الأسئلة السريعة بتتقفل لوحدها والتصحيح بيكمل للواجبات، ولو فيه OpenRouter أو Gemini بيكملوا بعد Groq. دائمًا: ضيف مفتاح Groq تاني من «التصحيح الفوري (إعدادات)» أو فعّل الدفع في Groq."),
    M("mail_day", "إيميلات النهارده", mailD, LIMITS.mail_day, "إيميل", "عند 95 إيميل الإيميلات التأكيدية بتقف ويفضل استرجاع الباسورد شغال. دائمًا: خطة Resend أعلى."),
    M("mail_month", "إيميلات الشهر ده", mailM, LIMITS.mail_month, "إيميل", "خطة Resend أعلى أو مزوّد تاني (المفتاح بيتغيّر من الإعدادات)."),
    M("d1", "حجم قاعدة البيانات", d1, LIMITS.d1_bytes, "بايت", "امسح السجلات القديمة (hits وmail_log) أو انقل لسيرفر بأداة النقل."),
    M("r2", "مساحة التسجيلات الصوتية والملفات", r2, LIMITS.r2_bytes, "بايت", "قلّل مدة حفظ تسجيلات الاختبار (حاليًا 60 يوم) أو فعّل الدفع في R2 (سنتات لكل GB)."),
  ];
}
// at most one alarm per metric per day: admin overview banner + email to the alert address
async function checkAlarms(env, caps) {
  const s = await getSettings(env), to = (s.alerts || {}).email, hot = caps.filter((c) => c.pct >= 80);
  for (const c of hot) {
    const k = `alarm:${c.key}:${today()}`;
    if (!to || !mailProvider(env)) continue;  // nothing to send yet: try again once an address is set
    if (await env.DB.prepare("SELECT 1 FROM hits WHERE k = ?1").bind(k).first()) continue;
    const sent = await sendMail(env, to, "alarm", { subject: `⚠️ dabei Deutsch: ${c.label} وصل ${c.pct}%`, text: `${c.label}: ${c.used} من ${c.limit} (${c.pct}%).\n\nالحل: ${c.fix}\n\nلوحة الإدارة: ${SITE}/admin/`,
      html: `<div dir="rtl" style="font-family:Tahoma,Arial;line-height:1.7"><h3>⚠️ ${c.label} وصل ${c.pct}%</h3><p>${c.used} من ${c.limit}</p><p><b>الحل:</b> ${c.fix}</p><p><a href="${SITE}/admin/">افتح لوحة الإدارة</a></p></div>` });
    if (sent) await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT(k) DO NOTHING").bind(k, Math.floor(Date.now() / 1000) + 2 * 86400).run();
  }
  return hot;
}
const tokCap = async (env, cfg) => (String(cfg.groq_model || "").split(",").filter((x) => x.trim()).length || 1) * Math.max(1, (await aiKeys(env)).groq.length) * LIMITS.tok_per_model;
const tokenPct = async (env, cfg) => (await meterGet(env, "tok")) / (await tokCap(env, cfg));
async function aiBudget(env, cfg) {
  const day = new Date().toISOString().slice(0, 10);
  const r = await env.DB.prepare("INSERT INTO hits (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind("ai:" + day, Math.floor(Date.now() / 1000) + 172800).first();
  return r.n <= (cfg.daily_cap || 3000);
}
// ---------- API keys: several per provider (Cloudflare secrets + keys added in the admin panel) ----------
// Secrets: GROQ_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY (each may hold several keys separated by commas),
// plus GROQ_API_KEY_2 … _9 etc. Admin keys live in settings row "ai_keys" and are never sent to the browser.
const PROVIDERS = ["groq", "openrouter", "gemini"];
const ENV_NAME = { groq: "GROQ_API_KEY", gemini: "GEMINI_API_KEY", openrouter: "OPENROUTER_API_KEY" };
let KEYC = { at: 0, v: null };
async function adminKeys(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'ai_keys'").first().catch(() => null);
  let v = {}; try { v = r ? JSON.parse(r.value) : {}; } catch {}
  for (const pv of PROVIDERS) v[pv] = Array.isArray(v[pv]) ? v[pv] : [];
  return v;
}
async function aiKeys(env) {
  if (KEYC.v && Date.now() - KEYC.at < 30000) return KEYC.v;
  const db = await adminKeys(env), out = {};
  for (const pv of PROVIDERS) {
    const envKeys = [];
    for (const n of [ENV_NAME[pv], ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => ENV_NAME[pv] + "_" + i)]) String(env[n] || "").split(",").map((x) => x.trim()).filter(Boolean).forEach((k) => envKeys.push(k));
    out[pv] = [...new Set([...envKeys, ...db[pv].filter((k) => k.on !== false).map((k) => k.key)])];
  }
  KEYC = { at: Date.now(), v: out };
  return out;
}
const aiReady = async (env) => { if (env.AI_MOCK) return true; const k = await aiKeys(env); return PROVIDERS.some((p) => k[p].length); };
// a key that hit its limit (429) rests a minute, a rejected key (401/403) an hour – in this isolate
const REST = new Map();
const restKey = (k, ms) => REST.set(k, Date.now() + ms);
function keyOrder(keys) {
  const free = keys.filter((k) => (REST.get(k) || 0) < Date.now()), busy = keys.filter((k) => !free.includes(k));
  const off = free.length ? Math.floor(Math.random() * free.length) : 0;   // spread the load over the keys
  return [...free.slice(off), ...free.slice(0, off), ...busy];
}
async function tryKeys(keys, label, errors, call) {
  for (const k of keyOrder(keys)) {
    const r = await call(k);
    if (r.ok) return r;
    if (r.status === 429) restKey(k, 60000); else if (r.status === 401 || r.status === 403) restKey(k, 3600000);
    errors.push(`${label} …${k.slice(-4)} ${r.status}`);
    if (r.status !== 429 && r.status !== 401 && r.status !== 403 && r.status < 500) break;  // other errors: the next key would fail the same way
  }
  return null;
}
const openAiBody = (model, system, turns, wantJson, extra = {}) => JSON.stringify({ model, temperature: 0.3, max_tokens: 1800, messages: [{ role: "system", content: system }, ...turns], ...(wantJson ? { response_format: { type: "json_object" } } : {}), ...extra });

async function llm(env, cfg, system, turns, wantJson) {
  if (env.AI_MOCK) return mockAI(system, wantJson);
  const errors = [], K = await aiKeys(env);
  const models = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const order = [...new Set([...(cfg.order || PROVIDERS), ...PROVIDERS])];
  for (const prov of order) {
    try {
      if (prov === "groq" && K.groq.length) for (const gq of models(cfg.groq_model)) {
        const r = await tryKeys(K.groq, "groq " + gq, errors, (k) => fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" }, body: openAiBody(gq, system, turns, wantJson) }));
        if (!r) continue;
        const jj = await r.json(), txt = jj.choices[0].message.content;
        if (jj.usage && jj.usage.total_tokens) meter(env, "tok", jj.usage.total_tokens).catch(() => {});
        if (wantJson) { let ok = null; try { ok = parseJson(txt); } catch {} if (!ok) { errors.push("groq " + gq + " bad json"); continue; } }
        return { text: txt, provider: "groq:" + gq };
      }
      if (prov === "openrouter" && K.openrouter.length) for (const om of models(cfg.openrouter_model)) {
        const r = await tryKeys(K.openrouter, "openrouter " + om, errors, (k) => fetch("https://openrouter.ai/api/v1/chat/completions", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json", "HTTP-Referer": SITE, "X-Title": "dabei Deutsch" }, body: openAiBody(om, system, turns, wantJson) }));
        if (!r) continue;
        const jj = await r.json(), txt = jj.choices && jj.choices[0] && jj.choices[0].message && jj.choices[0].message.content;
        if (!txt) { errors.push("openrouter " + om + " empty"); continue; }
        if (wantJson) { let ok = null; try { ok = parseJson(txt); } catch {} if (!ok) { errors.push("openrouter " + om + " bad json"); continue; } }
        return { text: txt, provider: "openrouter:" + om };
      }
      if (prov === "gemini" && K.gemini.length) for (const gm of models(cfg.gemini_model)) {
        const r = await tryKeys(K.gemini, "gemini " + gm, errors, (k) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent`, { method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
            generationConfig: { temperature: 0.3, maxOutputTokens: 1800, ...(wantJson ? { responseMimeType: "application/json" } : {}) } }) }));
        if (!r) continue;
        const j = await r.json();
        return { text: j.candidates[0].content.parts.map((p) => p.text || "").join(""), provider: "gemini:" + gm };
      }
    } catch (e) { errors.push(String(e.message || e)); }
  }
  throw new Error("no AI provider: " + errors.join("; "));
}
async function stt(env, cfg, blob, type) {
  if (env.AI_MOCK) return "Ich heiße Sara und ich komme aus Kairo. Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.";
  const K = await aiKeys(env), errors = [];
  if (K.groq.length) {
    for (const wm of String(cfg.whisper_model || "whisper-large-v3-turbo").split(",").map((x) => x.trim()).filter(Boolean)) {
    const r = await tryKeys(K.groq, "whisper " + wm, errors, (k) => { const fd = new FormData(); fd.append("file", new File([blob], "audio." + (type.split("/")[1] || "webm"), { type })); fd.append("model", wm); fd.append("language", "de"); fd.append("response_format", "json");
      return fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + k }, body: fd }); });
    if (r) return (await r.json()).text || "";
    }
  }
  if (K.gemini.length) {
    const b = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    const r = await tryKeys(K.gemini, "gemini stt", errors, (k) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${String(cfg.gemini_model).split(",")[0].trim()}:generateContent`, { method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ inline_data: { mime_type: type, data: btoa(s) } }, { text: "Transcribe this German speech exactly. Output only the transcript." }] }] }) }));
    if (r) { const j = await r.json(); return j.candidates[0].content.parts.map((p) => p.text || "").join("").trim(); }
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
Answer in ${LANG_NAME[L]} (this is the language the learner wrote in); put German examples in German. Be short, clear and friendly.
Format: plain text for a chat bubble. No Markdown tables, no headings (#), no code blocks, no horizontal rules. Use short paragraphs, "•" bullets for lists, and **bold** only for the key German words. At most about 120 words unless the learner asks for more.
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
// what the admin can allow a trainer to do (chosen per trainer in «الترينرز»); never: settings, AI keys, trainers, signature, admin password
const PERMS = {
  assign_students: "توزيع الطلاب على الترينرز (وبيشوف كل الطلاب)",
  all_students: "يشوف كل الطلاب وواجباتهم ورسايلهم وامتحاناتهم، مش طلابه بس",
  manage_students: "تفعيل وإيقاف الطلاب، وتغيير المستوى والباسورد والملاحظات",
  sessions: "إضافة وحذف سيشنز الكلام",
  placements: "مراجعة اختبار المستوى (فيها بيانات الزوار)",
  assign: "تعديل الواجبات",
  files: "رفع وحذف ملفات PDF",
  questions: "أسئلة الزوار",
  slots: "مواعيد مكالمة التعارف والحجوزات",
  packages: "الباقات والأسعار",
  shop: "متجر كتب الـ PDF: مراجعة الطلبات والإيصالات وتفعيلها",
  overview: "نظرة عامة والإحصائيات",
  export: "تصدير بيانات الطلاب (Excel)",
  staff_only: "مساعد إدارة، مش ترينر: مش بيظهر في اختيار الترينر للطلاب",
};
// ready-made roles for team members (the admin can still tick single permissions)
const ROLE_PRESETS = { payments: ["shop", "overview"], support: ["all_students", "questions", "slots", "staff_only"], homework: ["all_students", "assign"], content: ["files", "assign", "packages", "staff_only"], progress: ["all_students", "overview", "export", "staff_only"] };
const DEFAULT_PERMS = ["placements"];
async function trainerPerms(env) { const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'trainer_perms'").first(); try { return r ? JSON.parse(r.value) : {}; } catch { return {}; } }
async function adminSession(env, req) {
  const c = cookies(req).dda; if (!c) return null;
  const parts = c.split("."), s = parts.pop(), p = parts.join(".");
  if (!p || !s || !safeEq(await hmac(env.SECRET, "admin:" + p), s)) return null;
  const [exp, role = "admin", uid = "0"] = p.split(".");
  if (+exp < Date.now()) return null;
  let perms = Object.keys(PERMS);
  if (role === "trainer") { const t = await env.DB.prepare("SELECT id, pw_changed FROM users WHERE id = ?1 AND role = 'trainer' AND status = 'active'").bind(+uid).first(); if (!t) return null;
    if (t.pw_changed && +exp - 7 * 864e5 < Date.parse(t.pw_changed) - 2000) return null;   // signed in before the last password change
    const all = await trainerPerms(env); perms = (all[uid] || DEFAULT_PERMS).filter((k) => k in PERMS); }
  return { role, uid: +uid, perms, can: (k) => role === "admin" || perms.includes(k) };
}
async function adminHash(env) { const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'admin_hash'").first(); return r ? JSON.parse(r.value) : null; }

// ---------- handlers ----------
async function api(req, env, ctx, p) {
  const ip = req.headers.get("CF-Connecting-IP") || "0", Mth = req.method;

  if (p === "/trial/book-data.js") {
    const js = (b, x = {}) => new Response(b, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", ...x } });
    // The free trial is the A1.1 sample only (app + book A1.1). This old address of the A1.2 free chapter now signs in or
    // registers, starts that trial and opens it in the app; the A1.2 chapter is no longer handed out for free.
    const u = await userSession(env, req);
    if (!u) return js(`location.replace("/account/?trial=1&next="+encodeURIComponent("/trial/"));`);
    const r = await startTrial(env, req, u);
    return js(`location.replace(${JSON.stringify(r.used ? "/app/#home" : "/app/#learn")});`, r.cookie ? { "Set-Cookie": r.cookie } : {});
  }

  if (p.startsWith("/api/shop/")) return shopApi(req, env, p);
  if (p.startsWith("/api/auth/") || p === "/api/me" || p.startsWith("/api/me/") || p === "/api/cert" || p === "/api/placement") return studentApi(req, env, p, ctx);

  // errors seen in visitors' browsers (site.js reports them); kept: the last 100
  if (p === "/api/client-error" && Mth === "POST") {
    if (await limited(env, "ce:" + ip, 20, 3600)) return new Response(null, { status: 204 });
    const b = await body(req, 3000);
    const e = { at: now(), path: str(b.path, 200), msg: str(b.msg, 600), ua: str(b.ua || req.headers.get("User-Agent"), 200) };
    if (!e.msg) return new Response(null, { status: 204 });
    const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'client_errors'").first();
    let list = []; try { list = r ? JSON.parse(r.value) : []; } catch {}
    list.unshift(e); list = list.slice(0, 100);
    await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('client_errors', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(list)).run();
    return new Response(null, { status: 204 });
  }
  if (p === "/api/config" && Mth === "GET") {
    const s = await getSettings(env), pub = {};
    PUBLIC_KEYS.forEach((k) => (pub[k] = s[k]));
    pub.packages = await getPackages(env);
    pub.turnstile = env.TURNSTILE_SITEKEY || "";
    pub.google = env.GOOGLE_CLIENT_ID || "";
    pub.mail = !!mailProvider(env);
    pub.ai = !!(s.ai.enabled && (await aiReady(env)));
    return json(pub, 200, { "Cache-Control": "public, max-age=60" });
  }

  if (p === "/api/trial/status") { const t = await trialPass(env, req); return json({ active: !!t, until: t ? t.exp : null }); }

  if (p === "/api/lead" && Mth === "POST") {
    if (await limited(env, "lead:" + ip, 40, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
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
    // only signed-in visitors (the placement test registers before it uploads) or a free-chapter pass: no anonymous R2 filling
    if (!(await userSession(env, req)) && !(kind === "hw" && (await trialPass(env, req)))) return json({ ok: false, error: msg(req, "trial") }, 403);
    if (await limited(env, "up:" + ip, 60, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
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
    if (!cfg.enabled || !(await aiReady(env))) return json({ ok: false, error: msg(req, "ai") }, 503);
    try {
      if (p === "/api/ai/assess") {
        if (!b.id || !safeEq(String(b.token || ""), await hmac(env.SECRET, "lead:" + int(b.id)))) return json({ ok: false }, 403);
        if (await limited(env, "aa:" + ip, 60, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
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
      if (!(await trialPass(env, req)) && !(await userSession(env, req))) return json({ ok: false, error: msg(req, "trial") }, 403);
      if (p === "/api/ai/homework") {
        if (await limited(env, "ah:" + ip, 80, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
        const out = {}, lv = str(b.level, 4) || "A1";
        if (str(b.text, 4000).length > 10) out.writing = await assessWriting(env, cfg, L, str(b.task, 600), lv, str(b.text, 4000));
        if (/^hw\/[\w.-]+$/.test(b.audio_key || "")) { const o = await env.UPLOADS.get(b.audio_key); if (o) out.speaking = await assessSpeaking(env, cfg, L, str(b.task, 600), lv, await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm")); }
        return json({ ok: true, ai: out });
      }
      if (p === "/api/ai/chat") {
        if (!cfg.chat) return json({ ok: false, error: msg(req, "ai") }, 503);
        if ((await tokenPct(env, cfg)) >= 0.9) return json({ ok: false, error: msg(req, "busy") }, 503);
        if (await limited(env, "ac:" + ip, 150, 86400) || !(await aiBudget(env, cfg))) return json({ ok: false, error: msg(req, "many") }, 429);
        const turns = (b.messages || []).slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: str(m.content, 1500) })).filter((m) => m.content);
        if (!turns.length || turns[turns.length - 1].role !== "user") return json({ ok: false }, 400);
        // reply in the language of the learner's question (Arabic script -> Egyptian Arabic), not the UI language
        const lastQ = turns[turns.length - 1].content, qL = /[\u0600-\u06FF]/.test(lastQ) ? "ar" : L;
        const r = await llm(env, cfg, CHAT_SYS(qL), turns, false);
        return json({ ok: true, reply: r.text, provider: r.provider });
      }
    } catch (e) { return json({ ok: false, error: msg(req, "ai") }, 502); }
  }

  if (p === "/api/question" && Mth === "POST") {
    if (await limited(env, "q:" + ip, 25, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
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
    if (await limited(env, "b:" + ip, 15, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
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
    const b = await body(req, 4000), pw = String(b.password || "");
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: "تحقق الأمان فشل، حدّث الصفحة وجرب تاني." }, 403);
    // across all IPs: at most 60 failed logins an hour, then the login waits (password guessing from many addresses)
    const failKey = "alf:" + Math.floor(Date.now() / 3600e3), fails = await env.DB.prepare("SELECT n FROM hits WHERE k = ?1").bind(failKey).first();
    if (fails && fails.n >= 60) return json({ ok: false, error: "تسجيل الدخول متوقف مؤقتًا بسبب محاولات كتير. جرّب بعد ساعة." }, 429);
    const failed = async () => { await limited(env, "alf", 1e9, 3600); };
    if (b.email) {
      const t = await env.DB.prepare("SELECT * FROM users WHERE role = 'trainer' AND status = 'active' AND email = ?1").bind(normEmail(b.email)).first();
      if (!t || !(await checkPw(pw, t.pass))) { await failed(); return json({ ok: false, error: "البيانات غلط." }, 403); }
      const pl = `${Date.now() + 7 * 864e5}.trainer.${t.id}`;
      return json({ ok: true, role: "trainer" }, 200, { "Set-Cookie": `dda=${pl}.${await hmac(env.SECRET, "admin:" + pl)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${7 * 86400}` });
    }
    const h = await adminHash(env);
    const ok = h ? safeEq(await pbkdf2(pw, h.salt), h.hash) : !!env.ADMIN_PASSWORD && safeEq(await hmac(env.SECRET, pw), await hmac(env.SECRET, env.ADMIN_PASSWORD));
    if (!ok) { await failed(); return json({ ok: false, error: "الباسورد غلط." }, 403); }
    const exp = String(Date.now() + 7 * 864e5);
    return json({ ok: true }, 200, { "Set-Cookie": `dda=${exp}.${await hmac(env.SECRET, "admin:" + exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${7 * 86400}` });
  }
  if (p.startsWith("/api/admin/")) {
    const staff = await adminSession(env, req);
    if (!staff) return json({ ok: false, error: "login" }, 401);
    const DB = env.DB;
    if (p.startsWith("/api/admin/shop/")) return staff.can("shop") ? adminShop(req, env, p, staff) : json({ ok: false, error: "متجر الـ PDF محتاج صلاحية من الأدمن." }, 403);
    const extra = await staffApi(req, env, p, staff); if (extra) return extra;
    const ROUTE_PERM = { overview: "overview", capacity: "overview", "client-errors": "overview", questions: "questions", slots: "slots", leads: "slots", packages: "packages" };
    if (staff.role !== "admin" && p !== "/api/admin/logout" && !staff.can(ROUTE_PERM[p.slice(11)] || "-")) return json({ ok: false, error: "مش مسموحلك بالصفحة دي. اطلب الصلاحية من الأدمن." }, 403);
    if (p === "/api/admin/logout") {   // also ends the preview («view as student») in this browser (audit #23)
      const r = json({ ok: true }, 200, { "Set-Cookie": "dda=; Path=/; Max-Age=0" }), su = await userSession(env, req).catch(() => null);
      if (su && su.role === "preview") r.headers.append("Set-Cookie", "dds=; Path=/; Max-Age=0");
      return r;
    }
    if (p === "/api/admin/password" && Mth === "POST") {
      const b = await body(req, 2000), pw = String(b.password || "");
      if (pw.length < 10) return json({ ok: false, error: "الباسورد لازم 10 حروف على الأقل." }, 400);
      const salt = crypto.randomUUID();
      await DB.prepare("INSERT INTO settings (key, value) VALUES ('admin_hash', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify({ salt, hash: await pbkdf2(pw, salt) })).run();
      return json({ ok: true });
    }
    if (p === "/api/admin/capacity") { const caps = await capacity(env, true); const hot = await checkAlarms(env, caps); return json({ ok: true, caps, hot: hot.map((h) => h.key) }); }
    if (p === "/api/admin/overview") {
      const q = (sql, ...a) => DB.prepare(sql).bind(...a).first();
      const day = new Date(Date.now() - 864e5).toISOString(), week = new Date(Date.now() - 7 * 864e5).toISOString(), today = new Date().toISOString().slice(0, 10);
      return json({
        leads_total: (await q("SELECT COUNT(*) n FROM leads")).n, leads_24h: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", day)).n,
        leads_7d: (await q("SELECT COUNT(*) n FROM leads WHERE created > ?1", week)).n, leads_new: (await q("SELECT COUNT(*) n FROM leads WHERE status = 'new'")).n,
        won: (await q("SELECT COUNT(DISTINCT e.user_id) n FROM enrollments e JOIN users u ON u.id = e.user_id WHERE e.status = 'active' AND u.role = 'student'")).n, trials_active: (await q("SELECT COUNT(*) n FROM leads WHERE trial_until > ?1", now())).n,
        questions_new: (await q("SELECT COUNT(*) n FROM questions WHERE status = 'new'")).n,
        shop_review: await shopTables(DB).then(() => q("SELECT COUNT(*) n FROM shop_orders WHERE status = 'review'")).then((r) => r.n).catch(() => 0),
        bookings_next: (await q("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE s.starts_at > ?1 AND b.status = 'booked'", now())).n,
        ai_today: ((await q("SELECT n FROM hits WHERE k = ?1", "ai:" + today)) || { n: 0 }).n,
        ready: await readiness(env),
        students_active: (await q("SELECT COUNT(*) n FROM users WHERE role = 'student' AND status = 'active'")).n, students_pending: (await q("SELECT COUNT(*) n FROM users WHERE role = 'student' AND status = 'pending'")).n,
        queue: (await q("SELECT COUNT(*) n FROM submissions s JOIN users u ON u.id = s.user_id WHERE s.status = 'submitted' AND u.role = 'student'")).n, placements_pending: (await q("SELECT COUNT(*) n FROM leads WHERE user_id IS NOT NULL AND (review IS NULL OR review NOT IN ('released', 'trial'))")).n, unread: (await q("SELECT COUNT(*) n FROM messages m JOIN users u ON u.id = m.user_id WHERE m.sender = 'student' AND m.seen = 0 AND u.role = 'student'")).n, certs: (await q("SELECT COUNT(*) n FROM certificates")).n,
        ai_ready: await (async () => { const k = await aiKeys(env); return { groq: k.groq.length, openrouter: k.openrouter.length, gemini: k.gemini.length, mock: !!env.AI_MOCK }; })(),
        levels: (await DB.prepare("SELECT level, COUNT(*) n FROM leads GROUP BY level ORDER BY level").all()).results,
        goals: (await DB.prepare("SELECT goal, COUNT(*) n FROM leads GROUP BY goal ORDER BY n DESC LIMIT 6").all()).results,
      });
    }
    if (p === "/api/admin/videos") {
      if (Mth === "GET") return json({ ok: true, ...(await videoList(env, req)) });
      if (Mth === "PUT") {
        const b = await body(req, 60000), tid = String(b.topic || "");
        const { topics, ov } = await videoList(env, req);
        if (!topics.some((t) => t.id === tid)) return json({ ok: false, error: "الموضوع ده مش موجود." }, 400);
        if (b.vids === null) delete ov[tid];
        else {
          if (!Array.isArray(b.vids) || b.vids.length > 6) return json({ ok: false, error: "من 0 لـ 6 فيديوهات للموضوع." }, 400);
          const l = b.vids.map(cleanVid);
          if (l.some((x) => !/^[\w-]{11}$/.test(x.id))) return json({ ok: false, error: "رقم فيديو يوتيوب غلط." }, 400);
          ov[tid] = l;
        }
        await DB.prepare("INSERT INTO settings (key, value) VALUES ('videos', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(ov)).run();
        return json({ ok: true });
      }
    }
    // check a YouTube link before adding it: it must exist and allow embedding (YouTube's oEmbed answers 401/404 otherwise)
    if (p === "/api/admin/videos/check" && Mth === "GET") {
      const raw = String(new URL(req.url).searchParams.get("u") || "").trim();
      const m = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || raw.match(/^([\w-]{11})$/);
      if (!m) return json({ ok: false, error: "ده مش لينك يوتيوب." }, 400);
      const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + m[1])).catch(() => null);
      if (!r || !r.ok) return json({ ok: false, error: r && (r.status === 401 || r.status === 403) ? "صاحب الفيديو مانع تشغيله جوه المواقع." : "الفيديو مش موجود أو خاص." }, 400);
      const j = await r.json().catch(() => ({}));
      return json({ ok: true, v: cleanVid({ id: m[1], c: j.author_name, t: j.title }) });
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
    if (p === "/api/admin/client-errors") {
      if (Mth === "DELETE") { await DB.prepare("DELETE FROM settings WHERE key = 'client_errors'").run(); return json({ ok: true }); }
      const r = await DB.prepare("SELECT value FROM settings WHERE key = 'client_errors'").first();
      let list = []; try { list = r ? JSON.parse(r.value) : []; } catch {}
      return json({ ok: true, items: list });
    }
    if (p === "/api/admin/openrouter-free" && Mth === "GET") {
      // models that cost nothing on OpenRouter right now (list changes often)
      const r = await fetch("https://openrouter.ai/api/v1/models").catch(() => null);
      if (!r || !r.ok) return json({ ok: false, error: "OpenRouter مش بيرد دلوقتي" });
      const j = await r.json();
      const free = (j.data || []).filter((m) => m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0 && /:free$/.test(m.id))
        .map((m) => ({ id: m.id, name: m.name, ctx: m.context_length })).sort((a, b) => (b.ctx || 0) - (a.ctx || 0)).slice(0, 40);
      return json({ ok: true, models: free });
    }
    if (p === "/api/admin/ai-test" && Mth === "POST") {
      const s = await getSettings(env);
      try { const r = await llm(env, s.ai, "Reply with one short German sentence.", [{ role: "user", content: "Say hello to a new student." }], false); return json({ ok: true, provider: r.provider, text: r.text }); }
      catch (e) { return json({ ok: false, error: String(e.message || e) }); }
    }
    return json({ ok: false, error: "not found" }, 404);
  }
  return json({ ok: false, error: "not found" }, 404);
}

// ===================== Phase 3: students, trainers, homework, exams, certificates =====================
// (inserted into public/_worker.js by tools/assemble_worker.py)

const LEVELS = ["A1", "A2", "B1", "B2"];
const BANDS = { A1: [1, 2, 3, 4, 5], A2: [6, 7, 8, 9, 10, 11], B1: [21, 22, 23, 24, 25, 26, 27], B2: [12, 13, 14, 15, 16] };
const PTS = { homework: 10, ontime: 5, exam: 50, session: 10, perfect: 10 };

// Level exams (server-side only, never sent with answers). Original items in Goethe/telc task formats.
const EXAM = {
  A1: {
    g: [["Wir ___ heute Abend ins Kino.", ["gehen", "geht", "gehst"], 0], ["Das ist ___ Handy. Es ist ganz neu.", ["mein", "meine", "meinen"], 0], ["Ich kaufe ___ Apfel.", ["ein", "einen", "eine"], 1], ["___ kostet das? – Drei Euro.", ["Wie viel", "Wie", "Wann"], 0],
      ["Am Montag ___ ich nicht arbeiten.", ["muss", "musst", "müssen"], 0], ["Er ___ jeden Morgen Kaffee.", ["trinke", "trinkt", "trinken"], 1], ["Meine Wohnung ist ___ dem Bahnhof.", ["neben", "um", "nach"], 0], ["Ich ___ 25 Jahre alt.", ["habe", "bin", "ist"], 1]],
    r: { text: "Liebe Frau Schmidt,\nich kann morgen leider nicht zum Kurs kommen. Mein Sohn ist krank und ich muss mit ihm zum Arzt. Am Donnerstag bin ich wieder da. Können Sie mir bitte die Hausaufgaben per E-Mail schicken?\nViele Grüße\nFatima",
      items: [["Fatima kommt morgen zum Kurs.", ["richtig", "falsch"], 1], ["Ihr Sohn ist krank.", ["richtig", "falsch"], 0], ["Am Donnerstag kommt Fatima wieder.", ["richtig", "falsch"], 0], ["Was möchte Fatima?", ["Die Hausaufgaben per E-Mail.", "Einen Arzttermin.", "Einen neuen Kurs."], 0]] },
    h: [{ lines: [["A", "Hallo, hier ist Tom. Ich bin im Supermarkt. Brauchen wir Milch? Ich kaufe Brot und Käse. Bis gleich!"]], items: [["Wo ist Tom?", ["Im Supermarkt", "Zu Hause", "Bei der Arbeit"], 0], ["Was kauft Tom?", ["Milch und Eier", "Brot und Käse", "Obst"], 1]] },
      { lines: [["A", "Die Bibliothek ist von Montag bis Freitag von neun bis achtzehn Uhr geöffnet. Am Samstag schließen wir schon um vierzehn Uhr."]], items: [["Bis wann ist die Bibliothek am Freitag offen?", ["14 Uhr", "18 Uhr", "19 Uhr"], 1], ["Was ist am Samstag anders?", ["Sie ist geschlossen.", "Sie schließt um 14 Uhr.", "Sie öffnet um 14 Uhr."], 1]] }],
    w: "Sie sind krank und können nicht zur Arbeit kommen. Schreiben Sie Ihrer Chefin eine kurze E-Mail: Was haben Sie? Wann kommen Sie wieder? (ca. 30 Wörter)",
    s: "Stellen Sie sich vor und erzählen Sie von Ihrem Tag: Wann stehen Sie auf? Was machen Sie am Vormittag und am Abend?",
  },
  A2: {
    g: [["Ich habe gestern meine Oma ___.", ["besucht", "besuchen", "besuchte"], 0], ["Wenn ich Zeit habe, ___ Sport.", ["mache ich", "ich mache", "machen ich"], 0], ["Ich gebe ___ Freund das Buch.", ["meinen", "meinem", "mein"], 1], ["Sie wohnt seit drei Jahren ___ Berlin.", ["nach", "in", "zu"], 1],
      ["Das Wetter ist heute ___ als gestern.", ["gut", "besser", "am besten"], 1], ["Ich interessiere mich sehr ___ Musik.", ["für", "an", "über"], 0], ["Kannst du mir sagen, ___ du morgen kommst?", ["dass", "ob", "wenn"], 1], ["Früher ___ wir auf dem Land.", ["wohnten", "wohnen", "gewohnt"], 0]],
    r: { text: "Hallo Sami,\nendlich habe ich eine neue Wohnung gefunden! Sie ist größer als die alte und hat sogar einen kleinen Garten. Leider ist sie weiter weg von meiner Arbeit, deshalb fahre ich jetzt mit dem Zug. Am 15. Mai ziehe ich um. Kannst du mir helfen? Ich brauche jemanden mit einem Auto. Danach lade ich dich zum Essen ein!\nLiebe Grüße\nJonas",
      items: [["Die neue Wohnung ist kleiner als die alte.", ["richtig", "falsch"], 1], ["Jonas fährt jetzt mit dem Zug zur Arbeit.", ["richtig", "falsch"], 0], ["Jonas zieht im Mai um.", ["richtig", "falsch"], 0], ["Warum schreibt Jonas an Sami?", ["Er sucht eine Wohnung.", "Er braucht Hilfe mit einem Auto.", "Er möchte einen Garten kaufen."], 1]] },
    h: [{ lines: [["A", "Liebe Kundinnen und Kunden, heute sind alle Getränke zwanzig Prozent billiger. Das Angebot gilt nur bis achtzehn Uhr."]], items: [["Was ist heute billiger?", ["Obst", "Getränke", "Brot"], 1], ["Bis wann gilt das Angebot?", ["Bis 18 Uhr", "Bis 20 Uhr", "Den ganzen Tag"], 0]] },
      { lines: [["A", "Praxis Weber, guten Tag."], ["B", "Guten Tag, ich brauche einen Termin. Ich habe seit drei Tagen Halsschmerzen."], ["A", "Können Sie morgen um neun Uhr kommen?"], ["B", "Morgen früh arbeite ich. Geht es auch am Nachmittag?"], ["A", "Ja, um fünfzehn Uhr dreißig."]], items: [["Was hat die Person?", ["Kopfschmerzen", "Halsschmerzen", "Fieber"], 1], ["Wann ist der Termin?", ["Morgen um 9 Uhr", "Morgen um 15:30 Uhr", "Heute um 15:30 Uhr"], 1]] }],
    w: "Sie haben am Wochenende Geburtstag gefeiert. Schreiben Sie einer Freundin, die nicht kommen konnte: Wer war da? Was haben Sie gemacht? Was war Ihr schönstes Geschenk? (ca. 50 Wörter)",
    s: "Erzählen Sie: Wie war Ihre Kindheit? Wo haben Sie gewohnt, was haben Sie gern gemacht?",
  },
  B1: {
    g: [["Das Buch, ___ ich gerade lese, ist sehr spannend.", ["das", "den", "dem"], 0], ["Ich würde gern mitkommen, aber ich ___ leider keine Zeit.", ["hätte", "habe", "hatte"], 1], ["Nachdem er gegessen ___, ging er spazieren.", ["hat", "war", "hatte"], 2], ["Das Haus muss dringend ___ werden.", ["renoviert", "renovieren", "renovierte"], 0],
      ["Statt zu arbeiten, ___ er den ganzen Tag.", ["schlief", "schlafen", "geschlafen"], 0], ["Während ___ Urlaubs habe ich viel gelesen.", ["dem", "des", "den"], 1], ["Sie spricht so leise, ___ man sie kaum versteht.", ["damit", "weil", "dass"], 2], ["Ich gewöhne mich langsam ___ das Wetter hier.", ["an", "auf", "mit"], 0]],
    r: { text: "Immer mehr Menschen in Deutschland engagieren sich ehrenamtlich – sie arbeiten also ohne Bezahlung für andere. Besonders beliebt sind Sportvereine, die Hilfe für ältere Menschen und Projekte für Geflüchtete. Viele Ehrenamtliche sagen, dass sie dadurch neue Freunde finden und sich weniger allein fühlen. Für Zugewanderte ist ein Ehrenamt außerdem eine gute Möglichkeit, die Sprache im Alltag zu üben. Kritisch wird es allerdings, wenn Ehrenamtliche Aufgaben übernehmen, für die eigentlich bezahlte Fachkräfte nötig wären.",
      items: [["Ehrenamtliche bekommen für ihre Arbeit Geld.", ["richtig", "falsch"], 1], ["Was sagen viele Ehrenamtliche?", ["Sie finden neue Freunde.", "Sie verdienen besser.", "Sie haben weniger Freizeit."], 0], ["Warum ist ein Ehrenamt für Zugewanderte gut?", ["Sie bekommen schneller ein Visum.", "Sie können im Alltag Deutsch üben.", "Sie müssen keinen Kurs besuchen."], 1], ["Was wird kritisiert?", ["Dass es zu wenige Vereine gibt.", "Dass Ehrenamtliche manchmal bezahlte Fachkräfte ersetzen.", "Dass ältere Menschen keine Hilfe wollen."], 1]] },
    h: [{ lines: [["A", "Liebe Fahrgäste, wegen Bauarbeiten fährt die S-Bahn zwischen Hauptbahnhof und Flughafen am Wochenende nicht. Bitte nutzen Sie die Ersatzbusse vor dem Bahnhof. Die Fahrt dauert etwa zwanzig Minuten länger."]], items: [["Warum fährt die S-Bahn nicht?", ["Wegen eines Streiks", "Wegen Bauarbeiten", "Wegen des Wetters"], 1], ["Was sollen die Fahrgäste tun?", ["Ein Taxi nehmen", "Die Ersatzbusse nutzen", "Am Montag fahren"], 1]] },
      { lines: [["A", "Wie findest du eigentlich dein neues Team?"], ["B", "Die Kollegen sind total nett. Nur die Besprechungen sind mir zu lang – manchmal sitzen wir zwei Stunden zusammen, ohne etwas zu entscheiden."], ["A", "Hast du das schon deinem Chef gesagt?"], ["B", "Noch nicht, aber nächste Woche haben wir ein Feedbackgespräch. Da spreche ich es an."]], items: [["Was stört die Person?", ["Die Kollegen", "Die langen Besprechungen", "Das Gehalt"], 1], ["Was plant sie?", ["Sie kündigt.", "Sie spricht im Feedbackgespräch darüber.", "Sie wechselt das Team."], 1]] }],
    w: "In einem Forum wird diskutiert: „Sollte jeder Jugendliche ein Jahr ehrenamtlich arbeiten?“ Schreiben Sie Ihre Meinung mit Gründen und einem Beispiel. (ca. 80 Wörter)",
    s: "Sie möchten mit einer Kollegin ein Abschiedsgeschenk für Ihren Chef organisieren. Machen Sie Vorschläge: Was schenken Sie? Wer kümmert sich um was? Begründen Sie.",
  },
  B2: {
    g: [["Kaum ___ er angekommen, klingelte das Telefon.", ["war", "hatte", "ist"], 0], ["Die Ergebnisse ___ noch überprüft werden.", ["muss", "müssen", "müsse"], 1], ["Es ist noch unklar, ___ die Firma die Kosten übernimmt.", ["insofern", "inwieweit", "indem"], 1], ["Teilnehmende, ___ Anmeldung fehlt, werden nicht zugelassen.", ["deren", "dessen", "die"], 0],
      ["Er hätte bestanden, ___ er mehr gelernt hätte.", ["als", "ob", "wenn"], 2], ["___ der hohen Kosten wurde das Projekt fortgesetzt.", ["Aufgrund", "Ungeachtet", "Infolge"], 1], ["Die Regierung sieht sich gezwungen, die Steuern ___.", ["erhöhen", "zu erhöhen", "erhöht"], 1], ["Sie sagte, sie ___ leider keine Zeit.", ["hat", "habe", "hätte gehabt"], 1]],
    r: { text: "Künstliche Intelligenz verändert die Arbeitswelt schneller als erwartet. Routineaufgaben wie das Sortieren von Daten oder das Schreiben einfacher Berichte übernehmen zunehmend Programme. Fachleute warnen jedoch davor, daraus voreilig auf massenhafte Arbeitslosigkeit zu schließen. Historisch hätten technische Umbrüche zwar Berufe verdrängt, zugleich aber neue geschaffen. Entscheidend sei, ob Beschäftigte rechtzeitig weitergebildet würden. Hier sehen viele die Unternehmen in der Pflicht, denn gerade kleinere Betriebe investierten bislang kaum in die Qualifizierung ihrer Mitarbeitenden.",
      items: [["Laut Text übernehmen Programme vor allem Routineaufgaben.", ["richtig", "falsch"], 0], ["Wovor warnen die Fachleute?", ["Vor zu viel Weiterbildung", "Vor vorschnellen Schlüssen über Arbeitslosigkeit", "Vor dem Einsatz von KI in Behörden"], 1], ["Was war laut Text historisch der Fall?", ["Technik hat nur Arbeitsplätze vernichtet.", "Es sind auch neue Berufe entstanden.", "Es gab keine Veränderungen."], 1], ["Wen sehen viele in der Verantwortung?", ["Die Schulen", "Die Unternehmen", "Die Beschäftigten allein"], 1]] },
    h: [{ lines: [["A", "Die Stadt plant, die Innenstadt ab dem kommenden Jahr weitgehend autofrei zu machen. Anwohnerinnen und Anwohner sowie Lieferdienste sollen weiterhin zufahren dürfen. Während Umweltverbände den Plan begrüßen, befürchten einige Geschäftsleute sinkende Umsätze."]], items: [["Wer darf weiterhin in die Innenstadt fahren?", ["Alle Autofahrer", "Anwohner und Lieferdienste", "Nur Busse"], 1], ["Wie reagieren einige Geschäftsleute?", ["Sie sind begeistert.", "Sie befürchten weniger Umsatz.", "Sie wollen umziehen."], 1]] },
      { lines: [["A", "Ich halte Homeoffice auf Dauer für problematisch – der informelle Austausch geht verloren."], ["B", "Das sehe ich differenzierter. Für konzentrierte Arbeit ist es ideal; man muss eben bewusst Gelegenheiten für Begegnungen schaffen."], ["A", "Und wie soll das konkret aussehen?"], ["B", "Zum Beispiel feste Teamtage im Büro, an denen Workshops stattfinden."]], items: [["Welche Position vertritt die zweite Person?", ["Sie lehnt Homeoffice ab.", "Sie sieht Vor- und Nachteile.", "Sie will nur noch im Büro arbeiten."], 1], ["Was schlägt sie vor?", ["Feste Teamtage im Büro", "Mehr Videokonferenzen", "Kürzere Arbeitszeiten"], 0]] }],
    w: "Ihre Stadt möchte die Innenstadt autofrei machen. Schreiben Sie einen Leserbrief an die Lokalzeitung: Nehmen Sie Stellung, nennen Sie Vor- und Nachteile und machen Sie einen eigenen Vorschlag. (ca. 150 Wörter)",
    s: "Halten Sie einen kurzen Vortrag (ca. 2 Minuten): „Sollten Unternehmen ihren Mitarbeitenden Weiterbildung bezahlen müssen?“ Nennen Sie Argumente und Ihre Meinung.",
  },
};
const DEFAULT_ASSIGNMENTS = {
  A1: [["Ich stelle mich vor", "Schreiben Sie 5–6 Sätze über sich: Name, Herkunft, Wohnort, Sprachen, Hobbys. Nehmen Sie den Text danach als Sprachnachricht auf."], ["Mein Tag", "Beschreiben Sie Ihren Tagesablauf mit Uhrzeiten (mindestens 6 Sätze). Sprechen Sie ihn danach laut."], ["Einkaufen", "Schreiben Sie einen Einkaufszettel für ein Abendessen mit Freunden und einen kurzen Dialog im Supermarkt."]],
  A2: [["Mein letztes Wochenende", "Erzählen Sie im Perfekt, was Sie am Wochenende gemacht haben (ca. 60 Wörter)."], ["Beim Arzt", "Schreiben Sie einen Dialog: Sie rufen in der Arztpraxis an und machen einen Termin."], ["Meine Stadt", "Vergleichen Sie Ihre Stadt mit einer deutschen Stadt (Komparativ!)."]],
  B1: [["Meine Meinung", "Homeoffice oder Büro? Schreiben Sie Ihre Meinung mit zwei Gründen und einem Beispiel (ca. 100 Wörter)."], ["Eine Beschwerde", "Schreiben Sie eine höfliche E-Mail an Ihren Vermieter: Die Heizung ist kaputt."], ["Erfahrung im Ausland", "Erzählen Sie von einer Situation, die Ihnen in einem fremden Land peinlich war."]],
  B2: [["Leserbrief", "Nehmen Sie Stellung zum Thema „Vier-Tage-Woche“ (ca. 150 Wörter) mit Pro- und Contra-Argumenten."], ["Grafik beschreiben", "Beschreiben Sie eine Statistik Ihrer Wahl zum Thema Arbeit und interpretieren Sie sie."], ["Vortrag", "Bereiten Sie einen 2-minütigen Vortrag vor: Vor- und Nachteile von KI im Alltag. Nehmen Sie ihn auf."]],
};

// ---------- user session ----------
// ---------- email (transactional only): Cloudflare Email Service REST, Resend or Brevo – whichever key is set ----------
const SITE = "https://dabeideutsch.com";
const mailProvider = (env) => env.MAIL_MOCK ? "mock" : env.CF_EMAIL_TOKEN ? "cloudflare" : env.RESEND_API_KEY ? "resend" : env.BREVO_API_KEY ? "brevo" : "";
async function sendMail(env, to, kind, m) {
  const prov = mailProvider(env), from = env.MAIL_FROM || "no-reply@dabeideutsch.com", fromName = "dabei Deutsch";
  let status = "sent", error = "";
  try {
    if (!prov) throw new Error("no provider");
    if (prov === "cloudflare") {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID || "4679bb21f13d7a85e83c68ea96972c34"}/email/sending/send`, { method: "POST", headers: { Authorization: "Bearer " + env.CF_EMAIL_TOKEN, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `${fromName} <${from}>`, to, subject: m.subject, html: m.html, text: m.text }) });
      const j = await r.json().catch(() => ({})); if (!r.ok || !j.success) throw new Error(`cloudflare ${r.status} ${((j.errors || [])[0] || {}).message || ""}`);
    } else if (prov === "resend") {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `${fromName} <${from}>`, to: [to], subject: m.subject, html: m.html, text: m.text }) });
      if (!r.ok) throw new Error(`resend ${r.status} ${(await r.text()).slice(0, 160)}`);
    } else if (prov === "brevo") {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ sender: { email: from, name: fromName }, to: [{ email: to }], subject: m.subject, htmlContent: m.html, textContent: m.text }) });
      if (!r.ok) throw new Error(`brevo ${r.status} ${(await r.text()).slice(0, 160)}`);
    }
  } catch (e) { status = "failed"; error = String(e.message || e).slice(0, 300); }
  // the log never stores links or tokens, except in local test mode
  await env.DB.prepare("INSERT INTO mail_log (created, to_addr, kind, provider, status, error, body) VALUES (?1,?2,?3,?4,?5,?6,?7)").bind(now(), to, kind, prov || "none", status, error, prov === "mock" ? m.text : null).run().catch(() => {});
  return status === "sent";
}
const MAILT = {
  ar: { dir: "rtl", hi: (n) => `أهلاً ${n}،`, vS: "أكّد إيميلك في dabei Deutsch", vB: "دوس على الزرار عشان تأكد إن الإيميل ده بتاعك. اللينك شغال 3 أيام.", vC: "تأكيد الإيميل",
    rS: "إعادة تعيين الباسورد – dabei Deutsch", rB: "حد طلب تغيير باسورد حسابك. لو ده إنت دوس على الزرار واختار باسورد جديد. اللينك شغال ساعة واحدة ومرة واحدة بس.", rC: "اختار باسورد جديد",
    no: "لو إنت مطلبتش ده، تجاهل الرسالة وحسابك هيفضل زي ما هو.", link: "لو الزرار مش شغال، انسخ اللينك ده:" },
  en: { dir: "ltr", hi: (n) => `Hi ${n},`, vS: "Confirm your email – dabei Deutsch", vB: "Please confirm that this email address belongs to you. The link is valid for 3 days.", vC: "Confirm email",
    rS: "Reset your password – dabei Deutsch", rB: "Someone asked to reset the password of your account. If it was you, choose a new password. The link works once and for one hour.", rC: "Choose a new password",
    no: "If you didn't ask for this, ignore this email – your account stays unchanged.", link: "If the button doesn't work, copy this link:" },
  de: { dir: "ltr", hi: (n) => `Hallo ${n},`, vS: "Bestätige deine E-Mail – dabei Deutsch", vB: "Bitte bestätige, dass diese E-Mail-Adresse dir gehört. Der Link gilt 3 Tage.", vC: "E-Mail bestätigen",
    rS: "Passwort zurücksetzen – dabei Deutsch", rB: "Jemand möchte das Passwort deines Kontos zurücksetzen. Wenn du das warst, wähle ein neues Passwort. Der Link gilt einmal und eine Stunde.", rC: "Neues Passwort wählen",
    no: "Wenn du das nicht angefordert hast, ignoriere diese E-Mail – dein Konto bleibt unverändert.", link: "Falls der Button nicht funktioniert, kopiere diesen Link:" },
};
function mailTpl(L, kind, name, link) {
  const T = MAILT[L] || MAILT.ar, v = kind === "verify", e = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const subject = v ? T.vS : T.rS, bodyT = v ? T.vB : T.rB, cta = v ? T.vC : T.rC, hi = T.hi(name || "");
  const html = `<!doctype html><html dir="${T.dir}"><body style="margin:0;background:#F3F5FA;font-family:Tahoma,Arial,sans-serif;color:#141B2D"><div style="max-width:520px;margin:0 auto;padding:28px 16px">
<div style="background:#16213A;border-radius:14px 14px 0 0;padding:18px 22px;color:#fff;font:700 18px Arial">dabei <span style="color:#F2B705">Deutsch</span></div>
<div style="background:#fff;border-radius:0 0 14px 14px;padding:24px 22px;line-height:1.7;font-size:15px" dir="${T.dir}"><p style="margin:0 0 10px">${e(hi)}</p><p style="margin:0 0 20px">${e(bodyT)}</p>
<p style="margin:0 0 22px"><a href="${e(link)}" style="display:inline-block;background:#F2B705;color:#0B1222;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px">${e(cta)}</a></p>
<p style="margin:0 0 6px;color:#5D6678;font-size:13px">${e(T.link)}</p><p style="margin:0 0 18px;font-size:12px;word-break:break-all" dir="ltr"><a href="${e(link)}" style="color:#3D2FA8">${e(link)}</a></p>
<p style="margin:0;color:#5D6678;font-size:13px">${e(T.no)}</p></div><p style="text-align:center;color:#8A93A6;font-size:12px;margin-top:14px">dabeideutsch.com</p></div></body></html>`;
  const text = `${hi}\n\n${bodyT}\n\n${cta}: ${link}\n\n${T.no}\n\ndabei Deutsch · dabeideutsch.com`;
  return { subject, html, text };
}
const sha256hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function newToken(env, uid, kind, email, ttlMs) {
  const raw = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare("UPDATE email_tokens SET used = ?3 WHERE user_id = ?1 AND kind = ?2 AND used IS NULL").bind(uid, kind, now()).run();
  await env.DB.prepare("INSERT INTO email_tokens (hash, user_id, kind, email, created, expires) VALUES (?1,?2,?3,?4,?5,?6)").bind(await sha256hex(raw), uid, kind, email || "", now(), new Date(Date.now() + ttlMs).toISOString()).run();
  return raw;
}
async function useToken(env, raw, kind) {
  if (!/^[a-f0-9]{64}$/.test(String(raw || ""))) return null;
  const t = await env.DB.prepare("SELECT * FROM email_tokens WHERE hash = ?1 AND kind = ?2").bind(await sha256hex(raw), kind).first();
  if (!t || t.used || Date.parse(t.expires) < Date.now()) return null;
  return t;
}
async function sendVerify(env, u, L) {
  if (!u.email || u.email_verified || !mailProvider(env)) return false;
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM mail_log WHERE status = 'sent' AND created >= ?1").bind(today()).first()).n >= LIMITS.mail_day - 5) return false;
  const raw = await newToken(env, u.id, "verify", u.email, 3 * 864e5);
  return sendMail(env, u.email, "verify", mailTpl(L || u.lang || "ar", "verify", u.first_name || u.name, `${SITE}/api/auth/verify?t=${raw}`));
}
async function userSession(env, req) {
  const c = cookies(req).dds; if (!c) return null;
  const [exp, uid, s] = c.split(".");
  if (!exp || !s || !safeEq(await hmac(env.SECRET, `user:${exp}:${uid}`), s) || +exp < Date.now()) return null;
  const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?1").bind(+uid).first();
  if (!u || u.status === "blocked" || u.status === "archived" || u.role === "trainer" || u.role === "admin") return null;
  // a session started before the last password change is no longer valid (issued = exp - 180 days)
  if (u.pw_changed && +exp - 180 * 864e5 < Date.parse(u.pw_changed) - 2000) return null;
  return u;
}
async function userCookie(env, uid) {
  const exp = Date.now() + 180 * 864e5;
  return `dds=${exp}.${uid}.${await hmac(env.SECRET, `user:${exp}:${uid}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${180 * 86400}`;
}
const PROFILE = ["first_name", "last_name", "birth_date", "birth_place", "country", "city"];
const pub = (u) => ({ id: u.id, name: u.name, email: u.email, email_verified: !!u.email_verified, phone: u.phone, status: u.status, role: u.role, lang: u.lang, lic_key: u.status === "active" ? u.lic_key : null, ...Object.fromEntries(PROFILE.map((k) => [k, u[k] || ""])), complete: u.role === "preview" || !!(u.phone && u.first_name && u.last_name && u.birth_date && u.country), basics: u.role === "preview" || !!(u.phone && u.first_name && u.last_name) });
const cleanDate = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "");
const profileVals = (b) => ({ first_name: str(b.first_name, 50), last_name: str(b.last_name, 50), birth_date: cleanDate(b.birth_date), birth_place: str(b.birth_place, 60), country: str(b.country, 60), city: str(b.city, 60) });
async function hashPw(pw) { const salt = crypto.randomUUID(); return salt + ":" + (await pbkdf2(pw, salt)); }
async function checkPw(pw, stored) { if (!stored) return false; const [salt, h] = stored.split(":"); return safeEq(await pbkdf2(pw, salt), h); }
const normPhone = (v) => str(v, 30).replace(/[^\d+]/g, "");
const normEmail = (v) => str(v, 120).toLowerCase();
async function addPoints(env, uid, pts, reason) { await env.DB.prepare("INSERT INTO points (user_id, created, pts, reason) SELECT ?1,?2,?3,?4 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1 AND role = 'student')").bind(uid, now(), pts, reason).run(); }
// ---------- entitlements: the one place that says who may open which learning content ----------
// all   : admin/staff session or the admin's preview account – everything
// paid  : active student with an active enrolment – the levels of that enrolment (+ features of every paid package: job German)
// trial : signed-in visitor (or placement-test visitor with the trial cookie) inside the free-trial window – only the
//         A1.1 sample (content/learn/trial.json) and book A1.1 (band 1)
// The same answer drives the content gate (end of this file), /api/me (the app), the videos list and the books licence.
const TRIAL_BAND = 1;
async function trialOf(env, u) {
  const r = await env.DB.prepare("SELECT id, trial_until FROM leads WHERE (user_id = ?1 OR phone = ?2) AND trial_until IS NOT NULL ORDER BY id LIMIT 1").bind(u.id, u.phone || "-").first();
  return r ? { id: r.id, exp: Date.parse(r.trial_until) } : null;
}
async function entitlements(env, req, u) {
  if (u === undefined) { if (await adminSession(env, req).catch(() => null)) return { all: true, paid: true, trial: false, levels: LEVELS.slice() }; u = await userSession(env, req); }
  if (u && u.role === "preview") return { all: true, paid: true, trial: false, levels: LEVELS.slice() };
  if (u && u.status === "active") { const e = await enrollment(env, u.id); if (e) { let lv = []; try { lv = JSON.parse(e.levels).filter((l) => LEVELS.includes(l)); } catch {}
    const ended = await subEnded(env, e); if (ended) return { all: false, paid: false, trial: false, levels: [], expired: e.end, was: lv };   // nothing is deleted: renewing opens the same account again
    // past the end date but inside the grace days: still open, and the app says clearly until when (audit #98)
    const grace = e.end && Date.parse(e.end) < Date.now() ? await graceEnd(env, e) : null;
    return { all: false, paid: true, trial: false, levels: lv, until: e.end || null, ...(grace ? { grace } : {}) }; } }
  const t = (u && (await trialOf(env, u))) || (await trialPass(env, req));
  if (t && t.exp > Date.now()) return { all: false, paid: false, trial: true, levels: [], until: t.exp };
  return { all: false, paid: false, trial: false, levels: [], used: !!t };
}
// has the subscription run out? (end date + grace days passed and the team has not switched the rule off). The setting
// is read only for subscriptions past their end date, so active students cost no extra query.
async function subEnded(env, e) {
  if (!e || !e.end || !(Date.parse(e.end) < Date.now())) return false;
  let a = DEFAULT_SETTINGS.access; try { const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'access'").first(); if (r) a = { ...a, ...JSON.parse(r.value) }; } catch {}
  return a.enforce_end !== false && Date.parse(e.end) + Math.max(0, int(a.grace_days, 7)) * 864e5 < Date.now();
}
// the last day of access of a subscription past its end date (end + grace days), or null if the team switched the rule off
async function graceEnd(env, e) {
  let a = DEFAULT_SETTINGS.access; try { const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'access'").first(); if (r) a = { ...a, ...JSON.parse(r.value) }; } catch {}
  return a.enforce_end === false ? null : new Date(Date.parse(e.end) + Math.max(0, int(a.grace_days, 7)) * 864e5).toISOString();
}
// may this request read a content bucket (public/learn/lv/<bucket>/…)?
function mayRead(E, bucket) {
  if (!E) return false; if (E.all) return true;
  if (bucket === "teaser") return true;   // titles only (no content): the locked preview for the trial
  if (bucket === "common" || bucket === "trial") return E.paid || E.trial;
  if (bucket === "paid") return E.paid;
  return E.levels.includes(bucket);
}
async function enrollment(env, uid) { return env.DB.prepare("SELECT * FROM enrollments WHERE user_id = ?1 AND status = 'active' ORDER BY id DESC LIMIT 1").bind(uid).first(); }
// Homework: week, skill (lesen/hoeren/schreiben/sprechen/pruefung), model answer (shown after handing in), link to the
// exercise in the app (ref), required (counts for the level exam; practice items do not) and src ('plan' = weekly plan).
let hwReady = false;
async function hwTables(env) {
  if (hwReady) return;
  for (const c of ["week INTEGER", "skill TEXT", "model TEXT", "ref TEXT", "required INTEGER DEFAULT 1", "src TEXT"]) await env.DB.prepare(`ALTER TABLE assignments ADD COLUMN ${c}`).run().catch(() => {});
  await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS asg_plan ON assignments(level, ref) WHERE src = 'plan'").run().catch(() => {});
  hwReady = true;
}
// the weekly plan (public/learn/hwplan.json, built by tools/hw_plan.py from the platform's own content) is added once per
// level; items the team switched off stay off, edited ones keep the team's text (INSERT OR IGNORE on level + ref)
async function hwPlan(env, level) {
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM assignments WHERE level = ?1 AND src = 'plan'").bind(level).first()).n) return;
  const r = await env.ASSETS.fetch(new Request("https://assets.local/learn/hwplan.json")).catch(() => null); if (!r || !r.ok) return;
  const plan = ((await r.json().catch(() => ({})))[level]) || []; if (!plan.length) return;
  await env.DB.batch(plan.map((a, i) => env.DB.prepare("INSERT OR IGNORE INTO assignments (level, sort, title, task, kind, due_days, week, skill, model, ref, required, src) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,'plan')")
    .bind(level, 100 + i, a.title, a.task, a.kind || "both", 7 * a.week, a.week, a.skill, a.model || null, JSON.stringify(a.ref), a.required ? 1 : 0)));
}
async function assignmentsFor(env, level) {
  await hwTables(env);
  let r = (await env.DB.prepare("SELECT * FROM assignments WHERE level = ?1 AND active = 1 ORDER BY sort, id").bind(level).all()).results || [];
  if (!r.length && DEFAULT_ASSIGNMENTS[level]) {
    await env.DB.batch(DEFAULT_ASSIGNMENTS[level].map(([t, task], i) => env.DB.prepare("INSERT INTO assignments (level, sort, title, task, kind, due_days) VALUES (?1,?2,?3,?4,'both',?5)").bind(level, i, t, task, 7 * (i + 1))));
    r = [];
  }
  if (!r.some((a) => a.src === "plan")) { await hwPlan(env, level).catch(() => {}); r = []; }
  if (!r.length) r = (await env.DB.prepare("SELECT * FROM assignments WHERE level = ?1 AND active = 1 ORDER BY sort, id").bind(level).all()).results || [];
  // the team's own assignments without a week: the week follows from the deadline
  return r.map((a) => ({ ...a, week: a.week || Math.max(1, Math.ceil((a.due_days || 7) / 7)), required: a.required === 0 ? 0 : 1 }));
}
const LIC_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newLicKey() { const b = crypto.getRandomValues(new Uint8Array(16)); let s = ""; for (const x of b) s += LIC_ALPHA[x % LIC_ALPHA.length]; return s.replace(/(.{4})(?=.)/g, "$1-"); }
// Creates (or updates) the book licence in the books platform's licence store (new keys only; existing customer keys are never touched).
async function grantBooks(env, u, levels, end, maxDevices = 3) {
  if (!env.LIC) return null;
  const books = [...new Set(levels.flatMap((l) => BANDS[l] || []))];
  if (u.lic_key) {
    const v = await env.LIC.get("lic:" + u.lic_key); const lic = v ? JSON.parse(v) : null;
    // the key opens exactly the books of the levels the student has now (never a union of past grants)
    if (lic && String(lic.note || "").startsWith("dabei:")) { lic.books = books; lic.maxDevices = Math.max(lic.maxDevices || 3, maxDevices); lic.expires = end || lic.expires; lic.active = true; await env.LIC.put("lic:" + lic.key, JSON.stringify(lic)); return lic.key; }
  }
  let key; for (let i = 0; i < 5; i++) { key = newLicKey(); if (!(await env.LIC.get("lic:" + key))) break; }
  const lic = { key, name: u.name.slice(0, 80), email: (u.email || "").slice(0, 120), note: `dabei:user:${u.id}`, books, maxDevices, expires: end || null, active: true, created: now(), devices: [] };
  await env.LIC.put("lic:" + key, JSON.stringify(lic));
  return key;
}
async function grantTrialBook(env, u, exp) {
  let key; for (let i = 0; i < 5; i++) { key = newLicKey(); if (!(await env.LIC.get("lic:" + key))) break; }
  const lic = { key, name: String(u.name || "").slice(0, 80), email: (u.email || "").slice(0, 120), note: `dabei:user:${u.id}:trial`, books: [TRIAL_BAND], maxDevices: 2, expires: new Date(exp).toISOString(), active: true, created: now(), devices: [] };
  await env.LIC.put("lic:" + key, JSON.stringify(lic));
  return key;
}
// enrol a student: ends the running enrolment, opens the levels' books on the same key, activates the account
async function enrollUser(env, u, b) {
  const DB = env.DB, levels = (b.levels || []).filter((l) => LEVELS.includes(l)); if (!levels.length) return { ok: false, error: "اختار مستوى" };
  if (b.trainer_id && !(await DB.prepare("SELECT id FROM users WHERE id = ?1 AND role = 'trainer' AND status = 'active'").bind(int(b.trainer_id)).first())) return { ok: false, error: "الترينر اللي اخترته موقوف. اختار ترينر شغال." };
  const start = b.start ? new Date(b.start).toISOString() : now(), end = new Date(Date.parse(start) + Math.max(1, int(b.months, 3)) * 30 * 864e5).toISOString();
  await DB.prepare("UPDATE enrollments SET status = 'ended' WHERE user_id = ?1 AND status = 'active'").bind(u.id).run();
  await DB.prepare("INSERT INTO enrollments (user_id, created, package, levels, current_level, start, end, sessions_total) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)").bind(u.id, now(), str(b.package, 40), JSON.stringify(levels), levels[0], start, end, int(b.sessions, 12)).run();
  let lic = u.lic_key; try { lic = await grantBooks(env, u, levels, end); } catch {}
  const tr = "trainer_id" in b ? (b.trainer_id ? int(b.trainer_id) : null) : u.trainer_id || null;
  await DB.prepare("UPDATE users SET status = 'active', trainer_id = ?2, lic_key = ?3 WHERE id = ?1").bind(u.id, tr, lic).run();
  return { ok: true, lic_key: lic, levels, end };
}
// what must be in place before selling (shown at the top of the admin overview)
async function readiness(env) {
  const DB = env.DB, q = async (sql, ...a) => ((await DB.prepare(sql).bind(...a).first()) || {}).n || 0, s = await getSettings(env), nowIso = now(), out = [];
  const trainers = await q("SELECT COUNT(*) n FROM users WHERE role = 'trainer' AND status = 'active'");
  if (!trainers) out.push({ level: "bad", text: "مفيش ولا ترينر متسجل. باقات «Pro + Trainer» والسيشنز وتصحيح الترينر بتعتمد عليه: ضيف ترينر من «الترينرز» قبل ما تبيعها." });
  const noTrainer = await q("SELECT COUNT(*) n FROM users WHERE role = 'student' AND status = 'active' AND (trainer_id IS NULL OR trainer_id NOT IN (SELECT id FROM users WHERE role = 'trainer' AND status = 'active'))");
  if (noTrainer) out.push({ level: "warn", text: `${noTrainer} طالب مفعّل من غير ترينر. اختار لهم ترينر من «الطلاب».` });
  { const S = await shopSettings(env);
    if (S.active !== false && !S.instapay.handle && !S.instapay.phone && !S.instapay.link) out.push({ level: "warn", text: "متجر كتب الـ PDF: بيانات InstaPay لسه فاضية، فالعميل هيدفع عن طريق واتساب بس. اكتبها من «متجر كتب PDF ← الدفع والتواصل»." });
    const pend = await shopTables(DB).then(() => q("SELECT COUNT(*) n FROM shop_orders WHERE status = 'review'")).catch(() => 0);
    if (pend) out.push({ level: "warn", text: `${pend} طلب كتب PDF مستني مراجعة الإيصال والتفعيل (من «متجر كتب PDF»).` }); }
  if (!(s.signature || {}).img) out.push({ level: "bad", text: "مفيش توقيع إلكتروني مرفوع. شهادات اختبار المستوى مش هتطلع لحد ما ترفعه من «التوقيع على الشهادات»." });
  const consult = await q("SELECT COUNT(*) n FROM slots WHERE kind = 'consult' AND starts_at > ?1 AND booked < capacity", nowIso);
  if (!consult) out.push({ level: "warn", text: "مفيش مواعيد فاضية لمكالمة التعارف المجانية. الزوار بيشوفوا «مفيش مواعيد». ضيف مواعيد من «المواعيد والحجوزات»." });
  const groups = await q("SELECT COUNT(*) n FROM slots WHERE kind <> 'consult' AND starts_at > ?1", nowIso);
  if (!groups) out.push({ level: "warn", text: "مفيش سيشنز كلام جاية. الطلاب المشتركين مش هيلاقوا يحجزوا. ضيف سيشنز من «سيشن الكلام»." });
  if (s.flash && s.flash.active && !s.flash.ends_at) out.push({ level: "info", text: "عرض الافتتاح شغال من غير تاريخ انتهاء، فمفيش عدّاد تنازلي. حط تاريخ من «نصوص وإعدادات الموقع» لو عايز عدّاد." });
  if (!mailProvider(env)) out.push({ level: "info", text: "الإيميلات مش متفعّلة: تأكيد الإيميل واسترجاع الباسورد الأوتوماتيك مستنيين مفتاح خدمة الإيميل. لحد ما يتفعّل، استرجاع الباسورد بيتم من الدعم على واتساب." });
  else { const f = await q("SELECT COUNT(*) n FROM mail_log WHERE status = 'failed' AND created > ?1", new Date(Date.now() - 864e5).toISOString()); if (f) out.push({ level: "warn", text: `${f} إيميل فشل إرساله آخر 24 ساعة. راجع إعدادات خدمة الإيميل.` }); }
  if (!out.length) out.push({ level: "ok", text: "كل حاجة جاهزة للبيع ✓" });
  return out;
}
// Single sign-on into the books (books.dabeideutsch.com): both Workers share the LIC store, where one random signing key
// lives under "sso:secret" (a new key, created once by this site; the books Worker only reads it).
let SSO_K = null;
async function ssoSecret(env) {
  if (SSO_K && SSO_K.t > Date.now() - 6e5) return SSO_K.v;
  let v = await env.LIC.get("sso:secret");
  if (!v) { v = b64u(crypto.getRandomValues(new Uint8Array(32))); await env.LIC.put("sso:secret", v); }
  SSO_K = { t: Date.now(), v }; return v;
}
// the token is encrypted (AES-GCM, key derived from the shared secret): an old link never shows the licence key
async function ssoToken(env, key, name) {
  const k = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("sso-aes:" + await ssoSecret(env))), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify({ k: key, n: String(name || "").slice(0, 40), e: Date.now() + 120e3 })));
  return b64u(iv) + "." + b64u(ct);
}
// pause/block on the platform locks the book key too (only keys this platform created)
async function setBooksActive(env, key, active) {
  if (!env.LIC || !key) return;
  const v = await env.LIC.get("lic:" + key); const lic = v ? JSON.parse(v) : null;
  if (!lic || !String(lic.note || "").startsWith("dabei:") || lic.active === active) return;
  lic.active = active; await env.LIC.put("lic:" + key, JSON.stringify(lic));
}
async function examStatus(env, uid, level) {
  const as = (await assignmentsFor(env, level)).filter((a) => a.required);
  const done = (await env.DB.prepare("SELECT DISTINCT assignment_id FROM submissions WHERE user_id = ?1 AND status <> 'redo'").bind(uid).all()).results.map((x) => x.assignment_id);
  const open = as.filter((a) => !done.includes(a.id)).length;
  const last = await env.DB.prepare("SELECT * FROM exams WHERE user_id = ?1 AND level = ?2 ORDER BY id DESC LIMIT 1").bind(uid, level).first();
  const pending = !!(last && last.passed === 2), passed = !!(last && last.passed === 1);
  const wait = last && last.passed === 0 ? Math.max(0, Date.parse(last.created) + 3 * 864e5 - Date.now()) : 0;
  return { open, total: as.length, eligible: open === 0 && !wait && !pending && !passed, passed, pending, wait_ms: wait, last_score: last && !pending ? last.score : null };
}
const examPassed = (detail) => { const v = Object.values(detail); return Math.round(v.reduce((x, y) => x + y, 0) / v.length) >= 60 && v.every((x) => x >= 40) ? 1 : 0; };
async function passExam(env, u, enr, lv, score, detail) {
  const DB = env.DB, cert = certId(lv);
  const pts = Object.fromEntries(Object.entries(detail).map(([k, v]) => [k, Math.round(v * 25) / 100]));
  await DB.prepare("INSERT INTO certificates (id, user_id, level, name, score, issued, type, detail, first_name, last_name, birth_date, birth_place) VALUES (?1,?2,?3,?4,?5,?6,'exam',?7,?8,?9,?10,?11)").bind(cert, u.id, lv, u.name, score, now(), JSON.stringify({ points: pts, exam_date: now(), place: "Online" }), u.first_name || u.name.split(" ")[0], u.last_name || u.name.split(" ").slice(1).join(" "), u.birth_date || null, u.birth_place || null).run();
  await addPoints(env, u.id, PTS.exam, "exam " + lv);
  if (enr) { const lvls = JSON.parse(enr.levels), nxt = lvls[lvls.indexOf(lv) + 1]; if (nxt && enr.current_level === lv) await DB.prepare("UPDATE enrollments SET current_level = ?2 WHERE id = ?1").bind(enr.id, nxt).run(); }
  return cert;
}
function examPublic(level) {
  const E = EXAM[level];
  return { level, grammar: E.g.map(([q, o]) => ({ q, o })), reading: { text: E.r.text, items: E.r.items.map(([q, o]) => ({ q, o })) }, listening: E.h.map((c) => ({ lines: c.lines, items: c.items.map(([q, o]) => ({ q, o })) })), writing: E.w, speaking: E.s };
}
// 10 random characters (about 49 bits): certificate links cannot be guessed
function certId(level) { const b = crypto.getRandomValues(new Uint8Array(10)); let s = ""; for (const x of b) s += LIC_ALPHA[x % LIC_ALPHA.length]; return `DD-${level}-${s.slice(0, 5)}-${s.slice(5)}`; }

async function studentApi(req, env, p, ctx) {
  const ip = req.headers.get("CF-Connecting-IP") || "0", Mth = req.method, DB = env.DB;
  if (p === "/api/cert" && Mth === "GET") {
    const id = (new URL(req.url).searchParams.get("id") || "").toUpperCase().slice(0, 30);
    const c = await DB.prepare("SELECT id, level, name, score, issued, type, detail, first_name, last_name, birth_date, birth_place FROM certificates WHERE id = ?1").bind(id).first();
    if (!c) return json({ ok: false }, 404);
    // public verification: only what proves the certificate (no birth data, no detail)
    if (new URL(req.url).searchParams.get("brief")) return json({ ok: true, cert: { id: c.id, level: c.level, name: c.name, score: c.score, issued: c.issued, type: c.type } });
    if (await limited(env, "cert:" + ip, 120, 3600)) return json({ ok: false }, 429);
    const sg = (await getSettings(env)).signature || {};
    return json({ ok: true, cert: { ...c, detail: c.detail ? JSON.parse(c.detail) : null }, signature: { img: sg.img || "", name: sg.name || "", title: sg.title || "" } });
  }
  // ----- auth -----
  if (p === "/api/auth/register" && Mth === "POST") {
    if (await limited(env, "reg:" + ip, 40, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 5000);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: msg(req, "ts") }, 403);
    const pv = profileVals(b), name = str(b.name, 80) || `${pv.first_name} ${pv.last_name}`.trim(), phone = normPhone(b.phone), email = normEmail(b.email), pw = String(b.password || "");
    if (name.length < 2 || phone.length < 8 || pw.length < 8 || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) return json({ ok: false, error: Mfor(req, b).reg }, 400);
    const exists = await DB.prepare("SELECT id FROM users WHERE phone = ?1 OR (email <> '' AND email = ?2)").bind(phone, email || "-").first();
    if (exists) return json({ ok: false, error: Mfor(req, b).exists }, 409);
    const r = await DB.prepare("INSERT INTO users (created, name, phone, email, pass, lang, first_name, last_name, birth_date, birth_place, country, city) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12) RETURNING id").bind(now(), name, phone, email || null, await hashPw(pw), lang(b.lang), pv.first_name || name.split(" ")[0], pv.last_name || name.split(" ").slice(1).join(" "), pv.birth_date || null, pv.birth_place || null, pv.country || null, pv.city || null).first();
    if (email) ctx.waitUntil(sendVerify(env, { id: r.id, email, email_verified: 0, first_name: pv.first_name, name, lang: lang(b.lang) }, lang(b.lang)).catch(() => {}));
    return json({ ok: true }, 200, { "Set-Cookie": await userCookie(env, r.id) });
  }
  // ----- email: confirm address, forgot / reset password -----
  if (p === "/api/auth/verify" && Mth === "GET") {
    const t = await useToken(env, new URL(req.url).searchParams.get("t"), "verify");
    if (!t) return Response.redirect(SITE + "/account/?verify=failed", 302);
    await DB.prepare("UPDATE email_tokens SET used = ?2 WHERE hash = ?1").bind(t.hash, now()).run();
    await DB.prepare("UPDATE users SET email_verified = 1 WHERE id = ?1 AND email = ?2").bind(t.user_id, t.email).run();
    return Response.redirect(SITE + "/app/?verified=1", 302);
  }
  if (p === "/api/auth/forgot" && Mth === "POST") {
    if (await limited(env, "fg:" + ip, 10, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 2000), id = str(b.login, 120);
    if (!(await turnstileOk(env, b.ts, ip))) return json({ ok: false, error: msg(req, "ts") }, 403);
    if (!mailProvider(env)) return json({ ok: false, code: "nomail" }, 503);
    const u = id ? await DB.prepare("SELECT * FROM users WHERE role = 'student' AND (phone = ?1 OR email = ?2)").bind(normPhone(id), normEmail(id)).first() : null;
    // same answer whether or not the account exists (nobody can probe for accounts)
    if (u && u.email && !(await limited(env, "fgu:" + u.id, 3, 3600))) {
      const raw = await newToken(env, u.id, "reset", u.email, 36e5);
      ctx.waitUntil(sendMail(env, u.email, "reset", mailTpl(lang(b.lang) || u.lang, "reset", u.first_name || u.name, `${SITE}/account/reset/?t=${raw}`)));
    }
    return json({ ok: true });
  }
  if (p === "/api/auth/reset" && Mth === "POST") {
    if (await limited(env, "rs:" + ip, 20, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 2000), pw = String(b.password || "");
    if (pw.length < 8) return json({ ok: false, error: Mfor(req, b).reg }, 400);
    const t = await useToken(env, b.t, "reset");
    if (!t) return json({ ok: false, code: "expired" }, 400);
    await DB.prepare("UPDATE email_tokens SET used = ?2 WHERE user_id = ?1 AND kind = 'reset' AND used IS NULL").bind(t.user_id, now()).run();
    const changed = now();
    await DB.prepare("UPDATE users SET pass = ?2, pw_changed = ?3, email_verified = CASE WHEN email = ?4 THEN 1 ELSE email_verified END WHERE id = ?1").bind(t.user_id, await hashPw(pw), changed, t.email).run();
    return json({ ok: true }, 200, { "Set-Cookie": await userCookie(env, t.user_id) });
  }
  if (p === "/api/auth/login" && Mth === "POST") {
    if (await limited(env, "login:" + ip, 40, 900)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 3000), id = str(b.login, 120);
    const u = await DB.prepare("SELECT * FROM users WHERE role = 'student' AND (phone = ?1 OR email = ?2)").bind(normPhone(id), normEmail(id)).first();
    if (!u || !(await checkPw(String(b.password || ""), u.pass))) return json({ ok: false, error: b.lang ? Mfor(req, b).badlogin : msg(req, "badlogin") }, 403);
    return json({ ok: true }, 200, { "Set-Cookie": await userCookie(env, u.id) });
  }
  if (p === "/api/auth/google" && Mth === "POST") {
    if (!env.GOOGLE_CLIENT_ID) return json({ ok: false }, 503);
    const b = await body(req, 5000);
    const t = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(String(b.credential || ""))).then((r) => r.json()).catch(() => ({}));
    if (t.aud !== env.GOOGLE_CLIENT_ID || !t.sub || String(t.email_verified) !== "true") return json({ ok: false, error: b.lang ? Mfor(req, b).badlogin : msg(req, "badlogin") }, 403);
    let u = await DB.prepare("SELECT * FROM users WHERE google_sub = ?1 OR (email <> '' AND email = ?2)").bind(t.sub, normEmail(t.email)).first();
    if (!u) u = await DB.prepare("INSERT INTO users (created, name, email, google_sub, lang, first_name, last_name) VALUES (?1,?2,?3,?4,?5,?6,?7) RETURNING *").bind(now(), str(t.name || t.email, 80), normEmail(t.email), t.sub, lang(b.lang), str(t.given_name, 50) || null, str(t.family_name, 50) || null).first();
    else if (!u.google_sub) await DB.prepare("UPDATE users SET google_sub = ?2 WHERE id = ?1").bind(u.id, t.sub).run();
    await DB.prepare("UPDATE users SET email_verified = 1 WHERE id = ?1 AND email = ?2").bind(u.id, normEmail(t.email)).run();  // Google already verified it
    return json({ ok: true, needPhone: !u.phone }, 200, { "Set-Cookie": await userCookie(env, u.id) });
  }
  if (p === "/api/auth/logout") return json({ ok: true }, 200, { "Set-Cookie": "dds=; Path=/; Max-Age=0" });

  const u = await userSession(env, req);
  if (!u && p === "/api/me/books") return new Response(null, { status: 302, headers: { Location: "/account/?next=/api/me/books", "Cache-Control": "no-store" } });
  if (!u) return json({ ok: false, error: "login" }, 401);
  if (!u.last_seen || Date.parse(u.last_seen) < Date.now() - 36e5) await DB.prepare("UPDATE users SET last_seen = ?2 WHERE id = ?1").bind(u.id, now()).run();
  const enr = await enrollment(env, u.id);
  const level = enr ? enr.current_level || JSON.parse(enr.levels)[0] : null;
  const isPreview = u.role === "preview";
  // a preview account can open the exam of any level at any time (nothing is saved, no certificate)
  const exStatus = async (lv) => { const st = await examStatus(env, u.id, lv); return isPreview ? { ...st, eligible: true, open: 0, wait_ms: 0, pending: false, passed: false, last_score: null } : st; };
  if (p === "/api/me/preview-level" && Mth === "POST") {
    if (!isPreview || !enr) return json({ ok: false }, 403);
    const lv = (await body(req, 200)).level; if (!LEVELS.includes(lv)) return json({ ok: false }, 400);
    await DB.prepare("UPDATE enrollments SET current_level = ?2 WHERE id = ?1").bind(enr.id, lv).run(); return json({ ok: true });
  }

  if (p.startsWith("/api/me/arcade")) { const r = await arcadeApi(req, env, p, Mth, u); if (r) return r; }
  // the free trial (A1.1 sample + book A1.1), once per account/phone; the window comes from settings «trial.hours»
  if (p === "/api/me/trial" && Mth === "POST") {
    const r = await startTrial(env, req, u);
    if (r.used) return json({ ok: false, error: msg(req, "trialUsed"), ent: r.ent }, 409);
    return json({ ok: true, ent: r.ent }, 200, r.cookie ? { "Set-Cookie": r.cookie } : {});
  }
  // one click from the student area into the books: a signed 2-minute link, the books site registers the device itself
  if (p === "/api/me/books" && Mth === "GET") {
    const base = String(((await getSettings(env)).links || {}).books || "https://books.dabeideutsch.com/").replace(/\/?$/, "/");
    const to = /^\/(a1|a2|b1|b2|kompass\/(a1|a2|b1|b2)|band\d{1,3}\/(#k\d{1,3}|\?review=1)?)?$/.test(new URL(req.url).searchParams.get("to") || "") ? new URL(req.url).searchParams.get("to") : "/";
    const go = (loc) => new Response(null, { status: 302, headers: { Location: loc, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
    const E = await entitlements(env, req, u);
    if (!u.lic_key || !(E.paid || E.trial) || !env.LIC) return go(base.replace(/\/$/, "") + to);
    return go(base + "sso?t=" + encodeURIComponent(await ssoToken(env, u.lic_key, u.name)) + "&to=" + encodeURIComponent(to));
  }
  // «continue where you left off»: the books save their progress per licence key (table book_progress, written by the books site)
  if (p === "/api/me/videos" && Mth === "GET") {
    const { topics } = await videoList(env, req), E = await entitlements(env, req, u);
    const TV = E.trial ? new Set((await env.ASSETS.fetch(new Request(new URL("/learn/lv/trial/videos.json", req.url))).then((r) => r.json()).catch(() => ({ topics: [] }))).topics.map((t) => t.id)) : null;
    const ok = (t) => E.all || E.levels.includes(t.level) || (TV && TV.has(t.id));
    return json({ ok: true, topics: topics.filter(ok).map(({ def, ...t }) => t) }, 200, { "Cache-Control": "private, max-age=120" });
  }
  if (p === "/api/me/continue" && Mth === "GET") {
    if (!u.lic_key || u.status !== "active") return json({ ok: true, items: [] });
    const k = String(u.lic_key).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
    const rows = (await DB.prepare("SELECT band, data, updated FROM book_progress WHERE lic_key = ?1 AND band > 0 ORDER BY updated DESC LIMIT 4").bind(k).all().catch(() => ({ results: [] }))).results || [];
    const items = rows.map((r) => { let d = {}; try { d = JSON.parse(r.data) || {}; } catch {}
      const op = d.opened || {}, done = d.done || {}, kaps = Object.keys(op).sort((a, b) => op[b] - op[a]);
      const kap = kaps.find((x) => !done[x]) || kaps[0] || null;
      return { band: r.band, kap: kap ? +kap : null, done: Object.keys(done).filter((x) => done[x]).length, opened: kaps.length, updated: r.updated };
    }).filter((x) => x.kap);
    return json({ ok: true, items }, 200, { "Cache-Control": "no-store" });
  }
  // learning area: progress follows the student to every device; the trainer sees a summary
  if (p === "/api/me/learn" && Mth === "GET") {
    await learnTable(DB);
    const r = await DB.prepare("SELECT data, updated FROM learn_progress WHERE user_id = ?1").bind(u.id).first();
    let d = {}; try { d = r ? JSON.parse(r.data) : {}; } catch {}
    return json({ ok: true, data: d, updated: r ? r.updated : 0 }, 200, { "Cache-Control": "no-store" });
  }
  if (p === "/api/me/learn" && Mth === "POST") {
    let d; try { d = (await body(req, 120000)).data; } catch { return json({ ok: false, error: "too large" }, 413); }
    if (!d || typeof d !== "object" || Array.isArray(d)) return json({ ok: false }, 400);
    const keep = {}; for (const k of ["read", "test", "write", "fun", "words", "days", "srs", "dict", "speak", "hear", "beruf", "goal", "gram", "voc", "mock"]) if (d[k] != null) keep[k] = d[k];
    const txt = JSON.stringify(keep); if (txt.length > 100000) return json({ ok: false, error: "too large" }, 413);
    await learnTable(DB);
    const t = Date.now();
    await DB.prepare("INSERT INTO learn_progress (user_id, data, summary, updated) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, summary = excluded.summary, updated = excluded.updated").bind(u.id, txt, JSON.stringify(learnSummary(keep)), t).run();
    return json({ ok: true, updated: t });
  }
  // my word bank (saved in the books, band 0 of book_progress): how many words, how many due for review now
  if (p === "/api/me/words" && Mth === "GET") {
    if (!u.lic_key || u.status !== "active") return json({ ok: true, total: 0, due: 0, learned: 0 });
    const k = String(u.lic_key).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/(.{4})(?=.)/g, "$1-");
    const r = await DB.prepare("SELECT data FROM book_progress WHERE lic_key = ?1 AND band = 0").bind(k).first().catch(() => null);
    let w = {}; try { w = (r && JSON.parse(r.data).w) || {}; } catch {}
    const live = Object.values(w).filter((o) => o && !o.x && o.de), n = Date.now();
    const last = live.reduce((m, o) => ((o.u || 0) > (m.u || 0) ? o : m), {});
    return json({ ok: true, total: live.length, due: live.filter((o) => (o.due || 0) <= n).length, learned: live.filter((o) => (o.box || 0) >= 5).length, band: last.b || null }, 200, { "Cache-Control": "no-store" });
  }
  if (p === "/api/me" && Mth === "GET") {
    const q = (sql, ...a) => DB.prepare(sql).bind(...a).first();
    const pts = (await q("SELECT COALESCE(SUM(pts),0) n FROM points WHERE user_id = ?1", u.id)).n;
    const month = new Date().toISOString().slice(0, 7);
    const rank = (await q("SELECT COUNT(*)+1 n FROM (SELECT user_id, SUM(pts) s FROM points WHERE created >= ?1 GROUP BY user_id) WHERE s > (SELECT COALESCE(SUM(pts),0) FROM points WHERE user_id = ?2 AND created >= ?1)", month, u.id)).n;
    const certs = (await DB.prepare("SELECT * FROM certificates WHERE user_id = ?1 ORDER BY issued").bind(u.id).all()).results;
    const trainer = u.trainer_id ? await q("SELECT name, phone FROM users WHERE id = ?1 AND role = 'trainer' AND status = 'active'", u.trainer_id) : null;
    const unread = (await q("SELECT COUNT(*) n FROM messages WHERE user_id = ?1 AND sender <> 'student' AND seen = 0", u.id)).n;
    const used = enr ? (await q("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.user_id = ?1 AND s.kind = 'session' AND b.status = 'booked' AND s.starts_at >= ?2", u.id, enr.start)).n : 0;
    const next = (await q("SELECT s.* FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.user_id = ?1 AND b.status = 'booked' AND s.starts_at > ?2 ORDER BY s.starts_at LIMIT 1", u.id, now()));
    const ex = level ? await exStatus(level) : null;
    const streak = (await DB.prepare("SELECT DISTINCT substr(created,1,10) d FROM points WHERE user_id = ?1 ORDER BY d DESC LIMIT 60").bind(u.id).all()).results.map((x) => x.d);
    let st = 0; for (let i = 0; i < streak.length; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); if (streak.includes(d)) st++; else if (i > 0) break; }
    const pl = await q("SELECT id, created, level, review, final, cert_id FROM leads WHERE user_id = ?1 AND COALESCE(review, '') <> 'trial' ORDER BY id DESC LIMIT 1", u.id);
    const tr = await DB.prepare("SELECT trial_until FROM leads WHERE (user_id = ?1 OR phone = ?2) AND trial_until IS NOT NULL ORDER BY id LIMIT 1").bind(u.id, u.phone || "-").first();
    const ent = await entitlements(env, req, u);
    return json({ ok: true, ent, trial: tr ? Date.parse(tr.trial_until) : null, placement: pl ? { ...pl, final: pl.review === "released" && pl.final ? JSON.parse(pl.final) : null, level: pl.review === "released" ? pl.level : null } : null, user: pub(u), enrollment: enr ? { ...enr, levels: JSON.parse(enr.levels), sessions_used: used } : null, level, points: pts, rank, certificates: certs, trainer, unread, next_session: next, exam: ex, streak: st });
  }
  if (p === "/api/placement" && Mth === "POST") {
    if (u.role === "preview") return json({ ok: false, error: "ده وضع معاينة: الاختبار مش بيتسجل ولا بيروح للمراجعة. جرّبه بحساب طالب لو عاوز تشوف النتيجة." }, 400);
    if (await limited(env, "pl:" + u.id, 4, 86400)) return json({ ok: false, error: msg(req, "many") }, 429);
    // one result at a time: while the trainer reviews a result, a new test is not sent in on top of it (audit #87)
    if (await DB.prepare("SELECT id FROM leads WHERE user_id = ?1 AND review = 'pending' LIMIT 1").bind(u.id).first())
      return json({ ok: false, code: "pending", error: { ar: "نتيجتك اللي فاتت لسه عند الترينر للمراجعة. هتلاقي التقرير والشهادة في حسابك أول ما تتراجع، وبعدها تقدر تعيد الاختبار.", en: "Your last result is still with the trainer for review. The report and certificate appear in your account once it is reviewed; after that you can take the test again.", de: "Dein letztes Ergebnis wird gerade von der Trainerin geprüft. Bericht und Zertifikat erscheinen danach in deinem Konto; dann kannst du den Test wiederholen." }[lang(u.lang)] || "pending" }, 409);
    const b = await body(req, 60000), s0 = await getSettings(env), hours = +(s0.trial?.hours || 24);
    const prev = await DB.prepare("SELECT trial_until FROM leads WHERE (phone = ?1 OR user_id = ?2) AND trial_until IS NOT NULL ORDER BY id LIMIT 1").bind(u.phone || "-", u.id).first();
    const until = prev ? Date.parse(prev.trial_until) : Date.now() + hours * 3600e3, trial = until > Date.now() ? "active" : "used";
    const r = await DB.prepare("INSERT INTO leads (created, name, phone, email, goal, level, scores, detail, writing, speaking_key, package, trial_until, lang, user_id, review, country, city) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,'pending',?15,?16) RETURNING id")
      .bind(now(), u.name, u.phone, u.email, str(b.goal, 80), str(b.level, 10), JSON.stringify(b.scores || {}).slice(0, 4000), JSON.stringify({ ...(b.detail || {}), tasks: { w: str(b.task, 600), s: str(b.speak_task, 400) } }).slice(0, 20000),
        str(b.writing, 4000), /^tests\/[\w.-]+$/.test(b.speaking_key || "") ? b.speaking_key : null, str(b.package, 40), new Date(until).toISOString(), lang(b.lang), u.id, u.country, u.city).first();
    // AI pre-assessment for the reviewing trainer (runs after the response)
    const cfg = s0.ai;
    if (cfg.enabled && (await aiReady(env)) && ctx) ctx.waitUntil((async () => {
      const lead = await DB.prepare("SELECT * FROM leads WHERE id = ?1").bind(r.id).first(), out = {}, lv = lead.level || "A2";
      try { if (lead.writing && lead.writing.length > 10) out.writing = await assessWriting(env, cfg, "ar", str(b.task, 600), lv, lead.writing); } catch {}
      try { if (lead.speaking_key) { const o = await env.UPLOADS.get(lead.speaking_key); if (o) out.speaking = await assessSpeaking(env, cfg, "ar", str(b.speak_task, 400), lv, await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm")); } } catch {}
      if (Object.keys(out).length) await DB.prepare("UPDATE leads SET ai = ?2 WHERE id = ?1").bind(r.id, JSON.stringify(out).slice(0, 30000)).run();
    })());
    return json({ ok: true, id: r.id, trial, trial_until: until }, 200, trial === "active" ? { "Set-Cookie": await trialCookie(env, until, r.id) } : {});
  }
  if (p === "/api/me/placement") {
    const pl = await DB.prepare("SELECT * FROM leads WHERE user_id = ?1 AND COALESCE(review, '') <> 'trial' ORDER BY id DESC LIMIT 1").bind(u.id).first();
    if (!pl) return json({ ok: true, placement: null });
    if (pl.review !== "released") return json({ ok: true, placement: { id: pl.id, created: pl.created, review: pl.review } });
    return json({ ok: true, placement: { id: pl.id, created: pl.created, review: pl.review, level: pl.level, scores: JSON.parse(pl.scores || "{}"), detail: JSON.parse(pl.detail || "{}"), final: JSON.parse(pl.final || "{}"), ai: pl.ai ? JSON.parse(pl.ai) : null, cert_id: pl.cert_id, note: pl.note } });
  }
  if (p === "/api/me/profile" && Mth === "POST") {
    const b = await body(req, 3000), phone = normPhone(b.phone), L0 = u.lang || "ar";
    const CUR = { ar: "اكتب الباسورد الحالي صح عشان تغيّر الباسورد أو الإيميل.", en: "Enter your current password correctly to change your password or email.", de: "Gib dein aktuelles Passwort richtig ein, um Passwort oder E-Mail zu ändern." }[L0] || "";
    const BADMAIL = { ar: "الإيميل ده مش صحيح.", en: "This email address is not valid.", de: "Diese E-Mail-Adresse ist ungültig." }[L0] || "";
    let newCookie = null;
    const email = b.email !== undefined ? normEmail(b.email) : u.email || "", emailChanged = !!email && email !== (u.email || "");
    // changing the password or the email needs the current password (a stolen session alone can't take the account over);
    // an account made with Google has no password yet and sets its first one without it
    if ((b.password || emailChanged) && u.pass) {
      if (await limited(env, "cur:" + u.id, 10, 900)) return json({ ok: false, error: M[L0].many }, 429);   // no password guessing through this form
      if (!(await checkPw(String(b.current || ""), u.pass))) return json({ ok: false, error: CUR, code: "current" }, 403);
    }
    if (emailChanged) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: BADMAIL }, 400);
      if (await DB.prepare("SELECT id FROM users WHERE email = ?1 AND id <> ?2").bind(email, u.id).first()) return json({ ok: false, error: M[L0].exists }, 409);
    }
    if (b.password) { if (String(b.password).length < 8) return json({ ok: false, error: M[L0].reg }, 400); await DB.prepare("UPDATE users SET pass = ?2, pw_changed = ?3 WHERE id = ?1").bind(u.id, await hashPw(String(b.password)), now()).run(); newCookie = await userCookie(env, u.id); }
    if (emailChanged) { await DB.prepare("UPDATE users SET email = ?2, email_verified = 0 WHERE id = ?1").bind(u.id, email).run(); ctx.waitUntil(sendVerify(env, { ...u, email, email_verified: 0 }, L0).catch(() => {})); }
    if (phone && phone.length >= 8 && phone !== u.phone) { const ex = await DB.prepare("SELECT id FROM users WHERE phone = ?1 AND id <> ?2").bind(phone, u.id).first(); if (ex) return json({ ok: false, error: M[u.lang || "ar"].exists }, 409); await DB.prepare("UPDATE users SET phone = ?2 WHERE id = ?1").bind(u.id, phone).run(); }
    if (b.lang) await DB.prepare("UPDATE users SET lang = ?2 WHERE id = ?1").bind(u.id, lang(b.lang)).run();
    if (b.profile) { const pv = profileVals(b); if (!pv.first_name || !pv.last_name) return json({ ok: false, error: M[u.lang || "ar"].reg }, 400);
      await DB.prepare("UPDATE users SET first_name = ?2, last_name = ?3, birth_date = ?4, birth_place = ?5, country = ?6, city = ?7, name = ?8 WHERE id = ?1").bind(u.id, pv.first_name, pv.last_name, pv.birth_date || null, pv.birth_place || null, pv.country || null, pv.city || null, `${pv.first_name} ${pv.last_name}`).run(); }
    return json({ ok: true }, 200, newCookie ? { "Set-Cookie": newCookie } : {});
  }
  if (p === "/api/me/verify-email" && Mth === "POST") {
    if (!u.email || u.email_verified) return json({ ok: true, already: true });
    if (!mailProvider(env)) return json({ ok: false, code: "nomail" }, 503);
    if (await limited(env, "ve:" + u.id, 3, 3600)) return json({ ok: false, error: M[u.lang || "ar"].many }, 429);
    return json({ ok: await sendVerify(env, u, u.lang) });
  }
  if (p === "/api/me/leaderboard") {
    const month = new Date().toISOString().slice(0, 7);
    const r = (await DB.prepare("SELECT u.id, u.name, u.email, u.first_name, u.last_name, u.note, SUM(p.pts) s FROM points p JOIN users u ON u.id = p.user_id WHERE p.created >= ?1 AND u.role = 'student' GROUP BY u.id ORDER BY s DESC LIMIT 30").bind(month).all()).results;
    return json({ ok: true, top: r.filter((x) => x.id === u.id || !looksTest(x)).slice(0, 10).map((x) => ({ name: x.name.split(" ")[0] + (x.name.split(" ")[1] ? " " + x.name.split(" ")[1][0] + "." : ""), pts: x.s, me: x.id === u.id })) });
  }
  if (p === "/api/me/messages") {
    if (Mth === "POST") {
      if (await limited(env, "msg:" + u.id, 40, 86400)) return json({ ok: false, error: msg(req, "many") }, 429);
      const b2 = str((await body(req, 5000)).body, 2000); if (b2.length < 1) return json({ ok: false }, 400);
      await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'student',?3)").bind(u.id, now(), b2).run(); return json({ ok: true });
    }
    await DB.prepare("UPDATE messages SET seen = 1 WHERE user_id = ?1 AND sender <> 'student'").bind(u.id).run();
    return json({ ok: true, messages: (await DB.prepare("SELECT id, created, sender, body FROM messages WHERE user_id = ?1 ORDER BY id DESC LIMIT 100").bind(u.id).all()).results.reverse() });
  }
  if (!enr || u.status !== "active") return json({ ok: false, error: "inactive" }, 403);

  if (p === "/api/me/assignments") {
    const as = await assignmentsFor(env, level), start = Date.parse(enr.start);
    const subs = (await DB.prepare("SELECT * FROM submissions WHERE user_id = ?1 ORDER BY id").bind(u.id).all()).results;
    const week = Math.max(1, Math.floor((Date.now() - start) / (7 * 864e5)) + 1);
    const ref = (x) => { try { const r = JSON.parse(x || "null"); return Array.isArray(r) ? r : null; } catch { return null; } };
    return json({ ok: true, level, week, start: enr.start, items: as.map((a) => { const mine = subs.filter((x) => x.assignment_id === a.id), s = mine[mine.length - 1]; const due = new Date(start + a.due_days * 864e5).toISOString();
      const status = s ? (s.status === "redo" && Date.parse(due) < Date.now() ? "redo" : s.status) : Date.parse(due) < Date.now() ? "late" : "open";
      return { id: a.id, title: a.title, task: a.task, kind: a.kind, week: a.week, skill: a.skill || (a.kind === "audio" ? "sprechen" : "schreiben"), required: a.required, ref: ref(a.ref), due, status,
        model: s && s.status !== "redo" ? a.model || null : null, has_model: !!a.model,
        submission: s ? { ...s, ai: s.ai ? JSON.parse(s.ai) : null } : null,
        history: mine.slice(0, -1).reverse().map((x) => ({ id: x.id, created: x.created, status: x.status, grade: x.grade, feedback: x.feedback, late: x.late, text: (x.text || "").slice(0, 600), audio: !!x.audio_key })) }; }) });
  }
  if (p === "/api/me/submit" && Mth === "POST") {
    if (await limited(env, "sub:" + u.id, 40, 86400)) return json({ ok: false, error: msg(req, "many") }, 429);
    await hwTables(env);
    const b = await body(req, 20000), a = await DB.prepare("SELECT * FROM assignments WHERE id = ?1").bind(int(b.assignment_id)).first();
    if (!a || a.level !== level || !a.active) return json({ ok: false }, 400);
    const text = str(b.text, 5000), key = new RegExp(`^hw/[\\w.-]+$`).test(b.audio_key || "") ? b.audio_key : null;
    if (text.length < 10 && !key) return json({ ok: false, error: Mfor(req, b).empty }, 400);
    const due = Date.parse(enr.start) + a.due_days * 864e5, late = Date.now() > due ? 1 : 0;
    const first = !(await DB.prepare("SELECT id FROM submissions WHERE user_id = ?1 AND assignment_id = ?2").bind(u.id, a.id).first());
    let ai = null; const s = await getSettings(env), cfg = s.ai;
    if (cfg.enabled && (await aiReady(env)) && (await aiBudget(env, cfg))) {
      ai = {};
      try { if (text.length >= 10) ai.writing = await assessWriting(env, cfg, lang(b.lang), a.task, level, text); } catch {}
      try { if (key) { const o = await env.UPLOADS.get(key); if (o) ai.speaking = await assessSpeaking(env, cfg, lang(b.lang), a.task, level, await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm")); } } catch {}
    }
    await DB.prepare("INSERT INTO submissions (user_id, assignment_id, created, text, audio_key, ai, late, status) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)").bind(u.id, a.id, now(), text, key, ai ? JSON.stringify(ai) : null, late, a.required === 0 ? "done" : "submitted").run();
    if (first) { await addPoints(env, u.id, PTS.homework + (late ? 0 : PTS.ontime), "homework"); }
    return json({ ok: true, ai, points: first ? PTS.homework + (late ? 0 : PTS.ontime) : 0, model: a.model || null });
  }
  if (p === "/api/me/exam") {
    const lv = level, stt0 = await exStatus(lv);
    if (Mth === "GET") return json({ ok: true, status: stt0, exam: stt0.eligible ? examPublic(lv) : null });
    if (!stt0.eligible) return json({ ok: false, error: "not eligible", status: stt0 }, 403);
    const b = await body(req, 40000), E = EXAM[lv], A = b.answers || {};
    const mcItems = [...E.g.map((x, i) => ["g" + i, x[2]]), ...E.r.items.map((x, i) => ["r" + i, x[2]]), ...E.h.flatMap((c, ci) => c.items.map((x, i) => [`h${ci}_${i}`, x[2]]))];
    const parts = { Grammatik: [0, 0], Lesen: [0, 0], Hören: [0, 0] };
    for (const [k, a] of mcItems) { const part = k[0] === "g" ? "Grammatik" : k[0] === "r" ? "Lesen" : "Hören"; parts[part][1]++; if (+A[k] === a) parts[part][0]++; }
    const pct = (x) => Math.round((x[0] / x[1]) * 100);
    const detail = { Grammatik: pct(parts.Grammatik), Lesen: pct(parts.Lesen), Hören: pct(parts.Hören) };
    const s = await getSettings(env), cfg = s.ai; let ai = {};
    if (cfg.enabled && (await aiReady(env))) {
      try { if (str(b.writing, 6000).length > 10) ai.writing = await assessWriting(env, cfg, lang(b.lang), E.w, lv, str(b.writing, 6000)); } catch {}
      try { if (/^hw\/[\w.-]+$/.test(b.audio_key || "")) { const o = await env.UPLOADS.get(b.audio_key); if (o) ai.speaking = await assessSpeaking(env, cfg, lang(b.lang), E.s, lv, await stt(env, cfg, await o.blob(), o.httpMetadata?.contentType || "audio/webm")); } } catch {}
    }
    const wrote = str(b.writing, 6000).length > 10, spoke = /^hw\/[\w.-]+$/.test(b.audio_key || "");
    if (ai.writing && ai.writing.score != null) detail.Schreiben = Math.round(ai.writing.score); else if (!wrote) detail.Schreiben = 0;
    if (ai.speaking && ai.speaking.fluency != null) detail.Sprechen = Math.round((ai.speaking.fluency + ai.speaking.grammar + ai.speaking.vocabulary + ai.speaking.task) / 4); else if (!spoke) detail.Sprechen = 0;
    // writing or speaking handed in but not marked yet: the trainer marks it, then the result (and certificate) is released
    const pending = (wrote && detail.Schreiben == null) || (spoke && detail.Sprechen == null);
    const vals = Object.values(detail), score = Math.round(vals.reduce((x, y) => x + y, 0) / vals.length);
    const passed = pending ? 2 : examPassed(detail);
    if (isPreview) return json({ ok: true, preview: true, pending, score: pending ? null : score, detail, passed: passed === 1, ai, cert: null });
    const ins = await DB.prepare("INSERT INTO exams (user_id, level, created, score, detail, passed) VALUES (?1,?2,?3,?4,?5,?6) RETURNING id").bind(u.id, lv, now(), score, JSON.stringify({ detail, ai, writing: str(b.writing, 6000), audio_key: spoke ? b.audio_key : null }), passed).first();
    const cert = passed === 1 ? await passExam(env, u, enr, lv, score, detail) : null;
    if (pending) return json({ ok: true, pending: true, score: null, detail, passed: false, ai, cert: null, id: ins.id });
    return json({ ok: true, score, detail, passed: passed === 1, ai, cert });
  }
  if (p === "/api/me/sessions") {
    if (Mth === "POST") {
      const b = await body(req, 2000), sid = int(b.slot_id);
      if (b.cancel) { const bk = await DB.prepare("SELECT b.id, s.starts_at FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.slot_id = ?1 AND b.user_id = ?2 AND b.status = 'booked'").bind(sid, u.id).first();
        if (!bk || Date.parse(bk.starts_at) - Date.now() < 12 * 3600e3) return json({ ok: false, error: Mfor(req, b).late_cancel }, 400);
        await DB.batch([DB.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?1").bind(bk.id), DB.prepare("UPDATE slots SET booked = booked - 1 WHERE id = ?1").bind(sid)]); return json({ ok: true }); }
      if (isPreview) return json({ ok: false, error: "ده وضع معاينة: الحجز مش بيتعمل عشان ميخدش مكان طالب حقيقي." }, 400);
      const used = (await DB.prepare("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.user_id = ?1 AND s.kind = 'session' AND b.status = 'booked' AND s.starts_at >= ?2").bind(u.id, enr.start).first()).n;
      if (used >= enr.sessions_total) return json({ ok: false, error: Mfor(req, b).no_sessions }, 400);
      if (await DB.prepare("SELECT b.id FROM bookings b WHERE b.slot_id = ?1 AND b.user_id = ?2 AND b.status = 'booked'").bind(sid, u.id).first()) return json({ ok: false }, 409);
      const upd = await DB.prepare("UPDATE slots SET booked = booked + 1 WHERE id = ?1 AND kind = 'session' AND booked < capacity AND starts_at > ?2 AND (level IS NULL OR level = '' OR level = ?3)").bind(sid, now(), level).run();
      if (!upd.meta.changes) return json({ ok: false, error: msg(req, "taken") }, 409);
      await DB.prepare("INSERT INTO bookings (slot_id, created, name, phone, user_id) VALUES (?1,?2,?3,?4,?5)").bind(sid, now(), u.name, u.phone, u.id).run();
      return json({ ok: true });
    }
    const open = (await DB.prepare("SELECT id, starts_at, minutes, title, capacity, booked, level FROM slots WHERE kind = 'session' AND starts_at > ?1 AND (level IS NULL OR level = '' OR level = ?2) ORDER BY starts_at LIMIT 40").bind(now(), level).all()).results;
    const mine = (await DB.prepare("SELECT s.id, s.starts_at, s.minutes, s.title, s.link, b.attended FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.user_id = ?1 AND b.status = 'booked' ORDER BY s.starts_at DESC").bind(u.id).all()).results;
    // used = the same count the booking rule uses (booked since the start of this subscription), with the period it covers (audit #93)
    const used = (await DB.prepare("SELECT COUNT(*) n FROM bookings b JOIN slots s ON s.id = b.slot_id WHERE b.user_id = ?1 AND s.kind = 'session' AND b.status = 'booked' AND s.starts_at >= ?2").bind(u.id, enr.start).first()).n;
    return json({ ok: true, open, mine: mine.map((m) => ({ ...m, link: Date.parse(m.starts_at) - Date.now() < 3600e3 ? m.link : null })), total: enr.sessions_total, used, start: enr.start, end: enr.end || null });
  }
  if (p === "/api/me/files") {
    const lvls = JSON.parse(enr.levels);
    const r = (await DB.prepare(`SELECT f.id, f.level, f.title, f.size, COALESCE(d.n,0) used FROM files f LEFT JOIN downloads d ON d.file_id = f.id AND d.user_id = ?1 WHERE f.level IN (${lvls.map(() => "?").join(",")}) ORDER BY f.level, f.id`).bind(u.id, ...lvls).all()).results;
    return json({ ok: true, files: r, max: 5 });
  }
  if (p === "/api/me/file") {
    const id = int(new URL(req.url).searchParams.get("id")), f = await DB.prepare("SELECT * FROM files WHERE id = ?1").bind(id).first();
    if (!f || !JSON.parse(enr.levels).includes(f.level)) return json({ ok: false }, 404);
    const d = await DB.prepare("SELECT n FROM downloads WHERE user_id = ?1 AND file_id = ?2").bind(u.id, id).first();
    if (d && d.n >= 5) return json({ ok: false, error: M[u.lang || "ar"].dl_limit }, 429);
    const o = await env.UPLOADS.get(f.r2_key); if (!o) return json({ ok: false }, 404);
    await DB.prepare("INSERT INTO downloads (user_id, file_id, n, last) VALUES (?1,?2,1,?3) ON CONFLICT(user_id, file_id) DO UPDATE SET n = n + 1, last = excluded.last").bind(u.id, id, now()).run();
    const safe = f.title.replace(/[^\w\-. ]+/g, "_").slice(0, 60) || "file";
    return new Response(o.body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${safe} - ${u.name.replace(/[^\w ]+/g, "")}.pdf"`, "Cache-Control": "private, no-store", ...H } });
  }
  return json({ ok: false, error: "not found" }, 404);
}

// ---------- admin / trainer extensions ----------
async function staffApi(req, env, p, staff) {
  const DB = env.DB, Mth = req.method, isAdmin = staff.role === "admin";
  // a trainer sees their own students and every student who has no active trainer (nobody else would see them)
  const seeAll = staff.can("all_students") || staff.can("assign_students");
  const mineOnly = " AND u.role = 'student'" + (seeAll ? "" : ` AND (u.trainer_id = ${int(staff.uid)} OR u.trainer_id IS NULL OR u.trainer_id NOT IN (SELECT id FROM users WHERE role = 'trainer' AND status = 'active'))`);
  const canSee = async (uid) => !!(await DB.prepare(`SELECT u.id FROM users u WHERE u.id = ?1${mineOnly}`).bind(int(uid)).first());
  if ((p === "/api/admin/file" || p === "/api/admin/hwfile") && Mth === "GET") {
    const key = new URL(req.url).searchParams.get("key") || "";
    if (!/^(tests|hw)\/[\w.-]+$/.test(key)) return json({ ok: false }, 400);
    if (!isAdmin) {
      let ok = false;
      if (key.startsWith("tests/")) ok = staff.can("placements") && !!(await DB.prepare("SELECT id FROM leads WHERE speaking_key = ?1").bind(key).first());
      else { const o = await DB.prepare("SELECT user_id FROM submissions WHERE audio_key = ?1 UNION ALL SELECT user_id FROM exams WHERE json_extract(detail, '$.audio_key') = ?1 LIMIT 1").bind(key).first(); ok = !!o && (await canSee(o.user_id)); }
      if (!ok) return json({ ok: false, error: "التسجيل ده مش لطالب من طلابك" }, 403);
    }
    const o = await env.UPLOADS.get(key); if (!o) return json({ ok: false, error: "التسجيل مش موجود" }, 404);
    return new Response(o.body, { headers: { "Content-Type": o.httpMetadata?.contentType || "audio/webm", "Cache-Control": "private, max-age=3600", ...H } });
  }
  // «عرض المنصة»: a hidden student account per staff member, subscribed to every level + all books, for looking around
  if (p === "/api/admin/preview" && Mth === "POST") {
    const tag = `preview:${staff.role}:${staff.uid}`;
    const who = isAdmin ? "الأدمن" : ((await DB.prepare("SELECT name FROM users WHERE id = ?1").bind(staff.uid).first()) || {}).name || "ترينر";
    let u = await DB.prepare("SELECT * FROM users WHERE role = 'preview' AND note = ?1").bind(tag).first();
    if (!u) u = await DB.prepare("INSERT INTO users (created, role, name, status, note, lang) VALUES (?1,'preview',?2,'active',?3,'ar') RETURNING *").bind(now(), "معاينة – " + who, tag).first();
    const end = new Date(Date.now() + 365 * 864e5).toISOString(), e = await enrollment(env, u.id);
    if (!e) await DB.prepare("INSERT INTO enrollments (user_id, created, package, levels, current_level, start, end, sessions_total) VALUES (?1,?2,'معاينة',?3,'A1',?2,?4,999)").bind(u.id, now(), JSON.stringify(LEVELS), end).run();
    else await DB.prepare("UPDATE enrollments SET levels = ?2, end = ?3, sessions_total = 999 WHERE id = ?1").bind(e.id, JSON.stringify(LEVELS), end).run();
    let lic = u.lic_key; try { lic = await grantBooks(env, u, LEVELS, end, 10); } catch {}
    // complete sample profile, so the platform opens straight away (certificates are never issued to this account)
    await DB.prepare("UPDATE users SET lic_key = ?2, status = 'active', name = ?3, first_name = 'معاينة', last_name = ?4, birth_date = COALESCE(birth_date, '2000-01-01'), birth_place = COALESCE(birth_place, 'Kairo'), country = COALESCE(country, 'Egypt'), city = COALESCE(city, 'Cairo') WHERE id = ?1").bind(u.id, lic, "معاينة – " + who, who).run();
    return json({ ok: true, url: "/app/" }, 200, { "Set-Cookie": await userCookie(env, u.id) });
  }
  // correction keys (Groq / OpenRouter / Gemini): the admin and every trainer can add keys, many at once; each key is
  // checked with the provider and used right away (stored in D1, no Cloudflare change). Trainers see and manage only their own.
  if (p === "/api/admin/ai-keys") {
    const mask = (k) => k.slice(0, 4) + "…" + k.slice(-4), me = isAdmin ? "admin" : "trainer:" + staff.uid;
    const mine = (k) => isAdmin || k.by === me;
    const save = async (v) => { await DB.prepare("INSERT INTO settings (key, value) VALUES ('ai_keys', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(v)).run(); KEYC = { at: 0, v: null }; };
    const db = await adminKeys(env);
    if (Mth === "GET") {
      const envCount = {};
      for (const pv of PROVIDERS) { let n = 0; for (const nm of [ENV_NAME[pv], ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => ENV_NAME[pv] + "_" + i)]) n += String(env[nm] || "").split(",").filter((x) => x.trim()).length; envCount[pv] = n; }
      const names = Object.fromEntries(((await DB.prepare("SELECT id, name FROM users WHERE role = 'trainer'").all()).results || []).map((t) => ["trainer:" + t.id, t.name]));
      return json({ ok: true, admin: isAdmin, env: envCount, total: Object.fromEntries(PROVIDERS.map((pv) => [pv, db[pv].filter((k) => k.on !== false).length + envCount[pv]])),
        keys: Object.fromEntries(PROVIDERS.map((pv) => [pv, db[pv].filter(mine).map((k) => ({ id: k.id, label: k.label || "", masked: mask(k.key), on: k.on !== false, added: k.added, by: !k.by || k.by === "admin" ? "الأدمن" : names[k.by] || "ترينر", resting: (REST.get(k.key) || 0) > Date.now() }))])) });
    }
    const b = await body(req, 20000);
    if (Mth === "POST") {
      if (await limited(env, "keys:" + me, 30, 3600)) return json({ ok: false, error: "محاولات كتير، استنى شوية." }, 429);
      const guess = (k) => /^gsk_/.test(k) ? "groq" : /^sk-or-/.test(k) ? "openrouter" : /^AIza/.test(k) ? "gemini" : null;
      const list = [...new Set(String(b.keys || b.key || "").split(/[\s,;]+/).map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean))].slice(0, 25);
      if (!list.length) return json({ ok: false, error: "الصق المفاتيح الأول (كل مفتاح في سطر)." }, 400);
      const check = async (pv, key) => { if (env.AI_MOCK) return { ok: true };
        const r = pv === "groq" ? await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: "Bearer " + key } }).catch(() => null)
          : pv === "openrouter" ? await fetch("https://openrouter.ai/api/v1/key", { headers: { Authorization: "Bearer " + key } }).catch(() => null)
          : await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", { headers: { "x-goog-api-key": key } }).catch(() => null);
        return { ok: !!(r && r.ok), status: r ? r.status : 0 }; };
      const results = await Promise.all(list.map(async (key) => {
        const pv = PROVIDERS.includes(b.provider) && b.provider !== "auto" ? b.provider : guess(key), m = mask(key);
        if (!pv) return { key: m, ok: false, why: "مش عارف ده مفتاح أنهي مزوّد (Groq بيبدأ بـ gsk_ ، OpenRouter بـ sk-or- ، Gemini بـ AIza)" };
        if (!/^[\w.-]{20,200}$/.test(key)) return { key: m, ok: false, why: "شكله مش مظبوط، انسخه كامل" };
        if (PROVIDERS.some((x) => db[x].some((k) => k.key === key))) return { key: m, ok: false, why: "متضاف قبل كده", dup: true };
        const t = await check(pv, key);
        return t.ok ? { key: m, ok: true, pv, raw: key } : { key: m, ok: false, why: `${pv} رفضه (${t.status || "مفيش اتصال"})` };
      }));
      let added = 0;
      for (const r of results) { if (!r.ok) continue; if (db[r.pv].length >= 100) { r.ok = false; r.why = "وصلت لأقصى عدد (100 مفتاح للمزوّد)"; continue; }
        db[r.pv].push({ id: crypto.randomUUID().slice(0, 8), key: r.raw, label: str(b.label, 40), on: true, added: now(), by: me }); added++; delete r.raw; }
      if (added) await save(db);
      return json({ ok: added > 0, added, results: results.map(({ raw, ...x }) => x), error: added ? undefined : "ولا مفتاح اتضاف: " + results.map((r) => r.key + " – " + r.why).join(" · ") }, added ? 200 : 400);
    }
    const pv = String(b.provider || ""); if (!PROVIDERS.includes(pv)) return json({ ok: false, error: "provider" }, 400);
    const k = db[pv].find((x) => x.id === b.id); if (!k || !mine(k)) return json({ ok: false, error: "المفتاح ده مش بتاعك" }, 404);
    if (Mth === "PATCH") { k.on = !!b.on; await save(db); return json({ ok: true }); }
    if (Mth === "DELETE") { db[pv] = db[pv].filter((x) => x.id !== b.id); await save(db); return json({ ok: true }); }
    return json({ ok: false }, 405);
  }
  if (p === "/api/admin/whoami") return json({ ok: true, role: staff.role, uid: staff.uid, perms: staff.perms });
  if (p === "/api/admin/placements") {
    if (!staff.can("placements")) return json({ ok: false, error: "مراجعة اختبار المستوى محتاجة صلاحية من الأدمن." }, 403);
    if (Mth === "GET") {
      const r = (await DB.prepare(`SELECT l.*, u.first_name, u.last_name, u.birth_date, u.birth_place, u.country ucountry, u.city ucity, u.email uemail, u.status ustatus FROM leads l LEFT JOIN users u ON u.id = l.user_id WHERE COALESCE(l.review, '') <> 'trial' AND COALESCE(u.role, 'student') <> 'preview' ORDER BY l.id DESC LIMIT 2000`).all()).results;
      return json(r.map((x) => ({ ...x, scores: JSON.parse(x.scores || "{}"), detail: JSON.parse(x.detail || "{}"), ai: x.ai ? JSON.parse(x.ai) : null, final: x.final ? JSON.parse(x.final) : null })));
    }
    const b = await body(req, 10000), l = await DB.prepare("SELECT * FROM leads WHERE id = ?1").bind(int(b.id)).first();
    if (!l) return json({ ok: false }, 404);
    if (b.action === "status") { await DB.prepare("UPDATE leads SET status = ?2, note = ?3 WHERE id = ?1").bind(l.id, str(b.status, 20), str(b.note, 1000)).run(); return json({ ok: true }); }
    if (b.action === "release") {
      const lvl = LEVELS.includes(b.level) ? b.level : l.level, pts = {};
      for (const k of ["Hören", "Lesen", "Schreiben", "Sprechen"]) pts[k] = Math.max(0, Math.min(25, Math.round(+((b.points || {})[k] || 0) * 100) / 100));
      const total = Math.round(Object.values(pts).reduce((a, c) => a + c, 0));
      // a certificate only for a complete, passed review signed by the school; otherwise a report without certificate
      const reportOnly = !!b.report_only;
      if (!reportOnly) {
        const NAMES = { Hören: "الاستماع", Lesen: "القراءة", Schreiben: "الكتابة", Sprechen: "الكلام" };
        const missing = Object.keys(pts).filter((k) => !(pts[k] > 0)).map((k) => NAMES[k]);
        if (missing.length) return json({ ok: false, code: "missing", error: `مينفعش تطلع شهادة: ${missing.join(" و")} من غير درجة. اطلب من الطالب يعيد الجزء ده، أو اعتمد النتيجة كتقرير بس من غير شهادة.` }, 400);
        if (total < 60) return json({ ok: false, code: "low", error: `المجموع ${total}/100 أقل من 60، فمينفعش شهادة بمستوى ${lvl}. نزّل المستوى لمستوى الطالب الفعلي، أو اعتمد النتيجة كتقرير بس من غير شهادة.` }, 400);
        if (!((await getSettings(env)).signature || {}).img) return json({ ok: false, code: "nosig", error: "ارفع التوقيع الإلكتروني الأول (من «التوقيع على الشهادات») قبل إصدار أي شهادة." }, 400);
      }
      const final = { level: lvl, start: str(b.start, 10), points: pts, total, note: str(b.note, 2000), reviewer: staff.role, reviewed: now(), report_only: reportOnly };
      let cid = reportOnly ? null : l.cert_id;
      if (reportOnly && l.cert_id) await DB.prepare("DELETE FROM certificates WHERE id = ?1 AND type = 'placement'").bind(l.cert_id).run();
      if (l.user_id) {
        const u = await DB.prepare("SELECT * FROM users WHERE id = ?1").bind(l.user_id).first();
        if (reportOnly) { /* report only: no certificate */ }
        else if (!cid) { cid = certId("PT"); await DB.prepare("INSERT INTO certificates (id, user_id, level, name, score, issued, type, detail, first_name, last_name, birth_date, birth_place) VALUES (?1,?2,?3,?4,?5,?6,'placement',?7,?8,?9,?10,?11)").bind(cid, u.id, lvl, u.name, total, now(), JSON.stringify({ points: pts, exam_date: l.created, place: "Online", start: final.start }), u.first_name || u.name.split(" ")[0], u.last_name || "", u.birth_date || null, u.birth_place || null).run(); }
        else await DB.prepare("UPDATE certificates SET level = ?2, score = ?3, detail = ?4 WHERE id = ?1").bind(cid, lvl, total, JSON.stringify({ points: pts, exam_date: l.created, place: "Online", start: final.start })).run();
        await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(u.id, now(), `🎯 نتيجة اختبار المستوى جاهزة: ${lvl} (${total}/100). تبدأ من ${final.start || lvl + ".1"}.${reportOnly ? "\n(تقرير مراجعة بدون شهادة)" : ""}${final.note ? "\n" + final.note : ""}`).run();
      }
      await DB.prepare("UPDATE leads SET review = 'released', final = ?2, level = ?3, cert_id = ?4, reviewed_at = ?5, status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END WHERE id = ?1").bind(l.id, JSON.stringify(final), lvl, cid, now()).run();
      return json({ ok: true, cert_id: cid });
    }
    return json({ ok: false }, 400);
  }
  if (p === "/api/admin/students") {
    if (Mth === "GET") {
      await learnTable(DB); await adminTables(DB);
      const arch = new URL(req.url).searchParams.get("archived") === "1" ? " AND u.status = 'archived'" : " AND u.status <> 'archived'";
      const r = (await DB.prepare(`SELECT u.*, e.id eid, e.levels, e.current_level, e.start, e.end, e.package, e.sessions_total,
        (SELECT COALESCE(SUM(pts),0) FROM points WHERE user_id = u.id) pts, (SELECT COUNT(*) FROM submissions WHERE user_id = u.id) subs,
        (SELECT COUNT(*) FROM messages WHERE user_id = u.id AND sender = 'student' AND seen = 0) unread,
        (SELECT summary FROM learn_progress WHERE user_id = u.id) learn,
        (SELECT name FROM users t WHERE t.id = u.trainer_id AND t.role = 'trainer' AND t.status = 'active') trainer_name
        FROM users u LEFT JOIN enrollments e ON e.id = (SELECT id FROM enrollments WHERE user_id = u.id ORDER BY id DESC LIMIT 1) WHERE u.role = 'student'${mineOnly}${arch} ORDER BY u.id DESC LIMIT 1000`).all()).results;
      const trainers = (await DB.prepare("SELECT id, name, phone, email FROM users WHERE role = 'trainer' AND status = 'active' ORDER BY name").all()).results;
      const P0 = await trainerPerms(env), tr2 = trainers.filter((t) => !(P0[t.id] || []).includes("staff_only"));
      return json({ students: r.map((x) => { x.looks_test = looksTest(x); delete x.pass; delete x.google_sub; return x; }), trainers: tr2 });
    }
    if (Mth === "POST") {
      const b = await body(req, 8000);
      // audit #25: create a student account from the admin (manual sale, walk-in, QA). It gets NO access by itself –
      // the admin enrols it afterwards like any other student.
      if (b.action === "create") {
        if (!staff.can("manage_students")) return json({ ok: false, error: "العملية دي محتاجة صلاحية من الأدمن." }, 403);
        const pv = profileVals(b), phone = normPhone(b.phone), email = normEmail(b.email);
        const first = pv.first_name || str(b.name, 80).split(" ")[0] || "", last = pv.last_name || str(b.name, 80).split(" ").slice(1).join(" ");
        if (!first || phone.length < 8 || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) return json({ ok: false, error: "اكتب الاسم الأول ورقم موبايل صحيح (والإيميل لو موجود يكون صحيح)." }, 400);
        if (await DB.prepare("SELECT id FROM users WHERE phone = ?1 OR (email <> '' AND email = ?2)").bind(phone, email || "-").first()) return json({ ok: false, error: "الرقم أو الإيميل ده عليه حساب قبل كده – دوّر عليه في القائمة." }, 409);
        let pw = String(b.password || ""); if (pw && pw.length < 8) return json({ ok: false, error: "الباسورد 8 حروف على الأقل (أو سيبه فاضي ويتعمل تلقائي)." }, 400);
        if (!pw) { const A = "abcdefghjkmnpqrstuvwxyz23456789", R = crypto.getRandomValues(new Uint8Array(10)); pw = [...R].map((x) => A[x % A.length]).join(""); }
        const name = `${first} ${last}`.trim();
        const r = await DB.prepare("INSERT INTO users (created, name, phone, email, pass, lang, first_name, last_name, country, city, note) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11) RETURNING id").bind(now(), name, phone, email || null, await hashPw(pw), lang(b.lang), first, last, pv.country || null, pv.city || null, "أنشأه " + (staff.name || "الأدمن") + " من لوحة الإدارة").first();
        await audit(env, staff, "student_create", r.id, { phone: maskPhone(phone), email: maskMail(email) }).catch(() => {});
        return json({ ok: true, id: r.id, login: email || phone, password: pw });
      }
      const u = await DB.prepare("SELECT * FROM users WHERE id = ?1 AND role = 'student'").bind(int(b.id)).first();
      if (!u) return json({ ok: false }, 404);
      if (!staff.can(b.action === "trainer" ? "assign_students" : "manage_students")) return json({ ok: false, error: "العملية دي محتاجة صلاحية من الأدمن." }, 403);
      if (b.action === "enroll" && !staff.can("assign_students") && String(b.trainer_id || "") !== String(u.trainer_id || "")) return json({ ok: false, error: "تغيير الترينر محتاج صلاحية «توزيع الطلاب»." }, 403);
      if (b.action === "enroll") {
        const r = await enrollUser(env, u, b); return json(r, r.ok ? 200 : 400);
      }
      if (b.action === "status") { const st = ["active", "paused", "blocked", "pending"].includes(b.status) ? b.status : "paused"; await DB.prepare("UPDATE users SET status = ?2 WHERE id = ?1").bind(u.id, st).run(); try { await setBooksActive(env, u.lic_key, st === "active"); } catch {} return json({ ok: true }); }
      if (b.action === "trainer") { if (b.trainer_id && !(await DB.prepare("SELECT id FROM users WHERE id = ?1 AND role = 'trainer' AND status = 'active'").bind(int(b.trainer_id)).first())) return json({ ok: false, error: "الترينر ده موقوف أو مش موجود" }, 400);
        await DB.prepare("UPDATE users SET trainer_id = ?2 WHERE id = ?1").bind(u.id, b.trainer_id ? int(b.trainer_id) : null).run(); return json({ ok: true }); }
      if (b.action === "level") { const e = await enrollment(env, u.id); if (e && LEVELS.includes(b.level)) await DB.prepare("UPDATE enrollments SET current_level = ?2 WHERE id = ?1").bind(e.id, b.level).run(); return json({ ok: true }); }
      if (b.action === "password") { const pw = String(b.password || ""); if (pw.length < 8) return json({ ok: false, error: "8 حروف على الأقل" }, 400); await DB.prepare("UPDATE users SET pass = ?2, pw_changed = ?3 WHERE id = ?1").bind(u.id, await hashPw(pw), now()).run(); return json({ ok: true }); }
      if (b.action === "note") { await DB.prepare("UPDATE users SET note = ?2 WHERE id = ?1").bind(u.id, str(b.note, 2000)).run(); return json({ ok: true }); }
      if (b.action === "test") { await adminTables(DB); await DB.prepare("UPDATE users SET is_test = ?2 WHERE id = ?1").bind(u.id, b.value ? 1 : 0).run(); await audit(env, staff, b.value ? "mark_test" : "unmark_test", "user:" + u.id, { name: u.name }); return json({ ok: true }); }
      if (b.action === "archive") {
        if (u.status === "archived") return json({ ok: true });
        await DB.prepare("UPDATE users SET status = 'archived', note = ?2 WHERE id = ?1").bind(u.id, (`[أرشيف ${now().slice(0, 10)} – كان: ${u.status}] ` + (u.note || "")).slice(0, 2000)).run();
        try { await setBooksActive(env, u.lic_key, false); } catch {}
        await audit(env, staff, "archive", "user:" + u.id, { name: u.name, was: u.status }); return json({ ok: true });
      }
      if (b.action === "restore") {
        if (u.status !== "archived") return json({ ok: true });
        const was = (String(u.note || "").match(/^\[أرشيف [^\]]*كان: (\w+)\]/) || [])[1], st = ["active", "paused", "pending"].includes(was) ? was : "pending";
        await DB.prepare("UPDATE users SET status = ?2, note = ?3 WHERE id = ?1").bind(u.id, st, String(u.note || "").replace(/^\[أرشيف [^\]]*\] /, "")).run();
        if (st === "active") { try { await setBooksActive(env, u.lic_key, true); } catch {} }
        await audit(env, staff, "restore", "user:" + u.id, { name: u.name, to: st }); return json({ ok: true, status: st });
      }
      if (b.action === "delete") {
        // owner only; typed confirmation; never when money or certificates are attached (those stay for the records: archive instead)
        if (staff.role !== "admin") return json({ ok: false, error: "الحذف النهائي للأدمن (صاحب المنصة) بس. استخدم «أرشفة»." }, 403);
        await adminTables(DB); await shopTables(DB);
        const want = String(b.confirm || "").trim(), keys = [u.phone, u.email, u.name].filter(Boolean).map(String);
        if (!want || !keys.includes(want)) return json({ ok: false, error: "اكتب رقم الموبايل أو الإيميل بتاع الطالب بالظبط عشان تأكد الحذف." }, 400);
        const q1 = async (sql) => ((await DB.prepare(sql).bind(u.id).first()) || {}).n || 0;
        const paid = await q1("SELECT COUNT(*) n FROM shop_orders WHERE user_id = ?1 AND status = 'approved'"), certs = await q1("SELECT COUNT(*) n FROM certificates WHERE user_id = ?1");
        const enr = await q1("SELECT COUNT(*) n FROM enrollments WHERE user_id = ?1 AND status = 'active' AND package NOT IN ('test','qa','demo','')");
        if (paid || certs || (enr && !u.is_test)) return json({ ok: false, error: `مينفعش يتحذف نهائي: عليه ${paid ? paid + " دفع متأكد" : ""}${paid && certs ? " و" : ""}${certs ? certs + " شهادة" : ""}${!paid && !certs ? "اشتراك شغال" : ""}. السجلات دي لازم تفضل. استخدم «أرشفة» بدل الحذف.` }, 409);
        const counts = {}; for (const t of ["enrollments", "submissions", "messages", "points", "learn_progress", "bookings", "downloads", "exams", "shop_orders", "leads"]) counts[t] = await q1(`SELECT COUNT(*) n FROM ${t} WHERE user_id = ?1`).catch(() => 0);
        const receipts = (await DB.prepare("SELECT receipt_key FROM shop_orders WHERE user_id = ?1 AND receipt_key IS NOT NULL").bind(u.id).all()).results.map((r) => r.receipt_key);
        const del = ["enrollments", "submissions", "messages", "points", "learn_progress", "bookings", "downloads", "exams", "shop_orders", "pdf_grants", "leads"].map((t) => DB.prepare(`DELETE FROM ${t} WHERE user_id = ?1`).bind(u.id));
        if (u.lic_key) del.push(DB.prepare("DELETE FROM book_progress WHERE lic_key = ?1").bind(u.lic_key));
        del.push(DB.prepare("DELETE FROM users WHERE id = ?1 AND role = 'student'").bind(u.id));
        await DB.batch(del);
        for (const k of receipts) { try { await env.UPLOADS.delete(k); } catch {} }
        try { await setBooksActive(env, u.lic_key, false); } catch {}
        await audit(env, staff, "delete", "user:" + u.id, { name: u.name, phone: maskPhone(u.phone), email: maskMail(u.email), test: !!u.is_test, counts });
        return json({ ok: true, deleted: counts });
      }
    }
  }
  if (p === "/api/admin/students/export" && Mth === "GET") {
    if (!staff.can("export")) return json({ ok: false, error: "التصدير محتاج صلاحية «تصدير بيانات الطلاب»." }, 403);
    await learnTable(DB); await adminTables(DB); await shopTables(DB);
    const sp = new URL(req.url).searchParams, from = /^\d{4}-\d{2}-\d{2}$/.test(sp.get("from") || "") ? sp.get("from") : "0000", to = /^\d{4}-\d{2}-\d{2}$/.test(sp.get("to") || "") ? sp.get("to") + "T99" : "9999";
    const rows = (await DB.prepare(`SELECT u.id, u.created, u.name, u.first_name, u.last_name, u.email, u.phone, u.country, u.city, u.status, u.last_seen, u.note, u.is_test,
        e.package, e.levels, e.start, e.end, e.status estatus,
        (SELECT trial_until FROM leads WHERE (user_id = u.id OR (u.phone IS NOT NULL AND phone = u.phone)) AND trial_until IS NOT NULL ORDER BY id LIMIT 1) trial_until,
        (SELECT level FROM leads WHERE user_id = u.id AND review = 'released' ORDER BY id DESC LIMIT 1) placement,
        (SELECT summary FROM learn_progress WHERE user_id = u.id) learn,
        (SELECT COUNT(*) FROM submissions WHERE user_id = u.id) hw, (SELECT COUNT(*) FROM submissions WHERE user_id = u.id AND status = 'reviewed') hw_done,
        (SELECT COUNT(*) FROM exams WHERE user_id = u.id) exams, (SELECT MAX(score) FROM exams WHERE user_id = u.id) exam_best,
        (SELECT COUNT(*) FROM book_progress WHERE lic_key = u.lic_key) books_used,
        (SELECT status || '|' || total || '|' || created FROM shop_orders WHERE user_id = u.id AND status <> 'cancelled' ORDER BY created DESC LIMIT 1) last_order,
        (SELECT COALESCE(SUM(total),0) FROM shop_orders WHERE user_id = u.id AND status = 'approved') paid_total
      FROM users u LEFT JOIN enrollments e ON e.id = (SELECT id FROM enrollments WHERE user_id = u.id ORDER BY id DESC LIMIT 1)
      WHERE u.role = 'student' AND u.created >= ?1 AND u.created <= ?2 ORDER BY u.created DESC LIMIT 5000`).bind(from, to).all()).results;
    await audit(env, staff, "export", "students", { n: rows.length, from: sp.get("from") || "", to: sp.get("to") || "" });
    return json({ ok: true, rows: rows.map((r) => ({ ...r, looks_test: looksTest(r) })) });
  }
  if (p === "/api/admin/audit" && Mth === "GET" && isAdmin) {
    await adminTables(DB);
    return json({ ok: true, rows: (await DB.prepare("SELECT * FROM audit ORDER BY id DESC LIMIT 300").all()).results });
  }
  if (p === "/api/admin/trainers" && isAdmin) {
    if (Mth === "GET") { const P = await trainerPerms(env); return json((await DB.prepare("SELECT id, name, phone, email, status, (SELECT COUNT(*) FROM users s WHERE s.trainer_id = users.id AND s.role = 'student') students FROM users WHERE role = 'trainer'").all()).results.map((t) => ({ ...t, perms: P[t.id] || DEFAULT_PERMS, catalog: PERMS, presets: ROLE_PRESETS }))); }
    const b = await body(req, 4000);
    if (b.perms) {
      const t = await DB.prepare("SELECT id FROM users WHERE id = ?1 AND role = 'trainer'").bind(int(b.perms)).first(); if (!t) return json({ ok: false, error: "الترينر ده مش موجود" }, 404);
      const P = await trainerPerms(env), before = P[t.id] || DEFAULT_PERMS; P[t.id] = [...new Set((b.list || []).filter((k) => k in PERMS))];
      await audit(env, staff, "perms", "staff:" + t.id, { before, after: P[t.id] });
      await DB.prepare("INSERT INTO settings (key, value) VALUES ('trainer_perms', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(P)).run();
      return json({ ok: true, perms: P[t.id] });
    }
    if (b.delete) { await DB.prepare("UPDATE users SET status = 'blocked' WHERE id = ?1 AND role = 'trainer'").bind(int(b.delete)).run(); return json({ ok: true }); }
    if (b.activate) { await DB.prepare("UPDATE users SET status = 'active' WHERE id = ?1 AND role = 'trainer'").bind(int(b.activate)).run(); return json({ ok: true }); }
    const email = normEmail(b.email), pw = String(b.password || ""), name = str(b.name, 80), phone = normPhone(b.phone) || null;
    const editId = int(b.edit || b.promote || 0);
    // who else already uses this email or number (the unique index would refuse it)
    const clash = await DB.prepare("SELECT id, role, name, status FROM users WHERE id <> ?3 AND ((?1 <> '' AND email = ?1) OR (?2 IS NOT NULL AND phone = ?2)) LIMIT 1").bind(email || "", phone, editId).first();
    const who = (c) => `${c.role === "trainer" ? "ترينر" : c.role === "admin" ? "أدمن" : "طالب"} اسمه «${c.name || "بدون اسم"}»${c.status === "blocked" ? " (موقوف)" : ""}`;
    if (b.edit) {
      const t = await DB.prepare("SELECT id FROM users WHERE id = ?1 AND role = 'trainer'").bind(editId).first();
      if (!t) return json({ ok: false, error: "الترينر ده مش موجود" }, 404);
      if (name.length < 2 || !email) return json({ ok: false, error: "الاسم والإيميل مطلوبين" }, 400);
      if (pw && pw.length < 10) return json({ ok: false, error: "الباسورد الجديد لازم 10 حروف على الأقل (أو سيبه فاضي)" }, 400);
      if (clash) return json({ ok: false, error: `الإيميل أو الرقم ده مستخدم في حساب ${who(clash)}` }, 409);
      await DB.prepare("UPDATE users SET name = ?2, phone = ?3, email = ?4 WHERE id = ?1").bind(editId, name, phone, email).run();
      if (pw) await DB.prepare("UPDATE users SET pass = ?2, pw_changed = ?3 WHERE id = ?1").bind(editId, await hashPw(pw), now()).run();
      return json({ ok: true });
    }
    if (name.length < 2 || !email || pw.length < 10) return json({ ok: false, error: "الاسم والإيميل والباسورد (10 حروف) مطلوبين" }, 400);
    if (b.promote) {
      // turn an existing student account into a trainer (the owner confirmed it in the panel)
      const u = await DB.prepare("SELECT id, role FROM users WHERE id = ?1 AND role = 'student'").bind(editId).first();
      if (!u) return json({ ok: false, error: "الحساب ده مش حساب طالب" }, 400);
      if (clash) return json({ ok: false, error: `الإيميل أو الرقم ده مستخدم كمان في حساب ${who(clash)}` }, 409);
      const old = await DB.prepare("SELECT lic_key FROM users WHERE id = ?1").bind(editId).first();
      await DB.batch([DB.prepare("UPDATE users SET role = 'trainer', status = 'active', trainer_id = NULL, name = ?2, phone = ?3, email = ?4, pass = ?5, pw_changed = ?6 WHERE id = ?1").bind(editId, name, phone, email, await hashPw(pw), now()),
        DB.prepare("UPDATE enrollments SET status = 'ended' WHERE user_id = ?1 AND status = 'active'").bind(editId)]);
      try { await setBooksActive(env, old && old.lic_key, false); } catch {}
      return json({ ok: true });
    }
    if (clash) return json({ ok: false, error: `الإيميل أو الرقم ده مستخدم في حساب ${who(clash)}.` + (clash.role === "trainer" ? " عدّله من زرار «تعديل» في الجدول" + (clash.status === "blocked" ? " أو رجّعه بزرار «تشغيل»." : ".") : ""), clash: { id: clash.id, role: clash.role, name: clash.name } }, 409);
    try { await DB.prepare("INSERT INTO users (created, role, name, phone, email, pass, status) VALUES (?1,'trainer',?2,?3,?4,?5,'active')").bind(now(), name, phone, email, await hashPw(pw)).run(); }
    catch { return json({ ok: false, error: "الإيميل أو الرقم مستخدم قبل كده" }, 409); }
    return json({ ok: true });
  }
  if (p === "/api/admin/queue") {
    if (Mth === "GET") {
      await hwTables(env);
      const r = (await DB.prepare(`SELECT s.*, a.title, a.task, a.level, a.model, a.week, a.skill, u.name, u.phone, (SELECT COUNT(*) FROM submissions p WHERE p.user_id = s.user_id AND p.assignment_id = s.assignment_id AND p.id < s.id) tries FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN users u ON u.id = s.user_id WHERE s.status = 'submitted'${mineOnly} ORDER BY s.id LIMIT 200`).all()).results;
      const late = (await DB.prepare(`SELECT u.id, u.name, u.phone, e.current_level, e.start FROM users u JOIN enrollments e ON e.user_id = u.id AND e.status = 'active' WHERE u.status = 'active'${mineOnly}`).all()).results;
      const overdue = [];
      for (const st of late) { const as = await assignmentsFor(env, st.current_level); const done = (await DB.prepare("SELECT DISTINCT assignment_id a FROM submissions WHERE user_id = ?1").bind(st.id).all()).results.map((x) => x.a);
        const od = as.filter((a) => a.required && !done.includes(a.id) && Date.parse(st.start) + a.due_days * 864e5 < Date.now()); if (od.length) overdue.push({ ...st, overdue: od.map((a) => a.title) }); }
      return json({ items: r.map((x) => ({ ...x, ai: x.ai ? JSON.parse(x.ai) : null })), overdue });
    }
    const b = await body(req, 8000);
    const sub = await DB.prepare("SELECT user_id FROM submissions WHERE id = ?1").bind(int(b.id)).first();
    if (!sub || !(await canSee(sub.user_id))) return json({ ok: false, error: "الواجب ده مش لطالب من طلابك" }, 403);
    if (b.redo) {   // «اطلب تعديل»: the student gets the feedback and hands in a new version; it does not count as done
      if (str(b.feedback, 3000).trim().length < 5) return json({ ok: false, error: "اكتب للطالب يعدّل إيه بالظبط" }, 400);
      await DB.prepare("UPDATE submissions SET grade = ?2, feedback = ?3, status = 'redo', reviewed = ?4 WHERE id = ?1").bind(int(b.id), typeof b.grade === "number" ? Math.max(0, Math.min(100, int(b.grade))) : null, str(b.feedback, 3000), now()).run();
      await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(sub.user_id, now(), "🔁 " + str(b.feedback, 3000)).run();
      return json({ ok: true });
    }
    if (typeof b.grade !== "number" || !(b.grade >= 0 && b.grade <= 100)) return json({ ok: false, error: "اكتب الدرجة من 0 لـ 100 الأول" }, 400);
    await DB.prepare("UPDATE submissions SET grade = ?2, feedback = ?3, status = 'reviewed', reviewed = ?4 WHERE id = ?1").bind(int(b.id), Math.max(0, Math.min(100, int(b.grade))), str(b.feedback, 3000), now()).run();
    const s = await DB.prepare("SELECT user_id FROM submissions WHERE id = ?1").bind(int(b.id)).first();
    if (s && str(b.feedback, 3000)) await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(s.user_id, now(), "📝 " + str(b.feedback, 3000)).run();
    if (s && int(b.grade) >= 90) await addPoints(env, s.user_id, PTS.perfect, "excellent homework");
    return json({ ok: true });
  }
  if (p === "/api/admin/exams") {
    if (Mth === "GET") {
      const r = (await DB.prepare(`SELECT x.id, x.user_id, x.level, x.created, x.score, x.detail, x.passed, u.name, u.phone FROM exams x JOIN users u ON u.id = x.user_id WHERE 1=1${mineOnly} ORDER BY (x.passed = 2) DESC, x.id DESC LIMIT 100`).all()).results;
      return json(r.map((x) => ({ ...x, detail: JSON.parse(x.detail || "{}") })));
    }
    const b = await body(req, 4000), x = await DB.prepare("SELECT * FROM exams WHERE id = ?1").bind(int(b.id)).first();
    if (!x || !(await canSee(x.user_id))) return json({ ok: false, error: "الامتحان ده مش لطالب من طلابك" }, 403);
    if (x.passed !== 2) return json({ ok: false, error: "الامتحان ده اتصحح قبل كده" }, 409);
    const D = JSON.parse(x.detail || "{}"), detail = { ...(D.detail || {}) };
    for (const k of ["Schreiben", "Sprechen"]) { if (b[k] == null || b[k] === "") { if (detail[k] == null) return json({ ok: false, error: `اكتب درجة ${k === "Schreiben" ? "الكتابة" : "الكلام"} من 0 لـ 100` }, 400); continue; }
      const v = +b[k]; if (!(v >= 0 && v <= 100)) return json({ ok: false, error: "الدرجات من 0 لـ 100" }, 400); detail[k] = Math.round(v); }
    const vals = Object.values(detail), score = Math.round(vals.reduce((a, c) => a + c, 0) / vals.length), passed = examPassed(detail);
    D.detail = detail; D.reviewer = staff.role + ":" + staff.uid; D.reviewed = now(); D.note = str(b.note, 2000);
    const upd = await DB.prepare("UPDATE exams SET score = ?2, passed = ?3, detail = ?4, created = CASE WHEN ?3 = 0 THEN ?5 ELSE created END WHERE id = ?1 AND passed = 2").bind(x.id, score, passed, JSON.stringify(D), now()).run();
    if (!upd.meta.changes) return json({ ok: false, error: "الامتحان ده اتصحح قبل كده" }, 409);
    const u = await DB.prepare("SELECT * FROM users WHERE id = ?1").bind(x.user_id).first();
    const cert = passed ? await passExam(env, u, await enrollment(env, u.id), x.level, score, detail) : null;
    await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,?3,?4)").bind(u.id, now(), isAdmin ? "admin" : "trainer", `${passed ? "🎉" : "📋"} نتيجة امتحان ${x.level}: ${score}% – ${passed ? "نجحت! الشهادة في «الشهادات»." : "المرة دي معدّتش. راجع مع الترينر وتقدر تعيد بعد 3 أيام."}${D.note ? "\n" + D.note : ""}`).run();
    return json({ ok: true, score, passed: !!passed, cert });
  }
  if (p === "/api/admin/messages") {
    if (Mth === "GET") {
      const uid = int(new URL(req.url).searchParams.get("user"));
      if (uid) { if (!(await canSee(uid))) return json({ ok: false, error: "الطالب ده مش من طلابك" }, 403);
        await DB.prepare("UPDATE messages SET seen = 1 WHERE user_id = ?1 AND sender = 'student'").bind(uid).run();
        return json((await DB.prepare("SELECT * FROM messages WHERE user_id = ?1 ORDER BY id").bind(uid).all()).results); }
      return json((await DB.prepare(`SELECT u.id, u.name, u.phone, MAX(m.created) last, SUM(CASE WHEN m.sender = 'student' AND m.seen = 0 THEN 1 ELSE 0 END) unread FROM messages m JOIN users u ON u.id = m.user_id WHERE 1=1${mineOnly} GROUP BY u.id ORDER BY last DESC LIMIT 200`).all()).results);
    }
    const b = await body(req, 5000);
    if (!(await canSee(b.user))) return json({ ok: false, error: "الطالب ده مش من طلابك" }, 403);
    if (!str(b.body, 3000).trim()) return json({ ok: false, error: "اكتب الرسالة الأول" }, 400);
    await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,?3,?4)").bind(int(b.user), now(), isAdmin ? "admin" : "trainer", str(b.body, 3000)).run();
    return json({ ok: true });
  }
  if (p === "/api/admin/sessions") {
    if (Mth === "GET") return json({ slots: (await DB.prepare("SELECT * FROM slots WHERE kind = 'session' AND starts_at > ?1 ORDER BY starts_at").bind(new Date(Date.now() - 14 * 864e5).toISOString()).all()).results,
      bookings: (await DB.prepare("SELECT b.id, b.slot_id, b.user_id, b.attended, u.name, u.phone FROM bookings b JOIN users u ON u.id = b.user_id JOIN slots s ON s.id = b.slot_id WHERE s.kind = 'session' AND b.status = 'booked' AND s.starts_at > ?1").bind(new Date(Date.now() - 14 * 864e5).toISOString()).all()).results });
    const b = await body(req, 10000);
    if (b.attend) { const bk = await DB.prepare("SELECT * FROM bookings WHERE id = ?1").bind(int(b.attend)).first(); if (bk && !bk.attended) { await DB.prepare("UPDATE bookings SET attended = 1 WHERE id = ?1").bind(bk.id).run(); await addPoints(env, bk.user_id, PTS.session, "session"); } return json({ ok: true }); }
    if ((b.delete || (b.starts || []).length) && !staff.can("sessions")) return json({ ok: false, error: "إضافة وحذف السيشنز محتاجة صلاحية من الأدمن." }, 403);
    if (b.delete) { await DB.prepare("DELETE FROM slots WHERE id = ?1 AND kind = 'session' AND booked = 0").bind(int(b.delete)).run(); return json({ ok: true }); }
    if (b.update) { await DB.prepare("UPDATE slots SET link = ?2 WHERE id = ?1 AND kind = 'session'").bind(int(b.update), str(b.link, 300)).run(); return json({ ok: true }); }
    const list = (b.starts || []).filter((x) => !isNaN(Date.parse(x))).slice(0, 60);
    if (list.length) await DB.batch(list.map((x) => DB.prepare("INSERT INTO slots (starts_at, minutes, kind, capacity, level, title, link) VALUES (?1,?2,'session',?3,?4,?5,?6)").bind(new Date(x).toISOString(), int(b.minutes, 45), Math.max(1, int(b.capacity, 6)), LEVELS.includes(b.level) ? b.level : null, str(b.title, 120), str(b.link, 300))));
    return json({ ok: true, added: list.length });
  }
  if (p === "/api/admin/assignments") {
    if (Mth === "GET") { const lv = new URL(req.url).searchParams.get("level") || "A1"; await assignmentsFor(env, lv); return json((await DB.prepare("SELECT * FROM assignments WHERE level = ?1 ORDER BY COALESCE(week, (due_days + 6) / 7), sort, id").bind(lv).all()).results); }
    if (!staff.can("assign")) return json({ ok: false, error: "تعديل الواجبات محتاج صلاحية من الأدمن." }, 403);
    const b = await body(req, 10000);
    if (str(b.title, 120).trim().length < 2 || str(b.task, 2000).trim().length < 5) return json({ ok: false, error: "اكتب عنوان الواجب والمطلوب فيه الأول" }, 400);
    await hwTables(env);
    // fields that are not sent keep their stored value (an older admin page or a partial edit never wipes week/model/required)
    const old = b.id ? (await DB.prepare("SELECT * FROM assignments WHERE id = ?1").bind(int(b.id)).first()) || {} : {};
    const SK = ["lesen", "hoeren", "schreiben", "sprechen", "pruefung"], sk = SK.includes(b.skill) ? b.skill : old.skill || null;
    const wk = b.week === undefined ? old.week || null : b.week ? Math.max(1, Math.min(52, int(b.week))) : null;
    const dd = b.due_days === undefined || b.due_days === "" ? (wk ? wk * 7 : old.due_days || 7) : int(b.due_days, 7);
    const req1 = b.required === undefined ? (old.required === 0 ? 0 : 1) : b.required === false || b.required === 0 ? 0 : 1;
    const model = b.model === undefined ? old.model || null : str(b.model, 4000).trim() || null;
    if (b.id) await DB.prepare("UPDATE assignments SET title = ?2, task = ?3, due_days = ?4, active = ?5, sort = ?6, week = ?7, skill = ?8, required = ?9, model = ?10 WHERE id = ?1").bind(int(b.id), str(b.title, 120), str(b.task, 2000), dd, b.active ? 1 : 0, int(b.sort), wk, sk, req1, model).run();
    else await DB.prepare("INSERT INTO assignments (level, sort, title, task, due_days, week, skill, required, model, kind) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)").bind(LEVELS.includes(b.level) ? b.level : "A1", int(b.sort, 99), str(b.title, 120), str(b.task, 2000), dd, wk, sk, req1, model, sk === "sprechen" ? "audio" : "both").run();
    return json({ ok: true });
  }
  if (p === "/api/admin/files" && staff.can("files")) {
    if (Mth === "GET") return json((await DB.prepare("SELECT f.*, (SELECT COALESCE(SUM(n),0) FROM downloads WHERE file_id = f.id) dl FROM files f ORDER BY level, id").all()).results);
    if (Mth === "DELETE") { const f = await DB.prepare("SELECT * FROM files WHERE id = ?1").bind(int(new URL(req.url).searchParams.get("id"))).first(); if (f) { await env.UPLOADS.delete(f.r2_key); await DB.prepare("DELETE FROM files WHERE id = ?1").bind(f.id).run(); } return json({ ok: true }); }
    if (Mth === "POST") {
      const q = new URL(req.url).searchParams, lv = q.get("level"), title = str(q.get("title"), 120);
      if (!LEVELS.includes(lv) || !title || (req.headers.get("Content-Type") || "") !== "application/pdf") return json({ ok: false, error: "PDF + مستوى + عنوان" }, 400);
      const key = `files/${lv}/${Date.now()}-${crypto.randomUUID().slice(0, 6)}.pdf`;
      const o = await env.UPLOADS.put(key, req.body, { httpMetadata: { contentType: "application/pdf" } });
      await DB.prepare("INSERT INTO files (created, level, title, r2_key, size) VALUES (?1,?2,?3,?4,?5)").bind(now(), lv, title, key, o.size).run();
      return json({ ok: true });
    }
  }
  return null;
}

// ---------- PDF shop: the PDF edition of the 23 books, cart → order → InstaPay / WhatsApp → receipt → admin approves → download ----------
// Prices, bundles and payment details are editable in the admin (settings key "shop"); the server always computes the total itself.
// The PDFs live in the private R2 bucket (pdf/band<N>.pdf, built by the check-and-deploy workflow) and are only streamed to buyers.
const SHOP_BOOKS = [[1, "A1.1", "Erste Schritte", 13], [2, "A1.2", "Alltag & Verben", 13], [3, "A1.3", "Essen, Haus & Leute", 13], [4, "A1.4", "Unterwegs", 13], [5, "A1.5", "Fälle & Präpositionen", 12],
  [6, "A2.1", "Menschen & Alltag", 32], [7, "A2.2", "Verben, Orte & Gesundheit", 32], [8, "A2.3", "Zuhause, Freizeit & Gesundheit", 32], [9, "A2.4", "Unterwegs & im Alltag", 32], [10, "A2.5", "Leben in Deutschland", 33], [11, "A2.6", "Grammatik, Aussprache & Kultur", 42],
  [21, "B1.1", "Leben, Lernen und Alltag", 25], [22, "B1.2", "Stadt, Land, Leute", 36], [23, "B1.3", "Meinungen & Gewohnheiten", 43], [24, "B1.4", "Sprache im Alltag", 41], [25, "B1.5", "Beziehungen & Werte", 28], [26, "B1.6", "Unterwegs in Deutschland", 20], [27, "B1.7", "Deutsch wie es wirklich ist", 24],
  [12, "B2.1", "Arbeit, Geld & Glück", 23], [13, "B2.2", "Gesellschaft & Meinungen", 23], [14, "B2.3", "Freiheit, Gefühle & Partikeln", 21], [15, "B2.4", "Kultur, Österreich & Schweiz", 23], [16, "B2.5", "Leben, Liebe & Aussprache", 23]]
  .map(([band, code, title, ch]) => ({ band, code, title, ch, level: code.slice(0, 2) }));
const SHOP_BAND = Object.fromEntries(SHOP_BOOKS.map((b) => [b.band, b]));
const DEFAULT_SHOP = {
  active: true, price_book: 85, books: {},   // books: { "<band>": { price, active } } overrides
  bundles: [
    { id: "A1", bands: BANDS.A1, price: 299, old: 425, active: true, name: tri("باقة A1 كاملة (5 كتب)", "Full A1 bundle (5 books)", "A1-Paket (5 Bücher)") },
    { id: "A2", bands: BANDS.A2, price: 349, old: 510, active: true, name: tri("باقة A2 كاملة (6 كتب)", "Full A2 bundle (6 books)", "A2-Paket (6 Bücher)") },
    { id: "B1", bands: BANDS.B1, price: 399, old: 595, active: true, name: tri("باقة B1 كاملة (7 كتب)", "Full B1 bundle (7 books)", "B1-Paket (7 Bücher)") },
    { id: "B2", bands: BANDS.B2, price: 299, old: 425, active: true, name: tri("باقة B2 كاملة (5 كتب)", "Full B2 bundle (5 books)", "B2-Paket (5 Bücher)") },
    { id: "ALL", bands: SHOP_BOOKS.map((b) => b.band), price: 999, old: 1955, active: true, best: true, name: tri("المكتبة كاملة: 23 كتاب من A1 لـ B2", "The whole library: 23 books, A1 to B2", "Die ganze Bibliothek: 23 Bücher, A1 bis B2") },
  ],
  instapay: { handle: "", phone: "", link: "", name: "" },   // shown to the buyer after the order
  whatsapp: "",            // number that gets the order messages (empty = first sales number with WhatsApp)
  dl_per_day: 8,           // downloads per book and buyer per day
  note: tri("", "", ""),
};
async function shopSettings(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'shop'").first().catch(() => null);
  let o = {}; try { o = r ? JSON.parse(r.value) || {} : {}; } catch {}
  return { ...structuredClone(DEFAULT_SHOP), ...o, instapay: { ...DEFAULT_SHOP.instapay, ...(o.instapay || {}) } };
}
async function shopTables(DB) {
  await DB.batch([
    DB.prepare("CREATE TABLE IF NOT EXISTS shop_orders (id TEXT PRIMARY KEY, created TEXT NOT NULL, user_id INTEGER NOT NULL, name TEXT, phone TEXT, email TEXT, items TEXT NOT NULL, bands TEXT NOT NULL, total INTEGER NOT NULL, currency TEXT, method TEXT, status TEXT NOT NULL DEFAULT 'awaiting_payment', receipt_key TEXT, payer_ref TEXT, paid_at TEXT, note TEXT, admin_note TEXT, decided_at TEXT, decided_by TEXT)"),
    DB.prepare("CREATE INDEX IF NOT EXISTS shop_orders_user ON shop_orders(user_id)"),
    DB.prepare("CREATE INDEX IF NOT EXISTS shop_orders_status ON shop_orders(status)"),
    DB.prepare("CREATE TABLE IF NOT EXISTS pdf_grants (user_id INTEGER NOT NULL, band INTEGER NOT NULL, order_id TEXT, created TEXT NOT NULL, downloads INTEGER DEFAULT 0, last_dl TEXT, PRIMARY KEY (user_id, band))"),
  ]);
}
let PDF_MAN = null, PDF_MAN_AT = 0;
async function pdfManifest(env) {     // which PDFs are uploaded (pages, size); cached for 10 minutes per isolate
  if (PDF_MAN && Date.now() - PDF_MAN_AT < 600e3) return PDF_MAN;
  const o = await env.UPLOADS.get("pdf/manifest.json").catch(() => null);
  let m = {}; try { m = o ? Object.fromEntries((JSON.parse(await o.text()).bands || []).map((b) => [b.band, b])) : {}; } catch {}
  PDF_MAN = m; PDF_MAN_AT = Date.now(); return m;
}
function shopCatalog(S, man) {
  const books = SHOP_BOOKS.map((b) => { const o = S.books[b.band] || {}, m = man[b.band];
    return { ...b, price: int(o.price, 0) > 0 ? int(o.price) : int(S.price_book, 85), active: o.active !== false, available: !!m, pages: m ? m.pages : null, mb: m ? Math.round(m.bytes / 1e5) / 10 : null }; })
    .filter((b) => b.active);
  const ok = new Set(books.map((b) => b.band));
  const bundles = (S.bundles || []).filter((x) => x.active !== false && (x.bands || []).length && x.bands.every((n) => ok.has(+n)))
    .map((x) => ({ id: String(x.id), name: x.name, bands: x.bands.map(Number), price: int(x.price), old: int(x.old) || books.filter((b) => x.bands.includes(b.band)).reduce((a, b) => a + b.price, 0), best: !!x.best, available: x.bands.every((n) => books.find((b) => b.band === +n)?.available) }));
  return { books, bundles };
}
const orderId = () => "DD" + [...crypto.getRandomValues(new Uint8Array(6))].map((x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
const SHOP_ST = { awaiting_payment: "مستني الدفع", review: "الإيصال وصل – مستني المراجعة", info: "محتاجين بيانات أو إيصال تاني", approved: "اتفعّل ✓", rejected: "اترفض", cancelled: "اتلغى" };
function orderText(o, S, L = "ar") {
  const it = JSON.parse(o.items || "[]"), cur = L === "ar" ? "ج.م" : "EGP";
  const lines = it.map((x) => `• ${x.title} – ${x.price} ${cur}`).join("\n");
  const T = { ar: ["طلب جديد – متجر كتب PDF من dabei Deutsch", "رقم الطلب", "الاسم", "الموبايل", "الإيميل", "الطلب", "الإجمالي", "طريقة الدفع", "مرجع التحويل", "الإيصال", "اترفع على الموقع ✓", "هبعته هنا في الشات", "لينك المراجعة والتفعيل (للإدارة)"],
    en: ["New order – dabei Deutsch PDF book shop", "Order", "Name", "Phone", "Email", "Items", "Total", "Payment", "Transfer reference", "Receipt", "uploaded on the website ✓", "I will send it here", "Review and activation link (staff)"],
    de: ["Neue Bestellung – PDF-Buchshop von dabei Deutsch", "Bestellung", "Name", "Telefon", "E-Mail", "Artikel", "Summe", "Zahlung", "Überweisungsreferenz", "Beleg", "auf der Website hochgeladen ✓", "schicke ich hier", "Prüfen und freischalten (Team)"] }[L] || [];
  return [T[0], `${T[1]}: ${o.id}`, `${T[2]}: ${o.name || ""}`, `${T[3]}: ${o.phone || ""}`, o.email ? `${T[4]}: ${o.email}` : "", `${T[5]}:\n${lines}`, `${T[6]}: ${o.total} ${cur}`,
    `${T[7]}: ${o.method === "instapay" ? "InstaPay" : o.method === "wallet" ? "Wallet" : "WhatsApp"}`, o.payer_ref ? `${T[8]}: ${o.payer_ref}` : "", `${T[9]}: ${o.receipt_key ? T[10] : T[11]}`].filter(Boolean).join("\n");   // no admin link: the team opens the order by its number inside the admin
}
const shopWa = (S, cfg) => String(S.whatsapp || ((cfg.phones?.sales || []).find((p) => p.whatsapp) || (cfg.phones?.sales || [])[0] || {}).number || "").replace(/\D/g, "").replace(/^0/, "20");
const pubOrder = (o, S, cfg, L) => { const t = orderText(o, S, L); return { id: o.id, created: o.created, items: JSON.parse(o.items || "[]"), bands: JSON.parse(o.bands || "[]"), total: o.total, currency: o.currency, method: o.method,
  status: o.status, paid_at: o.paid_at || null, decided_at: ["approved", "rejected", "info"].includes(o.status) ? o.decided_at || null : null, receipt: !!o.receipt_key, payer_ref: o.payer_ref || "", admin_note: ["rejected", "info"].includes(o.status) ? o.admin_note || "" : "", kind: o.bands === "[]" ? "package" : "books", wa: `https://wa.me/${shopWa(S, cfg)}?text=${encodeURIComponent(t)}` }; };

async function shopApi(req, env, p) {
  const DB = env.DB, Mth = req.method, ip = req.headers.get("CF-Connecting-IP") || "0", q = new URL(req.url).searchParams;
  await shopTables(DB);
  const S = await shopSettings(env), u = await userSession(env, req), L = lang(q.get("lang"));
  if (p === "/api/shop/catalog" && Mth === "GET") {
    const cfg = await getSettings(env), c = shopCatalog(S, await pdfManifest(env));
    const owned = u ? (await DB.prepare("SELECT band FROM pdf_grants WHERE user_id = ?1").bind(u.id).all()).results.map((r) => r.band) : [];
    return json({ ok: true, active: S.active !== false, ...c, currency: cfg.currency, note: S.note, owned, wa: shopWa(S, cfg),
      instapay: { handle: S.instapay.handle || "", phone: S.instapay.phone || "", link: /^https:\/\//.test(S.instapay.link || "") ? S.instapay.link : "", name: S.instapay.name || "" },
      user: u ? { id: u.id, name: u.name, phone: u.phone || "", email: u.email || "" } : null });
  }
  if (!u) return json({ ok: false, error: "login" }, 401);
  const cfg = await getSettings(env);
  if (p === "/api/shop/orders" && Mth === "GET") {
    const o = (await DB.prepare("SELECT * FROM shop_orders WHERE user_id = ?1 ORDER BY created DESC LIMIT 50").bind(u.id).all()).results;
    const man = await pdfManifest(env), g = (await DB.prepare("SELECT band, created, downloads FROM pdf_grants WHERE user_id = ?1").bind(u.id).all()).results;
    return json({ ok: true, orders: o.map((x) => pubOrder(x, S, cfg, L)), books: g.map((x) => ({ ...SHOP_BAND[x.band], band: x.band, since: x.created, downloads: x.downloads, ready: !!man[x.band], pages: man[x.band]?.pages || null })).filter((x) => x.code) });
  }
  // a subscription package, paid by InstaPay like the books: request → receipt → the team approves → enrolment opens
  if (p === "/api/shop/package" && Mth === "POST") {
    if (await limited(env, "so:" + u.id, 12, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 4000), pk = (await getPackages(env)).find((x) => x.id === str(b.id, 40) && !x.coming_soon && x.active !== 0);
    const E3 = { ar: ["الباقة دي مش متاحة دلوقتي.", "اختار المستوى اللي عايز تبدأه.", "عندك طلب اشتراك بإيصال مستني المراجعة. هنرد عليك قريب.", "اكتب رقم موبايل/واتساب صحيح عشان نتواصل معاك."],
      en: ["This package is not available right now.", "Choose the level you want to start.", "You already have a subscription request with a receipt under review. We'll get back to you soon.", "Please enter a valid mobile / WhatsApp number."],
      de: ["Dieses Paket ist gerade nicht verfügbar.", "Wähle das Niveau, mit dem du starten willst.", "Du hast schon eine Abo-Anfrage mit Beleg in Prüfung. Wir melden uns bald.", "Bitte gib eine gültige Handy-/WhatsApp-Nummer an."] }[L];
    if (!pk || !(int(pk.price_new) > 0)) return json({ ok: false, error: E3[0] }, 400);
    const en = pk.ent; let levels = en.levels;
    if (en.pick) { if (!en.pick.includes(b.level)) return json({ ok: false, error: E3[1], pick: en.pick }, 400); levels = [b.level]; }
    if (await DB.prepare("SELECT id FROM shop_orders WHERE user_id = ?1 AND bands = '[]' AND status IN ('review','info')").bind(u.id).first()) return json({ ok: false, error: E3[2] }, 409);
    const name = str(b.name, 80) || u.name, phone = str(b.phone, 30).replace(/[^\d+]/g, "") || u.phone || "";
    if (phone.length < 8) return json({ ok: false, error: E3[3] }, 400);
    const nm = typeof pk.name === "string" ? pk.name : (pk.name || {})[L] || (pk.name || {}).en || (pk.name || {}).ar || pk.id, dur = (pk.duration || {})[L] || (pk.duration || {}).en || "";
    const item = { t: "p", id: pk.id, title: `${nm}${levels.length ? " · " + levels.join(" + ") : ""}${dur ? " · " + dur : ""}`, price: int(pk.price_new), levels, months: en.months, sessions: en.sessions, trainer: en.trainer, manual: en.manual };
    await DB.prepare("UPDATE shop_orders SET status = 'cancelled' WHERE user_id = ?1 AND bands = '[]' AND status = 'awaiting_payment'").bind(u.id).run();
    const o = { id: orderId(), created: now(), user_id: u.id, name, phone, email: u.email || "", items: JSON.stringify([item]), bands: "[]", total: item.price, currency: "EGP", method: b.method === "whatsapp" ? "whatsapp" : "instapay", note: str(b.note, 500) };
    await DB.prepare("INSERT INTO shop_orders (id, created, user_id, name, phone, email, items, bands, total, currency, method, note) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)")
      .bind(o.id, o.created, o.user_id, o.name, o.phone, o.email, o.items, o.bands, o.total, o.currency, o.method, o.note).run();
    return json({ ok: true, order: pubOrder({ ...o, status: "awaiting_payment" }, S, cfg, L) });
  }
  if (p === "/api/shop/order" && Mth === "POST") {
    if (S.active === false) return json({ ok: false, error: { ar: "المتجر متوقف مؤقتًا.", en: "The shop is paused.", de: "Der Shop ist pausiert." }[L] }, 403);
    if (await limited(env, "so:" + u.id, 12, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const b = await body(req, 8000), { books, bundles } = shopCatalog(S, await pdfManifest(env));
    const owned = new Set((await DB.prepare("SELECT band FROM pdf_grants WHERE user_id = ?1").bind(u.id).all()).results.map((r) => r.band));
    const items = [], bands = new Set();
    for (const x of (Array.isArray(b.items) ? b.items : []).slice(0, 40)) {
      if (x.t === "k") { const k = bundles.find((y) => y.id === String(x.id)); if (k && k.available && !items.some((i) => i.t === "k" && i.id === k.id)) { items.push({ t: "k", id: k.id, title: L === "ar" ? k.name.ar : k.name[L] || k.name.en, price: k.price, bands: k.bands }); k.bands.forEach((n) => bands.add(n)); } }
      else { const bk = books.find((y) => y.band === int(x.id)); if (bk && bk.available && !items.some((i) => i.t === "b" && i.id === bk.band)) items.push({ t: "b", id: bk.band, title: `${bk.code} – ${bk.title}`, price: bk.price, bands: [bk.band] }); }
    }
    // a single book that a bundle in the same order already has is dropped; books the buyer already owns are not sold again
    const fin = items.filter((i) => i.t === "k" || !items.some((k) => k.t === "k" && k.bands.includes(i.id))).filter((i) => i.t === "k" || !owned.has(i.id));
    fin.filter((i) => i.t === "b").forEach((i) => bands.add(i.id));
    const newBands = [...bands].filter((n) => !owned.has(n));
    if (!fin.length || !newBands.length) return json({ ok: false, error: { ar: "السلة فاضية أو الكتب دي عندك بالفعل.", en: "Your cart is empty or you already own these books.", de: "Der Warenkorb ist leer oder du hast diese Bücher schon." }[L] }, 400);
    const name = str(b.name, 80) || u.name, phone = str(b.phone, 30).replace(/[^\d+]/g, "") || u.phone || "";
    if (phone.length < 8) return json({ ok: false, error: { ar: "اكتب رقم موبايل/واتساب صحيح عشان نتواصل معاك.", en: "Please enter a valid mobile / WhatsApp number.", de: "Bitte gib eine gültige Handy-/WhatsApp-Nummer an." }[L] }, 400);
    const total = fin.reduce((a, i) => a + i.price, 0), method = ["instapay", "wallet", "whatsapp"].includes(b.method) ? b.method : "instapay";
    // one open order at a time: a new checkout replaces the unpaid one
    await DB.prepare("UPDATE shop_orders SET status = 'cancelled' WHERE user_id = ?1 AND status = 'awaiting_payment' AND bands <> '[]'").bind(u.id).run();
    const o = { id: orderId(), created: now(), user_id: u.id, name, phone, email: u.email || "", items: JSON.stringify(fin), bands: JSON.stringify(newBands.sort((a, c) => a - c)), total, currency: "EGP", method, note: str(b.note, 500) };
    await DB.prepare("INSERT INTO shop_orders (id, created, user_id, name, phone, email, items, bands, total, currency, method, note) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12)")
      .bind(o.id, o.created, o.user_id, o.name, o.phone, o.email, o.items, o.bands, o.total, o.currency, o.method, o.note).run();
    return json({ ok: true, order: pubOrder({ ...o, status: "awaiting_payment" }, S, cfg, L) });
  }
  if (p === "/api/shop/receipt" && Mth === "POST") {
    if (await limited(env, "sr:" + u.id, 20, 3600)) return json({ ok: false, error: msg(req, "many") }, 429);
    const o = await DB.prepare("SELECT * FROM shop_orders WHERE id = ?1 AND user_id = ?2").bind(str(q.get("id"), 20), u.id).first();
    if (!o || !["awaiting_payment", "review", "rejected", "info"].includes(o.status)) return json({ ok: false, error: "order" }, 404);
    const type = (req.headers.get("Content-Type") || "").split(";")[0], ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "application/pdf": "pdf" }[type];
    if (!ext) return json({ ok: false, error: { ar: "ارفع صورة (JPG / PNG) أو PDF.", en: "Upload a picture (JPG / PNG) or a PDF.", de: "Lade ein Bild (JPG / PNG) oder ein PDF hoch." }[L] }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 8e6 || buf.byteLength < 2000) return json({ ok: false, error: { ar: "حجم الملف لازم يكون أقل من 8 ميجا.", en: "The file must be smaller than 8 MB.", de: "Die Datei muss kleiner als 8 MB sein." }[L] }, 413);
    const key = `receipts/${o.id}/${Date.now()}.${ext}`;
    await env.UPLOADS.put(key, buf, { httpMetadata: { contentType: type }, customMetadata: { order: o.id, user: String(u.id) } });
    await DB.prepare("UPDATE shop_orders SET receipt_key = ?2, payer_ref = ?3, paid_at = ?4, status = 'review' WHERE id = ?1").bind(o.id, key, str(q.get("ref"), 80) || o.payer_ref, now()).run();
    const n = await DB.prepare("SELECT * FROM shop_orders WHERE id = ?1").bind(o.id).first();
    return json({ ok: true, order: pubOrder(n, S, cfg, L) });
  }
  if (p === "/api/shop/cancel" && Mth === "POST") {
    const b = await body(req, 500);
    await DB.prepare("UPDATE shop_orders SET status = 'cancelled' WHERE id = ?1 AND user_id = ?2 AND status = 'awaiting_payment'").bind(str(b.id, 20), u.id).run();
    return json({ ok: true });
  }
  if (p === "/api/shop/pdf" && Mth === "GET") {
    const band = int(q.get("band")), g = await DB.prepare("SELECT * FROM pdf_grants WHERE user_id = ?1 AND band = ?2").bind(u.id, band).first();
    if (!g || !SHOP_BAND[band]) return json({ ok: false, error: "not yours" }, 403);
    if (await limited(env, `pdl:${u.id}:${band}`, Math.max(1, int(S.dl_per_day, 8)), 86400)) return json({ ok: false, error: { ar: "وصلت لحد التحميل النهارده للكتاب ده. جرّب بكرة.", en: "Daily download limit for this book reached. Try again tomorrow.", de: "Tageslimit für dieses Buch erreicht. Versuch es morgen wieder." }[L] }, 429);
    const f = await env.UPLOADS.get(`pdf/band${band}.pdf`);
    if (!f) return json({ ok: false, error: { ar: "الملف بيتجهز، جرّب كمان شوية.", en: "The file is being prepared, please try again later.", de: "Die Datei wird vorbereitet, bitte später erneut versuchen." }[L] }, 404);
    await DB.prepare("UPDATE pdf_grants SET downloads = downloads + 1, last_dl = ?3 WHERE user_id = ?1 AND band = ?2").bind(u.id, band, now()).run();
    const b = SHOP_BAND[band], fn = `dabei-Deutsch_${b.code}_${b.title.replace(/[^\w]+/g, "-")}.pdf`.replace(/-+/g, "-");
    return new Response(f.body, { headers: { "Content-Type": "application/pdf", "Content-Length": String(f.size), "Content-Disposition": `attachment; filename="${fn}"`, "Cache-Control": "private, no-store", ...H } });
  }
  return json({ ok: false }, 404);
}

async function adminShop(req, env, p, staff) {
  const DB = env.DB, Mth = req.method, q = new URL(req.url).searchParams;
  await shopTables(DB);
  const S = await shopSettings(env), cfg = await getSettings(env);
  if (p === "/api/admin/shop/settings") {
    if (Mth === "GET") { const man = await pdfManifest(env); return json({ ok: true, shop: S, books: SHOP_BOOKS.map((b) => ({ ...b, pdf: man[b.band] || null })), defaults: DEFAULT_SHOP }); }
    if (Mth === "PUT" && staff.role === "admin") {
      const b = (await body(req, 60000)).shop || {}, clean = {
        active: b.active !== false, price_book: Math.max(1, int(b.price_book, 85)), dl_per_day: Math.min(50, Math.max(1, int(b.dl_per_day, 8))),
        books: Object.fromEntries(Object.entries(b.books || {}).filter(([k]) => SHOP_BAND[+k]).map(([k, v]) => [k, { price: int(v.price, 0) > 0 ? int(v.price) : null, active: v.active !== false }])),
        bundles: (b.bundles || []).slice(0, 20).map((x, i) => ({ id: str(x.id, 20).replace(/[^\w-]/g, "") || "K" + i, bands: [...new Set((x.bands || []).map(Number).filter((n) => SHOP_BAND[n]))], price: Math.max(1, int(x.price, 1)), old: int(x.old, 0) || null,
          active: x.active !== false, best: !!x.best, name: { ar: str(x.name?.ar, 120), en: str(x.name?.en, 120), de: str(x.name?.de, 120) } })).filter((x) => x.bands.length),
        instapay: { handle: str(b.instapay?.handle, 80), phone: str(b.instapay?.phone, 30), link: /^https:\/\//.test(b.instapay?.link || "") ? str(b.instapay.link, 300) : "", name: str(b.instapay?.name, 80) },
        whatsapp: str(b.whatsapp, 30).replace(/[^\d+]/g, ""), note: { ar: str(b.note?.ar, 400), en: str(b.note?.en, 400), de: str(b.note?.de, 400) },
      };
      await DB.prepare("INSERT INTO settings (key, value) VALUES ('shop', ?1) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(clean)).run();
      return json({ ok: true });
    }
  }
  if (p === "/api/admin/shop/orders" && Mth === "GET") {
    const st = q.get("status") || "", id = str(q.get("id"), 20);
    const rows = (await DB.prepare(`SELECT o.*, u.name uname, u.phone uphone, u.email uemail FROM shop_orders o LEFT JOIN users u ON u.id = o.user_id
      WHERE (?1 = '' OR o.status = ?1) AND (?2 = '' OR o.id = ?2) ORDER BY CASE o.status WHEN 'review' THEN 0 WHEN 'awaiting_payment' THEN 1 ELSE 2 END, o.created DESC LIMIT 300`).bind(st, id).all()).results;
    const sum = (await DB.prepare("SELECT status, COUNT(*) n, SUM(total) t FROM shop_orders GROUP BY status").all()).results;
    return json({ ok: true, orders: rows.map((o) => ({ ...o, items: JSON.parse(o.items || "[]"), bands: JSON.parse(o.bands || "[]"), wa_customer: o.phone ? `https://wa.me/${String(o.phone).replace(/\D/g, "").replace(/^0/, "20")}` : "" })), summary: sum });
  }
  if (p === "/api/admin/shop/receipt" && Mth === "GET") {
    const o = await DB.prepare("SELECT receipt_key FROM shop_orders WHERE id = ?1").bind(str(q.get("id"), 20)).first();
    const f = o && o.receipt_key ? await env.UPLOADS.get(o.receipt_key) : null;
    if (!f) return json({ ok: false, error: "مفيش إيصال مرفوع للطلب ده." }, 404);
    return new Response(f.body, { headers: { "Content-Type": f.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "private, no-store", "Content-Disposition": "inline", ...H } });
  }
  if (p === "/api/admin/shop/order" && Mth === "POST") {
    const b = await body(req, 4000), o = await DB.prepare("SELECT * FROM shop_orders WHERE id = ?1").bind(str(b.id, 20)).first();
    if (!o) return json({ ok: false, error: "الطلب مش موجود." }, 404);
    const by = staff.role === "admin" ? "admin" : "trainer:" + staff.uid, bands = JSON.parse(o.bands || "[]");
    const pit = JSON.parse(o.items || "[]").find((i) => i.t === "p");
    if (b.action === "approve" && pit) {
      if (o.status === "approved") return json({ ok: true, already: true });
      if (o.status === "cancelled") return json({ ok: false, error: "الطلب ده اتلغى من العميل. خليه يعمل طلب جديد." }, 400);
      if (!staff.can("manage_students")) return json({ ok: false, error: "تفعيل الاشتراك محتاج صلاحية «تفعيل وإيقاف الطلاب»." }, 403);
      const su = await DB.prepare("SELECT * FROM users WHERE id = ?1 AND role = 'student'").bind(o.user_id).first(); if (!su) return json({ ok: false, error: "الطالب مش موجود." }, 404);
      const levels = (Array.isArray(b.levels) && b.levels.length ? b.levels : pit.levels || []).filter((l) => LEVELS.includes(l));
      if (!levels.length) return json({ ok: false, error: "اختار المستوى اللي هيتفتح للطالب." }, 400);
      // the same order can never enrol twice: the status flips first, only if it is still open
      const lock = await DB.prepare("UPDATE shop_orders SET status = 'approved', decided_at = ?2, decided_by = ?3, admin_note = ?4 WHERE id = ?1 AND status IN ('review','awaiting_payment','rejected','info')").bind(o.id, now(), by, str(b.note, 500)).run();
      if (!lock.meta || !lock.meta.changes) return json({ ok: true, already: true });
      const r = await enrollUser(env, su, { levels, package: pit.id, months: int(b.months, pit.months || 3), sessions: int(b.sessions, pit.sessions || 0), ...(b.trainer_id ? { trainer_id: b.trainer_id } : {}) });
      if (!r.ok) { await DB.prepare("UPDATE shop_orders SET status = ?2 WHERE id = ?1").bind(o.id, o.status).run(); return json(r, 400); }
      await DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(o.user_id, now(), `✅ اشتراكك (${pit.title}) اتفعّل – المستويات المفتوحة: ${levels.join(" + ")} لحد ${r.end.slice(0, 10)}. ادخل من ${SITE}/app/`).run();
      return json({ ok: true, enrolled: levels, wa_customer: o.phone ? `https://wa.me/${String(o.phone).replace(/\D/g, "").replace(/^0/, "20")}?text=${encodeURIComponent(`أهلاً ${o.name || ""} 👋\nاشتراكك في dabei Deutsch (${pit.title}) اتفعّل ✓\nادخل وابدأ من هنا: ${SITE}/app/\nبالتوفيق!`)}` : "" });
    }
    if (b.action === "info") {
      if (!["review", "awaiting_payment", "rejected"].includes(o.status)) return json({ ok: false, error: "الطلب ده مش مستني مراجعة." }, 400);
      const note = str(b.note, 500) || "محتاجين إيصال أوضح أو رقم العملية.";
      await DB.batch([DB.prepare("UPDATE shop_orders SET status = 'info', decided_at = ?2, decided_by = ?3, admin_note = ?4 WHERE id = ?1").bind(o.id, now(), by, note),
        DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(o.user_id, now(), `🧾 طلبك ${o.id}: ${note} – ارفع الإيصال تاني من ${SITE}/shop/orders/?id=${o.id}`)]);
      return json({ ok: true });
    }
    if (b.action === "approve") {
      if (o.status === "approved") return json({ ok: true, already: true });
      if (o.status === "cancelled") return json({ ok: false, error: "الطلب ده اتلغى من العميل. خليه يعمل طلب جديد." }, 400);
      await DB.batch([...bands.map((n) => DB.prepare("INSERT INTO pdf_grants (user_id, band, order_id, created) VALUES (?1,?2,?3,?4) ON CONFLICT(user_id, band) DO NOTHING").bind(o.user_id, n, o.id, now())),
        DB.prepare("UPDATE shop_orders SET status = 'approved', decided_at = ?2, decided_by = ?3, admin_note = ?4 WHERE id = ?1").bind(o.id, now(), by, str(b.note, 500)),
        DB.prepare("INSERT INTO messages (user_id, created, sender, body) VALUES (?1,?2,'trainer',?3)").bind(o.user_id, now(), `📚 طلبك ${o.id} اتفعّل ✓ – الكتب PDF جاهزة للتحميل من ${SITE}/shop/orders/?id=${o.id}`)]);
      return json({ ok: true, wa_customer: o.phone ? `https://wa.me/${String(o.phone).replace(/\D/g, "").replace(/^0/, "20")}?text=${encodeURIComponent(`أهلاً ${o.name || ""} 👋\nطلبك رقم ${o.id} من متجر كتب dabei Deutsch اتفعّل ✓\nحمّل الكتب PDF من هنا (بنفس حسابك): ${SITE}/shop/orders/?id=${o.id}\nبالتوفيق!`)}` : "" });
    }
    if (b.action === "reject") {
      if (o.status === "approved") return json({ ok: false, error: pit ? "الاشتراك متفعّل. لإيقافه استخدم «الطلاب» ← إيقاف." : "الطلب متفعّل. لو عايز تسحب الكتب استخدم «سحب التفعيل»." }, 400);
      await DB.prepare("UPDATE shop_orders SET status = 'rejected', decided_at = ?2, decided_by = ?3, admin_note = ?4 WHERE id = ?1").bind(o.id, now(), by, str(b.note, 500) || "الإيصال مش واضح أو المبلغ مش مطابق.").run();
      return json({ ok: true });
    }
    if (b.action === "revoke" && staff.role === "admin" && !pit) {
      await DB.batch([DB.prepare("DELETE FROM pdf_grants WHERE user_id = ?1 AND order_id = ?2").bind(o.user_id, o.id), DB.prepare("UPDATE shop_orders SET status = 'rejected', decided_at = ?2, decided_by = ?3, admin_note = ?4 WHERE id = ?1").bind(o.id, now(), by, str(b.note, 500) || "اتسحب التفعيل.")]);
      return json({ ok: true });
    }
    if (b.action === "note") { await DB.prepare("UPDATE shop_orders SET admin_note = ?2 WHERE id = ?1").bind(o.id, str(b.note, 500)).run(); return json({ ok: true }); }
    return json({ ok: false }, 400);
  }
  return json({ ok: false }, 404);
}

// ---------------------------------------------------------------------------------------------------------------
// DABEI ARCADE – three story games for subscribers (docs/arcade). Everything that decides access is here, on the
// server: the feature flag, which games a package opens, the daily learning mission that unlocks play, the daily
// session allowance (one atomic counter row per student and day), the one-time 24-hour demo, checkpoints and the
// premium media. Nothing here deletes progress; an ended subscription only stops new sessions.
const ARCADE_GAMES = ["last60", "lieordie", "germanlife"];
const ARCADE_DEFAULT = {
  enabled: false, staff_only: true,                       // off for everyone until the team switches it on; then staff only until staff_only = false
  released: { last60: ["c1"], lieordie: Array.from({ length: 35 }, (_, i) => `s0${1 + Math.floor(i / 5)}0${1 + (i % 5)}`), germanlife: [] },
  demo: { game: "last60", chapter: "c1", hours: 24 },
  tiers: { entry: { games: ["last60"], daily: 2 }, middle: { games: ["last60", "lieordie"], daily: 2 }, top: { games: ARCADE_GAMES, daily: 3 } },
  plan_tier: { a1: "entry", a2: "entry", b1: "entry", b2: "entry", exam: "entry", pro: "middle", ziel: "top", komplett: "top" },
  default_tier: "entry", mission_goal: 3,
};
let arcadeReady = false;
async function arcadeTables(env) {
  if (arcadeReady) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS arcade_runs (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, game TEXT NOT NULL, chapter TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, created TEXT NOT NULL, updated TEXT NOT NULL, ver INTEGER DEFAULT 0, state TEXT, idem TEXT NOT NULL)"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS arcade_runs_idem ON arcade_runs(user_id, idem)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS arcade_runs_user ON arcade_runs(user_id, game, chapter)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS arcade_daily (user_id INTEGER NOT NULL, day TEXT NOT NULL, allowance INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0, plan TEXT, updated TEXT, PRIMARY KEY (user_id, day))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS arcade_trial (user_id INTEGER PRIMARY KEY, game TEXT NOT NULL, chapter TEXT NOT NULL, started TEXT NOT NULL, expires TEXT NOT NULL)"),
    // best result per stage (all time + this week); the weekly ranking sums week_best of the current ISO week
    env.DB.prepare("CREATE TABLE IF NOT EXISTS arcade_best (user_id INTEGER NOT NULL, game TEXT NOT NULL, chapter TEXT NOT NULL, best INTEGER NOT NULL, secs INTEGER, week TEXT NOT NULL, week_best INTEGER NOT NULL, week_secs INTEGER, updated TEXT NOT NULL, PRIMARY KEY (user_id, game, chapter))"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS arcade_best_week ON arcade_best(game, week)"),
  ]);
  // server-side scoring state of a run (answers already judged, points, tries); added later, so ALTER once
  await env.DB.prepare("ALTER TABLE arcade_runs ADD COLUMN srv TEXT").run().catch(() => {});
  arcadeReady = true;
}
async function arcadeSettings(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key = 'arcade'").first().catch(() => null);
  let s = {}; try { s = r ? JSON.parse(r.value) || {} : {}; } catch {}
  return { ...ARCADE_DEFAULT, ...s, tiers: Object.fromEntries(Object.keys(ARCADE_DEFAULT.tiers).map((k) => [k, { ...ARCADE_DEFAULT.tiers[k], ...((s.tiers || {})[k] || {}) }])), plan_tier: { ...ARCADE_DEFAULT.plan_tier, ...(s.plan_tier || {}) }, released: { ...ARCADE_DEFAULT.released, ...(s.released || {}) }, demo: { ...ARCADE_DEFAULT.demo, ...(s.demo || {}) } };
}
// the student's own calendar day (sent by the app), accepted only within a day of the server's date
function arcadeDay(d) {
  const t = Date.parse(String(d || "") + "T12:00:00Z"); if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d)) || !t) return today();
  return Math.abs(t - Date.now()) <= 36 * 36e5 ? String(d) : today();
}
// who may play what today. staff = the admin's preview account or a signed-in admin (testing, no mission gate)
async function arcadeAccess(env, req, u, day) {
  const S = await arcadeSettings(env); await arcadeTables(env);
  const staff = (u && u.role === "preview") || !!(await adminSession(env, req).catch(() => null));
  const open = staff || (S.enabled && !S.staff_only);
  const A = { open, staff, flag: { enabled: !!S.enabled, staff_only: !!S.staff_only }, day, released: S.released, demo: S.demo, games: [], daily: 0, used: 0, tier: null, mission: null, trial: null, paid: false, reason: "" };
  if (!open) { A.reason = "closed"; return A; }
  if (staff) { A.games = ARCADE_GAMES.slice(); A.daily = 99; A.tier = "staff"; A.paid = true; A.mission = { done: true, n: 0, goal: 0 }; }
  else if (u) {
    const E = await entitlements(env, req, u);
    if (E.paid) {
      const e = await enrollment(env, u.id), tier = S.plan_tier[String((e && e.package) || "").toLowerCase()] || S.default_tier, T = S.tiers[tier] || S.tiers.entry;
      A.paid = true; A.tier = tier; A.games = (T.games || []).filter((g) => ARCADE_GAMES.includes(g)); A.daily = Math.max(0, int(T.daily, 2));
      // the daily learning mission: the platform's own daily goal (activities finished today, synced from the app)
      await learnTable(env.DB);
      const r = await env.DB.prepare("SELECT data FROM learn_progress WHERE user_id = ?1").bind(u.id).first();
      let d = {}; try { d = r ? JSON.parse(r.data) : {}; } catch {}
      const goal = Math.max(1, int(d.goal, S.mission_goal)), n = int((d.days || {})[day], 0);
      A.mission = { done: n >= goal, n, goal };
    } else if (E.expired) A.reason = "expired";
    const t = await env.DB.prepare("SELECT * FROM arcade_trial WHERE user_id = ?1").bind(u.id).first();
    if (t) A.trial = { game: t.game, chapter: t.chapter, expires: t.expires, active: Date.parse(t.expires) > Date.now() };
    else if (!A.paid) A.trial = { available: true, game: S.demo.game, chapter: S.demo.chapter, hours: S.demo.hours };
    const L = await env.DB.prepare("SELECT used FROM arcade_daily WHERE user_id = ?1 AND day = ?2").bind(u.id, day).first();
    A.used = L ? L.used : 0;
    if (!A.paid && !(A.trial && A.trial.active)) A.reason = A.reason || (A.trial && A.trial.available ? "trial" : "subscribe");
  }
  return A;
}
// may this account open this chapter right now? (kind: "paid" | "trial" | "staff")
function arcadeMay(A, game, chapter) {
  if (!A.open || !ARCADE_GAMES.includes(game) || !((A.released[game] || []).includes(chapter) || A.staff)) return null;
  if (A.staff) return "staff";
  if (A.paid && A.games.includes(game)) return "paid";
  if (A.trial && A.trial.active && A.trial.game === game && A.trial.chapter === chapter) return "trial";
  return null;
}
const arcadeRun = (r) => r && { id: r.id, game: r.game, chapter: r.chapter, day: r.day, kind: r.kind, status: r.status, created: r.created, updated: r.updated, ver: r.ver, state: (() => { try { return JSON.parse(r.state || "null"); } catch { return null; } })(), srv: (() => { try { return JSON.parse(r.srv || "null"); } catch { return null; } })() };
async function arcadeApi(req, env, p, Mth, u) {
  const DB = env.DB;
  if (p === "/api/me/arcade" && Mth === "GET") {
    const A = await arcadeAccess(env, req, u, arcadeDay(new URL(req.url).searchParams.get("day")));
    if (!A.open) return json({ ok: true, arcade: { open: false } }, 200, { "Cache-Control": "no-store" });
    const runs = (await DB.prepare("SELECT * FROM arcade_runs WHERE user_id = ?1 ORDER BY updated DESC LIMIT 30").bind(u.id).all()).results || [];
    return json({ ok: true, arcade: { ...A, left: Math.max(0, A.daily - A.used), runs: runs.map(arcadeRun) } }, 200, { "Cache-Control": "no-store" });
  }
  if (p === "/api/me/arcade/trial" && Mth === "POST") {
    if (await limited(env, "arct:" + u.id, 10, 3600)) return json({ ok: false, error: "rate" }, 429);
    const A = await arcadeAccess(env, req, u, today());
    if (!A.open) return json({ ok: false, error: "closed" }, 403);
    if (A.paid) return json({ ok: false, error: "paid" }, 409);
    const S = await arcadeSettings(env), hrs = Math.min(72, Math.max(1, int(S.demo.hours, 24))), st = new Date(), ex = new Date(st.getTime() + hrs * 36e5);
    // once per account, ever: the row is never deleted, so refreshing, another device or a cleared browser change nothing
    const r = await DB.prepare("INSERT OR IGNORE INTO arcade_trial (user_id, game, chapter, started, expires) VALUES (?1,?2,?3,?4,?5)").bind(u.id, S.demo.game, S.demo.chapter, st.toISOString(), ex.toISOString()).run();
    if (!r.meta.changes) return json({ ok: false, error: "used" }, 409);
    return json({ ok: true, trial: { game: S.demo.game, chapter: S.demo.chapter, expires: ex.toISOString(), active: true } });
  }
  if (p === "/api/me/arcade/start" && Mth === "POST") {
    if (await limited(env, "arcs:" + u.id, 30, 600)) return json({ ok: false, error: "rate" }, 429);
    const b = await body(req, 1000), game = str(b.game, 20), chapter = str(b.chapter, 20), idem = str(b.idem, 64).replace(/[^\w-]/g, "");
    if (!idem || idem.length < 8) return json({ ok: false, error: "idem" }, 400);
    const day = arcadeDay(b.day), A = await arcadeAccess(env, req, u, day), kind = arcadeMay(A, game, chapter);
    if (!kind) return json({ ok: false, error: A.open ? (A.reason || "locked") : "closed" }, 403);
    if (game === "lieordie" && !(await lodOpen(env, u, A, chapter))) return json({ ok: false, error: "order" }, 403);
    const same = await DB.prepare("SELECT * FROM arcade_runs WHERE user_id = ?1 AND idem = ?2").bind(u.id, idem).first();
    if (same) return json({ ok: true, run: arcadeRun(same), resumed: true });
    // an unfinished run of this chapter is continued, never charged again
    const open = await DB.prepare("SELECT * FROM arcade_runs WHERE user_id = ?1 AND game = ?2 AND chapter = ?3 AND status IN ('active','paused') ORDER BY updated DESC LIMIT 1").bind(u.id, game, chapter).first();
    if (open && !b.fresh) return json({ ok: true, run: arcadeRun(open), resumed: true });
    if (kind === "paid" && !A.mission.done) return json({ ok: false, error: "mission", mission: A.mission }, 403);
    const id = "r" + crypto.randomUUID().replace(/-/g, "").slice(0, 20), t = now();
    const ins = await DB.prepare("INSERT OR IGNORE INTO arcade_runs (id, user_id, game, chapter, day, kind, status, created, updated, ver, state, idem) VALUES (?1,?2,?3,?4,?5,?6,'active',?7,?7,0,NULL,?8)").bind(id, u.id, game, chapter, day, kind, t, idem).run();
    if (!ins.meta.changes) { const r = await DB.prepare("SELECT * FROM arcade_runs WHERE user_id = ?1 AND idem = ?2").bind(u.id, idem).first(); return json({ ok: true, run: arcadeRun(r), resumed: true }); }
    if (kind === "paid") {
      // one conditional UPDATE: two requests at the same moment can never both take the last session of the day
      await DB.prepare("INSERT OR IGNORE INTO arcade_daily (user_id, day, allowance, used, plan, updated) VALUES (?1,?2,?3,0,?4,?5)").bind(u.id, day, A.daily, A.tier, t).run();
      const c = await DB.prepare("UPDATE arcade_daily SET used = used + 1, updated = ?3 WHERE user_id = ?1 AND day = ?2 AND used < allowance RETURNING used").bind(u.id, day, t).first();
      if (!c) { await DB.prepare("DELETE FROM arcade_runs WHERE id = ?1 AND ver = 0").bind(id).run(); return json({ ok: false, error: "limit", daily: A.daily }, 429); }
      if (open) await DB.prepare("UPDATE arcade_runs SET status = 'abandoned', updated = ?2 WHERE id = ?1").bind(open.id, t).run();
    }
    return json({ ok: true, run: arcadeRun(await DB.prepare("SELECT * FROM arcade_runs WHERE id = ?1").bind(id).first()) });
  }
  if (p === "/api/me/arcade/save" && Mth === "POST") {
    if (await limited(env, "arcv:" + u.id, 120, 600)) return json({ ok: false, error: "rate" }, 429);
    let b; try { b = await body(req, 24000); } catch { return json({ ok: false, error: "too large" }, 413); }
    const r = await DB.prepare("SELECT * FROM arcade_runs WHERE id = ?1 AND user_id = ?2").bind(str(b.id, 30), u.id).first();
    if (!r) return json({ ok: false, error: "run" }, 404);
    if (r.status === "completed" || r.status === "abandoned") return json({ ok: false, error: "closed", run: arcadeRun(r) }, 409);
    const ver = int(b.ver, 0), st = JSON.stringify(b.state ?? null); if (st.length > 16000) return json({ ok: false, error: "too large" }, 413);
    const status = ["active", "paused", "completed"].includes(b.status) ? b.status : "active";
    // a checkpoint only replaces an older one: another device with an older copy gets the newer state back
    const w = await DB.prepare("UPDATE arcade_runs SET state = ?3, ver = ?4, status = ?5, updated = ?6 WHERE id = ?1 AND user_id = ?2 AND ver < ?4").bind(r.id, u.id, st, ver, status, now()).run();
    if (!w.meta.changes) return json({ ok: false, error: "stale", run: arcadeRun(await DB.prepare("SELECT * FROM arcade_runs WHERE id = ?1").bind(r.id).first()) }, 409);
    return json({ ok: true, ver });
  }
  if (p === "/api/me/arcade/lod" && Mth === "GET") return lodHome(env, req, u, new URL(req.url).searchParams);
  if (p === "/api/me/arcade/life" && Mth === "GET") return lifeHome(env, req, u, new URL(req.url).searchParams);
  if (p === "/api/me/arcade/life/act" && Mth === "POST") {
    if (await limited(env, "arcl:" + u.id, 400, 600)) return json({ ok: false, error: "rate" }, 429);
    let b; try { b = await body(req, 2000); } catch { return json({ ok: false, error: "too large" }, 413); }
    return lifeAct(env, req, u, b);
  }
  if (p === "/api/me/arcade/life/prefs" && Mth === "POST") {
    if (await limited(env, "arcp:" + u.id, 60, 600)) return json({ ok: false, error: "rate" }, 429);
    return lifePrefs(env, req, u, await body(req, 1000));
  }
  // the admin's preview account only: start the life again (testing); a student's life is never deleted
  if (p === "/api/me/arcade/life/reset" && Mth === "POST") {
    if (u.role !== "preview") return json({ ok: false, error: "preview account only" }, 403);   // never a real student's life
    await lifeTables(env);
    await DB.batch([DB.prepare("DELETE FROM life_state WHERE user_id = ?1").bind(u.id), DB.prepare("DELETE FROM life_log WHERE user_id = ?1").bind(u.id),
      DB.prepare("UPDATE arcade_runs SET status = 'abandoned', updated = ?2 WHERE user_id = ?1 AND game = 'germanlife' AND status IN ('active','paused')").bind(u.id, now())]);
    return json({ ok: true });
  }
  if (p === "/api/me/arcade/answer" && Mth === "POST") {
    if (await limited(env, "arca:" + u.id, 400, 600)) return json({ ok: false, error: "rate" }, 429);
    let b; try { b = await body(req, 4000); } catch { return json({ ok: false, error: "too large" }, 413); }
    return lodAnswer(env, u, b);
  }
  return null;
}

// ---- LIE OR DIE: answers are judged here, never in the browser. key.json (answers + explanations) is read from the
// private bucket and is never served (arcadeMedia refuses key*). Points: right at the first try = full, second = half,
// later = nothing; after three wrong tries the answer is shown with its reason. Rhythm statements: one try each; if
// credibility runs out the student restarts the round (reset) and the round then counts half.
const LOD_KEYS = new Map();
async function lodKey(env, ch) {
  const c = LOD_KEYS.get(ch); if (c && c.t > Date.now() - 300e3) return c.k;
  const o = await env.UPLOADS.get(`arcade/lieordie/${ch}/key.json`); if (!o) return null;
  const k = await o.json(); LOD_KEYS.set(ch, { k, t: Date.now() }); return k;
}
async function lodIndex(env) {
  const c = LOD_KEYS.get("#index"); if (c && c.t > Date.now() - 300e3) return c.k;
  const o = await env.UPLOADS.get("arcade/lieordie/index.json"); const k = o ? await o.json() : { stages: [] };
  LOD_KEYS.set("#index", { k, t: Date.now() }); return k;
}
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n); const y = t.getUTCFullYear();
  return y + "-W" + String(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)).padStart(2, "0");
}
const lodNorm = (t, a) => {
  const v = String(a ?? "").trim().toLowerCase().slice(0, 300);
  if (t === "order") return v.split(",").map((x) => x.trim()).join(",");
  if (t === "match") return v.split(",").map((x) => x.replace(/\s/g, "")).sort().join(",");
  return v;
};
// stage order = index.json; a stage is open when the one before it was solved (staff: everything)
async function lodOpen(env, u, A, ch) {
  if (A.staff) return true;
  const st = (await lodIndex(env)).stages.map((x) => x.id).filter((x) => (A.released.lieordie || []).includes(x)), i = st.indexOf(ch);
  if (i <= 0) return i === 0;
  return !!(await env.DB.prepare("SELECT 1 FROM arcade_best WHERE user_id = ?1 AND game = 'lieordie' AND chapter = ?2").bind(u.id, st[i - 1]).first());
}
async function lodHome(env, req, u, q) {
  const A = await arcadeAccess(env, req, u, arcadeDay(q.get("day")));
  if (!A.open) return json({ ok: true, open: false }, 200, { "Cache-Control": "no-store" });
  const idx = await lodIndex(env), rel = A.released.lieordie || [], wk = isoWeek();
  const stages = idx.stages.filter((x) => A.staff || rel.includes(x.id));
  const mine = (await env.DB.prepare("SELECT chapter, best, secs, week, week_best FROM arcade_best WHERE user_id = ?1 AND game = 'lieordie'").bind(u.id).all()).results || [];
  const best = Object.fromEntries(mine.map((r) => [r.chapter, { best: r.best, secs: r.secs, week: r.week === wk ? r.week_best : 0 }]));
  const unlocked = stages.filter((x, i) => A.staff || i === 0 || best[stages[i - 1].id]).map((x) => x.id);
  const lv = int(q.get("level"), 0), ids = stages.filter((x) => !lv || +x.level === lv).map((x) => x.id);
  let board = [], me = null;
  if (ids.length) {
    const ph = ids.map((_, i) => "?" + (i + 3)).join(",");
    const rows = (await env.DB.prepare(`SELECT b.user_id, SUM(b.week_best) AS pts, SUM(b.week_secs) AS secs, COUNT(*) AS n, u.first_name, u.last_name, u.name FROM arcade_best b JOIN users u ON u.id = b.user_id WHERE b.game = ?1 AND b.week = ?2 AND b.chapter IN (${ph}) GROUP BY b.user_id ORDER BY pts DESC, secs ASC LIMIT 200`).bind("lieordie", wk, ...ids).all()).results || [];
    const nm = (r) => { const f = String(r.first_name || r.name || "").trim().split(/\s+/)[0] || "–", l = String(r.last_name || String(r.name || "").trim().split(/\s+/)[1] || "").trim(); return f + (l ? " " + l[0] + "." : ""); };
    board = rows.slice(0, 20).map((r, i) => ({ rank: i + 1, name: nm(r), pts: r.pts, n: r.n, me: r.user_id === u.id }));
    const k = rows.findIndex((r) => r.user_id === u.id); if (k >= 0) me = { rank: k + 1, pts: rows[k].pts, n: rows[k].n };
  }
  const runs = (await env.DB.prepare("SELECT id, chapter, status, updated FROM arcade_runs WHERE user_id = ?1 AND game = 'lieordie' AND status IN ('active','paused') ORDER BY updated DESC LIMIT 10").bind(u.id).all()).results || [];
  return json({ ok: true, open: true, staff: A.staff, games: A.games, paid: A.paid, mission: A.mission, left: Math.max(0, A.daily - A.used), daily: A.daily, reason: A.reason, stages, unlocked, best, week: wk, level: lv, board, me, runs }, 200, { "Cache-Control": "no-store" });
}
async function lodAnswer(env, u, b) {
  const DB = env.DB, r = await DB.prepare("SELECT * FROM arcade_runs WHERE id = ?1 AND user_id = ?2").bind(str(b.id, 30), u.id).first();
  if (!r || r.game !== "lieordie") return json({ ok: false, error: "run" }, 404);
  if (r.status === "completed" || r.status === "abandoned") return json({ ok: false, error: "closed" }, 409);
  const K = await lodKey(env, r.chapter); if (!K) return json({ ok: false, error: "stage" }, 404);
  const step = String(int(b.step, -1)), k = K.steps[step]; if (!k) return json({ ok: false, error: "step" }, 400);
  let S; try { S = JSON.parse(r.srv || "null") || {}; } catch { S = {}; }
  S.steps = S.steps || {}; S.hints = S.hints || 0; S.wrong = S.wrong || 0; S.t0 = S.t0 || Date.now();
  const s = (S.steps[step] = S.steps[step] || { tries: 0, pts: 0, done: false });
  const used = Math.max(0, Math.min(5, int(b.hints, 0))); if (used > (s.hints || 0)) { S.hints += used - (s.hints || 0); s.hints = used; }
  const out = { ok: true, step: +step };
  if (k.type === "rhythm") {
    s.st = s.st || {}; s.att = s.att || 1;
    if (b.reset) { if (!s.done) { s.att++; s.st = {}; } out.attempt = s.att; }
    else {
      const id = str(b.stmt, 20), want = k.answers[id]; if (!want) return json({ ok: false, error: "stmt" }, 400);
      if (s.done) return json({ ok: true, step: +step, done: true, correct: !!(s.st[id] && s.st[id].ok), answer: want, why: (k.whys || {})[id] || null });
      if (!s.st[id]) { const ok = String(b.answer || "").toUpperCase() === want; s.st[id] = { ok }; if (!ok) S.wrong++; }
      out.correct = s.st[id].ok; out.answer = want; out.why = (k.whys || {})[id] || null;
      if (Object.keys(k.answers).every((x) => s.st[x])) {
        const right = Object.values(s.st).filter((x) => x.ok).length, per = k.pts / Object.keys(k.answers).length;
        s.pts = Math.round(right * per * (s.att > 1 ? 0.5 : 1)); s.done = true; out.done = true; out.pts = s.pts; out.right = right;
      }
    }
  } else if (s.done) { Object.assign(out, { done: true, correct: s.pts > 0, pts: s.pts, answer: k.answer ?? null, why: k.why }); }
  else {
    let ok;
    if (k.type === "interview") { const asked = String(b.answer || "").split(",").filter(Boolean); ok = new Set(asked).size >= (k.need || 1); }
    else ok = lodNorm(k.type, b.answer) === lodNorm(k.type, k.answer);
    s.tries++;
    if (ok) { s.pts = s.tries === 1 ? k.pts : s.tries === 2 ? Math.round(k.pts / 2) : 0; s.done = true; Object.assign(out, { correct: true, done: true, pts: s.pts, why: k.why }); }
    else {
      S.wrong++; out.correct = false; out.tries = s.tries;
      if (s.tries >= 3) { s.done = true; s.pts = 0; Object.assign(out, { done: true, pts: 0, answer: k.answer, why: k.why }); }
    }
  }
  // all judged steps finished: the result is final (score out of 100) and the run is closed
  if (Object.keys(K.steps).every((x) => S.steps[x] && S.steps[x].done)) {
    const earned = Object.keys(K.steps).reduce((a, x) => a + (S.steps[x].pts || 0), 0);
    const clean = Math.max(0, 10 - 2 * S.hints - S.wrong), score = Math.min(100, Math.round(90 * earned / Math.max(1, K.total)) + clean);
    const secs = Math.max(1, Math.round((Date.now() - S.t0) / 1000)), wk = isoWeek(), t = now();
    S.final = { score, earned, total: K.total, clean, hints: S.hints, wrong: S.wrong, secs, stars: score >= 90 ? 3 : score >= 70 ? 2 : score >= 40 ? 1 : 0 };
    await DB.prepare(`INSERT INTO arcade_best (user_id, game, chapter, best, secs, week, week_best, week_secs, updated) VALUES (?1,'lieordie',?2,?3,?4,?5,?3,?4,?6)
      ON CONFLICT(user_id, game, chapter) DO UPDATE SET
        secs = CASE WHEN excluded.best > best OR (excluded.best = best AND excluded.secs < secs) THEN excluded.secs ELSE secs END,
        best = MAX(best, excluded.best),
        week_secs = CASE WHEN week <> excluded.week OR excluded.week_best > week_best OR (excluded.week_best = week_best AND excluded.week_secs < week_secs) THEN excluded.week_secs ELSE week_secs END,
        week_best = CASE WHEN week <> excluded.week THEN excluded.week_best ELSE MAX(week_best, excluded.week_best) END,
        week = excluded.week, updated = excluded.updated`).bind(u.id, r.chapter, score, secs, wk, t).run();
    await DB.prepare("UPDATE arcade_runs SET srv = ?2, status = 'completed', updated = ?3 WHERE id = ?1").bind(r.id, JSON.stringify(S), t).run();
    out.final = S.final;
    if (score >= 40) await addPoints(env, u.id, Math.round(score / 10), "arcade lieordie " + r.chapter).catch(() => {});
    return json(out);
  }
  await DB.prepare("UPDATE arcade_runs SET srv = ?2, updated = ?3 WHERE id = ?1").bind(r.id, JSON.stringify(S), now()).run();
  out.score = Object.values(S.steps).reduce((a, x) => a + (x.pts || 0), 0);
  return json(out);
}
// ---- BUILD YOUR GERMAN LIFE: a persistent life simulation. The server owns the life (money, time, energy, stress,
// confidence, relationships, inventory, deadlines, flags, clues, journal, checklist) and the place in every episode.
// The browser only sends what the player did (next / inspect / say / decide / finish) with an idempotency key; the
// effects come from the episode file in the private bucket. Every accepted action is written to life_log (audit).
// All money is fictional game money; stress/energy/confidence are game values only.
const LIFE_EPS = new Map();
async function lifeFile(env, k) {
  const c = LIFE_EPS.get(k); if (c && c.t > Date.now() - 300e3) return c.v;
  const o = await env.UPLOADS.get(`arcade/germanlife/${k}`); const v = o ? await o.json() : null;
  if (v) LIFE_EPS.set(k, { v, t: Date.now() }); return v;
}
const lifeEp = (env, id) => (/^s\d\de\d\d$/.test(id) ? lifeFile(env, `${id}/episode.json`) : null);
const lifeIndex = async (env) => (await lifeFile(env, "index.json")) || { episodes: [] };
let lifeReady = false;
async function lifeTables(env) {
  if (lifeReady) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS life_state (user_id INTEGER PRIMARY KEY, ver INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL, updated TEXT NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS life_log (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, idem TEXT NOT NULL, ep TEXT, beat TEXT, act TEXT, delta TEXT, at TEXT NOT NULL)"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS life_log_idem ON life_log(user_id, idem)"),
  ]);
  lifeReady = true;
}
const LIFE_LEVELS = ["A1.1", "A1.2", "A2.1", "A2.2", "B1.1", "B1.2", "B2.1", "B2.2"];
// seeded, reproducible randomness (same player + same episode = same surprise, for fair play and QA)
const lifeHash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const lifeRng = (seed) => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function lifeNew(uid, start, level) {
  const s = start || {};
  return { v: 1, seed: lifeHash("bygl:" + uid), day: s.day || 1, block: s.block ?? 0, money: s.money ?? 0, energy: s.energy ?? 60, stress: s.stress ?? 30, confidence: s.confidence ?? 30,
    level: LIFE_LEVELS.includes(level) ? level : "A1.1", housing: s.housing || "temporary", employment: s.employment || "none",
    rel: { lina: 0, jonas: 0, neumann: 0, amira: 0, becker: 0, sofia: 0 }, inv: [...(s.inv || [])], deadlines: [], flags: {}, clues: [], journal: [], learned: [], check: {},
    expenses: [...(s.expenses || [])], ev: {}, ep: {}, prefs: { tr: true, speed: 1 } };
}
function lifeWhen(w, st, ep) {
  if (!w) return true;
  const ev = (st.ev && st.ev[ep]) || {};
  return Object.entries(w).every(([k, v]) => k === "nflag" ? !st.flags[v] : k === "ev" ? !!ev[v] : k === "nev" ? !ev[v] : st.flags[k] === v);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function lifeFx(st, fx, ep) {
  if (!fx) return;
  if (fx.money) st.money = Math.max(0, st.money + int(fx.money));
  if (fx.price) { const ev = st.ev[ep] || {}, k = Object.keys(fx.price).find((x) => x !== "base" && ev[x]); st.money = Math.max(0, st.money - int(k ? fx.price[k] : fx.price.base)); }
  for (const k of ["energy", "stress", "confidence"]) if (fx[k]) st[k] = clamp(st[k] + int(fx[k]), 0, 100);
  if (fx.time) { st.block += int(fx.time); while (st.block > 3) { st.block -= 4; st.day++; } }
  for (const [k, v] of Object.entries(fx.rel || {})) st.rel[k] = clamp((st.rel[k] || 0) + int(v), -10, 10);
  Object.assign(st.flags, fx.flags || {});
  for (const c of fx.clues || []) if (!st.clues.includes(c)) st.clues.push(c);
  for (const x of fx.inv || []) { const n = x.slice(1); if (x[0] === "+" && !st.inv.includes(n)) st.inv.push(n); if (x[0] === "-") st.inv = st.inv.filter((y) => y !== n); }
  if (fx.deadline) st.deadlines = [...st.deadlines.filter((d) => d.id !== fx.deadline.id), { ...fx.deadline, ep }];
  if (fx.housing) st.housing = fx.housing;
  if (fx.employment) st.employment = fx.employment;
  if (fx.journal) st.journal.push({ ...fx.journal, ep, day: st.day, block: st.block });
  for (const l of fx.learn || []) if (!st.learned.some((x) => x.de === l.de)) st.learned.push({ ...l, ep });
  for (const [k, v] of Object.entries(fx.check || {})) if (st.check[k] !== "done") st.check[k] = v;
}
// the next beat whose condition holds (beats with "when" are branches)
const lifeNext = (E, st, from) => { for (let j = from; j < E.beats.length; j++) if (lifeWhen(E.beats[j].when, st, E.id)) return j; return E.beats.length - 1; };
const LIFE_NUM = ["money", "energy", "stress", "confidence", "day", "block"];
function lifeDelta(a, b) {
  const d = {};
  for (const k of LIFE_NUM) if (a[k] !== b[k]) d[k] = b[k] - a[k];
  for (const k of Object.keys(b.rel)) if ((a.rel[k] || 0) !== b.rel[k]) (d.rel = d.rel || {})[k] = b.rel[k] - (a.rel[k] || 0);
  const nw = (k) => b[k].filter((x) => !a[k].includes(x)); if (nw("clues").length) d.clues = nw("clues"); if (nw("inv").length) d.inv = nw("inv");
  if (b.learned.length > a.learned.length) d.learned = b.learned.length - a.learned.length;
  if (b.journal.length > a.journal.length) d.journal = true;
  if (a.housing !== b.housing) d.housing = b.housing;
  if (b.deadlines.length !== a.deadlines.length) d.deadline = true;
  return d;
}
async function lifeLoad(env, uid) {
  const r = await env.DB.prepare("SELECT ver, state FROM life_state WHERE user_id = ?1").bind(uid).first();
  if (!r) return null; try { return { ver: r.ver, st: JSON.parse(r.state) }; } catch { return null; }
}
async function lifeHome(env, req, u, q) {
  const A = await arcadeAccess(env, req, u, arcadeDay(q.get("day")));
  if (!A.open) return json({ ok: true, open: false }, 200, { "Cache-Control": "no-store" });
  await lifeTables(env);
  const rel = A.released.germanlife || [], idx = await lifeIndex(env), L = await lifeLoad(env, u.id), st = L && L.st;
  const eps = idx.episodes.filter((e) => A.staff || rel.includes(e.id));
  const done = (id) => !!(st && st.ep[id] && st.ep[id].done);
  const unlocked = eps.filter((e, i) => A.staff || i === 0 || done(eps[i - 1].id)).map((e) => e.id);
  const runs = (await env.DB.prepare("SELECT id, chapter, status, updated FROM arcade_runs WHERE user_id = ?1 AND game = 'germanlife' AND status IN ('active','paused') ORDER BY updated DESC LIMIT 10").bind(u.id).all()).results || [];
  return json({ ok: true, open: true, staff: A.staff, may: A.staff || A.games.includes("germanlife") || !!(A.trial && A.trial.active && A.trial.game === "germanlife"), paid: A.paid, mission: A.mission,
    left: Math.max(0, A.daily - A.used), daily: A.daily, reason: A.reason, episodes: eps, unlocked, state: st || null, ver: L ? L.ver : 0, runs }, 200, { "Cache-Control": "no-store" });
}
async function lifeAct(env, req, u, b) {
  const DB = env.DB, epId = str(b.ep, 10), act = str(b.act, 10), id = str(b.id, 30), idem = str(b.idem, 64).replace(/[^\w-]/g, "");
  if (!idem || idem.length < 8) return json({ ok: false, error: "idem" }, 400);
  if (!["next", "inspect", "say", "decide", "finish"].includes(act)) return json({ ok: false, error: "act" }, 400);
  const A = await arcadeAccess(env, req, u, today());
  if (!arcadeMay(A, "germanlife", epId)) return json({ ok: false, error: A.open ? "locked" : "closed" }, 403);
  await lifeTables(env);
  const E = await lifeEp(env, epId); if (!E) return json({ ok: false, error: "episode" }, 404);
  // the same action sent twice (double tap, network retry) changes nothing the second time
  const seen = await DB.prepare("SELECT id FROM life_log WHERE user_id = ?1 AND idem = ?2").bind(u.id, idem).first();
  if (seen) { const L = await lifeLoad(env, u.id); return json({ ok: true, repeat: true, state: L && L.st, ver: L ? L.ver : 0 }); }
  // play happens inside an Arcade session (daily mission + allowance are checked when the session starts)
  const run = await DB.prepare("SELECT id FROM arcade_runs WHERE user_id = ?1 AND game = 'germanlife' AND chapter = ?2 AND status IN ('active','paused') ORDER BY updated DESC LIMIT 1").bind(u.id, epId).first();
  if (!run) return json({ ok: false, error: "session" }, 409);
  for (let attempt = 0; attempt < 3; attempt++) {
    let L = await lifeLoad(env, u.id);
    if (!L) {
      const first = await lifeEp(env, ((await lifeIndex(env)).episodes[0] || {}).id || epId);
      await DB.prepare("INSERT OR IGNORE INTO life_state (user_id, ver, state, updated) VALUES (?1, 0, ?2, ?3)").bind(u.id, JSON.stringify(lifeNew(u.id, (first || E).start, b.level)), now()).run();
      L = await lifeLoad(env, u.id);
    }
    const st = L.st, before = JSON.parse(JSON.stringify(st));
    if (!st.ev[epId]) { const r = lifeRng(st.seed ^ lifeHash(epId)); st.ev[epId] = Object.fromEntries((E.events || []).map((x) => [x.id, r() < x.p])); }
    const e = (st.ep[epId] = st.ep[epId] || { i: lifeNext(E, st, 0), seen: [], said: {}, choice: {}, done: false, started: now() });
    if (e.done) return json({ ok: false, error: "done", state: st, ver: L.ver }, 409);
    const beat = E.beats[e.i], bad = (why) => json({ ok: false, error: why, beat: beat.id, state: st, ver: L.ver }, 409);
    // the action belongs to the beat the player saw; if the story has moved on (second tab, double tap), it is refused
    if (b.at && str(b.at, 30) !== beat.id) return bad("moved");
    let out = {};
    if (act === "next") {
      if (beat.kind === "explore") { if (e.seen.filter((x) => x.startsWith(beat.id + ":")).length < (beat.need || 0)) return bad("explore"); }
      else if (beat.kind !== "shot") return bad("wrong");
      if (beat.kind === "shot") { lifeFx(st, beat.fx, epId); for (const x of beat.fx_if || []) if (lifeWhen(x.when, st, epId)) lifeFx(st, x.fx, epId); }
      e.i = lifeNext(E, st, e.i + 1);
    } else if (act === "inspect") {
      const sp = beat.kind === "explore" ? (beat.spots || []).find((x) => x.id === id) : beat.hot && beat.hot.id === id ? beat.hot : null;
      if (!sp) return bad("wrong");
      const k = beat.id + ":" + id; if (!e.seen.includes(k)) { e.seen.push(k); lifeFx(st, sp.fx, epId); }
    } else if (act === "say") {
      const o = beat.kind === "talk" && (beat.opts || []).find((x) => x.id === id && lifeWhen(x.when, st, epId));
      if (!o) return bad("wrong");
      const said = (e.said[beat.id] = e.said[beat.id] || []), first = !said.includes(id); if (first) said.push(id);
      if (first) lifeFx(st, o.fx, epId);
      out = { said: id };
      if (!o.keep) { e.choice[beat.id] = id; e.i = o.goto ? Math.max(0, E.beats.findIndex((x) => x.id === o.goto)) : lifeNext(E, st, e.i + 1); }
    } else if (act === "decide") {
      const o = beat.kind === "decide" && (beat.opts || []).find((x) => x.id === id);
      if (!o) return bad("wrong");
      if (o.need && o.need.money && st.money < o.need.money) return bad("money");
      lifeFx(st, o.fx, epId); if (o.plus && lifeWhen(o.plus.when, st, epId)) lifeFx(st, o.plus.fx, epId);
      e.choice[beat.id] = id; e.i = lifeNext(E, st, e.i + 1);
    } else if (act === "finish") {
      if (beat.kind !== "recap") return bad("wrong");
      e.done = true; e.finished = now();
    }
    const delta = lifeDelta(before, st);
    // the log row is written first: it is the idempotency guard; the state only replaces the version it was read from
    const lg = await DB.prepare("INSERT OR IGNORE INTO life_log (user_id, idem, ep, beat, act, delta, at) VALUES (?1,?2,?3,?4,?5,?6,?7)").bind(u.id, idem, epId, beat.id, act + (id ? ":" + id : ""), JSON.stringify(delta), now()).run();
    if (!lg.meta.changes) { const L2 = await lifeLoad(env, u.id); return json({ ok: true, repeat: true, state: L2 && L2.st, ver: L2 ? L2.ver : 0 }); }
    const w = await DB.prepare("UPDATE life_state SET state = ?2, ver = ver + 1, updated = ?3 WHERE user_id = ?1 AND ver = ?4").bind(u.id, JSON.stringify(st), now(), L.ver).run();
    if (!w.meta.changes) { await DB.prepare("DELETE FROM life_log WHERE user_id = ?1 AND idem = ?2").bind(u.id, idem).run(); continue; }
    if (act === "finish") {
      await DB.prepare("UPDATE arcade_runs SET status = 'completed', updated = ?2 WHERE id = ?1").bind(run.id, now()).run();
      await addPoints(env, u.id, 10, "arcade germanlife " + epId).catch(() => {});
    }
    return json({ ok: true, state: st, ver: L.ver + 1, delta, ...out });
  }
  return json({ ok: false, error: "busy" }, 503);
}
async function lifePrefs(env, req, u, b) {
  const A = await arcadeAccess(env, req, u, today());
  if (!A.open || !(A.staff || A.games.includes("germanlife"))) return json({ ok: false, error: "locked" }, 403);
  await lifeTables(env);
  for (let attempt = 0; attempt < 3; attempt++) {
    let L = await lifeLoad(env, u.id);
    if (!L) {
      const first = await lifeEp(env, ((await lifeIndex(env)).episodes[0] || {}).id || "s01e01");
      await env.DB.prepare("INSERT OR IGNORE INTO life_state (user_id, ver, state, updated) VALUES (?1, 0, ?2, ?3)").bind(u.id, JSON.stringify(lifeNew(u.id, first && first.start, b.level)), now()).run();
      L = await lifeLoad(env, u.id);
    }
    const st = L.st;
    if (LIFE_LEVELS.includes(b.level)) st.level = b.level;
    if (typeof b.tr === "boolean") st.prefs.tr = b.tr;
    if ([0.8, 0.9, 1].includes(+b.speed)) st.prefs.speed = +b.speed;
    const w = await env.DB.prepare("UPDATE life_state SET state = ?2, ver = ver + 1, updated = ?3 WHERE user_id = ?1 AND ver = ?4").bind(u.id, JSON.stringify(st), now(), L.ver).run();
    if (w.meta.changes) return json({ ok: true, state: st, ver: L.ver + 1 });
  }
  return json({ ok: false, error: "busy" }, 503);
}
// premium media: /arcade/media/<game>/<chapter>/… only for an account that may open that chapter (cookie session)
async function arcadeMedia(req, env, p) {
  const m = p.match(/^\/arcade\/media\/([a-z0-9]+)\/([a-z0-9]+)\/([\w.-]+)$/); if (!m || /^key/i.test(m[3])) return new Response("not found", { status: 404 });   // key.json = answers, read by the Worker only
  const u = await userSession(env, req).catch(() => null);
  const A = u ? await arcadeAccess(env, req, u, today()) : (await adminSession(env, req).catch(() => null)) ? await arcadeAccess(env, req, null, today()) : null;
  if (!A || !arcadeMay(A, m[1], m[2])) return new Response(JSON.stringify({ ok: false, error: "locked" }), { status: 403, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  // the files live in the private bucket (arcade/<game>/<chapter>/<file>), never in the public site files
  const key = "arcade/" + p.slice("/arcade/media/".length), ext = key.split(".").pop();
  const type = { mp3: "audio/mpeg", webp: "image/webp", json: "application/json; charset=utf-8", png: "image/png" }[ext] || "application/octet-stream";
  const H = { "Content-Type": type, "Cache-Control": ext === "json" ? "private, no-store" : "private, max-age=86400", "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff" };
  const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range") || "");
  if (rg && (rg[1] || rg[2])) {
    // audio on Safari/iOS is only played from partial responses
    const head = await env.UPLOADS.head(key); if (!head) return new Response("not found", { status: 404 });
    const size = head.size; let a = rg[1] ? +rg[1] : Math.max(0, size - +rg[2]), b = rg[1] && rg[2] ? Math.min(+rg[2], size - 1) : size - 1;
    if (a >= size || a > b) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    const o = await env.UPLOADS.get(key, { range: { offset: a, length: b - a + 1 } }); if (!o) return new Response("not found", { status: 404 });
    return new Response(o.body, { status: 206, headers: { ...H, "Content-Range": `bytes ${a}-${b}/${size}`, "Content-Length": String(b - a + 1) } });
  }
  const o = await env.UPLOADS.get(key); if (!o) return new Response("not found", { status: 404 });
  return new Response(o.body, { headers: { ...H, "Content-Length": String(o.size) } });
}

export default {
  async fetch(req, env, ctx) {
    const p = new URL(req.url).pathname;
    // the learning content (texts, dialogues, exercises, video lists) is for subscribers only: active student with an
    // active enrolment, the admin's preview account, or staff. Pictures and voice.json (only the list of recorded
    // sentences, used by the open placement test) stay public.
    // per-level files (tools/learn_split.py): each bucket checked against the student's entitlements. The whole files
    // (/learn/<name>.json, /app/videos.json) hold every level and are only for the admin and the preview account.
    const lvm = p.match(/^\/learn\/lv\/(common|trial|teaser|paid|A1|A2|B1|B2)\/[\w-]+\.json$/);
    if (lvm || (/^\/learn\/[\w-]+\.json$/.test(p) && p !== "/learn/voice.json") || p === "/app/videos.json" || p.startsWith("/learn/lv/")) {
      const E = env.SECRET ? await entitlements(env, req).catch(() => null) : null;
      if (!lvm ? !(E && E.all) : !mayRead(E, lvm[1])) return new Response(JSON.stringify({ ok: false, error: "subscribers only" }), { status: 403, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
      const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); h.set("Cache-Control", "private, no-store");
      return new Response(r.body, { status: r.status, headers: h });
    }
    if (p.startsWith("/arcade/media/")) { if (!env.SECRET) return new Response("server not configured", { status: 500 }); try { return await arcadeMedia(req, env, p); } catch { return new Response("error", { status: 500 }); } }
    if (!p.startsWith("/api/") && p !== "/trial/book-data.js") return env.ASSETS.fetch(req);
    if (!env.SECRET || env.SECRET.length < 24) return json({ ok: false, error: "server not configured" }, 500);
    if (Math.random() < 0.1) ctx.waitUntil(meter(env, "req", 10).catch(() => {}));
    if (Math.random() < 0.005) ctx.waitUntil(capacity(env).then((c) => checkAlarms(env, c)).catch(() => {}));
    try { return await api(req, env, ctx, p); }
    catch (e) { return json({ ok: false, error: "bad request" }, 400); }
  },
};
