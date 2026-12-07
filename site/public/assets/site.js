// Shared site code: config, header/footer, language switcher, WhatsApp, countdown, forms, AI rendering, coach widget.
// Errors never fail silently: the visitor sees a short note, and the error is reported to the server
// (admin panel → overview → "أخطاء عند المستخدمين"), so problems on someone's own browser can be fixed.
(() => {
  let sent = 0, shown = 0;
  const L = (document.documentElement.lang || "ar").slice(0, 2);
  const TXT = { ar: "حصلت مشكلة صغيرة. جرّب تاني، ولو اتكررت حدّث الصفحة.", en: "Something went wrong. Please try again, or reload the page.", de: "Etwas ist schiefgelaufen. Bitte erneut versuchen oder die Seite neu laden." };
  const show = () => {
    if (Date.now() - shown < 4000) return; shown = Date.now();
    const el = document.createElement("div"); el.setAttribute("role", "alert");
    el.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#B42318;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px 'IBM Plex Sans Arabic',Inter,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:92vw;text-align:center";
    el.textContent = TXT[L] || TXT.ar; document.body && document.body.appendChild(el); setTimeout(() => el.remove(), 6000);
  };
  const report = (msg) => {
    if (sent++ >= 5) return;
    try { navigator.sendBeacon("/api/client-error", new Blob([JSON.stringify({ path: location.pathname + location.hash, msg: String(msg).slice(0, 600), ua: navigator.userAgent.slice(0, 200) })], { type: "application/json" })); } catch (e) {}
  };
  const ignore = (m) => !m || /ResizeObserver|^Script error|AbortError|^login$|turnstile|challenges\.cloudflare|googleusercontent|accounts\.google|extension:\/\/|Load failed|NetworkError|Failed to fetch/i.test(m);
  window.DDERR = (m, quiet) => { m = String(m && (m.message || m) || ""); if (ignore(m)) return; report(m); if (!quiet) show(); };
  addEventListener("error", (e) => { if (!e.filename || e.filename.startsWith(location.origin)) window.DDERR((e.message || "") + " @" + String(e.filename || "").split("/").pop() + ":" + e.lineno + (e.error && e.error.stack ? " | " + String(e.error.stack).split("\n").slice(1, 3).join(" ") : "")); });
  addEventListener("unhandledrejection", (e) => { const r = e.reason; window.DDERR(r && r.stack ? r.message + " | " + String(r.stack).split("\n").slice(1, 3).join(" ") : r); });
})();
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
    try { CFG = await fetch("/api/config").then((r) => r.json()); } catch { CFG = cached() || {}; }
    try { localStorage.setItem("dd_cfg", JSON.stringify({ flash: CFG.flash || null })); } catch {}
    return CFG;
  }
  const cached = () => { try { return JSON.parse(localStorage.getItem("dd_cfg") || "null"); } catch { return null; } };
  const salesNumber = (c) => ((c.phones?.sales || []).find((p) => p.whatsapp) || (c.phones?.sales || [])[0] || {}).number || "";
  const fill = (tpl, vars) => String(L(tpl) || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  const cur = (c) => L(c.currency) || "EGP";

  function header(active) {
    const links = [["/#features", "nav_features"], ["/#tour", "nav_tour"], ["/#levels", "nav_levels"], ["/#packages", "nav_packages"], ["/test/", "nav_test"], ["/shop/", "nav_shop"], ["/contact", "nav_contact"]];
    const names = { ar: "العربية", en: "English", de: "Deutsch" };
    return `<div class="flash hide" id="flash"></div><header class="top"><div class="wrap"><a class="logo" href="/" aria-label="dabei Deutsch"><img src="/assets/logo.svg" alt="dabei Deutsch" width="190" height="42"></a>
      <nav id="mainnav">${links.map(([h, k]) => `<a href="${h}"${active === h ? ' class="on"' : ""}>${t(k)}</a>`).join("")}</nav>
      <div class="end"><div class="langsw" id="langsw"><button type="button" aria-label="${lang.toUpperCase()} – Language">${icon("world")}<span>${lang.toUpperCase()}</span></button><ul>${I18N.langs.map((l) => `<li><a href="#" data-l="${l}"${l === lang ? ' class="on"' : ""}>${names[l]}</a></li>`).join("")}</ul></div>
      <a class="btn soft sm" href="/app/" aria-label="${t("nav_login")}">${icon("user-check")}<span class="hide-sm">${t("nav_login")}</span></a><a class="btn gold sm cta" href="/test/">${t("cta_trial")}</a><button class="burger" aria-label="Menu" onclick="document.getElementById('mainnav').classList.toggle('open')">${icon("menu-2")}</button></div></div></header>`;
  }
  // social pages from the admin (links.facebook …); only https links to these sites are shown
  function soc(c) {
    const L0 = c.links || {}, ok = { facebook: /^https:\/\/(www\.|m\.)?(facebook|fb)\.com\//, instagram: /^https:\/\/(www\.)?instagram\.com\//, tiktok: /^https:\/\/(www\.)?tiktok\.com\/@/, youtube: /^https:\/\/(www\.)?youtube\.com\// };
    const N = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };
    const a = Object.keys(ok).filter((k) => typeof L0[k] === "string" && ok[k].test(L0[k])).map((k) => `<a class="de" href="${esc(L0[k])}" target="_blank" rel="noopener me">${N[k]}</a>`);
    return a.length ? `<p class="fh" style="margin-top:14px">${t("f_follow")}</p>` + a.join("") : "";
  }
  function footer(c) {
    const ph = (list) => (list || []).map((p) => `<a class="de" href="${p.whatsapp ? wa(p.number, L(c.wa_ask)) : "tel:" + esc(p.number)}" target="_blank" rel="noopener">${esc(p.number)}</a>`).join("");
    return `<footer><div class="wrap"><div class="cols"><div><img src="/assets/logo-dark.svg" alt="dabei Deutsch"><p>${t("footer_tag")}</p></div>
      <div><p class="fh">${t("f_platform")}</p><a href="/#features">${t("nav_features")}</a><a href="/#packages">${t("nav_packages")}</a><a href="/test/">${t("nav_test")}</a><a href="/shop/">${t("nav_shop")}</a><a href="/#levels">${t("nav_levels")}</a><a href="/courses/a1/">Deutsch A1</a><a href="/courses/a2/">Deutsch A2</a><a href="/courses/b1/">Deutsch B1</a><a href="/courses/b2/">Deutsch B2</a><a href="/goethe-telc/">Goethe · telc · ÖSD</a><a href="/german-for-work/">Ziel Deutschland</a></div>
      <div><p class="fh">${t("g_sales")}</p>${ph(c.phones?.sales)}<p class="fh" style="margin-top:14px">${t("g_trainer")}</p>${ph(c.phones?.trainer)}</div>
      <div><p class="fh">${t("g_support")}</p>${ph(c.phones?.support)}<p class="fh" style="margin-top:14px">${t("f_help")}</p><a href="/contact">${t("nav_contact")}</a><a href="/privacy">${({ ar: "الخصوصية", en: "Privacy", de: "Datenschutz" })[(document.documentElement.lang || "ar").slice(0, 2)] || "Privacy"}</a>${soc(c)}</div></div>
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
    if (I18N.forced && I18N.pref !== I18N.forced) {
      const N = { en: ["This page is in Arabic.", "Open the English site"], de: ["Diese Seite ist auf Arabisch.", "Zur deutschen Website"] }[I18N.pref];
      if (N) $("header.top").insertAdjacentHTML("afterend", `<div class="langnote" dir="ltr" lang="${I18N.pref}">${icon("world")} <span>${N[0]}</span> <a href="/">${N[1]} →</a></div>`);
    }
    // pages written in Arabic only (SEO guides): in English / German every link to them says so before the click (audit #53)
    if (I18N.pref !== "ar") {
      const AR_ONLY = /^\/(ausbildung-germany|courses\/(a1|a2|b1|b2)|german-family-reunion|german-for-nursing|german-for-work|german-online-egypt|goethe-telc|guide\/[a-z-]+|learn-german-from-zero)\/?$|^\/privacy\.html$/;
      const tag = { en: "Arabic page", de: "Seite auf Arabisch" }[I18N.pref] || "العربية";
      const mark = () => document.querySelectorAll("a[href]:not([data-arpg])").forEach((a) => { let u; try { u = new URL(a.getAttribute("href"), location.href); } catch { return; }
        if (u.origin !== location.origin || !AR_ONLY.test(u.pathname)) return; a.dataset.arpg = "1"; a.hreflang = "ar"; a.title = tag;
        a.insertAdjacentHTML("beforeend", ` <span class="arpg" lang="${I18N.pref}" style="font:600 11px/1.6 system-ui,sans-serif;background:#EEF2FF;color:#14213D;border-radius:999px;padding:1px 7px;white-space:nowrap">${tag}</span>`); });
      mark(); new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
    }
    $("#langsw > button").onclick = () => $("#langsw").classList.toggle("open");
    $("#langsw ul").onclick = (e) => { const a = e.target.closest("a[data-l]"); if (a) { e.preventDefault(); I18N.set(a.dataset.l); } };
    document.addEventListener("click", (e) => { if (!e.target.closest("#langsw")) $("#langsw")?.classList.remove("open"); });
    // offer bar: drawn at once from the last known settings (no page jump), then refreshed
    let cdOn = false;
    const flash = (f) => {
      const bar = $("#flash"), on = !!(f && f.active && (!f.ends_at || Date.parse(f.ends_at) > Date.now()));
      bar.classList.toggle("hide", !on); if (!on) { bar.innerHTML = ""; return; }
      const html = `${icon("flame")} <span>${esc(L(f.label))} – ${esc(L(f.note))}</span>${f.ends_at ? '<span class="cd" id="cdTop"></span>' : ""}`;
      if (bar.dataset.h !== html) { bar.dataset.h = html; bar.innerHTML = html; cdOn = false; }
      if (f.ends_at && !cdOn) cdOn = countdown($("#cdTop"), f.ends_at);
    };
    flash((cached() || {}).flash);
    const c = await config();
    document.body.insertAdjacentHTML("beforeend", footer(c));
    flash(c.flash);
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
    ar: { w: "تقييم الكتابة (تصحيح فوري)", s: "تقييم الكلام (تصحيح فوري)", score: "الدرجة", tf: "تنفيذ المهمة", g: "القواعد", v: "المفردات", c: "الترابط", fl: "الطلاقة", corr: "التصحيحات", better: "نسخة محسّنة", tips: "نصايح", heard: "سمعناك بتقول", str: "نقاط قوتك", imp: "حسّن في" },
    en: { w: "Instant feedback – writing", s: "Instant feedback – speaking", score: "Score", tf: "Task", g: "Grammar", v: "Vocabulary", c: "Coherence", fl: "Fluency", corr: "Corrections", better: "Improved version", tips: "Tips", heard: "We heard", str: "Strengths", imp: "Work on" },
    de: { w: "Sofortkorrektur – Schreiben", s: "Sofortkorrektur – Sprechen", score: "Punkte", tf: "Aufgabe", g: "Grammatik", v: "Wortschatz", c: "Kohärenz", fl: "Flüssigkeit", corr: "Korrekturen", better: "Verbesserte Fassung", tips: "Tipps", heard: "Wir haben gehört", str: "Stärken", imp: "Daran arbeiten" },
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
  // AI coach chat widget (styles in /assets/coach.css, loaded on demand)
  function coach() {
    if ($("#coachBtn")) return;
    if (!document.querySelector('link[href="/assets/coach.css"]')) document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="/assets/coach.css">');
    const CX = {
      ar: { sub: "أونلاين · بيرد بالعربي والإنجليزي والألماني", foot: "ردود آلية فورية وممكن تغلط أحيانًا – الترينر بتاعك بيراجع معاك.", err: "حصلت مشكلة في الاتصال، جرّب تاني.",
        chips: ["صحّحلي: Ich habe gestern ins Kino gegangen.", "إيه الفرق بين haben و sein في الماضي؟", "اشرحلي Akkusativ ببساطة", "إزاي أقول «أنا عايز أحجز ميعاد» بالألماني؟"] },
      en: { sub: "Online · replies in English, Arabic or German", foot: "Automated instant answers can make mistakes – your trainer reviews with you.", err: "Connection problem – please try again.",
        chips: ["Correct me: Ich habe gestern ins Kino gegangen.", "haben or sein in the past tense?", "Explain the Akkusativ simply", "How do I say “I'd like to book an appointment”?"] },
      de: { sub: "Online · antwortet auf Deutsch, Englisch oder Arabisch", foot: "Automatische Sofortantworten können sich irren – dein Trainer prüft mit dir.", err: "Verbindungsproblem – bitte nochmal.",
        chips: ["Korrigier mich: Ich habe gestern ins Kino gegangen.", "Perfekt mit haben oder sein?", "Erklär mir den Akkusativ einfach", "Wie sage ich „Ich möchte einen Termin buchen“?"] },
    }[lang] || {};
    const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    // safe light formatting for coach replies: tables -> lines, headings -> bold, code fences / rules removed, lists -> bullets
    const fmtMsg = (raw) => {
      let t = String(raw || "").replace(/\r/g, "").replace(/```[a-zA-Z]*\n?/g, "").replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, "");
      t = t.split("\n").map((ln) => {
        if (/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(ln)) return null;            // table separator row
        if (/^\s*\|.*\|\s*$/.test(ln)) return "• " + ln.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()).filter(Boolean).join(" — ");
        const h = ln.match(/^\s*#{1,6}\s+(.*)$/); if (h) return "**" + h[1].replace(/\*\*/g, "") + "**";
        return ln.replace(/^\s*[-*]\s+/, "• ");
      }).filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
      return esc(t).replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<i>$2</i>").replace(/`([^`\n]+)`/g, "<code>$1</code>");
    };
    const row = (who, html, cls = "") => who === "a" ? `<div class="row a"><span class="mini">${icon("robot")}</span><div class="m a ${cls}" dir="auto">${html}</div></div>` : `<div class="row u"><div class="m u" dir="auto">${html}</div></div>`;
    let hist = []; try { hist = JSON.parse(sessionStorage.getItem("dd_coach") || "[]"); } catch {}
    document.body.insertAdjacentHTML("beforeend", `<button class="coach-btn" id="coachBtn" type="button"><span class="av">${icon("robot")}</span><span class="lbl">${t("tr_coach")}</span></button>
      <div class="coach${lang === "ar" ? " rtl" : ""}" id="coach" role="dialog" aria-label="${esc(t("coach_title"))}"><header><span class="av">${icon("robot")}</span><div class="tt"><b>${t("coach_title")}</b><small><i></i>${esc(CX.sub || "")}</small></div><button id="coachX" type="button" aria-label="Close">${icon("x")}</button></header>
      <div class="msgs" id="coachMsgs" aria-live="polite">${row("a", fmtMsg(t("coach_hello")))}<div class="chips" id="coachChips">${(CX.chips || []).map((c) => `<button type="button" dir="auto">${esc(c)}</button>`).join("")}</div>
      ${hist.map((m) => row(m.role === "user" ? "u" : "a", fmtMsg(m.content))).join("")}</div>
      <form id="coachF"><textarea id="coachIn" rows="1" dir="auto" placeholder="${esc(t("coach_ph"))}" maxlength="1200" aria-label="${esc(t("coach_ph"))}"></textarea><button type="submit" aria-label="${esc(t("coach_send"))}">${SEND}</button></form><div class="foot">${esc(CX.foot || "")}</div></div>`);
    const box = $("#coachMsgs"), inp = $("#coachIn"), btn = $("#coachF button"), panel = $("#coach"), fab = $("#coachBtn");
    if (hist.length) $("#coachChips").remove();
    const open = (o) => { panel.classList.toggle("open", o); fab.classList.toggle("hide", o); if (o) { box.scrollTop = 1e6; setTimeout(() => inp.focus(), 50); } };
    fab.onclick = () => open(true); $("#coachX").onclick = () => open(false);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) open(false); });
    const grow = () => { inp.style.height = "auto"; inp.style.height = Math.min(120, inp.scrollHeight) + "px"; };
    inp.addEventListener("input", grow);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("#coachF").requestSubmit(); } });
    const send = async (v) => {
      $("#coachChips")?.remove();
      box.insertAdjacentHTML("beforeend", row("u", fmtMsg(v)) + `<div class="row a" id="typing"><span class="mini">${icon("robot")}</span><div class="m a typing"><i></i><i></i><i></i></div></div>`); box.scrollTop = 1e6;
      hist.push({ role: "user", content: v }); btn.disabled = true;
      const r = await post("/api/ai/chat", { messages: hist.slice(-12) }).catch(() => ({}));
      $("#typing")?.remove(); btn.disabled = false;
      if (r.ok) { hist.push({ role: "assistant", content: r.reply }); box.insertAdjacentHTML("beforeend", row("a", fmtMsg(r.reply))); }
      else { hist.pop(); box.insertAdjacentHTML("beforeend", row("a", esc(r.error || CX.err || t("coach_off")), "err")); }
      try { sessionStorage.setItem("dd_coach", JSON.stringify(hist.slice(-20))); } catch {}
      box.scrollTop = 1e6;
    };
    box.addEventListener("click", (e) => { const b = e.target.closest(".chips button"); if (b && !btn.disabled) send(b.textContent.trim()); });
    $("#coachF").onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (!v || btn.disabled) return; inp.value = ""; grow(); send(v); };
  }
  // copy that always works: Clipboard API, then the old way, then select the text so the user can copy it
  async function copy(text, btn) {
    const done = { ar: "اتنسخ ✓", en: "Copied ✓", de: "Kopiert ✓" }[lang] || "✓";
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) {}
    if (!ok) try { const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); ta.remove(); } catch (e) {}
    if (btn) { const old = btn.dataset.label || btn.textContent; btn.dataset.label = old; btn.textContent = ok ? done : text; setTimeout(() => { btn.textContent = old; }, ok ? 2000 : 8000); }
    if (!ok) window.prompt({ ar: "انسخ من هنا:", en: "Copy from here:", de: "Hier kopieren:" }[lang] || "", text);
    return ok;
  }
  return { $, $$, esc, fmt, wa, icon, config, mount, countdown, fill, salesNumber, cur, turnstile, post, aiWriting, aiSpeaking, coach, t, L, lang, copy };
})();
