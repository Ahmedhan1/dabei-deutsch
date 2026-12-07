// First visit of an account (audit #61 / #46): a short welcome in three steps, like the first minutes on a course platform:
// 1) why do you learn German (the goal decides the first page and the plan), 2) where do you stand (beginner / placement test /
// I know my level), 3) a short tour of the menu (each stop highlights the real menu item). Shown once per account and browser,
// can be skipped at every step and opened again from the account page («Show the tour again»).
window.DDWelcome = ({ ME, lang, go, esc, done }) => {
  const KEY = "dd_welc_u" + ME.user.id, GKEY = "dd_goal_u" + ME.user.id;
  const T = {
    ar: { hi: (n) => `أهلاً ${n}! 👋`, q1: "بتتعلم ألماني ليه؟", q1x: "اختار هدفك وإحنا نرتبلك البداية عليه. تقدر تغيّره بعدين من حسابك.",
      goals: { work: ["💼", "شغل في ألمانيا", "ألماني الشغل + خطوات السفر والشغل"], care: ["🩺", "تمريض / أوسبيلدونج", "ألماني المهنة + طريق الأوسبيلدونج"], exam: ["🎯", "امتحان جوته / telc", "تدريب الامتحان + امتحان تجريبي كامل"],
        family: ["👨‍👩‍👧", "لم الشمل / فيزا", "A1 للفيزا + خطوات لم الشمل"], study: ["🎓", "دراسة في ألمانيا", "لحد B1/B2 + تدريب الامتحان"], fun: ["✈️", "سفر وهواية", "مسار التعلم + مسلسلات وكارتون"] },
      q2: "مستواك فين دلوقتي؟", lv: [["beg", "🌱 مبتدئ خالص", "نبدأ من أول A1 خطوة بخطوة."], ["test", "🧭 اعمل اختبار المستوى", "55 دقيقة بحد أقصى، وترينر يراجع النتيجة."], ["know", "✅ عارف مستواي", "كمّل على مستوى اشتراكك."]],
      tourT: "جولة سريعة في المنصة", stops: [["home", "الرئيسية", "كل يوم هنا: خطوتك الجاية، الواجب، السيشن الجاية."], ["learn", "مسار التعلم", "الدروس بالترتيب. اضغط «ابدأ» وكمّل الخطوة اللي عليها الدور."], ["gram", "التدريب", "قواعد، قراءة، استماع، كلمات، كتابة وكلام – كل حاجة لوحدها لما تحب تتمرن."], ["prep", "تدريب الامتحان", "جزء جزء زي جوته/telc وامتحان تجريبي كامل بالوقت."], ["msgs", "الترينر", "اسأل الترينر بتاعك هنا في أي وقت."], ["acct", "حسابك", "اللغة، الباسورد، الخروج، وتقدر تشوف الجولة دي تاني."]],
      next: "التالي", back: "رجوع", skip: "تخطّى", finish: "يلا نبدأ", step: (a, b) => `${a} من ${b}`, plan: "خطتك:", planX: { work: ["مسار التعلم كل يوم", "ألماني الشغل (المهنة)", "دليل السفر والشغل"], care: ["مسار التعلم كل يوم", "ألماني التمريض والمهنة", "طريق الأوسبيلدونج خطوة بخطوة"], exam: ["مسار التعلم كل يوم", "تدريب الامتحان جزء جزء", "امتحان تجريبي كامل كل أسبوعين"], family: ["مسار A1 كل يوم", "تدريب امتحان A1", "خطوات لم الشمل"], study: ["مسار التعلم كل يوم", "قراءة واستماع أطول", "تدريب امتحان B1/B2"], fun: ["مسار التعلم كل يوم", "كلماتي ومراجعتها", "مسلسلات وكارتون بأسئلة"] } },
    en: { hi: (n) => `Welcome, ${n}! 👋`, q1: "Why are you learning German?", q1x: "Pick your goal and we set up your start around it. You can change it later in your account.",
      goals: { work: ["💼", "Work in Germany", "Job German + steps to move and work"], care: ["🩺", "Nursing / Ausbildung", "Job language + the Ausbildung route"], exam: ["🎯", "Goethe / telc exam", "Exam training + a full timed mock exam"],
        family: ["👨‍👩‍👧", "Family reunion / visa", "A1 for the visa + the reunion steps"], study: ["🎓", "Study in Germany", "Up to B1/B2 + exam training"], fun: ["✈️", "Travel & hobby", "Learning path + series and cartoons"] },
      q2: "Where do you stand now?", lv: [["beg", "🌱 Complete beginner", "We start at the very beginning of A1, step by step."], ["test", "🧭 Take the placement test", "55 minutes at most, a trainer reviews the result."], ["know", "✅ I know my level", "Go on at the level of your plan."]],
      tourT: "A quick tour", stops: [["home", "Home", "Every day here: your next step, homework and your next session."], ["learn", "Learning path", "The lessons in order. Press «Start» and do the step that is next."], ["gram", "Practice", "Grammar, reading, listening, words, writing and speaking – each on its own whenever you want."], ["prep", "Exam training", "Part by part like Goethe/telc, and a full timed mock exam."], ["msgs", "Your trainer", "Ask your trainer here at any time."], ["acct", "Your account", "Language, password, sign out – and this tour again."]],
      next: "Next", back: "Back", skip: "Skip", finish: "Let's start", step: (a, b) => `${a} of ${b}`, plan: "Your plan:", planX: { work: ["The learning path every day", "Job German", "The move-and-work guide"], care: ["The learning path every day", "Nursing and job German", "The Ausbildung route step by step"], exam: ["The learning path every day", "Exam training part by part", "A full mock exam every two weeks"], family: ["The A1 path every day", "A1 exam training", "The family reunion steps"], study: ["The learning path every day", "Longer reading and listening", "B1/B2 exam training"], fun: ["The learning path every day", "My words and their review", "Series and cartoons with questions"] } },
    de: { hi: (n) => `Willkommen, ${n}! 👋`, q1: "Warum lernst du Deutsch?", q1x: "Wähle dein Ziel – wir richten deinen Start danach aus. Du kannst es später im Konto ändern.",
      goals: { work: ["💼", "Arbeiten in Deutschland", "Deutsch für den Beruf + Schritte zu Umzug und Arbeit"], care: ["🩺", "Pflege / Ausbildung", "Berufssprache + der Weg zur Ausbildung"], exam: ["🎯", "Goethe- / telc-Prüfung", "Prüfungstraining + komplette Probeprüfung"],
        family: ["👨‍👩‍👧", "Familiennachzug / Visum", "A1 fürs Visum + die Schritte"], study: ["🎓", "Studium in Deutschland", "Bis B1/B2 + Prüfungstraining"], fun: ["✈️", "Reisen & Hobby", "Lernpfad + Serien und Cartoons"] },
      q2: "Wo stehst du gerade?", lv: [["beg", "🌱 Ganz am Anfang", "Wir starten ganz vorne bei A1, Schritt für Schritt."], ["test", "🧭 Einstufungstest machen", "Höchstens 55 Minuten, eine Trainerin prüft das Ergebnis."], ["know", "✅ Ich kenne mein Niveau", "Weiter auf dem Niveau deines Pakets."]],
      tourT: "Kurzer Rundgang", stops: [["home", "Start", "Jeden Tag hier: dein nächster Schritt, Hausaufgaben, nächste Session."], ["learn", "Lernpfad", "Die Lektionen der Reihe nach. «Start» drücken und den nächsten Schritt machen."], ["gram", "Üben", "Grammatik, Lesen, Hören, Wörter, Schreiben und Sprechen – jedes für sich, wann du willst."], ["prep", "Prüfungstraining", "Teil für Teil wie Goethe/telc und eine komplette Probeprüfung mit Zeit."], ["msgs", "Deine Trainerin", "Frag deine Trainerin hier jederzeit."], ["acct", "Dein Konto", "Sprache, Passwort, Abmelden – und dieser Rundgang noch einmal."]],
      next: "Weiter", back: "Zurück", skip: "Überspringen", finish: "Los geht's", step: (a, b) => `${a} von ${b}`, plan: "Dein Plan:", planX: { work: ["Jeden Tag der Lernpfad", "Deutsch für den Beruf", "Leitfaden Umzug und Arbeit"], care: ["Jeden Tag der Lernpfad", "Pflege- und Berufsdeutsch", "Der Weg zur Ausbildung"], exam: ["Jeden Tag der Lernpfad", "Prüfungstraining Teil für Teil", "Alle zwei Wochen eine Probeprüfung"], family: ["Jeden Tag der A1-Pfad", "A1-Prüfungstraining", "Die Schritte zum Familiennachzug"], study: ["Jeden Tag der Lernpfad", "Längeres Lesen und Hören", "B1/B2-Prüfungstraining"], fun: ["Jeden Tag der Lernpfad", "Meine Wörter wiederholen", "Serien und Cartoons mit Fragen"] } },
  }[lang] || null;
  if (!T) return false;
  // the first page for each goal (only pages that exist in the menu of this account; else the learning path / home)
  const FIRST = { work: "beruf", care: "beruf", exam: "prep", family: "germany", study: "learn", fun: "learn" };
  const has = (v) => !!document.querySelector(`#nav button[data-v="${v}"]`);
  const st = { goal: (() => { try { return localStorage.getItem(GKEY) || ""; } catch { return ""; } })(), lv: "" };
  const css = `#welc{position:fixed;inset:0;z-index:2000;background:rgba(11,18,34,.62);display:grid;place-items:center;padding:14px}
    #welc .wbox{background:#fff;border-radius:18px;max-width:640px;width:100%;max-height:92vh;overflow:auto;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
    #welc .wg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:14px 0}
    #welc .wo{display:block;text-align:start;border:2px solid #E5E7EB;border-radius:14px;padding:12px;background:#fff;cursor:pointer;font:inherit;min-height:44px}
    #welc .wo[aria-pressed="true"]{border-color:var(--gold,#F5B700);background:#FFFBEA}#welc .wo b{display:block;font-size:16px}#welc .wo small{color:#6B7280}
    #welc .wf{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:10px}#welc .dots i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#E5E7EB;margin:0 3px}#welc .dots i.on{background:var(--gold,#F5B700)}
    .wspot{position:relative;z-index:2001;box-shadow:0 0 0 4px #F5B700,0 0 0 9999px rgba(11,18,34,.55)!important;border-radius:10px}
    #wtip{position:fixed;z-index:2002;background:#fff;border-radius:14px;padding:14px;max-width:320px;box-shadow:0 14px 40px rgba(0,0,0,.35)}`;
  let box = null;
  const close = (to) => { try { localStorage.setItem(KEY, "1"); if (st.goal) localStorage.setItem(GKEY, st.goal); } catch {} document.querySelectorAll(".wspot").forEach((e) => e.classList.remove("wspot")); const t = document.getElementById("wtip"); if (t) t.remove(); if (box) box.remove(); box = null; if (done) done(st); if (to) go(to); };
  const frame = (n, html, foot) => { if (!box) { box = document.createElement("div"); box.id = "welc"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.innerHTML = `<style>${css}</style><div class="wbox"></div>`; document.body.appendChild(box); }
    box.querySelector(".wbox").innerHTML = `<div class="small muted" style="display:flex;justify-content:space-between"><span class="dots">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")} ${T.step(n, 3)}</span><button type="button" class="btn soft sm" data-wskip>${T.skip}</button></div>${html}<div class="wf">${foot}</div>`;
    box.querySelector("[data-wskip]").onclick = () => close(); };
  const step1 = () => {
    frame(1, `<h2 style="margin:10px 0 4px">${T.hi(esc((ME.user.first_name || ME.user.name || "").split(" ")[0]))}</h2><h3 style="margin:6px 0">${T.q1}</h3><p class="muted" style="margin:0">${T.q1x}</p>
      <div class="wg">${Object.entries(T.goals).map(([k, [ic, n, x]]) => `<button type="button" class="wo" data-wg="${k}" aria-pressed="${st.goal === k}"><b>${ic} ${n}</b><small>${x}</small></button>`).join("")}</div>`,
      `<span></span><button type="button" class="btn gold" data-wn ${st.goal ? "" : "disabled"}>${T.next} →</button>`);
    box.querySelectorAll("[data-wg]").forEach((b) => (b.onclick = () => { st.goal = b.dataset.wg; box.querySelectorAll("[data-wg]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); box.querySelector("[data-wn]").disabled = false; }));
    box.querySelector("[data-wn]").onclick = step2;
  };
  const step2 = () => {
    frame(2, `<h3 style="margin:12px 0 4px">${T.q2}</h3><div class="wg">${T.lv.map(([k, n, x]) => `<button type="button" class="wo" data-wl="${k}" aria-pressed="${st.lv === k}"><b>${n}</b><small>${x}</small></button>`).join("")}</div>
      <div class="card" style="margin:0;background:#F8FAFC"><b>${T.plan}</b><ol style="margin:6px 0 0;padding-inline-start:20px">${(T.planX[st.goal] || T.planX.fun).map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>`,
      `<button type="button" class="btn soft" data-wb>← ${T.back}</button><button type="button" class="btn gold" data-wn ${st.lv ? "" : "disabled"}>${T.next} →</button>`);
    box.querySelectorAll("[data-wl]").forEach((b) => (b.onclick = () => { st.lv = b.dataset.wl; box.querySelectorAll("[data-wl]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); box.querySelector("[data-wn]").disabled = false; }));
    box.querySelector("[data-wb]").onclick = step1;
    box.querySelector("[data-wn]").onclick = () => { if (st.lv === "test") { close(); location.href = "/test/"; return; } tour(0); };
  };
  // the tour: each stop lights up the real menu item and explains it (stops that are not in this account's menu are left out)
  const stops = T.stops.filter(([v]) => has(v));
  const tour = (i) => {
    if (box) { box.remove(); box = null; } document.querySelectorAll(".wspot").forEach((e) => e.classList.remove("wspot")); let tip = document.getElementById("wtip");
    if (i >= stops.length) { const to = FIRST[st.goal]; return close(st.lv === "beg" ? "learn" : to && has(to) ? to : "learn"); }
    const [v, n, x] = stops[i], el = document.querySelector(`#nav button[data-v="${v}"]`); el.scrollIntoView({ block: "nearest", inline: "center" }); el.classList.add("wspot");
    if (!tip) { tip = document.createElement("div"); tip.id = "wtip"; tip.setAttribute("role", "dialog"); document.body.appendChild(tip); }
    tip.innerHTML = `<style>${css}</style><div class="small muted">${T.tourT} · ${T.step(i + 1, stops.length)}</div><h3 style="margin:6px 0">${esc(n)}</h3><p style="margin:0 0 10px">${esc(x)}</p><div style="display:flex;gap:8px;justify-content:space-between">${i ? `<button type="button" class="btn soft sm" data-tb>← ${T.back}</button>` : `<button type="button" class="btn soft sm" data-ts>${T.skip}</button>`}<button type="button" class="btn gold sm" data-tn>${i === stops.length - 1 ? T.finish : T.next} →</button></div>`;
    const r = el.getBoundingClientRect(), W = Math.min(320, innerWidth - 24), below = r.bottom + 12 + 170 < innerHeight;
    tip.style.width = W + "px"; tip.style.left = Math.max(12, Math.min(innerWidth - W - 12, innerWidth > 900 ? r.right + 14 : r.left)) + "px"; tip.style.top = (innerWidth > 900 ? Math.max(12, Math.min(innerHeight - 200, r.top)) : below ? r.bottom + 12 : Math.max(12, r.top - 190)) + "px";
    tip.querySelector("[data-tn]").onclick = () => tour(i + 1); const bb = tip.querySelector("[data-tb]"); if (bb) bb.onclick = () => tour(i - 1); const sb = tip.querySelector("[data-ts]"); if (sb) sb.onclick = () => close(); tip.querySelector("[data-tn]").focus();
  };
  return { show: () => step1(), seen: () => { try { return !!localStorage.getItem(KEY); } catch { return true; } }, goal: () => st.goal };
};
