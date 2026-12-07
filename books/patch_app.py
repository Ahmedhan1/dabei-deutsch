"""Patches applied to every band's app.js (A1, A2, B1, B2) when building dist/.
Each patch must match exactly once, otherwise the build stops."""
import re

# Transcript follows the video.
# - Line times come from /band<N>/timing.json (aligned to the caption words, start + end with
#   10 ms precision); the rounded whole-second times in book-data.js are only the fallback.
# - The active line is the last one whose start has been reached (binary search, 100 ms tick).
#   YouTube reports the play position in steps, so between two reports the position is
#   extrapolated from the clock while the video plays (never more than 1 s past a report).
# - Scroll only when the active line changes and leaves the visible band; pause following
#   for 8 s whenever the reader scrolls or touches the transcript.
NEW_POLL = r'''function startPoll(ch) {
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
  '''

PATTERN = re.compile(r"function startPoll\(ch\) \{.*?\n  (?=function stopPlayer\(\))", re.S)

# Load the precise timings once (static file of the band; ignored when missing or not matching).
TIMING_ANCHOR = "const B = window.BOOK, CH = B.chapters, KEY = "
TIMING_LOADER = r'''
  if (!CH.some(ch => (ch.transcript || []).some(s => s.e != null)))
    fetch("/band" + B.book.no + "/timing.json").then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.chapters) return;
      CH.forEach(ch => { const x = j.chapters[ch.kap]; if (x && ch.transcript && x.n === ch.transcript.length && x.video === ch.video_id) ch.transcript.forEach((s, i) => { s.t = x.t[i]; s.e = x.e[i]; }); });
      document.querySelectorAll(".seg[data-i] .ts").forEach(b => { const m = location.hash.match(/^#k(\d+)/), ch = m && CH.find(c => c.kap == m[1]), s = ch && ch.transcript[b.closest(".seg").dataset.i]; if (s) { b.dataset.t = s.t; b.textContent = Math.floor(s.t / 60) + ":" + String(Math.floor(s.t % 60)).padStart(2, "0"); } });
    }).catch(() => {});'''

# Progress sync with the account (server copy per licence key and book), merged on the device.
SAVE_OLD = 'const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ } };'
SAVE_NEW = r"""const save = () => { S._t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ } if (window.__egSync) window.__egSync(); };
  // ---------- progress sync: every device of this licence sees the same progress ----------
  (function () {
    if (location.protocol === "file:") return;
    const URL_ = "/api/progress?band=" + B.book.no, MAPS = ["ex", "cards", "notes", "opened", "cando", "done"];
    let timer = null, dirty = false, ready = false;
    const merge = (older, newer) => { const o = Object.assign({}, older, newer); MAPS.forEach(k => { o[k] = Object.assign({}, older[k] || {}, newer[k] || {}); }); o._t = Math.max(older._t || 0, newer._t || 0); return o; };
    const push = (beacon) => {
      if (!dirty || !ready) return; dirty = false;
      const body = JSON.stringify({ data: S, updated: S._t || Date.now() });
      if (beacon && navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: "application/json" }))) return;
      fetch(URL_, { method: "PUT", headers: { "Content-Type": "application/json" }, body, keepalive: body.length < 60000 }).then(r => { if (!r.ok && r.status !== 401 && r.status !== 403) dirty = true; }).catch(() => { dirty = true; });
    };
    window.__egSync = () => { dirty = true; clearTimeout(timer); timer = setTimeout(() => push(false), 4000); };
    addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") push(true); });
    addEventListener("pagehide", () => push(true));
    fetch(URL_, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
      ready = true; if (!j || !j.ok) return;
      const local = S._t || 0, server = j.data;
      if (server && typeof server === "object") {
        const m = local >= (j.updated || 0) ? merge(server, S) : merge(S, server);
        const changedLocal = JSON.stringify(m) !== JSON.stringify(S), changedServer = JSON.stringify(m) !== JSON.stringify(server);
        Object.keys(S).forEach(k => delete S[k]); Object.assign(S, m);
        MAPS.forEach(k => { S[k] = S[k] || {}; });
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
        if (changedServer) { dirty = true; push(false); }
        if (changedLocal && typeof route === "function") try { route(); } catch (e) {}
      } else if (local) { dirty = true; push(false); }
    }).catch(() => { ready = true; });
  })();"""
