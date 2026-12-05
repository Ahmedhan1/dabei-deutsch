// Shared German audio for the whole platform (app, placement test, level exams, trial, books).
// Every sentence and word of our content is recorded once with natural German voices (tools/voice_build.py,
// files in /voice/). A sentence without a recording falls back to the browser voice.
//   DSpeak.speak([[who, text], ...], rate, {onPart(i, text), onEnd()})   who: "A" woman, "B" man, "N" narrator
//   DSpeak.stop()   DSpeak.split(text) -> sentences   DSpeak.has(text, who)
window.DSpeak = (() => {
  const base = (document.currentScript && /^https?:/.test(document.currentScript.src) ? new URL("/voice/", document.currentScript.src).href : "/voice/");
  const VO = { A: "f", B: "m", N: "m", C: "g", D: "h" };
  // sentence split — the same rules as tools/voice_build.py (keep both in step)
  const AB = /^(?:[A-Za-zÄÖÜäöü]|\d+|usw|bzw|ca|Dr|Nr|Str|Hr|Fr|Prof|etc|ggf|evtl|inkl|vgl|Tel|Mio|Mrd|St|Std|Min|Jh|Abs|bspw|zzgl|Mo|Di|Mi|Do|Sa)$/;
  const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  function split(t) {
    t = clean(t); const out = [], re = /[.!?…]+["“”»«)']*(?= |$)/g; let s = 0, m;
    while ((m = re.exec(t))) {
      const end = m.index + m[0].length;
      if (m[0] === "." && AB.test(t.slice(s, m.index).split(" ").pop())) continue;
      out.push(t.slice(s, end).trim()); s = end;
    }
    if (t.slice(s).trim()) out.push(t.slice(s).trim());
    return out.filter((x) => /[A-Za-zÄÖÜäöüß0-9]/.test(x));
  }
  const key = (v, t) => { let h = 0x811c9dc5; for (const c of v + "|" + clean(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return v + h.toString(16).padStart(8, "0"); };
  let have = null;
  const ready = fetch(base.replace(/voice\/$/, "learn/voice.json")).then((r) => (r.ok ? r.json() : [])).then((a) => { have = new Set(a); }).catch(() => { have = new Set(); });
  const has = (t, who = "N") => !!have && have.has(key(VO[who] || "m", t));
  // browser voice (fallback)
  const tts = "speechSynthesis" in window;
  const voices = () => (tts ? speechSynthesis.getVoices() || [] : []).filter((v) => /^de/i.test(v.lang));
  if (tts) speechSynthesis.getVoices();
  const sayTTS = (who, txt, rate, done) => {
    if (!tts) return done();
    const vs = voices(), fem = vs.find((v) => /female|anna|petra|katja|helena|hedda|google deutsch/i.test(v.name)) || vs[0], mal = vs.find((v) => v !== fem && /male|markus|yannick|stefan|conrad|killian/i.test(v.name)) || vs.find((v) => v !== fem) || fem;
    const u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = rate; u.voice = who === "B" || who === "D" ? mal : who === "A" || who === "C" ? fem : mal || fem; u.pitch = (who === "B" || who === "D") && mal === fem ? 0.8 : who === "C" || who === "D" ? 0.92 : 1;
    u.onend = u.onerror = () => done(); speechSynthesis.speak(u);
  };
  const au = new Audio(); au.preload = "auto"; let run = 0;
  function stop() { run++; au.onended = au.onerror = null; try { au.pause(); au.removeAttribute("src"); au.load(); } catch (e) {} try { tts && speechSynthesis.cancel(); } catch (e) {} }
  function speak(lines, rate = 1, o = {}) {
    stop(); const my = run;
    const go = () => {
      const parts = []; (Array.isArray(lines) ? lines : [["N", lines]]).forEach(([who, txt]) => split(txt).forEach((t) => parts.push([who, t])));
      const pr = Math.max(0.7, Math.min(1, rate + 0.1));   // recordings are at natural speed: slow mode = slower playback, same pitch
      let i = 0;
      const next = () => {
        if (my !== run) return;
        if (i >= parts.length) { o.onEnd && o.onEnd(); return; }
        const [who, t] = parts[i], k = key(VO[who] || "m", t); o.onPart && o.onPart(i, t); i++;
        if (have && have.has(k)) {
          au.src = base + k + ".mp3"; au.playbackRate = pr; au.preservesPitch = au.webkitPreservesPitch = true;
          au.onended = () => setTimeout(next, who === (parts[i] || [])[0] ? 180 : 320); au.onerror = () => { if (my === run) sayTTS(who, t, rate, next); };
          const p = au.play(); if (p && p.catch) p.catch(() => { if (my === run) sayTTS(who, t, rate, next); });
          const n = parts[i]; if (n) { const nk = key(VO[n[0]] || "m", n[1]); if (have.has(nk)) fetch(base + nk + ".mp3").catch(() => {}); }
        } else sayTTS(who, t, rate, next);
      };
      next();
    };
    if (have) go(); else ready.then(() => my === run && go());
  }
  return { speak, stop, split, has, key, ready, ok: true };
})();
// Small recorder helper: returns {start(), stop(), blob}
window.DRec = (onState) => {
  let rec = null, chunks = [], t = 0, iv = null; const R = { blob: null };
  R.toggle = async () => {
    if (rec && rec.state === "recording") return rec.stop();
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    rec = new MediaRecorder(st, MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 32000 } : {}); chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => { clearInterval(iv); st.getTracks().forEach((x) => x.stop()); R.blob = new Blob(chunks, { type: (rec.mimeType || "audio/webm").split(";")[0] }); onState("done", t, URL.createObjectURL(R.blob)); };
    rec.start(); t = 0; onState("rec", 0); iv = setInterval(() => { t++; onState("rec", t); if (t >= 150) rec.stop(); }, 1000);
  };
  R.upload = async () => { if (!R.blob || R.blob.size < 1000) return null; const u = await fetch("/api/upload?kind=hw", { method: "POST", headers: { "Content-Type": R.blob.type || "audio/webm" }, body: R.blob }).then((r) => r.json()).catch(() => ({})); if (!u.key) throw new Error(u.error || "upload failed"); return u.key; };
  return R;
};
