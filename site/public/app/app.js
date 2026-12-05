// dabei Deutsch – student dashboard (ar / en / de)
(async () => {
  const { $, $$, esc, icon, post, lang, wa, L, fmt } = DD;
  const X = {
    ar: { tipsT: "نصايح مننا (مش شروط رسمية)", photo: "صورة", toBeruf: "اتمرّن على كلام المهنة", stepsN: (n, d) => `${d}/${n} خطوة خلصت`, wordsT: "كلماتي", wordsX: (t, d, l) => `${t} كلمة محفوظة · ${l} اتحفظت · <b>${d}</b> عليك تراجعها النهارده`, wordsNone: "احفظ الكلمات اللي عايز تحفظها في الكتب (☆ في تبويب الكلمات) – وهنا هتلاقي مراجعتها في الوقت المناسب.", wordsGo: "راجع دلوقتي", germany: "ألمانيا خطوة بخطوة", watch: "اتفرّج واتعلّم", cont: "كمّل من مكانك", contGo: "كمّل", contNone: "افتح أي كتاب وابدأ – وهنا هيظهرلك آخر فصل وقفت عنده.", chap: "فصل", doneCh: (n) => `${n} فصل خلصان`, kompass: "بوصلة القواعد", kompassX: "كل قواعد المستوى بترتيب الامتحان، بالإنجليزي أو العربي أو الألماني، مع فيديوهات مدرسين ألمان، ومربوطة بفصول كتبك.", gv: "فيديوهات القواعد مع مدرسين ألمان", gvX: "لكل قاعدة فيديو من مدرس لغته الأم ألماني. بيشتغل هنا بالترجمة الألماني. في الكتب كمان تقدر تبطّأ وتكرّر جملة وتسجّل صوتك وتقارنه.", deX: "رحلتك كلها على 3 مراحل: قبل السفر، وبعد الوصول، والمستقبل (الإقامة الدايمة والجنسية). في كل خطوة الكلمات والحوارات وقائمة مهام، ولينكات للمصادر الرسمية، ونصايحنا متعلّمة لوحدها.", reviewed: "آخر مراجعة", words: "كلمات مهمة", dialog: "حوار تتمرّن عليه", checklist: "قائمة المهام", official: "مصادر رسمية", note: "المعلومات دي للتوجيه بس وبتتغيّر؛ المرجع الرسمي هو السفارة والهيئات الألمانية.", practise: "اتمرّن على الحوار ده مع الترينر في سيشن الكلام.", watchX: "مصادر رسمية ومجانية تتفرّج عليها حسب مستواك. افتحها على موقعها الأصلي.", open: "افتح", home: "الرئيسية", hw: "الواجبات", exam: "امتحان المستوى", sess: "سيشن الكلام", msgs: "الترينر", files: "ملفات PDF", certs: "شهاداتي", rank: "الترتيب", acct: "حسابي", out: "خروج", books: "افتح كتبي",
      hi: (n) => `أهلاً ${n}`, level: "مستواك الحالي", pts: "نقطك", streak: "أيام متتالية", rankM: "ترتيبك الشهر ده", next: "السيشن الجاية", none: "مفيش", progress: "تقدّم المستوى", hwDone: (a, b) => `${a} من ${b} واجبات`,
      key: "كود كتبك", keyHow: "زرار «افتح الكتب» بيدخّلك على طول من غير كود. الكود ده محتاجه بس لو فتحت موقع الكتب من برّه حسابك (حد أقصى 3 أجهزة).", openBooks: "افتح الكتب", copy: "نسخ", copied: "اتنسخ ✓",
      pending: "حسابك اتعمل ✓ ومستني التفعيل", pendingX: "أول ما تشترك، فريقنا بيفعّل حسابك ويفتحلك كتبك وواجباتك وترينرك. لو لسه ما اشتركتش، اختار باقتك أو كلمنا.", buy: "اشترك على واتساب", seePk: "شوف الباقات", test: "اعمل اختبار المستوى",
      due: "التسليم", status: { open: "مطلوب", late: "متأخر", submitted: "اتسلّم – مستني الترينر", reviewed: "اتصحح ✓" }, write: "اكتب إجابتك بالألماني…", rec: "سجّل", stop: "⏹ وقف", again: "سجّل تاني", send: "سلّم واطلب التصحيح", sending: "بيتصحح…", resend: "سلّم تاني", trainerSays: "تصحيح الترينر", grade: "الدرجة", gotPts: (n) => `+${n} نقطة `,
      lateWarn: (n) => `عندك ${n} واجب متأخر. خلّصهم عشان تقدر تدخل امتحان المستوى.`,
      exLocked: (n) => `🔒 الامتحان هيتفتح لما تخلّص كل واجبات المستوى (فاضل ${n}).`, exWait: (h) => `⏳ تقدر تعيد الامتحان بعد ${h} ساعة. راجع النقط اللي محتاجها مع الترينر.`, exPassed: "✓ نجحت في امتحان المستوى ده! شهادتك في «شهاداتي».", exPending: "امتحانك اتسلّم. الترينر بيصحح الكتابة والكلام، والنتيجة هتوصلك في الرسايل وهنا.", recFail: "التسجيل مترفعش. اتأكد من النت ودوس «سلّم» تاني (إجاباتك لسه موجودة).", exReady: "جاهز؟ الامتحان بنفس نظام جوته وtelc: قواعد، قراءة، استماع (مرتين بس)، كتابة، وكلام. النجاح من 60%.", exStart: "ابدأ الامتحان", exSubmit: "سلّم الامتحان", exGrading: "بنصحح الامتحان…",
      passed: "مبروك! نجحت", failed: "المرة الجاية هتعدّي", score: "الدرجة", viewCert: "شوف الشهادة", play: "▶ اسمع", left2: "مرتين", left1: "مرة واحدة", left0: "خلصت",
      sessTitle: "سيشن الكلام الأسبوعية", sessUsed: (a, b) => `استخدمت ${a} من ${b} سيشن`, book: "احجز", cancel: "إلغاء", mine: "سيشنز محجوزة", openS: "مواعيد متاحة", join: "ادخل السيشن", attended: "حضرت ✓", seats: (n) => `${n} أماكن`,
      msgPh: "اكتب رسالتك للترينر…", sendM: "ابعت", noMsgs: "ابدأ المحادثة مع الترينر. بيرد عادة خلال يوم.", wTrainer: "كلّم الترينر على واتساب",
      noFiles: "الملفات هتظهر هنا أول ما تتضاف لمستواك.", dl: "تحميل", dlLeft: (n) => `${n} تحميل متبقي`, noCerts: "شهاداتك هتظهر هنا: شهادة اختبار المستوى بعد ما الترينر يعتمدها، وشهادة كل مستوى بعد ما تنجح في امتحانه.", verify: "رابط التحقق", printC: "اطبع / PDF",
      pl: "نتيجة الاختبار", plNone: "لسه ما عملتش اختبار المستوى. اعمله دلوقتي (حوالي 40 دقيقة) عشان نعرف تبدأ منين، وخد فصل مجاني 24 ساعة.", plStart: "ابدأ اختبار المستوى", plSkip: "بعدين", plPending: "⏳ نتيجتك عند الترينر المعتمد بيراجعها (تسجيلك وكتابتك). هتوصلك هنا وعلى واتساب خلال 24 ساعة.", plLevel: "مستواك المعتمد", plFrom: "تبدأ من", plPts: "النقط", plTotal: "المجموع", plNote: "ملاحظة الترينر", plCert: "شهادة اختبار المستوى",
      cpT: "كمّل بياناتك", cpX: "البيانات دي هتتكتب على شهاداتك بالظبط، ومحتاجينها عشان نتواصل معاك.", first: "الاسم الأول", last: "اسم العائلة", country: "الدولة", city: "المدينة", bdate: "تاريخ الميلاد", bplace: "مكان الميلاد", cpSave: "حفظ ومتابعة",
      lbTitle: "أبطال الشهر", lbX: "النقط: واجب 10 + 5 لو في ميعاده · سيشن 10 · امتحان 50 · واجب ممتاز 10.", phone: "رقم الموبايل", newPw: "باسورد جديد (اختياري)", save: "حفظ", saved: "اتحفظ ✓", ui: "لغة الموقع" },
    en: { tipsT: "Our tips (not official requirements)", photo: "Photo", toBeruf: "Practise the language of your job", stepsN: (n, d) => `${d}/${n} steps done`, wordsT: "My words", wordsX: (t, d, l) => `${t} saved words · ${l} learned · <b>${d}</b> due today`, wordsNone: "Save the words you want to learn in the books (☆ in the Words tab) – your reviews show up here at the right time.", wordsGo: "Review now", germany: "Germany step by step", watch: "Watch & learn", cont: "Continue where you left off", contGo: "Continue", contNone: "Open any book and start – your last chapter will show up here.", chap: "Chapter", doneCh: (n) => `${n} chapters done`, kompass: "Grammar Compass", kompassX: "All the grammar of your level in exam order, in English, Arabic or German, with videos by native German teachers, linked to the chapters of your books.", gv: "Grammar videos by native German teachers", gvX: "A video for every grammar topic, by a teacher whose mother tongue is German. It plays here with German subtitles. In the books you can also slow it down, repeat a sentence, record yourself and compare.", deX: "Your whole journey in 3 phases: before you travel, after you arrive, and the long term (permanent residence and citizenship). Every step has the words, dialogues, a checklist and links to the official sources; our own tips are marked separately.", reviewed: "Last reviewed", words: "Key words", dialog: "Practice dialogue", checklist: "Checklist", official: "Official sources", note: "This information is for orientation only and changes; the embassy and German authorities are the official source.", practise: "Practise this dialogue with your trainer in a speaking session.", watchX: "Official, free sources to watch at your level. They open on their own websites.", open: "Open", home: "Home", hw: "Homework", exam: "Level exam", sess: "Speaking sessions", msgs: "Trainer", files: "PDF files", certs: "Certificates", rank: "Leaderboard", acct: "Account", out: "Log out", books: "Open my books",
      hi: (n) => `Hi ${n}`, level: "Current level", pts: "Points", streak: "Day streak", rankM: "Your rank this month", next: "Next session", none: "None", progress: "Level progress", hwDone: (a, b) => `${a} of ${b} homework done`,
      key: "Your book key", keyHow: "The «Open books» button signs you in directly, no key needed. You only need this key if you open the book site outside your account (up to 3 devices).", openBooks: "Open books", copy: "Copy", copied: "Copied ✓",
      pending: "Your account is created ✓ and waiting for activation", pendingX: "As soon as you subscribe, our team activates your books, homework and trainer. Not subscribed yet? Pick a package or message us.", buy: "Subscribe on WhatsApp", seePk: "See packages", test: "Take the placement test",
      due: "Due", status: { open: "To do", late: "Late", submitted: "Submitted – awaiting trainer", reviewed: "Reviewed ✓" }, write: "Write your answer in German…", rec: "Record", stop: "⏹ Stop", again: "Record again", send: "Submit & get feedback", sending: "Correcting…", resend: "Submit again", trainerSays: "Trainer feedback", grade: "Grade", gotPts: (n) => `+${n} points `,
      lateWarn: (n) => `You have ${n} late homework. Finish it to unlock the level exam.`,
      exLocked: (n) => `🔒 The exam unlocks when all homework for this level is done (${n} left).`, exWait: (h) => `⏳ You can retake the exam in ${h} hours. Review with your trainer first.`, exPassed: "✓ You passed this level! Your certificate is under “Certificates”.", exPending: "Your exam was handed in. Your trainer is marking the writing and speaking; the result will appear here and in your messages.", recFail: "The recording did not upload. Check your connection and press submit again (your answers are kept).", exReady: "Ready? Goethe/telc format: grammar, reading, listening (twice only), writing and speaking. Pass mark 60%.", exStart: "Start the exam", exSubmit: "Submit exam", exGrading: "Grading your exam…",
      passed: "Congratulations – you passed!", failed: "You'll make it next time", score: "Score", viewCert: "View certificate", play: "▶ Play", left2: "2 plays", left1: "1 play", left0: "done",
      sessTitle: "Weekly speaking sessions", sessUsed: (a, b) => `Used ${a} of ${b} sessions`, book: "Book", cancel: "Cancel", mine: "Booked sessions", openS: "Available times", join: "Join session", attended: "Attended ✓", seats: (n) => `${n} seats`,
      msgPh: "Write to your trainer…", sendM: "Send", noMsgs: "Start the conversation – your trainer usually replies within a day.", wTrainer: "WhatsApp your trainer",
      noFiles: "Files appear here once they are added for your level.", dl: "Download", dlLeft: (n) => `${n} downloads left`, noCerts: "Your certificates appear here: the placement certificate once your trainer approves it, and a certificate for each level after you pass its exam.", verify: "Verification link", printC: "Print / PDF",
      pl: "Placement result", plNone: "You haven't taken the placement test yet. Take it now (about 40 min) to know where to start – and get a free chapter for 24 hours.", plStart: "Start the placement test", plSkip: "Later", plPending: "⏳ A certified trainer is reviewing your result (recording and writing). It will appear here and on WhatsApp within 24 hours.", plLevel: "Certified level", plFrom: "Start with", plPts: "Points", plTotal: "Total", plNote: "Trainer note", plCert: "Placement certificate",
      cpT: "Complete your profile", cpX: "These details are printed on your certificates exactly as entered, and we need them to contact you.", first: "First name", last: "Last name", country: "Country", city: "City", bdate: "Date of birth", bplace: "Place of birth", cpSave: "Save & continue",
      lbTitle: "Champions of the month", lbX: "Points: homework 10 + 5 on time · session 10 · exam 50 · excellent homework 10.", phone: "Mobile number", newPw: "New password (optional)", save: "Save", saved: "Saved ✓", ui: "Site language" },
    de: { tipsT: "Unsere Tipps (keine offiziellen Vorgaben)", photo: "Foto", toBeruf: "Sprache für deinen Beruf üben", stepsN: (n, d) => `${d}/${n} Schritte erledigt`, wordsT: "Meine Wörter", wordsX: (t, d, l) => `${t} gemerkte Wörter · ${l} gelernt · <b>${d}</b> heute fällig`, wordsNone: "Merke dir Wörter in den Büchern (☆ im Tab Wortschatz) – die Wiederholung erscheint hier zur richtigen Zeit.", wordsGo: "Jetzt wiederholen", germany: "Deutschland Schritt für Schritt", watch: "Schauen & lernen", cont: "Weiterlernen", contGo: "Weiter", contNone: "Öffne ein Buch und fang an – hier erscheint dann dein letztes Kapitel.", chap: "Kapitel", doneCh: (n) => `${n} Kapitel fertig`, kompass: "Grammatik-Kompass", kompassX: "Die ganze Grammatik deines Niveaus in Prüfungsreihenfolge, auf Englisch, Arabisch oder Deutsch, mit Videos von deutschen Lehrkräften, verknüpft mit deinen Kapiteln.", gv: "Grammatik-Videos von deutschen Lehrkräften", gvX: "Zu jedem Grammatikthema ein Video von einer Lehrkraft mit Deutsch als Muttersprache. Es läuft hier mit deutschen Untertiteln. In den Büchern kannst du es auch langsamer stellen, einen Satz wiederholen, dich aufnehmen und vergleichen.", deX: "Dein ganzer Weg in 3 Phasen: vor der Reise, nach der Ankunft und die Zukunft (Niederlassungserlaubnis und Einbürgerung). Jeder Schritt mit Wörtern, Dialogen, Checkliste und Links zu den offiziellen Quellen; unsere Tipps sind extra markiert.", reviewed: "Zuletzt geprüft", words: "Wichtige Wörter", dialog: "Übungsdialog", checklist: "Checkliste", official: "Offizielle Quellen", note: "Diese Informationen dienen nur zur Orientierung und ändern sich; verbindlich sind die Botschaft und die deutschen Behörden.", practise: "Übe diesen Dialog mit deinem Trainer in einer Sprechstunde.", watchX: "Offizielle, kostenlose Quellen für dein Niveau. Sie öffnen sich auf ihrer eigenen Website.", open: "Öffnen", home: "Start", hw: "Hausaufgaben", exam: "Niveau-Prüfung", sess: "Sprechstunden", msgs: "Trainer", files: "PDF-Dateien", certs: "Zertifikate", rank: "Rangliste", acct: "Konto", out: "Abmelden", books: "Meine Bücher",
      hi: (n) => `Hallo ${n}`, level: "Aktuelles Niveau", pts: "Punkte", streak: "Tage in Folge", rankM: "Dein Rang diesen Monat", next: "Nächste Sitzung", none: "Keine", progress: "Fortschritt im Niveau", hwDone: (a, b) => `${a} von ${b} Hausaufgaben`,
      key: "Dein Bücher-Schlüssel", keyHow: "Der Button «Bücher öffnen» meldet dich direkt an, ohne Schlüssel. Den Schlüssel brauchst du nur, wenn du die Bücherseite außerhalb deines Kontos öffnest (bis zu 3 Geräte).", openBooks: "Bücher öffnen", copy: "Kopieren", copied: "Kopiert ✓",
      pending: "Konto erstellt ✓ – wartet auf Freischaltung", pendingX: "Sobald du gebucht hast, schaltet unser Team Bücher, Hausaufgaben und Trainer frei. Noch nicht gebucht? Paket wählen oder schreib uns.", buy: "Per WhatsApp buchen", seePk: "Pakete ansehen", test: "Einstufungstest machen",
      due: "Abgabe", status: { open: "Offen", late: "Verspätet", submitted: "Abgegeben – Trainer prüft", reviewed: "Korrigiert ✓" }, write: "Schreib deine Antwort auf Deutsch…", rec: "Aufnehmen", stop: "⏹ Stopp", again: "Neu aufnehmen", send: "Abgeben & Feedback", sending: "Wird korrigiert…", resend: "Erneut abgeben", trainerSays: "Feedback vom Trainer", grade: "Note", gotPts: (n) => `+${n} Punkte `,
      lateWarn: (n) => `${n} Hausaufgaben sind überfällig. Erledige sie, um die Prüfung freizuschalten.`,
      exLocked: (n) => `🔒 Die Prüfung wird freigeschaltet, wenn alle Hausaufgaben erledigt sind (noch ${n}).`, exWait: (h) => `⏳ Wiederholung in ${h} Stunden möglich. Übe vorher mit deinem Trainer.`, exPassed: "✓ Bestanden! Dein Zertifikat findest du unter „Zertifikate“.", exPending: "Deine Prüfung ist abgegeben. Dein Trainer korrigiert Schreiben und Sprechen; das Ergebnis erscheint hier und in deinen Nachrichten.", recFail: "Die Aufnahme wurde nicht hochgeladen. Prüfe deine Verbindung und gib noch einmal ab (deine Antworten bleiben).", exReady: "Bereit? Format wie Goethe/telc: Grammatik, Lesen, Hören (nur zweimal), Schreiben, Sprechen. Bestehensgrenze 60 %.", exStart: "Prüfung starten", exSubmit: "Prüfung abgeben", exGrading: "Prüfung wird bewertet…",
      passed: "Glückwunsch – bestanden!", failed: "Beim nächsten Mal klappt's", score: "Ergebnis", viewCert: "Zertifikat ansehen", play: "▶ Abspielen", left2: "2×", left1: "1×", left0: "fertig",
      sessTitle: "Wöchentliche Sprechstunden", sessUsed: (a, b) => `${a} von ${b} Sitzungen genutzt`, book: "Buchen", cancel: "Absagen", mine: "Gebuchte Sitzungen", openS: "Freie Termine", join: "Teilnehmen", attended: "Teilgenommen ✓", seats: (n) => `${n} Plätze`,
      msgPh: "Nachricht an deinen Trainer…", sendM: "Senden", noMsgs: "Starte das Gespräch – meist antwortet dein Trainer innerhalb eines Tages.", wTrainer: "Trainer per WhatsApp",
      noFiles: "Dateien erscheinen hier, sobald sie für dein Niveau hochgeladen sind.", dl: "Herunterladen", dlLeft: (n) => `noch ${n} Downloads`, noCerts: "Hier erscheinen deine Zertifikate: das Einstufungszertifikat nach der Freigabe durch die Trainerin und ein Zertifikat für jedes bestandene Niveau.", verify: "Prüf-Link", printC: "Drucken / PDF",
      pl: "Einstufung", plNone: "Du hast den Einstufungstest noch nicht gemacht. Jetzt starten (ca. 40 Min.) – und ein Gratis-Kapitel für 24 Stunden erhalten.", plStart: "Einstufungstest starten", plSkip: "Später", plPending: "⏳ Eine zertifizierte Trainerin prüft dein Ergebnis (Aufnahme und Text). Es erscheint hier und per WhatsApp innerhalb von 24 Stunden.", plLevel: "Bestätigtes Niveau", plFrom: "Start mit", plPts: "Punkte", plTotal: "Gesamt", plNote: "Hinweis der Trainerin", plCert: "Einstufungszertifikat",
      cpT: "Profil vervollständigen", cpX: "Diese Angaben stehen genau so auf deinen Zertifikaten, und wir brauchen sie für den Kontakt.", first: "Vorname", last: "Nachname", country: "Land", city: "Stadt", bdate: "Geburtsdatum", bplace: "Geburtsort", cpSave: "Speichern & weiter",
      lbTitle: "Champions des Monats", lbX: "Punkte: Hausaufgabe 10 + 5 pünktlich · Sitzung 10 · Prüfung 50 · sehr gute Hausaufgabe 10.", phone: "Handynummer", newPw: "Neues Passwort (optional)", save: "Speichern", saved: "Gespeichert ✓", ui: "Sprache" },
  }[lang];
  const TRX = {"ar": ["الفصل المجاني A1.2 مستنيك", "24 ساعة كاملة تجرب فيها كل حاجة: فيديوهات بتفريغ متزامن، شادوينج بصوتك، واجب بيتصحح فورًا، وإجابات سريعة لأسئلتك. الوقت بيبدأ أول ما تفتحه.", "افتح الفصل المجاني", "⏳ الفصل المجاني مفتوح دلوقتي", "باقيلك", "كمّل الفصل", "انتهت التجربة المجانية", "عجبك؟ اشترك وكمّل الكورس كله مع ترينر وسيشنز كلام."], "en": ["Your free A1.2 chapter is waiting", "24 full hours to try everything: videos with synced transcript, shadowing with your voice, homework with instant feedback and quick answers to your questions. The clock starts when you open it.", "Open the free chapter", "⏳ Your free chapter is open", "Time left", "Continue the chapter", "Free trial ended", "Liked it? Subscribe and continue the whole course with a trainer and speaking sessions."], "de": ["Dein Gratis-Kapitel A1.2 wartet", "24 Stunden alles testen: Videos mit synchronem Transkript, Shadowing mit deiner Stimme, Hausaufgabe mit Sofortkorrektur und schnelle Antworten auf deine Fragen. Die Zeit startet beim ersten Öffnen.", "Gratis-Kapitel öffnen", "⏳ Dein Gratis-Kapitel ist offen", "Noch", "Weiterlernen", "Gratis-Test beendet", "Gefallen? Abonniere und lerne den ganzen Kurs mit Trainer und Sprechstunden."]}[lang];
  const trialCard = () => { const u = ME.trial, n = Date.now();
    if (u && u <= n) return `<div class="card" style="margin-bottom:14px;background:#F6F7FB"><h3 class="mt0">${TRX[6]}</h3><p class="muted" style="margin-bottom:0">${TRX[7]}</p></div>`;
    const left = u ? Math.max(1, Math.round((u - n) / 36e5)) : 0;
    return `<div class="card" style="margin-bottom:14px;border:2px solid var(--gold);background:linear-gradient(135deg,#FFF9E6,#fff)"><h3 class="mt0">${u ? TRX[3] : TRX[0]}</h3><p class="muted">${u ? `${TRX[4]}: <b class="de">${left}h</b>` : TRX[1]}</p><a class="btn gold" href="/trial/">${icon("player-play")} ${u ? TRX[5] : TRX[2]}</a></div>`; };
  const loc = lang === "ar" ? "ar-EG" : lang === "de" ? "de-DE" : "en-GB";
  const dt = (s, o = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) => new Date(s).toLocaleString(loc, { timeZone: "Africa/Cairo", ...o });
  const api = (p) => fetch(p).then((r) => (r.status === 401 ? (location.replace("/account/"), {}) : r.json())).catch((e) => { throw new Error(lang === "ar" ? "مفيش اتصال، جرّب تاني." : lang === "de" ? "Keine Verbindung, bitte erneut versuchen." : "No connection, please try again."); });
  let ME = await api("/api/me").catch(() => ({}));
  if (!ME.ok) return location.replace("/account/");
  const C = await DD.config();
  const BOOKS = (C.links && C.links.books) || "https://books.dabeideutsch.com/";
  // a subscriber opens the books with one click (signed link, no key typing); others go to the books site itself
  const BOOKS_GO = ME.user.lic_key ? "/api/me/books" : BOOKS;
  // WhatsApp text when the student has not picked a package yet: ask sales to recommend one (level only from the trainer-approved result)
  const VX = {"ar": ["📧 أكّد إيميلك", "بعتنالك لينك تأكيد على {e}. التأكيد بيخليك تقدر تسترجع الباسورد لوحدك لو نسيته.", "ابعت اللينك تاني", "اتبعت ✓ شوف الإيميل (والـ Spam).", "إيميلك اتأكد ✓"], "en": ["📧 Confirm your email", "We sent a confirmation link to {e}. Confirming lets you reset your password yourself if you forget it.", "Send the link again", "Sent ✓ Check your inbox (and spam).", "Your email is confirmed ✓"], "de": ["📧 Bestätige deine E-Mail", "Wir haben einen Bestätigungslink an {e} geschickt. Damit kannst du dein Passwort selbst zurücksetzen.", "Link nochmal senden", "Gesendet ✓ Schau in dein Postfach (und Spam).", "Deine E-Mail ist bestätigt ✓"]}[lang];
  const emailCard = () => (C.mail && ME.user.email && !ME.user.email_verified) ? `<div class="card" style="margin-bottom:14px;border-color:#C9D3F0;background:#F4F6FD"><h3 class="mt0">${VX[0]}</h3><p class="muted">${esc(VX[1]).replace("{e}", `<b class="de" style="overflow-wrap:anywhere">${esc(ME.user.email)}</b>`)}</p><button class="btn soft sm" id="veR">${VX[2]}</button> <span class="small muted" id="veM"></span></div>` : "";
  document.addEventListener("click", async (e) => { if (e.target.id !== "veR") return; e.target.disabled = true; const r = await post("/api/me/verify-email", {}); $("#veM").textContent = r.ok ? VX[3] : (r.error || "…"); });
  const subMsg = () => { const pl = ME.placement, lv = pl && pl.level ? pl.level + (pl.final && pl.final.start ? " · " + pl.final.start : "") : "";
    return { ar: `أهلاً، أنا ${ME.user.name} وعايز أشترك في dabei Deutsch.${lv ? ` نتيجة اختبار المستوى: ${lv}.` : ""} ممكن ترشحلي الباقة المناسبة وطرق الدفع؟`,
      en: `Hi, I'm ${ME.user.name} and I'd like to subscribe to dabei Deutsch.${lv ? ` My placement result: ${lv}.` : ""} Could you recommend the right package and payment options?`,
      de: `Hallo, ich bin ${ME.user.name} und möchte bei dabei Deutsch starten.${lv ? ` Mein Einstufungsergebnis: ${lv}.` : ""} Welches Paket passt zu mir und wie kann ich zahlen?` }[lang]; };
  const active = ME.user.status === "active" && ME.enrollment;
  // the learning sections are for subscribers (the server refuses their content to everyone else, see _worker.js)
  const canLearn = !!active || ME.user.role === "preview";
  const LOCKED = ["learn", "gram", "read", "hear", "words", "write", "speak", "watch", "fun", "prep", "beruf"];
  const SX = { ar: { shop: "الكتب والأسعار", after: "بعد الاشتراك", lockT: "القسم ده بيتفتح بعد الاشتراك", lockX: "اشترك في باقة وفريقنا هيفعّل حسابك، وساعتها كل الأقسام بتتفتح.", pk: "الباقات", inst: "بدل", pick: "اشترك في الباقة دي", free: "جرّب الفصل المجاني", pdfT: "كتب PDF", pdfX: "كتبنا بصيغة PDF تتحمّل وتذاكر منها في أي مكان.", book: "الكتاب الواحد", bundles: "باقات الكتب", save: "وفّر", add: "أضف للسلة", inCart: "في السلة ✓", own: "عندك ✓", cart: "السلة", toShop: "كمّل الطلب في المتجر", empty: "السلة فاضية", books: "كتب", soon: "قريبًا" },
    en: { shop: "Books & prices", after: "After subscribing", lockT: "This section opens once you subscribe", lockX: "Pick a package and our team activates your account – then every section opens.", pk: "Packages", inst: "instead of", pick: "Subscribe to this package", free: "Try the free chapter", pdfT: "PDF books", pdfX: "Our books as PDF to download and study anywhere.", book: "One book", bundles: "Book bundles", save: "Save", add: "Add to cart", inCart: "In cart ✓", own: "Owned ✓", cart: "Cart", toShop: "Check out in the shop", empty: "Your cart is empty", books: "books", soon: "Soon" },
    de: { shop: "Bücher & Preise", after: "Nach der Buchung", lockT: "Dieser Bereich öffnet sich nach der Buchung", lockX: "Paket wählen – unser Team schaltet dein Konto frei, dann sind alle Bereiche offen.", pk: "Pakete", inst: "statt", pick: "Dieses Paket buchen", free: "Gratis-Kapitel testen", pdfT: "PDF-Bücher", pdfX: "Unsere Bücher als PDF zum Herunterladen.", book: "Ein Buch", bundles: "Bücherpakete", save: "Spare", add: "In den Warenkorb", inCart: "Im Warenkorb ✓", own: "Gekauft ✓", cart: "Warenkorb", toShop: "Im Shop bestellen", empty: "Warenkorb leer", books: "Bücher", soon: "Bald" } }[lang];
  const V = $("#view");
  // «عرض المنصة» from the admin panel: a hidden account subscribed to everything
  if (ME.user.role === "preview") {
    const cur = ME.enrollment && ME.enrollment.current_level;
    const W = document.createElement("div"); V.before(W); W.append(V);   // keep the page in its grid column
    W.insertAdjacentHTML("afterbegin", `<div class="card" id="pvBar" style="margin:16px clamp(14px,2vw,26px) 0;max-width:1098px;border:2px dashed var(--gold);background:#FFFBEA;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between">
      <span>👀 <b>وضع المعاينة</b>: إنت شايف المنصة زي طالب مشترك في كل المستويات والكتب. اللي بتعمله هنا مش بيظهر للترينرز ولا في الإحصائيات، ومفيش شهادات ولا حجز حقيقي.</span>
      <span style="display:flex;gap:8px;align-items:center"><label class="small">المستوى</label><select class="f small" id="pvLv" style="width:auto">${["A1", "A2", "B1", "B2"].map((l) => `<option${l === cur ? " selected" : ""}>${l}</option>`).join("")}</select><a class="btn navy sm" href="/admin/">↩ لوحة التحكم</a></span></div>`);
    $("#pvLv").onchange = async (e) => { e.target.disabled = true; const r = await post("/api/me/preview-level", { level: e.target.value }); if (r.ok) location.reload(); else { e.target.disabled = false; alert("المستوى متغيرش، جرّب تاني."); } };
  }
  // the learning area (learn.js): path, reading, writing, exam training, videos – static content, open to every student
  const DL = window.DDLearn({ V, lang, esc, icon, api, top: (t, x = "") => `<div class="topline"><h2>${t}</h2>${x}</div>`, booksTo: (to) => "/api/me/books?to=" + encodeURIComponent(to), C, level: ME.level || (ME.placement && ME.placement.level) || "" });
  const GL = { ar: ["اتعلّم", "الكورس", "أكتر"], en: ["Learn", "Course", "More"], de: ["Lernen", "Kurs", "Mehr"] }[lang];
  // tabs in three groups (a "-" entry starts a group): learning first, then the course with the trainer, then the rest
  const tabs = active ? [["-", GL[0]], ["home", "chart-line"], ["learn", "rocket"], ["gram", "language"], ["read", "cards"], ["hear", "headset"], ["words", "star"], ["write", "notebook"], ["speak", "microphone"], ["watch", "player-play"], ["fun", "movie"], ["prep", "shield-check"], ["beruf", "briefcase"], ["-", GL[1]], ["hw", "checklist"], ["exam", "target"], ["sess", "users"], ["msgs", "message-circle"], ["files", "notebook"], ["-", GL[2]], ["certs", "certificate"], ["rank", "award"], ["germany", "plane"], ["placement", "school"], ["acct", "user-check"]]
    : [["-", GL[0]], ["home", "chart-line"], ["shop", "shopping-cart"], ["placement", "school"], ["msgs", "message-circle"], ["germany", "plane"], ["acct", "user-check"], ["-", SX.after], ...[["learn", "rocket"], ["gram", "language"], ["read", "cards"], ["hear", "headset"], ["words", "star"], ["write", "notebook"], ["speak", "microphone"], ["watch", "player-play"], ["fun", "movie"], ["prep", "shield-check"], ["beruf", "briefcase"]].map(([k, ic]) => [k, ic, 1])];
  if (active) tabs.splice(tabs.findIndex((t) => t[0] === "certs"), 0, ["shop", "shopping-cart"]);
  $("#nav").innerHTML = `<a href="/"><img src="/assets/logo-dark.svg" alt="dabei Deutsch"></a><div class="lsw" role="group" aria-label="Language">${[["ar", "ع"], ["en", "EN"], ["de", "DE"]].map(([k, n]) => `<button type="button" data-l="${k}" class="${lang === k ? "on" : ""}" aria-pressed="${lang === k}" lang="${k}">${n}</button>`).join("")}</div><div class="navtabs">${tabs.map(([k, ic, lk]) => k === "-" ? `<div class="ng">${ic}</div>` : `<button data-v="${k}"${lk ? ' class="lk"' : ""}>${icon(ic)} ${(k === "shop" ? SX.shop : k === "placement" ? X.pl : k === "words" ? DL.labels.vocab : ["learn", "read", "write", "prep", "fun", "hear", "beruf", "gram"].includes(k) ? DL.labels[k] : k === "speak" ? DL.labels.speakL : ["x"].includes(k) ? DL.labels[k] : X[k])}${k === "msgs" ? ` <span class="b" id="unread">${ME.unread || ""}</span>` : ""}${lk ? `<svg class="ic lki" aria-hidden="true"><use href="/assets/icons.svg#i-lock"/></svg>` : ""}</button>`).join("")}</div>
    <div class="foot">${esc(ME.user.name)}<br><a href="#" id="logout" style="color:#AEB8D0">${X.out}</a></div>`;
  $("#logout").onclick = async (e) => { e.preventDefault(); await post("/api/auth/logout", {}); location.replace("/"); };
  if (C.ai && active) DD.coach();
  const top = (title, extra = "") => `<div class="topline"><h2>${title}</h2>${extra}</div>`;
  const plCard = () => {
    const p = ME.placement; if (ME.user.role === "preview") return "";
    if (p && p.review === "released") return "";
    let skip = false; try { skip = !p && +localStorage.getItem("dd_test_skip") > Date.now() - 3 * 864e5; } catch {}
    if (skip) return "";
    return `<div class="card" style="margin-bottom:14px;border:2px solid ${p ? "var(--line)" : "var(--gold)"}">${p ? X.plPending : `<b>${icon("target")} ${X.plNone}</b><div style="display:flex;gap:8px;margin-top:10px"><a class="btn gold sm" href="/test/">${X.plStart}</a><button class="btn soft sm" id="plSkip">${X.plSkip}</button></div>`}</div>`;
  };
  document.addEventListener("click", (e) => { if (e.target.id === "plSkip") { try { localStorage.setItem("dd_test_skip", String(Date.now())); } catch {} e.target.closest(".card").remove(); } });
  // «continue where you left off» + Grammar Compass (progress comes from the books, saved per licence key)
  const BANDS = { 1: "A1.1", 2: "A1.2", 3: "A1.3", 4: "A1.4", 5: "A1.5", 6: "A2.1", 7: "A2.2", 8: "A2.3", 9: "A2.4", 10: "A2.5", 11: "A2.6", 21: "B1.1", 22: "B1.2", 23: "B1.3", 24: "B1.4", 25: "B1.5", 26: "B1.6", 27: "B1.7", 12: "B2.1", 13: "B2.2", 14: "B2.3", 15: "B2.4", 16: "B2.5" };
  const booksTo = (to) => "/api/me/books?to=" + encodeURIComponent(to);
  const contCard = async (lv) => {
    const box = document.createElement("div"); box.className = "grid g2"; box.style.marginTop = "14px"; box.id = "contBox";
    const kp = /^(A1|A2|B1|B2)$/.test(lv) ? `<div class="card"><h3 class="mt0">${X.kompass} <span class="de">${lv}</span></h3><p class="muted mt0">${X.kompassX}</p><a class="btn navy sm" target="_blank" rel="noopener" href="${booksTo("/kompass/" + lv.toLowerCase())}">${X.open}</a></div>` : "";
    box.innerHTML = `<div class="card" id="contC"><h3 class="mt0">${icon("book-2")} ${X.cont}</h3><p class="muted mt0">…</p></div>${kp}`;
    const anchor = V.querySelector(".grid.g2"); if (anchor) anchor.after(box); else V.append(box);
    let r = {}; try { r = await api("/api/me/continue"); } catch {}
    api("/api/me/words").then((w) => {
      if (!w || !$("#contBox")) return; const c = document.createElement("div"); c.className = "card"; c.id = "wordsC";
      const b = w.band || ((r.items || [])[0] || {}).band || 1;
      c.innerHTML = `<h3 class="mt0">${X.wordsT}</h3><p class="muted mt0">${w.total ? X.wordsX(w.total, w.due, w.learned) : X.wordsNone}</p>` + (w.total ? `<a class="btn ${w.due ? "gold" : "navy"} sm" target="_blank" rel="noopener" href="${booksTo("/band" + b + "/?review=1")}">${X.wordsGo}${w.due ? " (" + w.due + ")" : ""} →</a>` : "");
      $("#contBox").append(c);
    }).catch(() => {});
    const it = (r.items || [])[0], c = $("#contC"); if (!c) return;
    c.innerHTML = it ? `<h3 class="mt0">${icon("book-2")} ${X.cont}</h3><p style="margin:0 0 4px"><b class="de">${esc(BANDS[it.band] || "Band " + it.band)} · ${X.chap} ${it.kap}</b></p><p class="muted mt0">${X.doneCh(it.done)}</p><a class="btn gold sm" target="_blank" rel="noopener" href="${booksTo("/band" + it.band + "/#k" + it.kap)}">${X.contGo} →</a>${(r.items || []).slice(1, 3).map((o) => ` <a class="pill de" style="margin:4px" target="_blank" rel="noopener" href="${booksTo("/band" + o.band + "/#k" + o.kap)}">${esc(BANDS[o.band] || o.band)} · ${o.kap}</a>`).join("")}`
      : `<h3 class="mt0">${icon("book-2")} ${X.cont}</h3><p class="muted mt0">${X.contNone}</p><a class="btn gold sm" target="_blank" rel="noopener" href="${esc(BOOKS_GO)}">${X.openBooks}</a>`;
  };
  let GDATA = null;
  const gdata = async () => GDATA || (GDATA = await fetch("/app/germany.json").then((r) => r.json()));
  const tx = (o) => (o ? o[lang] || o.en || "" : "");
  const txs = (o) => (o ? o[lang === "de" ? "en" : lang] || o.en || [] : []);
  const views = {
    async placement() {
      const r = await api("/api/me/placement"), p = r.placement;
      if (!p) { V.innerHTML = top(X.pl) + `<div class="card"><p>${X.plNone}</p><a class="btn gold" href="/test/">${X.plStart}</a></div>`; return; }
      if (p.review !== "released") { V.innerHTML = top(X.pl) + `<div class="card">${X.plPending}</div><div style="filter:blur(6px);pointer-events:none;user-select:none;margin-top:14px" class="card"><h3 class="de">Einstufungstest · ██</h3><p class="de">Hören ██ / 25 · Lesen ██ / 25 · Schreiben ██ / 25 · Sprechen ██ / 25</p></div>`; return; }
      const f = p.final || {}, pts = f.points || {};
      V.innerHTML = top(X.pl, p.cert_id ? `<a class="btn gold" href="/cert/?id=${encodeURIComponent(p.cert_id)}" target="_blank">${icon("certificate")} ${X.plCert}</a>` : "") +
        `<div class="kp"><div class="card"><small>${X.plLevel}</small><b class="de">${esc(f.level || p.level)}</b></div><div class="card"><small>${X.plFrom}</small><b class="de">${esc(f.start || "")}</b></div><div class="card"><small>${X.plTotal}</small><b>${f.total ?? "-"}/100</b></div><div class="card"><small>${dt(p.created, { day: "numeric", month: "short" })}</small><b>✓</b></div></div>
        <div class="card" style="margin-top:14px"><h3 class="mt0">${X.plPts}</h3><table class="tb" style="width:100%">${Object.entries(pts).map(([k, v]) => `<tr><td class="de"><b>${k}</b></td><td style="width:60%"><div class="skb" style="height:10px;background:#E9ECF4;border-radius:10px;overflow:hidden"><i style="display:block;height:100%;width:${(v / 25) * 100}%;background:var(--gold)"></i></div></td><td class="de">${String(v).replace(".", ",")} / 25</td></tr>`).join("")}</table>
        ${f.note ? `<div class="aibox" style="border-color:#BFE6D0;background:#F3FBF6"><div class="h" style="color:var(--ok)">${icon("school")} ${X.plNote}</div>${esc(f.note)}</div>` : ""}${p.ai ? DD.aiWriting(p.ai.writing) + DD.aiSpeaking(p.ai.speaking) : ""}</div>`;
    },
    async germany() {
      const [G, CR] = await Promise.all([gdata(), fetch("/learn/img/de/credits.json").then((r) => r.json()).catch(() => ({}))]);
      let ck = {}; try { ck = JSON.parse(localStorage.getItem("dd_de_ck") || "{}"); } catch {}
      const phases = G.phases || [{ id: "before", t: { ar: "", en: "", de: "" } }];
      let ph = sessionStorage.getItem("dd_de_ph") || phases[0].id; if (!phases.some((p) => p.id === ph)) ph = phases[0].id;
      const done = (st) => { const cl = txs(st.check); return cl.length && cl.every((_, i) => ck[st.id + i]); };
      const cnt = (st) => { const cl = txs(st.check); return `${st.level} · ${cl.filter((_, i) => ck[st.id + i]).length}/${cl.length} ✓`; };
      const pic = (k, h) => { const c = CR[k]; if (!c) return ""; return `<figure style="margin:0 0 10px"><img src="/learn/img/de/${k}.webp" alt="" loading="lazy" style="width:100%;height:${h}px;object-fit:cover;border-radius:12px;display:block"><figcaption class="small muted" style="margin-top:4px;overflow-wrap:anywhere">${X.photo}: ${esc(c.author)} · <a href="${esc(c.licence_url || c.page)}" target="_blank" rel="noopener">${esc(c.licence)}</a> · <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>`; };
      const card = (st, open) => { const cl = txs(st.check), tips = txs(st.tips);
        return `<details class="card" style="margin-bottom:12px;min-width:0;max-width:100%;overflow-wrap:anywhere" id="de-${st.id}"${open ? " open" : ""}><summary style="cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between"><b style="font-size:18px">${done(st) ? "✓" : icon(st.icon)} ${esc(tx(st.t))}</b><span class="pill de">${esc(cnt(st))}</span></summary>
          <div style="margin-top:12px">${st.img ? pic(st.img, 180) : ""}</div>
          <p>${esc(tx(st.x))}</p>
          ${st.table ? `<div style="overflow-x:auto;max-width:100%"><table class="tb" style="width:100%;table-layout:fixed;overflow-wrap:anywhere;font-size:14px"><thead><tr>${st.table.head.filter((h, i) => i === 0 || i === 3 || h === (lang === "ar" ? "ar" : "en")).map((h) => `<th>${h === "ar" || h === "en" ? "" : esc(h)}</th>`).join("")}</tr></thead><tbody>${st.table.rows.map((r) => `<tr><td class="de"><b>${esc(r[0])}</b></td><td>${esc(lang === "ar" ? r[1] : r[2])}</td><td class="de">${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>` : ""}
          <h4>${X.words}</h4><div style="display:flex;flex-wrap:wrap;gap:6px">${st.words.map((w) => `<span class="pill" style="white-space:normal;overflow-wrap:anywhere"><b class="de" lang="de">${esc(w[0])}</b> · ${esc(lang === "ar" ? w[1] : w[2])}</span>`).join("")}</div>
          ${st.dialog ? `<h4>${X.dialog}</h4><div class="card" style="background:#F6F7FB">${st.dialog.map((l) => `<p style="margin:6px 0"><b class="de">${esc(l[0])}:</b> <span class="de" lang="de">${esc(l[1])}</span>${lang === "ar" ? `<br><small class="muted">${esc(l[2])}</small>` : ""}</p>`).join("")}<p class="small muted" style="margin-bottom:0">${X.practise}</p></div>` : ""}
          <h4>${X.checklist}</h4>${cl.map((c, i) => `<label style="display:flex;gap:8px;align-items:flex-start;margin:6px 0"><input type="checkbox" data-ck="${st.id + i}"${ck[st.id + i] ? " checked" : ""}> <span>${esc(c)}</span></label>`).join("")}
          ${tips.length ? `<div class="card" style="background:#FFF8E6;border-color:#F3DFA8;margin-top:12px"><b>${X.tipsT}</b><ul style="margin:6px 0 0;padding-inline-start:20px">${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
          ${st.beruf ? `<p><a class="btn soft sm" href="#beruf" data-gov="beruf">💼 ${X.toBeruf} →</a></p>` : ""}
          ${st.links ? `<h4>${X.official}</h4>${st.links.map((l) => `<a class="pill de" style="margin:4px;white-space:normal;overflow-wrap:anywhere" target="_blank" rel="noopener" href="${esc(l[1])}">${esc(l[0])} ↗</a>`).join("")}` : ""}</details>`; };
      const draw = () => {
        const steps = G.steps.filter((s) => (s.phase || phases[0].id) === ph), P = phases.find((p) => p.id === ph);
        V.innerHTML = top(X.germany, `<span class="pill">${X.reviewed}: ${dt(G.reviewed, { day: "numeric", month: "long", year: "numeric" })}</span>`) + `<p class="muted">${X.deX}</p>` +
          `<div class="grid g3" role="tablist" style="margin-bottom:14px">${phases.map((p, i) => { const s = G.steps.filter((x) => (x.phase || phases[0].id) === p.id), d = s.filter(done).length;
            return `<button class="card" role="tab" aria-selected="${p.id === ph}" data-ph="${p.id}" style="text-align:start;cursor:pointer;border:2px solid ${p.id === ph ? "var(--gold)" : "transparent"};padding:12px"><b style="font-size:17px">${i + 1}. ${esc(tx(p.t))}</b><br><small class="muted">${X.stepsN(s.length, d)}</small><div style="height:6px;background:#E9ECF4;border-radius:6px;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:${s.length ? (d / s.length) * 100 : 0}%;background:var(--gold)"></i></div></button>`; }).join("")}</div>` +
          (P && P.img ? pic(P.img, 220) : "") + (P && P.x ? `<p><b>${esc(tx(P.x))}</b></p>` : "") +
          steps.map((st, i) => card(st, false)).join("") + `<p class="small muted">${X.note}</p>`;
      };
      draw();
      V.onclick = (e) => { const b = e.target.closest("[data-ph]"); if (b) { ph = b.dataset.ph; try { sessionStorage.setItem("dd_de_ph", ph); } catch {} draw(); window.scrollTo(0, 0); return; }
        const g = e.target.closest("[data-gov]"); if (g) { e.preventDefault(); const n = document.querySelector(`#nav button[data-v="${g.dataset.gov}"]`); if (n) n.click(); } };
      V.onchange = (e) => { const k = e.target.dataset.ck; if (!k) return; ck[k] = e.target.checked; try { localStorage.setItem("dd_de_ck", JSON.stringify(ck)); } catch {}
        const d = e.target.closest("details"), st = G.steps.find((x) => "de-" + x.id === d.id); d.querySelector("summary .pill").textContent = cnt(st); };
    },
    async watch(lv) {
      const [G, VD] = await Promise.all([gdata(), api("/api/me/videos").catch(() => ({ topics: [] }))]);
      const LV = ["A1", "A2", "B1", "B2"], mine = String(ME.level || "A1").slice(0, 2).toUpperCase();
      lv = LV.includes(lv) ? lv : LV.includes(mine) ? mine : "A1";
      const T = (VD.topics || []).filter((t) => t.level === lv && t.vids && t.vids.length);
      V.innerHTML = top(X.watch) + `<div class="card gvl"><div class="gvh"><div><h3 class="mt0">${icon("player-play")} ${X.gv}</h3><p class="muted mt0">${X.gvX}</p></div><div class="seg" role="group">${LV.map((l) => `<button type="button" class="${l === lv ? "on" : ""}" data-glv="${l}" aria-pressed="${l === lv}">${l}</button>`).join("")}</div></div>` +
        T.map((t, n) => `<details class="gvt" id="gv-${esc(t.id)}"><summary><span class="gn">${n + 1}</span><span class="gtt"><b class="de">${esc(t.de)}</b>${lang === "de" ? "" : `<span class="muted">${esc(t[lang] || t.en)}</span>`}</span><span class="pill">${icon("movie")} ${t.vids.length}</span></summary><div class="grid g2" style="margin-top:10px">${t.vids.map((v) => `<div><button type="button" class="gvp" data-id="${esc(v.id)}" aria-label="▶ ${esc(v.t)}" style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;cursor:pointer;background:#111 url(https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg) center/cover;color:#fff;font-size:30px">▶</button><p class="de" style="margin:6px 0 0;overflow-wrap:anywhere"><b>${esc(v.t)}</b><br><span class="muted">${esc(v.c)}${v.d ? " · " + esc(v.d) : ""}</span></p></div>`).join("")}</div></details>`).join("") +
        `</div><h3 style="margin-top:26px">${icon("world")} ${X.watchX}</h3><div class="grid g3 wlk">` + G.watch.map((w) => `<div class="card pc"><img class="cpic" src="/learn/img/gen/w-${/Podcast|Slow German|nachrichtenleicht/i.test(w.name) ? "podcast" : /Maus|logo!/i.test(w.name) ? "kids" : /tagesschau|Nachrichten|Mediathek/i.test(w.name) ? "news" : /Jojo|Nicos|Mission|Grimm/i.test(w.name) ? "series" : "course"}.webp" alt="" loading="lazy" onerror="this.remove()"><h3 class="mt0 de">${icon("movie")} ${esc(w.name)}</h3><p class="muted mt0"><span class="pill de">${esc(w.lv)}</span> ${esc(w.by)}</p><p>${esc(tx(w.x))}</p><a class="btn soft sm" target="_blank" rel="noopener" href="${esc(w.url)}">${X.open} ↗</a></div>`).join("") + `</div>`;
      V.onclick = (e) => {
        const l = e.target.closest("[data-glv]"); if (l) return views.watch(l.dataset.glv);
        const b = e.target.closest(".gvp"); if (!b) return;
        const f = document.createElement("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de`;
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = b.getAttribute("aria-label"); f.style.cssText = "display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px"; b.replaceWith(f);
      };
    },
    async home() {
      // «today»: the next step of the learning path, under the first row of the page
      const todayCard = () => DL.todayCard().then((h) => { if ($("#todayC")) return; const a = V.querySelector(".kp") || V.querySelector(".card:last-of-type"); if (a && a.isConnected) a.insertAdjacentHTML("afterend", `<div style="margin-top:14px">${h}</div>`); }).catch(() => {});
      if (!active) {
        const num = DD.salesNumber(C);
        V.innerHTML = top(X.hi(esc(ME.user.name.split(" ")[0]))) + emailCard() + plCard() + trialCard() + `<div class="card" style="border:2px solid var(--gold)"><h3>${icon("clock")} ${X.pending}</h3><p class="muted">${X.pendingX}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn wa" target="_blank" rel="noopener" href="${wa(num, subMsg())}">${icon("brand-whatsapp")} ${X.buy}</a><a class="btn navy" href="/#packages">${X.seePk}</a><a class="btn soft" href="/test/">${X.test}</a></div></div>` + `<div class="card" style="margin-top:14px">${pkCards()}</div><div class="card" style="margin-top:14px" id="homeShop"></div>`;
        shopBlock(false).then((h) => { const b = $("#homeShop"); if (b) { if (h) b.innerHTML = h; else b.remove(); } });
        return;
      }
      const e = ME.enrollment, ex = ME.exam || {}, pr = ex.total ? Math.round(((ex.total - ex.open) / ex.total) * 100) : 0;
      const ns = ME.next_session;
      V.innerHTML = top(X.hi(esc(ME.user.name.split(" ")[0])), `<a class="btn gold" href="${esc(BOOKS_GO)}" target="_blank" rel="noopener">${icon("book-2")} ${X.books}</a>`) +
        emailCard() + plCard() + `<div class="kp"><div class="card"><small>${X.level}</small><b class="de">${esc(ME.level)}</b><small class="de">${e.levels.join(" → ")}</small></div><div class="card"><small>${X.pts}</small><b>${fmt(ME.points)}</b></div><div class="card"><small>${X.streak}</small><b>🔥 ${ME.streak}</b></div><div class="card"><small>${X.rankM}</small><b>${ME.points > 0 ? "#" + ME.rank : "—"}</b></div></div>
        <div class="grid g2" style="margin-top:14px"><div class="card" style="display:flex;gap:18px;align-items:center"><div class="lvl-ring" style="--p:${pr}"><div>${pr}%<small>${X.progress}</small></div></div><div><h3 class="mt0">${X.progress} <span class="de">${esc(ME.level)}</span></h3><p class="muted mt0">${X.hwDone(ex.total - ex.open, ex.total)}</p>
          <button class="btn navy sm" data-go="${ex.open ? "hw" : "exam"}">${ex.open ? X.hw : X.exam}</button></div></div>
          <div class="card"><h3 class="mt0">${icon("calendar")} ${X.next}</h3>${ns ? `<p><b>${dt(ns.starts_at)}</b><br><span class="muted">${esc(ns.title || "")}</span></p>` : `<p class="muted">${X.none}</p>`}<p class="muted mt0">${X.sessUsed(e.sessions_used, e.sessions_total)}</p><button class="btn soft sm" data-go="sess">${X.sess}</button></div></div>
        ${ME.user.lic_key ? `<div class="card" style="margin-top:14px"><h3 class="mt0">${icon("lock")} ${X.key}</h3><div class="keybox"><code class="de" id="lk">${esc(ME.user.lic_key)}</code><button class="btn soft sm" id="cpk">${X.copy}</button><a class="btn navy sm" href="${esc(BOOKS_GO)}" target="_blank" rel="noopener">${X.openBooks}</a></div><p class="muted" style="font-size:14px;margin-bottom:0">${X.keyHow}</p></div>` : ""}
        ${ME.certificates.length ? `<div class="card" style="margin-top:14px"><h3 class="mt0">${icon("certificate")} ${X.certs}</h3>${ME.certificates.map((c) => `<a class="pill de" style="margin:4px" href="/cert/?id=${encodeURIComponent(c.id)}" target="_blank">${esc(c.level)} · ${c.score}%</a>`).join("")}</div>` : ""}`;
      $("#cpk")?.addEventListener("click", () => DD.copy($("#lk").textContent.trim(), $("#cpk")));
      if (ME.user.lic_key) contCard(String(ME.level || "").slice(0, 2).toUpperCase());
      todayCard();
    },
    async hw() {
      const r = await api("/api/me/assignments"); const late = r.items.filter((x) => x.status === "late").length;
      const HWT = { ar: ["عايز تتمرّن أكتر على الكتابة؟", "مواضيع بنفس شكل امتحان جوته و telc، بتعبيرات جاهزة ونموذج إجابة.", "تمرين الكتابة"], en: ["Want more writing practice?", "Tasks in the Goethe/telc exam format, with ready phrases and a model answer.", "Writing practice"], de: ["Mehr Schreibtraining?", "Aufgaben im Format von Goethe und telc, mit Redemitteln und Musterlösung.", "Schreibtraining"] }[lang];
      V.innerHTML = top(`${X.hw} · <span class="de">${esc(r.level)}</span>`, `<button type="button" class="btn soft sm" data-go="write" title="${HWT[1]}">${icon("notebook")} ${HWT[2]}</button>`) + (late ? `<div class="card" style="border-color:#F5C2C9;background:#FFF5F6;margin-bottom:12px">${X.lateWarn(late)}</div>` : "") + r.items.map((a) => {
        const s = a.submission, ai = s && s.ai;
        return `<div class="hw" id="a${a.id}"><div class="hd"><h3 class="mt0 de" style="text-align:start">${esc(a.title)}</h3><span class="st ${a.status}">${X.status[a.status]}</span></div><small class="muted">${X.due}: ${dt(a.due, { day: "numeric", month: "long" })}</small><div class="task">${esc(a.task)}</div>
          ${s && s.status === "reviewed" ? `<div class="aibox" style="border-color:#BFE6D0;background:#F3FBF6"><div class="h" style="color:var(--ok)">${icon("school")} ${X.trainerSays} · ${X.grade} ${s.grade}/100</div>${esc(s.feedback || "")}</div>` : ""}
          ${ai ? DD.aiWriting(ai.writing) + DD.aiSpeaking(ai.speaking) : ""}
          <details${s ? "" : " open"}><summary class="muted" style="cursor:pointer;margin-top:8px">${s ? X.resend : X.send}</summary><textarea class="f de" rows="6" data-t="${a.id}" style="text-align:left;margin-top:8px" placeholder="${esc(X.write)}"></textarea>
          <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button class="btn soft sm" data-rec="${a.id}">${X.rec}</button><span class="muted" data-rs="${a.id}"></span><audio data-pb="${a.id}" controls class="hide"></audio></div>
          <button class="btn gold" data-send="${a.id}" style="margin-top:10px">${X.send}</button> <span class="msg" data-m="${a.id}"></span></details></div>`;
      }).join("");
      const recs = {};
      V.onclick = async (e) => {
        const t = e.target.closest("button"); if (!t) return;
        if (t.dataset.rec) { const id = t.dataset.rec; recs[id] = recs[id] || DRec((st, s, url) => { $(`[data-rs="${id}"]`).textContent = st === "rec" ? `${s}s…` : "✓"; t.textContent = st === "rec" ? X.stop : X.again; if (url) { const a = $(`[data-pb="${id}"]`); a.src = url; a.classList.remove("hide"); } }); try { await recs[id].toggle(); } catch (err) { recs[id] = null; $(`[data-rs="${id}"]`).textContent = { ar: "المايك مش شغال: اسمح للمتصفح يستخدم المايك (علامة القفل جنب العنوان) وجرّب تاني.", en: "Microphone blocked: allow it in the browser (lock icon next to the address) and try again.", de: "Mikrofon blockiert: im Browser erlauben (Schloss neben der Adresse) und erneut versuchen." }[lang]; } }
        if (t.dataset.send) {
          const id = t.dataset.send, m = $(`[data-m="${id}"]`); t.disabled = true; m.className = "msg"; m.textContent = X.sending;
          let audio_key = null; try { audio_key = recs[id] ? await recs[id].upload() : null; } catch (err) { m.className = "msg err"; m.textContent = { ar: "التسجيل مترفعش، جرّب تاني.", en: "The recording did not upload, please try again.", de: "Die Aufnahme wurde nicht hochgeladen, bitte erneut versuchen." }[lang]; t.disabled = false; return; }
          const res = await post("/api/me/submit", { assignment_id: +id, text: $(`[data-t="${id}"]`).value, audio_key });
          if (!res.ok) { m.className = "msg err"; m.textContent = res.error || "✗"; t.disabled = false; return; }
          if (res.points) m.textContent = X.gotPts(res.points);
          setTimeout(() => views.hw().then(() => $(`#a${id}`)?.scrollIntoView({ behavior: "smooth" })), 600);
        }
      };
    },
    async exam() {
      const r = await api("/api/me/exam"), s = r.status;
      if (!r.exam) { V.innerHTML = top(`${X.exam} · <span class="de">${esc(ME.level)}</span>`) + `<div class="card">${s.passed ? X.exPassed : s.pending ? X.exPending : s.wait_ms ? X.exWait(Math.ceil(s.wait_ms / 36e5)) : X.exLocked(s.open)}${s.last_score != null ? `<p class="muted">${X.score}: ${s.last_score}%</p>` : ""}${!s.passed && !s.pending && s.open ? `<button class="btn navy sm" data-go="hw">${X.hw}</button>` : ""}</div>`; return; }
      const E = r.exam;
      V.innerHTML = top(`${X.exam} · <span class="de">${esc(E.level)}</span>`) + `<div class="card"><p>${X.exReady}</p><button class="btn gold" id="exGo">${X.exStart}</button></div>`;
      $("#exGo").onclick = () => {
        const mc = (it, name) => `<div class="mc">${it.o.map((o, i) => `<label class="opt"><input type="radio" name="${name}" value="${i}"><span class="de">${esc(o)}</span></label>`).join("")}</div>`;
        const q = (it, name, n) => `<div class="qq"><div class="qt">${n ? n + ". " : ""}${esc(it.q).replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div>${mc(it, name)}</div>`;
        V.innerHTML = top(`${X.exam} · <span class="de">${esc(E.level)}</span>`, `<span class="clockw" style="font:700 18px var(--fl)">⏱ <b id="clk">60:00</b></span>`) +
          `<div class="card"><div class="eyebrow">Teil 1 · Sprachbausteine</div>${E.grammar.map((it, i) => q(it, "g" + i, i + 1)).join("")}</div>
          <div class="card" style="margin-top:12px"><div class="eyebrow">Teil 2 · Lesen</div><div class="text">${esc(E.reading.text).replace(/\n/g, "<br>")}</div>${E.reading.items.map((it, i) => q(it, "r" + i, i + 1)).join("")}</div>
          <div class="card" style="margin-top:12px"><div class="eyebrow">Teil 3 · Hören</div>${E.listening.map((c, ci) => `<div style="margin:10px 0"><button class="btn gold sm" data-play="${ci}">${X.play}</button> <span class="muted" data-pl="${ci}">${X.left2}</span></div>${c.items.map((it, i) => q(it, `h${ci}_${i}`, i + 1)).join("")}`).join("")}</div>
          <div class="card" style="margin-top:12px"><div class="eyebrow">Teil 4 · Schreiben</div><div class="text">${esc(E.writing)}</div><textarea class="f de" rows="8" id="exW" style="text-align:left"></textarea></div>
          <div class="card" style="margin-top:12px"><div class="eyebrow">Teil 5 · Sprechen</div><div class="text">${esc(E.speaking)}</div><button class="btn soft sm" id="exRec">${X.rec}</button> <span class="muted" id="exRs"></span><audio id="exPb" controls class="hide" style="width:100%;margin-top:8px"></audio></div>
          <button class="btn navy block" id="exSend" style="margin-top:14px">${X.exSubmit}</button><div class="msg" id="exM"></div>`;
        const plays = {}; let rec = null;
        const end = Date.now() + 60 * 60e3, iv = setInterval(() => { const s2 = Math.max(0, Math.round((end - Date.now()) / 1000)); $("#clk").textContent = `${Math.floor(s2 / 60)}:${String(s2 % 60).padStart(2, "0")}`; if (!s2) { clearInterval(iv); $("#exSend").click(); } }, 1000);
        V.onclick = async (ev) => {
          const t = ev.target.closest("button"); if (!t) return;
          if (t.dataset.play) { const ci = t.dataset.play; plays[ci] = (plays[ci] || 0) + 1; if (plays[ci] > 2) return; DSpeak.speak(E.listening[ci].lines, E.level === "A1" ? 0.85 : E.level === "A2" ? 0.92 : 1); $(`[data-pl="${ci}"]`).textContent = plays[ci] >= 2 ? X.left0 : X.left1; if (plays[ci] >= 2) t.disabled = true; }
          if (t.id === "exRec") { rec = rec || DRec((st, s2, url) => { $("#exRs").textContent = st === "rec" ? `${s2}s…` : "✓"; t.textContent = st === "rec" ? X.stop : X.again; if (url) { $("#exPb").src = url; $("#exPb").classList.remove("hide"); } }); try { await rec.toggle(); } catch {} }
          if (t.id === "exSend") {
            clearInterval(iv); t.disabled = true; $("#exM").textContent = X.exGrading;
            const answers = {}; $$("input[type=radio]:checked").forEach((x) => (answers[x.name] = +x.value));
            let audio_key = null; try { audio_key = rec ? await rec.upload() : null; } catch { $("#exM").className = "msg err"; $("#exM").textContent = X.recFail; t.disabled = false; return; }
            const res = await post("/api/me/exam", { answers, writing: $("#exW").value, audio_key }).catch((e) => ({ ok: false, error: e.message }));
            if (!res.ok) { $("#exM").className = "msg err"; $("#exM").textContent = res.error || "✗"; t.disabled = false; return; }
            if (res.pending && res.preview) { V.innerHTML = top(`${X.exam} · <span class="de">${esc(E.level)}</span>`) + `<div class="card center"><h2>👀 وضع المعاينة</h2><p class="muted">الطالب الحقيقي هنا بيشوف «امتحانك اتسلّم، الترينر بيصحح الكتابة والكلام». في المعاينة مفيش حاجة بتتسجل ولا بتروح للترينر.</p></div>`; return; }
            if (res.pending) { ME = await api("/api/me"); V.innerHTML = top(`${X.exam} · <span class="de">${esc(E.level)}</span>`) + `<div class="card center"><h2>${X.exPending}</h2></div>`; return; }
            ME = await api("/api/me");
            V.innerHTML = top(`${X.exam} · <span class="de">${esc(E.level)}</span>`) + `<div class="card center"><h2>${res.passed ? X.passed : X.failed}</h2><div style="font:900 64px var(--fl);color:${res.passed ? "var(--ok)" : "var(--red)"}">${res.score}%</div>
              <div class="grid g3" style="text-align:start;margin-top:14px">${Object.entries(res.detail).map(([k, v]) => `<div class="card"><small class="de">${k}</small><b style="font:800 24px var(--fl);display:block">${v}%</b></div>`).join("")}</div>
              ${res.cert ? `<a class="btn gold" style="margin-top:14px" href="/cert/?id=${encodeURIComponent(res.cert)}" target="_blank">${icon("certificate")} ${X.viewCert}</a>` : ""}</div>${DD.aiWriting(res.ai?.writing)}${DD.aiSpeaking(res.ai?.speaking)}`;
          }
        };
      };
    },
    async sess() {
      const r = await api("/api/me/sessions"), used = r.mine.filter((m) => true).length;
      V.innerHTML = top(X.sessTitle, `<span class="pill">${X.sessUsed(used, r.total)}</span>`) +
        `<h3>${X.mine}</h3>${r.mine.map((m) => `<div class="slot"><div><b>${dt(m.starts_at)}</b> · ${m.minutes} min<br><span class="muted">${esc(m.title || "")}</span></div><div>${m.attended ? `<span class="st reviewed">${X.attended}</span>` : m.link ? `<a class="btn gold sm" href="${esc(m.link)}" target="_blank" rel="noopener">${X.join}</a>` : Date.parse(m.starts_at) > Date.now() ? `<button class="btn soft sm" data-cancel="${m.id}">${X.cancel}</button>` : ""}</div></div>`).join("") || `<p class="muted">${X.none}</p>`}
        <h3>${X.openS}</h3>${r.open.filter((o) => !r.mine.some((m) => m.id === o.id)).map((o) => `<div class="slot"><div><b>${dt(o.starts_at)}</b> · ${o.minutes} min ${o.level ? `<span class="pill de">${o.level}</span>` : ""}<br><span class="muted">${esc(o.title || "")} · ${X.seats(o.capacity - o.booked)}</span></div><button class="btn navy sm" data-book="${o.id}" ${o.capacity - o.booked <= 0 ? "disabled" : ""}>${X.book}</button></div>`).join("") || `<p class="muted">${X.none}</p>`}<div class="msg" id="sm"></div>`;
      V.onclick = async (e) => { const t = e.target.closest("button"); if (!t) return;
        if (t.dataset.book || t.dataset.cancel) { const res = await post("/api/me/sessions", t.dataset.book ? { slot_id: +t.dataset.book } : { slot_id: +t.dataset.cancel, cancel: 1 }); if (!res.ok) { $("#sm").className = "msg err"; $("#sm").textContent = res.error || "✗"; } else views.sess(); } };
    },
    async msgs() {
      const r = await api("/api/me/messages"); $("#unread") && ($("#unread").textContent = "");
      const tr = ME.trainer;
      V.innerHTML = top(X.msgs, tr && tr.phone ? `<a class="btn wa sm" target="_blank" rel="noopener" href="${wa(tr.phone, "")}">${icon("brand-whatsapp")} ${X.wTrainer}</a>` : "") +
        `<div class="chat" id="chat">${r.messages.map((m) => `<div class="m ${m.sender === "student" ? "me" : "them"}">${esc(m.body)}<small>${dt(m.created)}</small></div>`).join("") || `<div class="empty">${X.noMsgs}</div>`}</div>
        <form method="post" action="#" id="mf" style="display:flex;gap:8px;margin-top:10px"><input class="f" id="mi" maxlength="2000" placeholder="${esc(X.msgPh)}" autocomplete="off"><button class="btn navy">${X.sendM}</button></form>`;
      $("#chat").scrollTop = 1e6;
      $("#mf").onsubmit = async (e) => { e.preventDefault(); const v = $("#mi").value.trim(); if (!v) return; const res = await post("/api/me/messages", { body: v }); if (res.ok) views.msgs(); };
    },
    async files() {
      const r = await api("/api/me/files");
      V.innerHTML = top(X.files) + (r.files.map((f) => `<div class="slot"><div>${icon("notebook")} <b>${esc(f.title)}</b> <span class="pill de">${f.level}</span><br><small class="muted">${(f.size / 1048576).toFixed(1)} MB · ${X.dlLeft(Math.max(0, r.max - f.used))}</small></div><a class="btn navy sm" href="/api/me/file?id=${f.id}">${X.dl}</a></div>`).join("") || `<div class="card"><p class="muted mt0">${X.noFiles}</p>${await shopBlock(true)}</div>`);
    },
    async certs() {
      V.innerHTML = top(X.certs) + (ME.certificates.map((c) => `<div class="slot"><div>${icon("certificate")} <b class="de">${c.type === "placement" ? "Einstufung" : "Zertifikat"} ${esc(c.level)}</b> · ${c.type === "placement" ? c.score + "/100" : c.score + "%"}<br><small class="muted de">${esc(c.id)} · ${dt(c.issued, { day: "numeric", month: "long", year: "numeric" })}</small></div><div style="display:flex;gap:6px"><a class="btn gold sm" href="/cert/?id=${encodeURIComponent(c.id)}" target="_blank">${X.printC}</a><button class="btn soft sm" data-copy="${window.DD_SITE || "https://dabeideutsch.com"}/verify/?id=${encodeURIComponent(c.id)}">${X.verify}</button></div></div>`).join("") || `<div class="card empty">${X.noCerts}</div>`);
      V.onclick = (e) => { const b = e.target.closest("[data-copy]"); if (b) DD.copy(b.dataset.copy, b); };
    },
    async rank() {
      const r = await api("/api/me/leaderboard");
      V.innerHTML = top(X.lbTitle) + `<div class="card"><ol class="lb" style="list-style:none;padding:0;margin:0">${r.top.map((x, i) => `<li class="${x.me ? "me" : ""}"><b>${i + 1}. ${esc(x.name)}</b><span>${fmt(x.pts)}</span></li>`).join("") || `<li class="muted">—</li>`}</ol><p class="muted" style="font-size:14px">${X.lbX}</p></div>`;
    },
    async acct() {
      V.innerHTML = top(X.acct) + `<div class="card" style="max-width:520px"><p><b>${esc(ME.user.name)}</b><br><span class="muted de">${esc(ME.user.email || "")}</span></p><form method="post" action="#" id="pf"><label class="f">${X.phone}</label><input class="f de" name="phone" value="${esc(ME.user.phone || "")}"><label class="f">${X.newPw}</label><input class="f" type="password" name="password" minlength="8" autocomplete="new-password">
        <label class="f">${X.ui}</label><select class="f" name="lang">${[["ar", "العربية"], ["en", "English"], ["de", "Deutsch"]].map(([k, n]) => `<option value="${k}"${lang === k ? " selected" : ""}>${n}</option>`).join("")}</select><button class="btn navy" style="margin-top:12px">${X.save}</button> <span class="msg" id="pm"></span></form></div>`;
      $("#pf").onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); if (!d.password) delete d.password; const res = await post("/api/me/profile", d); $("#pm").className = "msg " + (res.ok ? "ok" : "err"); $("#pm").textContent = res.ok ? X.saved : res.error; if (res.ok && d.lang !== lang) I18N.set(d.lang); };
    },
  };
  Object.assign(views, DL.views);
  // packages with their prices (same list as the home page), each with its own WhatsApp button
  const cur = () => tx(C.currency) || "EGP";
  const pkCards = () => { const num = DD.salesNumber(C), P = (C.packages || []).filter((p) => p.active !== 0 && !p.coming_soon);
    if (!P.length) return "";
    return `<div class="pks"><h3 class="mt0">${SX.pk}</h3><div class="pkg">${P.map((p) => `<article class="pk${p.highlight ? " hi" : ""}">${typeof p.badge === "string" ? (p.badge ? `<span class="pkb">${esc(p.badge)}</span>` : "") : tx(p.badge) ? `<span class="pkb">${esc(tx(p.badge))}</span>` : ""}<h4 class="de">${esc(tx(p.name) || p.name)}</h4><p class="muted pkt">${esc(tx(p.tagline))}</p>
      <div class="pkp"><b>${(+p.price_new).toLocaleString()} ${esc(cur())}</b>${+p.price_old > +p.price_new ? `<s>${(+p.price_old).toLocaleString()}</s>` : ""}</div>${tx(p.duration) ? `<p class="small muted mt0">${esc(tx(p.duration))}</p>` : ""}
      <ul class="pkf">${txs(p.features).slice(0, 5).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <a class="btn ${p.highlight ? "gold" : "navy"} sm pkc" target="_blank" rel="noopener" href="${wa(num, subMsg() + " — " + (tx(p.name) || p.name))}">${icon("brand-whatsapp")} ${SX.pick}</a></article>`).join("")}</div></div>`; };
  // the PDF book shop inside the app: prices, bundles and the same cart as /shop/ (localStorage dd_cart)
  let SHOPC = null;
  const cartGet = () => { try { return JSON.parse(localStorage.getItem("dd_cart") || "[]"); } catch { return []; } };
  const shopBlock = async (full) => {
    const c = SHOPC || (SHOPC = await fetch("/api/shop/catalog").then((r) => r.json()).catch(() => null));
    if (!c || !c.ok || c.active === false) return "";
    const cart = cartGet(), has = (t, id) => cart.some((x) => x.t === t && String(x.id) === String(id)), own = new Set(c.owned || []), m = esc(tx(c.currency) || cur());
    const minP = Math.min(...c.books.map((b) => b.price)), cnt = cart.length;
    const bundle = (k) => `<article class="sb"><h4>${esc(typeof k.name === "string" ? k.name : tx(k.name))}</h4><p class="small muted mt0">${k.bands.length} ${SX.books}</p><div class="pkp"><b>${k.price} ${m}</b>${k.old > k.price ? `<s>${k.old}</s> <span class="sv">${SX.save} ${k.old - k.price}</span>` : ""}</div>
      ${k.available ? `<button type="button" class="btn ${has("k", k.id) ? "soft" : "gold"} sm" data-cart="k:${esc(k.id)}">${has("k", k.id) ? SX.inCart : SX.add}</button>` : `<span class="small muted">${SX.soon}</span>`}</article>`;
    const book = (b) => `<li><span class="de">${esc(b.code)} · ${esc(typeof b.title === "string" ? b.title : tx(b.title))}</span><b>${b.price} ${m}</b>${own.has(b.band) ? `<span class="small" style="color:var(--ok)">${SX.own}</span>` : b.available ? `<button type="button" class="btn ${has("b", b.band) ? "soft" : "navy"} xs" data-cart="b:${b.band}">${has("b", b.band) ? SX.inCart : SX.add}</button>` : `<span class="small muted">${SX.soon}</span>`}</li>`;
    return `<div class="shopc"><div class="shh"><div><h3 class="mt0">${icon("book-2")} ${SX.pdfT}</h3><p class="muted mt0">${SX.pdfX} ${SX.book}: <b>${minP} ${m}</b></p></div>
      <a class="btn ${cnt ? "gold" : "soft"} sm" href="/shop/${cnt ? "#cart" : ""}">${icon("shopping-cart")} ${SX.cart}${cnt ? ` (${cnt})` : ""} · ${SX.toShop}</a></div>
      <h4>${SX.bundles}</h4><div class="sbg">${c.bundles.map(bundle).join("")}</div>
      ${full ? `<details class="sbl"><summary>${c.books.length} ${SX.books}</summary><ul>${c.books.map(book).join("")}</ul></details>` : ""}</div>`;
  };
  document.addEventListener("click", async (e) => { const b = e.target.closest("[data-cart]"); if (!b) return;
    const [t, id0] = b.dataset.cart.split(":"), id = t === "b" ? +id0 : id0; let cart = cartGet();
    if (cart.some((x) => x.t === t && x.id === id)) cart = cart.filter((x) => !(x.t === t && x.id === id));
    else { if (t === "k") { const k = SHOPC.bundles.find((y) => y.id === id); cart = cart.filter((x) => !(x.t === "b" && k.bands.includes(x.id))); } cart.push({ t, id }); }
    localStorage.setItem("dd_cart", JSON.stringify(cart)); const box = b.closest(".shopc"); if (box) box.outerHTML = await shopBlock(!!box.querySelector(".sbl")); });
  views.shop = async () => { V.innerHTML = top(SX.shop) + `<div class="card">${(await shopBlock(true)) || "…"}</div>` + (active ? "" : `<div class="card" style="margin-top:14px">${pkCards()}</div>`); };
  // not subscribed (yet): a learning section shows what it is, the prices and how to start – never its content
  if (!canLearn) for (const k of LOCKED) views[k] = async () => {
    const name = k === "words" ? DL.labels.vocab : k === "speak" ? DL.labels.speakL : k === "watch" ? X.watch : DL.labels[k] || X[k] || k;
    const what = DL.labels[(k === "words" ? "words" : k === "watch" ? "kompass" : k) + "X"] || "";
    V.innerHTML = top(name) + `<div class="card lockc"><svg class="ic" aria-hidden="true"><use href="/assets/icons.svg#i-lock"/></svg><div><h3 class="mt0">${SX.lockT}</h3>${what ? `<p class="mt0">${esc(what)}</p>` : ""}<p class="muted mt0">${SX.lockX}</p>
      <div class="row"><a class="btn wa sm" target="_blank" rel="noopener" href="${wa(DD.salesNumber(C), subMsg())}">${icon("brand-whatsapp")} ${X.buy}</a>${ME.trial === null || ME.trial > Date.now() ? `<a class="btn soft sm" href="/trial/">${SX.free}</a>` : ""}</div></div></div>
      <div class="card" style="margin-top:14px">${pkCards()}</div>`; };
  // one page at a time: views load in order and only the last one asked for is shown, so a slow page can
  // never paint over the page you opened after it (that used to leave buttons without a click handler)
  { let q = Promise.resolve(), last = 0;
    for (const k of Object.keys(views)) { const f = views[k]; views[k] = (...a) => { const id = ++last; const run = q.then(() => (id === last ? f.apply(views, a) : undefined)); q = run.catch(() => {}); return run; }; } }
  const go = (v, push = true) => { if (window.DSpeak) DSpeak.stop(); document.onkeydown = null; const ws = document.getElementById("wsheet"); if (ws) ws.parentNode.removeChild(ws); $$("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.v === v)); { const ob = $("#nav .navtabs button.on"), row = ob && ob.parentElement; if (row && row.scrollWidth > row.clientWidth) row.scrollLeft += ob.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - ob.offsetWidth) / 2; } V.onclick = null; V.onchange = null; history[push ? "pushState" : "replaceState"]({ v }, "", "#" + v); views[v]().catch((e) => (V.innerHTML = `<div class="card">✗ ${esc(e.message)}</div>`)); window.scrollTo(0, 0); };
  $("#nav").onclick = (e) => { const l = e.target.closest("button[data-l]"); if (l) { if (l.dataset.l !== lang) { fetch("/api/me/profile", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: l.dataset.l }) }).catch(() => {}); I18N.set(l.dataset.l); } return; } const b = e.target.closest("button[data-v]"); if (b) go(b.dataset.v); };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
  // pages of the learning area (level / item): the phone's Back button goes back step by step inside the app
  const lgo = (v, lv, id, push = true) => { if (window.DSpeak) DSpeak.stop(); document.onkeydown = null; const ws = document.getElementById("wsheet"); if (ws) ws.parentNode.removeChild(ws);
    $$("#nav button").forEach((x) => x.classList.toggle("on", x.dataset.v === v)); V.onclick = null; history[push ? "pushState" : "replaceState"]({ v, lv, id }, "", "#" + v); views[v](lv, id).catch((er) => (V.innerHTML = `<div class="card">✗ ${esc(er.message)}</div>`)); window.scrollTo(0, 0); };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lgo]"); if (!b) return; e.preventDefault(); const [v, lv, id] = JSON.parse(b.dataset.lgo); lgo(v, lv, id); });
  window.addEventListener("popstate", (e) => { const st = e.state || { v: location.hash.slice(1) }; if (!views[st.v]) return; if (st.lv != null || st.id != null) lgo(st.v, st.lv, st.id, false); else go(st.v, false); });
  if (!ME.user.complete) {
    const u = ME.user;
    V.innerHTML = `<div class="card" style="max-width:640px;margin:0 auto"><h2 class="mt0">${icon("user-check")} ${X.cpT}</h2><p class="muted">${X.cpX}</p><form method="post" action="#" id="cpf"><div class="grid g2" style="gap:0 12px">
      <div><label class="f">${X.first}</label><input class="f" name="first_name" required maxlength="50" value="${esc(u.first_name)}"></div><div><label class="f">${X.last}</label><input class="f" name="last_name" required maxlength="50" value="${esc(u.last_name)}"></div>
      <div><label class="f">${X.phone}</label><input class="f de" name="phone" required inputmode="tel" maxlength="30" value="${esc(u.phone || "")}" placeholder="01xxxxxxxxx"></div><div><label class="f">${X.country}</label><input class="f" name="country" required maxlength="60" value="${esc(u.country)}"></div>
      <div><label class="f">${X.city}</label><input class="f" name="city" maxlength="60" value="${esc(u.city)}"></div><div><label class="f">${X.bdate}</label><input class="f" type="date" name="birth_date" required value="${esc(u.birth_date)}" max="${new Date().toISOString().slice(0, 10)}"></div>
      <div><label class="f">${X.bplace}</label><input class="f" name="birth_place" maxlength="60" value="${esc(u.birth_place)}"></div></div><button class="btn gold" style="margin-top:14px">${X.cpSave}</button> <span class="msg" id="cpm"></span></form></div>`;
    $("#cpf").onsubmit = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const r = await post("/api/me/profile", { ...d, profile: 1 }); if (!r.ok) { $("#cpm").className = "msg err"; $("#cpm").textContent = r.error || "✗"; return; } location.reload(); };
    return;
  }
  if (new URLSearchParams(location.search).get("verified")) { history.replaceState(null, "", "/app/" + location.hash); setTimeout(() => { const n = document.createElement("div"); n.className = "card"; n.style.cssText = "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:999;background:#F1FBF5;border-color:#9ED9B8;font-weight:600"; n.textContent = VX[4]; document.body.appendChild(n); setTimeout(() => n.remove(), 5000); }, 300); }
  const start = location.hash.slice(1); go(views[start] && tabs.some((t) => t[0] === start) ? start : "home", false);
})();
