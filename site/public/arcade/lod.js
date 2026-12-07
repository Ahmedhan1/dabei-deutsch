/* LIE OR DIE – level map, stage player, 2.5D renderer, music and effects.
   Media: /arcade/media/lieordie/<stage>/ (stage.json, pictures + depth maps, voices) – served only to accounts that may
   open the stage. Every answer is judged by the server (/api/me/arcade/answer); the browser never holds the key.
   Nothing is generated while somebody plays: the pictures, depth maps and voices were made once, offline (docs/arcade). */
(() => {
  const lang = (window.I18N && I18N.lang) || "ar", TL = lang === "de" ? "en" : lang;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    ar: { title: "كدب ولا صدق؟", sub: "إنتِ مارا زايدل، محققة في مكتب الفحص المستقل. كل جملة ليها نهاية: يا الكدبة تموت، يا الحقيقة.", level: "المستوى", stage: "مرحلة", locked: "مقفولة – خلّص اللي قبلها", play: "العب", cont: "كمّل", again: "العب تاني", best: "أحسن نتيجة", board: "ترتيب الأسبوع", all: "الكل", you: "إنت", noBoard: "لسه محدش لعب الأسبوع ده. كن الأول!", left: "جلسات النهارده", map: "الخريطة", back: "رجوع", skip: "تخطي", next: "التالي", replay: "اسمع تاني", notes: "الدفتر", notesE: "لسه مفيش ملاحظات.", hint: "تلميح", noHint: "مفيش تلميحات تانية.", present: "قدّم كدليل", open: "افتح", check: "تأكد", done: "تم", ask: "اسأل", endI: "خلّص الاستجواب", needQ: (n) => `اسأل ${n} أسئلة على الأقل`, noted: "اتسجل في الدفتر", right: "صح!", wrong: "غلط", tryN: (n) => `محاولة ${n} من 3`, reveal: "الإجابة الصح", why: "ليه؟", cred: "المصداقية", dead: "الحقيقة ماتت", deadX: "المصداقية خلصت. الجولة هتبدأ تاني (من غير جلسة جديدة) – والنقط هتتحسب بالنص.", retry: "حاول تاني", WAHR: "صدق", LUEGE: "كدب", IRRTUM: "غلطة", WAHRx: "الكلام ده حقيقي", LUEGEx: "بيكدب وهو عارف", IRRTUMx: "مش بيكدب – بس غلطان", timeUp: "الوقت خلص", streak: "سلسلة", verdict: "الحكم", score: "النتيجة", pts: "نقطة", clean: "لعب نضيف", hints: "التلميحات", wrongs: "الأخطاء", time: "الوقت", rank: "ترتيبك الأسبوع ده", nextS: "المرحلة الجاية", toMap: "للخريطة", phrases: "جمل تاخدها معاك", words: "كلمات", truth: "اللي حصل فعلاً", settings: "الإعدادات", vol: "الصوت", music: "الموسيقى", trOn: "الترجمة", fx: "المؤثرات", exit: "حفظ وخروج", close: "قفل", err: "حصلت مشكلة، جرّب تاني.", net: "مفيش اتصال.", uses: (n, d) => `هتستخدم جلسة واحدة (باقي ${n} من ${d} النهارده). نبدأ؟`, yes: "يلا", no: "لأ", order: "رتّب", orderX: "اسحب أو استخدم الأسهم", match: "وصّل", pickL: "اختار من اليمين، وبعدين من الشمال", limit: "خلصت جلسات النهارده. ارجع بكرة!", mission: "خلّص مهمة التعلّم بتاعة النهارده الأول.", orderErr: "خلّص المرحلة اللي قبلها الأول.", subOnly: "اللعبة دي للمشتركين في الباقة المتوسطة والكاملة.", loading: "بنجهّز المشهد…", tap: "اضغط عشان تكمّل", case: "القضية", stars: "نجوم", ready: "جاهز؟", go: "ابدأ", interview: "استجواب", inspect: "فحص الأدلة", compare: "قارن", rhythm: "كدب ولا صدق؟", choice: "الحكم", tapWord: "اضغط على الكلمات المميزة" },
    en: { title: "Lie or Die", sub: "You are Mara Seidel, examiner at the Independent Review Office. Every statement has an end: either the lie dies – or the truth.", level: "Level", stage: "Stage", locked: "Locked – solve the one before", play: "Play", cont: "Continue", again: "Play again", best: "Best", board: "This week's ranking", all: "All", you: "You", noBoard: "Nobody has played this week yet. Be the first!", left: "Sessions today", map: "Map", back: "Back", skip: "Skip", next: "Next", replay: "Replay", notes: "Notebook", notesE: "No notes yet.", hint: "Hint", noHint: "No more hints.", present: "Present as evidence", open: "Open", check: "Check", done: "Done", ask: "Ask", endI: "End interview", needQ: (n) => `Ask at least ${n} questions`, noted: "Added to the notebook", right: "Correct!", wrong: "Wrong", tryN: (n) => `Attempt ${n} of 3`, reveal: "The right answer", why: "Why?", cred: "Credibility", dead: "The truth died", deadX: "Your credibility ran out. The round starts again (no new session) – it now counts half.", retry: "Try again", WAHR: "True", LUEGE: "Lie", IRRTUM: "Mistake", WAHRx: "This is true", LUEGEx: "They know it is false", IRRTUMx: "Not lying – just wrong", timeUp: "Time's up", streak: "Streak", verdict: "Verdict", score: "Score", pts: "points", clean: "Clean play", hints: "Hints", wrongs: "Mistakes", time: "Time", rank: "Your rank this week", nextS: "Next stage", toMap: "To the map", phrases: "Phrases to keep", words: "Words", truth: "What really happened", settings: "Settings", vol: "Voices", music: "Music", trOn: "Translation", fx: "Effects", exit: "Save & exit", close: "Close", err: "Something went wrong, please try again.", net: "No connection.", uses: (n, d) => `This uses one session (${n} of ${d} left today). Start?`, yes: "Start", no: "Not now", order: "Put in order", orderX: "Drag or use the arrows", match: "Match", pickL: "Pick one on the left, then on the right", limit: "No sessions left today. Come back tomorrow!", mission: "Finish today's learning mission first.", orderErr: "Solve the stage before first.", subOnly: "This game is part of the middle and top plans.", loading: "Setting the scene…", tap: "Tap to continue", case: "Case", stars: "stars", ready: "Ready?", go: "Start", interview: "Interview", inspect: "Evidence", compare: "Compare", rhythm: "Lie or truth?", choice: "Verdict", tapWord: "Tap the marked words" },
    de: { title: "Lüge oder Wahrheit", sub: "Du bist Mara Seidel, Prüferin der Unabhängigen Prüfstelle. Jede Aussage hat ein Ende: Entweder stirbt die Lüge – oder die Wahrheit.", level: "Level", stage: "Etappe", locked: "Gesperrt – löse zuerst die vorige", play: "Spielen", cont: "Weiter", again: "Nochmal", best: "Bestwert", board: "Rangliste der Woche", all: "Alle", you: "Du", noBoard: "Diese Woche hat noch niemand gespielt. Sei die Erste!", left: "Sitzungen heute", map: "Karte", back: "Zurück", skip: "Überspringen", next: "Weiter", replay: "Nochmal hören", notes: "Notizbuch", notesE: "Noch keine Notizen.", hint: "Tipp", noHint: "Keine weiteren Tipps.", present: "Als Beweis vorlegen", open: "Öffnen", check: "Prüfen", done: "Fertig", ask: "Fragen", endI: "Verhör beenden", needQ: (n) => `Stelle mindestens ${n} Fragen`, noted: "Ins Notizbuch", right: "Richtig!", wrong: "Falsch", tryN: (n) => `Versuch ${n} von 3`, reveal: "Die richtige Antwort", why: "Warum?", cred: "Glaubwürdigkeit", dead: "Die Wahrheit ist gestorben", deadX: "Deine Glaubwürdigkeit ist weg. Die Runde beginnt neu (keine neue Sitzung) – sie zählt jetzt halb.", retry: "Nochmal", WAHR: "Wahr", LUEGE: "Lüge", IRRTUM: "Irrtum", WAHRx: "Das stimmt", LUEGEx: "Bewusst falsch", IRRTUMx: "Keine Lüge – nur ein Fehler", timeUp: "Zeit vorbei", streak: "Serie", verdict: "Urteil", score: "Ergebnis", pts: "Punkte", clean: "Sauberes Spiel", hints: "Tipps", wrongs: "Fehler", time: "Zeit", rank: "Dein Rang diese Woche", nextS: "Nächste Etappe", toMap: "Zur Karte", phrases: "Sätze zum Mitnehmen", words: "Wörter", truth: "Was wirklich geschah", settings: "Einstellungen", vol: "Stimmen", music: "Musik", trOn: "Übersetzung", fx: "Effekte", exit: "Speichern & raus", close: "Schließen", err: "Etwas ist schiefgelaufen, bitte nochmal.", net: "Keine Verbindung.", uses: (n, d) => `Das kostet eine Sitzung (noch ${n} von ${d} heute). Starten?`, yes: "Los", no: "Später", order: "Ordnen", orderX: "Ziehen oder Pfeile benutzen", match: "Zuordnen", pickL: "Links wählen, dann rechts", limit: "Für heute keine Sitzungen mehr. Bis morgen!", mission: "Erledige zuerst deine heutige Lernmission.", orderErr: "Löse zuerst die vorige Etappe.", subOnly: "Dieses Spiel gehört zum mittleren und großen Paket.", loading: "Die Szene wird vorbereitet…", tap: "Tippen zum Weitermachen", case: "Fall", stars: "Sterne", ready: "Bereit?", go: "Los", interview: "Verhör", inspect: "Spurensuche", compare: "Vergleich", rhythm: "Lüge oder Wahrheit?", choice: "Urteil", tapWord: "Tippe auf markierte Wörter" },
  }[lang];
  const SEASONS = [
    { de: "Die Gästeliste", ar: "قائمة الضيوف", en: "The Guest List", cefr: "A1" },
    { de: "Ein Signal ohne Zug", ar: "إشارة من غير قطر", en: "A Signal Without a Train", cefr: "A2" },
    { de: "Die geliehene Stimme", ar: "الصوت المستعار", en: "The Borrowed Voice", cefr: "A2+" },
    { de: "Die verschwundene Förderung", ar: "المنحة المختفية", en: "The Vanished Grant", cefr: "B1" },
    { de: "Der Zeugenraum", ar: "غرفة الشهود", en: "The Witness Room", cefr: "B1+" },
    { de: "Das Haus der Versionen", ar: "بيت النُسخ", en: "The House of Versions", cefr: "B2" },
    { de: "Die Anhörung", ar: "جلسة الاستماع", en: "The Hearing", cefr: "B2+" },
  ];
  const COLORS = { ME: "#E9B949", N: "#9AA7C7", NORA: "#7FD1AE", ELIAS: "#C9A27A", JANA: "#F28FB0", YUSUF: "#6EC3F4", JONAS: "#F2C46D", BIRGIT: "#FF8A65", LUKAS: "#B39DDB", NINA: "#80CBC4", SABINE: "#E6EE9C", DANIEL: "#90CAF9", TESSA: "#CE93D8", LEONA: "#FFAB91", EBER: "#EF5350", PHONE: "#B0BEC5", MURAT: "#A5D6A7", RICHTER: "#BCAAA4", MEMO: "#B39DDB", VORSITZ: "#FFD54F" };
  const L = (o) => (o && (o[lang] ?? o.en ?? o.de)) || "";
  const TR = (o) => (o && (o[TL] || o.en)) || "";
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const toast = (m, err) => { const t = document.createElement("div"); t.className = "toast" + (err ? " err" : ""); t.setAttribute("role", "status"); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); };
  async function api(p, b) {
    let r; try { r = await fetch(p, b ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) } : { cache: "no-store" }); } catch { throw new Error(T.net); }
    if (r.status === 401) { location.replace("/account/?next=/arcade/"); throw new Error("401"); }
    const j = await r.json().catch(() => ({})); j._status = r.status; return j;
  }
  const P = { vol: 0.9, mus: 0.6, tr: lang !== "de", fx: !RM }; try { Object.assign(P, JSON.parse(localStorage.getItem("lod_prefs") || "{}")); } catch {}
  const saveP = () => { try { localStorage.setItem("lod_prefs", JSON.stringify(P)); } catch {} };

  // ================= sound: procedural score + effects (WebAudio; no audio files) =================
  const SND = {
    ctx: null, out: null, mus: null, sfxG: null, timer: null, bpm: 84, lvl: 0, beat: 0, next: 0, pad: null, duck: 1,
    init() {
      if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = (this.ctx = new C()); this.out = c.createDynamicsCompressor(); this.out.connect(c.destination);
      this.mus = c.createGain(); this.mus.gain.value = 0; this.mus.connect(this.out);
      this.sfxG = c.createGain(); this.sfxG.gain.value = 0.7; this.sfxG.connect(this.out);
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    },
    vol() { if (!this.ctx) return; const t = this.ctx.currentTime; this.mus.gain.setTargetAtTime(this.on ? 0.22 * P.mus * this.duck : 0, t, 0.3); this.sfxG.gain.setTargetAtTime(0.7 * P.vol, t, 0.05); },
    start(lvl = 0, bpm = 84) {
      this.init(); if (!this.ctx) return; this.lvl = lvl; this.bpm = bpm;
      if (!this.on) { this.on = true; this.next = this.ctx.currentTime + 0.1; this.beat = 0; this.startPad(); this.timer = setInterval(() => this.tick(), 30); }
      this.vol();
    },
    set(lvl, bpm) { this.lvl = lvl; if (bpm) this.bpm = bpm; if (this.pad) this.pad.f.frequency.setTargetAtTime(lvl >= 2 ? 1500 : lvl ? 900 : 600, this.ctx.currentTime, 1); },
    stop() { this.on = false; clearInterval(this.timer); this.timer = null; if (this.ctx) { this.vol(); if (this.pad) { const p = this.pad; setTimeout(() => p.o.forEach((o) => { try { o.stop(); } catch {} }), 900); this.pad = null; } } },
    ducking(on) { this.duck = on ? 0.4 : 1; this.vol(); },
    CH: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],   // Am F Dm E (MIDI)
    hz: (m) => 440 * Math.pow(2, (m - 69) / 12),
    startPad() {
      const c = this.ctx, f = c.createBiquadFilter(), g = c.createGain(); f.type = "lowpass"; f.frequency.value = 600; f.Q.value = 2; g.gain.value = 0.25; f.connect(g); g.connect(this.mus);
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 250; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      const o = []; for (let i = 0; i < 6; i++) { const x = c.createOscillator(); x.type = "sawtooth"; x.detune.value = (i % 2 ? 7 : -7); x.connect(f); x.start(); o.push(x); }
      o.push(lfo); this.pad = { o, f, g }; this.chord(0, c.currentTime);
    },
    chord(i, t) { if (!this.pad) return; const ch = this.CH[i % 4]; this.pad.o.slice(0, 6).forEach((x, k) => x.frequency.setTargetAtTime(this.hz(ch[k % 3] - 12), t, 0.4)); },
    tick() {
      const c = this.ctx; if (!c) return;
      while (this.next < c.currentTime + 0.12) {
        const t = this.next, b = this.beat, sp = 60 / this.bpm / 4;   // 16th notes
        const bar = Math.floor(b / 16), q = b % 16;
        if (q === 0 && bar % 2 === 0) this.chord(bar / 2, t);
        if (this.lvl >= 1 && q % 4 === 0) this.kick(t, this.lvl >= 2 ? 1 : 0.6);
        if (this.lvl >= 1 && (q === 4 || q === 12) && this.lvl >= 2) this.snare(t);
        if (this.lvl >= 1 && q % 2 === 1) this.bass(t, this.CH[Math.floor(bar / 2) % 4][0] - 24, sp);
        if (this.lvl >= 2 || (this.lvl === 1 && q % 2 === 0)) this.hat(t, q % 4 === 2 ? 0.5 : 0.25);
        if (this.lvl === 0 && q === 0) this.kick(t, 0.25);
        this.next += sp; this.beat++;
      }
    },
    env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
    kick(t, v, dest) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); this.env(g, t, 0.005, v, 0.28); o.connect(g); g.connect(dest || this.mus); o.start(t); o.stop(t + 0.35); },
    snare(t) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = "bandpass"; f.frequency.value = 1800; this.env(g, t, 0.003, 0.35, 0.14); s.connect(f); f.connect(g); g.connect(this.mus); s.start(t); s.stop(t + 0.2); },
    hat(t, v) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = "highpass"; f.frequency.value = 7500; this.env(g, t, 0.002, v * 0.3, 0.04); s.connect(f); f.connect(g); g.connect(this.mus); s.start(t, Math.random()); s.stop(t + 0.08); },
    bass(t, m, d) { const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = "sawtooth"; o.frequency.value = this.hz(m); f.type = "lowpass"; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(120, t + d * 1.5); this.env(g, t, 0.005, 0.5, d * 1.6); o.connect(f); f.connect(g); g.connect(this.mus); o.start(t); o.stop(t + d * 2); },
    // ---- effects ----
    fx(name) {
      this.init(); const c = this.ctx; if (!c) return; const t = c.currentTime, G = this.sfxG;
      const tone = (f, a, d, type = "sine", v = 0.4, at = 0, f2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + a + d); this.env(g, t + at, a, v, d); o.connect(g); g.connect(G); o.start(t + at); o.stop(t + at + a + d + 0.05); };
      const noise = (fq, type, a, d, v, at = 0, f2) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(fq, t + at); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + at + a + d); this.env(g, t + at, a, v, d); s.connect(f); f.connect(g); g.connect(G); s.start(t + at, Math.random() * 0.5); s.stop(t + at + a + d + 0.05); };
      if (name === "click") tone(1200, 0.002, 0.05, "square", 0.08);
      if (name === "hover") tone(2400, 0.002, 0.03, "sine", 0.04);
      if (name === "ok") { tone(660, 0.005, 0.18, "triangle", 0.35); tone(990, 0.005, 0.3, "triangle", 0.3, 0.09); tone(1320, 0.005, 0.4, "sine", 0.18, 0.18); }
      if (name === "bad") { tone(150, 0.005, 0.35, "sawtooth", 0.35, 0, 70); this.kick(t, 0.8, G); noise(400, "lowpass", 0.005, 0.25, 0.3); }
      if (name === "whoosh") noise(300, "bandpass", 0.15, 0.45, 0.35, 0, 4000);
      if (name === "stamp") { this.kick(t, 1, G); noise(900, "lowpass", 0.002, 0.18, 0.6); tone(70, 0.002, 0.5, "sine", 0.6); }
      if (name === "paper") { noise(3000, "highpass", 0.01, 0.12, 0.25); noise(5000, "bandpass", 0.01, 0.08, 0.2, 0.1); }
      if (name === "type") noise(2500, "bandpass", 0.001, 0.025, 0.25);
      if (name === "tick") tone(1800, 0.001, 0.03, "square", 0.08);
      if (name === "tock") tone(900, 0.001, 0.05, "square", 0.12);
      if (name === "beat") { this.kick(t, 0.9, G); this.kick(t + 0.18, 0.6, G); }
      if (name === "note") { tone(880, 0.005, 0.12, "sine", 0.2); tone(1175, 0.005, 0.2, "sine", 0.18, 0.07); }
      if (name === "die") { tone(400, 0.01, 1.6, "sawtooth", 0.4, 0, 40); noise(200, "lowpass", 0.01, 1.4, 0.5); this.kick(t, 1, G); }
      if (name === "riser") noise(200, "bandpass", 1.2, 0.2, 0.3, 0, 6000);
      if (name === "win") { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.01, 0.5, "triangle", 0.28, i * 0.11)); tone(1568, 0.01, 0.9, "sine", 0.15, 0.45); }
      if (name === "combo") tone(1320, 0.002, 0.12, "triangle", 0.25, 0, 1760);
    },
  };

  // ================= 2.5D renderer (WebGL depth parallax; CSS fallback) =================
  const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  const FS = `precision mediump float;varying vec2 v;
uniform sampler2D A,DA,B,DB;uniform vec3 cA,cB;uniform float mixv,t,asp,grain,flick,night,rain,dust,warm,shake;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 cover(vec2 u){float ia=16./9.;vec2 s=asp>ia?vec2(1.,ia/asp):vec2(asp/ia,1.);return (u-.5)*s+.5;}
vec3 smp(sampler2D T,sampler2D D,vec3 c,vec2 u){vec2 q=(cover(u)-.5)/c.z+.5;vec2 o=c.xy;vec2 p=q;
 for(int i=0;i<3;i++){float d=texture2D(D,clamp(p,0.,1.)).r;p=q+o*(d-.4);} return texture2D(T,clamp(p,.001,.999)).rgb;}
void main(){vec2 u=v+vec2(sin(t*13.)*.0006,cos(t*11.)*.0006)*shake;
 vec3 a=smp(A,DA,cA,u);vec3 col=a;
 if(mixv<.999){vec3 b=smp(B,DB,cB,u);float d=texture2D(DA,clamp((cover(u)-.5)/cA.z+.5,0.,1.)).r;float n=clamp(1.-d*.7-u.y*.15+(h(floor(u*vec2(asp*90.,90.)))-.5)*.06,0.,1.);float m=smoothstep(mixv*1.5-.5,mixv*1.5-.1,n);col=mix(a,b,m);col+=vec3(.9,.95,1.)*.12*(1.-abs(mixv*2.-1.));}
 float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.08);col=(col-.5)*1.12+.5;
 col+=vec3(-.02,.0,.03)*(1.-l)+vec3(.04,.015,-.02)*l*warm;
 col*=mix(vec3(1.),vec3(.55,.68,1.),night);
 vec2 w=u-.5;col*=1.-dot(w,w)*1.15;
 col*=1.-flick*step(.82,h(vec2(floor(t*14.),1.)))*.28;
 if(rain>0.){vec2 r=vec2(u.x*asp*55.+u.y*6.,u.y*2.2-t*3.2);float c=h(floor(r));float y=fract(r.y);col+=rain*step(.93,c)*smoothstep(.0,.08,y)*smoothstep(.45,.08,y)*.22;}
 if(dust>0.){for(int k=0;k<2;k++){float s=float(k)*7.+3.;vec2 g=vec2(u.x*asp,u.y)*(14.+float(k)*9.)+vec2(t*.05*s,-t*.03*s);vec2 id=floor(g);vec2 f=fract(g)-.5;vec2 o=vec2(h(id),h(id+3.))-.5;float d=length(f-o*.7);col+=dust*smoothstep(.06,.0,d)*h(id+9.)*.5;}}
 col+=(h(u*vec2(913.,577.)+t)-.5)*grain;
 gl_FragColor=vec4(col,1.);}`;
  function Renderer(host) {
    const cv = document.createElement("canvas"); cv.className = "lgl"; cv.setAttribute("aria-hidden", "true"); host.append(cv);
    const css = document.createElement("div"); css.className = "lcss"; css.setAttribute("aria-hidden", "true"); host.append(css);
    let gl = null; try { gl = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false }); } catch {}
    const R = { gl: !!gl, cur: null, prev: null, mixv: 1, fx: {}, cam: { x: 0, y: 0, z: 1.1 }, camP: { x: 0, y: 0, z: 1.1 }, tilt: { x: 0, y: 0 }, path: null, raf: 0, t0: performance.now(), cache: new Map(), dead: false };
    let prog, U = {};
    if (gl) {
      const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      try {
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ["A", "DA", "B", "DB", "cA", "cB", "mixv", "t", "asp", "grain", "flick", "night", "rain", "dust", "warm", "shake"].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));
        gl.uniform1i(U.A, 0); gl.uniform1i(U.DA, 1); gl.uniform1i(U.B, 2); gl.uniform1i(U.DB, 3);
      } catch (e) { gl = null; R.gl = false; }
    }
    host.classList.toggle("nogl", !gl);
    const tex = (img) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); return t; };
    const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
    R.load = (base, name) => {
      const k = base + name; if (R.cache.has(k)) return R.cache.get(k);
      const p = Promise.all([loadImg(base + name + ".webp"), gl ? loadImg(base + name + "_d.webp").catch(() => null) : null]).then(([im, dm]) => {
        if (!gl) return { src: base + name + ".webp" };
        return { src: base + name + ".webp", t: tex(im), d: dm ? tex(dm) : tex(im) };
      });
      R.cache.set(k, p); if (R.cache.size > 24) { const [k0, v0] = R.cache.entries().next().value; R.cache.delete(k0); if (gl) v0.then((o) => { if (o !== R.cur && o !== R.prev) { gl.deleteTexture(o.t); gl.deleteTexture(o.d); } }).catch(() => {}); }
      return p;
    };
    // camera moves per shot (x/y = parallax shift, z = zoom); eased over the shot's duration
    const PATHS = {
      push: [[0, 0, 1.06], [0.012, -0.006, 1.17]], pull: [[0.008, 0.004, 1.2], [0, 0, 1.07]], left: [[0.03, 0, 1.12], [-0.03, 0, 1.12]],
      right: [[-0.03, 0, 1.12], [0.03, 0, 1.12]], rise: [[0, 0.026, 1.1], [0, -0.022, 1.13]], orbit: "orbit", still: [[0, 0, 1.08], [0, 0, 1.09]],
    };
    R.show = async (base, name, opt = {}) => {
      const o = await R.load(base, name).catch(() => null); if (!o || R.dead) return;
      const path = PATHS[opt.cam] || PATHS.still, dur = Math.max(3000, opt.dur || 8000);
      R.path = { path, dur, t: performance.now() }; R.fx = { flick: 0, night: 0, rain: 0, dust: 0, pulse: 0, warm: 1, ...opt.fx };
      if (!gl) { css.style.backgroundImage = `url('${o.src}')`; css.className = "lcss cam-" + (opt.cam || "still"); css.style.animationDuration = dur + "ms"; return; }
      R.prev = R.cur; R.cur = o; R.mixv = R.prev && opt.cut !== true ? 0 : 1; R.mixT = performance.now(); R.camP = { ...R.cam };
    };
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    function frame(now) {
      if (R.dead) return; R.raf = requestAnimationFrame(frame);
      if (!gl || !R.cur || document.hidden) return;
      const w = cv.clientWidth * Math.min(2, devicePixelRatio || 1), hh = cv.clientHeight * Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w) || cv.height !== Math.round(hh)) { cv.width = Math.round(w); cv.height = Math.round(hh); gl.viewport(0, 0, cv.width, cv.height); }
      const t = (now - R.t0) / 1000, m = P.fx ? 1 : 0.25;
      if (R.path) {
        const k = ease(Math.min(1, (now - R.path.t) / R.path.dur)), p = R.path.path;
        if (p === "orbit") { const a = k * Math.PI * 1.2; R.cam = { x: Math.cos(a) * 0.026 * m, y: Math.sin(a) * 0.014 * m, z: 1.12 }; }
        else R.cam = { x: (p[0][0] + (p[1][0] - p[0][0]) * k) * m, y: (p[0][1] + (p[1][1] - p[0][1]) * k) * m, z: 1 + (p[0][2] - 1 + (p[1][2] - p[0][2]) * k) * (P.fx ? 1 : 0.5) };
      }
      const pulse = R.fx.pulse && P.fx ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * (R.fx.bpm || 84) / 60)), 16) * 0.012 : 0;
      const c = { x: R.cam.x + R.tilt.x * 0.02 * m, y: R.cam.y + R.tilt.y * 0.014 * m, z: R.cam.z + pulse };
      if (R.mixv < 1) R.mixv = Math.min(1, (now - R.mixT) / (RM ? 300 : 1100));   // by time, not frames: a slow device ends the change at the same moment
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.cur.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.cur.d);
      const pv = R.prev || R.cur; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, pv.t); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, pv.d);
      gl.uniform3f(U.cA, c.x, c.y, c.z); gl.uniform3f(U.cB, R.camP.x, R.camP.y, R.camP.z); gl.uniform1f(U.mixv, R.mixv); gl.uniform1f(U.t, t); gl.uniform1f(U.asp, cv.width / cv.height);
      gl.uniform1f(U.grain, P.fx ? 0.06 : 0.025); gl.uniform1f(U.flick, P.fx ? R.fx.flick || 0 : 0); gl.uniform1f(U.night, R.fx.night || 0); gl.uniform1f(U.rain, P.fx ? R.fx.rain || 0 : 0); gl.uniform1f(U.dust, P.fx ? R.fx.dust || 0 : 0); gl.uniform1f(U.warm, R.fx.warm ?? 1); gl.uniform1f(U.shake, P.fx ? R.fx.shake || 0 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    R.raf = requestAnimationFrame(frame);
    const mv = (e) => { const r = host.getBoundingClientRect(); R.tilt = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 }; };
    host.addEventListener("pointermove", mv);
    R.set = (o) => Object.assign(R.fx, o);
    R.destroy = () => { R.dead = true; cancelAnimationFrame(R.raf); host.removeEventListener("pointermove", mv); const x = gl && gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); cv.remove(); css.remove(); };
    return R;
  }
  const parseFx = (s) => { const f = {}; String(s || "").split(",").filter(Boolean).forEach((k) => { if (k === "flicker") f.flick = 1; else if (k === "night") f.night = 0.6; else f[k] = 1; }); return f; };

  // ================= level map =================
  let HOME = null, M = null, onExit = null;
  async function home(main, exitCb) {
    M = main; onExit = exitCb || onExit;
    M.innerHTML = `<div class="loading" role="status">…</div>`;
    const lv = +(sessionStorage.getItem("lod_lv") || 0);
    const j = await api("/api/me/arcade/lod?day=" + day() + (lv ? "&level=" + lv : "")).catch((e) => ({ error: e.message }));
    if (!j.ok || !j.open) { M.innerHTML = `<div class="note"><p>${esc(j.error || T.err)}</p><button class="abtn" id="lback">← ${T.back}</button></div>`; $("#lback").onclick = () => onExit(); return; }
    HOME = j; const may = j.staff || (j.games || []).includes("lieordie");
    const lvls = SEASONS.map((s, i) => ({ ...s, n: i + 1, st: j.stages.filter((x) => +x.level === i + 1).sort((a, b) => a.n - b.n) }));
    const stars = (sc) => (sc >= 90 ? 3 : sc >= 70 ? 2 : sc >= 40 ? 1 : 0);
    const run = (id) => (j.runs || []).find((r) => r.chapter === id);
    const tile = (s) => {
      const open = j.unlocked.includes(s.id), b = j.best[s.id], r = run(s.id), st = b ? stars(b.best) : 0;
      return `<button class="ltile${open ? "" : " lock"}${b ? " won" : ""}" data-s="${s.id}" ${open && may ? "" : "disabled"}>${open ? "" : `<span class="sr">${T.locked}</span>`}${b ? `<span class="sr">${T.best}</span>` : ""}
        <span class="lth" style="background-image:url('/arcade/media/lieordie/${s.id}/sc01a.webp')"></span>
        <span class="ltn">${s.n}</span><span class="ltt"><b lang="de">${esc(s.title)}</b><small>${esc(lang === "ar" ? s.title_ar : s.title_en)}</small></span>
        <span class="lts">${open ? `${b ? `<i class="stars" aria-hidden="true">${"★".repeat(st)}${"☆".repeat(3 - st)}</i>` : ""}${r ? `<em class="go">${T.cont} ▸</em>` : b ? `<em>${b.best}</em>` : `<em class="go">${T.play} ▸</em>`}` : "🔒"}</span></button>`;
    };
    const lvHtml = lvls.filter((l) => l.st.length).map((l) => `<section class="lseason" style="--i:${l.n}"><header><span class="lnum">${l.n}</span><div><small>${T.level} ${l.n} · ${l.cefr}</small><h2><span lang="de">${esc(l.de)}</span></h2><p>${esc(L(l))}</p></div><span class="lprog">${l.st.filter((s) => j.best[s.id]).length}/${l.st.length}</span></header><div class="ltiles">${l.st.map(tile).join("")}</div></section>`).join("");
    const tabs = [0, ...lvls.filter((l) => l.st.length).map((l) => l.n)].map((n) => `<button class="${n === lv ? "on" : ""}" data-lv="${n}" aria-pressed="${n === lv}">${n ? T.level + " " + n : T.all}</button>`).join("");
    const board = j.board.length ? `<ol class="lboard">${j.board.map((r) => `<li class="${r.me ? "me" : ""}"><span class="rk">${r.rank <= 3 ? ["🥇", "🥈", "🥉"][r.rank - 1] : r.rank}</span><b>${esc(r.name)}${r.me ? ` <small>(${T.you})</small>` : ""}</b><span>${r.pts}</span></li>`).join("")}</ol>${j.me && j.me.rank > 20 ? `<p class="lme">${T.you}: #${j.me.rank} · ${j.me.pts}</p>` : ""}` : `<p class="lmuted">${T.noBoard}</p>`;
    M.innerHTML = `<div class="lhome">
      <div class="lhero"><div class="lhbg" style="background-image:url('/arcade/media/lieordie/${(j.stages[0] || {}).id || "s0101"}/sc01d.webp')"></div><div class="lhtx"><button class="abtn ghost sm" id="lback">← ${T.back}</button><h1 class="lglitch" data-t="${esc(T.title)}">${esc(T.title)}</h1><p>${esc(T.sub)}</p>${j.staff ? "" : `<p class="lmeta">${T.left}: <b>${j.left} / ${j.daily}</b></p>`}${may ? "" : `<p class="lwarn">${T.subOnly}</p>`}</div></div>
      <div class="lgrid"><div class="lmap">${lvHtml}</div><aside class="lside"><h2>🏆 ${T.board} <small>${esc(j.week)}</small></h2><div class="ltabs" role="group">${tabs}</div>${board}</aside></div></div>`;
    $("#lback").onclick = () => onExit();
    $$("[data-lv]").forEach((b) => (b.onclick = () => { sessionStorage.setItem("lod_lv", b.dataset.lv); home(M); }));
    $$(".ltile[data-s]").forEach((b) => { b.onclick = () => begin(b.dataset.s, b); b.onmouseenter = () => SND.ctx && SND.fx("hover"); });
  }
  function confirmBox(msg) {
    return new Promise((res) => {
      const o = document.createElement("div"); o.className = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", msg);
      o.innerHTML = `<div class="solve" style="max-width:440px"><p style="margin:0 0 14px;font-size:18px">${esc(msg)}</p><div class="ovbar"><button class="abtn ghost" data-v="0">${T.no}</button><button class="abtn" data-v="1">${T.yes}</button></div></div>`;
      document.body.append(o); $("[data-v='1']", o).focus();
      o.onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) { o.remove(); res(b.dataset.v === "1"); } };
      o.onkeydown = (e) => { if (e.key === "Escape") { o.remove(); res(false); } };
    });
  }
  async function begin(sid, btn) {
    SND.init(); SND.fx("click");
    const j = HOME, r = (j.runs || []).find((x) => x.chapter === sid);
    if (!r && !j.staff) { if (j.mission && !j.mission.done) return toast(T.mission, true); if (j.left <= 0) return toast(T.limit, true); if (!(await confirmBox(T.uses(j.left, j.daily)))) return; }
    btn.disabled = true;
    const idem = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^\w-]/g, "");
    const s = await api("/api/me/arcade/start", { game: "lieordie", chapter: sid, idem, day: day(), fresh: !r && !!j.best[sid] }).catch((e) => ({ error: e.message }));
    btn.disabled = false;
    if (!s.ok) { toast({ mission: T.mission, limit: T.limit, order: T.orderErr, subscribe: T.subOnly }[s.error] || T.err, true); return home(M); }
    player(s.run);
  }

  // ================= stage player =================
  async function player(run) {
    const base = `/arcade/media/lieordie/${run.chapter}/`;
    const host = document.createElement("div"); host.className = "lstage"; host.setAttribute("role", "region");
    host.innerHTML = `<div class="lview" id="lv"></div><div class="lletter" aria-hidden="true"></div>
      <div class="lhud"><span class="lttl" id="lttl"></span><span class="lsc" id="lsc" aria-live="polite"></span><span class="sp"></span>
        <button class="ib" id="lnote"><span aria-hidden="true">📓</span><span class="sr">${T.notes}</span><i id="lnn"></i></button><button class="ib" id="lset" aria-label="${T.settings}">⚙</button><button class="ib" id="lexit" aria-label="${T.exit}">⏸</button></div>
      <div class="lsteps" id="lsteps" aria-hidden="true"></div>
      <div class="lui" id="lui"></div><div class="lsub" id="lsub" aria-live="polite"></div>
      <div class="lload" id="lload" role="status"><div class="lspin"></div><p>${T.loading}</p></div>`;
    document.body.append(host); document.body.style.overflow = "hidden"; M.inert = true; M.setAttribute("aria-hidden", "true");
    const view = $("#lv", host), ui = $("#lui", host), sub = $("#lsub", host);
    let S; try { const r = await fetch(base + "stage.json", { cache: "no-store" }); if (!r.ok) throw 0; S = await r.json(); } catch { host.remove(); document.body.style.overflow = ""; M.inert = false; M.removeAttribute("aria-hidden"); toast(T.err, true); return home(M); }
    host.setAttribute("aria-label", S.meta.title);
    $("#lttl", host).innerHTML = `<b>${T.level} ${S.meta.level}.${S.meta.n}</b> <span lang="de">${esc(S.meta.title)}</span>`;
    const R = Renderer(view);
    const st = Object.assign({ i: 0, notes: [], ver: run.ver || 0 }, run.state || {}); st.ver = Math.max(st.ver || 0, run.ver || 0);
    const srv = run.srv || { steps: {} }; let score = Object.values(srv.steps || {}).reduce((a, x) => a + (x.pts || 0), 0), final = srv.final || null, alive = true;
    const gloss = new Map(); S.steps.filter((s) => s.type === "debrief").forEach((s) => s.words.forEach((w) => { const k = w.de.replace(/^(der|die|das|den|dem)\s+/i, "").toLowerCase(); gloss.set(k, w); }));
    const stepsEl = $("#lsteps", host); stepsEl.innerHTML = S.steps.map((s, i) => `<i class="${s.judged ? "j" : ""}" data-i="${i}"></i>`).join("");
    const showScore = () => { $("#lsc", host).textContent = `${score} / ${S.total}`; };
    const markSteps = () => $$("i", stepsEl).forEach((e, i) => { e.classList.toggle("on", i === st.i); e.classList.toggle("past", i < st.i); });
    const notesN = () => { $("#lnn", host).textContent = st.notes.length || ""; };
    showScore(); notesN();
    // ---- checkpoint (same rules as the other Arcade games: newest state wins, retried when lost) ----
    let saving = Promise.resolve();
    const save = (status = "active") => { st.ver += 1; const b = { id: run.id, ver: st.ver, state: JSON.parse(JSON.stringify(st)), status };
      saving = saving.then(async () => { let r = await api("/api/me/arcade/save", b).catch(() => null); if (r && r.error === "stale" && r.run) { st.ver = r.run.ver + 1; b.ver = st.ver; r = await api("/api/me/arcade/save", b).catch(() => null); } return r; }); return saving; };
    // ---- voices ----
    const voice = new Audio(); voice.preload = "auto"; let vStop = null;
    const say = (file) => new Promise((res) => {
      if (!file || !alive) return res();
      voice.pause(); voice.src = base + file; voice.volume = P.vol; SND.ducking(true);
      let done = false; const end = () => { if (done) return; done = true; SND.ducking(false); vStop = null; res(); };
      vStop = end; voice.onended = end; voice.onerror = end; voice.play().catch(() => setTimeout(end, 1800));
    });
    const glossify = (de) => esc(de).replace(/[A-Za-zÄÖÜäöüß-]{3,}/g, (w) => (gloss.has(w.toLowerCase()) ? `<button class="lg" data-g="${esc(w.toLowerCase())}">${w}</button>` : w));
    const lineHtml = (ln) => { const c = S.cast[ln.who] || { name: ln.who }; return `<div class="lline" style="--c:${COLORS[ln.who] || "#ccc"}"><span class="lwho">${esc(ln.who === "ME" ? "Mara" : ln.who === "N" ? "" : c.name)}</span><p lang="de">${glossify(ln.de)}</p>${P.tr ? `<p class="ltr" dir="${TL === "ar" ? "rtl" : "ltr"}">${esc(TR(ln))}</p>` : ""}</div>`; };
    host.addEventListener("click", (e) => { const g = e.target.closest(".lg"); if (!g) return; e.stopPropagation(); const w = gloss.get(g.dataset.g); if (w) toast(`${w.de} = ${TR(w)}`); });
    // waits for a tap/Space/Enter (or a timeout); returns early when the stage is closed
    let tapRes = null; const waitTap = (ms) => new Promise((res) => { tapRes = res; if (ms) setTimeout(() => { if (tapRes === res) { tapRes = null; res(); } }, ms); });
    const tapped = () => { if (tapRes) { const r = tapRes; tapRes = null; r(); } };
    let skipCine = false;
    const subClick = (e) => { if (e.target.closest("button,a,input,.lg")) return; if (vStop) { voice.pause(); vStop(); } tapped(); };
    sub.addEventListener("click", subClick); view.addEventListener("click", subClick);
    const key = (e) => {
      if (!alive) return;
      if (e.key === "Escape") return exitStage();
      if ((e.key === " " || e.key === "Enter") && !e.target.closest("button,input,textarea,select")) { e.preventDefault(); if (vStop) { voice.pause(); vStop(); } tapped(); }
      if (RH && ["1", "2", "3"].includes(e.key)) RH(["WAHR", "LUEGE", "IRRTUM"][+e.key - 1]);
    };
    document.addEventListener("keydown", key);
    let RH = null;
    const onVis = () => { if (document.hidden) { voice.pause(); if (SND.ctx) SND.ctx.suspend(); } else if (SND.ctx) SND.ctx.resume(); };
    document.addEventListener("visibilitychange", onVis);
    async function exitStage(toNext) {
      alive = false; tapped(); voice.pause(); SND.stop(); R.destroy(); document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", onVis);
      if (!final) await save("paused").catch(() => {});
      host.remove(); document.body.style.overflow = ""; M.inert = false; M.removeAttribute("aria-hidden"); await home(M);
      if (toNext) { const b = $(`.ltile[data-s="${toNext}"]`); if (b && !b.disabled) b.click(); }
    }
    $("#lexit", host).onclick = () => exitStage();
    $("#lnote", host).onclick = () => panel(T.notes, st.notes.length ? `<ul class="lnotes">${st.notes.map((n) => `<li><p lang="de">${esc(n.de)}</p>${P.tr ? `<small>${esc(TR(n))}</small>` : ""}</li>`).join("")}</ul>` : `<p>${T.notesE}</p>`);
    $("#lset", host).onclick = () => {
      const o = panel(T.settings, `<label class="lrow">${T.vol}<input type="range" min="0" max="1" step="0.05" value="${P.vol}" id="pv"></label><label class="lrow">${T.music}<input type="range" min="0" max="1" step="0.05" value="${P.mus}" id="pm"></label><label class="lrow"><input type="checkbox" id="pt" ${P.tr ? "checked" : ""}> ${T.trOn}</label><label class="lrow"><input type="checkbox" id="pf" ${P.fx ? "checked" : ""}> ${T.fx}</label>`);
      $("#pv", o).oninput = (e) => { P.vol = +e.target.value; voice.volume = P.vol; SND.vol(); saveP(); };
      $("#pm", o).oninput = (e) => { P.mus = +e.target.value; SND.vol(); saveP(); };
      $("#pt", o).onchange = (e) => { P.tr = e.target.checked; saveP(); };
      $("#pf", o).onchange = (e) => { P.fx = e.target.checked; saveP(); };
    };
    function panel(title, html) {
      const o = document.createElement("div"); o.className = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", title);
      o.innerHTML = `<div class="solve lpanel"><h2>${esc(title)}</h2>${html}<div class="ovbar"><button class="abtn" data-x>${T.close}</button></div></div>`;
      host.append(o); const b = $("[data-x]", o); b.focus(); const close = () => o.remove(); b.onclick = close; o.onclick = (e) => { if (e.target === o) close(); }; o.onkeydown = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }; return o;
    }
    const answer = (step, body) => api("/api/me/arcade/answer", { id: run.id, step, ...body }).then((r) => { if (r.ok) { if (typeof r.score === "number") score = r.score; if (r.final) { final = r.final; score = r.final.earned; } showScore(); } return r; });
    const flash = (cls) => { host.classList.remove("hit-ok", "hit-bad"); void host.offsetWidth; host.classList.add(cls); };
    const banner = async (label, sub2) => { const b = document.createElement("div"); b.className = "lbanner"; b.innerHTML = `<b>${esc(label)}</b>${sub2 ? `<span lang="de">${esc(sub2)}</span>` : ""}`; host.append(b); SND.fx("whoosh"); await sleep(RM ? 600 : 1500); b.remove(); };
    const hintBtn = (s, cnt) => { const b = document.createElement("button"); b.className = "abtn ghost sm"; b.textContent = "💡 " + T.hint; b.onclick = () => { if (cnt.n >= (s.hints || []).length) return toast(T.noHint); const h = s.hints[cnt.n++]; SND.fx("note"); toast(`${h.de}${P.tr ? " – " + TR(h) : ""}`); }; return b; };
    const whyBox = (r) => r.why ? `<div class="lwhy"><b>${T.why}</b><p lang="de">${esc(r.why.de)}</p>${P.tr ? `<p class="ltr">${esc(TR(r.why))}</p>` : ""}</div>` : "";
    const result = async (r, okMsg) => {
      const pane = document.createElement("div"); pane.className = "lres " + (r.correct ? "ok" : "bad"); pane.setAttribute("role", "status");
      pane.innerHTML = `<h3>${r.correct ? "✔ " + (okMsg || T.right) + (r.pts ? ` <em>+${r.pts}</em>` : "") : r.done ? "✖ " + T.reveal : "✖ " + T.wrong + ` · ${T.tryN(Math.min(3, (r.tries || 0) + 1))}`}</h3>${r.done ? whyBox(r) : ""}${r.done ? `<button class="abtn" data-n>${T.next} ▸</button>` : ""}`;
      ui.append(pane); SND.fx(r.correct ? "ok" : "bad"); flash(r.correct ? "hit-ok" : "hit-bad");
      if (r.done) { const b = $("[data-n]", pane); b.focus(); await new Promise((res) => (b.onclick = res)); }
      else { await sleep(1300); }
      pane.remove();
    };

    // ---- step renderers ----
    async function cine(s) {
      skipCine = false; SND.set(0, 78);
      const sk = document.createElement("button"); sk.className = "abtn ghost sm lskip"; sk.textContent = T.skip + " ⏭"; sk.onclick = (e) => { e.stopPropagation(); skipCine = true; if (vStop) { voice.pause(); vStop(); } tapped(); }; ui.append(sk);
      for (const sh of s.shots) {
        if (!alive || skipCine) break;
        const fx = parseFx(sh.fx); if (fx.pulse) fx.bpm = 84;
        R.show(base, sh.img, { cam: sh.cam, fx, dur: Math.max(5000, sh.lines.length * 4200) }); SND.fx("whoosh");
        if (fx.pulse) SND.fx("beat");
        await sleep(RM ? 200 : 700);
        if (!sh.lines.length) await waitTap(2500);
        for (const ln of sh.lines) {
          if (!alive || skipCine) break;
          sub.innerHTML = lineHtml(ln); sub.classList.add("on");
          await say(ln.audio); if (!alive || skipCine) break;
          await waitTap(P.tr ? 1500 : 900);
        }
      }
      sk.remove(); sub.classList.remove("on"); sub.innerHTML = "";
    }
    async function playLines(lines) {
      for (const ln of lines) { if (!alive) return; sub.innerHTML = lineHtml(ln); sub.classList.add("on"); await say(ln.audio); await waitTap(P.tr ? 1300 : 700); }
      sub.classList.remove("on"); sub.innerHTML = "";
    }
    const askHtml = (a) => a ? `<div class="lask"><p lang="de">${esc(a.de)}</p>${P.tr ? `<p class="ltr">${esc(TR(a))}</p>` : ""}</div>` : "";
    const docHtml = (title, lines, cls = "") => `<div class="ldoc ${cls}"><div class="ldh" lang="de">${esc(title.de)}</div>${lines.map((l) => `<p lang="de">${esc(l.de)}</p>${P.tr ? `<p class="ltr">${esc(TR(l))}</p>` : ""}`).join("")}</div>`;
    async function judged(i, s, build) {
      // build(el, submit) renders the task; submit(answer) asks the server; resolves when the step is done
      const prev = (srv.steps || {})[i]; if (prev && prev.done) return;
      const cnt = { n: 0 };
      return new Promise((res) => {
        const box = document.createElement("div"); box.className = "lbox"; ui.append(box);
        const submit = async (ans) => {
          const r = await answer(i, { answer: ans, hints: cnt.n }).catch(() => null); if (!r || !r.ok) { toast(T.err, true); return null; }
          box.classList.add("dim"); await result(r); box.classList.remove("dim");
          if (r.done) { if (r.correct && r.why) st.notes.push({ de: r.why.de, ar: r.why.ar, en: r.why.en }); notesN(); box.remove(); res(); }
          return r;
        };
        build(box, submit, cnt);
        const hb = s.hints && s.hints.length ? hintBtn(s, cnt) : null; if (hb) { const bar = $(".lbar", box) || box; bar.prepend(hb); }
      });
    }
    async function inspect(i, s) {
      R.show(base, s.img, { cam: "still", fx: { dust: 1 }, dur: 60000 }); SND.set(1, 88);
      await banner(T.inspect, "Spurensuche");
      await judged(i, s, (box, submit) => {
        let sel = null;
        box.innerHTML = `${askHtml(s.ask)}<div class="lcards">${s.cards.map((c, k) => `<button class="lcard" data-c="${c.id}" style="--r:${(k - (s.cards.length - 1) / 2) * 4}deg"><span class="lci" style="background-image:url('${base}${c.img}.webp')"></span><b lang="de">${esc(c.title.de)}</b>${P.tr ? `<small>${esc(TR(c.title))}</small>` : ""}</button>`).join("")}</div><div class="lbar"><button class="abtn" data-p disabled>⚖ ${T.present}</button></div>`;
        const pres = $("[data-p]", box);
        $$("[data-c]", box).forEach((b) => (b.onclick = () => {
          SND.fx("paper"); const c = s.cards.find((x) => x.id === b.dataset.c); sel = c.id; $$("[data-c]", box).forEach((x) => x.classList.toggle("sel", x === b)); pres.disabled = false;
          const o = panel(c.title.de, `<div class="lev"><img src="${base}${c.img}.webp" alt=""><div>${docHtml(c.title, c.doc, "stamp")}</div></div>`);
          const pb = document.createElement("button"); pb.className = "abtn"; pb.textContent = "⚖ " + T.present; pb.onclick = () => { o.remove(); pres.click(); }; $(".ovbar", o).prepend(pb);
        }));
        pres.onclick = async () => { if (!sel) return; pres.disabled = true; SND.fx("stamp"); await submit(sel); pres.disabled = false; };
      });
    }
    async function interview(i, s) {
      R.show(base, s.bg || s.img, { cam: "push", fx: { flick: 0.3 }, dur: 9000 }); SND.set(0, 80);
      await banner(T.interview, "Verhör · " + ((S.cast[s.who] || {}).name || ""));
      R.show(base, s.img, { cam: "still", fx: {}, dur: 60000 });
      await playLines(s.intro || []);
      const prev = (srv.steps || {})[i]; if (prev && prev.done) return;
      const asked = new Set(st.asked && st.asked[i] || []);
      await new Promise((res) => {
        const box = document.createElement("div"); box.className = "lbox lint"; ui.append(box);
        const draw = () => {
          box.innerHTML = `<div class="lqs">${s.qs.map((q) => `<button class="lq${asked.has(q.id) ? " done" : ""}" data-q="${q.id}"><span lang="de">${esc(q.q.de)}</span>${P.tr ? `<small>${esc(TR(q.q))}</small>` : ""}</button>`).join("")}</div><div class="lbar"><span class="lmuted">${T.needQ(s.need || s.qs.length)} · ${asked.size}/${s.qs.length}</span><button class="abtn" data-end ${asked.size >= (s.need || s.qs.length) ? "" : "disabled"}>${T.endI} ▸</button></div>`;
          $$("[data-q]", box).forEach((b) => (b.onclick = async () => {
            const q = s.qs.find((x) => x.id === b.dataset.q); box.classList.add("dim"); SND.fx("click");
            sub.innerHTML = lineHtml({ who: "ME", ...q.q }); sub.classList.add("on"); await waitTap(1400);
            await playLines(q.lines);
            if (!asked.has(q.id)) { asked.add(q.id); st.asked = st.asked || {}; st.asked[i] = [...asked]; for (const n of s.notes.filter((n) => n.after === q.id)) { st.notes.push(n); SND.fx("note"); toast("📓 " + T.noted); } notesN(); save(); }
            box.classList.remove("dim"); draw();
          }));
          $("[data-end]", box).onclick = async () => { const r = await answer(i, { answer: [...asked].join(",") }).catch(() => null); if (!r || !r.ok) return toast(T.err, true); SND.fx("ok"); box.remove(); res(); };
        };
        draw();
      });
    }
    async function compare(i, s) {
      R.show(base, s.img, { cam: "still", fx: { dust: 0.6 }, dur: 60000 }); SND.set(1, 90);
      await banner(T.compare, "Vergleich");
      await judged(i, s, (box, submit) => {
        let sel = null;
        box.innerHTML = `${askHtml(s.ask)}<div class="ldocs">${s.docs.map((d) => `<div class="ldoc"><div class="ldh" lang="de">${esc(d.id)} · ${esc(d.title.de)}</div>${d.lines.map((l) => `<button class="ldl" data-l="${esc(l.id || "")}"><span lang="de">${esc(l.de)}</span>${P.tr ? `<small>${esc(TR(l))}</small>` : ""}</button>`).join("")}</div>`).join("")}</div><div class="lbar"><button class="abtn" data-p disabled>⚖ ${T.check}</button></div>`;
        const pres = $("[data-p]", box);
        $$("[data-l]", box).forEach((b) => (b.onclick = () => { sel = b.dataset.l; SND.fx("click"); $$("[data-l]", box).forEach((x) => x.classList.toggle("sel", x === b)); pres.disabled = false; }));
        pres.onclick = async () => { pres.disabled = true; SND.fx("stamp"); await submit(sel); pres.disabled = false; };
      });
    }
    async function choice(i, s) {
      R.show(base, s.img, { cam: "push", fx: { pulse: 1, bpm: 70 }, dur: 30000 }); SND.set(1, 70); SND.fx("riser");
      await banner(T.choice, "Urteil");
      await judged(i, s, (box, submit) => {
        box.innerHTML = `${askHtml(s.ask)}<div class="lopts">${s.opts.map((o, k) => `<button class="lopt" data-o="${o.id}"><span class="lol">${String.fromCharCode(65 + k)}</span><span><span lang="de">${esc(o.de)}</span>${P.tr ? `<small>${esc(TR(o))}</small>` : ""}</span></button>`).join("")}</div><div class="lbar"></div>`;
        $$("[data-o]", box).forEach((b) => (b.onclick = async () => { $$("[data-o]", box).forEach((x) => (x.disabled = true)); b.classList.add("sel"); SND.fx("stamp"); await submit(b.dataset.o); $$("[data-o]", box).forEach((x) => { x.disabled = false; x.classList.remove("sel"); }); }));
      });
    }
    async function order(i, s) {
      R.show(base, s.img, { cam: "still", fx: { dust: 0.6 }, dur: 60000 }); SND.set(1, 90);
      await banner(T.order, "Zeitleiste");
      await judged(i, s, (box, submit) => {
        let ids = s.items.map((x) => x.id);
        const draw = () => {
          box.innerHTML = `${askHtml(s.ask)}<p class="lmuted">${T.orderX}</p><ol class="lord">${ids.map((id, k) => { const it = s.items.find((x) => x.id === id); return `<li draggable="true" data-id="${id}"><span class="lnum2">${k + 1}</span><span class="lot"><span lang="de">${esc(it.de)}</span>${P.tr ? `<small>${esc(TR(it))}</small>` : ""}</span><span class="lmv"><button data-up="${k}" aria-label="↑" ${k ? "" : "disabled"}>▲</button><button data-dn="${k}" aria-label="↓" ${k < ids.length - 1 ? "" : "disabled"}>▼</button></span></li>`; }).join("")}</ol><div class="lbar"><button class="abtn" data-p>⚖ ${T.check}</button></div>`;
          $$("[data-up]", box).forEach((b) => (b.onclick = () => { const k = +b.dataset.up; [ids[k - 1], ids[k]] = [ids[k], ids[k - 1]]; SND.fx("click"); draw(); $(`[data-up="${k - 1}"]`, box)?.focus(); }));
          $$("[data-dn]", box).forEach((b) => (b.onclick = () => { const k = +b.dataset.dn; [ids[k + 1], ids[k]] = [ids[k], ids[k + 1]]; SND.fx("click"); draw(); $(`[data-dn="${k + 1}"]`, box)?.focus(); }));
          let drag = null;
          $$("li", box).forEach((li) => { li.ondragstart = () => (drag = li.dataset.id); li.ondragover = (e) => e.preventDefault(); li.ondrop = () => { const a = ids.indexOf(drag), b = ids.indexOf(li.dataset.id); if (a < 0 || b < 0) return; ids.splice(b, 0, ids.splice(a, 1)[0]); SND.fx("paper"); draw(); }; });
          $("[data-p]", box).onclick = async (e) => { e.target.disabled = true; SND.fx("stamp"); await submit(ids.join(",")); if (box.isConnected) e.target.disabled = false; };
        };
        draw();
      });
    }
    async function match(i, s) {
      R.show(base, s.img, { cam: "still", fx: { dust: 0.6 }, dur: 60000 }); SND.set(1, 90);
      await banner(T.match, "Zuordnen");
      await judged(i, s, (box, submit) => {
        const pairs = {}; let left = null;
        const draw = () => {
          box.innerHTML = `${askHtml(s.ask)}<p class="lmuted">${T.pickL}</p><div class="lmatch"><div>${s.left.map((l) => `<button class="lml${left === l.id ? " sel" : ""}${pairs[l.id] ? " paired" : ""}" data-ml="${l.id}"><span lang="de">${esc(l.de)}</span>${P.tr ? `<small>${esc(TR(l))}</small>` : ""}${pairs[l.id] ? `<em>→ ${esc(pairs[l.id].toUpperCase())}</em>` : ""}</button>`).join("")}</div><div>${s.right.map((r) => `<button class="lmr${Object.values(pairs).includes(r.id) ? " paired" : ""}" data-mr="${r.id}"><b>${esc(r.id.toUpperCase())}</b> <span lang="de">${esc(r.de)}</span>${P.tr ? `<small>${esc(TR(r))}</small>` : ""}</button>`).join("")}</div></div><div class="lbar"><button class="abtn" data-p ${Object.keys(pairs).length === s.left.length ? "" : "disabled"}>⚖ ${T.check}</button></div>`;
          $$("[data-ml]", box).forEach((b) => (b.onclick = () => { left = b.dataset.ml; SND.fx("click"); draw(); }));
          $$("[data-mr]", box).forEach((b) => (b.onclick = () => { if (!left) return; for (const k in pairs) if (pairs[k] === b.dataset.mr) delete pairs[k]; pairs[left] = b.dataset.mr; left = null; SND.fx("paper"); draw(); }));
          $("[data-p]", box).onclick = async (e) => { e.target.disabled = true; SND.fx("stamp"); await submit(Object.entries(pairs).map(([a, b]) => a + "=" + b).join(",")); if (box.isConnected) draw(); };
        };
        draw();
      });
    }
    async function rhythm(i, s) {
      const prev = (srv.steps || {})[i]; if (prev && prev.done) return;
      const bpm = +s.bpm || 96, secs = +s.sec || 14;
      R.show(base, s.img, { cam: "push", fx: { pulse: 1, bpm, flick: 0.4 }, dur: 90000 }); SND.set(2, bpm);
      await banner(T.rhythm, "Lüge oder Wahrheit");
      const doneIds = new Set(Object.keys((prev && prev.st) || {}));
      let cred = 3, streak = 0;
      const box = document.createElement("div"); box.className = "lbox lrh"; ui.append(box);
      const credHtml = () => `<div class="lcred" aria-label="${T.cred}: ${cred}/3"><span>${T.cred}</span>${[0, 1, 2].map((k) => `<i class="${k < cred ? "on" : ""}"></i>`).join("")}</div>`;
      for (let k = 0; k < s.stmts.length; k++) {
        const x = s.stmts[k]; if (doneIds.has(x.id)) continue; if (!alive) return;
        box.innerHTML = `${credHtml()}<div class="lstreak${streak >= 2 ? " hot" : ""}">${streak >= 2 ? `🔥 ${T.streak} ×${streak}` : ""}</div><div class="lstm" style="--c:${COLORS[x.who] || "#ccc"}"><span class="lwho">${esc((S.cast[x.who] || {}).name || x.who)}</span><p lang="de">${glossify(x.de)}</p>${P.tr ? `<p class="ltr">${esc(TR(x))}</p>` : ""}<div class="lring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="rg" cx="22" cy="22" r="19" style="animation-duration:${secs}s"/></svg><b id="lsec">${secs}</b></div></div>
          <div class="lvb">${["WAHR", "LUEGE", "IRRTUM"].map((v, n) => `<button class="lv-${v}" data-v="${v}" disabled><b>${T[v]}</b><small lang="de">${{ WAHR: "Wahr", LUEGE: "Lüge", IRRTUM: "Irrtum" }[v]}</small><em>${T[v + "x"]}</em><kbd>${n + 1}</kbd></button>`).join("")}</div><p class="lmuted">${k + 1} / ${s.stmts.length}</p>`;
        SND.fx("beat");
        await say(x.audio); if (!alive) return;
        const pick = await new Promise((res) => {
          let left = secs, done = false; const ring = $(".lring", box); ring.classList.add("run");
          const fin = (v) => { if (done) return; done = true; clearInterval(iv); RH = null; res(v); };
          const iv = setInterval(() => { left--; const e = $("#lsec", box); if (e) e.textContent = left; SND.fx(left <= 3 ? "tock" : "tick"); if (left <= 0) fin("NONE"); }, 1000);
          RH = fin; $$("[data-v]", box).forEach((b) => { b.disabled = false; b.onclick = () => fin(b.dataset.v); });
          $("[data-v]", box).focus();
        });
        $$("[data-v]", box).forEach((b) => (b.disabled = true));
        const r = await answer(i, { stmt: x.id, answer: pick }).catch(() => null);
        if (!r || !r.ok) { toast(T.err, true); k--; await sleep(1500); continue; }
        const btn = $(`[data-v="${pick}"]`, box); if (btn) btn.classList.add(r.correct ? "good" : "badv");
        const rb = $(`[data-v="${r.answer}"]`, box); if (rb && !r.correct) rb.classList.add("truth");
        if (r.correct) { streak++; SND.fx(streak >= 2 ? "combo" : "ok"); flash("hit-ok"); }
        else { streak = 0; cred--; SND.fx("bad"); flash("hit-bad"); R.set({ shake: 1 }); setTimeout(() => R.set({ shake: 0 }), 500); }
        const w = document.createElement("div"); w.className = "lres " + (r.correct ? "ok" : "bad"); w.innerHTML = `<h3>${pick === "NONE" ? "⏱ " + T.timeUp : r.correct ? "✔ " + T.right : "✖ " + T.wrong} · ${T[r.answer]}</h3>${whyBox(r)}`; box.append(w);
        await waitTap(r.correct ? 2600 : 4500);
        if (r.done) break;
        if (cred <= 0) {
          SND.fx("die"); host.classList.add("dying"); R.set({ night: 1, flick: 1 });
          const d = document.createElement("div"); d.className = "ldie"; d.setAttribute("role", "alertdialog"); d.innerHTML = `<h2 class="lglitch" data-t="${esc(T.dead)}">${esc(T.dead)}</h2><p>${T.deadX}</p><button class="abtn">${T.retry}</button>`; host.append(d);
          $("button", d).focus(); await new Promise((res) => ($("button", d).onclick = res)); d.remove(); host.classList.remove("dying"); R.set({ night: 0, flick: 0.4 });
          await answer(i, { reset: true }); doneIds.clear(); cred = 3; streak = 0; k = -1;
        }
      }
      box.remove(); RH = null;
    }
    async function debrief(s) {
      SND.set(0, 70);
      const shots = S.steps.filter((x) => x.type === "cine").flatMap((x) => x.shots); const last = shots[shots.length - 1];
      if (last) R.show(base, last.img, { cam: "pull", fx: { dust: 1 }, dur: 20000 });
      const box = document.createElement("div"); box.className = "lbox ldeb"; ui.append(box);
      box.innerHTML = `${s.reveal.length ? `<h3>${T.truth}</h3>${s.reveal.map((r) => `<p lang="de">${esc(r.de)}</p>${P.tr ? `<p class="ltr">${esc(TR(r))}</p>` : ""}`).join("")}` : ""}
        <h3>${T.phrases}</h3><ul>${s.phrases.map((p) => `<li><b lang="de">${esc(p.de)}</b> <small>${esc(TR(p))}</small></li>`).join("")}</ul>
        <h3>${T.words}</h3><ul class="lwords">${s.words.map((p) => `<li><b lang="de">${esc(p.de)}</b> <small>${esc(TR(p))}</small></li>`).join("")}</ul><p class="lmuted" style="font-size:.75rem;margin-top:.6rem">Stimmen: Piper (kerstin-medium, thorsten-medium; Datensatz hifi_tts speaker 92, CC BY 4.0) · Bilder &amp; Story: Dabei Deutsch</p><div class="lbar"><button class="abtn" data-n>${T.next} ▸</button></div>`;
      $("[data-n]", box).focus(); await new Promise((res) => ($("[data-n]", box).onclick = res)); box.remove();
    }
    async function scoreScreen() {
      SND.stop(); const f = final; if (!f) return;
      SND.fx(f.stars >= 2 ? "win" : "stamp");
      const o = document.createElement("div"); o.className = "lscore"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", T.score);
      const mm = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
      o.innerHTML = `<div class="lsc-in"><small>${T.level} ${S.meta.level}.${S.meta.n} · <span lang="de">${esc(S.meta.title)}</span></small><div class="lstamp">${T.verdict}</div>
        <div class="lbig"><b id="lcount">0</b><span>/100</span></div><div class="lstars">${[0, 1, 2].map((k) => `<i class="${k < f.stars ? "on" : ""}" style="--d:${0.4 + k * 0.25}s">★</i>`).join("")}</div>
        <dl><div><dt>${T.score}</dt><dd>${f.earned} / ${f.total}</dd></div><div><dt>${T.clean}</dt><dd>+${f.clean}</dd></div><div><dt>${T.hints}</dt><dd>${f.hints}</dd></div><div><dt>${T.wrongs}</dt><dd>${f.wrong}</dd></div><div><dt>${T.time}</dt><dd>${mm(f.secs)}</dd></div></dl>
        <p id="lrank" class="lmuted"></p><div class="ovbar"><button class="abtn ghost" data-m>${T.toMap}</button><button class="abtn" data-nx>${T.nextS} ▸</button></div></div>`;
      host.append(o);
      const c = $("#lcount", o); const t0 = performance.now(); const tick = (n) => { const k = Math.min(1, (n - t0) / 1400); c.textContent = Math.round(f.score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      api("/api/me/arcade/lod?day=" + day()).then((j) => { if (j.ok && j.me) $("#lrank", o).textContent = `${T.rank}: #${j.me.rank} · ${j.me.pts}`; HOME = j; }).catch(() => {});
      const ids = (HOME.stages || []).map((x) => x.id), nx = ids[ids.indexOf(run.chapter) + 1];
      if (!nx) $("[data-nx]", o).remove();
      $("[data-m]", o).focus();
      await new Promise((res) => { $("[data-m]", o).onclick = () => res(exitStage()); const b = $("[data-nx]", o); if (b) b.onclick = () => res(exitStage(nx)); });
    }

    // ---- run the stage ----
    const firstShot = (S.steps.find((x) => x.shots) || {}).shots?.[0];
    if (firstShot) await R.load(base, firstShot.img).catch(() => {});
    $("#lload", host).remove();
    SND.start(0, 78);
    // intro card
    if (!st.i) {
      const o = document.createElement("div"); o.className = "lintro";
      o.innerHTML = `<small>${T.case}: <span lang="de">${esc(S.meta.case)}</span> · ${T.level} ${S.meta.level} · ${esc(S.meta.cefr)}</small><h1 class="lglitch" data-t="${esc(S.meta.title)}" lang="de">${esc(S.meta.title)}</h1><p>${esc(lang === "ar" ? S.meta.title_ar : S.meta.title_en)}</p><button class="abtn">${T.go} ▸</button>`;
      host.append(o); if (firstShot) R.show(base, firstShot.img, { cam: "pull", fx: { dust: 1 }, dur: 20000 });
      SND.fx("riser"); $("button", o).focus(); await new Promise((res) => ($("button", o).onclick = res)); o.remove();
    }
    for (; st.i < S.steps.length && alive; st.i++) {
      const s = S.steps[st.i]; markSteps();
      if (s.type === "cine") await cine(s);
      else if (s.type === "inspect") await inspect(st.i, s);
      else if (s.type === "interview") await interview(st.i, s);
      else if (s.type === "compare") await compare(st.i, s);
      else if (s.type === "choice") await choice(st.i, s);
      else if (s.type === "order") await order(st.i, s);
      else if (s.type === "match") await match(st.i, s);
      else if (s.type === "rhythm") await rhythm(st.i, s);
      else if (s.type === "debrief") await debrief(s);
      if (!alive) return;
      if (st.i + 1 < S.steps.length) { const n = st.i + 1; st.i = n; save(); st.i = n - 1; }
    }
    if (!alive) return;
    await saving;
    if (final) await scoreScreen(); else exitStage();
  }

  window.LOD = { home, player };
})();
