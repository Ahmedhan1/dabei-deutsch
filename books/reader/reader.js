/* dabei Deutsch reader layer – loaded by every book page (index.html is served by the books Worker, which adds this file).
   Works on top of app.js (no change to the book data in KV):
   - explanation language: English or Arabic (grammar, word meanings, chapter goals) – Arabic comes from /bandN/dabei.json (licence only)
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
  var LKEY = "dabei-explain", X = null, lang = "en";
  try { lang = localStorage.getItem(LKEY) || ((navigator.language || "").slice(0, 2) === "ar" ? "ar" : "en"); } catch (e) {}
  var qs = new URLSearchParams(location.search); if (qs.get("lang") === "ar" || qs.get("lang") === "en") { lang = qs.get("lang"); try { localStorage.setItem(LKEY, lang); } catch (e) {} }
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var T = {
    en: { next: "Next", back: "Back", nextCh: "Next chapter", prevCh: "Previous chapter", nextBook: "Next book", lib: "Library", done: "Book finished – well done!", yg: "Hear it in real videos (YouGlish)", kompass: "Grammar Compass: this topic step by step", expl: "Explanations" },
    ar: { next: "التالي", back: "السابق", nextCh: "الفصل اللي بعده", prevCh: "الفصل اللي قبله", nextBook: "الكتاب اللي بعده", lib: "المكتبة", done: "خلّصت الكتاب – برافو!", yg: "اسمعها في فيديوهات حقيقية (YouGlish)", kompass: "بوصلة القواعد: الموضوع ده خطوة بخطوة", expl: "لغة الشرح" }
  };
  var t = function (k) { return (T[lang] || T.en)[k]; };
  var TABS = ["start", "video", "words", "grammar", "practice", "speak"], TABN = { start: "Start", video: "Video & Transkript", words: "Wortschatz", grammar: "Grammatik", practice: "Übungen", speak: "Sprechen" };

  // ---------- explanation language (data swap, then the page is drawn again) ----------
  function each(fn) { B.chapters.forEach(function (ch) { fn(ch); }); }
  function apply() {
    var A = lang === "ar" && X && X.ar;
    document.documentElement.classList.toggle("dabei-ar", !!A);
    each(function (ch) {
      var k = ch.kap;
      if (ch._en === undefined) ch._en = ch.title_en;
      ch.title_en = (A && A.t && A.t[k]) || ch._en;
      (ch.outcomes || []).forEach(function (o, i) { if (o._en === undefined) o._en = o.en; o.en = (A && A.o && A.o[k + ":" + i]) || o._en; });
      (ch.grammar || []).forEach(function (g) {
        if (!g._en) g._en = { title_en: g.title_en, explanation: g.explanation, pitfall: g.pitfall };
        var a = A && A.g && A.g[k + ":" + g.id];
        g.title_en = a && a.t || g._en.title_en; g.explanation = a && a.x || g._en.explanation; g.pitfall = a && a.p || g._en.pitfall;
      });
      (ch.vocabulary || []).forEach(function (v) {
        if (v._en === undefined) v._en = v.en;
        var a = A && A.v && (A.v[k + ":" + v.id] || A.v[v.de + "|" + v._en]);
        v.en = a || v._en;
      });
    });
  }
  function redraw() { apply(); if (window.__eg && window.__eg.route) try { window.__eg.route(); } catch (e) {} }
  function setLang(l) { lang = l; try { localStorage.setItem(LKEY, l); } catch (e) {} redraw(); }
  fetch("/band" + NO + "/dabei.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    X = j || {}; if (!X.ar) { lang = "en"; } apply(); switcher(); if (lang === "ar" && X.ar) redraw();
  }).catch(function () { X = {}; switcher(); });

  function switcher() {
    var nav = $(".topnav"); if (!nav || $("#dabeiLang")) return;
    var hasAr = !!(X && X.ar);
    var d = document.createElement("div"); d.id = "dabeiLang"; d.className = "dabei-lang"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Explanations / لغة الشرح");
    d.innerHTML = '<button type="button" data-l="en">EN</button><button type="button" data-l="ar"' + (hasAr ? "" : ' disabled title="Arabic is coming for this book · العربي جاي قريب للكتاب ده"') + '>ع</button>';
    nav.appendChild(d);
    var mark = function () { $$("button", d).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.l === lang)); }); };
    $$("button", d).forEach(function (b) { b.onclick = function () { if (!b.disabled) { setLang(b.dataset.l); mark(); } }; });
    mark();
  }

  // ---------- decorations after every drawing of the page ----------
  function here() { var m = (location.hash || "").match(/^#k(\d+)\/?(\w+)?/); if (!m) return null; var ch = B.chapters.filter(function (c) { return String(c.kap) === m[1]; })[0]; if (!ch) return null;
    var tab = ({ grammatik: "grammar", wortschatz: "words", uebungen: "practice", sprechen: "speak", transkript: "video" })[(m[2] || "").toLowerCase()] || m[2] || "start"; if (TABS.indexOf(tab) < 0) tab = "start"; return { ch: ch, tab: tab }; }
  function bookHref(no) { return "/band" + no + "/"; }
  function decorate() {
    var h = here(), body = $("#tabBody");
    if (!h || !body) return;
    var ch = h.ch, i = B.chapters.indexOf(ch), ti = TABS.indexOf(h.tab);
    // words: YouGlish
    if (h.tab === "words") $$(".vcard", body).forEach(function (c, j) {
      var v = ch.vocabulary[j]; if (!v || $(".dabei-yg", c)) return;
      var a = document.createElement("a"); a.className = "btn sm sec dabei-yg"; a.target = "_blank"; a.rel = "noopener"; a.title = t("yg"); a.setAttribute("aria-label", t("yg") + ": " + v.de);
      a.href = "https://youglish.com/pronounce/" + encodeURIComponent(String(v.de).replace(/^(sich|der|die|das)\s+/i, "").split(/[ ,/(]/)[0]) + "/german"; a.textContent = "🎧 YouGlish";
      var acts = $(".acts", c); (acts || c).appendChild(a);
    });
    // grammar: compass link
    if (h.tab === "grammar" && X && X.k) $$(".gbox", body).forEach(function (box, j) {
      var g = ch.grammar[j], topic = g && X.k[ch.kap + ":" + g.id]; if (!topic || $(".dabei-kp", box)) return;
      var a = document.createElement("a"); a.className = "dabei-kp"; a.href = "/kompass/" + LEVEL.toLowerCase() + "#" + topic; a.target = "_blank"; a.rel = "noopener";
      a.textContent = "🧭 " + t("kompass"); ($(".b", box) || box).appendChild(a);
    });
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
})();
