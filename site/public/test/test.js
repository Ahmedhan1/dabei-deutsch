// dabei Deutsch – Einstufungstest engine (ar / en / de UI)
(() => {
  const { $, esc, fmt, wa, fill, post, salesNumber, icon, L, lang, cur } = DD;
  const B = window.BANK, LV = B.levels;
  const TX = {
    ar: { parts: ["قواعد ومفردات", "قراءة", "استماع", "كتابة", "كلام"], eyebrow: "اختبار تحديد المستوى · Einstufungstest", h: "اعرف مستواك في الألماني بالظبط",
      intro: "الاختبار مبني على شكل امتحانات <b class='de'>Goethe</b> و<b class='de'>telc</b> وبيتأقلم مع مستواك. في الآخر تاخد تقرير تفصيلي، وتقييم لكتابتك وكلامك يراجعه ترينر معتمد، و<b>تجربة مجانية لأول وحدة A1.1</b>.",
      dur: ["15 دقيقة", "12 دقيقة", "10 دقايق", "15 + 3 دقايق"], goal: "هدفك من تعلم الألماني", goals: ["السفر والشغل في ألمانيا", "الدراسة في ألمانيا", "امتحان (جوته / telc / ÖSD)", "لم الشمل / تأشيرة", "هواية وتطوير نفسي"], pick: "اختار…",
      self: "تقييمك لنفسك", selfs: ["مبتدئ تمامًا", "درست شوية (A1–A2)", "بتكلم كويس (B1)", "متقدم (B2+)"], tip: "استخدم سماعات للاستماع. سيب السؤال لو مش عارفه، متخمنش.", start: "ابدأ الاختبار",
      g: "اختار الإجابة الصح لكل جملة. الأسئلة بتبدأ سهلة وبتصعب لما تجاوب صح، وبتسهل لما تغلط.", r: "اقرا النص وجاوب على الأسئلة.", lis: "اسمع وجاوب. مسموح تسمع <b>مرتين بس</b> زي الامتحان الحقيقي. <small class=\"muted\">(الصوت هنا صوت كمبيوتر للتدريب، وفي الكورس بتسمع ألمان حقيقيين.)</small>", play: "اسمع", twoLeft: "مرتين متبقيين", oneLeft: "مرة واحدة متبقية", none: "خلصت مرات الاستماع",
      w: "اكتب بالألماني. كتابتك هتتقيّم فورًا، والترينر هيراجعها.", skipW: (n) => `إنت كاتب ${n} كلمة بس. الكتابة عليها 25 درجة من 100، ولو كملت كده هتاخد صفر أو درجة قليلة فيها. اكتب أكتر، أو دوس تاني لو متأكد.`, skipGo: "متأكد – كمّل من غير كتابة", skipS: "الكلام عليه 25 درجة من 100. لو كملت من غير تسجيل هتاخد صفر في الكلام والترينر مش هيقدر يقيّمك. سجّل إجابتك، أو دوس تاني لو متأكد.", skipSGo: "متأكد – كمّل من غير تسجيل", goalReq: "اختار هدفك من تعلم الألماني عشان التقرير يطلع مناسب ليك.", words: "كلمة", need: "المطلوب حوالي", sp: "سجّل إجابتك (لحد 90 ثانية). الترينر هيسمع كلامك ويقيّمه.", opt: "اختياري", rec: "ابدأ التسجيل", stop: "وقف", again: "سجّل تاني", recd: "تم التسجيل", recing: "بيسجّل…", mic: "مقدرناش نوصل للميكروفون. اسمح بيه أو تخطّى الجزء ده.", finish: "خلّص الاختبار", skip: "تخطي", next: "التالي",
      done: "خلصت الاختبار!", prelim: "مستواك المبدئي", form: "اكتب بياناتك عشان تشوف <b>التقرير التفصيلي</b> وتقييم كتابتك وكلامك، و<b>تقدر تجرّب أول وحدة A1.1 ببلاش</b>.", name: "الاسم", phone: "رقم الموبايل (واتساب)", email: "الإيميل (اختياري)", show: "اعرض تقريري وابدأ تجربة A1.1 المجانية", preparing: "بنجهّز التقرير…",
      rep: "تقرير مستواك · Ergebnis", now: "المستوى الحالي", from: "تبدأ من الكتاب", mins: "مدة الاختبار", skills: "المهارات", wAuto: "تقييم مبدئي", spNone: "ما سجّلتش. تقدر تعمله مع الترينر في مكالمة التعارف.", noAudio: "المتصفح ده مش بيشغّل الصوت.",
      byLv: "النتيجة حسب المستوى", lvl: "المستوى", qs: "أسئلة", ok: "صح", mast: "✅ متمكن", part: "🟡 جزئيًا", notyet: "⚪ لسه", focus: "محتاج تركز على", strong: "نقاط قوتك", plan: "خطتك المقترحة",
      planL: (s) => [`ابدأ من كتاب <b class="de">${s}</b> وراجع النقط اللي محتاج تركز عليها.`, "حل واجب كل درس، وهيتصحح فورًا والترينر بيراجعه.", "شادوينج 10 دقايق يوميًا، وسيشن كلام كل أسبوع.", "امتحان نهاية المستوى بنظام جوته وtelc، وبعدها شهادتك."],
      ai: "بنقيّم كتابتك وكلامك…", aiNo: "التقييم التفصيلي هيوصلك من الترينر على واتساب.", trialOn: "🎁 تجربة A1.1 المجانية جاهزة!", trialUsed: "الرقم ده خد الفصل المجاني قبل كده.", openTrial: "ابدأ تجربة A1.1 المجانية",
      rec2: "الباقة المقترحة ليك", sendWa: "ابعت نتيجتي واشترك على واتساب", all: "كل الباقات", print: "اطبع التقرير", begin: "مبتدئ – قبل A1", a1b: "A1 (بداية)", near: (a, b) => `${a} (قوي – قريب من ${b})`, waLevel: (r) => `${r.label} – أبدأ من ${r.start}` },
    en: { parts: ["Grammar & vocabulary", "Reading", "Listening", "Writing", "Speaking"], eyebrow: "Placement test · Einstufungstest", h: "Find out your exact German level",
      intro: "Modelled on <b>Goethe</b> and <b>telc</b> exams and adaptive to your level. At the end you get a detailed report, a rating of your writing and speaking reviewed by a certified trainer, and <b>a free trial of the first unit (A1.1)</b>.",
      dur: ["15 min", "12 min", "10 min", "15 + 3 min"], goal: "Your goal", goals: ["Moving and working in Germany", "Studying in Germany", "Exam (Goethe / telc / ÖSD)", "Family reunion / visa", "Hobby and personal growth"], pick: "Choose…",
      self: "Your own estimate", selfs: ["Complete beginner", "Studied a bit (A1–A2)", "I speak well (B1)", "Advanced (B2+)"], tip: "Use headphones for listening. Skip a question if you don't know it – don't guess.", start: "Start the test",
      g: "Choose the correct answer for each sentence. Questions start easy, get harder when you answer right and easier when you miss.", r: "Read the text and answer the questions.", lis: "Listen and answer. You may listen <b>only twice</b>, like the real exam. <small class=\"muted\">(This is a computer voice for practice; in the course you hear real Germans.)</small>", play: "Play", twoLeft: "2 plays left", oneLeft: "1 play left", none: "No plays left",
      w: "Write in German. You get instant feedback and a trainer reviews it.", skipW: (n) => `You have written only ${n} words. Writing is worth 25 of 100 points – if you continue now you will get zero or very few. Write more, or click again if you are sure.`, skipGo: "I'm sure – continue without writing", skipS: "Speaking is worth 25 of 100 points. Without a recording you get zero and the trainer cannot rate you. Record your answer, or click again if you are sure.", skipSGo: "I'm sure – continue without recording", goalReq: "Please choose your goal so the report fits you.", words: "words", need: "aim for about", sp: "Record your answer (up to 90 seconds). A trainer listens and rates your speaking.", opt: "optional", rec: "Start recording", stop: "Stop", again: "Record again", recd: "Recorded", recing: "Recording…", mic: "Microphone not available. Allow it or skip this part.", finish: "Finish the test", skip: "Skip", next: "Next",
      done: "Test complete!", prelim: "Your preliminary level", form: "Enter your details to see the <b>detailed report</b> and rating – and <b>try the first unit (A1.1) for free</b>.", name: "Name", phone: "Mobile (WhatsApp)", email: "Email (optional)", show: "Show my report & unlock the chapter", preparing: "Preparing your report…",
      rep: "Your level report · Ergebnis", now: "Current level", from: "Start with book", mins: "Test time", skills: "Skills", wAuto: "Preliminary rating", spNone: "No recording – you can do it with a trainer in the intro call.", noAudio: "This browser cannot play audio.",
      byLv: "Result by level", lvl: "Level", qs: "Questions", ok: "Correct", mast: "✅ Mastered", part: "🟡 Partly", notyet: "⚪ Not yet", focus: "Focus on", strong: "Your strengths", plan: "Suggested plan",
      planL: (s) => [`Start with book <b class="de">${s}</b> and review your focus topics.`, "Do the homework after each lesson – it's corrected instantly and your trainer reviews it.", "10 minutes of shadowing a day, plus a weekly speaking session.", "Level exam in Goethe/telc format, then your certificate."],
      ai: "Rating your writing and speaking…", aiNo: "Your trainer will send you the detailed rating on WhatsApp.", trialOn: "🎁 Your free A1.1 trial is ready!", trialUsed: "This number already used the free chapter.", openTrial: "Start the free A1.1 trial",
      rec2: "Recommended package", sendWa: "Send my result & subscribe on WhatsApp", all: "All packages", print: "Print report", begin: "Beginner – below A1", a1b: "A1 (beginning)", near: (a, b) => `${a} (strong – close to ${b})`, waLevel: (r) => `${r.label} – start ${r.start}` },
    de: { parts: ["Grammatik & Wortschatz", "Lesen", "Hören", "Schreiben", "Sprechen"], eyebrow: "Einstufungstest", h: "Finde dein genaues Deutsch-Niveau heraus",
      intro: "Aufgebaut wie die Prüfungen von <b>Goethe</b> und <b>telc</b> und adaptiv. Am Ende: detaillierter Bericht, Bewertung von Schreiben und Sprechen durch zertifizierte Trainer und <b>einen Gratis-Test der ersten Einheit (A1.1)</b>.",
      dur: ["15 Min.", "12 Min.", "10 Min.", "15 + 3 Min."], goal: "Dein Ziel", goals: ["Arbeiten und leben in Deutschland", "Studium in Deutschland", "Prüfung (Goethe / telc / ÖSD)", "Familiennachzug / Visum", "Hobby und persönliche Entwicklung"], pick: "Bitte wählen…",
      self: "Deine Selbsteinschätzung", selfs: ["Absolute:r Anfänger:in", "Etwas gelernt (A1–A2)", "Ich spreche gut (B1)", "Fortgeschritten (B2+)"], tip: "Kopfhörer für das Hören benutzen. Unbekannte Fragen auslassen – nicht raten.", start: "Test starten",
      g: "Wähle die richtige Lösung. Die Fragen beginnen leicht, werden bei richtigen Antworten schwerer und bei falschen leichter.", r: "Lies den Text und beantworte die Fragen.", lis: "Hör zu und antworte. Du darfst <b>nur zweimal</b> hören – wie in der Prüfung. <small class=\"muted\">(Computerstimme zum Üben – im Kurs hörst du echte Deutsche.)</small>", play: "Abspielen", twoLeft: "noch 2×", oneLeft: "noch 1×", none: "Keine Wiedergabe mehr",
      w: "Schreib auf Deutsch. Du bekommst sofort Feedback, ein Trainer prüft nach.", skipW: (n) => `Du hast erst ${n} Wörter geschrieben. Schreiben zählt 25 von 100 Punkten – wenn du jetzt weitermachst, bekommst du null oder sehr wenige. Schreib mehr oder klick nochmal, wenn du sicher bist.`, skipGo: "Sicher – ohne Text weiter", skipS: "Sprechen zählt 25 von 100 Punkten. Ohne Aufnahme bekommst du null und die Trainerin kann dich nicht bewerten. Nimm deine Antwort auf oder klick nochmal, wenn du sicher bist.", skipSGo: "Sicher – ohne Aufnahme weiter", goalReq: "Bitte wähle dein Ziel, damit der Bericht zu dir passt.", words: "Wörter", need: "Ziel: etwa", sp: "Nimm deine Antwort auf (bis 90 Sekunden). Ein Trainer hört zu und bewertet dein Sprechen.", opt: "optional", rec: "Aufnahme starten", stop: "Stopp", again: "Neu aufnehmen", recd: "Aufgenommen", recing: "Aufnahme läuft…", mic: "Kein Mikrofon. Bitte erlauben oder überspringen.", finish: "Test beenden", skip: "Überspringen", next: "Weiter",
      done: "Test geschafft!", prelim: "Dein vorläufiges Niveau", form: "Gib deine Daten ein für den <b>detaillierten Bericht</b> und die Bewertung – und <b>teste die erste Einheit (A1.1) gratis</b>.", name: "Name", phone: "Handy (WhatsApp)", email: "E-Mail (optional)", show: "Bericht zeigen & Kapitel freischalten", preparing: "Bericht wird erstellt…",
      rep: "Dein Ergebnis", now: "Aktuelles Niveau", from: "Start mit Buch", mins: "Testdauer", skills: "Fertigkeiten", wAuto: "Vorläufige Bewertung", spNone: "Keine Aufnahme – gerne im Erstgespräch mit dem Trainer.", noAudio: "Dieser Browser spielt kein Audio ab.",
      byLv: "Ergebnis nach Niveau", lvl: "Niveau", qs: "Fragen", ok: "Richtig", mast: "✅ Sicher", part: "🟡 Teilweise", notyet: "⚪ Noch nicht", focus: "Daran arbeiten", strong: "Deine Stärken", plan: "Dein Plan",
      planL: (s) => [`Starte mit Buch <b class="de">${s}</b> und wiederhole deine Schwerpunkte.`, "Hausaufgabe nach jeder Lektion – sofort korrigiert, dein Trainer prüft nach.", "Täglich 10 Minuten Shadowing und wöchentliche Sprechstunde.", "Niveau-Prüfung im Goethe-/telc-Format, dann dein Zertifikat."],
      ai: "Schreiben und Sprechen werden bewertet…", aiNo: "Dein Trainer schickt dir die Bewertung per WhatsApp.", trialOn: "🎁 Dein Gratis-Test A1.1 ist bereit!", trialUsed: "Diese Nummer hat das Gratis-Kapitel schon genutzt.", openTrial: "Gratis-Test A1.1 starten",
      rec2: "Empfohlenes Paket", sendWa: "Ergebnis senden & per WhatsApp buchen", all: "Alle Pakete", print: "Bericht drucken", begin: "Anfänger:in – unter A1", a1b: "A1 (Einstieg)", near: (a, b) => `${a} (stark – nah an ${b})`, waLevel: (r) => `${r.label} – Start ${r.start}` },
  }[lang];
  const S = { goal: "", start: 1, g: [], r: [], h: [], w: "", wLevel: "", t0: Date.now() };
  const box = $("#app");
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  let timer = null;
  function clock(sec, onEnd) {
    clearInterval(timer); const end = Date.now() + sec * 1000;
    const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)), el = $("#clock"); if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("low", s < 60); } if (!s) { clearInterval(timer); onEnd(); } };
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

  let intro = function () {
    const icons = ["book-2", "notebook", "headset", "microphone"];
    box.innerHTML = `<div class="card tcard"><div class="eyebrow">${TX.eyebrow}</div><h2 class="mt0">${TX.h}</h2><p class="muted">${TX.intro}</p>
      <div class="grid g4 parts">${[0, 1, 2, 3].map((i) => `<div class="part">${icon(icons[i])}<b>${i === 3 ? TX.parts[3] + " + " + TX.parts[4] : TX.parts[i]}</b><small class="muted">${TX.dur[i]}</small></div>`).join("")}</div>
      <label class="f" for="goal">${TX.goal}</label><select class="f" id="goal"><option value="">${TX.pick}</option>${TX.goals.map((g) => `<option>${esc(g)}</option>`).join("")}</select>
      <label class="f" for="self">${TX.self}</label><select class="f" id="self">${TX.selfs.map((s, i) => `<option value="${i}"${i === 1 ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
      <p class="muted" style="font-size:14px;display:flex;gap:8px">${icon("bolt")} ${TX.tip}</p><button class="btn gold block" id="go">${TX.start} ${icon("arrow-right", "ic flipx")}</button></div>`;
    $("#go").onclick = () => { if (!$("#goal").value) { $("#goal").focus(); $("#goal").style.borderColor = "var(--red)"; let m = $("#gwarn"); if (!m) { m = Object.assign(document.createElement("div"), { id: "gwarn", className: "msg err" }); $("#goal").insertAdjacentElement("afterend", m); } m.textContent = TX.goalReq; return; } S.goal = $("#goal").value; S.start = Math.max(0, Math.min(+$("#self").value, 2) - 1); /* one level below the own estimate, then adaptive (audit #20) */ grammar(); };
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
  // natural recorded voices (speak.js); the browser voice only for a sentence without a recording
  const speak = (lines, rate) => DSpeak.speak(lines, rate);
  function listening() {
    if (!window.DSpeak) { S.hNoAudio = true; return writing(); }
    const lvls = [...new Set([Math.max(0, S.gLevel - (S.gLevel > 1 ? 1 : 0)), S.gLevel, Math.min(3, S.gLevel + 1)])].map((i) => LV[i]).slice(-2);
    const clips = lvls.flatMap((lv) => B.listening[lv].map((c) => ({ ...c, lv }))); let k = 0;
    const show = () => {
      if (k >= clips.length) { DSpeak.stop(); return writing(); }
      const c = clips[k]; let plays = 0;
      frame(2, `Teil 3 · Hören · ${k + 1}/${clips.length}`, TX.lis, `<div class="listen"><button class="btn gold" id="play">${icon("player-play")} ${TX.play}</button><span class="muted" id="pl">${TX.twoLeft}</span><span class="de muted">«${esc(c.title)}»</span></div>` + c.items.map((it, j) => `<div class="qq"><div class="de qt">${j + 1}. ${esc(it.q)}</div>${mc(it, "h" + j)}</div>`).join("") + nextBtn());
      if (!k) clock(10 * 60, () => { k = 99; DSpeak.stop(); writing(); });
      $("#play").onclick = () => { if (plays >= 2) return; plays++; speak(c.lines, c.lv === "A1" ? 0.85 : c.lv === "A2" ? 0.92 : 1); $("#pl").textContent = plays >= 2 ? TX.none : TX.oneLeft; if (plays >= 2) $("#play").disabled = true; };
      $("#nx").onclick = () => { DSpeak.stop(); c.items.forEach((it, j) => { const v = val("h" + j); S.h.push({ lv: c.lv, ok: v === it.a, skip: v < 0 }); }); k++; show(); };   // the audio stops on Next (audit #58)
    };
    show();
  }
  const CONNECT = /\b(weil|dass|obwohl|wenn|als|damit|deshalb|trotzdem|außerdem|aber|denn|sondern|jedoch|während|nachdem|bevor|ob|zum Beispiel|meiner Meinung nach|einerseits|andererseits)\b/gi;
  function writing() {
    const lv = LV[S.gLevel], w = B.writing[lv]; S.wLevel = lv; S.wTask = w.task;
    frame(3, `Teil 4 · Schreiben (${lv})`, TX.w, `<div class="text de">${esc(w.task)}<br><small class="muted">(ca. ${w.min} Wörter)</small></div><textarea class="f de" id="wt" rows="9" spellcheck="false" placeholder="Schreiben Sie hier…"></textarea><div class="muted" id="wc" style="font-size:14px">0 ${TX.words}</div><div style="margin-top:10px">${nextBtn()}</div>`);
    $("#wt").oninput = () => { const n = ($("#wt").value.match(/\p{L}+/gu) || []).length; $("#wc").textContent = `${n} ${TX.words}` + (n < w.min ? ` (${TX.need} ${w.min})` : " ✓"); };
    clock(15 * 60, () => $("#nx").click());
    let warned = false;
    $("#nx").onclick = () => { const txt = $("#wt").value.trim(), n = (txt.match(/\p{L}+/gu) || []).length;
      if (n < Math.ceil(w.min / 2) && !warned) { warned = true; const m = $("#wwarn") || $("#nx").insertAdjacentElement("beforebegin", Object.assign(document.createElement("div"), { id: "wwarn", className: "msg err" })); m.textContent = TX.skipW(n); $("#nx").innerHTML = TX.skipGo; return; }
      S.w = txt; S.wMin = w.min; speaking(); };
  }
  function speaking() {
    const lv = LV[S.gLevel]; S.spTask = B.speaking[lv];
    frame(4, `Teil 5 · Sprechen (${lv}) – ${TX.opt}`, TX.sp, `<div class="text de">${esc(B.speaking[lv])}</div><div class="listen"><button class="btn gold" id="rec">${icon("microphone")} ${TX.rec}</button><span id="rs" class="muted"></span></div><audio id="pb" controls class="hide" style="width:100%;margin:8px 0"></audio>
      <div style="margin-top:10px">${nextBtn(TX.finish)}</div><button class="btn soft sm" id="skip" style="margin-top:8px">${TX.skip}</button>`);
    clearInterval(timer); $("#clock").textContent = "🎙 max 1:30";   // the recording limit, not a running clock (audit #22)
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
    let warnedS = false;
    $("#skip").onclick = () => { if (!warnedS) { warnedS = true; $("#skip").textContent = TX.skipSGo; const m = Object.assign(document.createElement("div"), { className: "msg err" }); m.textContent = TX.skipS; $("#skip").insertAdjacentElement("beforebegin", m); return; } S.blob = null; contact(); };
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
  // ---------- after the test: blurred preview → registration → trainer review ----------
  const RX = {
    ar: { done: "خلصت الاختبار! 🎉", lead: "نتيجتك وشهادتك جاهزين للمراجعة. <b>الترينر المعتمد</b> هيسمع تسجيلك ويراجع كتابتك، ويبعتلك <b>التقرير التفصيلي والشهادة</b> على حسابك وعلى واتساب خلال 24 ساعة.", why: "سجّل بياناتك عشان نطلّعلك الشهادة باسمك (زي ما هتتكتب عليها بالظبط):",
      first: "الاسم الأول", last: "اسم العائلة", phone: "رقم واتساب", email: "الإيميل", country: "الدولة", city: "المدينة", bdate: "تاريخ الميلاد", bplace: "مكان الميلاد", pw: "باسورد لحسابك (8 حروف على الأقل)", send: "ابعت للترينر وافتح حسابي", sending: "بنبعت…",
      logged: (n) => `أهلاً ${n}! اضغط عشان تبعت نتيجتك للترينر المعتمد.`, sendL: "ابعت نتيجتي للترينر", ok: "✅ وصلت للترينر المعتمد", okx: "هيراجع تسجيلك وكتابتك ويبعتلك التقرير والشهادة على حسابك وواتساب.", trial: "🎁 وكمان تقدر تجرّب أول وحدة A1.1 ببلاش.", openTrial: "ابدأ تجربة A1.1 المجانية", myAcc: "حسابي", have: "عندك حساب؟ سجّل دخول", prev: "معاينة · تتفتح بعد المراجعة" },
    en: { done: "Test complete! 🎉", lead: "Your result and certificate are ready for review. A <b>certified trainer</b> listens to your recording, checks your writing and sends you the <b>detailed report and certificate</b> in your account and on WhatsApp within 24 hours.", why: "Register so we can issue the certificate in your name (exactly as it will be printed):",
      first: "First name", last: "Last name", phone: "WhatsApp number", email: "Email", country: "Country", city: "City", bdate: "Date of birth", bplace: "Place of birth", pw: "Password for your account (min. 8)", send: "Send to trainer & open my account", sending: "Sending…",
      logged: (n) => `Hi ${n}! Send your result to the certified trainer.`, sendL: "Send my result to the trainer", ok: "✅ Sent to the certified trainer", okx: "They review your recording and writing and send the report and certificate to your account and WhatsApp.", trial: "🎁 You can also try the first unit (A1.1) for free.", openTrial: "Start the free A1.1 trial", myAcc: "My account", have: "Already registered? Log in", prev: "Preview · unlocked after review" },
    de: { done: "Test geschafft! 🎉", lead: "Ergebnis und Zertifikat sind bereit zur Prüfung. Eine <b>zertifizierte Trainerin</b> hört deine Aufnahme, prüft deinen Text und schickt dir <b>Bericht und Zertifikat</b> in dein Konto und per WhatsApp – innerhalb von 24 Stunden.", why: "Registriere dich, damit wir das Zertifikat auf deinen Namen ausstellen (genau so wird es gedruckt):",
      first: "Vorname", last: "Nachname", phone: "WhatsApp-Nummer", email: "E-Mail", country: "Land", city: "Stadt", bdate: "Geburtsdatum", bplace: "Geburtsort", pw: "Passwort (mind. 8 Zeichen)", send: "An Trainer senden & Konto öffnen", sending: "Wird gesendet…",
      logged: (n) => `Hallo ${n}! Schick dein Ergebnis an die Trainerin.`, sendL: "Ergebnis an Trainer senden", ok: "✅ An die zertifizierte Trainerin gesendet", okx: "Sie prüft Aufnahme und Text und schickt Bericht und Zertifikat in dein Konto und per WhatsApp.", trial: "🎁 Außerdem kannst du die erste Einheit (A1.1) gratis testen.", openTrial: "Gratis-Test A1.1 starten", myAcc: "Mein Konto", have: "Schon registriert? Einloggen", prev: "Vorschau · nach Prüfung freigeschaltet" },
  }[lang];
  const preview = (lv, start) => `<div class="blurwrap"><div class="blurred"><div class="hero2"><div><small class="muted">${TX.now}</small><div class="big de">${esc(lv)}</div></div><div><small class="muted">${TX.from}</small><div class="big de" style="color:var(--red)">${esc(start || lv + ".1")}</div></div></div>
    <div class="mockcert"><img src="/assets/logo.svg" alt="" style="height:30px"><b class="de">Einstufungstest · ${esc(lv)}</b><div class="de">Hören ██,██ / 25 · Lesen ██,██ / 25<br>Schreiben ██,██ / 25 · Sprechen ██,██ / 25</div><div class="de"><b>Gesamt ██ / 100</b></div></div></div><div class="lockb">${icon("lock")} ${RX.prev}</div></div>`;
  async function contact() {
    clearInterval(timer); S.res = score(); try { localStorage.setItem("dd_level", TX.waLevel(S.res)); localStorage.setItem("dd_test_done", "1"); } catch {}
    const me = await fetch("/api/me").then((r) => r.json()).catch(() => ({}));
    const formHtml = me.ok ? `<p class="center">${RX.logged(esc(me.user.first_name || me.user.name))}</p><button class="btn gold block" id="sendL">${RX.sendL} ${icon("arrow-right", "ic flipx")}</button>`
      : `<p>${RX.why}</p><form method="post" action="#" id="rf" class="regf"><div class="g2f"><div><label class="f">${RX.first}</label><input class="f" name="first_name" required maxlength="50" autocomplete="given-name"></div><div><label class="f">${RX.last}</label><input class="f" name="last_name" required maxlength="50" autocomplete="family-name"></div>
        <div><label class="f">${RX.phone}</label><input class="f de" name="phone" required inputmode="tel" maxlength="30" placeholder="01xxxxxxxxx" autocomplete="tel"></div><div><label class="f">${RX.email}</label><input class="f de" name="email" type="email" required maxlength="120" autocomplete="email"></div>
        <div><label class="f">${RX.country}</label><input class="f" name="country" required maxlength="60" value="${lang === "ar" ? "مصر" : lang === "de" ? "Ägypten" : "Egypt"}" autocomplete="country-name"></div><div><label class="f">${RX.city}</label><input class="f" name="city" required maxlength="60" autocomplete="address-level2"></div>
        <div><label class="f">${RX.bdate}</label><input class="f" name="birth_date" type="date" required max="${new Date().toISOString().slice(0, 10)}"></div><div><label class="f">${RX.bplace}</label><input class="f" name="birth_place" maxlength="60"></div></div>
        <label class="f">${RX.pw}</label><input class="f" name="password" type="password" required minlength="8" autocomplete="new-password"><div id="ts" style="margin-top:10px"></div><button class="btn gold block" style="margin-top:12px">${RX.send}</button><p class="muted" style="font-size:14px"><a href="/account/?next=/test/">${RX.have}</a></p></form>`;
    box.innerHTML = `<div class="card tcard"><div class="center"><h2 class="mt0">${RX.done}</h2><p class="muted">${RX.lead}</p></div>${preview(S.res.overall, S.res.start)}${formHtml}<div class="msg" id="lm"></div></div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const submit = async () => {
      const m = $("#lm"); m.className = "msg"; m.textContent = RX.sending; let key = null;
      if (S.blob && S.blob.size > 1000) { const u = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": S.blob.type || "audio/webm" }, body: S.blob }).then((r) => r.json()).catch(() => ({})); key = u.key || null; }
      const R = S.res, r = await post("/api/placement", { goal: S.goal, level: R.overall, scores: { label: R.label, start: R.start, ...R.skills }, detail: { byLv: R.byLv, weak: R.weak, strong: R.strong, writing: R.writing, minutes: R.minutes }, writing: S.w, speaking_key: key, package: R.pkg, task: S.wTask, speak_task: S.spTask });
      if (!r.ok) { m.className = "msg err"; m.textContent = r.error || "✗"; return; }
      box.innerHTML = `<div class="card tcard center"><h2 class="mt0">${RX.ok}</h2><p class="muted">${RX.okx}</p>${r.trial === "active" ? `<div class="trialok"><b>${RX.trial}</b><a class="btn gold" href="/trial/">${icon("player-play")} ${RX.openTrial}</a></div>` : ""}<a class="btn navy" href="/app/#placement">${icon("user-check")} ${RX.myAcc}</a></div>`;
    };
    if (me.ok) $("#sendL").onclick = submit;
    else {
      let tsGet = () => ""; DD.turnstile($("#ts")).then((f) => (tsGet = f));
      $("#rf").onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const m = $("#lm"); m.className = "msg"; m.textContent = RX.sending;
        const reg = await post("/api/auth/register", { ...d, ts: tsGet() }); if (!reg.ok) { m.className = "msg err"; m.textContent = reg.error; return; } await submit(); };
    }
  }
  // skip link on the intro screen
  const _intro = intro;
  // a signed-in student whose last result is still being reviewed: say so before the test starts (audit #87)
  fetch("/api/me").then((r) => r.json()).then((me) => { const pl = me && me.ok && me.placement; if (!pl || pl.review !== "pending") return; const g = document.querySelector("#go"); if (!g) return;
    g.insertAdjacentHTML("beforebegin", `<div class="msg" id="plPend" style="background:#FFFBEA;border:1px solid #F5D77A;border-radius:10px;padding:10px;margin-bottom:10px">⏳ ${{ ar: "نتيجتك اللي فاتت لسه عند الترينر للمراجعة. التقرير والشهادة هيظهروا في حسابك أول ما تتراجع.", en: "Your last result is still being reviewed by the trainer. The report and certificate appear in your account once it is reviewed.", de: "Dein letztes Ergebnis wird noch geprüft. Bericht und Zertifikat erscheinen danach in deinem Konto." }[lang]} <a href="/app/#placement">→</a></div>`); g.disabled = true; }).catch(() => {});
  intro = function () { _intro(); const c = document.querySelector("#go"); if (c) c.insertAdjacentHTML("afterend", `<a class="btn soft block" style="margin-top:8px" href="/" id="skipT">${{ ar: "تخطّى دلوقتي – هعمله بعدين", en: "Skip for now – I'll do it later", de: "Jetzt überspringen – später machen" }[lang]}</a>`); $("#skipT").onclick = () => { try { localStorage.setItem("dd_test_skip", String(Date.now())); } catch {} }; };
  intro();
})();
