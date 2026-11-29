// dabei Deutsch – Einstufungstest engine
(() => {
  const { $, $$, esc, fmt, wa, fill, post, salesNumber } = DD;
  const B = window.BANK, L = B.levels;
  const S = { goal: "", start: 1, g: [], r: [], h: [], w: "", wLevel: "", sp: "", spKey: null, gLevel: 0, t0: Date.now() };
  const box = $("#app");
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  let timer = null;
  function clock(sec, onEnd) {
    clearInterval(timer); const end = Date.now() + sec * 1000, el = $("#clock");
    const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("low", s < 60); } if (!s) { clearInterval(timer); onEnd(); } };
    tick(); timer = setInterval(tick, 500);
  }
  function frame(step, title, sub, inner) {
    const names = ["قواعد ومفردات", "قراءة", "استماع", "كتابة", "كلام"];
    box.innerHTML = `<div class="tbar"><div class="steps">${names.map((n, i) => `<span class="${i < step ? "done" : i === step ? "on" : ""}">${i + 1}. ${n}</span>`).join("")}</div><div class="clockw">⏱ <b id="clock">–</b></div></div>
      <div class="card tcard"><div class="eyebrow">${esc(title)}</div><p class="muted mt0">${sub}</p>${inner}</div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const mc = (it, name) => `<div class="mc" data-name="${name}">${it.o.map((o, i) => `<label class="opt"><input type="radio" name="${name}" value="${i}"><span class="de">${esc(o)}</span></label>`).join("")}</div>`;
  const val = (name) => { const x = document.querySelector(`input[name="${name}"]:checked`); return x ? +x.value : -1; };

  // ---------- intro ----------
  function intro() {
    box.innerHTML = `<div class="card tcard"><div class="eyebrow">اختبار تحديد المستوى · Einstufungstest</div><h2 class="mt0">اعرف مستواك في الألماني بالظبط</h2>
      <p class="muted">الاختبار مبني على شكل امتحانات <b class="de">Goethe</b> و<b class="de">telc</b>، وبيتأقلم مع مستواك: كل ما تجاوب صح، الأسئلة بتصعب. في الآخر هتاخد تقرير تفصيلي لكل مهارة، وتعرف تبدأ منين، والباقة المناسبة ليك.</p>
      <div class="grid g4 parts">${[["📘", "قواعد ومفردات", "15 دقيقة"], ["📄", "قراءة", "12 دقيقة"], ["🎧", "استماع", "10 دقايق"], ["✍️", "كتابة + 🎙️ كلام", "15 + 3 دقايق"]].map(([i, t, d]) => `<div class="part"><div style="font-size:28px">${i}</div><b>${t}</b><small class="muted">${d}</small></div>`).join("")}</div>
      <label class="f">هدفك من تعلم الألماني</label><select class="f" id="goal"><option value="">اختار…</option><option>السفر والشغل في ألمانيا</option><option>الدراسة في ألمانيا</option><option>امتحان (جوته / telc / ÖSD)</option><option>لم الشمل / تأشيرة</option><option>هواية وتطوير نفسي</option></select>
      <label class="f">تقييمك لنفسك</label><select class="f" id="self"><option value="0">مبتدئ تمامًا / أعرف كلمات قليلة</option><option value="1" selected>درست شوية (A1–A2)</option><option value="2">بتكلم كويس (B1)</option><option value="3">متقدم (B2 أو أعلى)</option></select>
      <p class="muted" style="font-size:14px">💡 استخدم سماعات للجزء الصوتي. ممكن تسيب سؤال لو مش عارفه، متخمنش عشان النتيجة تبقى دقيقة.</p>
      <button class="btn gold" id="go" style="width:100%">ابدأ الاختبار</button></div>`;
    $("#go").onclick = () => { S.goal = $("#goal").value; S.start = Math.min(+$("#self").value, 2); grammar(); };
  }

  // ---------- 1. grammar (adaptive, blocks of 3) ----------
  function grammar() {
    const used = { A1: shuffle(B.grammar.A1.map((x, i) => i)), A2: shuffle(B.grammar.A2.map((x, i) => i)), B1: shuffle(B.grammar.B1.map((x, i) => i)), B2: shuffle(B.grammar.B2.map((x, i) => i)) };
    let lvl = S.start, block = 0; const MAXB = 6;
    const ask = () => {
      const lv = L[lvl], idx = used[lv].splice(0, 3);
      if (!idx.length || block >= MAXB) return finish();
      const items = idx.map((i) => ({ ...B.grammar[lv][i], lv, i }));
      frame(0, `Teil 1 · Grammatik und Wortschatz · ${block + 1}/${MAXB}`, "اختار الإجابة الصح لكل جملة.", items.map((it, k) => `<div class="qq"><div class="de qt">${esc(it.q).replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div>${mc(it, "g" + k)}</div>`).join("") + `<button class="btn navy" id="nx" style="width:100%">التالي ←</button>`);
      if (!block) clock(15 * 60, finish);
      $("#nx").onclick = () => {
        let ok = 0; items.forEach((it, k) => { const v = val("g" + k), c = v === it.a; ok += c; S.g.push({ lv: it.lv, topic: it.topic, ok: c, skip: v < 0 }); });
        block++; if (ok === 3 && lvl < 3) lvl++; else if (ok <= 1 && lvl > 0) lvl--;
        ask();
      };
    };
    const finish = () => {
      // grammar level = highest level with ≥ 60 % correct (min. 2 items), levels below assumed if higher passed
      let g = -1; L.forEach((lv, i) => { const it = S.g.filter((x) => x.lv === lv); if (it.length >= 2 && it.filter((x) => x.ok).length / it.length >= 0.6) g = i; });
      S.gLevel = Math.max(0, g); S.gRaw = g; reading();
    };
    ask();
  }

  // ---------- 2. reading ----------
  function reading() {
    const lvls = [...new Set([S.gLevel, Math.min(3, S.gLevel + 1)])].map((i) => L[i]);
    let k = 0;
    const show = () => {
      if (k >= lvls.length) return listening();
      const lv = lvls[k], t = B.reading[lv];
      frame(1, `Teil 2 · Lesen · Text ${k + 1}/${lvls.length}`, "اقرا النص وجاوب على الأسئلة.", `<div class="text de"><b>${esc(t.title)}</b><br>${esc(t.text).replace(/\n/g, "<br>")}</div>` + t.items.map((it, j) => `<div class="qq"><div class="de qt">${j + 1}. ${esc(it.q)}</div>${mc(it, "r" + j)}</div>`).join("") + `<button class="btn navy" id="nx" style="width:100%">التالي ←</button>`);
      if (!k) clock(12 * 60, () => { k = 99; listening(); });
      $("#nx").onclick = () => { t.items.forEach((it, j) => { const v = val("r" + j); S.r.push({ lv, ok: v === it.a, skip: v < 0 }); }); k++; show(); };
    };
    show();
  }

  // ---------- 3. listening (speech synthesis) ----------
  function voices() { return (speechSynthesis.getVoices() || []).filter((v) => /^de/i.test(v.lang)); }
  function speak(lines, rate) {
    speechSynthesis.cancel(); const vs = voices();
    const female = vs.find((v) => /female|anna|petra|katja|helena|hedda|google deutsch/i.test(v.name)) || vs[0], male = vs.find((v) => v !== female && /male|markus|yannick|stefan|conrad|killian/i.test(v.name)) || vs.find((v) => v !== female) || female;
    lines.forEach(([who, txt]) => { const u = new SpeechSynthesisUtterance(txt); u.lang = "de-DE"; u.rate = rate; u.voice = who === "B" ? male : female; u.pitch = who === "B" && male === female ? 0.8 : 1; speechSynthesis.speak(u); });
  }
  function listening() {
    if (!("speechSynthesis" in window)) { S.hNoAudio = true; return writing(); }
    speechSynthesis.getVoices();
    const lvls = [...new Set([Math.max(0, S.gLevel - (S.gLevel > 1 ? 1 : 0)), S.gLevel, Math.min(3, S.gLevel + 1)])].map((i) => L[i]).slice(-2);
    const clips = lvls.flatMap((lv) => B.listening[lv].map((c) => ({ ...c, lv })));
    let k = 0;
    const show = () => {
      if (k >= clips.length) { speechSynthesis.cancel(); return writing(); }
      const c = clips[k]; let plays = 0;
      frame(2, `Teil 3 · Hören · ${k + 1}/${clips.length}`, "اسمع وجاوب. مسموحلك تسمع <b>مرتين بس</b> زي الامتحان الحقيقي.", `<div class="listen"><button class="btn gold" id="play">▶ اسمع</button><span class="muted" id="pl">مرتين متبقيين</span><span class="de muted">«${esc(c.title)}»</span></div>` +
        c.items.map((it, j) => `<div class="qq"><div class="de qt">${j + 1}. ${esc(it.q)}</div>${mc(it, "h" + j)}</div>`).join("") + `<button class="btn navy" id="nx" style="width:100%">التالي ←</button>`);
      if (!k) clock(10 * 60, () => { k = 99; speechSynthesis.cancel(); writing(); });
      $("#play").onclick = () => { if (plays >= 2) return; plays++; speak(c.lines, c.lv === "A1" ? 0.85 : c.lv === "A2" ? 0.92 : 1); $("#pl").textContent = plays >= 2 ? "خلصت مرات الاستماع" : "مرة واحدة متبقية"; if (plays >= 2) $("#play").disabled = true; };
      $("#nx").onclick = () => { c.items.forEach((it, j) => { const v = val("h" + j); S.h.push({ lv: c.lv, ok: v === it.a, skip: v < 0 }); }); k++; show(); };
    };
    if (!voices().length) setTimeout(() => { if (!voices().length) S.hFallbackVoice = true; }, 800);
    show();
  }

  // ---------- 4. writing ----------
  const CONNECT = /\b(weil|dass|obwohl|wenn|als|damit|deshalb|trotzdem|außerdem|aber|denn|sondern|jedoch|während|nachdem|bevor|ob|zum Beispiel|meiner Meinung nach|einerseits|andererseits)\b/gi;
  function writing() {
    const lv = L[S.gLevel], w = B.writing[lv]; S.wLevel = lv;
    frame(3, `Teil 4 · Schreiben (${lv})`, "اكتب بالألماني. الترينر هيقيّم الكتابة دي بنفسه، وهتوصلك ملاحظاته.", `<div class="text de">${esc(w.task)}<br><small class="muted">(ca. ${w.min} Wörter)</small></div>
      <textarea class="f de" id="wt" rows="9" spellcheck="false" placeholder="Schreiben Sie hier…"></textarea><div class="muted" id="wc" style="font-size:14px">0 كلمة</div><button class="btn navy" id="nx" style="width:100%;margin-top:10px">التالي ←</button>`);
    $("#wt").oninput = () => { const n = ($("#wt").value.match(/\p{L}+/gu) || []).length; $("#wc").textContent = `${n} كلمة` + (n < w.min ? ` (المطلوب حوالي ${w.min})` : " ✓"); };
    clock(15 * 60, () => $("#nx").click());
    $("#nx").onclick = () => { S.w = $("#wt").value.trim(); S.wMin = w.min; speaking(); };
  }

  // ---------- 5. speaking (optional recording) ----------
  function speaking() {
    const lv = L[S.gLevel];
    frame(4, `Teil 5 · Sprechen (${lv}) – اختياري`, "سجّل إجابتك بالألماني (لحد 90 ثانية). الترينر هيسمعها ويقيّم نطقك وطلاقتك.", `<div class="text de">${esc(B.speaking[lv])}</div>
      <div class="listen"><button class="btn gold" id="rec">🎙️ ابدأ التسجيل</button><span id="rs" class="muted"></span></div><audio id="pb" controls class="hide" style="width:100%;margin:8px 0"></audio>
      <button class="btn navy" id="nx" style="width:100%;margin-top:10px">خلّص الاختبار ←</button><button class="btn ghost sm" id="skip" style="margin-top:8px;color:var(--muted)">تخطي الجزء ده</button>`);
    clearInterval(timer); $("#clock").textContent = "1:30";
    let rec = null, chunks = [], t = 0, iv = null;
    $("#rec").onclick = async () => {
      if (rec && rec.state === "recording") { rec.stop(); return; }
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(st, MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 32000 } : {}); chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => { clearInterval(iv); st.getTracks().forEach((x) => x.stop()); S.blob = new Blob(chunks, { type: (rec.mimeType || "audio/webm").split(";")[0] }); $("#pb").src = URL.createObjectURL(S.blob); $("#pb").classList.remove("hide"); $("#rec").textContent = "🔁 سجّل تاني"; $("#rs").textContent = `تم التسجيل (${t} ث)`; };
        rec.start(); t = 0; $("#rec").textContent = "⏹ وقف"; iv = setInterval(() => { t++; $("#rs").textContent = `بيسجّل… ${t} ث`; $("#clock").textContent = `${Math.floor((90 - t) / 60)}:${String((90 - t) % 60).padStart(2, "0")}`; if (t >= 90) rec.stop(); }, 1000);
      } catch { $("#rs").textContent = "مقدرناش نوصل للميكروفون. اسمح بيه من المتصفح أو تخطّى الجزء ده."; }
    };
    $("#skip").onclick = () => { S.blob = null; contact(); };
    $("#nx").onclick = () => { if (rec && rec.state === "recording") rec.stop(); setTimeout(contact, 300); };
  }

  // ---------- scoring ----------
  function score() {
    const pct = (arr) => (arr.length ? Math.round((arr.filter((x) => x.ok).length / arr.length) * 100) : null);
    const byLv = {}; L.forEach((lv) => { const all = [...S.g, ...S.r, ...S.h].filter((x) => x.lv === lv); byLv[lv] = all.length ? { n: all.length, p: pct(all) } : null; });
    // highest level with ≥ 60 %, where every attempted lower level also passes (or is implied by a passed higher level)
    let lvl = -1; L.forEach((lv, i) => { if (byLv[lv] && byLv[lv].p >= 60) lvl = i; });
    const next = lvl < 3 ? byLv[L[lvl + 1]] : null;
    const words = (S.w.match(/\p{L}+/gu) || []).length, conns = (S.w.match(CONNECT) || []).length, sentences = Math.max(1, (S.w.match(/[.!?]+/g) || []).length);
    const wInd = Math.min(100, Math.round((Math.min(1, words / (S.wMin || 50)) * 60) + Math.min(25, conns * 5) + (words / sentences >= 7 ? 15 : 7)));
    const overall = lvl < 0 ? "A1" : L[lvl];
    let startLv, startBook;
    if (lvl < 0) { startLv = "A1"; startBook = byLv.A1 && byLv.A1.p >= 40 ? 2 : 1; }
    else if (lvl === 3) { startLv = "B2"; startBook = byLv.B2.p >= 85 ? 4 : 3; }
    else { startLv = L[lvl + 1]; startBook = next && next.p >= 40 ? Math.ceil(B.books[startLv] / 2) : 1; }
    const label = lvl < 0 ? (byLv.A1 && byLv.A1.p >= 40 ? "A1 (بداية)" : "مبتدئ – قبل A1") : next && next.p >= 40 ? `${overall} (قوي – قريب من ${L[lvl + 1]})` : overall;
    const weak = {}; S.g.filter((x) => !x.ok).forEach((x) => (weak[x.topic] = (weak[x.topic] || 0) + 1));
    const strong = [...new Set(S.g.filter((x) => x.ok).map((x) => x.topic))].filter((t) => !weak[t]);
    const pkg = /سفر|شغل|لم الشمل|دراسة|امتحان/.test(S.goal) && lvl < 2 ? "ziel" : "pro";
    return { overall, label, start: `${startLv}.${startBook}`, startLv, byLv, skills: { Grammatik: pct(S.g), Lesen: pct(S.r), Hören: S.hNoAudio ? null : pct(S.h), Schreiben: S.w ? wInd : 0 },
      writing: { words, conns, level: S.wLevel }, weak: Object.entries(weak).sort((a, b) => b[1] - a[1]).map((x) => x[0]), strong, pkg, minutes: Math.round((Date.now() - S.t0) / 60000) };
  }

  // ---------- contact + results ----------
  function contact() {
    clearInterval(timer); S.res = score(); localStorage.setItem("dd_level", S.res.label);
    box.innerHTML = `<div class="card tcard center"><div style="font-size:54px">🎉</div><h2 class="mt0">خلصت الاختبار!</h2><p class="muted">مستواك المبدئي:</p><div class="big de">${esc(S.res.overall)}</div>
      <p class="muted">اكتب بياناتك عشان تشوف <b>التقرير التفصيلي</b> لكل مهارة، ومنين تبدأ، والباقة المناسبة. وهيوصل للترينر كمان عشان يقيّم كتابتك وكلامك.</p>
      <form id="lf" style="text-align:start;max-width:460px;margin:0 auto"><label class="f">الاسم</label><input class="f" name="name" required maxlength="80">
        <label class="f">رقم الموبايل (واتساب)</label><input class="f de" name="phone" required inputmode="tel" maxlength="30" placeholder="01xxxxxxxxx">
        <label class="f">الإيميل (اختياري)</label><input class="f de" name="email" type="email" maxlength="120">
        <div id="ts" style="margin-top:10px"></div><button class="btn gold" style="width:100%;margin-top:12px">اعرض تقريري</button><div class="msg" id="lm"></div></form></div>`;
    let tsGet = () => ""; DD.turnstile($("#ts")).then((f) => (tsGet = f));
    $("#lf").onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), m = $("#lm"); m.className = "msg"; m.textContent = "بنجهّز التقرير…";
      let key = null;
      if (S.blob && S.blob.size > 1000) { const u = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": S.blob.type || "audio/webm" }, body: S.blob }).then((r) => r.json()).catch(() => ({})); key = u.key || null; }
      const R = S.res, r = await post("/api/lead", { ...d, ts: tsGet(), goal: S.goal, level: R.overall, scores: { label: R.label, start: R.start, ...R.skills }, detail: { byLv: R.byLv, weak: R.weak, strong: R.strong, writing: R.writing, minutes: R.minutes }, writing: S.w, speaking_key: key, package: R.pkg });
      if (!r.ok) { m.className = "msg err"; m.textContent = r.error; return; }
      S.name = d.name; report();
    };
  }
  async function report() {
    const R = S.res, c = await DD.config(), cur = c.currency || "ج.م", pk = (c.packages || []).find((p) => p.id === R.pkg) || (c.packages || [])[1] || {};
    const bar = (k, v, note) => `<div class="sk"><div class="skh"><b class="de">${k}</b><span>${v == null ? "—" : v + "%"}</span></div><div class="skb"><i style="width:${v || 0}%"></i></div>${note ? `<small class="muted">${note}</small>` : ""}</div>`;
    const lvRows = L.map((lv) => R.byLv[lv] ? `<tr><td class="de"><b>${lv}</b></td><td>${R.byLv[lv].n}</td><td>${R.byLv[lv].p}%</td><td>${R.byLv[lv].p >= 60 ? "✅ متمكن" : R.byLv[lv].p >= 40 ? "🟡 جزئيًا" : "⚪ لسه"}</td></tr>` : "").join("");
    const msg = fill(c.wa_buy, { package: pk.name || "", price: `${fmt(pk.price_new)} ${cur}`, name: S.name, level: `${R.label} – أبدأ من ${R.start}` });
    box.innerHTML = `<div class="card tcard"><div class="eyebrow">تقرير مستواك · Ergebnis</div>
      <div class="hero2"><div><small class="muted">المستوى الحالي</small><div class="big de">${esc(R.overall)}</div><b>${esc(R.label)}</b></div><div><small class="muted">تبدأ من الكتاب</small><div class="big de" style="color:var(--red)">${esc(R.start)}</div><small class="muted">مدة الاختبار: ${R.minutes} دقيقة</small></div></div>
      <h3>المهارات</h3>${bar("Grammatik & Wortschatz", R.skills.Grammatik)}${bar("Lesen", R.skills.Lesen)}${bar("Hören", R.skills.Hören, S.hNoAudio ? "المتصفح ده مش بيشغّل الصوت، فالجزء ده متحسبش." : "")}
      ${bar("Schreiben", R.skills.Schreiben, `تقييم مبدئي تلقائي (${R.writing.words} كلمة، ${R.writing.conns} أدوات ربط). التقييم النهائي من الترينر.`)}${bar("Sprechen", null, S.blob ? "التسجيل وصل للترينر، وهيبعتلك تقييمه." : "ما سجّلتش. تقدر تعمله مع الترينر في مكالمة التعارف.")}
      <h3>النتيجة حسب المستوى</h3><table class="tb"><tr><th>المستوى</th><th>أسئلة</th><th>صح</th><th></th></tr>${lvRows}</table>
      ${R.weak.length ? `<h3>محتاج تركز على</h3><div>${R.weak.slice(0, 6).map((t) => `<span class="pill de" style="background:#FDE7EA;color:var(--red);margin:3px">${esc(t)}</span>`).join("")}</div>` : ""}
      ${R.strong.length ? `<h3>نقاط قوتك</h3><div>${R.strong.slice(0, 6).map((t) => `<span class="pill de" style="background:#E3F5EC;color:var(--ok);margin:3px">${esc(t)}</span>`).join("")}</div>` : ""}
      <h3>خطتك المقترحة</h3><ol class="muted"><li>ابدأ من كتاب <b class="de">${esc(R.start)}</b> وراجع النقط اللي محتاج تركز عليها.</li><li>حل واجب كل درس، واعمل شادوينج 10 دقايق يوميًا.</li><li>سيشن كلام أسبوعية مع الترينر عشان الطلاقة.</li><li>امتحان نهاية المستوى بنفس نظام جوته وtelc، وبعدها شهادتك.</li></ol>
      <div class="card" style="border:2px solid var(--gold);margin-top:18px"><small class="muted">الباقة المقترحة ليك</small><h3 class="de" style="margin:4px 0">${esc(pk.name || "")}</h3><div class="muted">${esc(pk.tagline || "")}</div>
        <div class="price"><span class="new">${fmt(pk.price_new)}</span><span class="cur">${esc(cur)}</span>${pk.price_old > pk.price_new ? `<span class="old">${fmt(pk.price_old)}</span>` : ""}</div>
        <a class="btn wa" style="width:100%" href="${wa(salesNumber(c), msg)}" target="_blank" rel="noopener">ابعت نتيجتي واشترك على واتساب</a>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><a class="btn ghost sm" href="/#packages">شوف كل الباقات</a><a class="btn ghost sm" href="/trial/">جرّب فصل مجاني</a><button class="btn ghost sm" onclick="print()">اطبع التقرير</button></div></div></div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  intro();
})();
