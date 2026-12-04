/* Easy German A1 – interactive edition. No build step, no external libraries.
   Data: window.BOOK (book-data.js, generated from 02_content). Storage: localStorage only (this device). */
(function () {
  "use strict";
  if (!window.BOOK || !window.BOOK.chapters) return;   // chapter data not loaded (expired, missing): book-data.js already sends the visitor on
  const B = window.BOOK, CH = B.chapters, KEY = "eg-a1-band" + B.book.no;
  if (!CH.some(ch => (ch.transcript || []).some(s => s.e != null)))
    fetch("/band" + B.book.no + "/timing.json").then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.chapters) return;
      CH.forEach(ch => { const x = j.chapters[ch.kap]; if (x && ch.transcript && x.n === ch.transcript.length && x.video === ch.video_id) ch.transcript.forEach((s, i) => { s.t = x.t[i]; s.e = x.e[i]; }); });
      document.querySelectorAll(".seg[data-i] .ts").forEach(b => { const m = location.hash.match(/^#k(\d+)/), ch = m && CH.find(c => c.kap == m[1]), s = ch && ch.transcript[b.closest(".seg").dataset.i]; if (s) { b.dataset.t = s.t; b.textContent = Math.floor(s.t / 60) + ":" + String(Math.floor(s.t % 60)).padStart(2, "0"); } });
    }).catch(() => {});
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mmss = s => { s = Math.floor(s || 0); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  const norm = s => String(s).trim().toLowerCase().replace(/[.!?,;:„“"'’]/g, "").replace(/\s+/g, " ");
  const say = m => { $("#live").textContent = m; };

  // ---------- storage ----------
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.ex = S.ex || {}; S.cards = S.cards || {}; S.notes = S.notes || {}; S.opened = S.opened || {}; S.cando = S.cando || {}; S.done = S.done || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ } };

  // ---------- TTS (generic browser voice, clearly labelled) ----------
  const canTTS = "speechSynthesis" in window;
  function speak(t) {
    t = t.replace(/\(.*?\)/g, "");
    if (window.DSpeak) return DSpeak.speak([["N", t]], 0.85);   // natural recorded voice where there is one
    if (!canTTS) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = "de-DE"; u.rate = 0.85;
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith("de")); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  // ---------- YouTube player ----------
  let YTready = false, player = null, pollTimer = null, curChapter = null, follow = true;
  window.onYouTubeIframeAPIReady = () => { YTready = true; };
  function loadYT() {
    if (window.YT || document.getElementById("ytapi")) return;
    const s = document.createElement("script"); s.id = "ytapi"; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
  }
  const LOCAL_FILE = location.protocol === "file:";
  function mountPlayer(ch, startAt) {
    const host = $("#ytHost"); if (!host) return;
    if (LOCAL_FILE) {   // YouTube blocks embeds without a website origin (error 153) → explain + direct link
      host.innerHTML = `<div class="poster" style="background-image:url(img/${ch.video_id}.jpg)"><div class="localnote"><b>Video im Buch abspielen:</b> Bitte die interaktive Ausgabe über die Website öffnen (nicht als Datei). <br><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${ch.video_id}&t=${Math.floor(startAt || 0)}s">▶ Auf YouTube ansehen</a></div></div>`;
      return;
    }
    loadYT();
    const go = () => {
      if (!(window.YT && YT.Player)) { setTimeout(go, 200); return; }
      host.innerHTML = '<div id="yt"></div>';
      player = new YT.Player("yt", { videoId: ch.video_id, playerVars: { start: Math.floor(startAt || 0), autoplay: 1, rel: 0, cc_load_policy: 0, playsinline: 1, origin: location.origin, enablejsapi: 1, widget_referrer: location.href },
        events: { onReady: () => startPoll(ch) } });
    };
    go();
    // fallback if API cannot load (offline, blocked)
    setTimeout(() => { if (!player) $("#ytFallback") && ($("#ytFallback").hidden = false); }, 6000);
  }
  function seek(ch, t) {
    if (player && player.seekTo) { player.seekTo(Math.max(0, t - 0.15), true); player.playVideo && player.playVideo(); }
    else if ($("#ytHost")) mountPlayer(ch, t);
    else window.open(`https://www.youtube.com/watch?v=${ch.video_id}&t=${Math.floor(t)}s`, "_blank", "noopener");
  }
  function startPoll(ch) {
    clearInterval(pollTimer);
    const T = ch.transcript, LEAD = 0.1;
    let last = -1, rep = -1, repAt = 0;
    pollTimer = setInterval(() => {
      const box = $(".transcript");
      if (box && !box._egUser) {
        box._egUser = true;
        const pause = () => { box._egUntil = Date.now() + 8000; };
        ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach(ev => box.addEventListener(ev, pause, { passive: true }));
      }
      if (!player || !player.getCurrentTime) return;
      let t = +player.getCurrentTime() || 0; const now = performance.now();
      const playing = player.getPlayerState && player.getPlayerState() === 1;
      if (t !== rep) { rep = t; repAt = now; }
      else if (playing) t = rep + Math.min(1, (now - repAt) / 1000) * ((player.getPlaybackRate && player.getPlaybackRate()) || 1);
      let lo = 0, hi = T.length - 1, idx = -1;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (+T[m].t <= t + LEAD) { idx = m; lo = m + 1; } else hi = m - 1; }
      const segs = $$(".seg");
      if (idx === last && (idx < 0 || (segs[idx] && segs[idx].classList.contains("on")))) return;
      if (segs[last]) segs[last].classList.remove("on");
      last = idx;
      if (idx < 0 || !segs[idx]) return;
      const el = segs[idx]; el.classList.add("on");
      if (!follow || !box || Date.now() < (box._egUntil || 0) || box.scrollHeight <= box.clientHeight) return;
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      const h = Math.min(el.offsetHeight, box.clientHeight - 60);
      if (top < box.scrollTop + 30 || top + h > box.scrollTop + box.clientHeight - 30) {
        const target = Math.max(0, top - Math.max(30, Math.min(box.clientHeight / 3, box.clientHeight - h - 30)));
        box.scrollTo({ top: target, behavior: Math.abs(target - box.scrollTop) > box.clientHeight ? "auto" : "smooth" });
      }
    }, 100);
  }
  function stopPlayer() { clearInterval(pollTimer); if (player && player.destroy) try { player.destroy(); } catch (e) {} player = null; }

  // ---------- routing ----------
  function nav(view, kap, tab) {
    stopPlayer(); recStop();
    location.hash = view === "ch" ? `#k${kap}/${tab || "start"}` : `#${view}`;
  }
  window.addEventListener("hashchange", route);
  function route() {
    const h = location.hash.slice(1) || "home"; const m = h.match(/^k(\d+)\/?(\w+)?/);
    $$(".topnav button").forEach(b => b.removeAttribute("aria-current"));
    $("#sidebar").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false");
    stopPlayer();
    if (m) { const ch = CH.find(c => c.kap == m[1]); if (ch) return renderChapter(ch, ({ grammatik: "grammar", wortschatz: "words", uebungen: "practice", "übungen": "practice", sprechen: "speak", transkript: "video" })[(m[2] || "").toLowerCase()] || m[2] || "start"); }
    const b = $(`.topnav [data-view="${h}"]`); if (b) b.setAttribute("aria-current", "page");
    ({ flash: renderFlash, mywords: renderMyWords, progress: renderProgress }[h] || renderHome)();
    $("#main").focus({ preventScroll: true }); window.scrollTo(0, 0);
  }

  // ---------- sidebar ----------
  function sidebar(active) {
    $("#chapterList").innerHTML = CH.map(c => `<li><button data-kap="${c.kap}" ${active == c.kap ? 'aria-current="true"' : ""}>
      <span class="num">${c.kap}</span><span class="t">${esc(c.title_de)}<span class="s">${esc(c.title_en)}</span></span>${S.done[c.kap] ? '<span class="done" aria-label="erledigt">✓</span>' : ""}</button></li>`).join("");
    $$("#chapterList button").forEach(b => b.onclick = () => nav("ch", b.dataset.kap));
  }

  function renderHome() {
    sidebar();
    $("#main").innerHTML = `<div class="hero"><div class="wrap"><div class="k">${esc(B.series)} · ${esc(B.book.label)} · ${esc(B.book.code)}</div>
      <div class="home-hero"><img class="cover" src="img/cover.jpg" alt="Buchcover" onerror="this.style.display='none'"><div><h1>${esc(B.book.subtitle)}</h1><p class="hook">${CH.length} Kapitel – jedes Kapitel ist ein echtes Easy-German-Video. Watch, read along, learn the words, practise and speak.</p>
      <p class="hook" style="font-size:15px;color:#A8C2A4">So geht's: Kapitel wählen → Start → Video &amp; Transkript → Wortschatz → Grammatik → Übungen → Sprechen. Gespeicherte Wörter (☆) werden zu Karteikarten.</p>
      ${CH.length ? `<button class="btn" id="continue">▶ ${resumeLabel()}</button>` : ""}</div></div></div></div>
      <div class="wrap"><div class="sec-title"><span class="l">≡</span><h2>Kapitel</h2></div>
      <div class="chapter-cards">${CH.map(c => `<button data-kap="${c.kap}"><img src="img/${c.video_id}.jpg" alt=""><div class="c"><span>Kapitel ${c.kap} · ${mmss(c.duration_s)} min</span><b>${esc(c.title_de)}</b><span>${esc(c.title_en)}</span>${progressBar(c)}</div></button>`).join("")}</div>
      <p class="notice" style="margin-top:20px">${esc(B.edition)}. Transcripts are based on the videos' German captions, edited and corrected; human audio verification is pending.</p></div>`;
    $$(".chapter-cards button").forEach(b => b.onclick = () => nav("ch", b.dataset.kap));
    if ($("#continue")) $("#continue").onclick = () => nav("ch", resumeKap());
  }
  function resumeKap() { const open = CH.filter(c => S.opened[c.kap] && !S.done[c.kap]).sort((a, b) => S.opened[b.kap] - S.opened[a.kap]); return (open[0] || CH.find(c => !S.done[c.kap]) || CH[0]).kap; }
  function resumeLabel() { return Object.keys(S.opened).length ? `Weiterlernen: Kapitel ${resumeKap()}` : "Jetzt starten: Kapitel " + CH[0].kap; }
  function chapterScore(c) {
    const ids = exIds(c); let got = 0, max = 0;
    ids.forEach(id => { const r = S.ex[id]; if (r) { got += r.got; max += r.max; } });
    return { done: ids.filter(id => S.ex[id]).length, total: ids.length, got, max };
  }
  function exIds(c) { return ["w1", "w2", ...c.exercises.filter(e => e.type !== "open").map(e => "e" + e.id)].map(x => `${c.kap}:${x}`); }
  function progressBar(c) { const s = chapterScore(c); const p = s.total ? Math.round(100 * s.done / s.total) : 0; return `<div class="bar" title="${p}%" role="img" aria-label="Fortschritt ${p}%"><i style="width:${p}%"></i></div>`; }

  // ---------- chapter ----------
  const TABS = [["start", "Start"], ["video", "Video & Transkript"], ["words", "Wortschatz"], ["grammar", "Grammatik"], ["practice", "Übungen"], ["speak", "Sprechen"]];
  function renderChapter(ch, tab) {
    curChapter = ch; S.opened[ch.kap] = Date.now(); save(); sidebar(ch.kap);
    $("#main").innerHTML = `<div class="hero"><div class="wrap"><div class="k">Kapitel ${ch.kap} · Video ${ch.episode} der A1-Playlist</div>
      <h1>${esc(ch.title_de)}</h1><div class="sub">${esc(ch.title_en)}</div></div></div>
      <div class="tabs"><div class="wrap" role="tablist">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" data-tab="${k}">${l}</button>`).join("")}</div></div>
      <div class="wrap" id="tabBody" role="tabpanel"></div>`;
    $$(".tabs button").forEach(b => b.onclick = () => { location.hash = `#k${ch.kap}/${b.dataset.tab}`; });
    ({ start: tStart, video: tVideo, words: tWords, grammar: tGrammar, practice: tPractice, speak: tSpeak }[tab] || tStart)(ch, $("#tabBody"));
    window.scrollTo(0, 0);
  }
  const sec = (l, t) => `<div class="sec-title"><span class="l">${l}</span><h2>${t}</h2></div>`;

  function tStart(ch, el) {
    const m = ch.meet_episode;
    el.innerHTML = `<div class="grid2" style="margin-top:18px">
      <div><img src="img/${ch.video_id}.jpg" alt="Episode image: ${esc(ch.video_title)}" style="width:100%;border-radius:12px">
        <p class="notice">Episode image © Easy German · „${esc(ch.video_title)}“ · ${mmss(ch.duration_s)} min</p></div>
      <div><p style="font-size:19px">${esc(ch.hook)}</p>
        <div class="card"><b>In diesem Kapitel · In this chapter</b><ul class="goals">${ch.outcomes.map(o => `<li>${esc(o.de)}<i>${esc(o.en)}</i></li>`).join("")}</ul></div>
        <button class="btn" id="goVideo">▶ Video & Transkript</button></div></div>
      ${ch.frames && ch.frames.length ? `${sec("▶", "Szenen aus dem Video")}<div class="scenes">${ch.frames.map(f => `<button class="scene" data-t="${f.t}"><img src="img/${f.file}" alt="Szene bei ${mmss(f.t)}" loading="lazy"><span>${mmss(f.t)}${f.approx ? " ca." : ""} · ${esc(f.caption)}</span></button>`).join("")}</div>` : ""}
      ${sec("A", "Das Video")}
      <div class="card"><span class="tag">Editorial introduction</span><p>${esc(m.intro)}</p><p class="notice"><b>Format:</b> ${esc(m.format)}${m.speakers && m.speakers.length ? ` · <b>Im Video:</b> ${esc(m.speakers.join(", "))}` : ""}</p></div>
      <div class="card"><b>Vor dem Sehen · Before you watch</b><ol>${m.before_watch.map(p => `<li>${esc(p)}</li>`).join("")}</ol>
        <label for="pred">Your predictions / Ihre Notizen:</label><textarea id="pred">${esc(S.notes[ch.kap + ":pred"] || "")}</textarea></div>
      ${ch.culture_note && ch.culture_note.text ? `<div class="card" style="background:var(--tint)"><b>🌍 Landeskunde · ${esc(ch.culture_note.title)}</b><p>${esc(ch.culture_note.text)}</p></div>` : ""}`;
    $("#goVideo").onclick = () => { location.hash = `#k${ch.kap}/video`; };
    $$(".scene", el).forEach(b => b.onclick = () => { PENDING_SEEK = +b.dataset.t; location.hash = `#k${ch.kap}/video`; });
    $("#pred").oninput = e => { S.notes[ch.kap + ":pred"] = e.target.value; save(); };
  }

  function vocabTerms(ch) {
    const t = new Set();
    ch.vocabulary.forEach(v => v.de.replace(/\(.*?\)/g, "").split(/[\/,;]/).forEach(p => { p = p.trim().replace(/^(sich|etwas|jdm\.|jdn\.|etw\.)\s+/, ""); if (p.length > 2 && p.length < 30) t.add(p); }));
    return [...t].sort((a, b) => b.length - a.length);
  }
  function hl(text, terms) {
    let h = esc(text); if (!terms.length) return h;
    const re = new RegExp("(?<![\\wäöüÄÖÜß])(" + terms.map(x => esc(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\wäöüÄÖÜß])", "gi");
    return h.replace(re, "<mark>$1</mark>");
  }
  let PENDING_SEEK = null;
  function frameAt(ch, s) { const f = s.frame || (ch.frames || []).find(x => x.seg === s.id); return f ? `<figure class="tframe"><img src="img/${f.file}" alt="Szene bei ${mmss(f.t)}" loading="lazy"><figcaption>Szene · ${mmss(f.t)}${f.approx ? " ca." : ""}</figcaption></figure>` : ""; }
  function tVideo(ch, el) {
    const terms = vocabTerms(ch), vt = ch.viewing_tasks;
    el.innerHTML = `<div class="player-wrap">
      <div class="player"><div class="ratio" id="ytHost"><div class="poster" style="background-image:url(img/${ch.video_id}.jpg)"><button id="playBtn">▶ Video abspielen</button></div></div>
        <p id="ytFallback" class="notice" hidden>The video player could not load. <a href="https://www.youtube.com/watch?v=${ch.video_id}" target="_blank" rel="noopener">Open the video on YouTube ↗</a></p>
        <div class="pctl"><button class="btn sm sec" id="rw">⟲ 5 s</button><label>Tempo <select id="rate"><option>0.75</option><option selected>1</option><option>1.25</option></select></label>
          <label><input type="checkbox" id="follow" checked> Transkript folgt dem Video</label></div>
        ${exBlock(ch, { id: "w1", type: "mc", title_de: "Erstes Sehen: Worum geht es?", skill: "Hören · Global", instruction_de: "Sehen Sie das ganze Video. Sie müssen nicht jedes Wort verstehen.", instruction_en: vt.first_watch.instruction, items: vt.first_watch.items }, ch.exnum.first)}
        ${exBlock(ch, { id: "w2", type: "mc", title_de: "Zweites Sehen: Details", skill: "Hören · Detail", instruction_de: "Sehen Sie das Video noch einmal.", instruction_en: vt.second_watch.instruction, items: vt.second_watch.items }, ch.exnum.second)}
      </div>
      <div><div class="toggles"><span class="tag v">Original video dialogue</span><label><input type="checkbox" id="showSp" checked> Sprecher</label></div>
        <div class="transcript" role="list" aria-label="Transkript">${ch.transcript.map((s, i) => `${frameAt(ch, s)}<div class="seg ${s.kind === "keyword" ? "kw" : ""}" role="listitem" data-i="${i}">
          <button class="ts" data-t="${s.t}" aria-label="Video ab ${mmss(s.t)} abspielen">${mmss(s.t)}</button>
          <div>${s.speaker && s.kind !== "keyword" ? `<span class="sp">${esc(s.speaker)}</span>` : ""}${s.kind === "keyword" ? "★ " + esc(s.text) : hl(s.text, terms)}${s.flag ? `<span class="flag" title="${esc(s.note || "")}">unklar</span>` : ""}</div></div>`).join("")}</div>
        <p class="notice">Transcript edited for reading (punctuation and speaker labels added, recognition errors corrected). Click any line to jump to that moment in the video.</p></div></div>`;
    $("#playBtn").onclick = () => mountPlayer(ch, 0);
    if (PENDING_SEEK !== null) { const t = PENDING_SEEK; PENDING_SEEK = null; mountPlayer(ch, t); }
    $$(".seg").forEach(s => s.onclick = () => seek(ch, ch.transcript[s.dataset.i].t));
    $("#rw").onclick = () => player && player.getCurrentTime && player.seekTo(Math.max(0, player.getCurrentTime() - 5), true);
    $("#rate").onchange = e => player && player.setPlaybackRate && player.setPlaybackRate(+e.target.value);
    $("#follow").onchange = e => { follow = e.target.checked; };
    $("#showSp").onchange = e => $$(".seg .sp").forEach(x => x.hidden = !e.target.checked);
    wireExercises(ch, el);
  }

  const art = a => ["der", "die", "das"].includes(a) ? `<span class="art ${a}">${a}</span> ` : "";
  const LVL = { core: "Kern", expression: "Ausdruck", extra: "Extra", recognition: "Verstehen" };
  function cardId(ch, v) { return `${ch.kap}:${v.id}`; }
  function tWords(ch, el) {
    el.innerHTML = `${sec("D", "Wortschatz")}
      <p class="notice"><span class="art der">der</span> masculine <span class="art die">die</span> feminine <span class="art das">das</span> neuter · ☆ = save to “Meine Wörter” and the flashcards${canTTS ? " · 🔊 = computer voice (not from the video)" : ""}</p>
      <div class="vgrid">${ch.vocabulary.map(v => `<div class="vcard ${v.level}">${v.frame ? `<img class="vphoto" src="img/${v.frame}" alt="" loading="lazy">` : ""}<span class="lvl">${LVL[v.level] || ""}</span>
        <h3>${art(v.article)}${esc(v.de)}</h3>${v.plural ? `<div class="notice">Plural: ${esc(v.plural)}</div>` : ""}
        <p class="en">${esc(v.en)} ${v.pos ? `· ${esc(v.pos)}` : ""}</p>
        ${v.example_video ? `<p class="ex"><span class="lab">Video</span>„${esc(v.example_video.text)}“ ${v.example_video.t != null ? `<button class="btn sm sec jump" data-t="${v.example_video.t}">▶ ${mmss(v.example_video.t)}</button>` : ""}</p>` : ""}
        ${v.example_new ? `<p class="ex"><span class="lab">Beispiel</span>${esc(v.example_new)}</p>` : ""}
        ${v.collocation ? `<p class="ex notice">Muster: ${esc(v.collocation)}</p>` : ""}${v.note ? `<p class="ex notice">${esc(v.note)}</p>` : ""}
        <div class="acts"><button class="btn sm sec star" data-id="${v.id}" aria-pressed="${!!S.cards[cardId(ch, v)]}">${S.cards[cardId(ch, v)] ? "★ gespeichert" : "☆ speichern"}</button>
        ${canTTS ? `<button class="btn sm sec tts" data-say="${esc((v.article ? v.article + " " : "") + v.de)}" aria-label="Aussprache (Computerstimme)">🔊</button>` : ""}</div></div>`).join("")}</div>
      <div style="margin-top:10px"><button class="btn" id="saveAll">☆ Alle Kernwörter speichern</button></div>
      ${sec("◎", "Wortschatz-Karte · " + esc(ch.vocab_map.title))}
      <div class="map">${ch.vocab_map.groups.map(g => `<div class="g"><h4>${esc(g.label)}</h4>${g.items.map(i => `<button class="mapw" ${canTTS ? `data-say="${esc(i)}"` : ""}>${esc(i)}</button>`).join("")}</div>`).join("")}</div>
      ${ch.pronunciation ? `${sec("F", "Aussprache")}<div class="card"><b>${esc(ch.pronunciation.focus)}</b><p>${esc(ch.pronunciation.explanation)}</p>
        <table class="gt"><tbody>${(ch.pronunciation.items || []).map(i => `<tr><td><b>${esc(i.de)}</b> ${canTTS ? `<button class="btn sm sec tts" data-say="${esc(i.de)}" aria-label="anhören">🔊</button>` : ""}</td><td>${esc(i.note)}</td></tr>`).join("")}</tbody></table>
        ${ch.pronunciation.task ? `<p><b>Hören & nachsprechen:</b> ${esc(ch.pronunciation.task)}</p>` : ""}</div>` : ""}`;
    $$(".jump", el).forEach(b => b.onclick = () => window.open(`https://www.youtube.com/watch?v=${ch.video_id}&t=${b.dataset.t}s`, "_blank", "noopener"));
    $$(".tts, .mapw", el).forEach(b => b.onclick = () => b.dataset.say && speak(b.dataset.say));
    $$(".star", el).forEach(b => b.onclick = () => { const v = ch.vocabulary.find(x => x.id === b.dataset.id); toggleCard(ch, v); b.setAttribute("aria-pressed", !!S.cards[cardId(ch, v)]); b.textContent = S.cards[cardId(ch, v)] ? "★ gespeichert" : "☆ speichern"; });
    $("#saveAll").onclick = () => { ch.vocabulary.filter(v => v.level === "core" || v.level === "expression").forEach(v => { if (!S.cards[cardId(ch, v)]) toggleCard(ch, v); }); tWords(ch, el); say("Kernwörter gespeichert"); };
  }
  function toggleCard(ch, v) {
    const id = cardId(ch, v);
    if (S.cards[id]) delete S.cards[id]; else S.cards[id] = { box: 1, due: Date.now(), kap: ch.kap, vid: v.id };
    save(); updateDue();
  }

  function tGrammar(ch, el) {
    el.innerHTML = sec("E", "Grammatik") + ch.grammar.map(g => `<div class="gbox"><h3>${esc(g.title_de)} <small>${esc(g.title_en)}</small></h3><div class="b">
      ${g.level_note ? `<span class="tag x">${esc(g.level_note)}</span>` : ""}<p>${esc(g.explanation)}</p>
      ${g.table ? `<table class="gt"><thead><tr>${g.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}
      <div class="grid2">${g.examples_video && g.examples_video.length ? `<div><span class="tag v">Aus dem Video</span><ul>${g.examples_video.map(e => `<li>${esc(e.text)} ${e.t != null ? `<a href="https://www.youtube.com/watch?v=${ch.video_id}&t=${e.t}s" target="_blank" rel="noopener">▶ ${mmss(e.t)}</a>` : ""}</li>`).join("")}</ul></div>` : ""}
      ${g.examples_new && g.examples_new.length ? `<div><span class="tag">Weitere Beispiele</span><ul>${g.examples_new.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}</div>
      ${g.pitfall ? `<div class="pit"><b>Achtung!</b> ${esc(g.pitfall)}</div>` : ""}
      ${g.quick_check && g.quick_check.length ? exBlock(ch, { id: "q" + g.id, type: "gap", title_de: "Kurz-Check", items: g.quick_check.map(q => ({ q: q.q.includes("___") ? q.q : q.q + " ___", answers: [String(q.a)] })) }, "✓") : ""}
      </div></div>`).join("");
    wireExercises(ch, el);
  }

  // ---------- exercise engine ----------
  function exBlock(ch, ex, num) {
    const id = `${ch.kap}:${ex.id.startsWith("w") || ex.id.startsWith("q") ? ex.id : "e" + ex.id}`;
    let body = "";
    const items = ex.items || [];
    if (ex.type === "mc") body = items.map((it, i) => `<div class="item" data-i="${i}"><div>${i + 1}. ${esc(it.q)} ${it.t != null ? `<button class="btn sm sec jumpv" data-t="${it.t}">▶ ${mmss(it.t)}</button>` : ""}</div>
      <div class="opts" role="group">${it.options.map((o, j) => `<button class="opt" data-j="${j}" aria-pressed="false">${"abcdef"[j]}) ${esc(o)}</button>`).join("")}</div><div class="fb" aria-live="polite"></div></div>`).join("");
    else if (ex.type === "tf") body = items.map((it, i) => `<div class="item" data-i="${i}"><div>${i + 1}. ${esc(it.q)} ${it.t != null ? `<button class="btn sm sec jumpv" data-t="${it.t}">▶ ${mmss(it.t)}</button>` : ""}</div>
      <div class="opts" role="group"><button class="opt" data-j="1" aria-pressed="false">richtig</button><button class="opt" data-j="0" aria-pressed="false">falsch</button></div><div class="fb" aria-live="polite"></div></div>`).join("");
    else if (ex.type === "gap") body = (ex.wordbank ? `<div class="chips">${ex.wordbank.map(w => `<span class="chip">${esc(w)}</span>`).join("")}</div>` : "") +
      items.map((it, i) => { let k = 0; const q = esc(it.q).replace(/___/g, () => `<input class="gap" data-k="${k++}" aria-label="Satz ${i + 1}, Lücke ${k}" autocomplete="off" autocapitalize="off" spellcheck="false">`); return `<div class="item" data-i="${i}">${i + 1}. ${q}<div class="fb" aria-live="polite"></div></div>`; }).join("");
    else if (ex.type === "order") body = items.map((it, i) => { const w = shuffle(it.words.map((x, j) => ({ x, j })), i + 7); return `<div class="item" data-i="${i}">${i + 1}.
      <div class="chips">${w.map(o => `<button class="chip" data-j="${o.j}">${esc(o.x)}</button>`).join("")}</div><div class="built" aria-label="Ihr Satz"></div>
      <button class="btn sm sec undo">↺ zurück</button><div class="fb" aria-live="polite"></div></div>`; }).join("");
    else if (ex.type === "match") { const right = shuffle(ex.pairs.map(p => p[1]), 3);
      body = `<div class="match">${ex.pairs.map((p, i) => `<div class="item" data-i="${i}"><label>${esc(p[0])}<select aria-label="${esc(p[0])}"><option value="">—</option>${right.map(r => `<option>${esc(r)}</option>`).join("")}</select></label><div class="fb"></div></div>`).join("")}</div>`; }
    else body = items.map((it, i) => `<div class="item"><p>${esc(it.q)}</p><textarea data-note="${id}:${i}" aria-label="Ihre Antwort">${esc(S.notes[id + ":" + i] || "")}</textarea></div>`).join("") +
      (ex.model ? `<details class="model"><summary>Musterlösung anzeigen (one possible answer)</summary><p>${esc(ex.model)}</p></details>` : "");
    const closed = ex.type !== "open";
    return `<section class="ex" data-ex="${id}" data-type="${ex.type}"><h3><span class="n">${num}</span>${esc(ex.title_de || "Übung")} ${ex.skill ? `<span class="skill">${esc(ex.skill)}</span>` : ""}</h3>
      ${ex.instruction_de ? `<p class="ins">${esc(ex.instruction_de)}</p>` : ""}${ex.instruction_en ? `<p class="ins-en">${esc(ex.instruction_en)}</p>` : ""}${body}
      ${closed ? `<div class="ex-actions"><button class="btn check">Prüfen</button><button class="btn sec retry">Neu versuchen</button><span class="score">${S.ex[id] ? `Letztes Ergebnis: ${S.ex[id].got}/${S.ex[id].max}` : ""}</span></div>` : ""}</section>`;
  }
  const EXDATA = new Map();
  function shuffle(a, seed) { const r = a.slice(); let s = seed * 9301 + 49297; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } if (r.length > 1 && r.every((x, i) => x === a[i])) r.push(r.shift()); return r; }

  function exData(ch, id) {
    const key = id.split(":")[1];
    if (key === "w1") return { type: "mc", items: ch.viewing_tasks.first_watch.items };
    if (key === "w2") return { type: "mc", items: ch.viewing_tasks.second_watch.items };
    if (key.startsWith("q")) { const g = ch.grammar.find(g => "q" + g.id === key); return { type: "gap", items: g.quick_check.map(q => ({ q: q.q.includes("___") ? q.q : q.q + " ___", answers: [String(q.a)] })) }; }
    return ch.exercises.find(e => "e" + e.id === key);
  }
  function accepted(it, k, nBlanks) {
    const a = it.answers || [];
    if (nBlanks > 1) { const x = a[k]; return (Array.isArray(x) ? x : [x]).map(String); }
    if (a.length && Array.isArray(a[0])) return a[0].map(String);
    return a.map(String);
  }
  function wireExercises(ch, root) {
    $$(".jumpv", root).forEach(b => b.onclick = e => { e.stopPropagation(); seek(ch, +b.dataset.t); });
    $$("textarea[data-note]", root).forEach(t => t.oninput = () => { S.notes[t.dataset.note] = t.value; save(); });
    $$(".ex", root).forEach(sec => {
      const id = sec.dataset.ex, ex = exData(ch, id); if (!ex) return;
      $$(".opts", sec).forEach(g => $$(".opt", g).forEach(o => o.onclick = () => { $$(".opt", g).forEach(x => x.setAttribute("aria-pressed", "false")); o.setAttribute("aria-pressed", "true"); }));
      $$(".item", sec).forEach(item => {
        const built = $(".built", item); if (!built) return;
        $$(".chips .chip", item).forEach(c => c.onclick = () => { const b = document.createElement("button"); b.className = "chip"; b.textContent = c.textContent; b.dataset.src = c.dataset.j; b.onclick = () => { c.disabled = false; b.remove(); }; built.appendChild(b); c.disabled = true; });
        $(".undo", item).onclick = () => { const last = built.lastElementChild; if (last) last.click(); };
      });
      const chk = $(".check", sec), rt = $(".retry", sec); if (!chk) return;
      chk.onclick = () => {
        let got = 0, max = 0;
        $$(".item", sec).forEach(item => {
          const i = +item.dataset.i, fb = $(".fb", item); let ok = false, why = "";
          if (ex.type === "mc" || ex.type === "tf") {
            const it = ex.items[i], sel = $('.opt[aria-pressed="true"]', item), correct = ex.type === "mc" ? it.answer : (it.answer ? 1 : 0);
            $$(".opt", item).forEach(o => o.classList.toggle("right", +o.dataset.j === correct));
            if (sel) sel.classList.toggle("wrong", +sel.dataset.j !== correct);
            ok = sel && +sel.dataset.j === correct; why = it.explain || "";
          } else if (ex.type === "gap") {
            const it = ex.items[i], ins = $$("input.gap", item); ok = true;
            ins.forEach((inp, k) => { const acc = accepted(it, k, ins.length); const good = acc.some(a => norm(a) === norm(inp.value)); inp.classList.toggle("right", good); inp.classList.toggle("wrong", !good); if (!good) ok = false; });
            why = (ok ? "" : "Lösung: " + ins.map((_, k) => accepted(it, k, ins.length)[0]).join(" … ") + ". ") + (it.explain || "");
          } else if (ex.type === "order") {
            const it = ex.items[i], s = $$(".built .chip", item).map(c => c.textContent).join(" ");
            ok = [it.answer, ...(it.alt || [])].some(a => norm(a) === norm(s)); why = ok ? "" : "Lösung: " + it.answer;
          } else if (ex.type === "match") {
            const sel = $("select", item); ok = sel.value === ex.pairs[i][1]; why = ok ? "" : "→ " + ex.pairs[i][1];
          }
          max++; if (ok) got++;
          if (fb) { fb.className = "fb " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✓ Richtig!" : "✗ Noch nicht.") + (why ? `<span class="why">${esc(why)}</span>` : ""); }
        });
        S.ex[id] = { got, max, at: Date.now() }; save();
        $(".score", sec).textContent = `Ergebnis: ${got}/${max}`; say(`Ergebnis ${got} von ${max}`);
        checkDone(ch);
      };
      rt.onclick = () => {
        $$(".opt", sec).forEach(o => { o.setAttribute("aria-pressed", "false"); o.classList.remove("right", "wrong"); });
        $$("input.gap", sec).forEach(i => { i.value = ""; i.classList.remove("right", "wrong"); });
        $$(".built", sec).forEach(b => { while (b.lastElementChild) b.lastElementChild.click(); });
        $$("select", sec).forEach(s => s.value = "");
        $$(".fb", sec).forEach(f => { f.textContent = ""; f.className = "fb"; });
      };
    });
  }
  function checkDone(ch) { const s = chapterScore(ch); if (s.done === s.total && !S.done[ch.kap]) { S.done[ch.kap] = Date.now(); save(); sidebar(ch.kap); say("Kapitel abgeschlossen!"); } }

  function tPractice(ch, el) {
    el.innerHTML = sec("H", "Übungen") + `<p class="notice">Closed exercises are checked automatically with explanations. Open tasks: write your answer, then compare with the model answer.</p>` +
      ch.exercises.map((ex, i) => exBlock(ch, ex, ch.exnum.second + 1 + i)).join("") +
      sec("G", "Deutsch im Alltag") + `<p class="notice"><span class="tag">Neu geschrieben</span> New dialogues written for this book – not from the video.</p>` +
      ch.real_life.map(d => `<div class="card"><b>${esc(d.title)}</b><p class="notice">${esc(d.context)}</p>${d.lines.map(l => `<p><b style="color:var(--green)">${esc(l.speaker)}:</b> ${esc(l.text)} ${canTTS ? `<button class="btn sm sec tts" data-say="${esc(l.text)}" aria-label="anhören (Computerstimme)">🔊</button>` : ""}</p>`).join("")}</div>`).join("");
    wireExercises(ch, el);
    $$(".tts", el).forEach(b => b.onclick = () => speak(b.dataset.say));
  }

  // ---------- speaking + recording ----------
  let rec = null, chunks = [], stream = null;
  function recStop() { try { if (rec && rec.state !== "inactive") rec.stop(); } catch (e) {} if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
  function tSpeak(ch, el) {
    const m = ch.speaking_mission, r = ch.review;
    el.innerHTML = sec("I", "Sprechen") + `<div class="mission"><h3>Sprech-Mission</h3><p>${esc(m.goal)}</p>
      <h4>Vorbereitung</h4><ul>${m.prep.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      <h4>Satzanfänge</h4>${m.starters.map(s => `<span class="starter">${esc(s)}</span>`).join("")}
      <h4>Checkliste</h4><ul>${m.checklist.map(c => `<li><label><input type="checkbox"> ${esc(c)}</label></li>`).join("")}</ul><p>Dauer: ${esc(m.duration)}</p></div>
      <div class="card" style="margin-top:14px"><b>🎙 Sprachmemo</b><ol>${ch.sprachmemo.prompts.map(p => `<li>${esc(p)}</li>`).join("")}</ol>
        <div class="rec"><button class="btn" id="recBtn">● Aufnahme starten</button><span id="recState" class="notice"></span></div>
        <div class="recs" id="recs"></div>
        <p class="notice">Your recording stays on this device. It is not uploaded or corrected automatically. Use “Download” to keep it or to send it to your teacher yourself. The browser will ask for microphone permission.</p></div>
      ${sec("✓", "Rückblick")}
      <div class="grid2"><div class="card"><b>Schnell-Quiz</b>${r.quiz.map((q, i) => `<details><summary>${i + 1}. ${esc(q.q)}</summary><p><b>${esc(q.a)}</b></p></details>`).join("")}</div>
      <div class="card"><b>Das kann ich · Can you do it?</b>${r.can_do.map((c, i) => { const v = S.cando[ch.kap + ":" + i] || ""; return `<div class="item"><div>${esc(c)}</div><div class="opts" role="radiogroup">${[["gut", "😊 gut"], ["ok", "😐 ok"], ["noch nicht", "🙁 noch nicht"]].map(([k, l]) => `<button class="opt cando" data-i="${i}" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join("")}</div></div>`; }).join("")}</div></div>
      <div class="card"><label for="notes"><b>Meine Notizen</b></label><textarea id="notes">${esc(S.notes[ch.kap] || "")}</textarea></div>`;
    $("#notes").oninput = e => { S.notes[ch.kap] = e.target.value; save(); };
    $$(".cando", el).forEach(b => b.onclick = () => { S.cando[ch.kap + ":" + b.dataset.i] = b.dataset.v; save(); $$(`.cando[data-i="${b.dataset.i}"]`, el).forEach(x => x.setAttribute("aria-pressed", x === b)); });
    const btn = $("#recBtn"), st = $("#recState");
    if (!(navigator.mediaDevices && window.MediaRecorder)) { btn.disabled = true; st.textContent = "Recording is not supported in this browser – please use your phone's voice recorder."; return; }
    btn.onclick = async () => {
      if (rec && rec.state === "recording") { recStop(); return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { st.textContent = "Microphone not available or permission denied."; return; }
      chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" }), url = URL.createObjectURL(blob), ext = (rec.mimeType || "").includes("mp4") ? "m4a" : "webm";
        const d = document.createElement("div"); d.innerHTML = `<audio controls src="${url}"></audio><a class="btn sm sec" download="Sprachmemo_Kapitel${ch.kap}_${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.${ext}" href="${url}">⬇ Download</a>`;
        $("#recs").prepend(d); btn.textContent = "● Aufnahme starten"; st.innerHTML = ""; if (stream) stream.getTracks().forEach(t => t.stop()); };
      rec.start(); btn.textContent = "■ Aufnahme stoppen"; st.innerHTML = '<span class="dot"></span> Aufnahme läuft …';
    };
  }

  // ---------- flashcards (Leitner boxes, intervals in days) ----------
  const INT = [0, 0, 1, 3, 7, 14]; // box 1..5
  function findVocab(id) { const [k, vid] = id.split(":"); const ch = CH.find(c => c.kap == k); return ch && { ch, v: ch.vocabulary.find(v => v.id === vid) }; }
  function dueList() { const now = Date.now(); return Object.entries(S.cards).filter(([id, c]) => c.due <= now && findVocab(id) && findVocab(id).v).map(([id]) => id); }
  function updateDue() { const n = dueList().length, b = $("#dueBadge"); b.hidden = !n; b.textContent = n; }
  function renderFlash() {
    sidebar(); const due = dueList(); const counts = [1, 2, 3, 4, 5].map(b => Object.values(S.cards).filter(c => c.box === b).length);
    const el = $("#main");
    if (!Object.keys(S.cards).length) { el.innerHTML = `<div class="wrap">${sec("★", "Karteikarten")}<div class="card">Noch keine Karten. Open a chapter → Wortschatz → “☆ speichern” to add words.</div></div>`; return; }
    if (!due.length) { el.innerHTML = `<div class="wrap">${sec("★", "Karteikarten")}<div class="boxes">${counts.map((c, i) => `<span>Box ${i + 1}: ${c}</span>`).join("")}</div><div class="card">🎉 Alles wiederholt! Nothing due right now. Come back later.</div><button class="btn sec" id="all">Trotzdem alle üben</button></div>`;
      $("#all").onclick = () => { Object.values(S.cards).forEach(c => c.due = 0); save(); renderFlash(); }; return; }
    const id = due[0], { ch, v } = findVocab(id); let dir = S.dir || "de";
    const front = dir === "de" ? `${art(v.article)}${esc(v.de)}` : esc(v.en), back = dir === "de" ? esc(v.en) : `${art(v.article)}${esc(v.de)}`;
    el.innerHTML = `<div class="wrap">${sec("★", "Karteikarten")}<div class="boxes">${counts.map((c, i) => `<span>Box ${i + 1}: ${c}</span>`).join("")}<span>Fällig: ${due.length}</span></div>
      <p style="text-align:center"><label>Richtung <select id="dir"><option value="de" ${dir === "de" ? "selected" : ""}>Deutsch → English</option><option value="en" ${dir === "en" ? "selected" : ""}>English → Deutsch</option></select></label></p>
      <div class="fc" id="fc"><div class="fc-inner" tabindex="0" role="button" aria-label="Karte umdrehen"><div class="fc-face"><div><div class="w">${front}</div><div class="e">Kapitel ${ch.kap}</div></div></div>
      <div class="fc-face back"><div><div class="w" style="font-size:26px">${back}</div>${v.plural ? `<div class="e">Plural: ${esc(v.plural)}</div>` : ""}<div class="e">${esc((v.example_video && v.example_video.text) || v.example_new || "")}</div></div></div></div></div>
      <div class="fc-btns"><button class="btn sec" id="flip">Umdrehen (Leertaste)</button>${canTTS ? `<button class="btn sec" id="say">🔊</button>` : ""}
      <button class="btn" id="hard" style="background:var(--bad)">✗ Noch nicht</button><button class="btn" id="good">✓ Gewusst</button></div>
      <p class="notice" style="text-align:center">Simple Leitner system: known cards move up a box and come back after 1, 3, 7 or 14 days; unknown cards go back to box 1.</p></div>`;
    const flip = () => $("#fc").classList.toggle("flip");
    $("#flip").onclick = flip; $(".fc-inner").onclick = flip; $(".fc-inner").onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
    $("#dir").onchange = e => { S.dir = e.target.value; save(); renderFlash(); };
    if ($("#say")) $("#say").onclick = () => speak((v.article ? v.article + " " : "") + v.de);
    const grade = ok => { const c = S.cards[id]; c.box = ok ? Math.min(5, c.box + 1) : 1; c.due = Date.now() + INT[c.box] * 864e5 + (ok ? 0 : 60e3); save(); updateDue(); renderFlash(); };
    $("#good").onclick = () => grade(true); $("#hard").onclick = () => grade(false);
  }
  function renderMyWords() {
    sidebar(); const ids = Object.keys(S.cards).filter(id => findVocab(id) && findVocab(id).v);
    $("#main").innerHTML = `<div class="wrap">${sec("☆", "Meine Wörter")}${ids.length ? `<table class="gt" style="display:table;width:100%"><thead><tr><th>Wort</th><th>English</th><th>Kap.</th><th>Box</th><th></th></tr></thead><tbody>
      ${ids.map(id => { const { ch, v } = findVocab(id); return `<tr><td>${art(v.article)}<b>${esc(v.de)}</b></td><td>${esc(v.en)}</td><td>${ch.kap}</td><td>${S.cards[id].box}</td><td><button class="btn sm sec rm" data-id="${id}">entfernen</button></td></tr>`; }).join("")}</tbody></table>
      <p><button class="btn" id="csv">⬇ Export (CSV)</button></p>` : `<div class="card">Noch keine gespeicherten Wörter.</div>`}</div>`;
    $$(".rm").forEach(b => b.onclick = () => { delete S.cards[b.dataset.id]; save(); updateDue(); renderMyWords(); });
    if ($("#csv")) $("#csv").onclick = () => { const rows = [["Deutsch", "Artikel", "Plural", "English", "Kapitel"], ...ids.map(id => { const { ch, v } = findVocab(id); return [v.de, v.article || "", v.plural || "", v.en, ch.kap]; })];
      const blob = new Blob(["﻿" + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n")], { type: "text/csv" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `Meine_Woerter_Band${B.book.no}.csv`; a.click(); };
  }
  function renderProgress() {
    sidebar();
    $("#main").innerHTML = `<div class="wrap">${sec("%", "Fortschritt")}<table class="gt" style="display:table;width:100%"><thead><tr><th>Kapitel</th><th>Übungen</th><th>Punkte</th><th>Status</th></tr></thead><tbody>
      ${CH.map(c => { const s = chapterScore(c); return `<tr><td>${c.kap}. ${esc(c.title_de)}</td><td>${s.done}/${s.total} ${progressBar(c)}</td><td>${s.max ? Math.round(100 * s.got / s.max) + " %" : "–"}</td><td>${S.done[c.kap] ? "✓ fertig" : S.opened[c.kap] ? "begonnen" : "–"}</td></tr>`; }).join("")}</tbody></table>
      <div class="card"><b>Daten · Data</b><p class="notice">All progress is saved in this browser only (localStorage). Clearing your browser data deletes it. You can export a backup file and import it on another device.</p>
      <button class="btn sec" id="exp">⬇ Backup exportieren</button> <label class="btn sec">⬆ Backup importieren<input type="file" id="imp" accept="application/json" hidden></label> <button class="btn sec" id="reset">Alles zurücksetzen</button></div></div>`;
    $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `easygerman_band${B.book.no}_backup.json`; a.click(); };
    $("#imp").onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { S = JSON.parse(t); save(); renderProgress(); say("Backup importiert"); } catch (er) { alert("Invalid backup file"); } }); };
    $("#reset").onclick = () => { if (confirm("Delete all progress, notes and saved words for this book?")) { S = { ex: {}, cards: {}, notes: {}, opened: {}, cando: {}, done: {} }; save(); updateDue(); renderProgress(); } };
  }

  // ---------- init ----------
  $("#bookTitle").textContent = `${B.series} · ${B.book.label} (${B.book.code}) – ${B.book.subtitle}`;
  document.title = `${B.series} ${B.book.code} – Interaktiv`;
  $$(".topnav button").forEach(b => b.onclick = () => nav(b.dataset.view));
  $("#menuBtn").onclick = () => { const o = $("#sidebar").classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); };
  document.addEventListener("keydown", e => { if (e.key === " " && location.hash === "#flash" && document.activeElement === document.body) { e.preventDefault(); $("#fc") && $("#fc").classList.toggle("flip"); } });
  if (window.LICENSEE) {
    const w = document.createElement("div"); w.className = "licensee"; w.textContent = "Lizenziert für " + window.LICENSEE.name + " · " + window.LICENSEE.device; document.body.appendChild(w);
    const lib = document.createElement("a"); lib.href = "/"; lib.textContent = "⌂ Bibliothek"; lib.className = "libbtn"; $(".topnav").prepend(lib);
    const chk = () => fetch("/api/check", { cache: "no-store" }).then(r => { if (r.status === 401) location.href = "/"; }).catch(() => {});
    setInterval(chk, 30 * 60e3);
  }
  updateDue(); route();
})();