NOTICE_OLD = "All progress is saved in this browser only (localStorage). Clearing your browser data deletes it. You can export a backup file and import it on another device."
NOTICE_NEW = "Your progress is saved in this browser and synced to your licence, so it appears on every device where you open your books. You can also export a backup file."


def patch(js: str) -> str:
    n = len(PATTERN.findall(js))
    if n != 1:
        raise SystemExit(f"app.js transcript patch: expected 1 match, got {n}")
    js = PATTERN.sub(lambda m: NEW_POLL, js)
    if "/timing.json" not in js:
        if js.count(TIMING_ANCHOR) != 1:
            raise SystemExit("app.js timing patch: anchor not found exactly once")
        i = js.index(TIMING_ANCHOR)
        j = js.index("\n", i)
        js = js[:j] + TIMING_LOADER + js[j:]
    if js.count("player.seekTo(t, true)") == 1:
        js = js.replace("player.seekTo(t, true)", "player.seekTo(Math.max(0, t - 0.15), true)")
    if "window.__egSync" not in js:
        if js.count(SAVE_OLD) != 1:
            raise SystemExit("app.js sync patch: save() not found exactly once")
        js = js.replace(SAVE_OLD, SAVE_NEW)
    js = js.replace(NOTICE_OLD, NOTICE_NEW)
    # German tab names in links (#k1/grammatik) open the right tab
    js = js.replace('if (ch) return renderChapter(ch, m[2] || "start"); }', 'if (ch) return renderChapter(ch, ({ grammatik: "grammar", wortschatz: "words", uebungen: "practice", "übungen": "practice", sprechen: "speak", transkript: "video" })[(m[2] || "").toLowerCase()] || m[2] || "start"); }')
    # unique names for the gap fields (every sentence has its own "Lücke 1")
    js = js.replace('aria-label="Lücke ${k}"', 'aria-label="Satz ${i + 1}, Lücke ${k}"')
    # a real space after the article chip, so copied words and screen readers get "die Laune", not "dieLaune"
    js = js.replace('`<span class="art ${a}">${a}</span>` : ""', '`<span class="art ${a}">${a}</span> ` : ""')
    # the reader layer (/_dabei/reader.js) draws the page again after switching the explanation language
    if "window.__eg = " not in js:
        if js.count("updateDue(); route();") != 1:
            raise SystemExit("app.js hook patch: 'updateDue(); route();' not found exactly once")
        js = js.replace("updateDue(); route();", "window.__eg = { B, CH, get S() { return S; }, save, route, nav }; updateDue(); route();")
    # every book of every level said "der A1-Playlist"
    js = js.replace("der A1-Playlist", "der ${String(B.book.code).slice(0, 2)}-Playlist")
    # natural recorded voices instead of the browser voice (book_voice.py + reader.js DabeiSay); the platform voice when a text has no recording
    js = js.replace('const canTTS = "speechSynthesis" in window;', 'const canTTS = true;')
    js = js.replace("function speak(t) {\n    if (!canTTS) return; speechSynthesis.cancel();",
                    "function speak(t) {\n    if (window.DabeiSay && window.DabeiSay(t)) return; if (window.DSpeak) return DSpeak.speak([[\"N\", t.replace(/\\(.*?\\)/g, \"\")]], 0.9); if (!(\"speechSynthesis\" in window)) return; speechSynthesis.cancel();")
    js = js.replace('aria-label="Aussprache (Computerstimme)"', 'aria-label="Aussprache anhören"')
    return js.replace("setInterval(chk, 5 * 60e3); chk();", "setInterval(chk, 30 * 60e3);")


# Reserve space for scene images inside the transcript so lazy loading does not shift the lines.
CSS_ADD = "\n.tframe img{aspect-ratio:16/9;object-fit:cover;background:rgba(127,127,127,.15)}\n.transcript{overscroll-behavior:contain}\n"


def patch_css(css: str) -> str:
    return css if ".tframe img{aspect-ratio" in css else css + CSS_ADD
