/* dabei Deutsch reader layer – loaded by every book page (index.html is served by the books Worker, which adds this file).
   Works on top of app.js (no change to the book data in KV):
   - explanation language: English (always the default), Arabic or German – switch EN / ع / DE in the header.
     Texts come from /bandN/dabei.json (licence only). A grammar point without its own translation shows the
     Grammar Compass text of its topic in that language, so every book works in all three languages.
   - native-speaker videos at every grammar rule, played inside the page with German subtitles, speed,
     A–B loop and record & compare (shadowing). The admin can change the videos in the platform.
   - Weiter / Zurück bar under every chapter tab: next tab, next chapter, next book
   - YouGlish link on every word (opens youglish.com in a new tab: real people saying the word)
   - Grammatik-Kompass link on every grammar box (the level's grammar in exam order, with every chapter that uses it)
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
  function setLang(l) { lang = l; try { localStorage.setItem(LKEY, l); } catch (e) {} redraw(); }
  fetch("/band" + NO + "/dabei.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    X = j || {}; apply(); switcher(); if (lang !== "en") redraw(); else decorate();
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
        btn.textContent = "🎙 " + t("rec"); btn.classList.remove("on"); status(c);
      };
      r.start(); btn.textContent = "■ " + t("stop"); btn.classList.add("on"); status(c, t("recOn"));
      if (c.a != null && c.b != null) { c.loop = false; c.p.seekTo(c.a, true); c.p.playVideo(); c.until = c.b + 0.6; c.after = function () { if (r.state === "recording") r.stop(); }; }
      else c.p.pauseVideo();
    }).catch(function () { status(c, t("noMic")); });
  }
  function videoBox(list, topic) {
    var d = document.createElement("div"); d.className = "dabei-vid"; d.dataset.topic = topic;
    d.innerHTML = '<div class="dv-h"><b>🎬 ' + esc(t("vids")) + "</b>" + (list.length > 1 ? '<span class="dv-tabs" role="tablist">' + list.map(function (v, i) { return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i ? "false" : "true") + '">' + (i + 1) + " · " + esc(v.c) + (v.d ? " · " + esc(v.d) : "") + "</button>"; }).join("") + "</span>" : "") + "</div>" +
      '<div class="dv-stage"></div>' +
      '<div class="dv-tools" hidden><span class="dv-sp" role="group" aria-label="' + esc(t("speed")) + '">' + [0.5, 0.75, 1, 1.25].map(function (r) { return '<button type="button" data-act="rate" data-r="' + r + '">' + r + "×</button>"; }).join("") + "</span>" +
      '<button type="button" data-act="back" title="' + esc(t("back5")) + '">⟲ 5s</button><button type="button" data-act="a" title="' + esc(t("a")) + '">A</button><button type="button" data-act="b" title="' + esc(t("b")) + '">B</button><button type="button" data-act="loop" title="' + esc(t("loop")) + '">🔁</button>' +
      '<button type="button" data-act="rec" class="dv-rec">🎙 ' + esc(t("rec")) + '</button><button type="button" data-act="me" disabled>▶ ' + esc(t("me")) + '</button><button type="button" data-act="cmp" disabled>⇄ ' + esc(t("cmp")) + '</button><span class="dv-st" role="status" aria-live="polite"></span>' +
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
  function decorate() {
    var h = here(), body = $("#tabBody");
    if (!h || !body) return;
    var ch = h.ch, i = B.chapters.indexOf(ch), ti = TABS.indexOf(h.tab);
    if (cur && !document.body.contains(cur.box)) stopVideo();
    // words: YouGlish
    if (h.tab === "words") $$(".vcard", body).forEach(function (c, j) {
      var v = ch.vocabulary[j]; if (!v || $(".dabei-yg", c)) return;
      var a = document.createElement("a"); a.className = "btn sm sec dabei-yg"; a.target = "_blank"; a.rel = "noopener"; a.title = t("yg"); a.setAttribute("aria-label", t("yg") + ": " + v.de);
      a.href = "https://youglish.com/pronounce/" + encodeURIComponent(String(v.de).replace(/^(sich|der|die|das)\s+/i, "").split(/[ ,/(]/)[0]) + "/german"; a.textContent = "🎧 YouGlish";
      var acts = $(".acts", c); (acts || c).appendChild(a);
    });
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
          a.textContent = "🧭 " + t("kompass"); inner.appendChild(a);
        }
        var list = X.vids && X.vids[topic];
        if (!list || !list.length) return;
        if (seen[topic]) { if (!$(".dabei-vid,.dabei-vsame", box)) { var s = document.createElement("p"); s.className = "dabei-vsame"; s.textContent = "🎬 " + t("vidSame"); inner.appendChild(s); } return; }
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
      else if (oi >= 0 && oi < ORDER.length - 1) nxt = { href: bookHref(ORDER[oi + 1]), txt: "🎉 " + t("done") + " " + t("nextBook") + " →", ext: true };
      else nxt = { href: "/", txt: "🎉 " + t("done") + " ⌂ " + t("lib"), ext: true };
      var bar = document.createElement("nav"); bar.className = "dabei-next"; bar.setAttribute("aria-label", "Kapitel-Navigation");
      bar.innerHTML = (prev ? '<a class="btn sec" href="' + prev.href + '">' + esc(prev.txt) + "</a>" : "<span></span>") +
        '<span class="dabei-dots" aria-hidden="true">' + TABS.map(function (x, k) { return '<i class="' + (k === ti ? "on" : k < ti ? "past" : "") + '"></i>'; }).join("") + "</span>" +
        '<a class="btn" href="' + nxt.href + '">' + esc(nxt.txt) + "</a>";
      body.appendChild(bar);
      $$("a", bar).forEach(function (a) { if (a.getAttribute("href").charAt(0) === "#") a.addEventListener("click", function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); }); });
    }
  }
  var pend = 0;
  new MutationObserver(function () { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; try { decorate(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("hashchange", function () { stopVideo(); });
})();
