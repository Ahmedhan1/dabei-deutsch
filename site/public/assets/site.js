// Shared site code: config, header/footer, WhatsApp, countdown, forms.
window.DD = (() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (n) => Number(n || 0).toLocaleString("ar-EG");
  const intl = (num) => { const d = String(num).replace(/\D/g, ""); return d.startsWith("0") ? "20" + d.slice(1) : d; };
  const wa = (num, text) => `https://wa.me/${intl(num)}?text=${encodeURIComponent(text || "")}`;
  let CFG = null;
  async function config() {
    if (CFG) return CFG;
    try { CFG = await fetch("/api/config").then((r) => r.json()); } catch { CFG = {}; }
    return CFG;
  }
  const salesNumber = (c) => ((c.phones?.sales || []).find((p) => p.whatsapp) || (c.phones?.sales || [])[0] || {}).number || "";
  function fill(tpl, vars) { return String(tpl || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ""); }

  function header(active) {
    const links = [["/#features", "المميزات"], ["/#tour", "جولة في المنصة"], ["/#levels", "المستويات"], ["/#packages", "الباقات"], ["/test/", "اختبار المستوى"], ["/contact", "تواصل معانا"]];
    return `<div class="flash hide" id="flash"></div><header class="top"><div class="wrap"><a class="logo" href="/" aria-label="dabei Deutsch"><img src="/assets/logo.svg" alt="dabei Deutsch"></a>
      <button class="burger" aria-label="القائمة" onclick="this.nextElementSibling.classList.toggle('open')">☰</button>
      <nav>${links.map(([h, t]) => `<a href="${h}"${active === h ? ' style="color:var(--ink)"' : ""}>${t}</a>`).join("")}</nav>
      <a class="btn gold sm cta" href="/trial/">جرّب فصل مجانًا</a></div></header>`;
  }
  function footer(c) {
    const ph = (list) => (list || []).map((p) => `<span class="de">${esc(p.number)}</span>`).join(" · ");
    return `<footer><div class="wrap"><img src="/assets/logo-dark.svg" alt="dabei Deutsch"><div>مبيعات: ${ph(c.phones?.sales)}<br>دعم فني: ${ph(c.phones?.support)} · ترينر: ${ph(c.phones?.trainer)}</div>
      <div>© ${new Date().getFullYear()} dabei Deutsch · <a href="/contact">تواصل</a> · <a href="/test/">اختبار المستوى</a></div></div></footer>
      <a class="fab" href="${wa(salesNumber(c), c.wa_ask)}" target="_blank" rel="noopener" aria-label="واتساب">💬</a>`;
  }
  function countdown(el, endsAt) {
    const end = Date.parse(endsAt); if (!end) return false;
    const tick = () => {
      let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
      el.innerHTML = [[d, "يوم"], [h, "ساعة"], [m, "دقيقة"], [s, "ثانية"]].map(([v, t]) => `<span>${String(v).padStart(2, "0")}<small>${t}</small></span>`).join("");
    };
    tick(); setInterval(tick, 1000); return true;
  }
  async function mount(active) {
    document.body.insertAdjacentHTML("afterbegin", header(active));
    const c = await config();
    document.body.insertAdjacentHTML("beforeend", footer(c));
    const f = c.flash;
    if (f && f.active) {
      const bar = $("#flash"); bar.classList.remove("hide");
      bar.innerHTML = `🔥 ${esc(f.label)} – ${esc(f.note || "")} ${f.ends_at ? '<span class="cd" id="cdTop" style="margin-inline-start:8px"></span>' : ""}`;
      if (f.ends_at) countdown($("#cdTop"), f.ends_at);
    }
    return c;
  }
  async function turnstile(el) {
    const c = await config(); if (!c.turnstile || !el) return () => "";
    if (!window.turnstile) await new Promise((res) => { const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = res; document.head.appendChild(s); });
    const id = window.turnstile.render(el, { sitekey: c.turnstile, language: "ar" });
    return () => window.turnstile.getResponse(id) || "";
  }
  async function post(url, data) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    return r.json().catch(() => ({ ok: false, error: "حصل خطأ، جرب تاني." }));
  }
  return { $, $$, esc, fmt, wa, config, mount, countdown, fill, salesNumber, turnstile, post };
})();
