// Learning area of the student app: learning path, long reading texts (tap a word), exam-style writing,
// Goethe/telc exam training with periodic tests, and series/cartoons with words and questions.
// All content is static (public/learn/*.json, written by hand, built by tools/learn_build.py).
// Progress is kept in this browser (localStorage "dd_learn").
window.DDLearn = (ctx) => {
  const { V, lang, esc, icon, api, top, booksTo, C } = ctx;
  const LV = ["A1", "A2", "B1", "B2"];
  const L = {
    ar: { learn: "مسار التعلّم", read: "القراءة", write: "الكتابة", prep: "تدريب الامتحان", fun: "مسلسلات وكرتون", learnX: "كل اللي تعمله في المستوى ده بالترتيب – ابدأ من أول خطوة مش خالصة.", today: "النهارده", todayX: "الخطوة الجاية في مسارك", go: "ابدأ", done: "خلصان", open: "افتح", min: "دقيقة", words: "كلمة", qs: "سؤال", back: "رجوع", tap: "دوس على أي كلمة تشوف معناها وتصريفها.", listen: "اسمع النص", slow: "أبطأ", stop: "وقف", check: "صحّح", again: "حاول تاني", result: (a, b) => `${a} من ${b} صح`, questions: "أسئلة على النص", save: "☆ احفظ الكلمة", saved: "★ اتحفظت", myWords: "كلماتي من القراءة", none: "مفيش", say: "انطق", step: "خطوة", books: "الكتاب والفصل", booksX: "كمّل من الكتاب التفاعلي (Kursbuch) بالصوت والحلول.", kompass: "بوصلة القواعد", kompassX: "اتعلّم القاعدة اللي عليها الدور بفيديو وشرح.", readX: "نصوص طويلة بصور: دوس على كلمة تشوف ترجمتها، وبعدين جاوب على الأسئلة.", writeX: "مواضيع زي الامتحان بالظبط، مع تعبيرات جاهزة، قائمة مراجعة، ونموذج إجابة.", funX: "مسلسلات وكرتون وفيديوهات ألماني جوه المنصة، مع أهم الكلمات وأسئلة.", testX: "اختبار قصير كل فترة يوريك وصلت لفين.", prepX: "شكل امتحان جوته و telc، نصايح لكل جزء، ونماذج امتحانات رسمية.", tests: "اختبارات دورية", task: "المطلوب", points: "لازم تكتب عن", red: "تعبيرات تساعدك (دوس عشان تضيفها)", checklist: "قبل ما تبعت", model: "نموذج إجابة", showModel: "اعرض نموذج الإجابة", send: "ابعت للتصحيح", sending: "بيتصحح…", wc: "كلمة", target: "المطلوب", timer: "تايمر", ownText: "اكتب هنا…", noAi: "التصحيح مش متاح دلوقتي – قارن بنموذج الإجابة أو ابعته للترينر في الواجبات.", steps: "الطريقة", exam: "الامتحان", parts: "أجزاء الامتحان", official: "نماذج امتحانات رسمية (ببلاش)", kb: "امتحان تجريبي في الكتاب (بالصوت والحل)", tips: "نصايح عامة", telc: "telc", start: "ابدأ الاختبار", watchT: "وانت بتتفرج", wordsT: "أهم الكلمات والجمل", qT: "أسئلة", all: "الكل", more: "المزيد من المصدر", how: "إزاي تستفيد", lvl: "مستوى", progress: "التقدّم في المستوى", mark: "علّم إنك خلصته" },
    en: { learn: "Learning path", read: "Reading", write: "Writing", prep: "Exam training", fun: "Series & cartoons", learnX: "Everything for this level in order – start with the first step that isn't done.", today: "Today", todayX: "Your next step", go: "Start", done: "Done", open: "Open", min: "min", words: "words", qs: "questions", back: "Back", tap: "Tap any word to see its meaning and forms.", listen: "Listen to the text", slow: "Slower", stop: "Stop", check: "Check", again: "Try again", result: (a, b) => `${a} of ${b} correct`, questions: "Questions on the text", save: "☆ Save word", saved: "★ Saved", myWords: "My words from reading", none: "none", say: "Say it", step: "Step", books: "Book & chapter", booksX: "Continue in the interactive Kursbuch with audio and answer keys.", kompass: "Grammar Compass", kompassX: "Learn the next grammar topic with a video and explanation.", readX: "Long texts with pictures: tap a word for its translation, then answer the questions.", writeX: "Exactly like the exam, with ready phrases, a checklist and a model answer.", funX: "Series, cartoons and German videos inside the platform, with key words and questions.", testX: "A short test every few weeks shows how far you've come.", prepX: "Goethe and telc exam formats, tips for every part and official model tests.", tests: "Periodic tests", task: "Task", points: "Write about", red: "Useful phrases (tap to add)", checklist: "Before you send", model: "Model answer", showModel: "Show model answer", send: "Send for correction", sending: "Correcting…", wc: "words", target: "target", timer: "Timer", ownText: "Write here…", noAi: "Correction is not available right now – compare with the model answer or send it to your trainer as homework.", steps: "How it works", exam: "Exam", parts: "Exam parts", official: "Official model tests (free)", kb: "Practice test in the book (with audio and key)", tips: "General tips", telc: "telc", start: "Start the test", watchT: "While watching", wordsT: "Key words and phrases", qT: "Questions", all: "All", more: "More from the source", how: "How to use it", lvl: "Level", progress: "Progress in this level", mark: "Mark as done" },
    de: { learn: "Mein Lernweg", read: "Lesen", write: "Schreiben", prep: "Prüfungstraining", fun: "Serien & Cartoons", learnX: "Alles für dein Niveau in der richtigen Reihenfolge – fang mit dem ersten offenen Schritt an.", today: "Heute", todayX: "Dein nächster Schritt", go: "Los", done: "Erledigt", open: "Öffnen", min: "Min.", words: "Wörter", qs: "Fragen", back: "Zurück", tap: "Tippe auf ein Wort: Bedeutung und Formen.", listen: "Text anhören", slow: "Langsamer", stop: "Stopp", check: "Prüfen", again: "Nochmal", result: (a, b) => `${a} von ${b} richtig`, questions: "Fragen zum Text", save: "☆ Wort merken", saved: "★ Gemerkt", myWords: "Meine Wörter aus den Texten", none: "keine", say: "Aussprechen", step: "Schritt", books: "Buch & Kapitel", booksX: "Weiter im interaktiven Kursbuch mit Audio und Lösungen.", kompass: "Grammatik-Kompass", kompassX: "Das nächste Grammatikthema mit Video und Erklärung.", readX: "Lange Texte mit Bildern: Wort antippen, Übersetzung sehen, dann Fragen beantworten.", writeX: "Wie in der Prüfung, mit Redemitteln, Checkliste und Musterlösung.", funX: "Serien, Cartoons und Videos auf Deutsch direkt hier, mit Wörtern und Fragen.", testX: "Alle paar Wochen ein kurzer Test: Wo stehst du?", prepX: "Prüfungsformate von Goethe und telc, Tipps zu jedem Teil und offizielle Modellsätze.", tests: "Zwischentests", task: "Aufgabe", points: "Inhaltspunkte", red: "Redemittel (antippen zum Einfügen)", checklist: "Vor dem Abschicken", model: "Musterlösung", showModel: "Musterlösung zeigen", send: "Korrigieren lassen", sending: "Wird korrigiert…", wc: "Wörter", target: "Ziel", timer: "Timer", ownText: "Hier schreiben…", noAi: "Die Korrektur ist gerade nicht verfügbar – vergleiche mit der Musterlösung oder schick den Text als Hausaufgabe an deinen Trainer.", steps: "So geht's", exam: "Prüfung", parts: "Prüfungsteile", official: "Offizielle Modellsätze (kostenlos)", kb: "Übungstest im Buch (mit Audio und Lösungen)", tips: "Allgemeine Tipps", telc: "telc", start: "Test starten", watchT: "Beim Sehen", wordsT: "Wichtige Wörter und Sätze", qT: "Fragen", all: "Alle", more: "Mehr bei der Quelle", how: "So lernst du damit", lvl: "Niveau", progress: "Fortschritt im Niveau", mark: "Als erledigt markieren" },
  }[lang];
  const tx = (o) => (o ? o[lang] || o.en || "" : "");
  const txa = (o) => (o ? (lang === "de" ? o.en : o[lang] || o.en) : "");   // explanations exist in ar/en
  // --- progress (this browser)
  const P = (() => { try { return JSON.parse(localStorage.getItem("dd_learn") || "{}"); } catch { return {}; } })();
  const save = () => { try { localStorage.setItem("dd_learn", JSON.stringify(P)); } catch {} };
  const mark = (k, id, v = 1) => { (P[k] = P[k] || {})[id] = v; save(); };
  const got = (k, id) => P[k] && P[k][id] != null;
  // --- data
  const cache = {};
  const data = (n) => cache[n] || (cache[n] = fetch("/learn/" + n + ".json").then((r) => r.json()));
  const myLv = (lv) => (LV.includes(lv) ? lv : LV.includes(String(ctx.level || "").slice(0, 2).toUpperCase()) ? String(ctx.level).slice(0, 2).toUpperCase() : "A1");
  const lvBar = (lv, view) => `<div class="card" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px" role="group" aria-label="${L.lvl}">${LV.map((l) => `<button type="button" class="btn sm ${l === lv ? "gold" : "soft"}" data-lv="${l}" data-view="${view}" aria-pressed="${l === lv}">${l}</button>`).join("")}</div>`;
  const shuffle = (a, seed) => { const r = a.map((x, i) => [x, i]); let s = seed; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7);
  const speak = (t, rate = 0.9) => { if (window.DSpeak && DSpeak.ok) DSpeak.speak([["A", t]], rate); };
  const css = () => { document.getElementById("wsheet")?.remove(); if (document.getElementById("learnCss")) return; const s = document.createElement("style"); s.id = "learnCss"; s.textContent = `
    .lw{display:flex;gap:12px;align-items:flex-start}.lw .n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#E9ECF4;color:var(--navy2)}.lw.ok .n{background:var(--ok,#2F9E6A);color:#fff}.lw.cur .n{background:var(--gold);color:#0F1626}
    .lw .b{flex:1;min-width:0}.lw h3{margin:4px 0}.lw .it{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.lw .it a,.lw .it button{font-size:13px}
    .rd{font:400 19px/1.95 var(--fl);direction:ltr;text-align:left}.rd p{margin:0 0 14px}.rd w{cursor:pointer;border-radius:4px;padding:0 1px}.rd w:hover,.rd w.on{background:#FFE9A8}.rd w.sv{border-bottom:2px solid var(--gold)}
    .rdimg{width:100%;aspect-ratio:9/4;object-fit:cover;border-radius:14px;display:block;margin-bottom:14px;background:#EEF2F8}
    .wsheet{position:fixed;inset:auto 0 0 0;z-index:200;background:#fff;border-top:3px solid var(--gold);box-shadow:0 -10px 30px #0002;padding:16px 18px 20px;max-height:60vh;overflow:auto}
    @media(min-width:901px){.wsheet{inset:auto 24px 24px auto;width:380px;border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:16px}}
    .wsheet .lm{font:800 24px var(--fl);direction:ltr;text-align:left}.wsheet .gr{color:var(--muted);direction:ltr;text-align:left;font-family:var(--fl);font-size:14px}
    .qz .o{display:block;width:100%;text-align:left;direction:ltr;font-family:var(--fl);margin:6px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:#fff;cursor:pointer}.qz .o.sel{border-color:var(--navy2);background:#F1F4FB}.qz .o.ok{border-color:#2F9E6A;background:#F1FBF5}.qz .o.no{border-color:#D33;background:#FFF3F2}
    .qz .x{display:none;font-size:14px;margin-top:4px}.qz.done .x{display:block}.qz .qn{font:600 17px var(--fl);direction:ltr;text-align:left}
    .wt textarea{width:100%;min-height:220px;font:400 17px/1.7 var(--fl);direction:ltr;text-align:left;border:1.5px solid var(--line);border-radius:12px;padding:12px}
    .chip{display:inline-block;border:1px solid var(--line);background:#F6F8FC;border-radius:999px;padding:5px 10px;margin:3px;cursor:pointer;font-family:var(--fl);direction:ltr;font-size:14px}
    .tcard{cursor:pointer;padding:0;overflow:hidden}.tcard img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#111}.tcard .b{padding:12px 14px}
    .ytbox{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#111}`; document.head.appendChild(s); };
  const bar = (p) => `<div style="height:10px;background:#E9ECF4;border-radius:10px;overflow:hidden"><i style="display:block;height:100%;width:${p}%;background:var(--gold)"></i></div>`;

  // --- multiple-choice quiz block: items [{q, o:[…], a, x}] ; returns html + wire(onDone)
  const quiz = (id, items) => {
    const html = `<div id="qz-${id}">` + items.map((q, i) => {
      const opts = q.t === "rf" ? [["Richtig", 0], ["Falsch", 1]] : shuffle(q.o, hash(id + i)).map(([o, k]) => [o, k]);
      return `<div class="qz card" data-a="${q.a}" style="margin-bottom:10px"><div class="qn">${i + 1}. ${esc(q.q)}</div>${opts.map(([o, k]) => `<button type="button" class="o" data-k="${k}">${esc(o)}</button>`).join("")}${q.x ? `<div class="x muted">💡 ${esc(txa(q.x))}</div>` : ""}</div>`;
    }).join("") + `<button type="button" class="btn gold" data-qcheck="${id}">${L.check}</button> <b class="qres" style="margin-inline-start:10px"></b></div>`;
    return html;
  };
  const wireQuiz = (id, onDone) => {
    const box = document.getElementById("qz-" + id); if (!box) return;
    box.addEventListener("click", (e) => {
      const o = e.target.closest(".o"); if (o && !o.closest(".qz").classList.contains("done")) { o.parentElement.querySelectorAll(".o").forEach((b) => b.classList.remove("sel")); o.classList.add("sel"); return; }
      const c = e.target.closest("[data-qcheck]"); if (!c) return;
      if (c.dataset.again) { box.querySelectorAll(".qz").forEach((q) => { q.classList.remove("done"); q.querySelectorAll(".o").forEach((b) => b.classList.remove("sel", "ok", "no")); }); c.textContent = L.check; delete c.dataset.again; box.querySelector(".qres").textContent = ""; return; }
      let ok = 0; const qs = [...box.querySelectorAll(".qz")];
      qs.forEach((q) => { q.classList.add("done"); const a = q.dataset.a, s = q.querySelector(".o.sel"); q.querySelectorAll(".o").forEach((b) => { if (b.dataset.k === a) b.classList.add("ok"); }); if (s && s.dataset.k === a) ok++; else if (s) s.classList.add("no"); });
      box.querySelector(".qres").textContent = "✓ " + L.result(ok, qs.length); c.textContent = L.again; c.dataset.again = "1";
      onDone && onDone(Math.round((ok / qs.length) * 100));
    });
  };

  // --- learning path for one level
  async function plan(lv) {
    const [R, W, F, E] = await Promise.all([data("reading"), data("writing"), data("fun"), data("exams")]);
    const rd = R.texts.filter((t) => t.lv === lv), wr = W.tasks.filter((t) => t.lv === lv), fn = F.items.filter((t) => t.lv === lv), ts = (E.tests[lv] || []);
    const steps = [
      { k: "books", ic: "book-2", t: L.books, x: L.booksX, items: [], link: booksTo("/"), ext: true },
      { k: "kompass", ic: "language", t: L.kompass, x: L.kompassX, items: [], link: booksTo("/kompass/" + lv.toLowerCase()), ext: true },
      { k: "read", ic: "cards", t: L.read, x: L.readX, items: rd.map((t) => ({ id: t.id, t: t.title, done: got("read", t.id), go: ["read", lv, t.id] })) },
      { k: "fun", ic: "movie", t: L.fun, x: L.funX, items: fn.map((t) => ({ id: t.id, t: t.t, done: got("fun", t.id), go: ["fun", lv, t.id] })) },
      { k: "write", ic: "notebook", t: L.write, x: L.writeX, items: wr.map((t) => ({ id: t.id, t: t.exam, done: got("write", t.id), go: ["write", lv, t.id] })) },
      { k: "test", ic: "target", t: L.tests, x: L.testX, items: ts.map((t) => ({ id: t.id, t: t.t, done: got("test", t.id), go: ["prep", lv, t.id] })) },
      { k: "prep", ic: "shield-check", t: L.prep, x: L.prepX, items: [], go: ["prep", lv] },
    ];
    const all = steps.flatMap((s) => s.items), done = all.filter((i) => i.done).length;
    // next step: alternate reading → video → writing → test, first one not done
    const order = ["read", "fun", "write", "test"], next = (() => { for (let r = 0; r < 8; r++) for (const k of order) { const s = steps.find((x) => x.k === k), it = s.items[r]; if (it && !it.done) return { ...it, k, ic: s.ic, st: s.t }; } return null; })();
    return { steps, pct: all.length ? Math.round((done / all.length) * 100) : 0, next };
  }
  // buttons with data-lgo='["view", level, id]' are opened by the app (one click handler for every page, see app.js)
  const goBtn = (g, label, cls = "gold") => `<button type="button" class="btn ${cls} sm" data-lgo='${esc(JSON.stringify(g))}'>${label}</button>`;
  const onLv = (e) => { const b = e.target.closest("[data-lv]"); if (!b) return false; views[b.dataset.view](b.dataset.lv); return true; };

  const views = {
    async learn(lv) {
      css(); lv = myLv(lv); const p = await plan(lv);
      V.innerHTML = top(L.learn + ` <span class="de">${lv}</span>`) + `<p class="muted">${L.learnX}</p>` + lvBar(lv, "learn") +
        `<div class="card" style="margin-bottom:14px"><b>${L.progress}: ${p.pct}%</b>${bar(p.pct)}${p.next ? `<p style="margin:12px 0 6px"><b>${icon("rocket")} ${L.todayX}:</b> ${esc(p.next.st)} – <span class="de">${esc(p.next.t)}</span></p>${goBtn(p.next.go, L.go + " →")}` : ""}</div>` +
        p.steps.map((s, i) => { const d = s.items.length && s.items.every((x) => x.done), cur = !d && s.items.some((x) => !x.done) && p.next && p.next.k === s.k;
          return `<div class="card lw${d ? " ok" : ""}${cur ? " cur" : ""}" style="margin-bottom:10px"><div class="n">${d ? "✓" : i + 1}</div><div class="b"><h3>${icon(s.ic)} ${s.t}</h3><p class="muted mt0" style="margin-bottom:0">${s.x}</p>
          <div class="it">${s.link ? `<a class="btn navy sm" target="_blank" rel="noopener" href="${esc(s.link)}">${L.open} ↗</a>` : ""}${s.go ? goBtn(s.go, L.open, "navy") : ""}${s.items.map((it) => goBtn(it.go, (it.done ? "✓ " : "") + esc(it.t), it.done ? "soft" : "soft")).join("")}</div></div></div>`; }).join("");
      V.onclick = (e) => onLv(e);
    },
    async read(lv, id) {
      css(); lv = myLv(lv); const R = await data("reading");
      if (!id) {
        const T = R.texts.filter((t) => t.lv === lv);
        V.innerHTML = top(L.read) + `<p class="muted">${L.readX}</p>` + lvBar(lv, "read") + `<div class="grid g2">` + T.map((t) => `<div class="card tcard" data-lgo='${esc(JSON.stringify(["read", lv, t.id]))}'><img src="/learn/img/${esc(t.img)}" alt="" loading="lazy" style="background:#EEF2F8"><div class="b"><h3 class="mt0 de">${esc(t.title)}</h3><p class="muted mt0">${esc(lang === "de" ? "" : t[lang] || t.en)}</p><span class="pill">${t.words} ${L.words}</span> <span class="pill">${t.min} ${L.min}</span> <span class="pill">${t.q.length} ${L.qs}</span>${got("read", t.id) ? ` <span class="pill" style="background:#E8F7EE">✓ ${P.read[t.id]}%</span>` : ""}</div></div>`).join("") + `</div>` + myWords(R);
        V.onclick = (e) => onLv(e); return;
      }
      const t = R.texts.find((x) => x.id === id); if (!t) return views.read(lv);
      const W = /[A-Za-zÄÖÜäöüßé]+(?:-[A-Za-zÄÖÜäöüßé0-9]+)*/g, sv = P.words || {};
      const wrap = (p) => esc(p).replace(W, (w) => { const k = R.forms[w] ?? R.forms[w.toLowerCase()]; return k == null ? w : `<w data-k="${k}"${sv[R.lex[k][0]] ? ' class="sv"' : ""}>${w}</w>`; });
      V.innerHTML = top(`<span class="de">${esc(t.title)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["read", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="card" style="max-width:860px"><img class="rdimg" src="/learn/img/${esc(t.img)}" alt="${esc(t.title)}"><p class="muted mt0">${esc(lang === "de" ? "" : t[lang] || t.en)} · <span class="pill de">${t.lv}</span> <span class="pill">${t.words} ${L.words}</span></p>
        <p class="small" style="background:#FFF8E1;border-radius:10px;padding:8px 12px">👆 ${L.tap}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px"><button type="button" class="btn navy sm" id="rdPlay">🔊 ${L.listen}</button><button type="button" class="btn soft sm" id="rdSlow">🐢 ${L.slow}</button><button type="button" class="btn soft sm" id="rdStop">■ ${L.stop}</button></div>
        <div class="rd" lang="de">${t.paras.map((p) => `<p>${wrap(p)}</p>`).join("")}</div></div>
        <h3>${icon("checklist")} ${L.questions}</h3><div style="max-width:860px">${quiz(t.id, t.q)}</div>`;
      wireQuiz(t.id, (s) => mark("read", t.id, Math.max(s, (P.read || {})[t.id] || 0)));
      const all = t.paras.join(" ");
      $("#rdPlay").onclick = () => speak(all, 0.95); $("#rdSlow").onclick = () => speak(all, 0.7); $("#rdStop").onclick = () => window.speechSynthesis && speechSynthesis.cancel();
      V.onclick = (e) => { const w = e.target.closest("w"); if (w) sheet(R, +w.dataset.k, w); };
    },
    async write(lv, id) {
      css(); lv = myLv(lv); const Wd = await data("writing");
      if (!id) {
        const T = Wd.tasks.filter((t) => t.lv === lv);
        V.innerHTML = top(L.write) + `<p class="muted">${L.writeX}</p>` + lvBar(lv, "write") +
          `<div class="card" style="margin-bottom:14px"><b>${L.steps}</b><ol style="margin:8px 0 0">${Wd.steps.map((s) => `<li>${esc(tx(s))}</li>`).join("")}</ol></div>` +
          T.map((t) => `<div class="card" style="margin-bottom:10px"><span class="pill de">${esc(t.exam)}</span> <span class="pill">${t.words[0]}–${t.words[1]} ${L.wc}</span> <span class="pill">${t.min} ${L.min}</span>${got("write", t.id) ? ' <span class="pill" style="background:#E8F7EE">✓</span>' : ""}<p class="de" style="margin:10px 0 6px;direction:ltr;text-align:left">${esc(t.t)}</p>${lang === "de" ? "" : `<p class="muted mt0">${esc(t.ar && lang === "ar" ? t.ar : "")}</p>`}${goBtn(["write", lv, t.id], L.open + " →")}</div>`).join("");
        V.onclick = (e) => onLv(e); return;
      }
      const t = Wd.tasks.find((x) => x.id === id); if (!t) return views.write(lv);
      const key = "dd_wr_" + t.id; let txt = ""; try { txt = localStorage.getItem(key) || ""; } catch {}
      V.innerHTML = top(`<span class="de">${esc(t.exam)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["write", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="grid g2 wt"><div><div class="card"><h3 class="mt0">${L.task}</h3><div class="task">${esc(t.t)}</div>${lang === "ar" ? `<p class="muted">${esc(t.ar)}</p>` : ""}<b>${L.points}:</b><ul class="de" style="direction:ltr;text-align:left">${t.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="card" style="margin-top:12px"><h3 class="mt0">${L.red}</h3>${t.red.map((r) => `<span class="chip" data-red="${esc(r)}">${esc(r)}</span>`).join("")}</div>
        <div class="card" style="margin-top:12px"><h3 class="mt0">${L.checklist}</h3>${t.check.map((c, i) => `<label style="display:flex;gap:8px;align-items:center;direction:ltr;text-align:left;font-family:var(--fl);margin:4px 0"><input type="checkbox"> ${esc(c)}</label>`).join("")}</div></div>
        <div><div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b><span id="wc">0</span> ${L.wc} <span class="muted">(${L.target}: ${t.words[0]}–${t.words[1]})</span></b><button type="button" class="btn soft sm" id="wtT">⏱ ${L.timer} ${t.min}:00</button></div>
        <textarea id="wtx" lang="de" spellcheck="false" placeholder="${L.ownText}">${esc(txt)}</textarea>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn gold" id="wtS">${L.send}</button><button type="button" class="btn soft" id="wtM">${L.showModel}</button></div><div id="wtR"></div>
        <div id="wtMod" style="display:none" class="card"><h3 class="mt0">${L.model}</h3><div class="text" style="white-space:pre-wrap">${esc(t.model)}</div></div></div></div></div>`;
      const ta = $("#wtx"), wc = () => { $("#wc").textContent = (ta.value.match(/[A-Za-zÄÖÜäöüß0-9-]+/g) || []).length; try { localStorage.setItem(key, ta.value); } catch {} };
      ta.oninput = wc; wc();
      let tm = null; $("#wtT").onclick = (e) => { if (tm) { clearInterval(tm); tm = null; e.target.textContent = `⏱ ${L.timer} ${t.min}:00`; return; } let s = t.min * 60; tm = setInterval(() => { s--; e.target.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (s <= 0) { clearInterval(tm); tm = null; e.target.textContent = "⏱ 0:00 ✓"; } }, 1000); };
      $("#wtM").onclick = () => { $("#wtMod").style.display = "block"; mark("write", t.id); };
      $("#wtS").onclick = async (e) => {
        if (ta.value.trim().length < 20) { ta.focus(); return; }
        if (!C.ai) { $("#wtR").innerHTML = `<p class="muted">${L.noAi}</p>`; return; }
        e.target.disabled = true; e.target.textContent = L.sending;
        const r = await DD.post("/api/ai/homework", { task: t.t + " " + t.points.join(" "), level: t.lv, text: ta.value }).catch(() => ({}));
        e.target.disabled = false; e.target.textContent = L.send;
        $("#wtR").innerHTML = r.ok && r.ai && r.ai.writing ? DD.aiWriting(r.ai.writing) : `<p class="msg err">${esc(r.error || L.noAi)}</p>`; mark("write", t.id);
      };
      V.onclick = (e) => { const c = e.target.closest("[data-red]"); if (!c) return; const s = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, s) + (s && !/\s$/.test(ta.value.slice(0, s)) ? " " : "") + c.dataset.red + " " + ta.value.slice(s); wc(); ta.focus(); };
    },
    async prep(lv, testId) {
      css(); lv = myLv(lv); const E = await data("exams"), X = E.levels[lv];
      if (testId) {
        const t = (E.tests[lv] || []).find((x) => x.id === testId); if (!t) return views.prep(lv);
        V.innerHTML = top(`<span class="de">${esc(t.t)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["prep", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
          `<div style="max-width:860px">${quiz(t.id, t.items.map(([q, o, a]) => ({ t: "mc", q, o, a })))}</div>`;
        wireQuiz(t.id, (s) => mark("test", t.id, Math.max(s, (P.test || {})[t.id] || 0)));
        V.onclick = null; return;
      }
      V.innerHTML = top(L.prep + ` <span class="de">${lv}</span>`) + `<p class="muted">${L.prepX}</p>` + lvBar(lv, "prep") +
        `<div class="card" style="margin-bottom:14px"><h3 class="mt0 de">${esc(X.exam)}</h3><p class="muted mt0">${esc(tx(X.x))}</p><p class="small muted" style="margin:0">${esc(tx(E.note))}</p></div>` +
        `<h3>${icon("checklist")} ${L.parts}</h3><div class="grid g2">` + X.parts.map((p) => `<div class="card"><h3 class="mt0"><span class="de">${esc(p.m)}</span> <span class="pill">${p.min} ${L.min}</span></h3><ul class="de" style="direction:ltr;text-align:left;padding-inline-start:18px;margin:0 0 8px">${p.teile.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p style="margin:0;background:#FFF8E1;border-radius:10px;padding:8px 10px">💡 ${esc(tx(p.tip))}</p></div>`).join("") + `</div>` +
        (X.telc ? `<div class="card" style="margin-top:12px"><b class="de">telc</b>: ${esc(tx(X.telc))}</div>` : "") +
        `<h3>${icon("target")} ${L.tests}</h3><div class="grid g2">` + (E.tests[lv] || []).map((t) => `<div class="card"><h3 class="mt0 de">${esc(t.t)}</h3><p class="muted mt0">${t.items.length} ${L.qs}${got("test", t.id) ? ` · ✓ ${P.test[t.id]}%` : ""}</p>${goBtn(["prep", lv, t.id], L.start + " →")}</div>`).join("") + `</div>` +
        `<h3>${icon("world")} ${L.official}</h3><div class="card rel">${X.official.map((o) => `<a href="${esc(o.u)}" target="_blank" rel="noopener" class="de" style="display:block;margin:6px 0">${esc(o.t)} ↗</a>`).join("")}</div>` +
        (X.kb ? `<div class="card" style="margin-top:12px"><h3 class="mt0">${icon("book-2")} ${L.kb}</h3><p class="de mt0">${esc(X.kb.t)}</p><a class="btn navy sm" target="_blank" rel="noopener" href="${esc(booksTo("/band" + X.kb.band + "/"))}">${L.open} ↗</a></div>` : "") +
        `<h3>${icon("sparkles")} ${L.tips}</h3><div class="card"><ul style="margin:0">${E.general.map((g) => `<li>${esc(tx(g))}</li>`).join("")}</ul></div>`;
      V.onclick = (e) => onLv(e);
    },
    async fun(lv, id) {
      css(); const F = await data("fun"), S = Object.fromEntries(F.series.map((s) => [s.id, s]));
      if (!id) {
        lv = LV.includes(lv) ? lv : "";
        const T = F.items.filter((t) => !lv || t.lv === lv);
        V.innerHTML = top(L.fun) + `<p class="muted">${L.funX}</p>` +
          `<div class="card" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">${["", ...LV].map((l) => `<button type="button" class="btn sm ${l === lv ? "gold" : "soft"}" data-lv="${l}" data-view="fun">${l || L.all}</button>`).join("")}</div>` +
          `<div class="card" style="margin-bottom:14px"><b>${L.how}:</b> ${esc(tx(F.how))}</div>` +
          F.series.map((s) => { const its = T.filter((t) => t.s === s.id); if (!its.length) return "";
            return `<h3>${icon("movie")} <span class="de">${esc(s.name)}</span> <span class="muted" style="font-weight:400">· ${esc(tx(s.kind))} · ${esc(s.by)}</span></h3><p class="muted mt0">${esc(tx(s.x))}</p><div class="grid g2" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">` +
              its.map((t) => `<div class="card tcard" data-lgo='${esc(JSON.stringify(["fun", lv, t.id]))}'><img src="https://i.ytimg.com/vi/${esc(t.yt)}/mqdefault.jpg" alt="" loading="lazy"><div class="b"><b class="de">${esc(t.t)}</b><br><span class="pill de">${t.lv}</span> <span class="pill">${esc(t.len)}</span>${got("fun", t.id) ? ' <span class="pill" style="background:#E8F7EE">✓</span>' : ""}</div></div>`).join("") + `</div>`; }).join("");
        V.onclick = (e) => onLv(e); return;
      }
      const t = F.items.find((x) => x.id === id); if (!t) return views.fun(lv); const s = S[t.s];
      V.innerHTML = top(`<span class="de">${esc(s.name)} · ${esc(t.t)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["fun", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="grid g2"><div><iframe class="ytbox" src="https://www.youtube-nocookie.com/embed/${esc(t.yt)}?rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de" title="${esc(t.t)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
        <p class="muted small">${esc(s.by)} · <a href="${esc(s.more)}" target="_blank" rel="noopener">${L.more} ↗</a></p>
        <div class="card"><h3 class="mt0">👀 ${L.watchT}</h3><p class="mt0">${esc(tx(t.task))}</p></div></div>
        <div><div class="card"><h3 class="mt0">${L.wordsT}</h3><table class="tb" style="width:100%">${t.words.map(([de, ar, en]) => `<tr><td class="de" style="direction:ltr;text-align:left"><b>${esc(de)}</b> <button type="button" class="btn soft sm" data-say="${esc(de)}" aria-label="${L.say}" style="padding:2px 8px">🔊</button></td><td>${esc(lang === "ar" ? ar : en)}</td></tr>`).join("")}</table></div>
        <h3>${L.qT}</h3>${quiz(t.id, t.q.map(([q, o, a]) => ({ t: "mc", q, o, a })))}</div></div>`;
      wireQuiz(t.id, () => mark("fun", t.id));
      V.onclick = (e) => { const b = e.target.closest("[data-say]"); if (b) speak(b.dataset.say, 0.85); };
    },
  };
  const $ = (q) => V.querySelector(q) || document.querySelector(q);
  // word sheet: lemma, grammar, Arabic/English, listen, save
  function sheet(R, k, el) {
    document.querySelectorAll(".rd w.on").forEach((x) => x.classList.remove("on")); el.classList.add("on");
    const [lemma, gram, ar, en] = R.lex[k], sv = (P.words || {})[lemma];
    let s = document.getElementById("wsheet"); if (!s) { s = document.createElement("div"); s.id = "wsheet"; s.className = "wsheet"; s.setAttribute("role", "dialog"); document.body.appendChild(s); }
    s.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><div class="lm">${esc(lemma)}</div><div class="gr">${esc(gram)}</div></div><button type="button" class="btn soft sm" id="wsX" aria-label="✕">✕</button></div>
      ${lang !== "en" ? `<p style="font-size:19px;margin:10px 0 4px" dir="rtl">${esc(ar)}</p>` : ""}<p class="de" style="margin:4px 0 10px;direction:ltr;text-align:left;color:var(--navy2)">${esc(en)}</p>
      <p class="small muted de" style="direction:ltr;text-align:left;margin:0 0 10px">„${esc(el.textContent)}“</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn navy sm" id="wsS">🔊 ${L.say}</button><button type="button" class="btn ${sv ? "soft" : "gold"} sm" id="wsV">${sv ? L.saved : L.save}</button></div>`;
    s.querySelector("#wsX").onclick = () => { s.remove(); el.classList.remove("on"); };
    s.querySelector("#wsS").onclick = () => speak(el.textContent === lemma ? lemma : el.textContent + ". " + lemma, 0.8);
    s.querySelector("#wsV").onclick = (e) => { P.words = P.words || {}; if (P.words[lemma]) delete P.words[lemma]; else P.words[lemma] = [gram, ar, en]; save(); e.target.textContent = P.words[lemma] ? L.saved : L.save; document.querySelectorAll(".rd w").forEach((w) => { if (R.lex[+w.dataset.k][0] === lemma) w.classList.toggle("sv", !!P.words[lemma]); }); };
  }
  function myWords() {
    const W = Object.entries(P.words || {}); if (!W.length) return "";
    return `<details class="card" style="margin-top:14px"><summary><b>★ ${L.myWords} (${W.length})</b></summary><table class="tb" style="width:100%;margin-top:8px">${W.map(([l, [g, ar, en]]) => `<tr><td class="de" style="direction:ltr;text-align:left"><b>${esc(l)}</b><br><small class="muted">${esc(g)}</small></td><td>${esc(lang === "ar" ? ar : en)}</td></tr>`).join("")}</table></details>`;
  }
  // card for the home page: next step of the learning path
  async function todayCard(lv) {
    lv = myLv(lv); const p = await plan(lv);
    return `<div class="card" id="todayC" style="border:2px solid var(--gold);background:linear-gradient(135deg,#FFF9E6,#fff)"><h3 class="mt0">${icon("rocket")} ${L.today}: ${L.todayX}</h3>${p.next ? `<p class="mt0"><b>${esc(p.next.st)}</b> – <span class="de">${esc(p.next.t)}</span></p>` : ""}<div style="margin:8px 0 10px">${bar(p.pct)}<small class="muted">${L.progress} ${lv}: ${p.pct}%</small></div>${p.next ? goBtn(p.next.go, L.go + " →") + " " : ""}<button type="button" class="btn soft sm" data-go="learn">${L.learn}</button></div>`;
  }
  return { views, labels: L, todayCard };
};
