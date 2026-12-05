/* dabei Deutsch – Kursbuch: the licensed course book pages of one band, as page image + electronic layer.
   Data: /band<N>/kursbuch.json (licence-checked by the Worker), page images /band<N>/kb/<BOOK>/pNNN.webp.
   Answers are saved in this browser and synced with the book progress of the band (/api/progress, field "kb"). */
(function () {
  "use strict";
  var N = +document.body.dataset.band, KEY = "dabei-kb-" + N, root = document.getElementById("kb");
  var LG = (function () { try { var l = localStorage.getItem("dabei-explain"); return ["en", "ar", "de"].indexOf(l) >= 0 ? l : "en"; } catch (e) { return "en"; } })();
  var T = {
    en: { lib: "Back to the library", book: "Back to the book", unit: "Unit", page: "Page", orig: "Original page", hide: "Hide original", ex: "Exercise", listen: "Listen", answers: "My answers", done: "Done", prev: "Previous", next: "Next", cd: "Audio", nocd: "audio coming soon", kap: "Chapter", teil: "Part", front: "Extras", save: "Save to My words", saved: "Saved", look: "Dictionary", of: "of", empty: "No course book pages for this band yet.", sync: "Your answers are saved and synced to your licence.", lang: "Language", more: "More listening for this unit", trk: "Track", key: "Solution", keyhint: "Try it yourself first, then compare.", web: "Extra practice online for Chapter", ws: "worksheet (PDF)", progress: "done" },
    ar: { lib: "رجوع للمكتبة", book: "رجوع للكتاب", unit: "الوحدة", page: "صفحة", orig: "الصفحة الأصلية", hide: "إخفاء الأصل", ex: "تمرين", listen: "اسمع", answers: "إجاباتي", done: "خلّصته", prev: "السابق", next: "التالي", cd: "الصوت", nocd: "الصوت قريبًا", kap: "الفصل", teil: "الجزء", front: "إضافات", save: "احفظ في كلماتي", saved: "اتحفظت", look: "القاموس", of: "من", empty: "لسه مفيش صفحات كتاب للمستوى ده.", sync: "إجاباتك بتتحفظ وبتتزامن مع رخصتك.", lang: "اللغة", more: "صوتيات تانية للوحدة دي", trk: "تراك", key: "الحل", keyhint: "حل الأول بنفسك، وبعدين قارن.", web: "تمارين إضافية أونلاين للفصل", ws: "ورقة عمل (PDF)", progress: "خلصت" },
    de: { lib: "Zurück zur Bibliothek", book: "Zurück zum Buch", unit: "Einheit", page: "Seite", orig: "Originalseite", hide: "Original ausblenden", ex: "Übung", listen: "Anhören", answers: "Meine Antworten", done: "Erledigt", prev: "Zurück", next: "Weiter", cd: "Audio", nocd: "Audio folgt", kap: "Kapitel", teil: "Teil", front: "Extras", save: "In Meine Wörter", saved: "Gespeichert", look: "Wörterbuch", of: "von", empty: "Für diesen Band gibt es noch keine Kursbuchseiten.", sync: "Deine Antworten werden gespeichert und mit deiner Lizenz synchronisiert.", lang: "Sprache", more: "Weitere Hörtexte dieser Einheit", trk: "Track", key: "Lösung", keyhint: "Erst selbst lösen, dann vergleichen.", web: "Online-Übungen zu Kapitel", ws: "Arbeitsblatt (PDF)", progress: "erledigt" }
  };
  // companion material of library books (word list, Redemittel, transcripts, solutions)
  [["en", { voc: "Word list", art: "Article trainer", red: "Useful phrases", sol: "Solutions", tx: "Transcript", score: "Best", again: "Again", mean: "my meaning", artq: "der, die or das?", fin: "Finished", wr: "Write on the page", wrOn: "Tap the spot on the page where you want to write", wrDone: "Done writing", wrN: "answers on this page" }],
   ["ar", { voc: "قائمة الكلمات", art: "تدريب أدوات التعريف", red: "عبارات مهمة", sol: "الحلول", tx: "نص التسجيل", score: "أفضل نتيجة", again: "من جديد", mean: "المعنى بتاعي", artq: "der ولا die ولا das؟", fin: "خلصت", wr: "اكتب على الصفحة", wrOn: "دوس على المكان اللي عاوز تكتب فيه في الصفحة", wrDone: "خلصت كتابة", wrN: "إجابة على الصفحة دي" }],
   ["de", { voc: "Wortliste", art: "Artikeltrainer", red: "Redemittel", sol: "Lösungen", tx: "Transkript", score: "Bestwert", again: "Nochmal", mean: "meine Bedeutung", artq: "der, die oder das?", fin: "Fertig", wr: "Auf die Seite schreiben", wrOn: "Tippen Sie auf die Stelle, an der Sie schreiben möchten", wrDone: "Fertig mit Schreiben", wrN: "Antworten auf dieser Seite" }]
  ].forEach(function (x) { Object.keys(x[1]).forEach(function (k) { if (T[x[0]]) T[x[0]][k] = x[1][k]; }); });
  var t = function (k) { return (T[LG] || T.en)[k] || T.en[k]; };
  var D = null, S = load(), UNIT = null;

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "{}"); s.a = s.a || {}; s.d = s.d || {}; return s; } catch (e) { return { a: {}, d: {} }; } }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  // natural German recordings from dabeideutsch.com (the same voices as the student app); browser voice when a word has none
  if (!window.DSpeak && /(^|\.)dabeideutsch\.com$/.test(location.hostname) && !document.getElementById("dabeiVoice")) { var vsc = document.createElement("script"); vsc.id = "dabeiVoice"; vsc.async = true; vsc.src = "https://dabeideutsch.com/test/speak.js"; document.head.appendChild(vsc); }
  function speak(txt) {
    if (window.DSpeak) return window.DSpeak.speak([["N", txt]], 0.9);
    try { var u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = 0.9; var v = speechSynthesis.getVoices().filter(function (x) { return /^de/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  // ---------- save + sync (merged into the band progress, so every device of the licence sees the answers) ----------
  var timer = null;
  function save() {
    S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    clearTimeout(timer); timer = setTimeout(push, 2500); stats();
  }
  function mergeKb(a, b) {
    var o = { a: {}, d: {}, t: Math.max(a.t || 0, b.t || 0) }, newer = (b.t || 0) >= (a.t || 0) ? b : a, older = newer === a ? b : a;
    ["a", "d"].forEach(function (k) { Object.assign(o[k], older[k] || {}, newer[k] || {}); });
    return o;
  }
  var SRV = null;   // last copy of the band progress seen on the server
  function push() {
    timer = null;
    fetch("/api/progress?band=" + N, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.ok) return;
      var data = j.data && typeof j.data === "object" ? j.data : {}, upd = Math.max(Date.now(), j.updated || 0);
      data.kb = mergeKb(data.kb || {}, S);
      return fetch("/api/progress?band=" + N, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: data, updated: upd }) })
        .then(function (r) { if (r.ok) SRV = { data: data, updated: upd }; });
    }).catch(function () {});
  }
  function pull() {
    return fetch("/api/progress?band=" + N, { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.ok) return;
      SRV = { data: j.data && typeof j.data === "object" ? j.data : {}, updated: j.updated || 0 };
      var kb = SRV.data.kb || {};
      S = mergeKb(S, kb); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      if ((S.t || 0) > (kb.t || 0)) timer = setTimeout(push, 1000);   // answers written while offline or just before a reload
    }).catch(function () {});
  }
  // leaving the page: send what is not synced yet at once (only applies if nobody wrote the band progress meanwhile)
  addEventListener("pagehide", function () {
    if (!timer) return; clearTimeout(timer); timer = null;
    if (SRV && navigator.sendBeacon) {
      var data = Object.assign({}, SRV.data); data.kb = mergeKb(data.kb || {}, S);
      if (navigator.sendBeacon("/api/progress?band=" + N, new Blob([JSON.stringify({ data: data, updated: SRV.updated })], { type: "application/json" }))) return;
    }
    push();
  });

  // ---------- words: select a word -> listen, dictionary, save to "My words" (/api/words) ----------
  var pop = el("div", "kb-pop"); pop.hidden = true; document.body.appendChild(pop);
  function saveWord(w, sent, btn) {
    fetch("/api/words", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.ok) throw 0;
      var W = (j.data && j.data.w) || {}, id = "kb:" + w.toLowerCase(), now = Date.now();
      if (!W[id] || W[id].x) W[id] = { de: w, en: "", ar: "", ex: sent.slice(0, 200), b: N, k: "kb:" + (UNIT ? UNIT.id : ""), box: 0, due: now, u: now };
      return fetch("/api/words", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: { w: W } }) });
    }).then(function (r) { if (r && r.ok) { btn.textContent = "✓ " + t("saved"); btn.disabled = true; } }).catch(function () { btn.textContent = "✗"; });
  }
  document.addEventListener("mouseup", wordPick); document.addEventListener("touchend", function () { setTimeout(wordPick, 10); });
  function wordPick(e) {
    if (e && e.target && pop.contains(e.target)) return;
    var sel = getSelection(), w = String(sel || "").trim().replace(/^[^\wäöüÄÖÜß]+|[^\wäöüÄÖÜß]+$/g, "");
    if (!w || w.length > 40 || /\s{2,}/.test(w) || !sel.rangeCount || !root.contains(sel.anchorNode)) { pop.hidden = true; return; }
    var r = sel.getRangeAt(0).getBoundingClientRect(), sent = (sel.anchorNode.parentElement || {}).textContent || w;
    pop.innerHTML = ""; pop.appendChild(el("b", "", w));
    var b1 = el("button", "", "🔊"); b1.onclick = function () { speak(w); };
    var b2 = el("a", "", t("look")); b2.href = "https://www.dwds.de/wb/" + encodeURIComponent(w); b2.target = "_blank"; b2.rel = "noopener";
    var b3 = el("button", "", "☆ " + t("save")); b3.onclick = function () { saveWord(w, sent, b3); };
    pop.appendChild(b1); pop.appendChild(b2); pop.appendChild(b3);
    pop.style.top = (scrollY + r.bottom + 6) + "px"; pop.style.left = Math.max(6, Math.min(innerWidth - 260, scrollX + r.left)) + "px"; pop.hidden = false;
  }

  // ---------- rendering ----------
  var GAP = /(_{3,}|…{1,}|\.{3,}|_ _ _)/;
  var WRITE = /ergänzen|schreiben|antworten|bilden|beantworten|notieren|formulieren|ordnen|markieren|kombinieren|finden|wie heißt|wie heißen|fragen|setzen|korrigieren|verbinden|was passt/i;
  function lineNode(txt, exId, idx, writable) {
    var row = el("div", "kb-line"), parts = txt.split(GAP), k = 0;
    if (parts.length > 1) {
      parts.forEach(function (p) {
        if (GAP.test(p)) { row.appendChild(field(exId + ":" + idx + ":" + (k++))); }
        else if (p) row.appendChild(el("span", "", p));
      });
    } else {
      row.appendChild(el("span", "", txt));
      if (writable && !/[.!?:)»“"]$/.test(txt.trim()) && txt.trim().length < 60) row.appendChild(field(exId + ":" + idx + ":e"));
    }
    var sp = el("button", "kb-say", "🔊"); sp.title = t("listen"); sp.onclick = function () { speak(txt.replace(GAP, " … ")); };
    row.appendChild(sp);
    return row;
  }
  function field(id) {
    var f = el("input", "kb-in"); f.type = "text"; f.autocomplete = "off"; f.spellcheck = false; f.setAttribute("lang", "de"); f.value = S.a[id] || "";
    f.style.width = Math.max(6, (f.value.length || 8) + 2) + "ch";
    f.oninput = function () { S.a[id] = f.value; f.style.width = Math.max(6, f.value.length + 2) + "ch"; save(); };
    return f;
  }
  function exercise(e, id, tr) {
    var box = el("section", "kb-ex"); box.id = "x-" + id;
    var h = el("div", "kb-exh"), no = el("span", "kb-no", e.no); h.appendChild(no);
    var ins = el("div", "kb-ins"); ins.appendChild(el("span", "", e.instr || t("ex")));
    if (LG !== "de" && tr && tr[LG]) { var x = el("small", "kb-tr", tr[LG]); if (LG === "ar") x.dir = "rtl"; ins.appendChild(x); }
    h.appendChild(ins);
    if (e.track && !e.aud) { var cd = el("span", "kb-cd", "" + e.track); cd.title = t("cd") + " " + e.track; h.appendChild(cd); }
    box.appendChild(h);
    if (e.aud) box.appendChild(player(e.aud, "" + t("trk") + " " + e.aud));
    if (e.key) {   // the publisher's answer key (with the Hörtext of listening exercises), folded so nobody peeks by accident
      var kd = el("details", "kb-key"), ks = el("summary", "", "✔ " + t("key"));
      ks.title = t("keyhint"); kd.appendChild(ks);
      var kt = el("div", "kb-key-t", e.key); kt.setAttribute("lang", "de"); kd.appendChild(kt);
      box._key = kd;
    }
    var dn = el("label", "kb-done"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!S.d[id];
    cb.onchange = function () { if (cb.checked) S.d[id] = 1; else delete S.d[id]; box.classList.toggle("ok", cb.checked); save(); };
    dn.appendChild(cb); dn.appendChild(document.createTextNode(" " + t("done"))); h.appendChild(dn);
    box.classList.toggle("ok", !!S.d[id]);
    return box;
  }
  function player(tr, label) {
    // the publisher's recording of this exercise (served only to this band's licence); speed for slow listening
    var w = el("div", "kb-aud"), lb = el("span", "kb-aud-l", label), a = el("audio"); a.controls = true; a.preload = "none";
    a.src = "/band" + N + "/kba/" + (UNIT ? UNIT.book : "") + "/" + tr + ".mp3";
    var sp = el("button", "kb-aud-s", "1×"); sp.type = "button"; sp.title = "Speed";
    sp.onclick = function () { var r = a.playbackRate === 1 ? 0.8 : a.playbackRate === 0.8 ? 0.65 : 1; a.playbackRate = r; sp.textContent = (r === 1 ? "1" : String(r)) + "×"; };
    w.appendChild(lb); w.appendChild(a); w.appendChild(sp);
    var x = UNIT && UNIT.tx && UNIT.tx[tr];
    if (x && x.l && x.l.length) {   // the publisher's transcript, hidden until the learner wants it (listen first)
      var d = el("details", "kb-tx"), sm = el("summary", "", "" + t("tx") + (x.a ? " · " + x.a : "")), body = el("div", "kb-tx-t"); body.setAttribute("lang", "de");
      x.l.forEach(function (l) { body.appendChild(el("p", "", l)); });
      d.appendChild(sm); d.appendChild(body); w.appendChild(d);
    }
    return w;
  }
  function notes(id) {
    var d = el("details", "kb-notes"), s = el("summary", "", "" + t("answers")), ta = el("textarea");
    ta.value = S.a[id + ":n"] || ""; ta.rows = 3; ta.setAttribute("lang", "de"); ta.spellcheck = true;
    ta.oninput = function () { S.a[id + ":n"] = ta.value; save(); };
    if (ta.value) d.open = true;
    d.appendChild(s); d.appendChild(ta); return d;
  }
  function writeLayer(pw, fig, id, wb, wn) {
    // the learner writes straight onto the original page: tap a spot, a field opens there; kept per page and synced.
    // Positions are in % of the page, so they stay in place on every screen size and in the enlarged view.
    var key = id + ":w", on = false, list = [];
    try { list = JSON.parse(S.a[key] || "[]"); } catch (e) { list = []; }
    function store() {
      list = list.filter(function (n) { return n[2] && n[2].trim(); });
      if (list.length) S.a[key] = JSON.stringify(list); else delete S.a[key];
      wn.textContent = list.length ? list.length + " " + t("wrN") : ""; save();
    }
    function field(n) {
      var f = el("input", "kb-wf"); f.type = "text"; f.value = n[2] || ""; f.setAttribute("lang", "de"); f.spellcheck = false; f.autocomplete = "off";
      f.style.left = n[0] + "%"; f.style.top = n[1] + "%"; f.setAttribute("aria-label", t("wr"));
      var fit = function () { f.style.width = Math.max(3, f.value.length + 1.5) + "ch"; }; fit();
      f.oninput = function () { n[2] = f.value; fit(); S.a[key] = JSON.stringify(list.filter(function (x) { return x[2]; })); save(); };
      f.onblur = function () { if (!f.value.trim()) { f.remove(); } store(); };
      f.onclick = function (e) { e.stopPropagation(); };
      pw.appendChild(f); return f;
    }
    list.forEach(field);
    function mode(v) { on = v; fig.classList.toggle("kb-writing", on); wb.textContent = on ? "✓ " + t("wrDone") : "✎ " + t("wr"); wb.setAttribute("aria-pressed", on ? "true" : "false"); wb.title = on ? "" : t("wrOn"); }
    wb.onclick = function () { mode(!on); if (on) fig.classList.remove("zoom"); };
    pw.onclick = function (e) {
      if (!on) { fig.classList.toggle("zoom"); return; }
      if (e.target.tagName === "INPUT") return;
      var r = pw.getBoundingClientRect();
      var n = [+(100 * (e.clientX - r.left) / r.width).toFixed(2), +(100 * (e.clientY - r.top) / r.height - 1.2).toFixed(2), ""];
      list.push(n); field(n).focus();
    };
    mode(false); store();
  }
  function libPage(u, pg) {
    // library book: the original page, the publisher's tracks printed on it, a done box and notes (no scanned text layer)
    var sec = el("article", "kb-page kb-lib"), head = el("div", "kb-ph"), id = u.id + ":" + pg.n + ":page";
    head.appendChild(el("b", "", pg.p > 0 ? t("page") + " " + pg.p : "\u00A0"));
    var dl = el("label", "kb-done"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!S.d[id];
    cb.onchange = function () { if (cb.checked) S.d[id] = 1; else delete S.d[id]; save(); };
    dl.appendChild(cb); dl.appendChild(document.createTextNode(" " + t("done"))); head.appendChild(dl); sec.appendChild(head);
    var au = pg.aud || [], host = sec;
    if (au.length > 3) { host = el("details", "kb-more"); host.appendChild(el("summary", "", "" + au.length + " × " + t("trk") + " " + au[0] + " – " + au[au.length - 1])); sec.appendChild(host); }
    au.forEach(function (tr) { host.appendChild(player(tr, "" + t("trk") + " " + tr)); });
    var fig = el("figure", "kb-img kb-img-lib"), im = el("img"); im.loading = "lazy"; im.alt = t("page") + " " + pg.p;
    im.src = "/band" + N + "/kb/" + u.book + "/p" + String(pg.n).padStart(3, "0") + ".webp";
    var pw = el("div", "kb-pw"); pw.appendChild(im); fig.appendChild(pw);
    var bar = el("div", "kb-wbar"), wb = el("button", "kb-wb"), wn = el("span", "kb-wn"); wb.type = "button";
    bar.appendChild(wb); bar.appendChild(wn); sec.appendChild(bar);
    writeLayer(pw, fig, id, wb, wn);
    sec.appendChild(fig); sec.appendChild(notes(id));
    return sec;
  }
  function renderPage(u, pg) {
    if (D.lib) return libPage(u, pg);
    var sec = el("article", "kb-page"), head = el("div", "kb-ph");
    head.appendChild(el("b", "", t("page") + " " + pg.p));
    var tg = el("button", "kb-tg", "" + t("orig")); head.appendChild(tg); sec.appendChild(head);
    var wrap = el("div", "kb-cols"), img = el("figure", "kb-img"), dig = el("div", "kb-dig");
    var im = el("img"); im.loading = "lazy"; im.alt = t("page") + " " + pg.p; im.src = "/band" + N + "/kb/" + u.book + "/p" + String(pg.n).padStart(3, "0") + ".webp";
    im.onclick = function () { img.classList.toggle("zoom"); };
    img.appendChild(im);
    var wide = matchMedia("(min-width: 1000px)").matches; img.hidden = !wide;
    tg.onclick = function () { img.hidden = !img.hidden; tg.textContent = "" + (img.hidden ? t("orig") : t("hide")); };
    tg.textContent = "" + (img.hidden ? t("orig") : t("hide"));
    var cur = null, curId = null, li = 0;
    (pg.els || []).forEach(function (e) {
      if (e.t === "ex") {
        if (cur) { cur.appendChild(notes(curId)); if (cur._key) cur.appendChild(cur._key); }
        curId = u.id + ":" + pg.n + ":" + e.no; cur = exercise(e, curId, e.tr); cur.dataset.w = WRITE.test(e.instr || "") ? "1" : ""; dig.appendChild(cur); li = 0; return;
      }
      var host = cur || dig, wr = cur && cur.dataset.w === "1", id = curId || (u.id + ":" + pg.n + ":_");
      if (e.t === "row") {
        var r = el("div", e.cells.length === 2 ? "kb-row kb-row2" : "kb-row"); r.style.gridTemplateColumns = "repeat(" + Math.min(e.cells.length, 6) + ", minmax(0,1fr))";
        e.cells.forEach(function (c) { var cell = el("div", "kb-cell"); cell.appendChild(lineNode(c, id, li++, wr)); r.appendChild(cell); });
        host.appendChild(r);
      } else if (e.t === "p" && !cur && e.lines && e.lines.length === 1 && e.lines[0].length < 48 && !/[.!?,;:]$/.test(e.lines[0])) {
        host.appendChild(el("h3", "kb-h", e.lines[0]));   // a section title outside the exercises
      } else if (e.t === "p") {
        var p = el("div", "kb-p"); (e.lines || []).forEach(function (l) { p.appendChild(lineNode(l, id, li++, wr)); }); host.appendChild(p);
      } else if (e.t === "h") host.appendChild(el("h3", "kb-h", e.text));
    });
    if (cur) { cur.appendChild(notes(curId)); if (cur._key) cur.appendChild(cur._key); }
    wrap.appendChild(img); wrap.appendChild(dig); sec.appendChild(wrap);
    return sec;
  }
  function extras(u, main) {
    // word list (own meaning per word, saved), article trainer, Redemittel, solutions per exercise
    if (u.voc && u.voc.length) {
      var wv = el("details", "kb-more kb-voc"); wv.appendChild(el("summary", "", "" + t("voc") + " (" + u.voc.length + ")"));
      var g = null, tb = null;
      u.voc.forEach(function (v, i) {
        if (v.g !== g || !tb) { g = v.g; if (g) { var hh = el("h3", "", g); hh.setAttribute("lang", "de"); wv.appendChild(hh); } tb = el("div", "kb-vl"); wv.appendChild(tb); }
        var row = el("div", "kb-vr"), w = el("span", "kb-vw", (v.a ? v.a + " " : "") + v.w + (v.pl ? ", " + v.pl : "") + (v.x ? " (" + v.x + ")" : ""));
        w.setAttribute("lang", "de"); w.dir = "ltr";
        var sp = el("button", "kb-say", "🔊"); sp.type = "button"; sp.title = t("listen"); sp.onclick = function () { speak((v.a ? v.a + " " : "") + v.w.split(",")[0]); };
        var id = u.id + ":v" + i, f = el("input", "kb-vm"); f.type = "text"; f.placeholder = t("mean"); f.value = S.a[id] || ""; f.setAttribute("aria-label", t("mean") + ": " + v.w);
        f.oninput = function () { if (f.value) S.a[id] = f.value; else delete S.a[id]; save(); };
        row.appendChild(sp); row.appendChild(w); row.appendChild(f); tb.appendChild(row);
      });
      main.appendChild(wv);
      var nouns = u.voc.filter(function (v) { return v.a; });
      if (nouns.length >= 4) main.appendChild(artTrainer(u, nouns));
    }
    if (u.red && u.red.length) {
      var rd = el("details", "kb-more kb-red"); rd.appendChild(el("summary", "", "" + t("red") + " (" + u.red.length + ")"));
      var gg = null, ul = null;
      u.red.forEach(function (r) {
        if (r.g !== gg || !ul) { gg = r.g; if (gg) { var h3 = el("h3", "", gg); h3.setAttribute("lang", "de"); rd.appendChild(h3); } ul = el("ul"); rd.appendChild(ul); }
        var li = el("li"), sp = el("button", "kb-say", "🔊"); sp.type = "button"; sp.onclick = function () { speak(r.t); };
        var tx = el("span", "", r.t); tx.setAttribute("lang", "de"); li.appendChild(sp); li.appendChild(tx); ul.appendChild(li);
      });
      main.appendChild(rd);
    }
    if (u.keys && u.keys.length) {   // one fold per exercise, so a learner checks only the one just done
      var ks = el("details", "kb-more kb-sol"); ks.appendChild(el("summary", "", "✔ " + t("sol") + " (" + u.keys.length + ")"));
      u.keys.forEach(function (k) {
        var d = el("details", "kb-key"); d.appendChild(el("summary", "", t("ex") + " " + k.a));
        var b = el("div", "kb-key-t", k.t); b.setAttribute("lang", "de"); d.appendChild(b); ks.appendChild(d);
      });
      main.appendChild(ks);
    }
  }
  function artTrainer(u, nouns) {
    // der/die/das for every noun of the Lektion, in random order; wrong ones come back at the end; best score kept
    var box = el("details", "kb-more kb-art"), sid = u.id + ":art";
    var sm = el("summary", "", "" + t("art") + (S.a[sid] ? " · " + t("score") + " " + S.a[sid] : "")); box.appendChild(sm);
    var stage = el("div", "kb-art-s"); box.appendChild(stage);
    function run() {
      var q = nouns.slice().sort(function () { return Math.random() - 0.5; }), first = {}, right = 0, total = q.length;
      function next() {
        stage.innerHTML = "";
        if (!q.length) {
          var res = right + "/" + total, best = S.a[sid] ? +S.a[sid].split("/")[0] : -1;
          if (right > best) { S.a[sid] = res; save(); sm.textContent = "" + t("art") + " · " + t("score") + " " + res; }
          stage.appendChild(el("p", "kb-art-r", "✓ " + t("fin") + ": " + res));
          var ag = el("button", "kb-art-b", "↻ " + t("again")); ag.type = "button"; ag.onclick = run; stage.appendChild(ag); return;
        }
        var v = q[0];
        stage.appendChild(el("small", "", t("artq") + " · " + Math.min(total, Object.keys(first).length + 1) + "/" + total));
        var w = el("p", "kb-art-w", v.w); w.setAttribute("lang", "de"); w.dir = "ltr"; stage.appendChild(w);
        var row = el("div", "kb-art-o");
        ["der", "die", "das"].forEach(function (a) {
          var b = el("button", "kb-art-b", a); b.type = "button";
          b.onclick = function () {
            [].forEach.call(row.children, function (x) { x.disabled = true; if (x.textContent === v.a) x.classList.add("ok"); });
            var hit = a === v.a; if (!hit) b.classList.add("no");
            if (!(v.w in first)) { first[v.w] = hit; if (hit) right++; }
            q.shift(); if (!hit) q.push(v);   // retry the wrong ones
            var fb = el("p", hit ? "kb-art-f ok" : "kb-art-f no", (hit ? "✓ " : "✗ ") + v.a + " " + v.w + (v.pl ? ", " + v.pl : "")); fb.setAttribute("lang", "de"); stage.appendChild(fb);
            speak(v.a + " " + v.w);
            setTimeout(next, hit ? 900 : 1800);
          };
          row.appendChild(b);
        });
        stage.appendChild(row);
      }
      next();
    }
    box.addEventListener("toggle", function () { if (box.open && !stage.childNodes.length) run(); });
    return box;
  }
  function unitLabel(u) { return (u.k ? t("kap") + " " + u.k + (u.teil !== "-" ? " · " + t("teil") + " " + u.teil : "") + " – " : "") + u.title; }
  function exIds(u) { var a = []; if (D.lib) return u.pages.map(function (pg) { return u.id + ":" + pg.n + ":page"; }); u.pages.forEach(function (pg) { (pg.els || []).forEach(function (e) { if (e.t === "ex") a.push(u.id + ":" + pg.n + ":" + e.no); }); }); return a; }
  function stats() {
    if (!UNIT) return; var ids = exIds(UNIT), d = ids.filter(function (i) { return S.d[i]; }).length, s = document.getElementById("kbStat");
    if (s) s.textContent = ids.length ? d + " " + t("of") + " " + ids.length + " " + t("progress") : "";
    var o = document.querySelector("#kbSel option[value='" + UNIT.id + "']"); if (o) o.textContent = (ids.length && d === ids.length ? "✓ " : "") + unitLabel(UNIT);
  }
  function show(id, page) {
    var us = D.units, i = Math.max(0, us.findIndex(function (u) { return u.id === id; })), u = us[i]; UNIT = u;
    try { localStorage.setItem(KEY + ":last", u.id); } catch (e) {}
    var main = document.getElementById("kbMain"); main.innerHTML = "";
    var h = el("header", "kb-uh"); h.appendChild(el("small", "", u.bt)); h.appendChild(el("h1", "", unitLabel(u))); var st = el("div", "kb-stat"); st.id = "kbStat"; h.appendChild(st);
    main.appendChild(h);
    if (u.aud && u.aud.length) {
      var mo = el("details", "kb-more"); mo.appendChild(el("summary", "", "" + t("more") + " (" + u.aud.length + ")"));
      u.aud.forEach(function (a) { mo.appendChild(player(a.tr, a.label + " · " + t("trk") + " " + a.tr)); });
      main.appendChild(mo);
    }
    if (u.web && u.web.length) {   // the publisher's free online exercises and worksheets of this Kapitel
      var wb = el("details", "kb-more kb-web"); wb.appendChild(el("summary", "", "" + t("web") + " " + u.k + " (" + u.web.length + ")"));
      var ul = el("ul");
      u.web.forEach(function (w) {
        var li = el("li"), a = el("a", "", w.t); a.href = w.u; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("lang", "de");
        li.appendChild(a); if (w.f === "pdf") li.appendChild(el("span", "kb-web-k", " · " + t("ws")));
        if (w.d && w.f !== "pdf") { var dd = el("small", "", w.d); dd.setAttribute("lang", "de"); li.appendChild(dd); }
        ul.appendChild(li);
      });
      wb.appendChild(ul); main.appendChild(wb);
    }
    if (u.key) {   // the solutions (and Hörtexte) of the practice test
      var tk = el("details", "kb-key kb-ukey"); tk.appendChild(el("summary", "", "✔ " + t("key") + " – " + u.title));
      var tt = el("div", "kb-key-t", u.key); tt.setAttribute("lang", "de"); tk.appendChild(tt); main.appendChild(tk);
    }
    extras(u, main);
    u.pages.forEach(function (pg) { var a = renderPage(u, pg); a.id = "p" + pg.n; main.appendChild(a); });
    var nav = el("nav", "kb-nav");
    if (i > 0) { var pv = el("a", "", "← " + t("prev")); pv.href = "#u=" + us[i - 1].id; nav.appendChild(pv); } else nav.appendChild(el("span"));
    if (i < us.length - 1) { var nx = el("a", "", t("next") + " →"); nx.href = "#u=" + us[i + 1].id; nav.appendChild(nx); }
    main.appendChild(nav);
    document.getElementById("kbSel").value = u.id; stats();
    if (page) { var tgt = document.getElementById("p" + page); if (tgt) tgt.scrollIntoView(); } else scrollTo(0, 0);
  }
  function route() { var m = location.hash.match(/u=([A-Za-z0-9-]+)(?:&p=(\d+))?/); var last = null; try { last = localStorage.getItem(KEY + ":last"); } catch (e) {} show(m ? m[1] : (last || D.units[0].id), m && m[2]); }
  function frame() {
    root.innerHTML = "";
    if (LG === "ar") document.documentElement.dir = "ltr";
    var top = el("div", "kb-top"), back = el("a", "kb-back", "← " + t(D.lib ? "lib" : "book")); back.href = D.lib ? "/" + D.lib : "/band" + N + "/";
    var sel = el("select"); sel.id = "kbSel"; sel.setAttribute("aria-label", t("unit"));
    var groups = {};
    D.units.forEach(function (u) {
      var g = u.k ? u.bt + " · " + t("kap") + " " + u.k : u.bt + " · " + t("front");
      if (!groups[g]) { groups[g] = el("optgroup"); groups[g].label = g; sel.appendChild(groups[g]); }
      var o = el("option", "", unitLabel(u)); o.value = u.id; groups[g].appendChild(o);
    });
    sel.onchange = function () { location.hash = "u=" + sel.value; };
    var lg = el("div", "kb-lg"); ["en", "ar", "de"].forEach(function (l) { var b = el("button", l === LG ? "on" : "", l === "ar" ? "ع" : l.toUpperCase()); b.onclick = function () { LG = l; try { localStorage.setItem("dabei-explain", l); } catch (e) {} frame(); route(); }; lg.appendChild(b); });
    top.appendChild(back); top.appendChild(sel); top.appendChild(lg); root.appendChild(top);
    var m = el("main"); m.id = "kbMain"; root.appendChild(m);
    var f = el("footer", "kb-foot", t("sync")); if (LG === "ar") f.dir = "rtl"; root.appendChild(f);
  }
  Promise.all([fetch("/band" + N + "/kursbuch.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }), pull()]).then(function (a) {
    D = a[0];
    if (!D || !D.units || !D.units.length) { root.innerHTML = ""; root.appendChild(el("p", "kb-load", t("empty"))); return; }
    frame(); route(); addEventListener("hashchange", route);
  }).catch(function () { root.innerHTML = ""; root.appendChild(el("p", "kb-load", t("empty"))); });
})();
