// dabei Deutsch – Einstufungstest engine (ar / en / de UI)
(() => {
  const { $, esc, fmt, wa, fill, post, salesNumber, icon, L, lang, cur } = DD;
  const B = window.BANK, LV = B.levels;
  const TX = {
    ar: { parts: ["قواعد ومفردات", "قراءة", "استماع", "كتابة", "كلام"], eyebrow: "اختبار تحديد المستوى · Einstufungstest", h: "اعرف مستواك في الألماني بالظبط",
      intro: "الاختبار مبني على شكل امتحانات <b class='de'>Goethe</b> و<b class='de'>telc</b> وبيتأقلم مع مستواك. في الآخر تاخد تقرير تفصيلي، وتقييم من المدرّب الذكي لكتابتك وكلامك، و<b>فصل كامل مجاني لمدة 24 ساعة</b>.",
      dur: ["15 دقيقة", "12 دقيقة", "10 دقايق", "15 + 3 دقايق"], goal: "هدفك من تعلم الألماني", goals: ["السفر والشغل في ألمانيا", "الدراسة في ألمانيا", "امتحان (جوته / telc / ÖSD)", "لم الشمل / تأشيرة", "هواية وتطوير نفسي"], pick: "اختار…",
      self: "تقييمك لنفسك", selfs: ["مبتدئ تمامًا", "درست شوية (A1–A2)", "بتكلم كويس (B1)", "متقدم (B2+)"], tip: "استخدم سماعات للاستماع. سيب السؤال لو مش عارفه، متخمنش.", start: "ابدأ الاختبار",
      g: "اختار الإجابة الصح لكل جملة.", r: "اقرا النص وجاوب على الأسئلة.", lis: "اسمع وجاوب. مسموح تسمع <b>مرتين بس</b> زي الامتحان الحقيقي.", play: "اسمع", twoLeft: "مرتين متبقيين", oneLeft: "مرة واحدة متبقية", none: "خلصت مرات الاستماع",
      w: "اكتب بالألماني. المدرّب الذكي هيقيّم كتابتك، والترينر هيراجعها.", words: "كلمة", need: "المطلوب حوالي", sp: "سجّل إجابتك (لحد 90 ثانية). المدرّب الذكي هيقيّم كلامك.", opt: "اختياري", rec: "ابدأ التسجيل", stop: "وقف", again: "سجّل تاني", recd: "تم التسجيل", recing: "بيسجّل…", mic: "مقدرناش نوصل للميكروفون. اسمح بيه أو تخطّى الجزء ده.", finish: "خلّص الاختبار", skip: "تخطي", next: "التالي",
      done: "خلصت الاختبار!", prelim: "مستواك المبدئي", form: "اكتب بياناتك عشان تشوف <b>التقرير التفصيلي</b> وتقييم المدرّب الذكي، و<b>يتفتحلك فصل مجاني 24 ساعة</b>.", name: "الاسم", phone: "رقم الموبايل (واتساب)", email: "الإيميل (اختياري)", show: "اعرض تقريري وافتح الفصل المجاني", preparing: "بنجهّز التقرير…",
      rep: "تقرير مستواك · Ergebnis", now: "المستوى الحالي", from: "تبدأ من الكتاب", mins: "مدة الاختبار", skills: "المهارات", wAuto: "تقييم مبدئي", spNone: "ما سجّلتش. تقدر تعمله مع الترينر في مكالمة التعارف.", noAudio: "المتصفح ده مش بيشغّل الصوت.",
      byLv: "النتيجة حسب المستوى", lvl: "المستوى", qs: "أسئلة", ok: "صح", mast: "✅ متمكن", part: "🟡 جزئيًا", notyet: "⚪ لسه", focus: "محتاج تركز على", strong: "نقاط قوتك", plan: "خطتك المقترحة",
      planL: (s) => [`ابدأ من كتاب <b class="de">${s}</b> وراجع النقط اللي محتاج تركز عليها.`, "حل واجب كل درس، والمدرّب الذكي يصححه فورًا.", "شادوينج 10 دقايق يوميًا، وسيشن كلام كل أسبوع.", "امتحان نهاية المستوى بنظام جوته وtelc، وبعدها شهادتك."],
      ai: "المدرّب الذكي بيقيّم كتابتك وكلامك…", aiNo: "تقييم المدرّب الذكي هيوصلك من الترينر على واتساب.", trialOn: "🎁 الفصل المجاني اتفتح لمدة 24 ساعة!", trialUsed: "الرقم ده خد الفصل المجاني قبل كده.", openTrial: "افتح الفصل المجاني",
      rec2: "الباقة المقترحة ليك", sendWa: "ابعت نتيجتي واشترك على واتساب", all: "كل الباقات", print: "اطبع التقرير", begin: "مبتدئ – قبل A1", a1b: "A1 (بداية)", near: (a, b) => `${a} (قوي – قريب من ${b})`, waLevel: (r) => `${r.label} – أبدأ من ${r.start}` },
    en: { parts: ["Grammar & vocabulary", "Reading", "Listening", "Writing", "Speaking"], eyebrow: "Placement test · Einstufungstest", h: "Find out your exact German level",
      intro: "Modelled on <b>Goethe</b> and <b>telc</b> exams and adaptive to your level. At the end you get a detailed report, an AI rating of your writing and speaking, and <b>a full chapter free for 24 hours</b>.",
      dur: ["15 min", "12 min", "10 min", "15 + 3 min"], goal: "Your goal", goals: ["Moving and working in Germany", "Studying in Germany", "Exam (Goethe / telc / ÖSD)", "Family reunion / visa", "Hobby and personal growth"], pick: "Choose…",
      self: "Your own estimate", selfs: ["Complete beginner", "Studied a bit (A1–A2)", "I speak well (B1)", "Advanced (B2+)"], tip: "Use headphones for listening. Skip a question if you don't know it – don't guess.", start: "Start the test",
      g: "Choose the correct answer for each sentence.", r: "Read the text and answer the questions.", lis: "Listen and answer. You may listen <b>only twice</b>, like the real exam.", play: "Play", twoLeft: "2 plays left", oneLeft: "1 play left", none: "No plays left",
      w: "Write in German. The AI coach rates it and a trainer reviews it.", words: "words", need: "aim for about", sp: "Record your answer (up to 90 seconds). The AI coach rates your speaking.", opt: "optional", rec: "Start recording", stop: "Stop", again: "Record again", recd: "Recorded", recing: "Recording…", mic: "Microphone not available. Allow it or skip this part.", finish: "Finish the test", skip: "Skip", next: "Next",
      done: "Test complete!", prelim: "Your preliminary level", form: "Enter your details to see the <b>detailed report</b> and AI rating – and <b>unlock a free chapter for 24 hours</b>.", name: "Name", phone: "Mobile (WhatsApp)", email: "Email (optional)", show: "Show my report & unlock the chapter", preparing: "Preparing your report…",
      rep: "Your level report · Ergebnis", now: "Current level", from: "Start with book", mins: "Test time", skills: "Skills", wAuto: "Preliminary rating", spNone: "No recording – you can do it with a trainer in the intro call.", noAudio: "This browser cannot play audio.",
      byLv: "Result by level", lvl: "Level", qs: "Questions", ok: "Correct", mast: "✅ Mastered", part: "🟡 Partly", notyet: "⚪ Not yet", focus: "Focus on", strong: "Your strengths", plan: "Suggested plan",
      planL: (s) => [`Start with book <b class="de">${s}</b> and review your focus topics.`, "Do the homework after each lesson – the AI coach corrects it instantly.", "10 minutes of shadowing a day, plus a weekly speaking session.", "Level exam in Goethe/telc format, then your certificate."],
      ai: "The AI coach is rating your writing and speaking…", aiNo: "Your trainer will send you the detailed rating on WhatsApp.", trialOn: "🎁 Your free chapter is unlocked for 24 hours!", trialUsed: "This number already used the free chapter.", openTrial: "Open the free chapter",
      rec2: "Recommended package", sendWa: "Send my result & subscribe on WhatsApp", all: "All packages", print: "Print report", begin: "Beginner – below A1", a1b: "A1 (beginning)", near: (a, b) => `${a} (strong – close to ${b})`, waLevel: (r) => `${r.label} – start ${r.start}` },
    de: { parts: ["Grammatik & Wortschatz", "Lesen", "Hören", "Schreiben", "Sprechen"], eyebrow: "Einstufungstest", h: "Finde dein genaues Deutsch-Niveau heraus",
      intro: "Aufgebaut wie die Prüfungen von <b>Goethe</b> und <b>telc</b> und adaptiv. Am Ende: detaillierter Bericht, KI-Bewertung für Schreiben und Sprechen und <b>ein komplettes Kapitel 24 Stunden gratis</b>.",
      dur: ["15 Min.", "12 Min.", "10 Min.", "15 + 3 Min."], goal: "Dein Ziel", goals: ["Arbeiten und leben in Deutschland", "Studium in Deutschland", "Prüfung (Goethe / telc / ÖSD)", "Familiennachzug / Visum", "Hobby und persönliche Entwicklung"], pick: "Bitte wählen…",
      self: "Deine Selbsteinschätzung", selfs: ["Absolute:r Anfänger:in", "Etwas gelernt (A1–A2)", "Ich spreche gut (B1)", "Fortgeschritten (B2+)"], tip: "Kopfhörer für das Hören benutzen. Unbekannte Fragen auslassen – nicht raten.", start: "Test starten",
      g: "Wähle die richtige Lösung.", r: "Lies den Text und beantworte die Fragen.", lis: "Hör zu und antworte. Du darfst <b>nur zweimal</b> hören – wie in der Prüfung.", play: "Abspielen", twoLeft: "noch 2×", oneLeft: "noch 1×", none: "Keine Wiedergabe mehr",
      w: "Schreib auf Deutsch. Der KI-Coach bewertet, ein Trainer prüft nach.", words: "Wörter", need: "Ziel: etwa", sp: "Nimm deine Antwort auf (bis 90 Sekunden). Der KI-Coach bewertet dein Sprechen.", opt: "optional", rec: "Aufnahme starten", stop: "Stopp", again: "Neu aufnehmen", recd: "Aufgenommen", recing: "Aufnahme läuft…", mic: "Kein Mikrofon. Bitte erlauben oder überspringen.", finish: "Test beenden", skip: "Überspringen", next: "Weiter",
      done: "Test geschafft!", prelim: "Dein vorläufiges Niveau", form: "Gib deine Daten ein für den <b>detaillierten Bericht</b> und die KI-Bewertung – und <b>schalte ein Gratis-Kapitel für 24 Stunden frei</b>.", name: "Name", phone: "Handy (WhatsApp)", email: "E-Mail (optional)", show: "Bericht zeigen & Kapitel freischalten", preparing: "Bericht wird erstellt…",
      rep: "Dein Ergebnis", now: "Aktuelles Niveau", from: "Start mit Buch", mins: "Testdauer", skills: "Fertigkeiten", wAuto: "Vorläufige Bewertung", spNone: "Keine Aufnahme – gerne im Erstgespräch mit dem Trainer.", noAudio: "Dieser Browser spielt kein Audio ab.",
      byLv: "Ergebnis nach Niveau", lvl: "Niveau", qs: "Fragen", ok: "Richtig", mast: "✅ Sicher", part: "🟡 Teilweise", notyet: "⚪ Noch nicht", focus: "Daran arbeiten", strong: "Deine Stärken", plan: "Dein Plan",
      planL: (s) => [`Starte mit Buch <b class="de">${s}</b> und wiederhole deine Schwerpunkte.`, "Hausaufgabe nach jeder Lektion – der KI-Coach korrigiert sofort.", "Täglich 10 Minuten Shadowing und wöchentliche Sprechstunde.", "Niveau-Prüfung im Goethe-/telc-Format, dann dein Zertifikat."],
      ai: "Der KI-Coach bewertet Schreiben und Sprechen…", aiNo: "Dein Trainer schickt dir die Bewertung per WhatsApp.", trialOn: "🎁 Dein Gratis-Kapitel ist 24 Stunden freigeschaltet!", trialUsed: "Diese Nummer hat das Gratis-Kapitel schon genutzt.", openTrial: "Gratis-Kapitel öffnen",
      rec2: "Empfohlenes Paket", sendWa: "Ergebnis senden & per WhatsApp buchen", all: "Alle Pakete", print: "Bericht drucken", begin: "Anfänger:in – unter A1", a1b: "A1 (Einstieg)", near: (a, b) => `${a} (stark – nah an ${b})`, waLevel: (r) => `${r.label} – Start ${r.start}` },
  }[lang];
  const S = { goal: "", start: 1, g: [], r: [], h: [], w: "", wLevel: "", t0: Date.now() };
  const box = $("#app");
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  let timer = null;
  function clock(sec, onEnd) {
    clearInterval(timer); const end = Date.now() + sec * 1000, el = $("#clock");
    const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("low", s < 60); } if (!s) { clearInterval(timer); onEnd(); } };
    tick(); timer = setInterval(tick, 500);
  }
  function frame(step, title, sub, inner) {
    box.innerHTML = `<div class="tbar"><div class="steps">${TX.parts.map((n, i) => `<span class="${i < step ? "done" : i === step ? "on" : ""}">${i + 1}. ${n}</span>`).join("")}</div><div class="clockw">${icon("clock")} <b id="clock">–</b></div></div>
      <div class="card tcard"><div class="eyebrow">${esc(title)}</div><p class="muted mt0">${sub}</p>${inner}</div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const mc = (it, name) => `<div class="mc">${it.o.map((o, i) => `<label class="opt"><input type="radio" name="${name}" value="${i}"><span class="de">${esc(o)}</span></label>`).join("")}</div>`;
  const val = (name) => { const x = document.querySelector(`input[name="${name}"]:checked`); return x ? +x.value : -1; };
  const nextBtn = (label = TX.next) => `<button class="btn navy block" id="nx">${label} ${icon("arrow-right", "ic flipx")}</button>`;

  function intro() {
    const icons = ["book-2", "notebook", "headset", "microphone"];
    box.innerHTML = `<div class="card tcard"><div class="eyebrow">${TX.eyebrow}</div><h2 class="mt0">${TX.h}</h2><p class="muted">${TX.intro}</p>
      <div class="grid g4 parts">${[0, 1, 2, 3].map((i) => `<div class="part">${icon(icons[i])}<b>${i === 3 ? TX.parts[3] + " + " + TX.parts[4] : TX.parts[i]}</b><small class="muted">${TX.dur[i]}</small></div>`).join("")}</div>
      <label class="f">${TX.goal}</label><select class="f" id="goal"><option value="">${TX.pick}</option>${TX.goals.map((g) => `<option>${esc(g)}</option>`).join("")}</select>
      <label class="f">${TX.self}</label><select class="f" id="self">${TX.selfs.map((s, i) => `<option value="${i}"${i === 1 ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
      <p class="muted" style="font-size:14px;display:flex;gap:8px">${icon("bolt")} ${TX.tip}</p><button class="btn gold block" id="go">${TX.start} ${icon("arrow-right", "ic flipx")}</button></div>`;
    $("#go").onclick = () => { S.goal = $("#goal").value; S.start = Math.min(+$("#self").value, 2); grammar(); };
  }
  function grammar() {
    const used = Object.fromEntries(LV.map((l) => [l, shuffle(B.grammar[l].map((x, i) => i))]));
    let lvl = S.start, block = 0; const MAXB = 6;
    const ask = () => {
      const lv = LV[lvl], idx = used[lv].splice(0, 3);
      if (!idx.length || block >= MAXB) return finish();
      const items = idx.map((i) => ({ ...B.grammar[lv][i], lv }));
      frame(0, `Teil 1 · Grammatik und Wortschatz · ${block + 1}/${MAXB}`, TX.g, items.map((it, k) => `<div class="qq"><div class="de qt">${esc(it.q).replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div>${mc(it, "g" + k)}</div>`).join("") + nextBtn());
      if (!block) clock(15 * 60, finish);
      $("#nx").onclick = () => {
        let ok = 0; items.forEach((it, k) => { const v = val("g" + k), c = v === it.a; ok += c; S.g.push({ lv: it.lv, topic: it.topic, ok: c, skip: v < 0 }); });
        block++; if (ok === 3 && lvl < 3) lvl++; else if (ok <= 1 && lvl > 0) lvl--; ask();
      };
    };
    const finish = () => { let g = -1; LV.forEach((lv, i) => { const it = S.g.filter((x) => x.lv === lv); if (it.length >= 2 && it.filter((x) => x.ok).length / it.length >= 0.6) g = i; }); S.gLevel = Math.max(0, g); reading(); };
    ask();
  }
  function reading() {
    const lvls = [...new Set([S.gLevel, Math.min(3, S.gLevel + 1)])].map((i) => LV[i]); let k = 0;
    const show = () => {
      if (k >= lvls.length) return listening();
      const lv = lvls[k], tx = B.reading[lv];
      frame(1, `Teil 2 · Lesen · Text ${k + 1}/${lvls.length}`, TX.r, `<div class="text de"><b>${esc(tx.title)}</b><br>${esc(tx.text).replace(/\n/g, "<br>")}</div>` + tx.items.map((it, j) => `<div class="qq"><div class="de qt">${j + 1}. ${esc(it.q)}</div>${mc(it, "r" + j)}</div>`).join("") + nextBtn());
      if (!k) clock(12 * 60, () => { k = 99; listening(); });
      $("#nx").onclick = () => { tx.items.forEach((it, j) => { const v = val("r" + j); S.r.push({ lv, ok: v === it.a, skip: v < 0 }); }); k++; show(); };
    };
    show();
  }
  const voices = () => (speechSynthesis.getVoices() || []).filter((v) => /^de/i.test(v.lang));
  function speak(lines, rate) {
    speechSynthesis.cancel(); const vs = voices();
    const fem = vs.find((v) => /female|anna|petra|katja|helena|hedda|google deutsch/i.test(v.name)) || vs[0], mal = vs.find((v) => v !== fem && /male|markus|yannick|stefan|conrad|killian/i.test(v.name)) || vs.find((v) => v !== fem) || fem;
    lines.forEach(([who, txt]) => { const u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = rate; u.voice = who === "B" ? mal : fem; u.pitch = who === "B" && mal === fem ? 0.8 : 1; speechSynthesis.speak(u); });
  }
  function listening() {
    if (!("speechSynthesis" in window)) { S.hNoAudio = true; return writing(); }
    speechSynthesis.getVoices();
    const lvls = [...new Set([Math.max(0, S.gLevel - (S.gLevel > 1 ? 1 : 0)), S.gLevel, Math.min(3, S.gLevel + 1)])].map((i) => LV[i]).slice(-2);
    const clips = lvls.flatMap((lv) => B.listening[lv].map((c) => ({ ...c, lv }))); let k = 0;
    const show = () => {
      if (k >= clips.length) { speechSynthesis.cancel(); return writing(); }
      const c = clips[k]; let plays = 0;
      frame(2, `Teil 3 · Hören · ${k + 1}/${clips.length}`, TX.lis, `<div class="listen"><button class="btn gold" id="play">${icon("player-play")} ${TX.play}</button><span class="muted" id="pl">${TX.twoLeft}</span><span class="de muted">«${esc(c.title)}»</span></div>` + c.items.map((it, j) => `<div class="qq"><div class="de qt">${j + 1}. ${esc(it.q)}</div>${mc(it, "h" + j)}</div>`).join("") + nextBtn());
      if (!k) clock(10 * 60, () => { k = 99; speechSynthesis.cancel(); writing(); });
      $("#play").onclick = () => { if (plays >= 2) return; plays++; speak(c.lines, c.lv === "A1" ? 0.85 : c.lv === "A2" ? 0.92 : 1); $("#pl").textContent = plays >= 2 ? TX.none : TX.oneLeft; if (plays >= 2) $("#play").disabled = true; };
      $("#nx").onclick = () => { c.items.forEach((it, j) => { const v = val("h" + j); S.h.push({ lv: c.lv, ok: v === it.a, skip: v < 0 }); }); k++; show(); };
    };
    show();
  }
  const CONNECT = /\b(weil|dass|obwohl|wenn|als|damit|deshalb|trotzdem|außerdem|aber|denn|sondern|jedoch|während|nachdem|bevor|ob|zum Beispiel|meiner Meinung nach|einerseits|andererseits)\b/gi;
  function writing() {
    const lv = LV[S.gLevel], w = B.writing[lv]; S.wLevel = lv; S.wTask = w.task;
    frame(3, `Teil 4 · Schreiben (${lv})`, TX.w, `<div class="text de">${esc(w.task)}<br><small class="muted">(ca. ${w.min} Wörter)</small></div><textarea class="f de" id="wt" rows="9" spellcheck="false" placeholder="Schreiben Sie hier…"></textarea><div class="muted" id="wc" style="font-size:14px">0 ${TX.words}</div><div style="margin-top:10px">${nextBtn()}</div>`);
    $("#wt").oninput = () => { const n = ($("#wt").value.match(/\p{L}+/gu) || []).length; $("#wc").textContent = `${n} ${TX.words}` + (n < w.min ? ` (${TX.need} ${w.min})` : " ✓"); };
    clock(15 * 60, () => $("#nx").click());
    $("#nx").onclick = () => { S.w = $("#wt").value.trim(); S.wMin = w.min; speaking(); };
  }
  function speaking() {
    const lv = LV[S.gLevel]; S.spTask = B.speaking[lv];
    frame(4, `Teil 5 · Sprechen (${lv}) – ${TX.opt}`, TX.sp, `<div class="text de">${esc(B.speaking[lv])}</div><div class="listen"><button class="btn gold" id="rec">${icon("microphone")} ${TX.rec}</button><span id="rs" class="muted"></span></div><audio id="pb" controls class="hide" style="width:100%;margin:8px 0"></audio>
      <div style="margin-top:10px">${nextBtn(TX.finish)}</div><button class="btn soft sm" id="skip" style="margin-top:8px">${TX.skip}</button>`);
    clearInterval(timer); $("#clock").textContent = "1:30";
    let rec = null, chunks = [], t = 0, iv = null;
    $("#rec").onclick = async () => {
      if (rec && rec.state === "recording") { rec.stop(); return; }
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(st, MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 32000 } : {}); chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => { clearInterval(iv); st.getTracks().forEach((x) => x.stop()); S.blob = new Blob(chunks, { type: (rec.mimeType || "audio/webm").split(";")[0] }); $("#pb").src = URL.createObjectURL(S.blob); $("#pb").classList.remove("hide"); $("#rec").innerHTML = `${icon("microphone")} ${TX.again}`; $("#rs").textContent = `${TX.recd} (${t}s)`; };
        rec.start(); t = 0; $("#rec").textContent = "⏹ " + TX.stop; iv = setInterval(() => { t++; $("#rs").textContent = `${TX.recing} ${t}s`; $("#clock").textContent = `${Math.floor((90 - t) / 60)}:${String((90 - t) % 60).padStart(2, "0")}`; if (t >= 90) rec.stop(); }, 1000);
      } catch { $("#rs").textContent = TX.mic; }
    };
    $("#skip").onclick = () => { S.blob = null; contact(); };
    $("#nx").onclick = () => { if (rec && rec.state === "recording") { rec.onstop2 = true; rec.stop(); setTimeout(contact, 400); } else contact(); };
  }
  function score() {
    const pct = (arr) => (arr.length ? Math.round((arr.filter((x) => x.ok).length / arr.length) * 100) : null);
    const byLv = {}; LV.forEach((lv) => { const all = [...S.g, ...S.r, ...S.h].filter((x) => x.lv === lv); byLv[lv] = all.length ? { n: all.length, p: pct(all) } : null; });
    let lvl = -1; LV.forEach((lv, i) => { if (byLv[lv] && byLv[lv].p >= 60) lvl = i; });
    const next = lvl < 3 ? byLv[LV[lvl + 1]] : null;
    const words = (S.w.match(/\p{L}+/gu) || []).length, conns = (S.w.match(CONNECT) || []).length, sentences = Math.max(1, (S.w.match(/[.!?]+/g) || []).length);
    const wInd = Math.min(100, Math.round(Math.min(1, words / (S.wMin || 50)) * 60 + Math.min(25, conns * 5) + (words / sentences >= 7 ? 15 : 7)));
    const overall = lvl < 0 ? "A1" : LV[lvl];
    let startLv, startBook;
    if (lvl < 0) { startLv = "A1"; startBook = byLv.A1 && byLv.A1.p >= 40 ? 2 : 1; }
    else if (lvl === 3) { startLv = "B2"; startBook = byLv.B2.p >= 85 ? 4 : 3; }
    else { startLv = LV[lvl + 1]; startBook = next && next.p >= 40 ? Math.ceil(B.books[startLv] / 2) : 1; }
    const label = lvl < 0 ? (byLv.A1 && byLv.A1.p >= 40 ? TX.a1b : TX.begin) : next && next.p >= 40 ? TX.near(overall, LV[lvl + 1]) : overall;
    const weak = {}; S.g.filter((x) => !x.ok).forEach((x) => (weak[x.topic] = (weak[x.topic] || 0) + 1));
    const strong = [...new Set(S.g.filter((x) => x.ok).map((x) => x.topic))].filter((t) => !weak[t]);
    const pkg = S.goal && TX.goals.indexOf(S.goal) <= 3 && lvl < 2 ? "ziel" : "pro";
    return { overall, label, start: `${startLv}.${startBook}`, byLv, skills: { Grammatik: pct(S.g), Lesen: pct(S.r), Hören: S.hNoAudio ? null : pct(S.h), Schreiben: S.w ? wInd : 0 },
      writing: { words, conns, level: S.wLevel }, weak: Object.entries(weak).sort((a, b) => b[1] - a[1]).map((x) => x[0]), strong, pkg, minutes: Math.round((Date.now() - S.t0) / 60000) };
  }
  function contact() {
    clearInterval(timer); S.res = score(); try { localStorage.setItem("dd_level", TX.waLevel(S.res)); } catch {}
    box.innerHTML = `<div class="card tcard center"><div style="color:var(--gold)">${icon("award", "ic big-ic")}</div><h2 class="mt0">${TX.done}</h2><p class="muted">${TX.prelim}</p><div class="big de">${esc(S.res.overall)}</div><p class="muted">${TX.form}</p>
      <form id="lf" style="text-align:start;max-width:460px;margin:0 auto"><label class="f">${TX.name}</label><input class="f" name="name" required maxlength="80" autocomplete="name">
        <label class="f">${TX.phone}</label><input class="f de" name="phone" required inputmode="tel" maxlength="30" placeholder="01xxxxxxxxx" autocomplete="tel">
        <label class="f">${TX.email}</label><input class="f de" name="email" type="email" maxlength="120" autocomplete="email">
        <div id="ts" style="margin-top:10px"></div><button class="btn gold block" style="margin-top:12px">${icon("gift")} ${TX.show}</button><div class="msg" id="lm"></div></form></div>`;
    let tsGet = () => ""; DD.turnstile($("#ts")).then((f) => (tsGet = f));
    $("#lf").onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), m = $("#lm"); m.className = "msg"; m.textContent = TX.preparing;
      let key = null;
      if (S.blob && S.blob.size > 1000) { const u = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": S.blob.type || "audio/webm" }, body: S.blob }).then((r) => r.json()).catch(() => ({})); key = u.key || null; }
      const R = S.res, r = await post("/api/lead", { ...d, ts: tsGet(), goal: S.goal, level: R.overall, scores: { label: R.label, start: R.start, ...R.skills }, detail: { byLv: R.byLv, weak: R.weak, strong: R.strong, writing: R.writing, minutes: R.minutes }, writing: S.w, speaking_key: key, package: R.pkg });
      if (!r.ok) { m.className = "msg err"; m.textContent = r.error; return; }
      S.name = d.name; S.lead = r; report();
    };
  }
  async function report() {
    const R = S.res, c = await DD.config(), C = cur(c), pk = (c.packages || []).find((p) => p.id === R.pkg) || (c.packages || []).find((p) => p.highlight) || {};
    const bar = (k, v, note) => `<div class="sk"><div class="skh"><b class="de">${k}</b><span>${v == null ? "—" : v + "%"}</span></div><div class="skb"><i style="width:${v || 0}%"></i></div>${note ? `<small class="muted">${note}</small>` : ""}</div>`;
    const lvRows = LV.map((lv) => R.byLv[lv] ? `<tr><td class="de"><b>${lv}</b></td><td>${R.byLv[lv].n}</td><td>${R.byLv[lv].p}%</td><td>${R.byLv[lv].p >= 60 ? TX.mast : R.byLv[lv].p >= 40 ? TX.part : TX.notyet}</td></tr>` : "").join("");
    const msg = fill(c.wa_buy, { package: L(pk.name), price: `${fmt(pk.price_new)} ${C}`, name: S.name, level: TX.waLevel(R) });
    const trial = S.lead.trial === "active" ? `<div class="trialok"><div><b>${TX.trialOn}</b><br><span class="muted de">A1.2 · „Ich habe gute Laune!“</span></div><a class="btn gold" href="/trial/">${icon("player-play")} ${TX.openTrial}</a></div>` : `<div class="trialok used">${TX.trialUsed}</div>`;
    box.innerHTML = `<div class="card tcard"><div class="eyebrow">${TX.rep}</div>${trial}
      <div class="hero2"><div><small class="muted">${TX.now}</small><div class="big de">${esc(R.overall)}</div><b>${esc(R.label)}</b></div><div><small class="muted">${TX.from}</small><div class="big de" style="color:var(--red)">${esc(R.start)}</div><small class="muted">${TX.mins}: ${R.minutes} min</small></div></div>
      <h3>${TX.skills}</h3>${bar("Grammatik & Wortschatz", R.skills.Grammatik)}${bar("Lesen", R.skills.Lesen)}${bar("Hören", R.skills.Hören, S.hNoAudio ? TX.noAudio : "")}${bar("Schreiben", R.skills.Schreiben, `${TX.wAuto} (${R.writing.words} ${TX.words})`)}
      <div id="aiOut"><div class="aibox"><div class="h">${icon("sparkles")} <span>${TX.ai}</span></div></div></div>
      <h3>${TX.byLv}</h3><table class="tb"><tr><th>${TX.lvl}</th><th>${TX.qs}</th><th>${TX.ok}</th><th></th></tr>${lvRows}</table>
      ${R.weak.length ? `<h3>${TX.focus}</h3><div>${R.weak.slice(0, 6).map((t) => `<span class="pill de" style="background:#FDE7EA;color:var(--red);margin:3px">${esc(t)}</span>`).join("")}</div>` : ""}
      ${R.strong.length ? `<h3>${TX.strong}</h3><div>${R.strong.slice(0, 6).map((t) => `<span class="pill de" style="background:#E3F5EC;color:var(--ok);margin:3px">${esc(t)}</span>`).join("")}</div>` : ""}
      <h3>${TX.plan}</h3><ol class="muted">${TX.planL(esc(R.start)).map((x) => `<li>${x}</li>`).join("")}</ol>
      <div class="card" style="border:2px solid var(--gold);margin-top:18px"><small class="muted">${TX.rec2}</small><h3 class="de" style="margin:4px 0;text-align:start">${esc(L(pk.name))}</h3><div class="muted">${esc(L(pk.tagline))}</div>
        <div class="price"><span class="new">${fmt(pk.price_new)}</span><span class="cur">${esc(C)}</span>${pk.price_old > pk.price_new ? `<span class="old">${fmt(pk.price_old)}</span>` : ""}</div>
        <a class="btn wa block" href="${wa(salesNumber(c), msg)}" target="_blank" rel="noopener">${icon("brand-whatsapp")} ${TX.sendWa}</a>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><a class="btn navy sm" href="/account/#register">${I18N.t("make_acct")}</a><a class="btn soft sm" href="/#packages">${TX.all}</a><button class="btn soft sm" onclick="print()">${TX.print}</button></div></div></div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!c.ai || (!S.w && !S.blob)) { $("#aiOut").innerHTML = (S.w || S.blob) ? `<p class="muted">${TX.aiNo}</p>` : ""; return; }
    const a = await post("/api/ai/assess", { id: S.lead.id, token: S.lead.token, task: S.wTask, speak_task: S.spTask });
    $("#aiOut").innerHTML = a.ok && a.ai && (a.ai.writing || a.ai.speaking) ? DD.aiWriting(a.ai.writing) + DD.aiSpeaking(a.ai.speaking) : `<p class="muted">${TX.aiNo}</p>`;
  }
  intro();
})();
