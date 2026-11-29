// Top bar for the free trial chapter: remaining time, links, expiry overlay, AI coach.
(() => {
  const { t } = window.I18N;
  const bar = document.getElementById("trialbar"); if (!bar) return;
  const until = window.TRIAL_UNTIL || 0;
  bar.innerHTML = `<a href="/" style="background:none;padding:0"><img src="/assets/logo-dark.svg" alt="dabei Deutsch"></a>
    <span>${t("tr_bar")} · <span class="left" id="trLeft">--:--:--</span> ${t("tr_left")}</span>
    <nav><a href="/trial/shadowing">🎙️ ${t("tr_shadow")}</a><a href="/trial/homework">📝 ${t("tr_hw")}</a><a class="cta" href="/#packages">${t("tr_sub")}</a></nav>`;
  const tick = () => {
    const s = Math.max(0, Math.floor((until - Date.now()) / 1000));
    document.getElementById("trLeft").textContent = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");
    if (!s && until) {
      clearInterval(iv);
      document.body.insertAdjacentHTML("beforeend", `<div style="position:fixed;inset:0;z-index:999;background:rgba(11,18,34,.92);display:grid;place-items:center;padding:20px"><div style="background:#fff;border-radius:20px;padding:28px;max-width:440px;text-align:center;font-family:'IBM Plex Sans Arabic',Inter,sans-serif"><h2>${t("tr_expired")}</h2><a href="/#packages" style="display:inline-block;background:#F2B705;color:#0B1222;font-weight:700;border-radius:12px;padding:12px 22px;text-decoration:none">${t("tr_sub")}</a></div></div>`);
    }
  };
  const iv = setInterval(tick, 1000); tick();
  // the bar is sticky: give the lesson header, tabs and side menu its real height so nothing hides under it
  const fit = () => { const r = document.documentElement.style, tb = bar.offsetHeight, tp = (document.querySelector(".topbar") || {}).offsetHeight || 52; r.setProperty("--tbh", tb + "px"); r.setProperty("--tph", tp + "px"); };
  fit(); addEventListener("resize", fit); addEventListener("load", fit); setTimeout(fit, 800);
})();
