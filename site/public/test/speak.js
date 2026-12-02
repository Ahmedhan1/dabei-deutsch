// Shared German text-to-speech for listening tasks (placement test and level exams).
window.DSpeak = (() => {
  const voices = () => (speechSynthesis.getVoices() || []).filter((v) => /^de/i.test(v.lang));
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
  function speak(lines, rate = 1) {
    speechSynthesis.cancel(); const vs = voices();
    const fem = vs.find((v) => /female|anna|petra|katja|helena|hedda|google deutsch/i.test(v.name)) || vs[0], mal = vs.find((v) => v !== fem && /male|markus|yannick|stefan|conrad|killian/i.test(v.name)) || vs.find((v) => v !== fem) || fem;
    lines.forEach(([who, txt]) => { const u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = rate; u.voice = who === "B" ? mal : fem; u.pitch = who === "B" && mal === fem ? 0.8 : 1; speechSynthesis.speak(u); });
  }
  return { speak, ok: "speechSynthesis" in window };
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
