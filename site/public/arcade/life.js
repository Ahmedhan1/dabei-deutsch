/* BUILD YOUR GERMAN LIFE – episode list + episode player (cinematic scenes, hotspots, dialogue, decisions, recap).
   The life itself (money, time, energy, relationships, journal …) lives on the server (/api/me/arcade/life): every
   action is sent with an idempotency key and the server answers with the new state. Nothing is decided in the browser.
   Media: /arcade/media/germanlife/<episode>/ (episode.json, pictures, voices) – only for accounts that may open it. */
(() => {
  const lang = (window.I18N && I18N.lang) || "ar", TL = lang === "de" ? "en" : lang;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const RMQ = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    ar: { title: "ابني حياتك في ألمانيا", sub: "إنت لسه واصل راينشتات. كل قرار بيغيّر وقتك وفلوسك وطاقتك وعلاقاتك – وكل جملة ألماني بتفتح لك باب جديد.", back: "الألعاب", season: "الموسم", ep: "حلقة", play: "ابدأ", cont: "كمّل", done: "خلصت", locked: "مقفولة – خلّص اللي قبلها", soon: "قريبًا",
      day: "اليوم", blocks: ["الصبح", "الضهر", "بعد الضهر", "بالليل"], days: ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"], money: "فلوس اللعبة", energy: "الطاقة", stress: "التوتر", conf: "الثقة", fict: "كل المبالغ وهمية – فلوس لعبة بس",
      next: "كمّل", skip: "تخطّي", replay: "اسمع تاني", speed: "السرعة", showText: "اعرض النص", tr: "الترجمة", model: "اسمع الجملة", list: "قائمة الحاجات", found: (a, b) => `اكتشفت ${a} من ${b}`, need: (n) => `اكتشف ${n} حاجات على الأقل علشان تكمّل`,
      confirm: "تأكيد القرار", cancel: "رجوع", notEnough: "الفلوس مش كفاية", journal: "اليوميات", people: "الناس", map: "الخريطة", list2: "المهام", wallet: "المحفظة", settings: "الإعدادات", exit: "حفظ وخروج",
      saved: "اتحفظ", saving: "بيتحفظ…", offline: "مفيش نت – هنحاول تاني", clues: "خيوط", learned: "عبارات اتعلمتها", deadlines: "مواعيد", rel: "العلاقة", notMet: "لسه ما اتقابلتوش", here: "إنت هنا",
      level: "مستواك في الألماني", textSize: "حجم الكلام", motion: "حركة الصورة", sound: "الأصوات", on: "شغّال", off: "مقفول", recapT: "خلصت الحلقة", choices: "قراراتك", changes: "إيه اللي اتغيّر", finish: "احفظ وارجع للحلقات", nextEp: "الحلقة الجاية",
      rent: "مصاريف ثابتة", every: { month: "كل شهر" }, mission: "خلّص مهمة التعلم بتاعة النهارده الأول", limit: "خلصت جلسات النهارده – ارجع بكرة", uses: (l, d) => `دي هتستخدم جلسة من جلساتك (${l} من ${d} فاضلين النهارده). نبدأ؟`, yes: "يلا", no: "لأ",
      err: "حصلت مشكلة، جرّب تاني", net: "مفيش اتصال", staff: "وضع الفريق", reset: "ابدأ الحياة من الأول (حساب المعاينة بس)", items: "حاجتك", housing: { temporary: "مؤقت", shared_room: "أوضة في شقة مشتركة", stable: "سكن ثابت", alternative: "حل بديل" }, home: "السكن",
      tradeoff: "قبل ما تختار: ده اللي هيتغير", time1: "وقت", choose: "اختار", note: "دي لعبة تعليمية. الورق والفلوس والقرارات هنا وهمية ومش نصيحة لحياتك الحقيقية.", start: "يلا نبدأ", tap: "دوس على أي حاجة في الصورة" },
    en: { title: "Build Your German Life", sub: "You've just arrived in Rheinstadt. Every decision changes your time, money, energy and relationships – and every German sentence opens a new door.", back: "Games", season: "Season", ep: "Episode", play: "Start", cont: "Continue", done: "Done", locked: "Locked – finish the one before", soon: "Coming soon",
      day: "Day", blocks: ["Morning", "Midday", "Afternoon", "Evening"], days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], money: "Game money", energy: "Energy", stress: "Stress", conf: "Confidence", fict: "All amounts are fictional – game money only",
      next: "Continue", skip: "Skip", replay: "Replay", speed: "Speed", showText: "Show text", tr: "Translation", model: "Hear the sentence", list: "List of things", found: (a, b) => `${a} of ${b} found`, need: (n) => `Find at least ${n} things to continue`,
      confirm: "Confirm decision", cancel: "Back", notEnough: "Not enough money", journal: "Journal", people: "People", map: "Map", list2: "Tasks", wallet: "Wallet", settings: "Settings", exit: "Save & exit",
      saved: "Saved", saving: "Saving…", offline: "Offline – will retry", clues: "Clues", learned: "Phrases learned", deadlines: "Deadlines", rel: "Relationship", notMet: "Not met yet", here: "You are here",
      level: "Your German level", textSize: "Text size", motion: "Picture motion", sound: "Sound", on: "On", off: "Off", recapT: "Episode complete", choices: "Your decisions", changes: "What changed", finish: "Save and back to episodes", nextEp: "Next episode",
      rent: "Fixed costs", every: { month: "every month" }, mission: "Finish today's learning mission first", limit: "No sessions left today – come back tomorrow", uses: (l, d) => `This uses one of your sessions (${l} of ${d} left today). Start?`, yes: "Start", no: "No",
      err: "Something went wrong, try again", net: "No connection", staff: "Team mode", reset: "Start the life again (preview account only)", items: "Your things", housing: { temporary: "Temporary", shared_room: "Room in a flat share", stable: "Stable home", alternative: "Alternative" }, home: "Housing",
      tradeoff: "Before you choose: this will change", time1: "time", choose: "Choose", note: "This is a learning game. Documents, money and decisions here are fictional and not advice for your real life.", start: "Let's begin", tap: "Tap anything in the picture" },
    de: { title: "Dein Leben in Deutschland", sub: "Du bist gerade in Rheinstadt angekommen. Jede Entscheidung verändert Zeit, Geld, Energie und Beziehungen – und jeder deutsche Satz öffnet eine neue Tür.", back: "Spiele", season: "Staffel", ep: "Folge", play: "Starten", cont: "Weiter", done: "Fertig", locked: "Gesperrt – erst die Folge davor", soon: "Bald",
      day: "Tag", blocks: ["Morgen", "Mittag", "Nachmittag", "Abend"], days: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], money: "Spielgeld", energy: "Energie", stress: "Stress", conf: "Selbstvertrauen", fict: "Alle Beträge sind fiktiv – nur Spielgeld",
      next: "Weiter", skip: "Überspringen", replay: "Nochmal hören", speed: "Tempo", showText: "Text zeigen", tr: "Übersetzung", model: "Satz anhören", list: "Liste der Dinge", found: (a, b) => `${a} von ${b} entdeckt`, need: (n) => `Entdecke mindestens ${n} Dinge, um weiterzugehen`,
      confirm: "Entscheidung bestätigen", cancel: "Zurück", notEnough: "Nicht genug Geld", journal: "Tagebuch", people: "Menschen", map: "Karte", list2: "Aufgaben", wallet: "Geldbörse", settings: "Einstellungen", exit: "Speichern & raus",
      saved: "Gespeichert", saving: "Speichert…", offline: "Offline – neuer Versuch", clues: "Hinweise", learned: "Gelernte Sätze", deadlines: "Fristen", rel: "Beziehung", notMet: "Noch nicht getroffen", here: "Du bist hier",
      level: "Dein Deutschniveau", textSize: "Textgröße", motion: "Bildbewegung", sound: "Ton", on: "An", off: "Aus", recapT: "Folge geschafft", choices: "Deine Entscheidungen", changes: "Was sich verändert hat", finish: "Speichern und zurück", nextEp: "Nächste Folge",
      rent: "Feste Kosten", every: { month: "monatlich" }, mission: "Erst die heutige Lernmission erledigen", limit: "Heute keine Sitzungen mehr – morgen wieder", uses: (l, d) => `Das nutzt eine deiner Sitzungen (${l} von ${d} heute übrig). Starten?`, yes: "Los", no: "Nein",
      err: "Etwas ist schiefgelaufen, bitte nochmal", net: "Keine Verbindung", staff: "Team-Modus", reset: "Leben neu starten (nur Vorschau-Konto)", items: "Deine Sachen", housing: { temporary: "Übergangsweise", shared_room: "Zimmer in einer WG", stable: "Feste Wohnung", alternative: "Alternative" }, home: "Wohnen",
      tradeoff: "Bevor du wählst: Das ändert sich", time1: "Zeit", choose: "Wählen", note: "Ein Lernspiel. Dokumente, Geld und Entscheidungen hier sind fiktiv und keine Beratung für dein echtes Leben.", start: "Los geht’s", tap: "Tippe auf etwas im Bild" },
  }[lang];
  const LEVELS = ["A1.1", "A1.2", "A2.1", "A2.2", "B1.1", "B1.2", "B2.1", "B2.2"];
  const COLORS = { N: "#A9B4CF", LINA: "#E8B64A", LINA_SLOW: "#E8B64A", NEUMANN: "#D98C9A", NEUMANN_TEL: "#D98C9A", JONAS: "#8FD18A", VERK: "#9EC5F0", DU: "#F2E6C9" };
  const L = (o) => (o && (o[lang] ?? o.en ?? o.de)) || "";
  const TR = (o) => (o && (o[TL] || o.en)) || "";
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^\w-]/g, "");
  const money = (c) => (c / 100).toLocaleString(lang === "ar" ? "ar-EG" : lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " T";
  const toast = (m, err) => { const t = document.createElement("div"); t.className = "toast" + (err ? " err" : ""); t.setAttribute("role", "status"); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); };
  async function api(p, b) {
    let r; try { r = await fetch(p, b ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) } : { cache: "no-store" }); } catch { const e = new Error(T.net); e.net = true; throw e; }
    if (r.status === 401) { location.replace("/account/?next=/arcade/"); throw new Error("401"); }
    const j = await r.json().catch(() => ({})); j._status = r.status; return j;
  }
  // local display preferences (the German level, translation and speed are kept on the server with the life)
  const P = { size: 1, motion: !RMQ, vol: 0.8, caps: "auto" }; try { Object.assign(P, JSON.parse(localStorage.getItem("gl_prefs") || "{}")); } catch {}
  const saveP = () => { try { localStorage.setItem("gl_prefs", JSON.stringify(P)); } catch {} };

  // ================= sound: quiet ambience + small effects (WebAudio, made in the browser; no loud autoplay) =================
  const SND = {
    ctx: null, g: null, amb: null, ambName: "",
    init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.g = this.ctx.createGain(); this.g.gain.value = P.vol * 0.5; this.g.connect(this.ctx.destination); } catch { this.ctx = null; } },
    vol() { if (this.g) this.g.gain.value = P.vol * 0.5; },
    noise(sec) { const c = this.ctx, b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } return b; },
    ambience(name) {
      if (!this.ctx || name === this.ambName) return; this.ambName = name;
      const c = this.ctx, old = this.amb; if (old) { old.g.gain.setTargetAtTime(0, c.currentTime, 0.6); setTimeout(() => { try { old.src.stop(); clearInterval(old.t); } catch {} }, 2500); }
      if (!name) { this.amb = null; return; }
      const src = c.createBufferSource(); src.buffer = this.noise(4); src.loop = true;
      const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = { street: 900, hall: 380, stairs: 320, yard: 1400, room: 260, night: 200 }[name] || 400;
      const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime({ street: 0.22, hall: 0.12, stairs: 0.12, yard: 0.14, room: 0.07, night: 0.08 }[name] || 0.1, c.currentTime, 1.2);
      src.connect(f).connect(g).connect(this.g); src.start();
      // small life in the background: a distant tram bell on the street, birds in the courtyard
      const t = setInterval(() => { if (document.hidden || !this.ctx) return; if (name === "street" && Math.random() < 0.25) this.bell(); if (name === "yard" && Math.random() < 0.5) this.bird(); }, 2600);
      this.amb = { src, g, t };
    },
    tone(freq, dur, type = "sine", vol = 0.08, when = 0) { const c = this.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when; o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(this.g); o.start(t); o.stop(t + dur + 0.05); },
    bell() { this.tone(1318, 1.4, "sine", 0.03); this.tone(1975, 1.1, "sine", 0.015, 0.02); },
    bird() { const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(3200, t); o.frequency.exponentialRampToValueAtTime(4800, t + 0.08); o.frequency.exponentialRampToValueAtTime(3000, t + 0.16); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.02, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g).connect(this.g); o.start(t); o.stop(t + 0.2); },
    fx(n) {
      if (!this.ctx) return;
      if (n === "click") this.tone(660, 0.08, "triangle", 0.05);
      if (n === "find") { this.tone(784, 0.18, "sine", 0.06); this.tone(1175, 0.25, "sine", 0.05, 0.08); }
      if (n === "decide") { this.tone(392, 0.5, "triangle", 0.06); this.tone(587, 0.6, "sine", 0.04, 0.1); }
      if (n === "knock") [0, 0.28, 0.56].forEach((w) => this.tone(110, 0.12, "sine", 0.22, w));
      if (n === "rattle") for (let i = 0; i < 6; i++) this.tone(900 + Math.random() * 500, 0.04, "square", 0.02, i * 0.07);
      if (n === "end") [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.9, "sine", 0.05, i * 0.16));
    },
  };

  let M = null, onExit = () => {}, HOME = null;
  // ================= episode list =================
  async function home(main, exitCb) {
    M = main; onExit = exitCb || onExit;
    M.innerHTML = `<div class="loading" role="status">…</div>`;
    const j = await api("/api/me/arcade/life?day=" + day()).catch((e) => ({ error: e.message }));
    if (!j.ok || !j.open) { M.innerHTML = `<div class="note"><p>${esc(j.error || T.err)}</p><button class="abtn" id="gback">← ${T.back}</button></div>`; $("#gback").onclick = () => onExit(); return; }
    HOME = j; const st = j.state;
    const lvl = (st && st.level) || "A1.1";
    const lifeCard = st ? `<div class="glife">
        <div><span>${T.day} ${st.day} · ${T.days[(st.day - 1) % 7]}</span><b>${T.blocks[st.block]}</b></div>
        <div><span>${T.money}</span><b>${money(st.money)}</b></div>
        <div><span>${T.home}</span><b>${esc(T.housing[st.housing] || st.housing)}</b></div>
        <div><span>${T.energy}</span><b>${st.energy}</b></div></div>` : "";
    const ep = (e) => {
      const open = j.unlocked.includes(e.id), s = st && st.ep[e.id], r = (j.runs || []).find((x) => x.chapter === e.id), fin = s && s.done;
      return `<button class="gep${open ? "" : " lock"}${fin ? " won" : ""}" data-e="${e.id}" ${open && j.may ? "" : "disabled"}>
        <span class="geth" style="background-image:url('/arcade/media/germanlife/${e.id}/${e.cover}_s.webp')"></span>
        <span class="gen">${T.ep} ${e.episode}</span>
        <span class="get"><b lang="de">${esc(e.title.de)}</b><small>${esc(L(e.title))} · ${esc(e.cefr)} · ~${e.minutes} min</small><small class="gp">${esc(L(e.premise))}</small></span>
        <span class="ges">${open ? (fin ? `✓ ${T.done}` : `<em>${r || (s && !s.done) ? T.cont : T.play} ▸</em>`) : "🔒"}</span></button>`;
    };
    const seasons = {}; j.episodes.forEach((e) => (seasons[e.season] = seasons[e.season] || { t: e.season_title, eps: [] }).eps.push(e));
    const sHtml = Object.entries(seasons).map(([n, s]) => `<section class="gseason"><header><small>${T.season} ${n}</small><h2><span lang="de">${esc(s.t.de)}</span> <small>${esc(L(s.t))}</small></h2></header>${s.eps.map(ep).join("")}</section>`).join("") || `<p class="muted">${T.soon}</p>`;
    M.innerHTML = `<div class="ghome">
      <div class="ghero"><div class="ghbg" style="background-image:url('/arcade/media/germanlife/s01e01/BYGL_S01_E01_ENV_01_s.webp')"></div><div class="ghtx">
        <button class="abtn ghost sm" id="gback">← ${T.back}</button><h1>${esc(T.title)}</h1><p>${esc(T.sub)}</p>${j.staff ? `<p class="gstaff">🛠 ${T.staff}</p>` : ""}</div></div>
      ${lifeCard}
      <div class="gset"><label>${T.level} <select id="glvl">${LEVELS.map((l) => `<option ${l === lvl ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
      ${sHtml}
      <p class="gnote">ⓘ ${esc(T.note)}</p>
      ${j.staff ? `<button class="abtn ghost sm" id="greset">↺ ${T.reset}</button>` : ""}</div>`;
    $("#gback").onclick = () => onExit();
    $("#glvl").onchange = async (e) => { const r = await api("/api/me/arcade/life/prefs", { level: e.target.value, tr: e.target.value < "B1" }).catch(() => ({})); if (!r.ok) toast(T.err, true); else home(M); };
    const rb = $("#greset"); if (rb) rb.onclick = async () => { const r = await api("/api/me/arcade/life/reset", {}).catch(() => ({})); toast(r.ok ? "✓" : r.error || T.err, !r.ok); home(M); };
    $$(".gep[data-e]").forEach((b) => (b.onclick = () => begin(b.dataset.e, b)));
  }
  function confirmBox(msg) {
    return new Promise((res) => {
      const o = document.createElement("div"); o.className = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", msg);
      o.innerHTML = `<div class="gbox" style="max-width:440px"><p style="margin:0 0 14px;font-size:18px">${esc(msg)}</p><div class="gbar"><button class="abtn ghost" data-v="0">${T.no}</button><button class="abtn" data-v="1">${T.yes}</button></div></div>`;
      document.body.append(o); $("[data-v='1']", o).focus();
      o.onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) { o.remove(); res(b.dataset.v === "1"); } };
      o.onkeydown = (e) => { if (e.key === "Escape") { o.remove(); res(false); } };
    });
  }
  async function begin(eid, btn) {
    SND.init(); SND.fx("click");
    const j = HOME, r = (j.runs || []).find((x) => x.chapter === eid);
    if (!r && !j.staff) { if (j.mission && !j.mission.done) return toast(T.mission, true); if (j.left <= 0) return toast(T.limit, true); if (!(await confirmBox(T.uses(j.left, j.daily)))) return; }
    btn.disabled = true;
    const s = await api("/api/me/arcade/start", { game: "germanlife", chapter: eid, idem: uid(), day: day() }).catch((e) => ({ error: e.message }));
    btn.disabled = false;
    if (!s.ok) { toast({ mission: T.mission, limit: T.limit }[s.error] || T.err, true); return home(M); }
    player(eid);
  }

  // ================= episode player =================
  async function player(eid) {
    const base = `/arcade/media/germanlife/${eid}/`, small = matchMedia("(max-width: 760px)").matches || (navigator.connection && navigator.connection.saveData);
    const img = (id) => base + id + (small ? "_s" : "") + ".webp";
    const host = document.createElement("div"); host.className = "gstage"; host.setAttribute("role", "region"); host.setAttribute("aria-label", T.title);
    host.style.setProperty("--ts", P.size);
    host.innerHTML = `<div class="ghud" id="ghud"></div>
      <div class="gview" id="gview"><div class="gpic" id="gpic"></div><div class="gspots" id="gspots"></div><div class="gdelta" id="gdelta" aria-live="polite"></div></div>
      <div class="gpanel" id="gpanel"></div><div class="gload" id="gload" role="status"><div class="lspin"></div></div>`;
    document.body.append(host); document.body.style.overflow = "hidden"; M.inert = true; M.setAttribute("aria-hidden", "true");
    let E = null, S = null, busy = false;
    try {
      const [e, h] = await Promise.all([fetch(base + "episode.json", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }), api("/api/me/arcade/life?day=" + day())]);
      E = e; S = h.state;
    } catch { host.remove(); document.body.style.overflow = ""; M.inert = false; M.removeAttribute("aria-hidden"); toast(T.err, true); return home(M); }
    $("#gload", host).remove();
    const voice = new Audio(); voice.preload = "auto";
    const close = () => { voice.pause(); SND.ambience(""); host.remove(); document.body.style.overflow = ""; M.inert = false; M.removeAttribute("aria-hidden"); document.removeEventListener("keydown", keys); home(M); };
    const lvl = () => (S && S.level) || "A1.1", hi = () => lvl() >= "B1";
    const short = (k) => { const p = E.people.find((x) => x.id === k); return !p ? k : /^(Frau|Herr) /.test(p.name) ? p.name : p.name.split(" ")[0]; };
    const showTr = () => (S && S.prefs && typeof S.prefs.tr === "boolean" ? S.prefs.tr : !hi());
    const speed = () => (S && S.prefs && S.prefs.speed) || (lvl() < "A2" ? 0.9 : 1);
    const capsHidden = () => P.caps === "hide" || (P.caps === "auto" && lvl() >= "B2");
    const when = (w) => { if (!w || !S) return !w; const ev = (S.ev && S.ev[eid]) || {}; return Object.entries(w).every(([k, v]) => k === "nflag" ? !S.flags[v] : k === "ev" ? !!ev[v] : k === "nev" ? !ev[v] : S.flags[k] === v); };

    // ---- server actions (same key on retry: the server applies it once) ----
    let pending = null;
    async function act(a, id) {
      if (busy) return null; busy = true; hud("saving");
      const cur = S && S.ep[eid] ? E.beats[S.ep[eid].i].id : E.beats[0].id;
      const body = { ep: eid, act: a, id: id || "", idem: uid(), level: lvl(), at: cur }; pending = body;
      for (let n = 0; ; n++) {
        try {
          const r = await api("/api/me/arcade/life/act", body);
          if (r.ok) { const old = S; S = r.state; pending = null; busy = false; hud("saved"); if (r.delta) showDelta(r.delta, old); return r; }
          if (r._status === 409 && r.state) { S = r.state; pending = null; busy = false; hud("saved"); render(); return null; }
          if (r.error === "session") { busy = false; toast(T.err, true); close(); return null; }
          if (r._status >= 500 && n < 5) { await sleep(800 * (n + 1)); continue; }
          busy = false; hud("saved"); toast(T.err, true); return null;
        } catch (e) { hud("offline"); await sleep(Math.min(8000, 1000 * (n + 1))); }
      }
    }
    function showDelta(d, old) {
      const out = [];
      if (d.money) out.push(`💶 ${d.money > 0 ? "+" : "−"}${money(Math.abs(d.money))}`);
      if (d.energy) out.push(`⚡ ${T.energy} ${d.energy > 0 ? "+" : ""}${d.energy}`);
      if (d.stress) out.push(`☁ ${T.stress} ${d.stress > 0 ? "+" : ""}${d.stress}`);
      if (d.confidence) out.push(`★ ${T.conf} ${d.confidence > 0 ? "+" : ""}${d.confidence}`);
      for (const [k, v] of Object.entries(d.rel || {})) { out.push(`♥ ${short(k)} ${v > 0 ? "+" : ""}${v}`); }
      if (d.block || d.day) out.push(`⏱ ${T.blocks[S.block]}`);
      if (d.clues) out.push(`🔎 ${T.clues} +${d.clues.length}`);
      if (d.learned) out.push(`📘 +${d.learned}`);
      const box = $("#gdelta", host); box.innerHTML = out.map((x) => `<span>${esc(x)}</span>`).join("");
      box.classList.remove("on"); void box.offsetWidth; box.classList.add("on");
    }
    function hud(save) {
      if (!S) return;
      const bar = (v, c) => `<i class="gbar" style="--v:${v}%;--c:${c}" aria-hidden="true"></i>`;
      const el = $("#ghud", host);
      const cur = save || el.dataset.save || "saved"; el.dataset.save = cur;
      el.innerHTML = `<span class="gtime"><b>${T.day} ${S.day}</b> ${T.days[(S.day - 1) % 7]} · ${T.blocks[S.block]}</span>
        <span class="gstat" title="${esc(T.fict)}"><small>${T.money}</small><b>${money(S.money)}</b></span>
        <span class="gstat"><small>⚡ ${T.energy}</small><b>${S.energy}</b>${bar(S.energy, "#7BD389")}</span>
        <span class="gstat"><small>☁ ${T.stress}</small><b>${S.stress}</b>${bar(S.stress, "#E8897B")}</span>
        <span class="gstat"><small>★ ${T.conf}</small><b>${S.confidence}</b>${bar(S.confidence, "#E8C14A")}</span>
        <span class="gsave ${cur}" role="status">${cur === "saving" ? T.saving : cur === "offline" ? "⚠ " + T.offline : "✓ " + T.saved}</span><span class="sp"></span>
        <button class="ib" data-p="journal" aria-label="${T.journal}">📓</button><button class="ib" data-p="people" aria-label="${T.people}">👥</button><button class="ib" data-p="map" aria-label="${T.map}">🗺</button>
        <button class="ib" data-p="tasks" aria-label="${T.list2}">☑</button><button class="ib" data-p="wallet" aria-label="${T.wallet}">💶</button><button class="ib" data-p="settings" aria-label="${T.settings}">⚙</button><button class="ib" id="gexit" aria-label="${T.exit}">⏸</button>`;
      $$("[data-p]", el).forEach((b) => (b.onclick = () => panel(b.dataset.p)));
      $("#gexit", el).onclick = () => close();
    }
    // ---- the picture: 16:9, cropped on phones around the focal point; slow, restrained camera moves ----
    function picture(id, cam, keep16) {
      const a = E.assets[id] || { focal: [50, 50] }, box = $("#gpic", host), v = $("#gview", host);
      v.classList.toggle("full", !!keep16);
      const n = document.createElement("img"); n.src = img(id); n.alt = ""; n.decoding = "async";
      n.style.objectPosition = `${a.focal[0]}% ${a.focal[1]}%`; n.style.transformOrigin = `${a.focal[0]}% ${a.focal[1]}%`;
      if (P.motion && cam && cam !== "still") n.classList.add("cam-" + cam);
      const old = $$("img", box); box.append(n); n.onload = () => { n.classList.add("in"); setTimeout(() => old.forEach((o) => o.remove()), 700); };
      $("#gspots", host).innerHTML = "";
    }
    // ---- a voiced line: caption (German), translation, replay, speed ----
    function play(file) { if (!file) return Promise.resolve(); voice.src = base + file; voice.playbackRate = speed(); voice.volume = Math.min(1, P.vol + 0.2); return voice.play().then(() => new Promise((r) => { voice.onended = r; voice.onpause = r; })).catch(() => {}); }
    function lineHtml(l, i) {
      const c = COLORS[l.who] || "#ddd", name = (E.cast[l.who] || { name: "" }).name, nar = l.who === "N";
      return `<div class="gline${nar ? " nar" : ""}" style="--c:${c}">${nar ? "" : `<b class="gwho">${esc(name)}</b>`}
        <p class="gde${capsHidden() ? " hid" : ""}" lang="de" dir="ltr">${esc(l.de)}</p>${capsHidden() ? `<button class="glink" data-show>${T.showText}</button>` : ""}
        ${showTr() ? `<p class="gtr">${esc(TR(l))}</p>` : `<button class="glink" data-tr>${T.tr}</button><p class="gtr" hidden>${esc(TR(l))}</p>`}</div>`;
    }
    // shows the lines one by one; resolves when the player moves on after the last one
    async function lines(arr, extra) {
      const P2 = $("#gpanel", host), list = (arr || []).filter((l) => when(l.when));
      for (let i = 0; i < list.length; i++) {
        const l = list[i], last = i === list.length - 1;
        P2.innerHTML = `${lineHtml(l, i)}<div class="gctl"><button class="ib" data-rep aria-label="${T.replay}">🔊</button><span class="sp"></span>${last && extra ? "" : `<button class="abtn" data-go>${T.next} ▸</button>`}</div>`;
        $$("[data-show]", P2).forEach((b) => (b.onclick = () => { $(".gde", P2).classList.remove("hid"); b.remove(); }));
        $$("[data-tr]", P2).forEach((b) => (b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }));
        $("[data-rep]", P2).onclick = () => play(l.audio);
        const go = $("[data-go]", P2);
        play(l.audio);
        if (last && extra) return extra(P2);
        go.focus({ preventScroll: true });
        await new Promise((r) => (go.onclick = () => { SND.fx("click"); voice.pause(); r(); }));
      }
      if (extra) return extra(P2);
    }
    const nextBtn = (P2, label) => new Promise((r) => { const c = document.createElement("div"); c.className = "gctl"; c.innerHTML = `<span class="sp"></span><button class="abtn" data-go>${label || T.next} ▸</button>`; P2.append(c); const b = $("[data-go]", c); b.focus({ preventScroll: true }); b.onclick = () => { SND.fx("click"); voice.pause(); r(); }; });

    // ---- hotspots (with a list alternative for keyboard and screen readers) ----
    function spots(list, done, onPick) {
      const box = $("#gspots", host);
      box.innerHTML = list.map((s) => `<button class="gspot${done(s) ? " seen" : ""}" data-s="${s.id}" style="left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%" aria-label="${esc(s.de)} – ${esc(TR(s))}"><span aria-hidden="true"></span><em lang="de">${esc(s.de)}</em></button>`).join("");
      $$(".gspot", box).forEach((b) => (b.onclick = () => onPick(list.find((s) => s.id === b.dataset.s))));
    }
    function insert(sp) {
      return new Promise((res) => {
        const o = document.createElement("div"); o.className = "ov gins"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", sp.de);
        const lab = (sp.labels || []).map((x) => `<span class="glab" style="left:${x.x}%;top:${x.y}%" lang="de">${esc(x.t)}</span>`).join("");
        o.innerHTML = `<div class="gbox wide">${sp.insert ? `<div class="ginsimg"><img src="${img(sp.insert)}" alt="">${lab}</div>` : ""}<div class="gpanel in" id="gip"></div></div>`;
        document.body.append(o);
        const ip = $("#gip", o);
        const keyEsc = (e) => { if (e.key === "Escape") fin(); };
        const fin = () => { voice.pause(); o.remove(); document.removeEventListener("keydown", keyEsc); res(); };
        document.addEventListener("keydown", keyEsc);
        (async () => {
          for (let i = 0; i < sp.lines.length; i++) {
            const l = sp.lines[i]; ip.innerHTML = `${lineHtml(l, i)}<div class="gctl"><button class="ib" data-rep aria-label="${T.replay}">🔊</button><span class="sp"></span><button class="abtn" data-go>${T.next} ▸</button></div>`;
            $$("[data-show]", ip).forEach((b) => (b.onclick = () => { $(".gde", ip).classList.remove("hid"); b.remove(); }));
            $$("[data-tr]", ip).forEach((b) => (b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }));
            $("[data-rep]", ip).onclick = () => play(l.audio); play(l.audio); $("[data-go]", ip).focus();
            await new Promise((r) => ($("[data-go]", ip).onclick = r));
          }
          fin();
        })();
      });
    }

    // ---- one beat at a time, always the one the server says ----
    let rendering = 0, introDone = false;
    const warm = new Set();
    async function render() {
      const my = ++rendering; hud();
      const e0 = S && S.ep[eid];
      if (!e0 && !introDone) return beatIntro();
      const e = e0 || { i: 0, seen: [], said: {}, choice: {}, done: false }, b = E.beats[e.i];
      if (e.done) return recap(true);
      SND.ambience(b.amb || "");
      // warm the cache for the next pictures (next two beats, choice cards, hotspot close-ups) while this beat plays
      for (const n of E.beats.slice(e.i, e.i + 3)) for (const id of [n.img, ...(n.opts || []).map((o) => o.img), ...(n.spots || []).map((x) => x.insert)]) if (id && !warm.has(id)) { warm.add(id); new Image().src = img(id); }
      const sc = E.scenes[b.scene];
      host.dataset.scene = sc.id; host.dataset.kind = b.kind; $("#gpanel", host).classList.remove("wide");
      if (b.kind === "shot") {
        picture(b.img, b.cam, false); if (b.sfx) setTimeout(() => SND.fx(b.sfx), 400);
        if (b.overlay) { const o = document.createElement("span"); o.className = "gover"; o.style.cssText = `left:${b.overlay.x}%;top:${b.overlay.y}%;transform:rotate(${b.overlay.rot || 0}deg)`; o.textContent = b.overlay.t; $("#gspots", host).append(o); }
        if (b.hot) {
          const seen = () => !!(S && S.ep[eid] && S.ep[eid].seen.includes(b.id + ":" + b.hot.id));
          spots([b.hot], seen, async (sp) => { if (!seen()) { const r = await act("inspect", sp.id); if (!r) return; } SND.fx("find"); await insert(sp); if (my === rendering) spots([b.hot], () => true, (x) => insert(x)); });
        }
        await lines(b.lines);
        if (my !== rendering) return;
        if (await act("next")) render();
      } else if (b.kind === "explore") {
        picture(b.img, "", true);
        const seenN = () => S.ep[eid].seen.filter((x) => x.startsWith(b.id + ":")).length;
        const draw = () => spots(b.spots, (s) => S.ep[eid].seen.includes(b.id + ":" + s.id), pick);
        const pick = async (sp) => {
          if (!S.ep[eid].seen.includes(b.id + ":" + sp.id)) { const r = await act("inspect", sp.id); if (!r) return; }
          SND.fx("find"); await insert(sp); if (my === rendering) { draw(); foot(); }
        };
        const foot = () => {
          const P2 = $("#gpanel", host), n = seenN(), ok = n >= (b.need || 0);
          P2.innerHTML = `<div class="gline nar"><p class="gde" lang="de" dir="ltr">${esc(b.lines[0].de)}</p>${showTr() ? `<p class="gtr">${esc(TR(b.lines[0]))}</p>` : ""}</div>
            <p class="gcount" role="status">🔎 ${T.found(n, b.spots.length)}${ok ? "" : " · " + T.need(b.need)}</p>
            <details class="glist"><summary>${T.list}</summary>${b.spots.map((s) => `<button class="gopt sm" data-l="${s.id}"><span lang="de">${esc(s.de)}</span> <small>${esc(TR(s))}</small>${S.ep[eid].seen.includes(b.id + ":" + s.id) ? " ✓" : ""}</button>`).join("")}</details>
            <div class="gctl"><span class="sp"></span><button class="abtn" data-go ${ok ? "" : "disabled"}>${T.next} ▸</button></div>`;
          $$("[data-l]", P2).forEach((x) => (x.onclick = () => pick(b.spots.find((s) => s.id === x.dataset.l))));
          $("[data-go]", P2).onclick = async () => { SND.fx("click"); if (await act("next")) render(); };
        };
        draw(); play(b.lines[0].audio); foot();
      } else if (b.kind === "talk") {
        picture(b.img, "still", false);
        await lines(b.lines, (P2) => choices(P2));
        async function choices(P2) {
          const said = S.ep[eid].said[b.id] || [], opts = b.opts.filter((o) => when(o.when));
          const c = document.createElement("div"); c.className = "gopts"; c.setAttribute("role", "group");
          c.innerHTML = opts.map((o) => { const de = hi() ? o.de_b : o.de, au = hi() && o.audio_b ? o.audio_b : o.audio;
            return `<div class="goptw"><button class="gopt${said.includes(o.id) ? " used" : ""}" data-o="${o.id}"><span lang="de" dir="ltr">${esc(de)}</span>${showTr() ? `<small>${esc(TR(o))}</small>` : ""}</button>${au ? `<button class="ib sm" data-m="${au}" aria-label="${T.model}: ${esc(de)}">🔊</button>` : ""}</div>`; }).join("");
          P2.append(c);
          $$("[data-m]", c).forEach((x) => (x.onclick = () => play(x.dataset.m)));
          $$("[data-o]", c).forEach((x) => (x.onclick = async () => {
            const o = b.opts.find((y) => y.id === x.dataset.o); SND.fx("click");
            const r = await act("say", o.id); if (!r) return;
            const P3 = $("#gpanel", host); P3.innerHTML = "";
            await lines(o.reply);
            if (my !== rendering) return;
            if (o.keep) { P3.innerHTML = ""; await choices(P3); } else render();
          }));
          const f = $("[data-o]", c); if (f) f.focus({ preventScroll: true });
        }
      } else if (b.kind === "decide") {
        picture(b.img, "push", false);
        await lines(b.lines, (P2) => cards(P2));
        function chips(o) {
          const f = { ...o.fx }, s = o.show || {}, out = [];
          const pl = o.plus && when(o.plus.when) ? o.plus.fx : {};
          const rel = { ...(f.rel || {}) }; for (const [k, v] of Object.entries(pl.rel || {})) rel[k] = (rel[k] || 0) + v;
          if (f.time) out.push(`⏱ +${f.time} ${T.time1}`); else out.push(`⏱ 0`);
          if (s.money) out.push(`💶 −${s.money} T`); else if (f.money) out.push(`💶 ${f.money > 0 ? "+" : "−"}${money(Math.abs(f.money))}`);
          if (s.energy) out.push(`⚡ ${s.energy}`); else if (f.energy) out.push(`⚡ ${f.energy > 0 ? "+" : ""}${f.energy}`);
          if (f.stress) out.push(`☁ ${f.stress > 0 ? "+" : ""}${f.stress}`);
          if (s.confidence) out.push(`★ ${s.confidence}`); else if (f.confidence) out.push(`★ ${f.confidence > 0 ? "+" : ""}${f.confidence}`);
          for (const [k, v] of Object.entries(rel)) { out.push(`♥ ${short(k)} ${v > 0 ? "+" : ""}${v}`); }
          return out;
        }
        function cards(P2) {
          const note = document.createElement("p"); note.className = "gsmall gtrade"; note.textContent = T.tradeoff; P2.append(note);
          const c = document.createElement("div"); c.className = "gdec";
          c.innerHTML = b.opts.map((o) => {
            const no = o.need && o.need.money && S.money < o.need.money;
            return `<button class="gcard" data-d="${o.id}" ${no ? "disabled" : ""}><span class="gcimg" style="background-image:url('${img(o.img)}')"></span><span class="gcbd"><b lang="de">${esc(o.de)}</b><small>${esc(L(o))}</small>
              <span class="gcx" lang="de">${esc(o.x.de)}</span>${showTr() ? `<span class="gcx t">${esc(TR(o.x))}</span>` : ""}${o.plus && when(o.plus.when) ? `<span class="gcx p">+ ${esc(L(o.plus))}</span>` : ""}
              <span class="gchips">${chips(o).map((x) => `<i>${esc(x)}</i>`).join("")}</span>${no ? `<span class="gcx no">${T.notEnough}</span>` : ""}</span></button>`; }).join("");
          P2.append(c); P2.classList.add("wide");
          $$("[data-d]", c).forEach((x) => (x.onclick = () => {
            const o = b.opts.find((y) => y.id === x.dataset.d); SND.fx("click");
            $$(".gcard", c).forEach((y) => y.classList.toggle("pick", y === x));
            let bar = $(".gconf", P2); if (!bar) { bar = document.createElement("div"); bar.className = "gctl gconf"; P2.append(bar); }
            bar.innerHTML = `<span class="gsmall" lang="de">${esc(o.de)}</span><span class="sp"></span><button class="abtn ghost" data-c="0">${T.cancel}</button><button class="abtn" data-c="1">${T.confirm} ✓</button>`;
            $("[data-c='1']", bar).focus();
            $("[data-c='0']", bar).onclick = () => { bar.remove(); $$(".gcard", c).forEach((y) => y.classList.remove("pick")); };
            $("[data-c='1']", bar).onclick = async () => { SND.fx("decide"); P2.classList.remove("wide"); if (await act("decide", o.id)) render(); };
          }));
        }
      } else if (b.kind === "recap") recap(false);
    }
    // the first screen of an episode (before the first action): title, premise, start
    function beatIntro() {
      const b = E.beats[0]; host.dataset.kind = "intro"; picture(b.img, "push", false); SND.ambience(b.amb || "");
      const P2 = $("#gpanel", host);
      P2.innerHTML = `<div class="gtitle"><small>${T.season} ${E.season} · ${T.ep} ${E.episode} · ${esc(E.cefr)}</small><h2 lang="de">${esc(E.title.de)}</h2><p>${esc(L(E.title))} – ${esc(L(E.premise))}</p><p class="gsmall">ⓘ ${esc(T.note)}</p></div><div class="gctl"><span class="sp"></span><button class="abtn" data-go>${T.start} ▸</button></div>`;
      $("[data-go]", P2).focus();
      $("[data-go]", P2).onclick = () => { SND.init(); SND.fx("click"); introDone = true; render(); };
    }
    function recap(already) {
      host.dataset.kind = "recap"; const e = S.ep[eid], P2 = $("#gpanel", host); picture(E.beats[E.beats.length - 1].img, "push", false); SND.ambience("night"); SND.fx("end");
      const dec = Object.entries(e.choice || {}).map(([bid, oid]) => { const bt = E.beats.find((x) => x.id === bid), o = bt && bt.opts.find((x) => x.id === oid); return o ? `<li><span lang="de">${esc(hi() && o.de_b ? o.de_b : o.de)}</span> <small>${esc(TR(o))}</small></li>` : ""; }).join("");
      const learned = S.learned.filter((x) => x.ep === eid).map((x) => `<li><b lang="de">${esc(x.de)}</b> <small>${esc(TR(x))}</small></li>`).join("");
      const jr = S.journal.filter((x) => x.ep === eid).map((x) => `<li><span lang="de">${esc(x.de)}</span>${showTr() ? `<small>${esc(TR(x))}</small>` : ""}</li>`).join("");
      P2.classList.add("wide");
      P2.innerHTML = `<div class="grecap"><h2>✦ ${T.recapT}</h2><p lang="de" class="gde">${esc(E.title.de)}</p>
        <div class="grgrid"><section><h3>${T.choices}</h3><ul>${dec}</ul></section><section><h3>${T.learned}</h3><ul>${learned}</ul></section><section><h3>${T.journal}</h3><ul>${jr}</ul></section>
        <section><h3>${T.changes}</h3><ul><li>💶 ${money(S.money)}</li><li>⚡ ${S.energy} · ☁ ${S.stress} · ★ ${S.confidence}</li><li>🏠 ${esc(T.housing[S.housing] || S.housing)}</li>${E.people.filter((p) => !p.locked).map((p) => `<li>♥ ${esc(p.name)}: ${S.rel[p.id] > 0 ? "+" : ""}${S.rel[p.id]}</li>`).join("")}</ul></section></div>
        <p class="ghook" lang="de">„${esc(E.beats.find((x) => x.id === "hook").lines[0].de)}“</p>
        <p class="gsmall">${T.nextEp}: <span lang="de">${esc(E.next.de)}</span> (${esc(L(E.next))}) – ${T.soon}</p>
        <div class="gctl"><button class="abtn ghost" data-p2="tasks">☑ ${T.list2}</button><button class="abtn ghost" data-p2="map">🗺 ${T.map}</button><span class="sp"></span><button class="abtn" data-fin>${T.finish} ▸</button></div>
        <p class="gsmall gcred">${esc(E.credits)}</p></div>`;
      $$("[data-p2]", P2).forEach((x) => (x.onclick = () => panel(x.dataset.p2)));
      $("[data-fin]", P2).focus();
      $("[data-fin]", P2).onclick = async () => { if (!already) { const r = await act("finish"); if (!r) return; } close(); };
    }

    // ---- side panels: journal, people, map, tasks, wallet, settings ----
    function panel(kind) {
      const o = document.createElement("div"); o.className = "ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
      let h = "";
      const nm = (k) => { const it = E.items[k]; return it ? `<span lang="de">${esc(it.de)}</span> <small>${esc(TR(it))}</small>` : esc(k); };
      if (kind === "journal") {
        h = `<h2>📓 ${T.journal}</h2><ul class="gj">${S.journal.map((x) => `<li><small>${T.day} ${x.day} · ${T.blocks[x.block]}</small><span lang="de">${esc(x.de)}</span>${showTr() ? `<small>${esc(TR(x))}</small>` : ""}</li>`).join("") || "<li>–</li>"}</ul>
          <h3>🔎 ${T.clues}</h3><p>${S.clues.length}</p><h3>📘 ${T.learned}</h3><ul class="gj">${S.learned.map((x) => `<li><b lang="de">${esc(x.de)}</b> <small>${esc(TR(x))}</small></li>`).join("") || "<li>–</li>"}</ul>`;
      } else if (kind === "people") {
        h = `<h2>👥 ${T.people}</h2><div class="gppl">${E.people.map((p) => { const met = !p.locked && (S.rel[p.id] || S.flags["met_" + p.id] || (p.id === "lina" && S.flags.told_lina) || (p.id === "lina" && S.flags.silent_lina)); const v = S.rel[p.id] || 0;
          return `<div class="gpp${met ? "" : " lock"}"><img src="${img(p.img)}" alt="${esc(p.name)}"><b>${esc(met ? p.name : "?")}</b><small>${esc(met ? L(p) : T.notMet)}</small>${met ? `<span class="grel" aria-hidden="true"><i style="--v:${(v + 10) * 5}%"></i></span><small>${T.rel}: ${v > 0 ? "+" : ""}${v}</small>` : ""}</div>`; }).join("")}</div>`;
      } else if (kind === "map") {
        h = `<h2>🗺 ${T.map}</h2><div class="gmap"><img src="${img(E.map.img)}" alt="">${E.map.places.map((p) => `<span class="gmp${p.id === "house" ? " here" : ""}" style="left:${p.x}%;top:${p.y}%"><b lang="de">${esc(p.de)}</b><small>${esc(TR(p))}</small>${p.id === "house" ? `<em>● ${T.here}</em>` : ""}</span>`).join("")}</div><p class="gsmall">Rheinstadt (fiktiv)</p>`;
      } else if (kind === "tasks") {
        h = `<h2>☑ ${T.list2}</h2><div class="gtasks" style="background-image:url('${img(E.checkimg)}')"><ul>${E.checklist.map((c) => { const s = S.check[c.id]; return `<li class="${s || "none"}"><span aria-hidden="true">${s === "done" ? "✔" : s === "open" ? "☐" : "·"}</span><b lang="de">${esc(c.de)}</b><small>${esc(TR(c))}</small></li>`; }).join("")}</ul></div>
          <h3>⏳ ${T.deadlines}</h3><ul class="gj">${S.deadlines.map((d) => `<li><b>${T.day} ${d.day} · ${T.blocks[d.block]}</b> <span lang="de">${esc(d.de)}</span> <small>${esc(TR(d))}</small></li>`).join("") || "<li>–</li>"}</ul>`;
      } else if (kind === "wallet") {
        h = `<h2>💶 ${T.wallet}</h2><p class="gbig">${money(S.money)}</p><p class="gsmall">${T.fict}</p><h3>${T.rent}</h3><ul class="gj">${S.expenses.map((x) => `<li><b>${money(x.amount)}</b> ${T.every[x.every] || x.every} · <span lang="de">${esc(x.de)}</span></li>`).join("") || "<li>–</li>"}</ul>
          <h3>${T.items}</h3><ul class="gj">${S.inv.map((k) => `<li>${nm(k)}</li>`).join("")}</ul>`;
      } else if (kind === "settings") {
        h = `<h2>⚙ ${T.settings}</h2><div class="gform">
          <label>${T.level}<select data-k="level">${LEVELS.map((l) => `<option ${l === lvl() ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          <label>${T.tr}<select data-k="tr"><option value="1" ${showTr() ? "selected" : ""}>${T.on}</option><option value="0" ${showTr() ? "" : "selected"}>${T.off}</option></select></label>
          <label>${T.speed}<select data-k="speed">${[0.8, 0.9, 1].map((v) => `<option ${v === speed() ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          <label>${T.showText}<select data-k="caps"><option value="auto" ${P.caps === "auto" ? "selected" : ""}>auto</option><option value="show" ${P.caps === "show" ? "selected" : ""}>${T.on}</option><option value="hide" ${P.caps === "hide" ? "selected" : ""}>${T.off}</option></select></label>
          <label>${T.textSize}<select data-k="size">${[1, 1.15, 1.3].map((v) => `<option ${v === P.size ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          <label>${T.motion}<select data-k="motion"><option value="1" ${P.motion ? "selected" : ""}>${T.on}</option><option value="0" ${P.motion ? "" : "selected"}>${T.off}</option></select></label>
          <label>${T.sound}<input type="range" min="0" max="1" step="0.1" value="${P.vol}" data-k="vol"></label></div>`;
      }
      o.innerHTML = `<div class="gbox wide gpanelbox">${h}<div class="gbar"><button class="abtn" data-x>OK</button></div></div>`;
      document.body.append(o); $("[data-x]", o).focus();
      const fin = () => { o.remove(); document.removeEventListener("keydown", esc2); };
      const esc2 = (e) => { if (e.key === "Escape") fin(); };
      document.addEventListener("keydown", esc2);
      o.onclick = (e) => { if (e.target === o || e.target.closest("[data-x]")) fin(); };
      $$("[data-k]", o).forEach((x) => (x.onchange = async () => {
        const k = x.dataset.k, v = x.value;
        if (["size", "motion", "vol", "caps"].includes(k)) { P[k] = k === "motion" ? v === "1" : k === "caps" ? v : +v; saveP(); host.style.setProperty("--ts", P.size); SND.vol(); return; }
        const r = await api("/api/me/arcade/life/prefs", k === "level" ? { level: v } : k === "tr" ? { tr: v === "1" } : { speed: +v }).catch(() => ({}));
        if (r.ok) { S = r.state; hud(); } else toast(T.err, true);
      }));
    }
    const keys = (e) => {
      if (document.querySelector(".ov")) return;
      if ((e.key === " " || e.key === "Enter") && e.target === document.body) { const g = $("[data-go]", host); if (g && !g.disabled) { e.preventDefault(); g.click(); } }
    };
    document.addEventListener("keydown", keys);
    hud(); render();
  }
  window.LIFE = { home };
})();
