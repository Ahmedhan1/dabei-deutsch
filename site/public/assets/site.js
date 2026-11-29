// Shared site code: config, header/footer, language switcher, WhatsApp, countdown, forms, AI rendering, coach widget.
window.DD = (() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { t, L, lang } = window.I18N;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (n) => Number(n || 0).toLocaleString(lang === "de" ? "de-DE" : "en-US");
  const intl = (num) => { const d = String(num).replace(/\D/g, ""); return d.startsWith("0") ? "20" + d.slice(1) : d; };
  const wa = (num, text) => `https://wa.me/${intl(num)}?text=${encodeURIComponent(text || "")}`;
  const icon = (n, cls = "ic") => `<svg class="${cls}" aria-hidden="true"><use href="/assets/icons.svg#i-${n}"/></svg>`;
  let CFG = null;
  async function config() {
    if (CFG) return CFG;
    try { CFG = await fetch("/api/config").then((r) => r.json()); } catch { CFG = {}; }
    return CFG;
  }
  const salesNumber = (c) => ((c.phones?.sales || []).find((p) => p.whatsapp) || (c.phones?.sales || [])[0] || {}).number || "";
  const fill = (tpl, vars) => String(L(tpl) || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  const cur = (c) => L(c.currency) || "EGP";

  function header(active) {
    const links = [["/#features", "nav_features"], ["/#tour", "nav_tour"], ["/#levels", "nav_levels"], ["/#packages", "nav_packages"], ["/test/", "nav_test"], ["/contact", "nav_contact"]];
    const names = { ar: "العربية", en: "English", de: "Deutsch" };
    return `<div class="flash hide" id="flash"></div><header class="top"><div class="wrap"><a class="logo" href="/" aria-label="dabei Deutsch"><img src="/assets/logo.svg" alt="dabei Deutsch" width="190" height="42"></a>
      <nav id="mainnav">${links.map(([h, k]) => `<a href="${h}"${active === h ? ' class="on"' : ""}>${t(k)}</a>`).join("")}</nav>
      <div class="end"><div class="langsw" id="langsw"><button type="button" aria-label="${lang.toUpperCase()} – Language">${icon("world")}<span>${lang.toUpperCase()}</span></button><ul>${I18N.langs.map((l) => `<li><a href="#" data-l="${l}"${l === lang ? ' class="on"' : ""}>${names[l]}</a></li>`).join("")}</ul></div>
      <a class="btn soft sm" href="/app/" aria-label="${t("nav_login")}">${icon("user-check")}<span class="hide-sm">${t("nav_login")}</span></a><a class="btn gold sm cta" href="/test/">${t("cta_trial")}</a><button class="burger" aria-label="Menu" onclick="document.getElementById('mainnav').classList.toggle('open')">${icon("menu-2")}</button></div></div></header>`;
  }
  function footer(c) {
    const ph = (list) => (list || []).map((p) => `<a class="de" href="${p.whatsapp ? wa(p.number, L(c.wa_ask)) : "tel:" + esc(p.number)}" target="_blank" rel="noopener">${esc(p.number)}</a>`).join("");
    return `<footer><div class="wrap"><div class="cols"><div><img src="/assets/logo-dark.svg" alt="dabei Deutsch"><p>${t("footer_tag")}</p></div>
      <div><p class="fh">${t("f_platform")}</p><a href="/#features">${t("nav_features")}</a><a href="/#packages">${t("nav_packages")}</a><a href="/test/">${t("nav_test")}</a><a href="/#levels">${t("nav_levels")}</a><a href="/courses/a1/">Deutsch A1</a><a href="/courses/a2/">Deutsch A2</a><a href="/courses/b1/">Deutsch B1</a><a href="/courses/b2/">Deutsch B2</a><a href="/goethe-telc/">Goethe · telc · ÖSD</a><a href="/german-for-work/">Ziel Deutschland</a></div>
      <div><p class="fh">${t("g_sales")}</p>${ph(c.phones?.sales)}<p class="fh" style="margin-top:14px">${t("g_trainer")}</p>${ph(c.phones?.trainer)}</div>
      <div><p class="fh">${t("g_support")}</p>${ph(c.phones?.support)}<p class="fh" style="margin-top:14px">${t("f_help")}</p><a href="/contact">${t("nav_contact")}</a><a href="/privacy">Privacy · الخصوصية</a></div></div>
      <div class="bottom"><span>© ${new Date().getFullYear()} dabei Deutsch · ${t("rights")}</span><span class="de">Ich bin dabei.</span></div></div></footer>
      <a class="fab" href="${wa(salesNumber(c), L(c.wa_ask))}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("brand-whatsapp")}</a>`;
  }
  function countdown(el, endsAt) {
    const end = Date.parse(endsAt); if (!end || !el) return false;
    const tick = () => {
      let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
      el.innerHTML = [[d, "d"], [h, "h"], [m, "m"], [s, "s"]].map(([v, k]) => `<span>${String(v).padStart(2, "0")}<small>${t(k)}</small></span>`).join("");
    };
    tick(); setInterval(tick, 1000); return true;
  }
  async function mount(active) {
    document.body.insertAdjacentHTML("afterbegin", header(active));
    $("#langsw > button").onclick = () => $("#langsw").classList.toggle("open");
    $("#langsw ul").onclick = (e) => { const a = e.target.closest("a[data-l]"); if (a) { e.preventDefault(); I18N.set(a.dataset.l); } };
    document.addEventListener("click", (e) => { if (!e.target.closest("#langsw")) $("#langsw")?.classList.remove("open"); });
    const c = await config();
    document.body.insertAdjacentHTML("beforeend", footer(c));
    const f = c.flash;
    if (f && f.active) {
      const bar = $("#flash"); bar.classList.remove("hide");
      bar.innerHTML = `${icon("flame")} <span>${esc(L(f.label))} – ${esc(L(f.note))}</span>${f.ends_at ? '<span class="cd" id="cdTop"></span>' : ""}`;
      if (f.ends_at) countdown($("#cdTop"), f.ends_at);
    }
    I18N.apply();
    return c;
  }
  async function turnstile(el) {
    const c = await config(); if (!c.turnstile || !el) return () => "";
    if (!window.turnstile) await new Promise((res) => { const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = res; s.onerror = res; document.head.appendChild(s); });
    if (!window.turnstile) return () => "";
    const id = window.turnstile.render(el, { sitekey: c.turnstile, language: lang });
    return () => window.turnstile.getResponse(id) || "";
  }
  async function post(url, data) {
    const r = await fetch(url + (url.includes("?") ? "&" : "?") + "lang=" + lang, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, lang }) });
    return r.json().catch(() => ({ ok: false, error: t("err") }));
  }
  // AI feedback rendering (writing / speaking)
  const AIL = {
    ar: { w: "تقييم المدرّب الذكي للكتابة", s: "تقييم المدرّب الذكي للكلام", score: "الدرجة", tf: "تنفيذ المهمة", g: "القواعد", v: "المفردات", c: "الترابط", fl: "الطلاقة", corr: "التصحيحات", better: "نسخة محسّنة", tips: "نصايح", heard: "سمعناك بتقول", str: "نقاط قوتك", imp: "حسّن في" },
    en: { w: "AI coach – writing", s: "AI coach – speaking", score: "Score", tf: "Task", g: "Grammar", v: "Vocabulary", c: "Coherence", fl: "Fluency", corr: "Corrections", better: "Improved version", tips: "Tips", heard: "We heard", str: "Strengths", imp: "Work on" },
    de: { w: "KI-Coach – Schreiben", s: "KI-Coach – Sprechen", score: "Punkte", tf: "Aufgabe", g: "Grammatik", v: "Wortschatz", c: "Kohärenz", fl: "Flüssigkeit", corr: "Korrekturen", better: "Verbesserte Fassung", tips: "Tipps", heard: "Wir haben gehört", str: "Stärken", imp: "Daran arbeiten" },
  }[lang];
  const meter = (k, v) => (v == null ? "" : `<div class="meter"><small>${k} · <b class="de">${v}</b></small><div class="bar"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div></div>`);
  const corrs = (list) => (list || []).map((c) => `<div class="corr"><span class="de x">${esc(c.original)}</span> → <span class="de v">${esc(c.corrected)}</span><br><small class="muted">${esc(c.explanation)}</small></div>`).join("");
  function aiWriting(a) {
    if (!a || a.score == null) return "";
    return `<div class="aibox"><div class="h">${icon("sparkles")} ${AIL.w} · <span class="de">${esc(a.cefr || "")}</span></div><p class="mt0">${esc(a.summary || "")}</p>
      <div class="meters">${meter(AIL.score, a.score)}${meter(AIL.tf, a.task_fulfilment)}${meter(AIL.g, a.grammar)}${meter(AIL.v, a.vocabulary)}${meter(AIL.c, a.coherence)}</div>
      ${(a.strengths || []).length ? `<b>${AIL.str}:</b> ${a.strengths.map(esc).join(" · ")}<br>` : ""}${(a.improve || []).length ? `<b>${AIL.imp}:</b> ${a.improve.map(esc).join(" · ")}` : ""}
      ${(a.corrections || []).length ? `<h4 style="margin:12px 0 4px">${AIL.corr}</h4>${corrs(a.corrections)}` : ""}${a.improved_text ? `<h4 style="margin:12px 0 4px">${AIL.better}</h4><div class="de" style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px;text-align:left">${esc(a.improved_text)}</div>` : ""}</div>`;
  }
  function aiSpeaking(a) {
    if (!a || a.fluency == null) return "";
    return `<div class="aibox"><div class="h">${icon("microphone")} ${AIL.s} · <span class="de">${esc(a.cefr || "")}</span></div>${a.transcript ? `<small class="muted">${AIL.heard}:</small><div class="de" style="text-align:left;font-style:italic">„${esc(a.transcript)}“</div>` : ""}<p>${esc(a.summary || "")}</p>
      <div class="meters">${meter(AIL.fl, a.fluency)}${meter(AIL.g, a.grammar)}${meter(AIL.v, a.vocabulary)}${meter(AIL.tf, a.task)}</div>${(a.tips || []).length ? `<b>${AIL.tips}:</b><ul>${a.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${corrs(a.corrections)}</div>`;
  }
  // AI coach chat widget
  function coach() {
    if ($("#coachBtn")) return;
    document.body.insertAdjacentHTML("beforeend", `<button class="coach-btn" id="coachBtn">${icon("robot")} ${t("tr_coach")}</button><div class="coach" id="coach"><header><span>${icon("sparkles")} ${t("coach_title")}</span><button id="coachX" aria-label="Close">${icon("x")}</button></header><div class="msgs" id="coachMsgs"><div class="m a">${esc(t("coach_hello"))}</div></div><form id="coachF"><input class="f" id="coachIn" placeholder="${esc(t("coach_ph"))}" autocomplete="off" maxlength="1200"><button class="btn navy sm">${t("coach_send")}</button></form></div>`);
    const hist = [];
    $("#coachBtn").onclick = () => $("#coach").classList.toggle("open"); $("#coachX").onclick = () => $("#coach").classList.remove("open");
    $("#coachF").onsubmit = async (e) => {
      e.preventDefault(); const v = $("#coachIn").value.trim(); if (!v) return; $("#coachIn").value = "";
      const box = $("#coachMsgs"); box.insertAdjacentHTML("beforeend", `<div class="m u">${esc(v)}</div><div class="m a" id="typing">…</div>`); box.scrollTop = 1e6;
      hist.push({ role: "user", content: v });
      const r = await post("/api/ai/chat", { messages: hist });
      $("#typing").remove(); const reply = r.ok ? r.reply : r.error || t("coach_off"); if (r.ok) hist.push({ role: "assistant", content: reply });
      box.insertAdjacentHTML("beforeend", `<div class="m a">${esc(reply)}</div>`); box.scrollTop = 1e6;
    };
  }
  return { $, $$, esc, fmt, wa, icon, config, mount, countdown, fill, salesNumber, cur, turnstile, post, aiWriting, aiSpeaking, coach, t, L, lang };
})();
