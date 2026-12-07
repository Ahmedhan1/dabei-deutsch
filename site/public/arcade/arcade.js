/* DABEI ARCADE – hub + story player. Content and audio come from /arcade/media/<game>/<chapter>/ (served only to
   accounts that may open the chapter). Sessions, the daily allowance and checkpoints live on the server (/api/me/arcade). */
(() => {
  const lang = (window.I18N && I18N.lang) || "ar", tl = lang === "de" ? "en" : lang;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const T = {
    ar: { back: "المنصة", hub: "ألعاب بالألماني", hubX: "قصص تفاعلية تتعلم فيها الألماني وإنت بتلعب. كل جلسة بتحفظ مكانك.", closed: "الأركيد لسه مش متاح.", closedX: "هنفتحه قريب للمشتركين.", left: "جلسات النهارده", mission: "مهمة النهارده", missionX: (n, g) => `${n} من ${g} أنشطة تعلّم`, missionGo: "كمّل مهمة النهارده", missionNeed: "خلّص مهمة التعلّم بتاعة النهارده الأول، وبعدها الألعاب تتفتح.", tier: "باقتك", staff: "معاينة الفريق", trialT: "جرّب مجانًا 24 ساعة", trialX: "تقدر تلعب الفصل الأول من «آخر 60 ثانية» مرة واحدة لمدة 24 ساعة.", trialGo: "ابدأ التجربة", trialOn: (h) => `التجربة شغالة – باقي ${h}`, trialUsed: "التجربة المجانية اتستخدمت قبل كده.", sub: "الألعاب متاحة للمشتركين.", subGo: "شوف الباقات", expired: "اشتراكك انتهى. جدّد عشان ترجع للألعاب.", limit: "خلصت جلسات النهارده. ارجع بكرة!", soon: "قريبًا", play: "العب", cont: "كمّل من مكانك", again: "العب تاني", done: "اتلعب", uses: (n, d) => `هتستخدم جلسة واحدة (باقي ${n} من ${d} النهارده). نبدأ؟`, yes: "يلا", no: "لأ", lvT: "اختار مستوى اللعب", lvA: "سهل", lvAx: "A1 – A2 · جمل قصيرة وواضحة", lvB: "متقدم", lvBx: "B1 – B2 · كلام أسرع وتفاصيل أكتر", nextB: "التالي", replay: "اسمع تاني", tr: "الترجمة", trOn: "إظهار الترجمة", timer: "عدّاد الـ60 ثانية", timerX: "لو قفلته، تاخد وقتك في القرار.", vol: "الصوت", settings: "الإعدادات", pause: "حفظ وخروج", close: "قفل", saved: "اتحفظ", saveErr: "مش قادر أحفظ – هنحاول تاني", clues: "الأدلة", notice: "البلاغ", shift: "ملاحظة الوردية", map: "الخريطة", board: "لوحة المواعيد", vm: "رسالة إميل", solveB: "أنا عرفت!", solveT: "حل اللغز", pickT: "اختار القطر من اللوحة", pickG: "واختار الرصيف", check: "اتأكد", hintB: "تلميح", hintN: (i, n) => `تلميح ${i} من ${n}`, noHint: "مفيش تلميحات تانية.", decide: "قرارك", relaxed: "خد وقتك", debT: "خلصت الفصل!", time: "الوقت", tries: "المحاولات", hints: "التلميحات", clueN: "الأدلة اللي قريتها", phrases: "جمل تاخدها معاك", words: "كلمات الفصل", nextC: "الفصل الجاي", soonC: "قريبًا", toHub: "رجوع للألعاب", err: "حصلت مشكلة، جرّب تاني.", net: "مفيش اتصال.", ask: "اسأل ميرا", goOn: "يلا نشوف الأدلة", min: "د" },
    en: { back: "Platform", hub: "Games in German", hubX: "Interactive stories: learn German while you play. Every session saves your place.", closed: "The arcade is not open yet.", closedX: "It opens for subscribers soon.", left: "Sessions today", mission: "Today's mission", missionX: (n, g) => `${n} of ${g} learning activities`, missionGo: "Finish today's mission", missionNeed: "Finish today's learning mission first, then the games open.", tier: "Your plan", staff: "Team preview", trialT: "Try it free for 24 hours", trialX: "Play chapter 1 of «The Last 60 Seconds» once, for 24 hours.", trialGo: "Start the trial", trialOn: (h) => `Trial running – ${h} left`, trialUsed: "The free trial has already been used.", sub: "The games are for subscribers.", subGo: "See plans", expired: "Your subscription has ended. Renew to play again.", limit: "No sessions left today. Come back tomorrow!", soon: "Coming soon", play: "Play", cont: "Continue", again: "Play again", done: "Played", uses: (n, d) => `This uses one session (${n} of ${d} left today). Start?`, yes: "Start", no: "Not now", lvT: "Choose your level", lvA: "Easier", lvAx: "A1 – A2 · short, clear sentences", lvB: "Advanced", lvBx: "B1 – B2 · faster speech, more detail", nextB: "Next", replay: "Replay", tr: "Translation", trOn: "Show translation", timer: "60-second timer", timerX: "Off: take as long as you need to decide.", vol: "Volume", settings: "Settings", pause: "Save & exit", close: "Close", saved: "Saved", saveErr: "Could not save – will retry", clues: "Clues", notice: "Notice", shift: "Shift note", map: "Map", board: "Departures", vm: "Emil's message", solveB: "I know it!", solveT: "Solve it", pickT: "Pick the train on the board", pickG: "and the platform", check: "Check", hintB: "Hint", hintN: (i, n) => `Hint ${i} of ${n}`, noHint: "No more hints.", decide: "Your decision", relaxed: "Take your time", debT: "Chapter complete!", time: "Time", tries: "Attempts", hints: "Hints", clueN: "Clues read", phrases: "Phrases to keep", words: "Words of the chapter", nextC: "Next chapter", soonC: "Coming soon", toHub: "Back to the games", err: "Something went wrong, please try again.", net: "No connection.", ask: "Ask Mira", goOn: "Look at the clues", min: "min" },
    de: { back: "Plattform", hub: "Spiele auf Deutsch", hubX: "Interaktive Geschichten: Deutsch lernen beim Spielen. Jede Sitzung speichert deinen Stand.", closed: "Die Arcade ist noch nicht geöffnet.", closedX: "Bald für alle mit Abo.", left: "Sitzungen heute", mission: "Heutige Mission", missionX: (n, g) => `${n} von ${g} Lernaktivitäten`, missionGo: "Mission erledigen", missionNeed: "Erledige zuerst deine heutige Lernmission, dann sind die Spiele offen.", tier: "Dein Paket", staff: "Team-Vorschau", trialT: "24 Stunden gratis testen", trialX: "Spiele Kapitel 1 von «Die letzten 60 Sekunden» einmal, 24 Stunden lang.", trialGo: "Test starten", trialOn: (h) => `Test läuft – noch ${h}`, trialUsed: "Der Gratis-Test wurde schon genutzt.", sub: "Die Spiele sind Teil des Abos.", subGo: "Pakete ansehen", expired: "Dein Abo ist abgelaufen. Verlängere, um weiterzuspielen.", limit: "Für heute keine Sitzungen mehr. Bis morgen!", soon: "Bald", play: "Spielen", cont: "Weiterspielen", again: "Nochmal", done: "Gespielt", uses: (n, d) => `Das kostet eine Sitzung (noch ${n} von ${d} heute). Starten?`, yes: "Los", no: "Später", lvT: "Wähle dein Niveau", lvA: "Leichter", lvAx: "A1 – A2 · kurze, klare Sätze", lvB: "Fortgeschritten", lvBx: "B1 – B2 · schneller, mehr Details", nextB: "Weiter", replay: "Nochmal hören", tr: "Übersetzung", trOn: "Übersetzung zeigen", timer: "60-Sekunden-Timer", timerX: "Aus: Du hast so viel Zeit, wie du brauchst.", vol: "Lautstärke", settings: "Einstellungen", pause: "Speichern & raus", close: "Schließen", saved: "Gespeichert", saveErr: "Speichern fehlgeschlagen – neuer Versuch", clues: "Hinweise", notice: "Meldung", shift: "Schichtnotiz", map: "Plan", board: "Abfahrten", vm: "Emils Nachricht", solveB: "Ich weiß es!", solveT: "Lösen", pickT: "Wähle den Zug auf der Tafel", pickG: "und das Gleis", check: "Prüfen", hintB: "Tipp", hintN: (i, n) => `Tipp ${i} von ${n}`, noHint: "Keine weiteren Tipps.", decide: "Deine Entscheidung", relaxed: "Lass dir Zeit", debT: "Kapitel geschafft!", time: "Zeit", tries: "Versuche", hints: "Tipps", clueN: "Gelesene Hinweise", phrases: "Sätze zum Mitnehmen", words: "Wörter des Kapitels", nextC: "Nächstes Kapitel", soonC: "Bald", toHub: "Zurück zu den Spielen", err: "Etwas ist schiefgelaufen, bitte nochmal.", net: "Keine Verbindung.", ask: "Frag Mira", goOn: "Zu den Hinweisen", min: "Min." },
  }[lang];
  const GAMES = [
    { id: "last60", title: { ar: "آخر 60 ثانية", en: "The Last 60 Seconds", de: "Die letzten 60 Sekunden" }, x: { ar: "لغز في محطة قطر بالليل. اسمع، اقرا، وقرّر قبل ما الوقت يخلص.", en: "A mystery at a night-time station. Listen, read and decide before time runs out.", de: "Ein Rätsel im nächtlichen Bahnhof. Hör zu, lies und entscheide, bevor die Zeit abläuft." }, art: "/arcade/art/last60.webp", ch: { c1: { ar: "آخر قطر", en: "The Last Train", de: "Der letzte Zug" } } },
    { id: "lieordie", title: { ar: "كدب ولا صدق؟", en: "Lie or Die", de: "Lüge oder Wahrheit" }, x: { ar: "7 قضايا و35 مرحلة: افحص الأدلة، استجوب الشهود، واكشف مين بيكدب ومين غلطان – قبل ما الحقيقة تموت.", en: "7 cases, 35 stages: inspect evidence, question witnesses and expose who lies and who is just wrong – before the truth dies.", de: "7 Fälle, 35 Etappen: Beweise prüfen, Zeugen befragen und aufdecken, wer lügt und wer sich nur irrt – bevor die Wahrheit stirbt." }, art: "", ch: {} },
    { id: "germanlife", title: { ar: "ابني حياتك في ألمانيا", en: "Build Your German Life", de: "Dein Leben in Deutschland" }, x: { ar: "سكن، شغل، ورق رسمي – قرارات حقيقية بالألماني.", en: "Flat, job, paperwork – real decisions in German.", de: "Wohnung, Job, Behörden – echte Entscheidungen auf Deutsch." }, art: "", ch: {} },
  ];
  const L = (o) => (o && (o[lang] ?? o.en ?? o.de)) || "";
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const toast = (m, err) => { const t = document.createElement("div"); t.className = "toast" + (err ? " err" : ""); t.setAttribute("role", "status"); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2400); };
  async function api(p, b) {
    let r; try { r = await fetch(p, b ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) } : { cache: "no-store" }); } catch { throw new Error(T.net); }
    if (r.status === 401) { location.replace("/account/?next=/arcade/"); throw new Error("401"); }
    const j = await r.json().catch(() => ({})); j._status = r.status; return j;
  }
  const M = $("#main");
  $("#back").textContent = (lang === "ar" ? "→ " : "← ") + T.back; $("#back").setAttribute("aria-label", T.back);
  $("#lsw").innerHTML = ["ar", "en", "de"].map((l) => `<button type="button" data-l="${l}" class="${l === lang ? "on" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("");
  $("#lsw").addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (b && window.I18N) I18N.set(b.dataset.l); });
  document.title = "Dabei Arcade – " + T.hub;

  // ---------- hub ----------
  let A = null;
  async function hub() {
    M.innerHTML = `<div class="loading" role="status">…</div>`;
    const j = await api("/api/me/arcade?day=" + day()).catch((e) => ({ error: e.message }));
    if (!j.ok) { M.innerHTML = `<div class="note"><p>${esc(j.error || T.err)}</p><button class="abtn" id="rt">↻</button></div>`; $("#rt").onclick = hub; return; }
    A = j.arcade;
    if (!A.open) { M.innerHTML = `<div class="ahero"><h1>${T.hub}</h1></div><div class="note"><h2>${T.closed}</h2><p>${T.closedX}</p><a class="abtn ghost" href="/app/">← ${T.back}</a></div>`; return; }
    const runs = A.runs || [], hrs = (iso) => { const h = Math.max(0, Math.round((Date.parse(iso) - Date.now()) / 36e5)); return h + " h"; };
    let note = "";
    if (A.staff) note = `<div class="note"><h2>🛠 ${T.staff}</h2><p>enabled: ${A.flag.enabled} · staff_only: ${A.flag.staff_only}</p></div>`;
    else if (!A.paid) {
      if (A.trial && A.trial.active) note = `<div class="note"><h2>🎟 ${T.trialOn(hrs(A.trial.expires))}</h2><p>${T.trialX}</p></div>`;
      else if (A.trial && A.trial.available) note = `<div class="note"><h2>🎟 ${T.trialT}</h2><p>${T.trialX}</p><button class="abtn" id="trial">${T.trialGo}</button> <a class="abtn ghost" href="/app/#shop">${T.subGo}</a></div>`;
      else note = `<div class="note"><h2>${A.reason === "expired" ? T.expired : T.sub}</h2>${A.trial && A.trial.expires ? `<p>${T.trialUsed}</p>` : ""}<a class="abtn" href="/app/#shop">${T.subGo}</a></div>`;
    } else if (A.mission && !A.mission.done) note = `<div class="note"><h2>🎯 ${T.mission}</h2><p>${T.missionNeed}</p><a class="abtn" href="/app/">${T.missionGo}</a></div>`;
    else if (A.left <= 0) note = `<div class="note"><h2>🌙 ${T.limit}</h2></div>`;
    const stats = A.paid && !A.staff ? `<div class="stat"><div class="st"><span>${T.left}</span><b>${A.left} / ${A.daily}</b></div><div class="st"><span>${T.mission}</span><b>${A.mission.done ? "✓" : ""} ${T.missionX(Math.min(A.mission.n, A.mission.goal), A.mission.goal)}</b><div class="bar"><i style="width:${Math.round(100 * Math.min(1, A.mission.n / Math.max(1, A.mission.goal)))}%"></i></div></div><div class="st"><span>${T.tier}</span><b>${esc(A.tier)}</b></div></div>` : "";
    const cards = GAMES.map((g) => {
      const rel = (A.released[g.id] || []), mine = A.staff || A.games.includes(g.id) || (A.trial && A.trial.active && A.trial.game === g.id);
      // LIE OR DIE has its own level map (lod.js); its picture comes from the private media, so only when the account may open it
      if (g.id === "lieordie" && (rel.length || A.staff) && window.LOD) return `<article class="game"><div class="art" style="${mine ? `background-image:url('/arcade/media/lieordie/${rel[0] || "s0101"}/sc01d.webp')` : "background:linear-gradient(135deg,#3A0D14,#0B1222)"}"><span class="tag">7 × 5</span></div><div class="bd"><h3>${esc(L(g.title))}</h3><p>${esc(L(g.x))}</p><div class="act">${mine ? `<button class="abtn" data-lod>${T.play} ▸</button>` : `<span>🔒 ${T.sub}</span>`}</div></div></article>`;
      if (g.id === "germanlife" && (rel.length || A.staff) && window.LIFE) return `<article class="game"><div class="art" style="${mine ? `background-image:url('/arcade/media/germanlife/${rel[0] || "s01e01"}/BYGL_S01_E01_ENV_01_s.webp')` : "background:linear-gradient(135deg,#1F3A2A,#0B1222)"}"><span class="tag">7 × 5</span></div><div class="bd"><h3>${esc(L(g.title))}</h3><p>${esc(L(g.x))}</p><div class="act">${mine ? `<button class="abtn" data-life>${T.play} ▸</button>` : `<span>🔒 ${T.sub}</span>`}</div></div></article>`;
      if (!rel.length && !A.staff || !Object.keys(g.ch).length) return `<article class="game soon"><div class="art" style="${g.art ? `background-image:url('${g.art}')` : "background:linear-gradient(135deg,#1A2340,#2B1940)"}"><span class="tag">${T.soon}</span></div><div class="bd"><h3>${esc(L(g.title))}</h3><p>${esc(L(g.x))}</p></div></article>`;
      const chs = Object.entries(g.ch).filter(([c]) => A.staff || rel.includes(c)).map(([c, t], i) => {
        const r = runs.find((x) => x.game === g.id && x.chapter === c && (x.status === "active" || x.status === "paused")), fin = runs.some((x) => x.game === g.id && x.chapter === c && x.status === "completed");
        return `<div class="chap"><span>${i + 1}</span><b>${esc(L(t))}</b>${fin ? `<span class="ok">✓ ${T.done}</span>` : ""}<span style="flex:1"></span>${mine ? `<button class="abtn sm" data-play="${g.id}/${c}"${r ? ` data-run="${r.id}"` : ""}>${r ? T.cont : fin ? T.again : T.play}</button>` : "🔒"}</div>`;
      }).join("");
      return `<article class="game"><div class="art" style="background-image:url('${g.art}')"></div><div class="bd"><h3>${esc(L(g.title))}</h3><p>${esc(L(g.x))}</p><div class="act" style="flex-direction:column;align-items:stretch">${chs}</div></div></article>`;
    }).join("");
    M.innerHTML = `<div class="ahero"><h1>${T.hub}</h1><p>${T.hubX}</p></div>${stats}${note}<div class="games">${cards}</div>`;
    const tb = $("#trial"); if (tb) tb.onclick = async () => { tb.disabled = true; const r = await api("/api/me/arcade/trial", {}).catch(() => ({})); if (!r.ok) toast(r.error === "used" ? T.trialUsed : T.err, true); hub(); };
    $$("[data-play]").forEach((b) => (b.onclick = () => startRun(b.dataset.play, b.dataset.run, b)));
    const lb = $("[data-lod]"); if (lb) lb.onclick = () => window.LOD.home(M, hub);
    const gb = $("[data-life]"); if (gb) gb.onclick = () => window.LIFE.home(M, hub);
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
  async function startRun(gc, runId, btn) {
    const [game, chapter] = gc.split("/");
    if (!runId && A.paid && !A.staff) { if (!A.mission.done) { toast(T.missionNeed, true); return; } if (A.left <= 0) { toast(T.limit, true); return; } if (!(await confirmBox(T.uses(A.left, A.daily)))) return; }
    btn.disabled = true;
    // one key per click: a double tap or a retried request never takes two sessions
    const idem = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^\w-]/g, "");
    const fresh = !runId && (A.runs || []).some((x) => x.game === game && x.chapter === chapter && x.status === "completed");
    const r = await api("/api/me/arcade/start", { game, chapter, idem, day: day(), fresh }).catch((e) => ({ error: e.message }));
    btn.disabled = false;
    if (!r.ok) { toast(r.error === "mission" ? T.missionNeed : r.error === "limit" ? T.limit : r.error === "subscribe" || r.error === "trial" ? T.sub : T.err, true); hub(); return; }
    play(r.run);
  }

  // ---------- player ----------
  async function play(run) {
    const base = `/arcade/media/${run.game}/${run.chapter}/`;
    let C; try { const r = await fetch(base + "chapter.json", { cache: "no-store" }); if (!r.ok) throw 0; C = await r.json(); } catch { toast(T.err, true); return hub(); }
    const P = { vol: 0.9, tr: lang !== "de", timer: true }; try { Object.assign(P, JSON.parse(localStorage.getItem("arc_prefs") || "{}")); } catch {}
    const S = Object.assign({ step: "level", lv: null, seen: {}, asked: {}, tries: 0, hints: 0, choice: null, ms: 0, ver: run.ver || 0 }, run.state || {}); S.ver = Math.max(S.ver || 0, run.ver || 0);
    const t0 = Date.now() - (S.ms || 0);
    const stage = document.createElement("div"); stage.className = "stage"; stage.setAttribute("role", "region"); stage.setAttribute("aria-label", L(C.title));
    stage.innerHTML = `<div class="scene" id="sc"></div><div class="rain" aria-hidden="true"></div><div class="flash" id="fl" aria-hidden="true"></div>
      <div class="hud"><span class="clock" id="clk" aria-label="time">23:41</span><span class="ttl">${esc(L(C.title))} · <span lang="de">${esc(C.title.de)}</span></span>
      <button class="ib" id="setB" aria-label="${T.settings}">⚙</button><button class="ib" id="exitB" aria-label="${T.pause}">⏸ <span class="sr">${T.pause}</span></button></div>
      <div class="clues" id="clues" role="toolbar" aria-label="${T.clues}"></div><div class="dlg"><div class="box" id="box" aria-live="polite"></div></div>`;
    document.body.append(stage); document.body.style.overflow = "hidden";
    const art = C.art || {}, sc = $("#sc", stage), box = $("#box", stage), cluesEl = $("#clues", stage), clk = $("#clk", stage);
    const bg = (k) => { if (art[k]) sc.style.backgroundImage = `url('${base}${art[k]}')`; };
    const clock = (s) => (clk.textContent = s);
    // sound: one voice channel, two ambience loops, effects
    const voice = new Audio(), amb = [new Audio(), new Audio()], sfxA = new Audio(); voice.preload = "auto";
    const setVol = () => { voice.volume = P.vol; amb.forEach((a) => (a.volume = P.vol * 0.45)); sfxA.volume = P.vol * 0.8; };
    const ambience = (...ks) => ks.forEach((k, i) => { const a = amb[i]; if (!C.sfx[k]) return; if (!a.src.endsWith(C.sfx[k])) { a.src = base + C.sfx[k]; a.loop = true; } setVol(); a.play().catch(() => {}); });
    const sfx = (k) => { if (!C.sfx[k]) return; sfxA.src = base + C.sfx[k]; setVol(); sfxA.play().catch(() => {}); };
    const thunder = () => { sfx("sfx_thunder"); const f = $("#fl", stage); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); };
    const onVis = () => { if (document.hidden) { voice.pause(); amb.forEach((a) => a.pause()); } else amb.forEach((a) => a.src && a.play().catch(() => {})); };
    document.addEventListener("visibilitychange", onVis);
    // checkpoints: small changes are sent together (at most one request per 2.5 s), step changes, pause and the end
    // at once; a refused or lost request is retried with the newest state, so progress is never dropped
    let saving = Promise.resolve(), timer = null, pend = null, fails = 0;
    function flush() {
      clearTimeout(timer); timer = null; const status = pend || "active"; pend = null;
      S.ms = Date.now() - t0; S.ver += 1; const body = { id: run.id, ver: S.ver, state: JSON.parse(JSON.stringify(S)), status };
      saving = saving.then(async () => {
        let r = await api("/api/me/arcade/save", body).catch(() => null);
        if (r && r.error === "stale" && r.run) { S.ver = r.run.ver + 1; body.ver = S.ver; r = await api("/api/me/arcade/save", body).catch(() => null); }
        if (r && (r.ok || r.error === "closed")) { fails = 0; return true; }
        fails += 1; if (fails <= 8) { pend = pend || status; timer = setTimeout(flush, Math.min(30000, 3000 * fails)); }
        toast(T.saveErr, true); return false;
      });
      return saving;
    }
    function save(status, now) { if (status) pend = status; if (status || now) return flush(); if (!timer) timer = setTimeout(flush, 2500); return saving; }
    const onHide = () => { if (!timer) return; clearTimeout(timer); timer = null; S.ms = Date.now() - t0; S.ver += 1;
      try { navigator.sendBeacon("/api/me/arcade/save", new Blob([JSON.stringify({ id: run.id, ver: S.ver, state: S, status: pend || "paused" })], { type: "application/json" })); } catch {} };
    addEventListener("pagehide", onHide);
    function close() { voice.pause(); amb.forEach((a) => a.pause()); sfxA.pause(); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("keydown", keys); removeEventListener("pagehide", onHide); stage.remove(); document.body.style.overflow = ""; hub(); }
    $("#exitB", stage).onclick = async () => { await save("paused"); toast(T.saved); close(); };
    $("#setB", stage).onclick = settings;
    function settings() {
      const o = overlay(`<div class="solve" style="max-width:460px"><h2>${T.settings}</h2><div class="set">
        <label>${T.trOn}<input type="checkbox" id="pTr"${P.tr ? " checked" : ""}></label>
        <label><span>${T.timer}<br><small class="muted">${T.timerX}</small></span><input type="checkbox" id="pTm"${P.timer ? " checked" : ""}></label>
        <label>${T.vol}<input type="range" id="pVo" min="0" max="1" step="0.05" value="${P.vol}"></label></div>`);
      const keep = () => { P.tr = $("#pTr", o).checked; P.timer = $("#pTm", o).checked; P.vol = +$("#pVo", o).value; setVol(); try { localStorage.setItem("arc_prefs", JSON.stringify(P)); } catch {} $$(".tr", box).forEach((x) => (x.hidden = !P.tr)); };
      o.addEventListener("change", keep); o.addEventListener("input", keep);
    }
    function overlay(html, cls = "") {
      const o = document.createElement("div"); o.className = "ov " + cls; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
      o.innerHTML = `<div style="width:100%;display:grid;place-items:center">${html}<div class="ovbar" style="max-width:760px;width:100%"><button class="abtn ghost" data-x>${T.close}</button></div></div>`;
      const prev = document.activeElement; stage.append(o); ($("button,[tabindex]", o) || o).focus();
      const shut = () => { o.remove(); prev && prev.focus && prev.focus(); o.dispatchEvent(new Event("closed")); };
      o.addEventListener("click", (e) => { if (e.target.closest("[data-x]") || e.target === o) shut(); });
      o.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
      o.shut = shut; return o;
    }
    // German caption with the chapter's words marked (tap = meaning)
    const G = C.glossary || [];
    const mark = (s) => { let h = esc(s); G.forEach((g, i) => { const w = esc(g.de.replace(/^(der|die|das) /, "")); h = h.replace(new RegExp(`(^|[\\s„“(])(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=[\\s.,!?;:…“)]|$)`, "i"), `$1<button type="button" class="g" data-g="${i}">$2</button>`); }); return h; };
    stage.addEventListener("click", (e) => {
      const b = e.target.closest("[data-g]"); $$(".pop", stage).forEach((p) => p.remove()); if (!b) return;
      const g = G[+b.dataset.g], p = document.createElement("div"), r = b.getBoundingClientRect(); p.className = "pop"; p.setAttribute("role", "tooltip");
      p.innerHTML = `<b lang="de">${esc(g.de)}</b> <small>${esc(g.gram || "")}</small><br>${esc(g[tl] || g.en)}`; stage.append(p);
      p.style.left = Math.max(8, Math.min(innerWidth - 290, r.left)) + "px"; p.style.top = Math.max(8, r.top - p.offsetHeight - 8) + "px";
    });
    let advance = null;
    const keys = (e) => { if ((e.key === "Enter" || e.key === " ") && advance && !e.target.closest("button,input")) { e.preventDefault(); advance(); } };
    document.addEventListener("keydown", keys);
    const NAMES = { you: { ar: "إنت", en: "You", de: "Du" } };
    // one line: caption + voice; resolves when the voice ends (or the player taps on)
    function say(id, opts = {}) {
      const Ln = C.lines[id], v = S.lv || "a", x = Ln[v], cast = C.cast[Ln.who], au = C.audio[`${id}:${v}`];
      const you = Ln.who === "you", nm = you ? L(NAMES.you) : cast.name, role = you ? "" : L(cast.role);
      const av = !you && art["av_" + Ln.who] ? ` style="background-image:url('${base}${art["av_" + Ln.who]}')"` : "";
      box.innerHTML = `<div class="who${you ? " you" : ""}"><span class="av"${av} aria-hidden="true"></span><span><b>${esc(nm)}</b> <small>${esc(role)}</small></span>${au ? `<button class="ib rp" type="button" aria-label="${T.replay}">↺</button>` : ""}</div>
        <p class="cap${Ln.who === "pa" ? " pa" : ""}" lang="de">${mark(x.de)}</p><p class="tr" lang="${tl}" ${P.tr ? "" : "hidden"}>${esc(x[tl] || x.en)}</p>${opts.after || (you && opts.auto ? "" : `<div class="next"><button class="abtn sm" id="nx">${T.nextB} →</button></div>`)}`;
      return new Promise((res) => {
        let done = false; const fin = () => { if (done) return; done = true; advance = null; voice.onended = null; res(); };
        const rp = $(".rp", box); if (rp) rp.onclick = () => { voice.currentTime = 0; voice.play().catch(() => {}); };
        const nx = $("#nx", box); if (nx) { nx.onclick = () => { voice.pause(); fin(); }; advance = nx.onclick; }
        if (au) { voice.src = base + au.file; setVol(); voice.play().catch(() => {}); if (opts.auto) voice.onended = () => setTimeout(fin, 350); }
        else if (opts.auto) setTimeout(fin, 1400);
        if (opts.after) fin();
      });
    }
    const seq = async (ids) => { for (const id of ids) await say(id); };
    function choose(html) { return new Promise((res) => { const d = document.createElement("div"); d.className = "ch"; d.innerHTML = html; box.append(d); $("button", d).focus(); d.onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) res(b.dataset.c); }; }); }

    // ---- clues ----
    const CL = [["notice", "📄", T.notice], ["shift", "📝", T.shift], ["board", "🚆", T.board], ["map", "🗺", T.map], ["vm", "📞", T.vm]];
    function clueBar(on) {
      cluesEl.innerHTML = on ? CL.map(([k, i, n]) => `<button class="clue${S.seen[k] ? " seen" : ""}" data-k="${k}"><span class="dot" aria-hidden="true"></span>${i} ${esc(n)}<span class="sr">${S.seen[k] ? " ✓" : ""}</span></button>`).join("") : "";
      $$("[data-k]", cluesEl).forEach((b) => (b.onclick = () => openClue(b.dataset.k)));
    }
    async function openClue(k) {
      const first = !Object.keys(S.seen).some((x) => x !== "vm"), was = S.seen[k];
      S.seen[k] = 1; clueBar(true); save();
      if (k === "vm") { await seq(["m_voicemail"]); await say("e_voicemail"); if (!was) await say("m_first_listen"); return investigateBox(); }
      const o = k === "board" ? overlay(boardHtml(false)) : overlay(docHtml(k));
      o.addEventListener("closed", async () => { if (!was && first && k !== "board") { await say("m_first_docs"); investigateBox(); } });
    }
    function docHtml(k) {
      const D = C.docs[k], x = D[S.lv || "a"], de = x.de, tr = x[tl] || x.en;
      if (k === "map") return `<div class="paper map" style="max-width:640px"><h2 lang="de" style="color:#1D1A14;font-size:20px">${esc(D.title.de)}</h2><p class="t">${esc(L(D.title))}</p>${mapSvg(de)}${P.tr ? `<p class="t" style="margin-top:10px">${esc(tr.join(" · "))}</p>` : ""}</div>`;
      return `<div class="paper${k === "shift" ? " note2" : ""}"><h2 lang="de">${esc(de[0])}</h2><p class="t">${esc(L(D.title))}</p>${de.slice(1).map((l, i) => `<p lang="de">${mark(l)}</p>${P.tr ? `<p class="t" lang="${tl}">${esc(tr[i + 1] || "")}</p>` : ""}`).join("")}</div>`;
    }
    function mapSvg(de) {
      const pl = C.canon.platforms, w = 600, gap = 52;
      return `<svg viewBox="0 0 ${w} 470" role="img" aria-label="${esc(de.join(", "))}"><rect x="0" y="0" width="${w}" height="470" fill="#EFE8D6"/>
        ${pl.map((n, i) => `<g><rect x="40" y="${30 + i * gap}" width="420" height="20" rx="4" fill="${n === C.canon.closure.gleis ? "#C9B9A0" : "#D8CDB6"}" stroke="#6B604E"/><text x="20" y="${45 + i * gap}" font-family="JetBrains Mono,monospace" font-size="16" font-weight="700" fill="#1D1A14">${n}</text>${n === C.canon.closure.gleis ? `<line x1="40" y1="${30 + i * gap}" x2="460" y2="${50 + i * gap}" stroke="#9B1C1C" stroke-width="3"/>` : ""}</g>`).join("")}
        <rect x="490" y="30" width="90" height="${pl.length * gap - 32}" rx="8" fill="#D8CDB6" stroke="#6B604E"/>
        <text x="535" y="130" text-anchor="middle" font-size="14" fill="#1D1A14" font-family="Inter">${esc(de[1])}</text><text x="535" y="200" text-anchor="middle" font-size="14" fill="#1D1A14" font-family="Inter">${esc(de[4])}</text><text x="535" y="270" text-anchor="middle" font-size="14" fill="#1D1A14" font-family="Inter">${esc(de[3])}</text>
        <text x="535" y="${pl.length * gap + 30}" text-anchor="middle" font-size="15" font-weight="700" fill="#1D1A14" font-family="Inter">⬇ ${esc(de[2])}</text>
        <text x="250" y="${pl.length * gap + 40}" text-anchor="middle" font-size="14" fill="#5D5648" font-family="Inter">${esc(de[0])}</text></svg>`;
    }
    function boardHtml(pick, sel) {
      return `<div class="board" role="group" aria-label="${esc(T.board)}"><h2><span lang="de">Abfahrt · Departures</span><span>23:${S.step === "solve" ? "57" : "41"}</span></h2><table><thead><tr><th>Zeit</th><th>Zug</th><th>Ziel</th><th>Gleis</th><th></th></tr></thead><tbody>
        ${C.canon.timetable.map((r) => `<tr${pick ? ` class="pick${sel === r.id ? " sel" : ""}" data-tr="${r.id}" tabindex="0" role="button" aria-pressed="${sel === r.id}"` : ""}><td>${r.ab}</td><td>${esc(r.zug)}</td><td lang="de">${esc(r.ziel)}</td><td><span class="gl">${r.gleis}</span></td><td class="inf">${r.info === "change" && S.lv === "a" ? "⚠" : ""}</td></tr>`).join("")}</tbody></table></div>`;
    }
    // ---- steps ----
    async function step(n) { S.step = n; await save(null, true); return STEPS[n](); }
    const STEPS = {
      async level() {
        bg("platform"); clueBar(false);
        box.innerHTML = `<h2 style="margin:0 0 4px">${T.lvT}</h2><p class="muted" style="margin:0" lang="${lang}">${esc(L(C.teaser))}</p>`;
        const c = await choose(`<button data-c="a"><span class="k">A</span><span>${T.lvA}<small>${T.lvAx}</small></span></button><button data-c="b"><span class="k">B</span><span>${T.lvB}<small>${T.lvBx}</small></span></button>`);
        S.lv = c; ambience("amb_rain", "amb_station"); return step("intro");
      },
      async intro() {
        bg("platform"); clueBar(false); clock("23:41"); ambience("amb_rain", "amb_station"); thunder();
        await seq(["m_hello", "m_missing"]); return step("ask");
      },
      async ask() {
        bg("desk"); clueBar(false);
        for (;;) {
          const left = [["p_who", "m_look", "who"], ["p_again", "m_again", "again"], ["p_where", "m_where", "where"]].filter(([, , k]) => !S.asked[k]);
          box.innerHTML = `<div class="who"><span class="av" aria-hidden="true"${art.av_mira ? ` style="background-image:url('${base}${art.av_mira}')"` : ""}></span><b>${T.ask}</b></div>`;
          const opts = left.map(([p, , k], i) => `<button data-c="${k}"><span class="k">${i + 1}</span><span lang="de">${esc(C.lines[p][S.lv].de)}${P.tr ? `<small lang="${tl}">${esc(C.lines[p][S.lv][tl] || "")}</small>` : ""}</span></button>`).join("");
          const c = await choose(opts + (Object.keys(S.asked).length ? `<button data-c="go"><span class="k">→</span><span>${T.goOn}</span></button>` : ""));
          if (c === "go") break;
          const [p, m] = left.find((x) => x[2] === c); const firstAsk = !Object.keys(S.asked).length;
          S.asked[c] = 1; await say(p, { auto: true }); await say(m); if (firstAsk) await say("m_first_ask");
          save(); if (!left.filter((x) => x[2] !== c).length) break;
        }
        return step("investigate");
      },
      async investigate() {
        bg("notice"); clueBar(true); clock("23:49"); ambience("amb_hum", "amb_rain");
        if (!S.taskSaid) { S.taskSaid = 1; await say("m_task"); }
        return investigateBox();
      },
      async solve() { return solveBox(); },
      async sixty() {
        bg("underpass"); clueBar(false); clock("23:57"); ambience("amb_roof", "amb_station"); thunder();
        await say("m_60");
        const D = C.decision; let left = D.seconds, iv = null, tm = P.timer;
        box.innerHTML = `<div class="who"><b>${T.decide}</b></div>${tm ? `<div class="timer" id="tmr" role="timer" aria-live="off"><svg viewBox="0 0 86 86" width="86" height="86"><circle cx="43" cy="43" r="38" stroke="rgba(255,255,255,.12)" stroke-width="7" fill="none"/><circle id="arc" cx="43" cy="43" r="38" stroke="#F2B705" stroke-width="7" fill="none" stroke-dasharray="238.8" stroke-dashoffset="0" stroke-linecap="round"/></svg><b id="sec">${left}</b></div>` : `<p class="muted">${T.relaxed}</p>`}`;
        const pulse = new Audio(); if (tm && C.sfx.mus_pulse) { pulse.src = base + C.sfx.mus_pulse; pulse.volume = P.vol * 0.6; pulse.play().catch(() => {}); }
        const pick = new Promise((res) => {
          if (tm) iv = setInterval(() => { left -= 1; const s = $("#sec", box); if (!s) return; s.textContent = left; $("#arc", box).setAttribute("stroke-dashoffset", String(238.8 * (1 - left / D.seconds))); if (left <= 10) $("#tmr", box).classList.add("low"); clock(`23:57:${String(60 - left).padStart(2, "0")}`); if (left <= 0) res(D.timeout); }, 1000);
          choose(D.options.map((o, i) => `<button data-c="${o.id}"><span class="k">${i + 1}</span><span lang="de">${esc(o.de)}${P.tr ? `<small lang="${tl}">${esc(o[tl] || o.en)}</small>` : ""}</span></button>`).join("")).then(res);
        });
        const c = await pick; clearInterval(iv); pulse.pause(); S.choice = c; S.timedOut = left <= 0;
        return step("after");
      },
      async after() {
        clueBar(false); clock("23:58"); const o = C.decision.options.find((x) => x.id === S.choice) || C.decision.options[1];
        for (const id of o.then) { if (id === "pa_depart") { sfx("sfx_chime"); bg("platform"); } await say(id); if (id === "pa_depart") sfx("sfx_depart"); }
        await say("m_null"); thunder(); clock("23:59"); ambience("amb_hum", "amb_rain");
        await say("pa_glitch"); await say("m_end"); return step("debrief");
      },
      async debrief() {
        clueBar(false); amb.forEach((a) => (a.volume = P.vol * 0.2));
        await save("completed");
        const D = C.debrief, mins = Math.max(1, Math.round((S.ms || 0) / 60000)), seen = Object.keys(S.seen).length;
        const words = G.map((g) => `<li><b lang="de">${esc(g.de)}</b> <small class="muted">${esc(g.gram || "")}</small> – ${esc(g[tl] || g.en)}</li>`).join("");
        const o = overlay(`<div class="deb"><h2 style="font-size:30px">🏁 ${T.debT}</h2><p class="muted" lang="de">${esc(C.title.de)} · ${esc(L(C.title))}</p>
          <div class="sum"><div class="st"><span>${T.time}</span><b>${mins} ${T.min}</b></div><div class="st"><span>${T.tries}</span><b>${S.tries}</b></div><div class="st"><span>${T.hints}</span><b>${S.hints}</b></div><div class="st"><span>${T.clueN}</span><b>${seen} / ${CL.length}</b></div></div>
          <h3>${T.phrases}</h3><ul>${D.phrases.map((p) => `<li lang="de"><b>${esc(p)}</b></li>`).join("")}</ul><h3>${T.words}</h3><ul>${words}</ul>
          <div class="note"><h2>${T.nextC}: <span lang="de">${esc(D.next.de)}</span></h2><p>${esc(L(D.next))} · ${T.soonC}</p></div>${(C.credits || []).length ? `<details class="cred"><summary>Credits</summary><ul lang="de">${C.credits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}</div>`);
        $("[data-x]", o).textContent = T.toHub; o.addEventListener("closed", close);
      },
    };
    function investigateBox() {
      const need = C.puzzle.required_clues.map((k) => (k === "voicemail" ? "vm" : k));
      box.innerHTML = `<p class="cap" lang="de" style="font-size:19px">${esc(C.puzzle.question[S.lv].de)}</p><p class="tr" lang="${tl}" ${P.tr ? "" : "hidden"}>${esc(C.puzzle.question[S.lv][tl] || "")}</p>
        <div class="next"><span class="muted" style="margin-inline-end:auto;align-self:center">${need.filter((k) => S.seen[k]).length} / ${need.length} ${T.clues}</span><button class="abtn" id="slv">${T.solveB}</button></div>`;
      $("#slv", box).onclick = () => step("solve");
    }
    function solveBox() {
      clueBar(true); let tr = null, gl = null;
      const o = overlay(`<div class="solve"><h2>${T.solveT}</h2><p class="q" lang="de">${esc(C.puzzle.question[S.lv].de)}</p><p class="muted" style="margin:0 0 6px">${T.pickT}</p><div id="bd">${boardHtml(true)}</div>
        <p class="muted" style="margin:12px 0 0">${T.pickG}</p><div class="gls" role="group" aria-label="Gleis">${C.canon.platforms.map((n) => `<button data-gl="${n}" aria-pressed="false" aria-label="Gleis ${n}">${n}</button>`).join("")}</div>
        <div id="hn"></div><div class="next"><button class="abtn ghost" id="hb">💡 ${T.hintB}</button><button class="abtn" id="ck" disabled>${T.check}</button></div></div>`);
      const showHints = () => ($("#hn", o).innerHTML = C.puzzle.hints.slice(0, S.hints).map((h, i) => `<div class="hint"><small class="muted">${T.hintN(i + 1, C.puzzle.hints.length)}</small><br><span lang="de">${esc(h.de)}</span>${P.tr ? `<br><small lang="${tl}">${esc(h[tl] || h.en)}</small>` : ""}</div>`).join(""));
      showHints();
      const upd = () => { $("#bd", o).innerHTML = boardHtml(true, tr); $$("[data-gl]", o).forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.gl === gl))); $("#ck", o).disabled = !(tr && gl); };
      o.addEventListener("click", (e) => { const r = e.target.closest("[data-tr]"), g = e.target.closest("[data-gl]"); if (r) { tr = r.dataset.tr; upd(); } if (g) { gl = +g.dataset.gl; upd(); } });
      o.addEventListener("keydown", (e) => { const r = e.target.closest("[data-tr]"); if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tr = r.dataset.tr; upd(); $(`[data-tr="${tr}"]`, o).focus(); } });
      $("#hb", o).onclick = () => { if (S.hints >= C.puzzle.hints.length) { toast(T.noHint); return; } S.hints += 1; showHints(); save(); };
      $("#ck", o).onclick = async () => {
        const row = C.canon.timetable.find((r) => r.id === tr), A2 = C.puzzle.answer, F = C.puzzle.feedback; S.tries += 1;
        const res = row.ziel !== C.canon.timetable.find((r) => r.id === A2.train).ziel ? "dest" : tr !== A2.train ? "time" : gl !== A2.gleis ? "gleis" : "right";
        o.remove(); await say(F[res]);
        if (res === "right") return step("sixty");
        save(); solveBox();
      };
    }
    setVol();
    if (S.step !== "level") ambience("amb_rain", "amb_station");
    (STEPS[S.step] || STEPS.level)();
  }
  window.addEventListener("error", (e) => { try { console.error(e.message); } catch {} });
  hub();
})();
