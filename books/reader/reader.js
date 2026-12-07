/* dabei Deutsch reader layer – loaded by every book page (index.html is served by the books Worker, which adds this file).
   Works on top of app.js (no change to the book data in KV):
   - explanation language: English (always the default), Arabic or German – switch EN / ع / DE in the header.
     Texts come from /bandN/dabei.json (licence only). A grammar point without its own translation shows the
     Grammar Compass text of its topic in that language, so every book works in all three languages.
   - native-speaker videos at every grammar rule, played inside the page with German subtitles, speed,
     A–B loop and record & compare (shadowing). The admin can change the videos in the platform.
   - Weiter / Zurück bar under every chapter tab: next tab, next chapter, next book
   - Grammatik-Kompass link on every grammar box (the level's grammar in exam order, with every chapter that uses it)
   - my word bank: ☆ on every word, review with spaced repetition (listen, speak), export for Anki;
     synced per licence across all books and devices (/api/words)
   Everything is optional: if the extra file is missing the book works exactly as before. */
(function () {
  "use strict";
  var B = window.BOOK; if (!B || !B.chapters) return;
  var NO = B.book.no, LEVEL = String(B.book.code || "").slice(0, 2).toUpperCase();
  // reading order of the whole course (A1 → A2 → B1 → B2)
  var ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 21, 22, 23, 24, 25, 26, 27, 12, 13, 14, 15, 16];
  var LANGS = ["en", "ar", "de"], LKEY = "dabei-explain", X = null, lang = "en";
  try { var st = localStorage.getItem(LKEY); if (LANGS.indexOf(st) >= 0) lang = st; } catch (e) {}
  var qs = new URLSearchParams(location.search); if (LANGS.indexOf(qs.get("lang")) >= 0) { lang = qs.get("lang"); try { localStorage.setItem(LKEY, lang); } catch (e) {} }
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // a way out of every book page: back to the library and back to the learning platform (always visible)
  (function homeBar() {
    var h = location.hostname, main = /^books\./.test(h) ? "https://" + h.slice(6) + "/app/" : "https://dabeideutsch.com/app/";
    var L = { en: ["Library", "My course"], ar: ["المكتبة", "رجوع للمنصة"], de: ["Bibliothek", "Mein Kurs"] }[lang] || ["Library", "My course"];
    var n = document.createElement("nav"); n.className = "dabei-home"; n.setAttribute("aria-label", "dabei Deutsch");
    n.innerHTML = '<a href="/">📚 ' + L[0] + '</a><a href="' + main + '">← ' + L[1] + "</a>";
    var css = document.createElement("style");
    css.textContent = ".dabei-home{position:fixed;z-index:9990;bottom:14px;inset-inline-start:14px;display:flex;gap:6px;font:600 14px/1 system-ui,sans-serif}" +
      ".dabei-home a{background:#14213D;color:#fff;text-decoration:none;padding:10px 14px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);min-height:44px;display:flex;align-items:center}" +
      ".dabei-home a:focus-visible{outline:3px solid #F5B700;outline-offset:2px}@media print{.dabei-home{display:none}}";
    document.head.appendChild(css);
    (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); })).then(function () { document.body.appendChild(n); });
  })();
  // free trial: the server sends only the open chapters (BOOK.trial = {open, total, locked}); a reminder bar on every visit
  var SUB = (/^books\./.test(location.hostname) ? "https://" + location.hostname.slice(6) : "https://dabeideutsch.com") + "/app/#shop";
  var TT = { ar: ["تجربة مجانية: أول %o فصول من %t مفتوحين", "اشترك عشان تكمّل", "الفصول الباقية مقفولة في التجربة المجانية. اشترك وكمّل الكتاب كله وكل المستويات."],
    en: ["Free trial: first %o of %t chapters open", "Subscribe to continue", "The other chapters are locked in the free trial. Subscribe to read the whole book and every level."],
    de: ["Kostenloser Test: die ersten %o von %t Kapiteln", "Abonnieren und weiterlernen", "Die anderen Kapitel sind im Test gesperrt. Mit einem Abo liest du das ganze Buch und alle Niveaus."] }[lang] || [];
  (function trialBar() {
    var B0 = window.BOOK; if (!B0 || !B0.trial) return;
    var n = document.createElement("div"); n.className = "dabei-trial"; n.setAttribute("role", "note");
    n.innerHTML = "<span>🎁 " + TT[0].replace("%o", B0.trial.open).replace("%t", B0.trial.total) + '</span><a href="' + SUB + '">' + TT[1] + " →</a>";
    var css = document.createElement("style");
    css.textContent = ".dabei-trial{position:sticky;top:0;z-index:9991;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;background:#FFF4CC;border-bottom:2px solid #F5B700;padding:8px 12px;font:600 14px/1.3 system-ui,sans-serif;color:#14213D}" +
      ".dabei-trial a{background:#F5B700;color:#14213D;border-radius:999px;padding:8px 14px;text-decoration:none;font-weight:800;min-height:40px;display:inline-flex;align-items:center}" +
      ".dabei-locked{margin:18px auto;max-width:760px;border:2px dashed #F5B700;border-radius:14px;padding:16px;background:#FFFBEA;font:15px/1.5 system-ui,sans-serif;color:#14213D}.dabei-locked li{opacity:.7}" +
      ".dabei-locked a{display:inline-block;margin-top:8px;background:#14213D;color:#fff;border-radius:999px;padding:10px 16px;text-decoration:none;font-weight:700}";
    document.head.appendChild(css);
    (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); })).then(function () {
      document.body.insertBefore(n, document.body.firstChild);
      // the locked chapters under the chapter cards of the book home, with the subscribe step
      var lockBox = function () {
        var cards = document.querySelector(".chapter-cards"); if (!cards || document.querySelector(".dabei-locked")) return;
        var box = document.createElement("div"); box.className = "dabei-locked";
        box.innerHTML = "<b>🔒 " + TT[2] + "</b><ul>" + B0.trial.locked.map(function (c) { return '<li lang="de">Kapitel ' + esc(c.kap) + ": " + esc(c.title_de) + "</li>"; }).join("") + '</ul><a href="' + SUB + '">' + TT[1] + " →</a>";
        cards.parentNode.insertBefore(box, cards.nextSibling);
      };
      lockBox(); new MutationObserver(lockBox).observe(document.body, { childList: true, subtree: true });
    });
  })();
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var T = {
    en: { next: "Next", back: "Back", nextCh: "Next chapter", prevCh: "Previous chapter", nextBook: "Next book", lib: "Library", done: "Book finished – well done!", yg: "Hear it in real videos (YouGlish)", kompass: "Grammar Compass: this topic step by step", expl: "Explanations",
      fb: "Short explanation of the topic (Grammar Compass)", vids: "Native speakers explain it", vidSame: "Video for this topic: see above", speed: "Speed", back5: "5 s back", a: "Set start of the sentence (A)", b: "Set end of the sentence (B)", loop: "Repeat A–B", rec: "Record yourself", stop: "Stop", me: "My voice", cmp: "Compare", noMic: "Microphone not available", recNote: "Mark a sentence with A and B, then record: the sentence plays and you speak along. Compare plays the original and then you.", cc: "German subtitles are switched on. Video on YouTube by", recOn: "Recording …" },
    ar: { next: "التالي", back: "السابق", nextCh: "الفصل اللي بعده", prevCh: "الفصل اللي قبله", nextBook: "الكتاب اللي بعده", lib: "المكتبة", done: "خلّصت الكتاب – برافو!", yg: "اسمعها في فيديوهات حقيقية (YouGlish)", kompass: "بوصلة القواعد: الموضوع ده خطوة بخطوة", expl: "لغة الشرح",
      fb: "شرح مختصر للموضوع (من بوصلة القواعد)", vids: "مدرسين ألمان بيشرحوها", vidSame: "فيديو الموضوع ده موجود فوق", speed: "السرعة", back5: "ارجع ٥ ثواني", a: "بداية الجملة (A)", b: "نهاية الجملة (B)", loop: "كرّر من A لـ B", rec: "سجّل صوتك", stop: "وقّف", me: "صوتي", cmp: "قارن", noMic: "الميكروفون مش متاح", recNote: "علّم جملة بـ A و B وبعدين سجّل: الجملة هتشتغل وانت تتكلم معاها. «قارن» بيشغّل الأصل وبعده صوتك.", cc: "الترجمة الألماني شغالة. الفيديو على يوتيوب من قناة", recOn: "بيسجّل …" },
    de: { next: "Weiter", back: "Zurück", nextCh: "Nächstes Kapitel", prevCh: "Voriges Kapitel", nextBook: "Nächstes Buch", lib: "Bibliothek", done: "Buch geschafft – super!", yg: "In echten Videos hören (YouGlish)", kompass: "Grammatik-Kompass: dieses Thema Schritt für Schritt", expl: "Erklärungen",
      fb: "Kurze Erklärung des Themas (Grammatik-Kompass)", vids: "Muttersprachler erklären es", vidSame: "Video zu diesem Thema: siehe oben", speed: "Tempo", back5: "5 s zurück", a: "Satzanfang setzen (A)", b: "Satzende setzen (B)", loop: "A–B wiederholen", rec: "Dich aufnehmen", stop: "Stopp", me: "Meine Stimme", cmp: "Vergleichen", noMic: "Mikrofon nicht verfügbar", recNote: "Markiere einen Satz mit A und B und nimm dich auf: Der Satz läuft und du sprichst mit. „Vergleichen“ spielt erst das Original, dann dich.", cc: "Deutsche Untertitel sind an. Video auf YouTube von", recOn: "Aufnahme läuft …" }
  };
  var t = function (k) { return (T[lang] || T.en)[k]; };
  var TABS = ["start", "video", "words", "grammar", "practice", "speak"], TABN = { start: "Start", video: "Video & Transkript", words: "Wortschatz", grammar: "Grammatik", practice: "Übungen", speak: "Sprechen" };

  // ---------- explanation language (data swap, then the page is drawn again) ----------
  function topicOf(ch, g) { return X && X.k && X.k[ch.kap + ":" + g.id]; }
  function apply() {
    var A = X && lang !== "en" ? X[lang] || {} : null, KX = (X && X.kx) || {};
    document.documentElement.classList.toggle("dabei-ar", lang === "ar");
    document.documentElement.classList.toggle("dabei-de", lang === "de");
    B.chapters.forEach(function (ch) {
      var k = ch.kap;
      if (ch._en === undefined) ch._en = ch.title_en;
      ch.title_en = !A ? ch._en : (A.t && A.t[k]) || (lang === "de" ? "" : ch._en);
      (ch.outcomes || []).forEach(function (o, i) { if (o._en === undefined) o._en = o.en; o.en = !A ? o._en : (A.o && A.o[k + ":" + i]) || (lang === "de" ? "" : o._en); });
      (ch.grammar || []).forEach(function (g) {
        if (!g._en) g._en = { title_en: g.title_en, explanation: g.explanation, pitfall: g.pitfall };
        var a = A && A.g && A.g[k + ":" + g.id], tp = A && !a && KX[topicOf(ch, g)];
        g._fb = !!(tp && tp["x_" + lang]);
        if (a) { g.title_en = lang === "de" ? (a.t && a.t !== g.title_de ? a.t : "") : a.t || g._en.title_en; g.explanation = a.x || g._en.explanation; g.pitfall = a.p || g._en.pitfall; }
        else if (g._fb) { g.title_en = lang === "de" ? "" : tp[lang] || g._en.title_en; g.explanation = tp["x_" + lang]; g.pitfall = tp["tip_" + lang] || ""; }
        else { g.title_en = g._en.title_en; g.explanation = g._en.explanation; g.pitfall = g._en.pitfall; }
      });
      (ch.vocabulary || []).forEach(function (v) {
        if (v._en === undefined) v._en = v.en;
        var a = A && A.v && (A.v[k + ":" + v.id] || A.v[v.de + "|" + v._en]);
        v.en = a || v._en;
      });
    });
  }
  function redraw() { stopVideo(); apply(); if (window.__eg && window.__eg.route) try { window.__eg.route(); } catch (e) {} }
  function setLang(l) { lang = l; try { localStorage.setItem(LKEY, l); } catch (e) {} redraw(); wBadge(); var k = $("#dabeiKb"); if (k) { k.remove(); kbButton(); } }
  fetch("/band" + NO + "/dabei.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    X = j || {}; apply(); switcher(); kbButton(); if (lang !== "en") redraw(); else decorate();
  }).catch(function () { X = {}; switcher(); });

  function switcher() {
    var nav = $(".topnav"); if (!nav || $("#dabeiLang")) return;
    var d = document.createElement("div"); d.id = "dabeiLang"; d.className = "dabei-lang"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Explanations · لغة الشرح · Erklärungen");
    d.innerHTML = '<button type="button" data-l="en" title="English">EN</button><button type="button" data-l="ar" title="العربي">ع</button><button type="button" data-l="de" title="Alles auf Deutsch">DE</button>';
    nav.appendChild(d);
    var mark = function () { $$("button", d).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.l === lang)); }); };
    $$("button", d).forEach(function (b) { b.onclick = function () { setLang(b.dataset.l); mark(); }; });
    mark();
  }

  // ---------- native-speaker videos with shadowing tools ----------
  var YTP = null, cur = null;
  function ytReady() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    return YTP || (YTP = new Promise(function (res) {
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { try { if (prev) prev(); } catch (e) {} res(); };
      if (!document.getElementById("ytapi")) { var s = document.createElement("script"); s.id = "ytapi"; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s); }
      var iv = setInterval(function () { if (window.YT && window.YT.Player) { clearInterval(iv); res(); } }, 300);
    }));
  }
  function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function stopVideo() {
    if (!cur) return;
    clearInterval(cur.iv); try { if (cur.rec && cur.rec.state === "recording") cur.rec.stop(); } catch (e) {}
    try { if (cur.stream) cur.stream.getTracks().forEach(function (x) { x.stop(); }); } catch (e) {}
    try { cur.p.destroy(); } catch (e) {}
    if (cur.box && document.body.contains(cur.box)) { var tl = $(".dv-tools", cur.box); if (tl) tl.hidden = true; poster(cur.box, cur.v); }
    cur = null;
  }
  function poster(box, v) {
    var stg = $(".dv-stage", box);
    stg.innerHTML = '<button type="button" class="dv-poster" style="background-image:url(https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg)" aria-label="▶ ' + esc(v.t) + '"><span aria-hidden="true">▶</span><em lang="de">' + esc(v.t) + "</em></button>";
    $(".dv-poster", stg).onclick = function () { play(box, v); };
    $(".dv-by", box).textContent = v.c || "";
  }
  function play(box, v) {
    stopVideo();
    var stg = $(".dv-stage", box), id = "dv" + Math.random().toString(36).slice(2, 9);
    stg.innerHTML = '<div class="dv-frame"><div id="' + id + '"></div></div>';
    var c = cur = { box: box, v: v, a: null, b: null, loop: false, blob: null, url: null };
    ytReady().then(function () {
      if (cur !== c) return;
      c.p = new window.YT.Player(id, { videoId: v.id,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, cc_load_policy: 1, cc_lang_pref: "de", hl: "de", modestbranding: 1, origin: location.origin },
        events: { onReady: function () { try { c.p.loadModule && c.p.loadModule("captions"); c.p.setOption && c.p.setOption("captions", "track", { languageCode: "de" }); } catch (e) {} } } });
      c.iv = setInterval(function () {
        if (!c.p || !c.p.getCurrentTime) return;
        var tm = c.p.getCurrentTime();
        if (c.loop && c.a != null && c.b != null && tm >= c.b) c.p.seekTo(c.a, true);
        if (c.until != null && tm >= c.until) { c.until = null; c.p.pauseVideo(); if (c.after) { var f = c.after; c.after = null; f(); } }
      }, 150);
      var tl = $(".dv-tools", box); tl.hidden = false; status(c);
    });
  }
  function status(c, msg) {
    var s = $(".dv-st", c.box); if (!s) return;
    s.textContent = msg || ((c.a != null ? "A " + mmss(c.a) : "") + (c.b != null ? " – B " + mmss(c.b) : "") + (c.loop ? " 🔁" : ""));
    $$(".dv-sp button", c.box).forEach(function (b) { b.setAttribute("aria-pressed", String(c.p && c.p.getPlaybackRate && +b.dataset.r === c.p.getPlaybackRate())); });
    var lb = $("[data-act=loop]", c.box); if (lb) lb.setAttribute("aria-pressed", String(!!c.loop));
    $$("[data-act=me],[data-act=cmp]", c.box).forEach(function (b) { b.disabled = !c.blob; });
  }
  function tool(c, act, btn) {
    var p = c.p; if (!p || !p.getCurrentTime) return;
    var tm = p.getCurrentTime();
    if (act === "rate") { p.setPlaybackRate(+btn.dataset.r); setTimeout(function () { status(c); }, 200); return; }
    if (act === "back") { p.seekTo(Math.max(0, tm - 5), true); return; }
    if (act === "a") { c.a = tm; if (c.b != null && c.b <= c.a) c.b = null; }
    if (act === "b") { if (c.a == null || tm > c.a + 0.3) { c.b = tm; c.loop = c.a != null; } }
    if (act === "loop") { c.loop = !c.loop && c.a != null && c.b != null; if (c.loop) { p.seekTo(c.a, true); p.playVideo(); } }
    if (act === "rec") return record(c, btn);
    if (act === "me" && c.url) { new Audio(c.url).play(); return; }
    if (act === "cmp" && c.url) {
      var mine = function () { new Audio(c.url).play(); };
      if (c.a != null && c.b != null) { c.loop = false; p.seekTo(c.a, true); p.playVideo(); c.until = c.b; c.after = mine; } else mine();
    }
    status(c);
  }
  function record(c, btn) {
    if (c.rec && c.rec.state === "recording") { c.rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { status(c, t("noMic")); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (cur !== c) { stream.getTracks().forEach(function (x) { x.stop(); }); return; }
      c.stream = stream; var parts = [], r = c.rec = new MediaRecorder(stream);
      r.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      r.onstop = function () {
        stream.getTracks().forEach(function (x) { x.stop(); }); c.stream = null;
        if (c.url) URL.revokeObjectURL(c.url);
        c.blob = new Blob(parts, { type: r.mimeType || "audio/webm" }); c.url = URL.createObjectURL(c.blob);
        btn.textContent = "" + t("rec"); btn.classList.remove("on"); status(c);
      };
      r.start(); btn.textContent = "■ " + t("stop"); btn.classList.add("on"); status(c, t("recOn"));
      if (c.a != null && c.b != null) { c.loop = false; c.p.seekTo(c.a, true); c.p.playVideo(); c.until = c.b + 0.6; c.after = function () { if (r.state === "recording") r.stop(); }; }
      else c.p.pauseVideo();
    }).catch(function () { status(c, t("noMic")); });
  }
  function videoBox(list, topic) {
    var d = document.createElement("div"); d.className = "dabei-vid"; d.dataset.topic = topic;
    d.innerHTML = '<div class="dv-h"><b>' + esc(t("vids")) + "</b>" + (list.length > 1 ? '<span class="dv-tabs" role="tablist">' + list.map(function (v, i) { return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i ? "false" : "true") + '">' + (i + 1) + " · " + esc(v.c) + (v.d ? " · " + esc(v.d) : "") + "</button>"; }).join("") + "</span>" : "") + "</div>" +
      '<div class="dv-stage"></div>' +
      '<div class="dv-tools" hidden><span class="dv-sp" role="group" aria-label="' + esc(t("speed")) + '">' + [0.5, 0.75, 1, 1.25].map(function (r) { return '<button type="button" data-act="rate" data-r="' + r + '">' + r + "×</button>"; }).join("") + "</span>" +
      '<button type="button" data-act="back" title="' + esc(t("back5")) + '">⟲ 5s</button><button type="button" data-act="a" title="' + esc(t("a")) + '">A</button><button type="button" data-act="b" title="' + esc(t("b")) + '">B</button><button type="button" data-act="loop" title="' + esc(t("loop")) + '">🔁</button>' +
      '<button type="button" data-act="rec" class="dv-rec">' + esc(t("rec")) + '</button><button type="button" data-act="me" disabled>▶ ' + esc(t("me")) + '</button><button type="button" data-act="cmp" disabled>⇄ ' + esc(t("cmp")) + '</button><span class="dv-st" role="status" aria-live="polite"></span>' +
      '<p class="dv-help">' + esc(t("recNote")) + "</p></div>" +
      '<p class="dv-cc">CC · ' + esc(t("cc")) + ' <span class="dv-by"></span></p>';
    var sel = 0;
    poster(d, list[0]);
    $$(".dv-tabs button", d).forEach(function (b) { b.onclick = function () { sel = +b.dataset.i; $$(".dv-tabs button", d).forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); }); if (cur && cur.box === d) stopVideo(); poster(d, list[sel]); }; });
    $$(".dv-tools button", d).forEach(function (b) { b.onclick = function () { if (cur && cur.box === d) tool(cur, b.dataset.act, b); }; });
    return d;
  }

  // ---------- decorations after every drawing of the page ----------
  function here() { var m = (location.hash || "").match(/^#k(\d+)\/?(\w+)?/); if (!m) return null; var ch = B.chapters.filter(function (c) { return String(c.kap) === m[1]; })[0]; if (!ch) return null;
    var tab = ({ grammatik: "grammar", wortschatz: "words", uebungen: "practice", sprechen: "speak", transkript: "video" })[(m[2] || "").toLowerCase()] || m[2] || "start"; if (TABS.indexOf(tab) < 0) tab = "start"; return { ch: ch, tab: tab }; }
  function bookHref(no) { return "/band" + no + "/"; }
  // audit #37 / #66: the fixed headings of the book pages follow the chosen language (German stays next to it,
  // because it is the language being learned); the English-only "Editorial introduction" / "Format" labels too
  var UIL = {
    "Editorial introduction": { en: "About this video", ar: "عن الفيديو ده", de: "Über dieses Video" },
    "Format:": { en: "Format:", ar: "الشكل:", de: "Format:" },
    "Original video dialogue": { en: "Original video dialogue", ar: "حوار الفيديو الأصلي", de: "Originaldialog aus dem Video" },
    "Sprech-Mission": { en: "Sprech-Mission · Speaking mission", ar: "Sprech-Mission · مهمة الكلام", de: "Sprech-Mission" },
    "Vorbereitung": { en: "Vorbereitung · Preparation", ar: "Vorbereitung · التحضير", de: "Vorbereitung" },
    "Satzanfänge": { en: "Satzanfänge · Sentence starters", ar: "Satzanfänge · بدايات جمل", de: "Satzanfänge" },
    "Checkliste": { en: "Checkliste · Checklist", ar: "Checkliste · قائمة المراجعة", de: "Checkliste" },
    "Aus dem Video": { en: "Aus dem Video · From the video", ar: "Aus dem Video · من الفيديو", de: "Aus dem Video" },
    "Neu geschrieben": { en: "Neu geschrieben · New examples", ar: "Neu geschrieben · أمثلة جديدة", de: "Neu geschrieben" },
    "Weitere Beispiele": { en: "Weitere Beispiele · More examples", ar: "Weitere Beispiele · أمثلة أكتر", de: "Weitere Beispiele" },
    "Im Video:": { en: "Im Video · In the video:", ar: "Im Video · في الفيديو:", de: "Im Video:" },
    "Hören & nachsprechen:": { en: "Hören & nachsprechen · Listen and repeat:", ar: "Hören & nachsprechen · اسمع وكرّر:", de: "Hören & nachsprechen:" }
  };
  function uiLabels() {
    $$(".tag, .mission h3, .mission h4, .notice > b, .card > b, p > b").forEach(function (e) {
      if (e.dataset.dl) return; var k = e.textContent.trim(), m = UIL[k]; if (!m) return;
      e.dataset.dl = "1"; e.textContent = m[lang] || m.en;
    });
  }
  function decorate() {
    try { uiLabels(); } catch (e) {}
    var h = here(), body = $("#tabBody");
    if (!h || !body) return;
    var ch = h.ch, i = B.chapters.indexOf(ch), ti = TABS.indexOf(h.tab);
    if (cur && !document.body.contains(cur.box)) stopVideo();
    // words: save to my word bank, YouGlish
    if (h.tab === "words") wDecorate(ch, body);
    // (no links to outside sites: the 🔊 on every word plays our own recording)
    // grammar: short-explanation note, compass link, native-speaker videos (once per topic and chapter)
    if (h.tab === "grammar" && X) {
      var seen = {};
      $$(".gbox", body).forEach(function (box, j) {
        var g = ch.grammar[j]; if (!g) return;
        var topic = topicOf(ch, g), inner = $(".b", box) || box;
        if (g._fb && !$(".dabei-fb", box)) { var f = document.createElement("p"); f.className = "dabei-fb"; f.textContent = "ⓘ " + t("fb"); inner.insertBefore(f, inner.firstChild); }
        if (!topic) return;
        if (!$(".dabei-kp", box)) {
          var a = document.createElement("a"); a.className = "dabei-kp"; a.href = "/kompass/" + LEVEL.toLowerCase() + "?lang=" + lang + "#" + topic; a.target = "_blank"; a.rel = "noopener";
          a.textContent = "" + t("kompass"); inner.appendChild(a);
        }
        var list = X.vids && X.vids[topic];
        if (!list || !list.length) return;
        if (seen[topic]) { if (!$(".dabei-vid,.dabei-vsame", box)) { var s = document.createElement("p"); s.className = "dabei-vsame"; s.textContent = "" + t("vidSame"); inner.appendChild(s); } return; }
        seen[topic] = 1;
        if (!$(".dabei-vid", box)) inner.appendChild(videoBox(list, topic));
      });
    }
    // Weiter / Zurück
    if (!$(".dabei-next", body)) {
      var prev = ti > 0 ? { href: "#k" + ch.kap + "/" + TABS[ti - 1], txt: "← " + TABN[TABS[ti - 1]] } : i > 0 ? { href: "#k" + B.chapters[i - 1].kap + "/start", txt: "← " + t("prevCh") + " " + B.chapters[i - 1].kap } : null;
      var nxt, oi = ORDER.indexOf(NO);
      if (ti < TABS.length - 1) nxt = { href: "#k" + ch.kap + "/" + TABS[ti + 1], txt: t("next") + ": " + TABN[TABS[ti + 1]] + " →" };
      else if (i < B.chapters.length - 1) nxt = { href: "#k" + B.chapters[i + 1].kap + "/start", txt: t("nextCh") + " " + B.chapters[i + 1].kap + ": " + B.chapters[i + 1].title_de + " →" };
      else if (B.trial && B.trial.locked && B.trial.locked.length) nxt = { href: SUB, txt: "🔒 " + t("nextCh") + " " + B.trial.locked[0].kap + " – " + TT[1], ext: true };
      else if (oi >= 0 && oi < ORDER.length - 1) nxt = { href: bookHref(ORDER[oi + 1]), txt: "" + t("done") + " " + t("nextBook") + " →", ext: true };
      else nxt = { href: "/", txt: "" + t("done") + " ⌂ " + t("lib"), ext: true };
      var bar = document.createElement("nav"); bar.className = "dabei-next"; bar.setAttribute("aria-label", "Kapitel-Navigation");
      bar.innerHTML = (prev ? '<a class="btn sec" href="' + prev.href + '">' + esc(prev.txt) + "</a>" : "<span></span>") +
        '<span class="dabei-dots" aria-hidden="true">' + TABS.map(function (x, k) { return '<i class="' + (k === ti ? "on" : k < ti ? "past" : "") + '"></i>'; }).join("") + "</span>" +
        '<a class="btn" href="' + nxt.href + '">' + esc(nxt.txt) + "</a>";
      // audit #16: a question about this chapter goes straight to the trainer chat on the platform, chapter already named
      if (!$(".dabei-ask", body)) {
        var AQ = { en: ["Stuck on something in this chapter?", "Ask your trainer", "Your trainer answers in the chat on the platform."], ar: ["في حاجة مش واضحة في الفصل ده؟", "اسأل الترينر", "الترينر بيرد عليك في الشات على المنصة."], de: ["Etwas in diesem Kapitel unklar?", "Frag deinen Trainer", "Dein Trainer antwortet im Chat auf der Plattform."] }[lang] || [];
        var hs = location.hostname, mainA = /^books\./.test(hs) ? "https://" + hs.slice(6) + "/app/" : "https://dabeideutsch.com/app/";
        var ref = (B.book.code || ("Band " + NO)) + " · Kapitel " + ch.kap + " (" + (ch.title_de || "") + ") · " + (TABN[TABS[ti]] || "") + ": ";
        var ask = document.createElement("aside"); ask.className = "dabei-ask";
        ask.style.cssText = "margin:22px 0 8px;padding:14px 16px;border:1.5px dashed #9bb59b;border-radius:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#f7faf7";
        ask.innerHTML = '<span style="font-size:24px" aria-hidden="true">💬</span><span style="flex:1;min-width:180px"><b>' + esc(AQ[0]) + "</b><br><small>" + esc(AQ[2]) + '</small></span><a class="btn" href="' + mainA + "?ask=" + encodeURIComponent(ref) + '#msgs">' + esc(AQ[1]) + " →</a>";
        body.appendChild(ask);
      }
      body.appendChild(bar);
      $$("a", bar).forEach(function (a) { if (a.getAttribute("href").charAt(0) === "#") a.addEventListener("click", function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); }); });
    }
  }
  // ---------- my word bank: save words from every book, review them with spaced repetition ----------
  // Saved per licence (all books together, /api/words) and in this browser. Each word: German, English and Arabic
  // meaning, example, book and chapter, Leitner box and next review date. Export for Anki as a tab-separated file.
  var WT = {
    en: { save: "Save word", saved: "Saved", saveAll: "Save all words of this chapter", review: "Review", due: "due", none: "No words due. Save words in the Words tab (☆) – they come back here at the right time.", show: "Show meaning", again: "Again", good: "Good", easy: "Easy", say: "Say it", heard: "Heard", ok: "Correct!", notQuite: "Not quite – listen and try again.", total: "words", learned: "learned", anki: "Export for Anki", remove: "Remove", close: "Close", title: "My words", allDone: "All done for now – great!", keys: "Keys: Space = show, 1 = again, 2 = good, 3 = easy", dict: "Dictionary (DWDS)", from: "from" },
    ar: { save: "احفظ الكلمة", saved: "محفوظة", saveAll: "احفظ كل كلمات الفصل ده", review: "راجع", due: "عليك", none: "مفيش كلمات عليك دلوقتي. احفظ كلمات من تبويب الكلمات (☆) – وهترجعلك هنا في الوقت المناسب.", show: "وريني المعنى", again: "تاني", good: "كويس", easy: "سهلة", say: "قولها", heard: "سمعت", ok: "صح!", notQuite: "لسه – اسمع وجرب تاني.", total: "كلمة", learned: "اتحفظت", anki: "صدّر لـ Anki", remove: "شيلها", close: "اقفل", title: "كلماتي", allDone: "خلّصت المراجعة – برافو!", keys: "الكيبورد: مسافة = المعنى، 1 = تاني، 2 = كويس، 3 = سهلة", dict: "القاموس (DWDS)", from: "من" },
    de: { save: "Wort merken", saved: "Gemerkt", saveAll: "Alle Wörter dieses Kapitels merken", review: "Wiederholen", due: "fällig", none: "Keine Wörter fällig. Merke dir Wörter im Tab Wortschatz (☆) – sie kommen hier zur richtigen Zeit wieder.", show: "Bedeutung zeigen", again: "Nochmal", good: "Gut", easy: "Leicht", say: "Sprich es", heard: "Gehört", ok: "Richtig!", notQuite: "Noch nicht – hör zu und versuch es nochmal.", total: "Wörter", learned: "gelernt", anki: "Für Anki exportieren", remove: "Entfernen", close: "Schließen", title: "Meine Wörter", allDone: "Alles wiederholt – super!", keys: "Tasten: Leertaste = zeigen, 1 = nochmal, 2 = gut, 3 = leicht", dict: "Wörterbuch (DWDS)", from: "aus" }
  };
  var wt = function (k) { return (WT[lang] || WT.en)[k]; };
  var LBL = { 1: "A1.1", 2: "A1.2", 3: "A1.3", 4: "A1.4", 5: "A1.5", 6: "A2.1", 7: "A2.2", 8: "A2.3", 9: "A2.4", 10: "A2.5", 11: "A2.6", 21: "B1.1", 22: "B1.2", 23: "B1.3", 24: "B1.4", 25: "B1.5", 26: "B1.6", 27: "B1.7", 12: "B2.1", 13: "B2.2", 14: "B2.3", 15: "B2.4", 16: "B2.5" };
  var WK = "dabei-words", W = {}, IV = [0, 1, 2, 4, 8, 16, 32, 64], DAY = 864e5, wPush = 0;
  try { W = JSON.parse(localStorage.getItem(WK) || "{}") || {}; } catch (e) { W = {}; }
  var live = function () { return Object.keys(W).filter(function (id) { return !W[id].x; }); };
  var dueList = function () { var n = Date.now(); return live().filter(function (id) { return (W[id].due || 0) <= n; }).sort(function (a, b) { return (W[a].due || 0) - (W[b].due || 0); }); };
  function wStore(push) {
    try { localStorage.setItem(WK, JSON.stringify(W)); } catch (e) {}
    wBadge();
    if (push) { clearTimeout(wPush); wPush = setTimeout(wSync, 1500); }
  }
  function wMerge(remote) { var ch = false; Object.keys(remote || {}).forEach(function (id) { var r = remote[id]; if (r && (!W[id] || (r.u || 0) > (W[id].u || 0))) { W[id] = r; ch = true; } }); return ch; }
  function wSync() {
    return fetch("/api/words", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.ok) return;
      var rw = (j.data && j.data.w) || {}, mine = Object.keys(W).some(function (id) { return !rw[id] || (W[id].u || 0) > (rw[id].u || 0); });
      if (wMerge(rw)) wStore(false);
      if (mine) return fetch("/api/words", { method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { w: W }, updated: Date.now() }) });
    }).catch(function () {});
  }
  function wid(ch, v) { return NO + ":" + ch.kap + ":" + v.id; }
  function arOf(ch, v) { var A = X && X.ar && X.ar.v; return (A && (A[ch.kap + ":" + v.id] || A[v.de + "|" + (v._en || v.en)])) || ""; }
  function wAdd(ch, v) {
    var id = wid(ch, v), o = W[id];
    if (o && !o.x) return;
    W[id] = { de: v.de, art: v.article || "", pl: v.plural || "", en: v._en || v.en || "", ar: arOf(ch, v), ex: v.example_new || (v.example_video && v.example_video.text) || "", b: NO, k: ch.kap, box: 0, due: Date.now(), u: Date.now() };
  }
  function wDel(id) { if (W[id]) { W[id] = { x: 1, u: Date.now() }; } }
  function wShown(o) { return (o.art ? o.art + " " : "") + o.de; }
  function wBadge() {
    var b = $("#dabeiRev"); if (!b) return;
    var n = dueList().length; b.innerHTML = "<span>" + esc(wt("review")) + "</span>" + (n ? " <b>" + n + "</b>" : "");
    b.title = wt("title") + " · " + live().length + " " + wt("total") + (n ? " · " + n + " " + wt("due") : "");
  }
  // Kursbuch: the licensed course book pages of this band (shown when the band has some)
  function kbButton() {
    var nav = $(".topnav"); if (!nav || !X || !X.kb || $("#dabeiKb")) return;
    var a = document.createElement("a"); a.id = "dabeiKb"; a.className = "dabei-rev dabei-kb"; a.href = "/band" + NO + "/kursbuch";
    // a separate book of its own publisher (Schubert-Verlag), not part of the Easy German book: say which one
    var kbT = NO <= 5 ? "Begegnungen A1+" : NO <= 11 ? "Begegnungen A2+" : NO <= 16 ? "Erkundungen B2" : "Begegnungen B1+";
    a.textContent = "" + kbT;
    a.dir = "ltr";
    a.title = kbT + " (Schubert-Verlag) · " + X.kb + " " + ({ en: "units", ar: "وحدة", de: "Einheiten" }[lang] || "units");
    nav.insertBefore(a, $("#dabeiRev") || $("#dabeiLang") || null);
  }
  // one delegated handler: the review opens from whatever #dabeiRev is in the page now (a nav re-drawn after load included)
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("#dabeiRev"); if (b && !b.onclick) review(); });
  function wButton() {
    var nav = $(".topnav"), ex = $("#dabeiRev");
    if (ex) { if (!ex.onclick) { ex.onclick = review; wBadge(); } return; }   // a button already in the page (saved page, re-drawn nav) gets its handler too
    if (!nav) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "dabeiRev"; b.className = "dabei-rev"; b.onclick = review;
    nav.insertBefore(b, $("#dabeiLang") || null); wBadge();
  }
  // natural German recordings from dabeideutsch.com (the same voices as the student app); browser voice when a word has none
  if (!window.DSpeak && /(^|\.)dabeideutsch\.com$/.test(location.hostname) && !document.getElementById("dabeiVoice")) { var vsc = document.createElement("script"); vsc.id = "dabeiVoice"; vsc.async = true; vsc.src = "https://dabeideutsch.com/test/speak.js"; document.head.appendChild(vsc); }
  // the book's own recordings (book_voice.py): one MP3 per chapter + a map sentence -> [file, start, length]
  (function () {
    var bm = location.pathname.match(/^\/band(\d+)\//); if (!bm || window.DabeiSay) return;
    var MAP = null, ctx = null, bufs = {}, run = 0, src = null;
    fetch("/_dabei/v/band" + bm[1] + ".json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { MAP = j; }).catch(function () {});
    var AB = /^(?:[A-Za-zÄÖÜäöü]|\d+|usw|bzw|ca|Dr|Nr|Str|Hr|Fr|Prof|etc|ggf|evtl|inkl|vgl|Tel|Mio|Mrd|St|Std|Min|Jh|Abs|bspw|zzgl|Mo|Di|Mi|Do|Sa)$/;
    var clean = function (t) { return String(t || "").replace(/\s+/g, " ").trim(); };
    var split = function (t) { t = clean(t); var out = [], re = /[.!?…]+["“”»«)']*(?= |$)/g, s = 0, m;
      while ((m = re.exec(t))) { var end = m.index + m[0].length; if (m[0] === "." && AB.test(t.slice(s, m.index).split(" ").pop())) continue; out.push(t.slice(s, end).trim()); s = end; }
      if (t.slice(s).trim()) out.push(t.slice(s).trim()); return out.filter(function (x) { return /[A-Za-zÄÖÜäöüß0-9]/.test(x); }); };
    var key = function (t) { var h = 0x811c9dc5; for (var c of clean(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, "0"); };
    var buf = function (f) { return bufs[f] || (bufs[f] = fetch("/_dabei/v/band" + bm[1] + "/" + f).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); }).catch(function (e) { delete bufs[f]; throw e; })); };
    var stop = function () { run++; try { src && src.stop(); } catch (e) {} src = null; };
    window.DabeiSayStop = stop;
    window.DabeiSay = function (t) {
      if (!MAP || !window.AudioContext && !window.webkitAudioContext) return false;
      var segs = split(t).map(function (p) { return MAP.k[key(p)]; }); if (!segs.length || segs.some(function (x) { return !x; })) return false;
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch (e) { return false; }
      stop(); try { window.speechSynthesis && speechSynthesis.cancel(); window.DSpeak && DSpeak.stop(); } catch (e) {}
      var my = run, i = 0;
      var next = function () { if (my !== run || i >= segs.length) return; var g = segs[i++];
        buf(MAP.f[g[0]]).then(function (b) { if (my !== run) return; src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination);
          src.onended = function () { setTimeout(next, 160); }; src.start(0, Math.max(0, g[1] - 0.04), g[2] + 0.1); }).catch(function () {}); };
      next(); return true;
    };
  })();
  function speak(txt) {
    if (window.DabeiSay && window.DabeiSay(txt)) return;
    if (window.DSpeak) return window.DSpeak.speak([["N", txt]], 0.9);
    try { var s = window.speechSynthesis; if (!s) return; s.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = 0.9;
      var de = (s.getVoices() || []).filter(function (x) { return /^de(-|_|$)/i.test(x.lang); })[0]; if (de) u.voice = de; s.speak(u); } catch (e) {}
  }
  var norm = function (s) { return String(s || "").toLowerCase().replace(/^(sich|der|die|das)\s+/, "").replace(/[^a-zäöüß ]/g, " ").replace(/\s+/g, " ").trim(); };
  function listen(o, out) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
    var r = new R(); r.lang = "de-DE"; r.maxAlternatives = 5; r.interimResults = false;
    out.textContent = "…";
    r.onresult = function (e) {
      var alts = Array.prototype.slice.call(e.results[0]).map(function (a) { return a.transcript; }), want = norm(o.de).split(/[ ,/(]/)[0];
      var hit = alts.some(function (a) { return norm(a).split(" ").indexOf(want) >= 0 || norm(a) === norm(o.de); });
      out.textContent = (hit ? "✓ " + wt("ok") : "🔁 " + wt("notQuite")) + " · " + wt("heard") + ": „" + alts[0] + "“";
      if (!hit) speak(o.de);
    };
    r.onerror = function () { out.textContent = ""; };
    try { r.start(); } catch (e) {}
  }
  function grade(id, g) {
    var o = W[id]; if (!o) return;
    if (g === 0) { o.box = 0; o.due = Date.now() + 10 * 6e4; }
    else { o.box = Math.min(IV.length - 1, (o.box || 0) + g); o.due = Date.now() + IV[o.box] * DAY; }
    o.u = Date.now(); wStore(true);
  }
  function anki() {
    var rows = live().map(function (id) { var o = W[id], m = lang === "ar" && o.ar ? o.ar + " — " + o.en : o.en;
      return [wShown(o) + (o.pl ? " (Pl. " + o.pl + ")" : ""), m, o.ex, "dabei-deutsch Band" + o.b + " Kap" + o.k].map(function (x) { return String(x || "").replace(/[\t\r\n]+/g, " "); }).join("\t"); });
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["#separator:tab\n#html:false\n#tags column:4\n" + rows.join("\n") + "\n"], { type: "text/tab-separated-values;charset=utf-8" }));
    a.download = "dabei-woerter.txt"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function review() {
    if ($("#dabeiReview")) return;
    var d = document.createElement("div"); d.id = "dabeiReview"; d.className = "dabei-rv"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", wt("title"));
    d.innerHTML = '<div class="rv-box"><div class="rv-h"><b>' + esc(wt("title")) + '</b><span class="rv-stat"></span><button type="button" class="rv-x" aria-label="' + esc(wt("close")) + '">✕</button></div><div class="rv-body"></div>' +
      '<div class="rv-f"><button type="button" class="rv-anki">⬇ ' + esc(wt("anki")) + '</button><small>' + esc(wt("keys")) + "</small></div></div>";
    document.body.appendChild(d);
    var body = $(".rv-body", d), q = dueList(), cur2 = null, shown = false, prevFocus = document.activeElement;
    var close = function () { document.removeEventListener("keydown", key); d.remove(); try { if (window.DSpeak) window.DSpeak.stop(); window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    var stat = function () { var l = live(); $(".rv-stat", d).textContent = l.length + " " + wt("total") + " · " + l.filter(function (id) { return (W[id].box || 0) >= 5; }).length + " " + wt("learned") + " · " + q.length + " " + wt("due"); };
    function next() {
      shown = false; stat();
      if (!q.length) { body.innerHTML = '<p class="rv-empty">' + esc(live().length ? wt("allDone") : wt("none")) + "</p>"; cur2 = null; return; }
      cur2 = q[0]; var o = W[cur2], word = o.de.replace(/^(sich|der|die|das)\s+/i, "").split(/[ ,/(]/)[0];
      var mean = lang === "ar" ? (o.ar || o.en) : o.en;
      body.innerHTML = '<div class="rv-card"><p class="rv-src">' + esc(wt("from")) + " " + esc(LBL[o.b] || "Band " + o.b) + " · Kap. " + esc(o.k) + "</p>" +
        '<p class="rv-de" lang="de">' + esc(wShown(o)) + (o.pl ? ' <small>(Pl. ' + esc(o.pl) + ")</small>" : "") + "</p>" +
        '<div class="rv-tools"><button type="button" data-a="hear">🔊</button>' + ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" data-a="say">' + esc(wt("say")) + "</button>" : "") +
        "</div>" +
        '<p class="rv-said" role="status" aria-live="polite"></p>' +
        '<div class="rv-back" hidden><p class="rv-m"' + (lang === "ar" && o.ar ? ' dir="rtl" lang="ar"' : "") + ">" + esc(mean) + "</p>" + (o.ex ? '<p class="rv-ex" lang="de">„' + esc(o.ex) + "“</p>" : "") + "</div>" +
        '<div class="rv-act"><button type="button" class="btn rv-show">' + esc(wt("show")) + "</button></div>" +
        '<div class="rv-act rv-grade" hidden><button type="button" class="btn sec" data-g="0">1 · ' + esc(wt("again")) + '</button><button type="button" class="btn" data-g="1">2 · ' + esc(wt("good")) + '</button><button type="button" class="btn sec" data-g="2">3 · ' + esc(wt("easy")) + "</button></div>" +
        '<button type="button" class="rv-del">🗑 ' + esc(wt("remove")) + "</button></div>";
      $("[data-a=hear]", body).onclick = function () { speak(o.de); };
      var sb = $("[data-a=say]", body); if (sb) sb.onclick = function () { listen(o, $(".rv-said", body)); };
      $(".rv-show", body).onclick = reveal;
      $$(".rv-grade button", body).forEach(function (b) { b.onclick = function () { rate(+b.dataset.g); }; });
      $(".rv-del", body).onclick = function () { wDel(cur2); wStore(true); q.shift(); decorate(); next(); };
      $(".rv-show", body).focus();
    }
    function reveal() { if (!cur2 || shown) return; shown = true; $(".rv-back", body).hidden = false; $(".rv-show", body).parentNode.hidden = true; $(".rv-grade", body).hidden = false; speak(W[cur2].de); $(".rv-grade [data-g='1']", body).focus(); }
    function rate(g) { if (!cur2) return; grade(cur2, g); q.shift(); if (g === 0) q.push(cur2); next(); }
    function key(e) {
      if (e.key === "Escape") return close();
      if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if ((e.key === " " || e.key === "Enter") && !shown && cur2) { e.preventDefault(); reveal(); }
      else if (shown && /^[123]$/.test(e.key)) rate(+e.key - 1);
    }
    document.addEventListener("keydown", key);
    $(".rv-x", d).onclick = close; d.onclick = function (e) { if (e.target === d) close(); };
    $(".rv-anki", d).onclick = anki;
    next();
    wSync().then(function () { if (!cur2 && $("#dabeiReview")) { q = dueList(); next(); } });
  }
  function wDecorate(ch, body) {
    $$(".vcard", body).forEach(function (c, j) {
      var v = ch.vocabulary[j]; if (!v) return;
      var id = wid(ch, v), on = W[id] && !W[id].x, b = $(".dabei-save", c);
      if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "btn sm sec dabei-save";
        b.onclick = function () { if (W[id] && !W[id].x) wDel(id); else wAdd(ch, v); wStore(true); wDecorate(ch, body); };
        var acts = $(".acts", c); (acts || c).appendChild(b); }
      var lbl = (on ? "★ " + wt("saved") : "☆ " + wt("save"));
      if (b.textContent !== lbl) { b.textContent = lbl; b.setAttribute("aria-pressed", String(!!on)); }
    });
    if (!$(".dabei-wbar", body) && ch.vocabulary && ch.vocabulary.length) {
      var bar = document.createElement("div"); bar.className = "dabei-wbar";
      bar.innerHTML = '<button type="button" class="btn sm sec" data-a="all">★ ' + esc(wt("saveAll")) + '</button><button type="button" class="btn sm" data-a="rev">' + esc(wt("review")) + "</button>";
      $("[data-a=all]", bar).onclick = function () { ch.vocabulary.forEach(function (v) { wAdd(ch, v); }); wStore(true); wDecorate(ch, body); };
      $("[data-a=rev]", bar).onclick = review;
      var first = $(".vcard", body); if (first && first.parentNode) first.parentNode.insertBefore(bar, first); else body.insertBefore(bar, body.firstChild);
    }
  }
  wSync().then(wBadge);
  if (qs.get("review") === "1") setTimeout(function () { wButton(); review(); }, 600);

  // ---------- phones and tablets (audit #63, #64, #72) ----------
  // 1) up to 1100 px the chapter list becomes the ☰ drawer, so the video and the transcript keep a readable width;
  // 2) up to 900 px the transcript moves directly under the video (its own scroll box, can be folded) instead of
  //    below all the exercises; 3) a fixed bottom bar keeps "Next" in reach on every screen.
  var MT = { en: ["Transcript", "Show", "Hide", "Next"], ar: ["الترانسكريبت", "اعرض", "اخفي", "التالي"], de: ["Transkript", "zeigen", "ausblenden", "Weiter"] }[lang] || ["Transcript", "Show", "Hide", "Next"];
  (function () {
    var css = document.createElement("style");
    css.textContent = "@media (max-width:1100px) and (min-width:901px){.layout{grid-template-columns:1fr!important}.sidebar{position:fixed!important;left:0;top:52px;width:86vw;max-width:330px;z-index:30;transform:translateX(-105%);transition:transform .2s;box-shadow:0 0 30px rgba(0,0,0,.3);max-height:calc(100vh - 60px);overflow:auto}.sidebar.open{transform:none}.menu-btn{display:inline-block!important}}" +
      ".dabei-txm{margin:12px 0;border:1.5px solid #cfd8cf;border-radius:12px;background:#fff;overflow:hidden}.dabei-txm>.dabei-txh{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;font-weight:700;background:#f4f7f4}" +
      ".dabei-txm>.dabei-txh button{font:600 14px system-ui,sans-serif;border:1px solid #1E5631;background:#fff;color:#1E5631;border-radius:999px;padding:6px 14px;min-height:36px}" +
      ".dabei-txm .transcript{max-height:46vh!important;overflow:auto!important;padding:0 10px}.dabei-txm.fold .transcript,.dabei-txm.fold .toggles,.dabei-txm.fold .notice{display:none}" +
      ".dabei-txm .seg{opacity:1!important}.dabei-dock{display:flex}.dabei-dock .dabei-nx{background:#F5B700!important;color:#0B1222!important;margin-inline-start:auto;max-width:56vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      "@media (max-width:900px){.dabei-home{left:0;right:0;bottom:0;inset-inline-start:0;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);box-shadow:0 -2px 12px rgba(0,0,0,.12);border-radius:0}.dabei-home a{padding:10px 12px;font-size:13px}body{padding-bottom:76px}}";
    document.head.appendChild(css);
  })();
  function mobileLayout() {
    var wrap = $(".player-wrap"), pl = wrap && $(".player", wrap), col = wrap && wrap.children[1];
    if (wrap && pl && col && !col.classList.contains("dabei-txm") && $(".transcript", col) && matchMedia("(max-width:900px)").matches) {
      var anchor = $(".pctl", pl) || $(".ratio", pl);
      col.classList.add("dabei-txm");
      var h = document.createElement("div"); h.className = "dabei-txh"; h.innerHTML = "<span>📜 " + esc(MT[0]) + '</span><button type="button" aria-expanded="true">' + esc(MT[2]) + "</button>";
      col.insertBefore(h, col.firstChild);
      $("button", h).onclick = function () { var f = col.classList.toggle("fold"); this.textContent = f ? MT[1] : MT[2]; this.setAttribute("aria-expanded", String(!f)); };
      if (anchor && anchor.nextSibling) pl.insertBefore(col, anchor.nextSibling); else pl.appendChild(col);
    }
    // the sticky "Next": a copy of the chapter navigation's next link in the bottom bar
    var home = $(".dabei-home"), nx = $(".dabei-next a.btn:last-child");
    if (home) {
      var f = $(".dabei-nx", home);
      if (!nx) { if (f) f.remove(); return; }
      if (!f) { f = document.createElement("a"); f.className = "dabei-nx"; home.appendChild(f); home.classList.add("dabei-dock");
        f.addEventListener("click", function () { if ((f.getAttribute("href") || "").charAt(0) === "#") setTimeout(function () { window.scrollTo(0, 0); }, 0); }); }
      if (f.getAttribute("href") !== nx.getAttribute("href")) { f.setAttribute("href", nx.getAttribute("href")); f.textContent = nx.textContent.replace(/^(Next|Weiter|التالي)\s*:\s*/, MT[3] + ": "); f.title = nx.textContent; }
    }
  }
  // ---------- scene links play here, not on YouTube (audit #65) ----------
  function playHere(id, t) {
    var old = $(".dabei-yt"); if (old) old.remove();
    var m = document.createElement("div"); m.className = "dabei-yt"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="dabei-yt-in"><button type="button" class="dabei-yt-x" aria-label="close">✕</button><div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + "?start=" + Math.max(0, Math.floor(t)) + '&autoplay=1&rel=0&playsinline=1&cc_lang_pref=de" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:10px" title="Video"></iframe></div></div>';
    m.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:14px";
    $(".dabei-yt-in", m).style.cssText = "width:min(960px,100%);position:relative";
    $(".dabei-yt-x", m).style.cssText = "position:absolute;top:-44px;inset-inline-end:0;width:40px;height:40px;border-radius:50%;border:0;background:#fff;font-size:18px;cursor:pointer";
    var close = function () { m.remove(); document.removeEventListener("keydown", esc2); };
    var esc2 = function (e) { if (e.key === "Escape") close(); };
    m.addEventListener("click", function (e) { if (e.target === m || e.target.classList.contains("dabei-yt-x")) close(); });
    document.addEventListener("keydown", esc2); document.body.appendChild(m); $(".dabei-yt-x", m).focus();
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(".jump[data-t], a[href*='youtube.com/watch?v=']"); if (!el) return;
    var m0 = (location.hash || "").match(/^#k(\d+)/), cur = m0 ? B.chapters.filter(function (c) { return String(c.kap) === m0[1]; })[0] : null, id = null, t = 0;
    if (el.matches(".jump")) { id = cur && cur.video_id; t = +el.dataset.t || 0; }
    else { var u; try { u = new URL(el.href); } catch (x) { return; } id = u.searchParams.get("v"); t = parseInt(u.searchParams.get("t") || "0", 10) || 0; }
    if (!id) return;
    e.preventDefault(); e.stopPropagation(); playHere(id, t);
  }, true);

  var pend = 0;
  new MutationObserver(function () { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; try { wButton(); kbButton(); decorate(); mobileLayout(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("hashchange", function () { stopVideo(); });
})();
