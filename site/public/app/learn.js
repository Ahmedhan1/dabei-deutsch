// Learning area of the student app: learning path, long reading texts (tap a word), exam-style writing,
// Goethe/telc exam training with periodic tests, and series/cartoons with words and questions.
// All content is static (public/learn/*.json, written by hand, built by tools/learn_build.py).
// Progress is kept in this browser (localStorage "dd_learn_u<user id>") and on the server (/api/me/learn), so it follows
// the student to every device and the trainer sees a summary. Also: vocabulary trainer, dictation, daily goal and streak.
window.DDLearn = (ctx) => {
  const { V, lang, esc, icon, api, top, booksTo, C } = ctx;
  // the picture of a topic (drawn once offline, tools/learn_photo.py → /learn/img/gen/<id>.webp); hidden if there is none
  // word lists: one tidy card per word – article in its colour, the word, the meaning, a play button
  const ART = { der: "#2563EB", die: "#DC2626", das: "#16A34A" };
  const wcard = (de, mn) => { const m = String(de).match(/^(der|die|das)\s+(.*)$/);
    return `<div class="wc"><button type="button" class="wcs" data-say="${esc(de)}" aria-label="${L.say}"><svg class="ic" aria-hidden="true"><use href="/assets/icons.svg#i-volume"/></svg></button><div class="wct"><b class="de" dir="ltr">${m ? `<span style="color:${ART[m[1]]}">${m[1]}</span> ${esc(m[2])}` : esc(de)}</b><span>${esc(mn)}</span></div></div>`; };
  const wgrid = (rows) => `<div class="wgrid">${rows.map(([de, mn]) => wcard(de, mn)).join("")}</div>`;
  const pic = (id) => `<img class="cpic" src="/learn/img/gen/${esc(id)}.webp" alt="" loading="lazy" onerror="this.remove()">`;
  const LV = ["A1", "A2", "B1", "B2"];
  const L = {
    ar: { vocSet: "المفردات", vocSetX: "كلمات كل نص قبل ما تقراه: اسمعها، اقلب الكروت، وتتحفظ في مراجعتك.", revT: "المراجعة", revX: "الكلمات اللي جه وقت مراجعتها، والقواعد والنصوص اللي نتيجتك فيها ضعيفة.", vocAdd: (n) => `اتضافت ${n} كلمة لمراجعتك`, gram: "القواعد", gramX: "كل قاعدة: الشرح، الإثبات والنفي والسؤال، الأخطاء المشهورة، فيديوهين، وتمارين بتصحيح وشرح. وبعدها نصوص بتستخدم نفس القاعدة.", gRule: "القاعدة", gForms: "إثبات · نفي · سؤال", gAff: "✔ إثبات", gNeg: "✖ نفي", gQ: "? سؤال", gMist: "أخطاء مشهورة", gVid: "اشرحها بالفيديو", gEx: "تمارين", gUse: "اقرا نصوص فيها القاعدة دي", gRev: "راجع القواعد اللي نتيجتك فيها أقل من 70%", recT: "مقترح ليك", recLow: (s, p) => `نتيجتك في «${s}» ${p}% – راجع التمرين ده تاني:`, recGap: (s) => `لسه مااتمرّنتش كفاية على «${s}» – ابدأ بده:`, recDue: (n) => `عندك ${n} كلمة محتاجة مراجعة النهارده`, spCur: "تدريب الكلام", spCurX: "مواقف زي الامتحان والحياة: اقرا المهمة، حضّر بالتعبيرات، اسمع نموذج، وبعدين سجّل صوتك وقارنه.", spRep: "تكرار الجمل من النصوص", spPrep: "حضّر النقط دي", spPhr: "تعبيرات مفيدة", spModel: "نموذج إجابة (مسجّل)", spModelT: "اعرض نص النموذج", spTurn: "دورك", spRec: "⏺ سجّل", spRecStop: "⏹ وقف التسجيل", spRecHint: "سجّل إجابتك (لحد دقيقتين ونص)، واسمعها وقارنها بالنموذج. التسجيل بيفضل على جهازك بس.", spNoRec: "المتصفح ده مش بيقدر يسجّل – اتكلم بصوت عالي وقيّم نفسك بالقايمة.", spSR: "اتكلم وأنا أكتب اللي قلته", spUsed: "الكلمات المهمة اللي استخدمتها", spWords: "عدد الكلمات اللي اتقالت", spCheck: "قيّم نفسك", spMark: "✓ خلّصت التمرين", spKinds: { vorstellen: "تعريف بالنفس", fragen: "أسئلة وأجوبة", bitten: "طلبات", bild: "وصف صورة", rollenspiel: "لعب أدوار", praesentieren: "عرض / كلام متصل", planen: "تخطيط مع حد", diskutieren: "نقاش ورأي" }, wNote: "دي تمارين على شكل امتحانات Goethe و telc عشان تتعود عليها – مش أسئلة امتحان رسمية.", wVoc: "كلمات للموضوع", preT: "قبل ما تسمع", trLock: "النص بيظهر بعد أول مرة تسمع فيها (أو بعد ما تصحّح الأسئلة)", speedT: "السرعة", kinds: { gespraech: "حوار", telefon: "مكالمة تليفون", durchsage: "إعلان", interview: "مقابلة", monolog: "كلام شخص واحد", nachrichten: "أخبار" }, voicesCr: "الأصوات: Piper (Kerstin، Thorsten – CC0؛ Ramona، Karlsson – M-AILABS)", orderQ: "رتّب الجمل بترتيب النص: دوس على الجمل واحدة ورا التانية", vocT: "كلمات مهمة", exT: "تعبيرات مهمة", gramT: "القواعد في النص", photoBy: "صورة", beruf: "Ausbildung والشغل", berufX: "اتعلّم ألماني المهنة اللي عايز تشتغلها: التمريض، ومساعد الطبيب، والـ IT، والفنادق، والمطبخ، والمحلات، والمخازن، والعربيات. في كل مهنة حوارات بصوت طبيعي، وأهم الكلمات، وجمل الشغل، واختبار كلمات، وفيديوهات رسمية، ومعلومات عن الـ Ausbildung نفسها.", facts: "الـ Ausbildung باختصار", vidsT: "فيديوهات رسمية عن المهنة", linksT: "مصادر رسمية", phr: "جمل بتتقال في الشغل", wtest: "اختبار الكلمات", dlgT: "حوارات من الشغل", tasksT: "تمرين كتابة", needT: "لازم تستخدم الكلمات دي", wayT: "الطريق للـ Ausbildung خطوة بخطوة (الفيزا، الورق، العقد)", wayGo: "افتح دليل ألمانيا", factsNote: "الأرقام للتوجيه بس (ديسمبر 2026) وبتختلف حسب الولاية والشركة. المرجع الرسمي هو المصادر اللي تحت.", kbBook: "كتاب Menschen im Beruf – Pflege B1 في مكتبة B1", unitsN: "حوار", wDone: "اتعلّمت", subs: "الترجمة على الفيديو", subsTip: "لو الترجمة العربي مش ظاهرة: ⚙️ في الفيديو ← Untertitel/Subtitles ← Automatisch übersetzen ← Arabisch.", noSubs: "بدون", anki: "⬇️ تصدير لـ Anki", ankiX: "ملف كلماتك (ألماني – معنى – قواعد). افتح Anki ← File ← Import واختار الملف.", saveAll: "⭐ احفظ كل الكلمات", savedAll: (n) => `اتحفظ ${n} كلمة في «كلماتي» ✓`, flip: "اقلب الكارت", fcHint: "دوس على الكارت أو المسافة عشان تقلبه", hear: "استماع", hearX: "حوارات من الحياة اليومية بأصوات ألمانية طبيعية (راجل وست)، وبعدها أسئلة زي الامتحان.", trans: "اعرض النص", hideT: "إخفاء النص", sitT: "الموقف", linesN: "جملة", hearTip: "أول مرة اسمع من غير النص.", plT: "قوايم كاملة", plX: "قوايم وحلقات رسمية من DW و Easy German وقنوات الكرتون (Heidi، Mascha، Biene Maja) بتشتغل جوه المنصة – الحلقة اللي بعدها بتشتغل لوحدها.", plTip: "اتفرّج على حلقة أو اتنين في اليوم، شغّل الترجمة الألماني (CC)، واكتب 3 كلمات جديدة في «كلماتي».", plDone: "✓ اتفرّجت النهارده", plN: "قايمة", speakL: "نطق", speakX: "اسمع الجملة وكرّرها بصوتك – المتصفح بيسمعك ويوريك الكلمات اللي نطقتها صح.", talk: "اتكلم دلوقتي", listening: "بسمعك…", heard: "سمعت", noSR: "المتصفح ده مش بيقدر يسمعك (جرّب Chrome). قول الجملة بصوت عالي وقيّم نفسك:", selfR: ["👍 كويس", "🙂 نص نص", "👎 لسه"], speakDone: (p) => `خلّصت تمرين النطق: ${p}%`, readIt: "اقرا الجملة بصوت عالي:", toTrainer: "ابعته للترينر", sentT: "اتبعت ✓ – الترينر هيرد عليك في «الرسايل».", selfT: "مراجعة سريعة وانت بتكتب", cWords: "عدد الكلمات", cHello: "تحية في الأول (Liebe… / Sehr geehrte…)", cBye: "تحية في الآخر (Viele Grüße…)", cConn: "كلمات ربط (weil, dass, deshalb …)", cCaps: "الجمل بتبدأ بحرف كبير", best: "أحسن نتيجة", cont: "كمّل", sents: "جملة", vocab: "كلماتي", wordsX: "الكلمات اللي حفظتها من القراءة والفيديوهات – بتتراجع في الوقت المناسب عشان متتنسيش.", dict: "إملاء", dictX: "اسمع جملة من النص واكتبها – أحسن تمرين للسمع والإملاء مع بعض.", streak: "يوم ورا بعض", streak1: "يوم", goal: "هدف النهارده", goalX: (a, b) => `${a} من ${b} أنشطة`, due: "كلمات عليها الدور", review: "راجع", typeIt: "اكتب الكلمة", show: "اعرض المعنى", knew: "✓ عارفها", forgot: "✗ لسه", learned: "اتحفظت", total: "كل الكلمات", starter: (l) => `ضيف كلمات مستوى ${l}`, emptyW: "لسه مفيش كلمات محفوظة. دوس على أي كلمة في نص قراءة واحفظها، أو ضيف كلمات المستوى.", noneDue: "مفيش كلمات عليها الدور دلوقتي. برافو!", practiceAll: "اتمرّن على الكل", finished: "خلّصت المراجعة", sentence: (a, b) => `جملة ${a} من ${b}`, play: "اسمع", showS: "اعرض الجملة", nextS: "الجملة الجاية", yourA: "اكتب اللي سمعته…", noVoice: "جهازك مفيهوش صوت ألماني – دوس «اعرض الجملة» وانقلها، أو جرّب من الموبايل.", dictDone: (p) => `خلّصت الإملاء: ${p}%`, art: "مع الأداة", saveW: "احفظ", sync: "تقدّمك محفوظ على حسابك ويظهر على أي جهاز.", wrongCase: "انتبه للحروف الكبيرة والصغيرة", learn: "مسار التعلّم", read: "القراءة", write: "الكتابة", prep: "تدريب الامتحان", fun: "مسلسلات وكرتون", learnX: "كل اللي تعمله في المستوى ده بالترتيب – ابدأ من أول خطوة مش خالصة.", today: "النهارده", todayX: "الخطوة الجاية في مسارك", go: "ابدأ", done: "خلصان", open: "افتح", min: "دقيقة", words: "كلمة", qs: "سؤال", back: "رجوع", tap: "دوس على أي كلمة تشوف معناها وتصريفها.", listen: "اسمع النص", slow: "أبطأ", stop: "وقف", check: "صحّح", again: "حاول تاني", result: (a, b) => `${a} من ${b} صح`, questions: "أسئلة على النص", save: "☆ احفظ الكلمة", saved: "★ اتحفظت", myWords: "كلماتي من القراءة", none: "مفيش", say: "انطق", step: "خطوة", books: "الكتاب والفصل", booksX: "كمّل من الكتاب التفاعلي (Kursbuch) بالصوت والحلول.", kompass: "بوصلة القواعد", kompassX: "اتعلّم القاعدة اللي عليها الدور بفيديو وشرح.", readX: "نصوص طويلة بصور: دوس على كلمة تشوف ترجمتها، وبعدين جاوب على الأسئلة.", writeX: "مواضيع زي الامتحان بالظبط، مع تعبيرات جاهزة، قائمة مراجعة، ونموذج إجابة.", funX: "مسلسلات وكرتون وفيديوهات ألماني جوه المنصة، مع أهم الكلمات وأسئلة.", testX: "اختبار قصير كل فترة يوريك وصلت لفين.", prepX: "شكل امتحان جوته و telc، نصايح لكل جزء، ونماذج امتحانات رسمية.", tests: "اختبارات دورية", task: "المطلوب", points: "لازم تكتب عن", red: "تعبيرات تساعدك (دوس عشان تضيفها)", checklist: "قبل ما تبعت", model: "نموذج إجابة", showModel: "اعرض نموذج الإجابة", send: "ابعت للتصحيح", sending: "بيتصحح…", wc: "كلمة", target: "المطلوب", timer: "تايمر", ownText: "اكتب هنا…", noAi: "التصحيح مش متاح دلوقتي – قارن بنموذج الإجابة أو ابعته للترينر في الواجبات.", steps: "الطريقة", exam: "الامتحان", parts: "أجزاء الامتحان", official: "نماذج امتحانات رسمية (ببلاش)", kb: "امتحان تجريبي في الكتاب (بالصوت والحل)", tips: "نصايح عامة", telc: "telc", start: "ابدأ الاختبار", watchT: "وانت بتتفرج", wordsT: "أهم الكلمات والجمل", qT: "أسئلة", all: "الكل", more: "المزيد من المصدر", how: "إزاي تستفيد", lvl: "مستوى", progress: "التقدّم في المستوى", mark: "علّم إنك خلصته" },
    en: { vocSet: "Vocabulary", vocSetX: "The key words of each text before you read it: listen, flip the cards, and they stay in your review.", revT: "Revision", revX: "Words that are due, and the grammar and texts where your score was low.", vocAdd: (n) => `${n} words added to your review`, gram: "Grammar", gramX: "Every topic: the rule, affirmative / negative / question forms, typical mistakes, two videos and exercises with explanations – then texts that use it.", gRule: "The rule", gForms: "Affirmative · negative · question", gAff: "✔ Affirmative", gNeg: "✖ Negative", gQ: "? Question", gMist: "Typical mistakes", gVid: "Explained on video", gEx: "Exercises", gUse: "Read texts that use this rule", gRev: "Review the topics where you scored under 70%", recT: "Recommended for you", recLow: (s, p) => `Your score in “${s}” is ${p}% – repeat this one:`, recGap: (s) => `You have practised “${s}” least – start here:`, recDue: (n) => `${n} words are due for review today`, spCur: "Speaking practice", spCurX: "Exam and real-life situations: read the task, prepare with the phrases, listen to a model, then record yourself and compare.", spRep: "Repeat sentences from the texts", spPrep: "Prepare these points", spPhr: "Useful phrases", spModel: "Model answer (recorded)", spModelT: "Show model text", spTurn: "Your turn", spRec: "⏺ Record", spRecStop: "⏹ Stop recording", spRecHint: "Record your answer (up to 2½ minutes), listen back and compare it with the model. The recording stays on your device.", spNoRec: "This browser can't record – speak aloud and rate yourself with the checklist.", spSR: "Speak and I'll write down what you said", spUsed: "Key words you used", spWords: "Words recognised", spCheck: "Rate yourself", spMark: "✓ I did this task", spKinds: { vorstellen: "Introducing yourself", fragen: "Questions & answers", bitten: "Requests", bild: "Describing a picture", rollenspiel: "Role play", praesentieren: "Talk / presentation", planen: "Planning together", diskutieren: "Discussion & opinion" }, wNote: "Practice tasks in the format of the Goethe and telc exams – not official exam questions.", wVoc: "Words for this task", preT: "Before you listen", trLock: "The transcript opens after your first listen (or after you check the questions)", speedT: "Speed", kinds: { gespraech: "Conversation", telefon: "Phone call", durchsage: "Announcement", interview: "Interview", monolog: "Monologue", nachrichten: "News" }, voicesCr: "Voices: Piper (Kerstin, Thorsten – CC0; Ramona, Karlsson – M-AILABS)", orderQ: "Put the sentences in the order of the text: tap them one after another", vocT: "Key words", exT: "Useful expressions", gramT: "Grammar in this text", photoBy: "Photo", beruf: "Ausbildung & work", berufX: "Learn the German of the job you want: nursing, medical assistant, IT, hotels, kitchen, retail, warehouse and cars. Every job has dialogues with natural voices, key words, phrases for work, a word test, official videos and facts about the Ausbildung itself.", facts: "The Ausbildung in short", vidsT: "Official videos about the job", linksT: "Official sources", phr: "Phrases you use at work", wtest: "Word test", dlgT: "Dialogues from work", tasksT: "Writing task", needT: "Use these words", wayT: "The way to an Ausbildung step by step (visa, documents, contract)", wayGo: "Open the Germany guide", factsNote: "Figures are for orientation (December 2026) and differ by state and employer. The official sources below are binding.", kbBook: "The book Menschen im Beruf – Pflege B1 in the B1 library", unitsN: "dialogues", wDone: "learned", subs: "Subtitles", subsTip: "If Arabic subtitles don't appear: ⚙️ in the video → Subtitles → Auto-translate → Arabic.", noSubs: "Off", anki: "⬇️ Export to Anki", ankiX: "A file of your words (German – meaning – grammar). In Anki: File → Import and choose the file.", saveAll: "⭐ Save all words", savedAll: (n) => `${n} words saved to “My words” ✓`, flip: "Flip the card", fcHint: "Tap the card or press space to flip it", hear: "Listening", hearX: "Everyday dialogues with natural German voices (a man and a woman), then exam-style questions.", trans: "Show transcript", hideT: "Hide transcript", sitT: "Situation", linesN: "lines", hearTip: "The first time, listen without the transcript.", plT: "Full playlists", plX: "Official playlists from DW, Easy German and the cartoon studios (Heidi, Masha, Maya the Bee), playing inside the platform – the next episode starts by itself.", plTip: "Watch one or two episodes a day, switch on German subtitles (CC) and add 3 new words to “My words”.", plDone: "✓ Watched today", plN: "playlist", speakL: "Speaking", speakX: "Listen to the sentence and repeat it – the browser listens and shows which words came out right.", talk: "Speak now", listening: "Listening…", heard: "I heard", noSR: "This browser can't listen (try Chrome). Say the sentence aloud and rate yourself:", selfR: ["👍 Good", "🙂 So-so", "👎 Not yet"], speakDone: (p) => `Speaking practice finished: ${p}%`, readIt: "Read the sentence aloud:", toTrainer: "Send to my trainer", sentT: "Sent ✓ – your trainer will answer in Messages.", selfT: "Quick check while you write", cWords: "Word count", cHello: "Greeting at the start (Liebe… / Sehr geehrte…)", cBye: "Closing at the end (Viele Grüße…)", cConn: "Linking words (weil, dass, deshalb …)", cCaps: "Sentences start with a capital letter", best: "Best score", cont: "Continue", sents: "sentences", vocab: "My words", wordsX: "Words you saved from reading and videos – reviewed at the right time so you don't forget them.", dict: "Dictation", dictX: "Listen to a sentence from the text and write it – listening and spelling in one exercise.", streak: "days in a row", streak1: "day in a row", goal: "Today's goal", goalX: (a, b) => `${a} of ${b} activities`, due: "words to review", review: "Review", typeIt: "Type the word", show: "Show meaning", knew: "✓ I knew it", forgot: "✗ Not yet", learned: "learned", total: "all words", starter: (l) => `Add ${l} words`, emptyW: "No saved words yet. Tap any word in a reading text and save it, or add the words of your level.", noneDue: "Nothing to review right now. Well done!", practiceAll: "Practise all", finished: "Review finished", sentence: (a, b) => `Sentence ${a} of ${b}`, play: "Listen", showS: "Show sentence", nextS: "Next sentence", yourA: "Write what you hear…", noVoice: "Your device has no German voice – tap «Show sentence» and copy it, or try on your phone.", dictDone: (p) => `Dictation finished: ${p}%`, art: "with the article", saveW: "Save", sync: "Your progress is saved to your account and shows on every device.", wrongCase: "Watch capital and small letters", learn: "Learning path", read: "Reading", write: "Writing", prep: "Exam training", fun: "Series & cartoons", learnX: "Everything for this level in order – start with the first step that isn't done.", today: "Today", todayX: "Your next step", go: "Start", done: "Done", open: "Open", min: "min", words: "words", qs: "questions", back: "Back", tap: "Tap any word to see its meaning and forms.", listen: "Listen to the text", slow: "Slower", stop: "Stop", check: "Check", again: "Try again", result: (a, b) => `${a} of ${b} correct`, questions: "Questions on the text", save: "☆ Save word", saved: "★ Saved", myWords: "My words from reading", none: "none", say: "Say it", step: "Step", books: "Book & chapter", booksX: "Continue in the interactive Kursbuch with audio and answer keys.", kompass: "Grammar Compass", kompassX: "Learn the next grammar topic with a video and explanation.", readX: "Long texts with pictures: tap a word for its translation, then answer the questions.", writeX: "Exactly like the exam, with ready phrases, a checklist and a model answer.", funX: "Series, cartoons and German videos inside the platform, with key words and questions.", testX: "A short test every few weeks shows how far you've come.", prepX: "Goethe and telc exam formats, tips for every part and official model tests.", tests: "Periodic tests", task: "Task", points: "Write about", red: "Useful phrases (tap to add)", checklist: "Before you send", model: "Model answer", showModel: "Show model answer", send: "Send for correction", sending: "Correcting…", wc: "words", target: "target", timer: "Timer", ownText: "Write here…", noAi: "Correction is not available right now – compare with the model answer or send it to your trainer as homework.", steps: "How it works", exam: "Exam", parts: "Exam parts", official: "Official model tests (free)", kb: "Practice test in the book (with audio and key)", tips: "General tips", telc: "telc", start: "Start the test", watchT: "While watching", wordsT: "Key words and phrases", qT: "Questions", all: "All", more: "More from the source", how: "How to use it", lvl: "Level", progress: "Progress in this level", mark: "Mark as done" },
    de: { vocSet: "Wortschatz", vocSetX: "Die Schlüsselwörter jedes Textes vor dem Lesen: anhören, Karten umdrehen – sie bleiben in deiner Wiederholung.", revT: "Wiederholung", revX: "Fällige Wörter sowie Grammatik und Texte mit schwachem Ergebnis.", vocAdd: (n) => `${n} Wörter zu deiner Wiederholung hinzugefügt`, gram: "Grammatik", gramX: "Zu jedem Thema: Regel, Aussage / Verneinung / Frage, typische Fehler, zwei Videos und Übungen mit Erklärung – danach Texte, die die Regel benutzen.", gRule: "Regel", gForms: "Aussage · Verneinung · Frage", gAff: "✔ Aussage", gNeg: "✖ Verneinung", gQ: "? Frage", gMist: "Typische Fehler", gVid: "Im Video erklärt", gEx: "Übungen", gUse: "Texte mit dieser Regel lesen", gRev: "Wiederhole die Themen unter 70 %", recT: "Empfohlen für dich", recLow: (s, p) => `Dein Ergebnis in „${s}“: ${p}% – wiederhole diese Übung:`, recGap: (s) => `„${s}“ hast du am wenigsten geübt – fang hier an:`, recDue: (n) => `${n} Wörter sind heute zum Wiederholen dran`, spCur: "Sprechtraining", spCurX: "Situationen aus Prüfung und Alltag: Aufgabe lesen, mit Redemitteln vorbereiten, Musterlösung hören, dann sich selbst aufnehmen und vergleichen.", spRep: "Sätze aus den Texten nachsprechen", spPrep: "Bereiten Sie diese Punkte vor", spPhr: "Redemittel", spModel: "Musterlösung (Aufnahme)", spModelT: "Text der Musterlösung zeigen", spTurn: "Jetzt Sie", spRec: "⏺ Aufnehmen", spRecStop: "⏹ Aufnahme beenden", spRecHint: "Nehmen Sie Ihre Antwort auf (bis 2½ Minuten), hören Sie sie an und vergleichen Sie mit der Musterlösung. Die Aufnahme bleibt auf Ihrem Gerät.", spNoRec: "Dieser Browser kann nicht aufnehmen – sprechen Sie laut und bewerten Sie sich mit der Checkliste.", spSR: "Sprechen – ich schreibe mit", spUsed: "Verwendete Schlüsselwörter", spWords: "Erkannte Wörter", spCheck: "Selbstcheck", spMark: "✓ Aufgabe gemacht", spKinds: { vorstellen: "Sich vorstellen", fragen: "Fragen & Antworten", bitten: "Bitten", bild: "Bildbeschreibung", rollenspiel: "Rollenspiel", praesentieren: "Vortrag / Monolog", planen: "Gemeinsam planen", diskutieren: "Diskussion & Meinung" }, wNote: "Übungsaufgaben im Format der Goethe- und telc-Prüfungen – keine offiziellen Prüfungsaufgaben.", wVoc: "Wortschatz zur Aufgabe", preT: "Vor dem Hören", trLock: "Der Text öffnet sich nach dem ersten Hören (oder nach dem Prüfen der Fragen)", speedT: "Tempo", kinds: { gespraech: "Gespräch", telefon: "Telefonat", durchsage: "Durchsage", interview: "Interview", monolog: "Monolog", nachrichten: "Nachrichten" }, voicesCr: "Stimmen: Piper (Kerstin, Thorsten – CC0; Ramona, Karlsson – M-AILABS)", orderQ: "Bringen Sie die Sätze in die Reihenfolge des Textes: tippen Sie sie nacheinander an", vocT: "Wichtige Wörter", exT: "Wichtige Ausdrücke", gramT: "Grammatik im Text", photoBy: "Foto", beruf: "Ausbildung & Beruf", berufX: "Lerne das Deutsch für deinen Wunschberuf: Pflege, MFA, IT, Hotel, Küche, Handel, Lager und Kfz. Zu jedem Beruf gibt es Dialoge mit natürlichen Stimmen, wichtige Wörter, Sätze für den Arbeitsalltag, einen Wortschatztest, offizielle Videos und Infos zur Ausbildung.", facts: "Die Ausbildung kurz", vidsT: "Offizielle Videos zum Beruf", linksT: "Offizielle Quellen", phr: "Sätze für den Arbeitsalltag", wtest: "Wortschatztest", dlgT: "Dialoge aus dem Beruf", tasksT: "Schreibaufgabe", needT: "Diese Wörter sollen vorkommen", wayT: "Der Weg zur Ausbildung Schritt für Schritt (Visum, Unterlagen, Vertrag)", wayGo: "Deutschland-Guide öffnen", factsNote: "Die Zahlen dienen der Orientierung (Dezember 2026) und unterscheiden sich je nach Bundesland und Betrieb. Verbindlich sind die offiziellen Quellen unten.", kbBook: "Das Buch Menschen im Beruf – Pflege B1 in der B1-Bibliothek", unitsN: "Dialoge", wDone: "gelernt", subs: "Untertitel", subsTip: "Wenn keine arabischen Untertitel erscheinen: ⚙️ im Video → Untertitel → Automatisch übersetzen → Arabisch.", noSubs: "Aus", anki: "⬇️ Für Anki exportieren", ankiX: "Eine Datei mit deinen Wörtern (Deutsch – Bedeutung – Grammatik). In Anki: Datei → Importieren.", saveAll: "⭐ Alle Wörter speichern", savedAll: (n) => `${n} Wörter unter „Meine Wörter“ gespeichert ✓`, flip: "Karte umdrehen", fcHint: "Tippe auf die Karte oder drück die Leertaste", hear: "Hören", hearX: "Alltagsdialoge mit natürlichen deutschen Stimmen (Mann und Frau), danach Fragen wie in der Prüfung.", trans: "Text zeigen", hideT: "Text ausblenden", sitT: "Situation", linesN: "Sätze", hearTip: "Beim ersten Mal ohne Text hören.", plT: "Ganze Playlists", plX: "Offizielle Playlists von DW, Easy German und den Zeichentrick-Studios (Heidi, Mascha, Biene Maja), direkt in der Plattform – die nächste Folge startet von selbst.", plTip: "Schau ein bis zwei Folgen am Tag, schalte deutsche Untertitel (CC) ein und notiere 3 neue Wörter unter „Meine Wörter“.", plDone: "✓ Heute geschaut", plN: "Playlist", speakL: "Sprechen", speakX: "Hör den Satz und sprich ihn nach – der Browser hört zu und zeigt, welche Wörter richtig waren.", talk: "Jetzt sprechen", listening: "Ich höre zu…", heard: "Gehört", noSR: "Dieser Browser kann nicht zuhören (probier Chrome). Sprich den Satz laut und bewerte dich selbst:", selfR: ["👍 Gut", "🙂 Geht so", "👎 Noch nicht"], speakDone: (p) => `Sprechtraining fertig: ${p}%`, readIt: "Lies den Satz laut:", toTrainer: "An meinen Trainer schicken", sentT: "Gesendet ✓ – dein Trainer antwortet unter «Nachrichten».", selfT: "Schnellcheck beim Schreiben", cWords: "Wortzahl", cHello: "Anrede am Anfang (Liebe… / Sehr geehrte…)", cBye: "Gruß am Ende (Viele Grüße…)", cConn: "Konnektoren (weil, dass, deshalb …)", cCaps: "Sätze beginnen groß", best: "Beste Bewertung", cont: "Weiter", sents: "Sätze", vocab: "Meine Wörter", wordsX: "Wörter, die du beim Lesen und bei den Videos gemerkt hast – zur richtigen Zeit wiederholt, damit du sie nicht vergisst.", dict: "Diktat", dictX: "Hör einen Satz aus dem Text und schreib ihn – Hören und Rechtschreibung in einer Übung.", streak: "Tage in Folge", streak1: "Tag in Folge", goal: "Tagesziel", goalX: (a, b) => `${a} von ${b} Aktivitäten`, due: "Wörter zum Wiederholen", review: "Wiederholen", typeIt: "Wort schreiben", show: "Bedeutung zeigen", knew: "✓ Gewusst", forgot: "✗ Noch nicht", learned: "gelernt", total: "alle Wörter", starter: (l) => `Wörter ${l} hinzufügen`, emptyW: "Noch keine Wörter gemerkt. Tippe in einem Lesetext auf ein Wort und merk es dir, oder füg die Wörter deines Niveaus hinzu.", noneDue: "Gerade nichts zu wiederholen. Super!", practiceAll: "Alle üben", finished: "Wiederholung fertig", sentence: (a, b) => `Satz ${a} von ${b}`, play: "Anhören", showS: "Satz zeigen", nextS: "Nächster Satz", yourA: "Schreib, was du hörst…", noVoice: "Dein Gerät hat keine deutsche Stimme – tippe auf «Satz zeigen» und schreib ihn ab, oder probier es am Handy.", dictDone: (p) => `Diktat fertig: ${p}%`, art: "mit Artikel", saveW: "Merken", sync: "Dein Fortschritt ist in deinem Konto gespeichert und auf jedem Gerät da.", wrongCase: "Achte auf Groß- und Kleinschreibung", learn: "Mein Lernweg", read: "Lesen", write: "Schreiben", prep: "Prüfungstraining", fun: "Serien & Cartoons", learnX: "Alles für dein Niveau in der richtigen Reihenfolge – fang mit dem ersten offenen Schritt an.", today: "Heute", todayX: "Dein nächster Schritt", go: "Los", done: "Erledigt", open: "Öffnen", min: "Min.", words: "Wörter", qs: "Fragen", back: "Zurück", tap: "Tippe auf ein Wort: Bedeutung und Formen.", listen: "Text anhören", slow: "Langsamer", stop: "Stopp", check: "Prüfen", again: "Nochmal", result: (a, b) => `${a} von ${b} richtig`, questions: "Fragen zum Text", save: "☆ Wort merken", saved: "★ Gemerkt", myWords: "Meine Wörter aus den Texten", none: "keine", say: "Aussprechen", step: "Schritt", books: "Buch & Kapitel", booksX: "Weiter im interaktiven Kursbuch mit Audio und Lösungen.", kompass: "Grammatik-Kompass", kompassX: "Das nächste Grammatikthema mit Video und Erklärung.", readX: "Lange Texte mit Bildern: Wort antippen, Übersetzung sehen, dann Fragen beantworten.", writeX: "Wie in der Prüfung, mit Redemitteln, Checkliste und Musterlösung.", funX: "Serien, Cartoons und Videos auf Deutsch direkt hier, mit Wörtern und Fragen.", testX: "Alle paar Wochen ein kurzer Test: Wo stehst du?", prepX: "Prüfungsformate von Goethe und telc, Tipps zu jedem Teil und offizielle Modellsätze.", tests: "Zwischentests", task: "Aufgabe", points: "Inhaltspunkte", red: "Redemittel (antippen zum Einfügen)", checklist: "Vor dem Abschicken", model: "Musterlösung", showModel: "Musterlösung zeigen", send: "Korrigieren lassen", sending: "Wird korrigiert…", wc: "Wörter", target: "Ziel", timer: "Timer", ownText: "Hier schreiben…", noAi: "Die Korrektur ist gerade nicht verfügbar – vergleiche mit der Musterlösung oder schick den Text als Hausaufgabe an deinen Trainer.", steps: "So geht's", exam: "Prüfung", parts: "Prüfungsteile", official: "Offizielle Modellsätze (kostenlos)", kb: "Übungstest im Buch (mit Audio und Lösungen)", tips: "Allgemeine Tipps", telc: "telc", start: "Test starten", watchT: "Beim Sehen", wordsT: "Wichtige Wörter und Sätze", qT: "Fragen", all: "Alle", more: "Mehr bei der Quelle", how: "So lernst du damit", lvl: "Niveau", progress: "Fortschritt im Niveau", mark: "Als erledigt markieren" },
  }[lang];
  const tx = (o) => (o ? o[lang] || o.en || "" : "");
  const txa = (o) => (o ? (lang === "de" ? o.en : o[lang] || o.en) : "");   // explanations exist in ar/en
  // --- progress (this browser)
  const LKEY = "dd_learn" + (ctx.uid ? "_u" + ctx.uid : "");
  if (ctx.uid) try { localStorage.removeItem("dd_learn"); } catch {}   // the old key was shared by every account of the browser (it is on the server)
  const P = (() => { try { return JSON.parse(localStorage.getItem(LKEY) || "{}"); } catch { return {}; } })();
  const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), today = () => iso(new Date());
  let pushT = null, dirty = false;
  const flush = () => { if (!dirty) return; dirty = false; clearTimeout(pushT); fetch("/api/me/learn", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: P }) }).then((r) => { if (!r.ok) dirty = true; }).catch(() => { dirty = true; }); };
  const push = () => { dirty = true; clearTimeout(pushT); pushT = setTimeout(flush, 1200); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  const save = (sync = true) => { try { localStorage.setItem(LKEY, JSON.stringify(P)); } catch {} if (sync) push(); };
  const tick = () => { const D = (P.days = P.days || {}); D[today()] = (D[today()] || 0) + 1; };
  const mark = (k, id, v = 1) => { (P[k] = P[k] || {})[id] = v; tick(); save(); };
  const got = (k, id) => P[k] && P[k][id] != null;
  // what the server has (another device) + this browser: best score, every word (0 = removed), newest card state
  const merge = (S) => {
    if (!S || typeof S !== "object") return; const M = (k) => (P[k] = P[k] && typeof P[k] === "object" ? P[k] : {});
    for (const k of ["read", "test", "dict", "write", "speak", "hear", "gram", "voc", "mock"]) for (const [id, v] of Object.entries(S[k] || {})) if (typeof v === "number" && !(M(k)[id] >= v)) M(k)[id] = v;
    for (const k of ["fun", "words"]) for (const [id, v] of Object.entries(S[k] || {})) if (!(id in M(k))) M(k)[id] = v;
    for (const [d, v] of Object.entries(S.days || {})) if (!(M("days")[d] >= v)) M("days")[d] = v;
    for (const [w, v] of Object.entries(S.srs || {})) if (v && (!M("srs")[w] || (v.t || 0) > (M("srs")[w].t || 0))) M("srs")[w] = v;
    if (S.goal && !P.goal) P.goal = S.goal;
  };
  const synced = fetch("/api/me/learn").then((r) => (r.ok ? r.json() : null)).then((r) => { if (!r || !r.ok) return; const before = JSON.stringify(r.data || {}); merge(r.data); save(false); if (JSON.stringify(P) !== before) push(); }).catch(() => {});
  const ready = Promise.race([synced, new Promise((r) => setTimeout(r, 2500))]);
  const streak = () => { const D = P.days || {}; let n = 0, t = new Date(); if (!D[iso(t)]) t = new Date(t - 864e5); while (D[iso(t)] && n < 999) { n++; t = new Date(t - 864e5); } return n; };
  // vocabulary trainer: saved words with Leitner boxes (0 → 6), next review after 0, 1, 2, 4, 8, 16, 32 days
  const IV = [0, 1, 2, 4, 8, 16, 32].map((d) => d * 864e5);
  const deck = () => Object.entries(P.words || {}).filter(([, v]) => v).map(([de, v]) => ({ de, g: v[0] || "", ar: v[1] || "", en: v[2] || "", s: (P.srs || {})[de] || { b: 0, d: 0 } }));
  const isDue = (w) => (w.s.d || 0) <= Date.now();
  // --- data
  const cache = {};
  // what this student may open (server: entitlements() in _worker.js): all = staff/preview, paid = enrolled levels,
  // trial = the A1.1 sample only. The server refuses every other file; here we only load what is allowed and say why
  // the rest is locked.
  const ENT = ctx.ent || { all: false, paid: false, trial: false, levels: [] };
  const isOpen = (l) => ENT.all || (ENT.levels || []).includes(l);
  const KX = { ar: { lock: "المستوى ده مش في اشتراكك", lockX: "اشتراكك بيفتح {L}. عشان تفتح المستوى ده اختار باقة فيها.", trial: "إنت في التجربة المجانية", trialX: "مفتوح لك تذوّق صغير من A1: قاعدتين جرامر، شوية قراءة واستماع وكتابة، ٣ فيديوهات وكتاب A1.1. باقي A1 ظاهر لك مقفول 🔒، وهو وكل المستويات التانية بيتفتحوا بالاشتراك.", none: "اللي هنا بيتفتح في التجربة المجانية أو بعد الاشتراك.", go: "شوف الباقات", start: "ابدأ التجربة المجانية", paidOnly: "ألمانية المهن والأوسبيلدونج جزء من الباقات المدفوعة." },
    en: { lock: "This level is not in your plan", lockX: "Your plan opens {L}. Choose a package that includes this level to open it.", trial: "You are on the free trial", trialX: "A small taste of A1 is open for you: 2 grammar rules, some reading, listening and writing, 3 videos and book A1.1. The rest of A1 is shown locked 🔒; it and all other levels open with a subscription.", none: "This opens with the free trial or a subscription.", go: "See packages", start: "Start the free trial", paidOnly: "German for jobs and Ausbildung is part of the paid packages." },
    de: { lock: "Dieses Niveau ist nicht in deinem Paket", lockX: "Dein Paket öffnet {L}. Wähle ein Paket mit diesem Niveau, um es zu öffnen.", trial: "Du testest gerade kostenlos", trialX: "Für dich ist eine kleine A1-Kostprobe offen: 2 Grammatikregeln, etwas Lesen, Hören und Schreiben, 3 Videos und Buch A1.1. Der Rest von A1 ist gesperrt sichtbar 🔒 und öffnet sich wie alle anderen Niveaus mit einem Abo.", none: "Das öffnet sich mit dem kostenlosen Test oder einem Abo.", go: "Pakete ansehen", start: "Kostenlos testen", paidOnly: "Deutsch für Beruf und Ausbildung gehört zu den bezahlten Paketen." } }[lang];
  const lockCard = (x) => `<div class="card lockc" style="border:2px solid var(--gold);background:#FFFBEA;margin-bottom:14px"><h3 class="mt0">🔒 ${x.t}</h3><p class="muted">${x.x}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${x.start ? `<button type="button" class="btn gold sm" data-trialstart>${KX.start}</button>` : ""}<a class="btn ${x.start ? "soft" : "gold"} sm" href="#shop" data-go="shop">${KX.go}</a></div></div>`;
  const trialNote = () => `<div class="card" style="border:1px dashed var(--gold);background:#FFFBEA;margin-bottom:14px"><b>⭐ ${KX.trial}</b><p class="muted small" style="margin:6px 0 0">${KX.trialX}</p><a class="btn gold sm" style="margin-top:8px" href="#shop" data-go="shop">${KX.go}</a></div>`;
  const levelGate = (lv) => (isOpen(lv) ? "" : ENT.trial && lv === "A1" ? trialNote() : lockCard(ENT.paid ? { t: KX.lock, x: KX.lockX.replace("{L}", (ENT.levels || []).join(", ")) } : ENT.trial ? { t: KX.lock, x: KX.trialX } : { t: KX.lock, x: KX.none, start: true }));
  // the trial sees the rest of A1 too – blurred, with a lock and the way to subscribe (titles only, bucket teaser)
  const trialA1 = (lv) => ENT.trial && !ENT.all && !isOpen("A1") && lv === "A1";
  const TQ = { ar: ["🔒 مقفول – بيتفتح بالاشتراك", "اشترك وافتح الكل", (n) => `+${n} درس كمان في A1 مستنيينك`], en: ["🔒 Locked – opens with a subscription", "Subscribe to open everything", (n) => `+${n} more A1 lessons are waiting`], de: ["🔒 Gesperrt – öffnet sich mit einem Abo", "Abo abschließen und alles öffnen", (n) => `+${n} weitere A1-Lektionen warten`] }[lang] || [];
  const teaser = () => cache.__teaser || (cache.__teaser = Promise.all(["grammar", "reading", "listening", "writing", "speaking", "fun", "exams"].map((n) => fetch("/learn/lv/teaser/" + n + ".json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}))))
    .then(([g, r, h, w, sp, f, e]) => { const ti = (a, ...k) => (a || []).map((x) => k.map((q) => x[q]).find(Boolean)).filter(Boolean);
      const rd = ti(r.texts, "title", "t"); return { gram: ti(g.topics, "de", "title"), voc: rd, read: rd, dict: rd, hear: ti(h.items, "t", "title"), write: ti(w.tasks, "exam", "title"), speak: ti(sp.units, "title", "t"), fun: ti(f.items, "t", "title"), test: ti(((e.tests || {}).A1), "t", "title") }; }));
  const lockBtn = (t) => `<a class="btn soft sm paylock" href="#shop" data-go="shop" aria-label="${esc(TQ[0])}" title="${esc(TQ[0])}"><span class="pli" aria-hidden="true">🔒</span> <span class="plt">${esc(t)}</span></a>`;
  const teaseCard = (list) => !list || !list.length ? "" : `<div class="card paycard" style="margin-top:14px"><div class="plg">${list.slice(0, 12).map(lockBtn).join("")}</div><div class="plcta"><b>${esc(TQ[2](list.length))}</b><span class="muted small">${esc(TQ[0])}</span><a class="btn gold" href="#shop" data-go="shop">${esc(TQ[1])} →</a></div></div>`;
  const fetchJ = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error("locked " + r.status))));
  const mergeJ = (parts) => { const o = {};
    for (const d of parts) for (const [k, v] of Object.entries(d || {})) {
      if (Array.isArray(v)) { const a = Array.isArray(o[k]) ? o[k] : (o[k] = []), seen = new Set(a.map((x) => x && x.id)); for (const x of v) if (!(x && x.id && seen.has(x.id))) a.push(x); }
      else if (v && typeof v === "object" && o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) { for (const [kk, vv] of Object.entries(v)) o[k][kk] = Array.isArray(vv) && Array.isArray(o[k][kk]) ? mergeJ([{ x: o[k][kk] }, { x: vv }]).x : vv; }
      else if (!(k in o)) o[k] = v;
    } return o; };
  const data = (n) => cache[n] || (cache[n] = ENT.all ? fetchJ("/learn/" + n + ".json")
    : n === "beruf" ? fetchJ("/learn/lv/paid/beruf.json")
    : Promise.all(["common", ...(ENT.levels || []), ...((ENT.trial || ENT.paid) && !(ENT.levels || []).includes("A1") ? ["trial"] : [])].map((b) => fetchJ("/learn/lv/" + b + "/" + n + ".json").catch(() => ({})))).then(mergeJ));
  // a level outside the plan is never rendered: asking for it (old link, typed hash) shows your own level instead
  const canSee = (l) => isOpen(l) || (ENT.trial && l === "A1");
  const myLv = (lv) => { const c = String(ctx.level || "").slice(0, 2).toUpperCase(), first = LV.find(canSee) || "A1";
    return LV.includes(lv) && canSee(lv) ? lv : canSee(c) ? c : first; };
  const lvBar = (lv, view) => `<div class="card" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px" role="group" aria-label="${L.lvl}">${LV.map((l) => canSee(l) ? `<button type="button" class="btn sm ${l === lv ? "gold" : "soft"}" data-lv="${l}" data-view="${view}" aria-pressed="${l === lv}">${l}</button>` : `<button type="button" class="btn sm soft lvlock" disabled aria-disabled="true" title="${KX.lock}">🔒 ${l}</button>`).join("")}${LV.some((l) => !canSee(l)) ? `<a class="small" style="margin-inline-start:auto;align-self:center" href="#shop" data-go="shop">🔒 ${KX.go}</a>` : ""}</div>` + levelGate(lv);
  document.addEventListener("click", async (e) => { const b = e.target.closest && e.target.closest("[data-trialstart]"); if (!b) return; b.disabled = true;
    const r = await fetch("/api/me/trial", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then((x) => x.json()).catch(() => ({}));
    if (r.ok) location.reload(); else { b.disabled = false; alert(r.error || "…"); } });
  const shuffle = (a, seed) => { const r = a.map((x, i) => [x, i]); let s = seed; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7);
  const speak = (t, rate = 0.9, o) => { if (window.DSpeak) DSpeak.speak(Array.isArray(t) ? t : [["N", t]], rate, o); };
  const hush = () => { if (window.DSpeak) DSpeak.stop(); };
  const split = (t) => (window.DSpeak ? DSpeak.split(t) : String(t).match(/[^.!?]+[.!?]*/g) || []);
  const withArt = (lemma, gram) => { const a = (String(gram || "").match(/^(der|die|das) /) || [])[1]; return a ? a + " " + lemma : lemma; };
  const css = () => { document.getElementById("wsheet")?.remove(); if (document.getElementById("learnCss")) return; const s = document.createElement("style"); s.id = "learnCss"; s.textContent = `
    .lw{display:block}.lw>summary{display:flex;gap:12px;align-items:flex-start;cursor:pointer;list-style:none}.lw>summary::-webkit-details-marker{display:none}.lw>summary::after{content:"▾";margin-inline-start:auto;color:var(--muted,#6B7385);transition:transform .2s}.lw[open]>summary::after{transform:rotate(180deg)}.lw>.b{padding-inline-start:46px}.lw .n{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#E9ECF4;color:var(--navy2)}.lw.ok .n{background:var(--ok,#2F9E6A);color:#fff}.lw.cur .n{background:var(--gold);color:#0F1626}
    .done-ic{width:64px;height:64px;margin:4px auto 8px;border-radius:50%;background:#e8f3ee;color:#1f7a4d;font-size:34px;line-height:64px;font-weight:700;text-align:center}.lw .b{flex:1;min-width:0}.lw h3{margin:4px 0}.lw .it{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.lw .it a,.lw .it button{font-size:13px;white-space:normal;max-width:100%;text-align:start}
    .rd{font:400 19px/1.95 var(--fl);direction:ltr;text-align:left}.rd p{margin:0 0 14px}.rd .sn{border-radius:6px;transition:background .2s}.rd .sn.cur{background:#E3ECFF;box-shadow:0 0 0 3px #E3ECFF}.rd w{cursor:pointer;border-radius:4px;padding:0 1px}.rd w:hover,.rd w.on{background:#FFE9A8}.rd w.sv{border-bottom:2px solid var(--gold)}
    .rdimg{width:100%;aspect-ratio:9/4;object-fit:cover;border-radius:14px;display:block;margin-bottom:14px;background:#EEF2F8}
    .wsheet{position:fixed;inset:auto 0 0 0;z-index:200;background:#fff;border-top:3px solid var(--gold);box-shadow:0 -10px 30px #0002;padding:16px 18px 20px;max-height:60vh;overflow:auto}
    @media(min-width:901px){.wsheet{inset:auto 24px 24px auto;width:380px;border:1px solid var(--line);border-top:3px solid var(--gold);border-radius:16px}}
    .wsheet .lm{font:800 24px var(--fl);direction:ltr;text-align:left}.wsheet .gr{color:var(--muted);direction:ltr;text-align:left;font-family:var(--fl);font-size:14px}
    .qz .o{display:block;width:100%;text-align:left;direction:ltr;font-family:var(--fl);margin:6px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;background:#fff;cursor:pointer}.qz .o.sel{border-color:var(--navy2);background:#F1F4FB}.qz .o.ok{border-color:#2F9E6A;background:#F1FBF5}.qz .o.no{border-color:#D33;background:#FFF3F2}
    .ordA{min-height:20px;margin:6px 0;padding-inline-start:22px;direction:ltr;text-align:left}.ordA .o{margin:4px 0}.ordP{border-top:1px dashed var(--line);padding-top:4px}.qz.done .ordP:empty{display:none}.ordR{direction:ltr;text-align:left;font-family:var(--fl)}
    .vtab{width:100%;border-collapse:collapse;font-size:15px}.vtab td{border-bottom:1px solid var(--line);padding:6px 8px;vertical-align:top}.vtab td:first-child{font-family:var(--fl);direction:ltr;text-align:left;font-weight:700;white-space:nowrap}.vtab .g{color:var(--muted);font-weight:400;font-size:13px}
    .rdcred{font-size:12px;color:var(--muted);margin:-8px 0 12px}
    .qz .x{display:none;font-size:14px;margin-top:4px}.qz.done .x{display:block}.qz .qn{font:600 17px var(--fl);direction:ltr;text-align:left}
    .wt textarea{width:100%;min-height:220px;font:400 17px/1.7 var(--fl);direction:ltr;text-align:left;border:1.5px solid var(--line);border-radius:12px;padding:12px}
    .chip{display:inline-block;border:1px solid var(--line);background:#F6F8FC;border-radius:999px;padding:5px 10px;margin:3px;cursor:pointer;font-family:var(--fl);direction:ltr;font-size:14px}
    .tcard{cursor:pointer;padding:0;overflow:hidden}.tcard img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#111}.tcard .b{padding:12px 14px}
    .fc{max-width:560px;margin:0 auto;text-align:center;padding:26px 18px}.fc .de1{font:800 32px var(--fl);direction:ltr}.fc .g{color:var(--muted);font-family:var(--fl);direction:ltr}.fc .m{font-size:20px;margin:14px 0}
    .dots i{display:inline-block;width:14px;height:14px;border-radius:50%;background:#E9ECF4;margin:0 3px;vertical-align:middle}.dots i.on{background:var(--gold)}
    .df{font:500 19px/1.9 var(--fl);direction:ltr;text-align:left}.df .ok{color:#1E7A4F}.df .no{color:#C62828;text-decoration:underline wavy}.df .miss{color:#C62828;background:#FFF3F2;border-radius:4px;padding:0 3px}
    .dinp{width:100%;font:400 19px/1.6 var(--fl);direction:ltr;text-align:left;border:1.5px solid var(--line);border-radius:12px;padding:12px}
    .ytbox{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#111}`; document.head.appendChild(s); };
const KIND = { gespraech: "", telefon: "", durchsage: "", interview: "", monolog: "", nachrichten: "📰" }, SPC = { A: "#B4561E", B: "var(--navy2)", C: "#7A3EA8", D: "#1E7A4F", N: "var(--muted)" };
  let CRED = null;   // credits of the Commons photos (img "de/<key>.webp")
  const cred = (img) => { const m = /^de\/(.+)\.webp$/.exec(img || ""), c = m && CRED && CRED[m[1]]; return c ? `<div class="rdcred">${L.photoBy}: <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.author)}</a>, <a href="${esc(c.licence_url)}" target="_blank" rel="noopener">${esc(c.licence)}</a> · Wikimedia Commons</div>` : ""; };
  const bar = (p) => `<div style="height:10px;background:#E9ECF4;border-radius:10px;overflow:hidden"><i style="display:block;height:100%;width:${p}%;background:var(--gold)"></i></div>`;

  // --- multiple-choice quiz block: items [{q, o:[…], a, x}] ; returns html + wire(onDone)
  const quiz = (id, items) => {
    const html = `<div id="qz-${id}">` + items.map((q, i) => {
      if (q.t === "order") return `<div class="qz card" data-order="1" style="margin-bottom:10px"><div class="qn">${i + 1}. ${esc(L.orderQ)}</div><ol class="ordA"></ol><div class="ordP">${shuffle(q.o, hash(id + i)).map(([o, k]) => `<button type="button" class="o" data-k="${k}">${esc(o)}</button>`).join("")}</div><ol class="x ordR">${q.o.map((o) => `<li>${esc(o)}</li>`).join("")}</ol>${q.x ? `<div class="x muted">${esc(txa(q.x))}</div>` : ""}</div>`;
      const opts = q.t === "rf" ? [["Richtig", 0], ["Falsch", 1]] : shuffle(q.o, hash(id + i)).map(([o, k]) => [o, k]);
      return `<div class="qz card" data-a="${q.a}" style="margin-bottom:10px"><div class="qn">${i + 1}. ${esc(q.q)}</div>${opts.map(([o, k]) => `<button type="button" class="o" data-k="${k}">${esc(o)}</button>`).join("")}${q.x ? `<div class="x muted">${esc(txa(q.x))}</div>` : ""}</div>`;
    }).join("") + `<button type="button" class="btn gold" data-qcheck="${id}">${L.check}</button> <b class="qres" style="margin-inline-start:10px"></b></div>`;
    return html;
  };
  const wireQuiz = (id, onDone) => {
    const box = document.getElementById("qz-" + id); if (!box) return;
    box.addEventListener("click", (e) => {
      const oo = e.target.closest("[data-order] .o"); if (oo) { const q = oo.closest(".qz"); if (!q.classList.contains("done")) { if (oo.closest(".ordP")) { const li = document.createElement("li"); li.appendChild(oo); q.querySelector(".ordA").appendChild(li); } else { const li = oo.parentElement; q.querySelector(".ordP").appendChild(oo); li.remove(); } } return; }
      const o = e.target.closest(".o"); if (o && !o.closest(".qz").classList.contains("done")) { o.parentElement.querySelectorAll(".o").forEach((b) => b.classList.remove("sel")); o.classList.add("sel"); return; }
      const c = e.target.closest("[data-qcheck]"); if (!c) return;
      if (c.dataset.again) { box.querySelectorAll(".qz").forEach((q) => { q.classList.remove("done"); q.querySelectorAll(".o").forEach((b) => b.classList.remove("sel", "ok", "no")); if (q.dataset.order) { q.querySelectorAll(".ordA .o").forEach((b) => q.querySelector(".ordP").appendChild(b)); q.querySelector(".ordA").innerHTML = ""; } }); c.textContent = L.check; delete c.dataset.again; box.querySelector(".qres").textContent = ""; return; }
      let ok = 0; const qs = [...box.querySelectorAll(".qz")];
      const ordOk = (q) => { const seq = [...q.querySelectorAll(".ordA .o")].map((b) => +b.dataset.k); q.querySelectorAll(".ordA .o").forEach((b, j) => b.classList.add(+b.dataset.k === j ? "ok" : "no")); return seq.length === q.querySelectorAll(".o").length && seq.every((k, j) => k === j); };
      qs.forEach((q) => { if (q.dataset.order) { q.classList.add("done"); if (ordOk(q)) ok++; return; } q.classList.add("done"); const a = q.dataset.a, s = q.querySelector(".o.sel"); q.querySelectorAll(".o").forEach((b) => { if (b.dataset.k === a) b.classList.add("ok"); }); if (s && s.dataset.k === a) ok++; else if (s) s.classList.add("no"); });
      box.querySelector(".qres").textContent = "✓ " + L.result(ok, qs.length); c.textContent = L.again; c.dataset.again = "1";
      onDone && onDone(Math.round((ok / qs.length) * 100));
    });
  };

  // --- learning path for one level
  // longest common subsequence of words → which expected words were written / said right (ci: ignore capitals, for speech)
  const toks = (x) => (x.match(/[A-Za-zÄÖÜäöüßé0-9]+(?:-[A-Za-zÄÖÜäöüßé0-9]+)*/g) || []);
  const cmpWords = (want, got, ci = false) => {
    const a = toks(want), b = toks(got), eq = (u, v) => (ci ? u.toLowerCase() === v.toLowerCase() : u === v), m = a.map(() => b.map(() => 0));
    for (let x = a.length - 1; x >= 0; x--) for (let y = b.length - 1; y >= 0; y--) m[x][y] = eq(a[x], b[y]) ? 1 + ((m[x + 1] || [])[y + 1] || 0) : Math.max((m[x + 1] || [])[y] || 0, m[x][y + 1] || 0);
    const ok = new Set(); for (let x = 0, y = 0; x < a.length && y < b.length;) { if (eq(a[x], b[y])) { ok.add(x); x++; y++; } else if (((m[x + 1] || [])[y] || 0) >= (m[x][y + 1] || 0)) x++; else y++; }
    const near = (w) => !ci && b.some((g) => g.toLowerCase() === w.toLowerCase());
    return { html: a.map((w, k) => ok.has(k) ? `<span class="ok">${esc(w)}</span>` : near(w) ? `<span class="no" title="${L.wrongCase}">${esc(w)}</span>` : `<span class="miss">${esc(w)}</span>`).join(" "), p: a.length ? Math.round((ok.size / a.length) * 100) : 0 };
  };
  // YouTube inside the platform, German subtitles on; the student can switch them to Arabic or English
  const ytBox = (src, title) => `<iframe class="ytbox" id="ytF" src="${esc(src)}${src.includes("?") ? "&" : "?"}rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="${esc(title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
    <div class="small" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 2px"><b>${L.subs}:</b>${[["de", "Deutsch"], ["ar", "عربي"], ["en", "English"], ["off", L.noSubs]].map(([c, n]) => `<button type="button" class="btn ${c === "de" ? "gold" : "soft"} sm" data-cc="${c}">${n}</button>`).join("")}</div><p class="small muted" style="margin:2px 0 8px">${L.subsTip}</p>`;
  const wireCC = () => document.querySelectorAll("[data-cc]").forEach((b) => (b.onclick = () => {
    const f = document.getElementById("ytF"), c = b.dataset.cc; if (!f) return;
    // YouTube's own player commands: German captions, or German captions auto-translated by YouTube into Arabic/English.
    // Sent a few times, because the player accepts them only once its captions module is loaded (after playback starts).
    const cmd = (func, args) => f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const apply = () => { if (c === "off") return cmd("unloadModule", ["captions"]);
      cmd("loadModule", ["captions"]); cmd("setOption", ["captions", "track", c === "de" ? { languageCode: "de" } : { languageCode: "de", translationLanguage: { languageCode: c } }]); };
    f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "ytF" }), "*");
    clearInterval(f._cc); let n = 0; apply(); f._cc = setInterval(() => { apply(); if (++n > 8) clearInterval(f._cc); }, 1200);
    document.querySelectorAll("[data-cc]").forEach((x) => (x.className = "btn " + (x === b ? "gold" : "soft") + " sm"));
  }));
  // save every word of a video / dialogue at once
  const saveAll = (W) => { P.words = P.words || {}; let n = 0; for (const [de, ar, en] of W) if (!P.words[de]) { P.words[de] = ["", ar, en]; n++; } save(); return n; };
  const sents = (t) => { const S = split(t.paras.join(" ")).filter((x) => { const n = x.split(/\s+/).length; return n >= 4 && n <= 14; }); const k = Math.max(1, Math.floor(S.length / 8)); return S.filter((_, i) => i % k === 0).slice(0, 8); };
  const BAND_LV = Object.fromEntries([[1, 5, "A1"], [6, 11, "A2"], [21, 27, "B1"], [12, 16, "B2"]].flatMap(([a, z, l]) => Array.from({ length: z - a + 1 }, (_, i) => [a + i, l])));
  async function plan(lv) {
    await ready;
    const [R, W, F, E, H, SP, GR] = await Promise.all([data("reading"), data("writing"), data("fun"), data("exams"), data("listening"), data("speaking").catch(() => ({ units: [] })), data("grammar").catch(() => ({ topics: [] }))]);
    // the book step opens the chapter the student is on (saved by the books), otherwise the books of this level
    const cont = await api("/api/me/continue").catch(() => ({})), it = ((cont && cont.items) || []).find((x) => BAND_LV[x.band] === lv);
    const bookLink = booksTo(it ? "/band" + it.band + "/#k" + it.kap : "/" + lv.toLowerCase());
    const rd = R.texts.filter((t) => t.lv === lv), wr = W.tasks.filter((t) => t.lv === lv), fn = F.items.filter((t) => t.lv === lv), ts = (E.tests[lv] || []);
    const steps = [
      { k: "books", ic: "book-2", t: L.books, x: L.booksX, items: [], link: bookLink, ext: true },
      { k: "kompass", ic: "language", t: L.kompass, x: L.kompassX, items: [], link: booksTo("/kompass/" + lv.toLowerCase()), ext: true },
      { k: "gram", ic: "language", t: L.gram, x: L.gramX, items: GR.topics.filter((g) => g.lv === lv).map((g) => ({ id: g.id, t: g.de, done: got("gram", g.id), go: ["gram", lv, g.id] })) },
      { k: "voc", ic: "cards", t: L.vocSet, x: L.vocSetX, items: rd.filter((t) => (t.voc || []).length).map((t) => ({ id: t.id, t: t.title, done: got("voc", t.id), go: ["words", lv, "t:" + t.id] })) },
      { k: "read", ic: "cards", t: L.read, x: L.readX, items: rd.map((t) => ({ id: t.id, t: t.title, done: got("read", t.id), go: ["read", lv, t.id] })) },
      { k: "hear", ic: "headset", t: L.hear, x: L.hearX, items: H.items.filter((t) => t.lv === lv).map((t) => ({ id: t.id, t: t.t, done: got("hear", t.id), go: ["hear", lv, t.id] })) },
      { k: "write", ic: "notebook", t: L.write, x: L.writeX, items: wr.map((t) => ({ id: t.id, t: t.exam, done: got("write", t.id), go: ["write", lv, t.id] })) },
      { k: "speak", ic: "microphone", t: L.speakL, x: L.speakX, items: SP.units.filter((u) => u.lv === lv).map((u) => ({ id: u.id, t: u.title, done: got("speak", u.id), go: ["speak", lv, u.id] })) },
      { k: "dict", ic: "headset", t: L.dict, x: L.dictX, items: rd.map((t) => ({ id: t.id, t: t.title, done: got("dict", t.id), go: ["dict", lv, t.id] })) },
      { k: "fun", ic: "movie", t: L.fun, x: L.funX, items: fn.map((t) => ({ id: t.id, t: t.t, done: got("fun", t.id), go: ["fun", lv, t.id] })) },
      { k: "words", ic: "star", t: L.revT, x: L.revX, items: [], go: ["words", lv], n: deck().filter(isDue).length },
      { k: "test", ic: "target", t: L.tests, x: L.testX, items: ts.map((t) => ({ id: t.id, t: t.t, done: got("test", t.id), go: ["prep", lv, t.id] })) },
      { k: "prep", ic: "shield-check", t: L.prep, x: L.prepX, items: [], go: ["prep", lv] },
    ];
    const all = steps.flatMap((s) => s.items), done = all.filter((i) => i.done).length;
    // next step: alternate reading → video → writing → test, first one not done
    const order = ["gram", "voc", "read", "hear", "write", "speak", "dict", "fun", "test"], next = (() => { for (let r = 0; r < 20; r++) for (const k of order) { const s = steps.find((x) => x.k === k), it = s.items[r]; if (it && !it.done) return { ...it, k, ic: s.ic, st: s.t }; } return null; })();
    // weak points: lowest average score (values > 1 are % scores), and the skill practised least
    const rec = [], sk = steps.filter((x) => x.items.length && ["gram", "voc", "read", "hear", "write", "speak", "dict", "test"].includes(x.k));
    const sc = sk.map((x) => { const v = x.items.map((it) => +((P[x.k] || {})[it.id]) || 0).filter((n) => n > 1); return { x, avg: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, low: x.items.filter((it) => +((P[x.k] || {})[it.id]) > 1 && +P[x.k][it.id] < 70)[0] }; });
    const w = sc.filter((o) => o.avg !== null && o.avg < 75 && o.low).sort((a, b) => a.avg - b.avg)[0]; if (w) rec.push({ t: L.recLow(w.x.t, w.avg), it: w.low });
    const g = sk.map((x) => ({ x, r: x.items.filter((i) => i.done).length / x.items.length })).sort((a, b) => a.r - b.r)[0]; if (g && g.r < 1 && (!w || g.x.k !== w.x.k)) rec.push({ t: L.recGap(g.x.t), it: g.x.items.find((i) => !i.done) });
    const due = deck().filter(isDue).length; if (due) rec.push({ t: L.recDue(due), it: { t: L.review, go: ["words", lv] } });
    if (trialA1(lv)) { const T = await teaser(); steps.forEach((x) => { if (T[x.k]) x.lock = T[x.k]; }); }
    SEQ[lv] = Object.fromEntries(steps.filter((x) => x.items.length).map((x) => [x.k, x.items.map((i) => ({ id: i.id, t: i.t, go: i.go }))]));
    return { steps, pct: all.length ? Math.round((done / all.length) * 100) : 0, next, rec };
  }
  // ---- one step after the other (like a course platform): inside every part of a level the next lesson opens when the
  // one before it is done. Done lessons stay open for repetition. Series playlists, revision and the exam training stay free.
  const SEQ = {};
  const SQ = { ar: ["🔒 خلّص الدرس اللي قبله الأول", (t) => `الدروس بتتفتح واحد ورا التاني. الخطوة اللي عليك دلوقتي: «${t}».`, "روح للخطوة دي", "مش دلوقتي"],
    en: ["🔒 Finish the lesson before this one first", (t) => `Lessons open one after the other. Your step now: “${t}”.`, "Go to that step", "Not now"],
    de: ["🔒 Erst die Lektion davor abschließen", (t) => `Die Lektionen öffnen sich nacheinander. Dein Schritt jetzt: „${t}“.`, "Zu diesem Schritt", "Später"] }[lang] || [];
  const seqKey = (v, id) => id == null ? null : v === "words" ? (String(id).startsWith("t:") ? ["voc", String(id).slice(2)] : null) : v === "prep" ? ["test", id] : ["gram", "read", "hear", "write", "speak", "dict", "fun"].includes(v) ? [v, id] : null;
  // off for the admin preview and for automated test browsers (their scripts jump straight to any lesson); tests/seqgate.js
  // switches it on with localStorage dd_seq=1. It is a guide for students, the server does not depend on it.
  const SEQ_ON = !ENT.all && (!navigator.webdriver || (() => { try { return localStorage.getItem("dd_seq") === "1"; } catch { return false; } })());
  const seqBlock = (v, lv, id) => {
    if (!SEQ_ON) return null;
    const m = seqKey(v, id), list = m && SEQ[lv] && SEQ[lv][m[0]]; if (!list) return null;
    const i = list.findIndex((x) => String(x.id) === String(m[1])); if (i <= 0 || got(m[0], m[1])) return null;
    const first = list.findIndex((x) => !got(m[0], x.id)); return first >= 0 && i > first ? list[first] : null;
  };
  const seqLoading = {};
  const seqMark = () => SEQ_ON && document.querySelectorAll("#view [data-lgo]").forEach((b) => { let g; try { g = JSON.parse(b.dataset.lgo); } catch { return; }
    if (g[1] && seqKey(g[0], g[2]) && !SEQ[g[1]] && !seqLoading[g[1]]) { seqLoading[g[1]] = plan(g[1]).then(seqMark).catch(() => {}); return; }
    const bl = seqBlock(g[0], g[1], g[2]); b.classList.toggle("seqlock", !!bl); if (bl) { b.setAttribute("aria-disabled", "true"); b.title = SQ[0]; if (!b.querySelector(".sqi")) b.insertAdjacentHTML("afterbegin", '<span class="sqi" aria-hidden="true">🔒 </span>'); }
    else { b.removeAttribute("aria-disabled"); const q = b.querySelector(".sqi"); if (q) q.remove(); } });
  const seqAsk = (to) => { const old = document.getElementById("seqDlg"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", `<div id="seqDlg" role="dialog" aria-modal="true" style="position:fixed;inset:0;z-index:300;background:rgba(11,18,34,.55);display:grid;place-items:center;padding:16px"><div class="card" style="max-width:420px;text-align:center"><h3 style="margin-top:0">${SQ[0]}</h3><p>${esc(SQ[1](to.t))}</p><p style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:0"><button type="button" class="btn gold" id="seqGo" data-lgo='${esc(JSON.stringify(to.go))}'>${SQ[2]} →</button><button type="button" class="btn soft" id="seqNo">${SQ[3]}</button></p></div></div>`);
    const d = document.getElementById("seqDlg"), close = () => d.remove(); document.getElementById("seqNo").onclick = close; d.onclick = (e) => { if (e.target === d || e.target.id === "seqGo") setTimeout(close, 0); }; document.getElementById("seqGo").focus(); };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-lgo]"); if (!b || b.id === "seqGo") return; let g; try { g = JSON.parse(b.dataset.lgo); } catch { return; }
    if (!SEQ_ON || !seqKey(g[0], g[2]) || !g[1]) return;
    if (!SEQ[g[1]]) { e.preventDefault(); e.stopImmediatePropagation(); plan(g[1]).then(() => b.click()).catch(() => {}); return; }
    const bl = seqBlock(g[0], g[1], g[2]); if (bl) { e.preventDefault(); e.stopImmediatePropagation(); seqAsk(bl); } }, true);
  new MutationObserver(() => { clearTimeout(seqMark.t); seqMark.t = setTimeout(seqMark, 60); }).observe(V, { childList: true, subtree: true });
  // buttons with data-lgo='["view", level, id]' are opened by the app (one click handler for every page, see app.js)
  const goBtn = (g, label, cls = "gold") => `<button type="button" class="btn ${cls} sm" data-lgo='${esc(JSON.stringify(g))}'>${label}</button>`;
  const onLv = (e) => { const b = e.target.closest("[data-lv]"); if (!b) return false; views[b.dataset.view](b.dataset.lv); return true; };

  const spUnit = (lv, u) => {   // one speaking unit: task, photo, preparation, phrases with audio, recorded model, own recording, speech check, checklist
    if (!u) return views.speak(lv);
    const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["speak", lv]))}'>${icon("arrow-left")} ${L.back}</button>`;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, canRec = !!(navigator.mediaDevices && window.MediaRecorder && window.DRec);
    const tr = lang === "de" ? "" : `<p class="muted mt0">${esc(u.t[lang] || u.t.en)}</p>`;
    V.innerHTML = top(`<span class="de">${esc(u.title)}</span>`, back) + `<div class="grid g2 wt"><div>
      <div class="card"><span class="pill">${esc(L.spKinds[u.kind] || u.kind)}</span> <span class="pill de">${esc(u.exam)}</span><h3>${L.task}</h3><div class="task de" dir="ltr" style="text-align:left">${esc(u.t.de)}</div>${tr}
      ${u.img ? `<img src="/learn/img/${esc(u.img)}" alt="" style="width:100%;max-height:300px;object-fit:cover;border-radius:12px;margin-top:10px"><div class="rdcred small muted" id="spCr"></div>` : ""}</div>
      <div class="card" style="margin-top:12px"><h3 class="mt0">${L.spPrep}</h3>${u.prep.map((x) => `<span class="chip de">${esc(x)}</span>`).join("")}</div>
      <div class="card" style="margin-top:12px"><h3 class="mt0">${L.spPhr}</h3><table class="vtab">${u.phr.map(([d, a, e], i) => `<tr><td><button type="button" class="btn soft sm" data-ph="${i}" aria-label="${L.play}">🔊</button></td><td class="de" dir="ltr">${esc(d)}</td><td>${esc(lang === "ar" ? a : e)}</td></tr>`).join("")}</table></div></div>
      <div><div class="card"><h3 class="mt0">${L.spModel}</h3><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn gold" id="spMp">🔊 ${L.play}</button><button type="button" class="btn soft" id="spMs">${L.slow}</button><button type="button" class="btn soft" id="spMx">⏹ ${L.stop}</button><button type="button" class="btn soft" id="spMt">${L.spModelT}</button></div>
      <div id="spMl" style="display:none;margin-top:10px">${u.lines.map(([w, t]) => `<p class="df" dir="ltr" style="text-align:left;margin:6px 0"><b style="color:${SPC[w] || "#123"}">${esc(u.who[w] || w)}:</b> ${esc(t)}</p>`).join("")}</div></div>
      <div class="card" style="margin-top:12px"><h3 class="mt0">${L.spTurn}</h3><p class="small muted">${canRec ? L.spRecHint : L.spNoRec}</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${canRec ? `<button type="button" class="btn gold" id="spRc">${L.spRec}</button><span id="spRt" class="muted"></span>` : ""}${SR ? `<button type="button" class="btn navy" id="spSr">${L.spSR}</button>` : ""}</div>
      <audio id="spAu" controls style="display:none;width:100%;margin-top:10px"></audio><div id="spSo" class="df" style="margin-top:10px"></div></div>
      <div class="card" style="margin-top:12px"><h3 class="mt0">${L.spCheck}</h3>${u.check.map((c) => `<label style="display:flex;gap:8px;align-items:center;direction:ltr;text-align:left;font-family:var(--fl);margin:4px 0"><input type="checkbox" class="spCk"> ${esc(c)}</label>`).join("")}
      <button type="button" class="btn navy" id="spDn" style="margin-top:10px">${got("speak", u.id) ? "✓ " + L.done : L.spMark}</button></div></div></div>`;
    if (u.img) (CRED ? Promise.resolve() : fetch("/learn/img/de/credits.json").then((r) => r.json()).then((c) => { CRED = c; }).catch(() => {})).then(() => { const c = cred(u.img); if (c && $("#spCr")) $("#spCr").innerHTML = c; });
    $("#spMp").onclick = () => { speak(u.lines, 1); $("#spMl").style.display = "block"; }; $("#spMs").onclick = () => speak(u.lines, 0.75); $("#spMx").onclick = () => hush();
    $("#spMt").onclick = () => { const m = $("#spMl"); m.style.display = m.style.display === "none" ? "block" : "none"; };
    V.onclick = (e) => { const b = e.target.closest("[data-ph]"); if (b) speak(u.phr[+b.dataset.ph][0], 0.9); };
    if (canRec) {
      const R = DRec((st, t, url) => { const b = $("#spRc"); if (!b) return; if (st === "rec") { b.textContent = L.spRecStop; $("#spRt").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; } else { b.textContent = L.spRec; const a = $("#spAu"); a.src = url; a.style.display = "block"; if (!got("speak", u.id)) mark("speak", u.id); } });
      $("#spRc").onclick = () => { hush(); R.toggle().catch(() => { $("#spRt").textContent = L.spNoRec; }); };
    }
    if (SR) $("#spSr").onclick = (e) => {
      const btn = e.target; if (btn.dataset.on) { btn.dataset.on = ""; try { btn._r.stop(); } catch {} return; }
      hush(); const rec = new SR(); rec.lang = "de-DE"; rec.continuous = true; rec.interimResults = false; let said = ""; btn._r = rec; btn.dataset.on = "1"; btn.textContent = L.listening + " ⏹";
      rec.onresult = (ev) => { for (let i = ev.resultIndex || 0; i < ev.results.length; i++) if (ev.results[i].isFinal !== false) said += " " + ev.results[i][0].transcript; };
      rec.onend = () => { btn.dataset.on = ""; btn.textContent = L.spSR; const low = said.toLowerCase(), n = (said.match(/[A-Za-zÄÖÜäöüß]+/g) || []).length;
        $("#spSo").innerHTML = `<small class="muted">${L.heard}:</small> <bdi dir="ltr" lang="de">„${esc(said.trim())}“</bdi><p class="mt0"><b>${L.spWords}:</b> ${n}</p>` + (u.need.length ? `<p class="mt0"><b>${L.spUsed}:</b> ${u.need.map((w) => `<span class="chip">${low.includes(w) ? "✓" : "○"} <span class="de">${esc(w)}</span></span>`).join("")}</p>` : "");
        if (n > 5 && !got("speak", u.id)) mark("speak", u.id); };
      rec.onerror = () => {}; try { rec.start(); } catch { btn.dataset.on = ""; btn.textContent = L.spSR; }
    };
    $("#spDn").onclick = (e) => { mark("speak", u.id, Math.max(1, Math.round(100 * [...document.querySelectorAll(".spCk")].filter((x) => x.checked).length / u.check.length))); e.target.textContent = "✓ " + L.done; };
  };
  // ---- Probeprüfung: a short mock exam in the Goethe format, built only from this level's own content ----
  // Lesen + Hören are marked automatically; Schreiben + Sprechen are rated with the official-style checklist by the student
  // (and can be sent to the trainer). Answers, timers and the current module are kept in localStorage, so a reload or a
  // lost connection does not lose anything; the result goes into the progress (P.mock).
  const MX = {
    ar: { t: "امتحان تجريبي كامل", x: "امتحان قصير بنفس شكل جوته: قراءة، استماع، كتابة، وكلام. كل جزء ليه وقت، والاستماع بيتسمع مرتين جوه السؤال نفسه. في الآخر بتشوف نتيجتك وتراجع كل إجابة.", start: "ابدأ الامتحان التجريبي", resume: "كمّل الامتحان", again: "امتحان تجريبي جديد", last: "آخر نتيجة", mods: { Lesen: "القراءة", "Hören": "الاستماع", Schreiben: "الكتابة", Sprechen: "الكلام" }, min: "دقيقة", left: "الوقت الباقي", timeUp: "خلص وقت الجزء ده، إجاباتك اتحفظت.", next: "الجزء اللي بعده", prev: "اللي قبله", submit: "سلّم الامتحان", yes: "أيوه، سلّم", no: "رجوع للامتحان", rateS: "قيّم كلامك (علّم على اللي قلته):", sure: (n) => n ? `لسه فيه ${n} سؤال من غير إجابة. تسلّم برضه؟` : "تسلّم الامتحان دلوقتي؟", play: "▶ اسمع", plays: (n) => n >= 2 ? "سمعته مرتين" : n ? "فاضل مرة كمان – اضغط اسمع بعد ما الصوت يخلص" : "هتسمعه مرتين", playing: "🔊 الصوت شغال…", sit: "الموقف", words: (n, a, b) => `${n} كلمة (المطلوب ${a}–${b})`, points: "لازم تكتب عن:", rec: "🎙️ سجّل إجابتك", recStop: "⏹ وقّف", noRec: "التسجيل مش متاح في المتصفح ده – اتكلم بصوت عالي وقيّم نفسك بالقائمة تحت.", prepT: "حضّر النقاط دي", resT: "نتيجة الامتحان التجريبي", pass: "ناجح ✓", fail: "محتاج تمرين أكتر", passX: "زي جوته: لازم 60% في كل جزء.", auto: "اتصحح تلقائي", self: "تقييمك لنفسك بالقائمة", selfX: "علّم على اللي عملته فعلًا – ده تقييم تقريبي. ابعته للترينر عشان يصححه بجد.", review: "راجع الإجابات", your: "إجابتك", right: "الصح", none: "من غير إجابة", model: "نموذج إجابة", send: "ابعت كتابتي للترينر", sent: "اتبعتت للترينر ✓", short: "نسخة قصيرة من الامتحان: الوقت الرسمي", total: "الإجمالي", back: "رجوع للتحضير", noContent: "لسه مفيش محتوى كفاية للمستوى ده في باقتك." },
    en: { t: "Full mock exam", x: "A short exam in the Goethe format: reading, listening, writing and speaking. Each module has its own time, and you hear the listening twice right inside the question. At the end you see your result and review every answer.", start: "Start the mock exam", resume: "Continue the exam", again: "New mock exam", last: "Last result", mods: { Lesen: "Reading", "Hören": "Listening", Schreiben: "Writing", Sprechen: "Speaking" }, min: "min", left: "Time left", timeUp: "Time is up for this module – your answers are saved.", next: "Next module", prev: "Previous", submit: "Hand in the exam", yes: "Yes, hand in", no: "Back to the exam", rateS: "Rate your answer (tick what you said):", sure: (n) => n ? `${n} questions are still unanswered. Hand in anyway?` : "Hand in the exam now?", play: "▶ Listen", plays: (n) => n >= 2 ? "Heard twice" : n ? "1 more play – press Listen when the audio has ended" : "You hear it twice", playing: "🔊 Playing…", sit: "Situation", words: (n, a, b) => `${n} words (target ${a}–${b})`, points: "Write about:", rec: "🎙️ Record your answer", recStop: "⏹ Stop", noRec: "Recording is not available in this browser – speak out loud and rate yourself with the checklist below.", prepT: "Prepare these points", resT: "Mock exam result", pass: "Passed ✓", fail: "Needs more practice", passX: "As at Goethe: 60% in every module.", auto: "marked automatically", self: "your self-check with the checklist", selfX: "Tick what you really did – this is an estimate. Send it to your trainer for a real mark.", review: "Review the answers", your: "Your answer", right: "Correct", none: "no answer", model: "Model answer", send: "Send my writing to the trainer", sent: "Sent to your trainer ✓", short: "Short version of the exam: official time", total: "Total", back: "Back to exam training", noContent: "There is not enough content for this level in your plan yet." },
    de: { t: "Komplette Probeprüfung", x: "Eine kurze Prüfung im Goethe-Format: Lesen, Hören, Schreiben und Sprechen. Jedes Modul hat seine Zeit, die Hörtexte hörst du zweimal direkt in der Aufgabe. Am Ende siehst du dein Ergebnis und kannst jede Antwort prüfen.", start: "Probeprüfung starten", resume: "Prüfung fortsetzen", again: "Neue Probeprüfung", last: "Letztes Ergebnis", mods: { Lesen: "Lesen", "Hören": "Hören", Schreiben: "Schreiben", Sprechen: "Sprechen" }, min: "Min.", left: "Restzeit", timeUp: "Die Zeit für dieses Modul ist um – deine Antworten sind gespeichert.", next: "Nächstes Modul", prev: "Zurück", submit: "Prüfung abgeben", yes: "Ja, abgeben", no: "Zurück zur Prüfung", rateS: "Bewerte deine Antwort (hake ab, was du gesagt hast):", sure: (n) => n ? `${n} Aufgaben sind noch offen. Trotzdem abgeben?` : "Prüfung jetzt abgeben?", play: "▶ Hören", plays: (n) => n >= 2 ? "Zweimal gehört" : n ? "Noch 1× – drück Hören, wenn der Text zu Ende ist" : "Du hörst den Text zweimal", playing: "🔊 Läuft…", sit: "Situation", words: (n, a, b) => `${n} Wörter (Ziel ${a}–${b})`, points: "Schreiben Sie zu:", rec: "🎙️ Antwort aufnehmen", recStop: "⏹ Stopp", noRec: "Aufnahme geht in diesem Browser nicht – sprich laut und bewerte dich mit der Checkliste unten.", prepT: "Bereite diese Punkte vor", resT: "Ergebnis der Probeprüfung", pass: "Bestanden ✓", fail: "Noch mehr üben", passX: "Wie bei Goethe: 60 % in jedem Modul.", auto: "automatisch bewertet", self: "deine Selbstbewertung mit der Checkliste", selfX: "Kreuze an, was du wirklich gemacht hast – das ist eine Schätzung. Schick es deinem Trainer für eine echte Bewertung.", review: "Antworten prüfen", your: "Deine Antwort", right: "Richtig", none: "keine Antwort", model: "Musterlösung", send: "Text an den Trainer schicken", sent: "An den Trainer geschickt ✓", short: "Kurzfassung der Prüfung – offizielle Zeit", total: "Gesamt", back: "Zurück zur Prüfungsvorbereitung", noContent: "Für dieses Niveau gibt es in deinem Paket noch nicht genug Inhalte." },
  }[lang];
  const MODS = ["Lesen", "Hören", "Schreiben", "Sprechen"];
  const mockMin = (lv) => ({ Lesen: { A1: 15, A2: 20, B1: 25, B2: 30 }[lv], "Hören": { A1: 10, A2: 12, B1: 15, B2: 15 }[lv], Schreiben: { A1: 20, A2: 25, B1: 30, B2: 40 }[lv], Sprechen: { A1: 8, A2: 10, B1: 12, B2: 15 }[lv] });
  async function mockExam(lv, fresh) {
    const KEY = "dd_mock_" + lv + (ctx.uid ? "_u" + ctx.uid : ""), Lget = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
    const [R, H, W, S, E] = await Promise.all([data("reading"), data("listening"), data("writing"), data("speaking").catch(() => ({ units: [] })), data("exams")]);
    const pick = (arr, n, k) => { const a = arr.slice().sort((x, y) => (x.id < y.id ? -1 : 1)); return a.length ? Array.from({ length: Math.min(n, a.length) }, (_, i) => a[(k * n + i) % a.length]) : []; };
    const rT = R.texts.filter((t) => t.lv === lv && (t.q || []).some((q) => q.t === "mc" || q.t === "rf")), hT = H.items.filter((t) => t.lv === lv && (t.q || []).length);
    const wT = W.tasks.filter((t) => t.lv === lv), sT = (S.units || []).filter((u) => u.lv === lv && u.t);
    const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["prep", lv]))}'>${icon("arrow-left")} ${MX.back}</button>`;
    if (!rT.length || !hT.length || !wT.length) { V.innerHTML = top(MX.t, back) + `<div class="card">${MX.noContent}</div>`; V.onclick = (e) => { onLv(e); }; return; }
    let st = Lget();
    if (fresh || !st || st.v !== 1) {
      const k = +((P.mock || {})[lv + ":n"] || 0);
      st = { v: 1, lv, mod: "Lesen", items: { r: pick(rT, 2, k).map((t) => t.id), h: pick(hT, 2, k).map((t) => t.id), w: pick(wT, 1, k)[0].id, s: (pick(sT, 1, k)[0] || {}).id || "" }, ans: {}, end: {}, plays: {}, text: "", chk: {}, done: false };
      localStorage.setItem(KEY, JSON.stringify(st));
    }
    const keep = () => localStorage.setItem(KEY, JSON.stringify(st));
    const RT = st.items.r.map((id) => R.texts.find((t) => t.id === id)).filter(Boolean), HT = st.items.h.map((id) => H.items.find((t) => t.id === id)).filter(Boolean);
    const WT = W.tasks.find((t) => t.id === st.items.w) || wT[0], ST = sT.find((u) => u.id === st.items.s);
    // all marked questions: [key, question, options[], correct index, explanation]
    const QS = [];
    RT.forEach((t) => t.q.forEach((q, i) => { if (q.t === "mc") QS.push({ m: "Lesen", k: `r:${t.id}:${i}`, src: t.id, q: q.q, o: q.o, a: q.a, x: q.x }); else if (q.t === "rf") QS.push({ m: "Lesen", k: `r:${t.id}:${i}`, src: t.id, q: q.q, o: ["Richtig", "Falsch"], a: q.a, x: q.x }); }));
    HT.forEach((t) => t.q.forEach(([q, o, a, x], i) => QS.push({ m: "Hören", k: `h:${t.id}:${i}`, src: t.id, q, o, a, x })));
    const MIN = mockMin(lv), modsOf = MODS.filter((m) => m !== "Sprechen" || ST);
    const open = (m) => QS.filter((q) => q.m === m && st.ans[q.k] == null).length;
    const clk = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    const official = Object.fromEntries((E.levels[lv]?.parts || []).map((p) => [p.m, p.min]));
    let iv = null; const stopClock = () => { if (iv) clearInterval(iv); iv = null; };
    const result = () => {
      const pct = (m) => { const q = QS.filter((x) => x.m === m); return q.length ? Math.round((q.filter((x) => st.ans[x.k] === x.a).length / q.length) * 100) : 0; };
      const self = (m, list) => (list || []).length ? Math.round(((list || []).filter((_, i) => st.chk[m + i]).length / list.length) * 100) : 0;
      const r = { Lesen: pct("Lesen"), "Hören": pct("Hören"), Schreiben: self("w", WT.check) };
      if (ST) r.Sprechen = self("s", ST.check);
      return r;
    };
    const showResult = () => {
      stopClock(); hush(); const r = result(), mods = Object.keys(r), tot = Math.round(mods.reduce((s, m) => s + r[m], 0) / mods.length), ok = mods.every((m) => r[m] >= 60);
      const optTxt = (q, i) => (i == null ? `<i class="muted">${MX.none}</i>` : `<span class="de">${esc(q.o[i])}</span>`);
      V.innerHTML = top(MX.resT + ` <span class="de">${lv}</span>`, back) +
        `<div class="card center" style="margin-bottom:12px"><h2 class="mt0">${ok ? MX.pass : MX.fail}</h2><div style="font:900 56px var(--fl);color:${ok ? "var(--ok)" : "var(--red)"}">${tot}%</div><p class="muted small" style="margin:0">${MX.passX}</p>
        <div class="grid g2" style="text-align:start;margin-top:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${mods.map((m) => `<div class="card" style="margin:0"><b class="de">${m}</b> <small class="muted">· ${esc(MX.mods[m])}</small><b style="font:800 26px var(--fl);display:block;color:${r[m] >= 60 ? "var(--ok)" : "var(--red)"}">${r[m]}%</b><small class="muted">${/Lesen|Hören/.test(m) ? MX.auto : MX.self}</small></div>`).join("")}</div>
        <p style="margin:14px 0 0"><button type="button" class="btn gold" id="mkNew">${MX.again}</button></p></div>` +
        `<div class="card" id="mkSelf" style="margin-bottom:12px"><h3 class="mt0">✍️ Schreiben – ${MX.self}</h3><p class="small muted mt0">${MX.selfX}</p>${(WT.check || []).map((c, i) => `<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" data-chk="w${i}"${st.chk["w" + i] ? " checked" : ""}> <span class="de">${esc(c)}</span></label>`).join("")}
          <details style="margin-top:8px"><summary>${MX.model}</summary><div class="de" dir="ltr" style="text-align:left;white-space:pre-wrap;margin-top:6px">${esc(WT.model || "")}</div></details>
          ${st.text.trim() ? `<p style="margin:10px 0 0"><button type="button" class="btn navy sm" id="mkSend">${MX.send}</button> <span class="small" id="mkSent"></span></p>` : ""}</div>` +
        (ST ? `<div class="card" style="margin-bottom:12px"><h3 class="mt0">🎙️ Sprechen – ${MX.self}</h3>${(ST.check || []).map((c, i) => `<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" data-chk="s${i}"${st.chk["s" + i] ? " checked" : ""}> <span class="de">${esc(c)}</span></label>`).join("")}</div>` : "") +
        `<h3>${icon("checklist")} ${MX.review}</h3>` + ["Lesen", "Hören"].map((m) => `<div class="card" style="margin-bottom:12px"><h3 class="mt0 de">${m}</h3>${QS.filter((q) => q.m === m).map((q, n) => { const y = st.ans[q.k], good = y === q.a;
          return `<div style="border-top:1px solid #eee;padding:8px 0"><b>${n + 1}.</b> <span class="de">${esc(q.q)}</span><br><span class="${good ? "ok" : "err"}" style="color:${good ? "var(--ok)" : "var(--red)"}">${good ? "✓" : "✗"} ${MX.your}: ${optTxt(q, y)}</span>${good ? "" : ` · ${MX.right}: ${optTxt(q, q.a)}`}${q.x ? `<div class="small muted">${esc(txa(q.x))}</div>` : ""}</div>`; }).join("")}</div>`).join("");
      $("#mkNew").onclick = () => mockExam(lv, true);
      V.querySelectorAll("[data-chk]").forEach((c) => (c.onchange = () => { st.chk[c.dataset.chk] = c.checked; keep(); const n = result(); (P.mock = P.mock || {})[lv] = Math.round(Object.values(n).reduce((s, v) => s + v, 0) / Object.keys(n).length); save(); }));
      if ($("#mkSend")) $("#mkSend").onclick = async (e) => { e.target.disabled = true; const r2 = await DD.post("/api/me/messages", { body: (`${MX.t} ${lv} · Schreiben: ${WT.exam}\n${WT.t.slice(0, 300)}\n\n` + st.text.trim()).slice(0, 2000) }).catch(() => ({}));
        $("#mkSent").textContent = r2.ok ? MX.sent : r2.error || "✗"; if (!r2.ok) e.target.disabled = false; };
      V.onclick = (e) => { onLv(e); };
    };
    if (st.done) return showResult();
    const handIn = () => { stopClock(); hush(); st.done = true; keep(); const r = result(), n = Object.keys(r).length;
      P.mock = P.mock || {}; P.mock[lv] = Math.round(Object.values(r).reduce((s, v) => s + v, 0) / n); P.mock[lv + ":n"] = +(P.mock[lv + ":n"] || 0) + 1; tick(); save(); showResult(); };
    const render = () => {
      stopClock(); hush(); const m = st.mod;
      if (!st.end[m]) { st.end[m] = Date.now() + MIN[m] * 60e3; keep(); }
      const over = () => Date.now() >= st.end[m], lock = over() ? " disabled" : "";
      const qHtml = (q, n) => `<div class="qz card" style="margin-bottom:10px" data-q="${q.k}"><div class="qn">${n}. <span class="de">${esc(q.q)}</span></div>${q.o.map((o, i) => `<button type="button" class="o${st.ans[q.k] === i ? " sel" : ""}" data-mo="${q.k}" data-i="${i}"${lock}>${esc(o)}</button>`).join("")}</div>`;
      let body = "", n = 0;
      if (m === "Lesen") body = RT.map((t, ti) => `<div class="card" style="margin-bottom:12px"><div class="eyebrow">Teil ${ti + 1}</div><h3 class="mt0 de">${esc(t.title)}</h3><div class="rd de" dir="ltr" lang="de" style="text-align:left">${t.paras.map((p) => `<p>${esc(p)}</p>`).join("")}</div></div>` + QS.filter((q) => q.src === t.id).map((q) => qHtml(q, ++n)).join("")).join("");
      if (m === "Hören") body = HT.map((t, ti) => { const pl = +(st.plays[t.id] || 0);
        return `<div class="card" style="margin-bottom:12px"><div class="eyebrow">Teil ${ti + 1}</div><p class="mt0"><b>${MX.sit}:</b> <span class="de">${esc((t.sit || {}).de || tx(t.sit))}</span></p>
          <p style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 10px"><button type="button" class="btn navy sm" data-mplay="${t.id}"${pl >= 2 || over() ? " disabled" : ""}>${MX.play}</button><span class="small muted" data-mpl="${t.id}">${MX.plays(pl)}</span></p>
          ${QS.filter((q) => q.src === t.id).map((q) => qHtml(q, ++n)).join("")}</div>`; }).join("");
      if (m === "Schreiben") { const wc = (st.text.match(/[A-Za-zÄÖÜäöüß]+/g) || []).length;
        body = `<div class="card"><div class="eyebrow de">${esc(WT.exam)}</div><p class="de" dir="ltr" style="text-align:left;font-size:17px">${esc(WT.t)}</p><p class="mt0"><b>${MX.points}</b></p><ul class="de" dir="ltr" style="text-align:left">${(WT.points || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <textarea class="f de" id="mkW" rows="10" dir="ltr" style="text-align:left;width:100%" spellcheck="false"${lock}>${esc(st.text)}</textarea><p class="small muted" id="mkWc">${MX.words(wc, WT.words[0], WT.words[1])}</p></div>`; }
      if (m === "Sprechen" && ST) body = `<div class="card"><div class="eyebrow de">${esc(ST.exam || "Sprechen")}</div><p class="de" dir="ltr" style="text-align:left;font-size:17px">${esc(ST.t.de || tx(ST.t))}</p>${lang !== "de" ? `<p class="muted">${esc(tx(ST.t))}</p>` : ""}
          ${ST.img ? `<img src="/learn/img/${esc(ST.img)}" alt="" style="width:100%;max-height:320px;object-fit:cover;border-radius:12px;margin:0 0 10px">` : ""}
          ${(ST.prep || []).length ? `<p class="mt0"><b>${MX.prepT}:</b></p><ul class="de" dir="ltr" style="text-align:left;margin-top:0">${ST.prep.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          ${window.DRec && navigator.mediaDevices && window.MediaRecorder ? `<p><button type="button" class="btn gold" id="mkRec"${lock}>${MX.rec}</button> <span class="small muted" id="mkRt"></span></p><audio id="mkAu" controls style="display:none;width:100%"></audio>` : `<p class="muted">${MX.noRec}</p>`}
          ${(ST.check || []).length ? `<p style="margin:12px 0 4px"><b>${MX.rateS}</b></p>${ST.check.map((c, i) => `<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" data-chk="s${i}"${st.chk["s" + i] ? " checked" : ""}> <span class="de">${esc(c)}</span></label>`).join("")}` : ""}</div>`;
      const tabs = modsOf.map((x) => `<button type="button" class="btn sm ${x === m ? "gold" : "soft"}" data-mmod="${x}">${x === "Lesen" ? "📖" : x === "Hören" ? "🎧" : x === "Schreiben" ? "✍️" : "🎙️"} <span class="de">${x}</span>${/Lesen|Hören/.test(x) && open(x) ? ` <small>(${open(x)})</small>` : ""}</button>`).join("");
      const i = modsOf.indexOf(m);
      V.innerHTML = top(MX.t + ` <span class="de">${lv}</span>`, `<span class="clockw" style="font:700 18px var(--fl)" title="${esc(MX.left)}">⏱ <b id="mkClk">${clk(st.end[m] - Date.now())}</b></span>`) +
        `<div class="card" style="margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap;position:sticky;top:0;z-index:5">${tabs}</div>` +
        `<p class="small muted">${esc(MX.mods[m])} · ${MIN[m]} ${MX.min}${official[m] ? ` · ${MX.short}: ${official[m]} ${MX.min}` : ""}</p>` + (over() ? `<p class="msg err">${MX.timeUp}</p>` : "") +
        `<div style="max-width:860px">${body}</div>` +
        `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;margin-top:14px;max-width:860px">${i > 0 ? `<button type="button" class="btn soft" data-mmod="${modsOf[i - 1]}">${MX.prev}</button>` : "<span></span>"}${i < modsOf.length - 1 ? `<button type="button" class="btn navy" data-mmod="${modsOf[i + 1]}">${MX.next} →</button>` : ""}<button type="button" class="btn gold" id="mkDone">${MX.submit}</button></div><div id="mkConf" class="card" role="alertdialog" hidden style="max-width:860px;margin-top:10px;border:2px solid var(--gold)"><p class="mt0" id="mkConfT"></p><button type="button" class="btn gold" id="mkYes">${MX.yes}</button> <button type="button" class="btn soft" id="mkNo">${MX.no}</button></div>`;
      iv = setInterval(() => { const c = $("#mkClk"); if (!c) return stopClock(); const left = st.end[m] - Date.now(); c.textContent = clk(left); if (left <= 0) { stopClock(); hush(); const ni = modsOf.indexOf(m); if (ni < modsOf.length - 1) { st.mod = modsOf[ni + 1]; keep(); render(); } else render(); } }, 1000);
      V.querySelectorAll("[data-chk]").forEach((c) => (c.onchange = () => { st.chk[c.dataset.chk] = c.checked; keep(); }));
      const ta = $("#mkW"); if (ta) ta.oninput = () => { st.text = ta.value; keep(); $("#mkWc").textContent = MX.words((ta.value.match(/[A-Za-zÄÖÜäöüß]+/g) || []).length, WT.words[0], WT.words[1]); };
      if ($("#mkRec")) { const Rr = DRec((s2, t2, url) => { const b = $("#mkRec"); if (!b) return; if (s2 === "rec") { b.textContent = MX.recStop; $("#mkRt").textContent = clk(t2 * 1000); } else { b.textContent = MX.rec; if (url) { const a = $("#mkAu"); a.src = url; a.style.display = "block"; } } });
        $("#mkRec").onclick = () => { hush(); Rr.toggle().catch(() => { $("#mkRt").textContent = MX.noRec; }); }; }
      V.onclick = (e) => {
        const o = e.target.closest("[data-mo]"); if (o && !o.disabled) { st.ans[o.dataset.mo] = +o.dataset.i; keep(); o.parentElement.querySelectorAll(".o").forEach((b) => b.classList.toggle("sel", b === o)); return; }
        const pb = e.target.closest("[data-mplay]"); if (pb && !pb.disabled) { const t = HT.find((x) => x.id === pb.dataset.mplay); st.plays[t.id] = +(st.plays[t.id] || 0) + 1; keep(); const pl = st.plays[t.id];
          V.querySelectorAll("[data-mplay]").forEach((b) => (b.disabled = true)); $(`[data-mpl="${t.id}"]`).textContent = MX.playing;
          speak(t.lines, lv === "A1" ? 0.85 : lv === "A2" ? 0.92 : 1, { onEnd: () => { const sp = $(`[data-mpl="${t.id}"]`); if (sp) sp.textContent = MX.plays(pl); V.querySelectorAll("[data-mplay]").forEach((b) => { b.disabled = +(st.plays[b.dataset.mplay] || 0) >= 2 || Date.now() >= st.end[m]; }); } }); return; }
        const mb = e.target.closest("[data-mmod]"); if (mb) { st.mod = mb.dataset.mmod; keep(); render(); window.scrollTo(0, 0); return; }
        if (e.target.closest("#mkDone")) { const left = QS.filter((q) => st.ans[q.k] == null).length, c = $("#mkConf"); $("#mkConfT").textContent = MX.sure(left); c.hidden = false; c.scrollIntoView({ block: "center", behavior: "smooth" }); $("#mkYes").focus(); return; }
        if (e.target.closest("#mkYes")) return handIn();
        if (e.target.closest("#mkNo")) { $("#mkConf").hidden = true; return; }
      };
    };
    st.started = true; keep(); return render();
    V.onclick = (e) => { onLv(e); };
  }
  const views = {
    async learn(lv) {
      css(); lv = myLv(lv); const p = await plan(lv);
      V.innerHTML = top(L.learn + ` <span class="de">${lv}</span>`) + `<p class="muted">${L.learnX}</p>` + lvBar(lv, "learn") + daily() +
        `<div class="card" id="lpP" style="margin-bottom:14px"><b>${L.progress}: ${p.pct}%</b>${bar(p.pct)}${p.next ? `<p style="margin:12px 0 6px"><b>${icon("rocket")} ${L.todayX}:</b> ${esc(p.next.st)} – <span class="de">${esc(p.next.t)}</span></p>${goBtn(p.next.go, L.go + " →")}` : ""}</div>` +
          (p.rec.length ? `<div class="card" style="margin-bottom:14px;border-inline-start:4px solid var(--gold)"><b>${icon("sparkles")} ${L.recT}</b>${p.rec.map((r) => `<p style="margin:10px 0 4px">${esc(r.t)}</p>${goBtn(r.it.go, esc(r.it.t) + " →", "soft")}`).join("")}</div>` : "") +
      p.steps.map((s, i) => { const d = s.items.length && s.items.every((x) => x.done), cur = !d && s.items.some((x) => !x.done) && p.next && p.next.k === s.k;
          const nd = s.items.filter((x) => x.done).length;
          // one module open at a time (the current one), the others folded with their count – like a course syllabus
          return `<details class="card lw${d ? " ok" : ""}${cur ? " cur" : ""}" style="margin-bottom:10px"${cur || (!p.next && i === 0) ? " open" : ""}><summary><div class="n">${d ? "✓" : i + 1}</div><div class="b"><h3>${icon(s.ic)} ${s.t}${s.items.length ? ` <span class="small muted" style="font-weight:600">· ${nd}/${s.items.length}</span>` : ""}</h3><p class="muted mt0" style="margin-bottom:0">${s.x}</p></div></summary><div class="b">
          <div class="it">${s.link ? `<a class="btn navy sm" href="${esc(s.link)}">${L.open} →</a>` : ""}${s.go ? goBtn(s.go, L.open + (s.n ? ` · ${s.n} ${L.due}` : ""), "navy") : ""}${s.items.map((it) => goBtn(it.go, (it.done ? "✓ " : "") + esc(it.t), it.done ? "soft" : "soft")).join("")}${(s.lock || []).map(lockBtn).join("")}</div>${s.lock && s.lock.length ? `<p class="small" style="margin:10px 0 0"><a href="#shop" data-go="shop">🔒 ${esc(TQ[2](s.lock.length))} – ${esc(TQ[1])} →</a></p>` : ""}</div></details>`; }).join("");
      V.onclick = (e) => onLv(e);
    },
    async read(lv, id) {
      css(); await ready; lv = myLv(lv); const R = await data("reading");
      if (!CRED && R.texts.some((t) => /^de\//.test(t.img))) CRED = await fetch("/learn/img/de/credits.json").then((r) => r.json()).catch(() => ({}));
      if (!id) {
        const T = R.texts.filter((t) => t.lv === lv);
        V.innerHTML = top(L.read) + `<p class="muted">${L.readX}</p>` + lvBar(lv, "read") + `<div class="grid g2">` + T.map((t) => `<div class="card tcard" data-lgo='${esc(JSON.stringify(["read", lv, t.id]))}'>${t.img ? `<img src="/learn/img/${esc(t.img)}" alt="" loading="lazy" style="background:#EEF2F8">` : `<div style="height:8px"></div>`}<div class="b"><h3 class="mt0 de">${esc(t.title)}</h3><p class="muted mt0">${esc(lang === "de" ? "" : t[lang] || t.en)}</p><span class="pill">${t.words} ${L.words}</span> <span class="pill">${t.min} ${L.min}</span> <span class="pill">${t.q.length} ${L.qs}</span>${got("read", t.id) ? ` <span class="pill" style="background:#E8F7EE">✓ ${P.read[t.id]}%</span>` : ""}</div></div>`).join("") + `</div>` + myWords(R);
        V.onclick = (e) => onLv(e); return;
      }
      const t = R.texts.find((x) => x.id === id); if (!t) return views.read(lv);
      const W = /[A-Za-zÄÖÜäöüßé]+(?:-[A-Za-zÄÖÜäöüßé0-9]+)*/g, sv = P.words || {};
      const wrapW = (p) => esc(p).replace(W, (w) => { const k = R.forms[w] ?? R.forms[w.toLowerCase()]; return k == null ? w : `<w data-k="${k}"${sv[R.lex[k][0]] ? ' class="sv"' : ""}>${w}</w>`; });
      const wrap = (p) => split(p).map((x) => `<span class="sn">${wrapW(x)}</span>`).join(" ");
      V.innerHTML = top(`<span class="de">${esc(t.title)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["read", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="card" style="max-width:860px">${t.img ? `<img class="rdimg" src="/learn/img/${esc(t.img)}" alt="${esc(t.title)}">${cred(t.img)}` : ""}<p class="muted mt0">${esc(lang === "de" ? "" : t[lang] || t.en)} · <span class="pill de">${t.lv}</span> <span class="pill">${t.words} ${L.words}</span></p>
        <p class="small" style="background:#FFF8E1;border-radius:10px;padding:8px 12px">👆 ${L.tap}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px"><button type="button" class="btn navy sm" id="rdPlay">🔊 ${L.listen}</button><button type="button" class="btn soft sm" id="rdSlow">${L.slow}</button><button type="button" class="btn soft sm" id="rdStop">■ ${L.stop}</button>${goBtn(["dict", lv, t.id], "" + L.dict, "soft")}${goBtn(["speak", lv, t.id], "" + L.speakL, "soft")}</div>
        <div class="rd" lang="de">${t.paras.map((p) => `<p>${wrap(p)}</p>`).join("")}</div></div>
        ${(t.voc || []).length ? `<div class="card" style="max-width:860px;margin-top:12px"><h3 class="mt0">${L.vocT}</h3><p class="mt0">${goBtn(["words", t.lv, "t:" + t.id], "🃏 " + L.vocSet, "soft")}</p><table class="vtab">${t.voc.map((k) => { const e = R.lex[k]; return `<tr><td>${esc(e[0])} <span class="g">${esc(e[1])}</span></td><td>${esc(lang === "ar" ? e[2] : e[3])}</td></tr>`; }).join("")}</table></div>` : ""}
        ${(t.ex || []).length ? `<div class="card" style="max-width:860px;margin-top:12px"><h3 class="mt0">${L.exT}</h3><table class="vtab">${t.ex.map((e) => `<tr><td style="white-space:normal">${esc(e[0])}</td><td>${esc(lang === "ar" ? e[1] : e[2])}</td></tr>`).join("")}</table></div>` : ""}
        ${t.gram ? `<div class="card" style="max-width:860px;margin-top:12px;background:#F1F4FB"><b>📐 ${L.gramT}:</b> <span class="de" style="direction:ltr">${esc(t.gram)}</span></div>` : ""}
        <h3>${icon("checklist")} ${L.questions}</h3><div style="max-width:860px">${quiz(t.id, t.q)}</div>`;
      wireQuiz(t.id, (s) => mark("read", t.id, Math.max(s, (P.read || {})[t.id] || 0)));
      const SN = [...V.querySelectorAll(".rd .sn")], cur = (i) => SN.forEach((x, j) => x.classList.toggle("cur", j === i));
      const read = (r) => speak(t.paras.map((p) => ["N", p]), r, { onPart: (i) => { cur(i); const e = SN[i]; if (e && e.getBoundingClientRect().bottom > innerHeight - 80) e.scrollIntoView({ block: "center", behavior: "smooth" }); }, onEnd: () => cur(-1) });
      $("#rdPlay").onclick = () => read(0.95); $("#rdSlow").onclick = () => read(0.7); $("#rdStop").onclick = () => { hush(); cur(-1); };
      V.onclick = (e) => { const w = e.target.closest("w"); if (w) sheet(R, +w.dataset.k, w); };
    },
    async write(lv, id) {
      css(); lv = myLv(lv); const Wd = await data("writing");
      if (!id) {
        const T = Wd.tasks.filter((t) => t.lv === lv);
        V.innerHTML = top(L.write) + `<p class="muted">${L.writeX}</p><p class="muted" style="font-size:.85em">ⓘ ${L.wNote}</p>` + lvBar(lv, "write") +
          `<div class="card" style="margin-bottom:14px"><b>${L.steps}</b><ol style="margin:8px 0 0">${Wd.steps.map((s) => `<li>${esc(tx(s))}</li>`).join("")}</ol></div>` +
          `<div class="grid g2">` + T.map((t) => `<div class="card pc">${pic(t.id)}<span class="pill de">${esc(t.exam)}</span> <span class="pill">${t.words[0]}–${t.words[1]} ${L.wc}</span> <span class="pill">${t.min} ${L.min}</span>${got("write", t.id) ? ` <span class="pill" style="background:#E8F7EE">✓${P.write[t.id] > 1 ? ` ${L.best}: ${P.write[t.id]}` : ""}</span>` : ""}<p class="de" style="margin:10px 0 6px;direction:ltr;text-align:left">${esc(t.t)}</p>${lang === "de" ? "" : `<p class="muted mt0">${esc(t.ar && lang === "ar" ? t.ar : "")}</p>`}${goBtn(["write", lv, t.id], L.open + " →")}</div>`).join("") + `</div>`;
        V.onclick = (e) => onLv(e); return;
      }
      const t = Wd.tasks.find((x) => x.id === id); if (!t) return views.write(lv);
      const key = "dd_wr_" + t.id; let txt = ""; try { txt = localStorage.getItem(key) || ""; } catch {}
      V.innerHTML = top(`<span class="de">${esc(t.exam)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["write", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="grid g2 wt"><div><div class="card"><h3 class="mt0">${L.task}</h3><div class="task">${esc(t.t)}</div>${lang === "ar" ? `<p class="muted">${esc(t.ar)}</p>` : ""}<b>${L.points}:</b><ul class="de" style="direction:ltr;text-align:left">${t.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        ${(t.voc || []).length ? `<div class="card" style="margin-top:12px"><h3 class="mt0">${L.wVoc}</h3><table class="vtab">${t.voc.map(([d, a, e]) => `<tr><td class="de" dir="ltr">${esc(d)}</td><td>${esc(lang === "ar" ? a : e)}</td></tr>`).join("")}</table></div>` : ""}<div class="card" style="margin-top:12px"><h3 class="mt0">${L.red}</h3>${t.red.map((r) => `<span class="chip" data-red="${esc(r)}">${esc(r)}</span>`).join("")}</div>
        <div class="card" style="margin-top:12px"><h3 class="mt0">${L.checklist}</h3>${t.check.map((c, i) => `<label style="display:flex;gap:8px;align-items:center;direction:ltr;text-align:left;font-family:var(--fl);margin:4px 0"><input type="checkbox"> ${esc(c)}</label>`).join("")}</div></div>
        <div><div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b><span id="wc">0</span> ${L.wc} <span class="muted">(${L.target}: ${t.words[0]}–${t.words[1]})</span></b><button type="button" class="btn soft sm" id="wtT">⏱ ${L.timer} ${t.min}:00</button></div>
        <textarea id="wtx" lang="de" spellcheck="false" placeholder="${L.ownText}">${esc(txt)}</textarea>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn gold" id="wtS">${L.send}</button><button type="button" class="btn soft" id="wtM">${L.showModel}</button><button type="button" class="btn navy" id="wtTr">${icon("message-circle")} ${L.toTrainer}</button></div><div id="wtR"></div>
        <div class="card" style="margin-top:12px;background:#F8FAFD"><b>${L.selfT}</b><ul id="wtSelf" style="list-style:none;padding:0;margin:8px 0 0"></ul></div>
        <div id="wtMod" style="display:none" class="card"><h3 class="mt0">${L.model}</h3><div class="text" style="white-space:pre-wrap">${esc(t.model)}</div></div></div></div></div>`;
      const mail = /^(Liebe|Lieber|Hallo|Sehr geehrte|Hi)\b/.test(t.model.trim());
      const CONN = /\b(weil|dass|denn|deshalb|deswegen|obwohl|wenn|als|damit|trotzdem|außerdem|aber|sondern|darum|während|nachdem|bevor|ob)\b/g;
      const self = () => {
        const v = ta.value.trim(), n = (v.match(/[A-Za-zÄÖÜäöüß0-9-]+/g) || []).length, lines = v.split(/\n+/).map((x) => x.trim()).filter(Boolean);
        const conn = new Set((v.match(CONN) || []).map((x) => x.toLowerCase())).size, need = t.lv === "A1" ? 1 : t.lv === "A2" ? 2 : 3;
        const sents = v.split(/(?<=[.!?])\s+/).filter((x) => /[A-Za-zÄÖÜäöüß]/.test(x)), caps = sents.every((x) => /^[„"(]?[A-ZÄÖÜ0-9]/.test(x.trim()));
        const R = [[n >= t.words[0] && n <= t.words[1] * 1.25, `${L.cWords}: ${n} / ${t.words[0]}–${t.words[1]}`]];
        if (mail) R.push([/^(Liebe|Lieber|Hallo|Sehr geehrte|Guten Tag|Hi)\b/.test(lines[0] || ""), L.cHello], [/(Grüße|Grüßen|Gruß|Bis bald|Dein|Deine|Ihr|Ihre)\b/.test(lines.slice(-3).join(" ")), L.cBye]);
        R.push([conn >= need, `${L.cConn}: ${conn}`], [!!v && caps, L.cCaps]);
        $("#wtSelf").innerHTML = R.map(([ok, x]) => `<li style="margin:4px 0">${ok ? "✓" : "○"} ${esc(x).replace(/\(([^)]*)\)/g, '<bdi dir="ltr" class="de">($1)</bdi>')}</li>`).join("");
      };
      const ta = $("#wtx"), wc = () => { $("#wc").textContent = (ta.value.match(/[A-Za-zÄÖÜäöüß0-9-]+/g) || []).length; self(); try { localStorage.setItem(key, ta.value); } catch {} };
      ta.oninput = wc; wc();
      let tm = null; $("#wtT").onclick = (e) => { if (tm) { clearInterval(tm); tm = null; e.target.textContent = `⏱ ${L.timer} ${t.min}:00`; return; } let s = t.min * 60; tm = setInterval(() => { s--; e.target.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (s <= 0) { clearInterval(tm); tm = null; e.target.textContent = "⏱ 0:00 ✓"; } }, 1000); };
      $("#wtM").onclick = () => { $("#wtMod").style.display = "block"; if (!got("write", t.id)) mark("write", t.id); };
      $("#wtTr").onclick = async (e) => {
        if (ta.value.trim().length < 20) { ta.focus(); return; }
        e.target.disabled = true;
        const head = `${L.write}: ${t.exam} (${t.lv})\n${t.t.slice(0, 300)}\n\n`, r = await DD.post("/api/me/messages", { body: (head + ta.value.trim()).slice(0, 2000) }).catch(() => ({}));
        e.target.disabled = false; $("#wtR").innerHTML = r.ok ? `<p class="msg ok">${L.sentT}</p>` : `<p class="msg err">${esc(r.error || "✗")}</p>`; if (r.ok && !got("write", t.id)) mark("write", t.id);
      };
      $("#wtS").onclick = async (e) => {
        if (ta.value.trim().length < 20) { ta.focus(); return; }
        if (!C.ai) { $("#wtR").innerHTML = `<p class="muted">${L.noAi}</p>`; return; }
        e.target.disabled = true; e.target.textContent = L.sending;
        const r = await DD.post("/api/ai/homework", { task: t.t + " " + t.points.join(" "), level: t.lv, text: ta.value }).catch(() => ({}));
        e.target.disabled = false; e.target.textContent = L.send;
        $("#wtR").innerHTML = r.ok && r.ai && r.ai.writing ? DD.aiWriting(r.ai.writing) : `<p class="msg err">${esc(r.error || L.noAi)}</p>`;
        const sc = r.ok && r.ai && r.ai.writing && +r.ai.writing.score; mark("write", t.id, sc ? Math.max(sc, +(P.write || {})[t.id] || 0) : (P.write || {})[t.id] || 1);
      };
      V.onclick = (e) => { const c = e.target.closest("[data-red]"); if (!c) return; const s = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, s) + (s && !/\s$/.test(ta.value.slice(0, s)) ? " " : "") + c.dataset.red + " " + ta.value.slice(s); wc(); ta.focus(); };
    },
    async prep(lv, testId) {
      css(); lv = myLv(lv); const E = await data("exams"), X = (E.levels || {})[lv];
      // a level outside the plan: only the level bar with its lock card (the exam data of that level is not sent)
      if (!X) { V.innerHTML = top(L.prep + ` <span class="de">${lv}</span>`) + `<p class="muted">${L.prepX}</p>` + lvBar(lv, "prep"); V.onclick = (e) => onLv(e); return; }
      if (testId === "mock") return mockExam(lv);
      if (testId) {
        const t = (E.tests[lv] || []).find((x) => x.id === testId); if (!t) return views.prep(lv);
        V.innerHTML = top(`<span class="de">${esc(t.t)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["prep", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
          `<div style="max-width:860px">${quiz(t.id, t.items.map(([q, o, a]) => ({ t: "mc", q, o, a })))}</div>`;
        wireQuiz(t.id, (s) => mark("test", t.id, Math.max(s, (P.test || {})[t.id] || 0)));
        V.onclick = null; return;
      }
      V.innerHTML = top(L.prep + ` <span class="de">${lv}</span>`) + `<p class="muted">${L.prepX}</p>` + lvBar(lv, "prep") +
        `<div class="card" id="mockCard" style="margin-bottom:14px;border:2px solid var(--gold);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h3 class="mt0">📝 ${MX.t} <span class="de">${lv}</span></h3><p class="muted mt0" style="margin-bottom:0">${MX.x}</p><p class="small" style="margin:6px 0 0">${MODS.map((x) => `<b class="de">${x}</b> ${mockMin(lv)[x]} ${MX.min}`).join(" · ")}</p>${(P.mock || {})[lv] != null ? `<p class="small" style="margin:6px 0 0">${MX.last}: <b>${P.mock[lv]}%</b></p>` : ""}</div>${goBtn(["prep", lv, "mock"], (() => { try { const m = JSON.parse(localStorage.getItem("dd_mock_" + lv + (ctx.uid ? "_u" + ctx.uid : "")) || "null"); return m && m.started && !m.done ? MX.resume : MX.start; } catch { return MX.start; } })())}</div>` +
        `<div class="card" style="margin-bottom:14px"><h3 class="mt0 de">${esc(X.exam)}</h3><p class="muted mt0">${esc(tx(X.x))}</p><p class="small muted" style="margin:0">${esc(tx(E.note))}</p></div>` +
        `<h3>${icon("checklist")} ${L.parts}</h3><div class="grid g2">` + X.parts.map((p) => `<div class="card"><h3 class="mt0"><span class="de">${esc(p.m)}</span> <span class="pill">${p.min} ${L.min}</span></h3><ul class="de" style="direction:ltr;text-align:left;padding-inline-start:18px;margin:0 0 8px">${p.teile.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p style="margin:0;background:#FFF8E1;border-radius:10px;padding:8px 10px">${esc(tx(p.tip))}</p></div>`).join("") + `</div>` +
        (X.telc ? `<div class="card" style="margin-top:12px"><b class="de">telc</b>: ${esc(tx(X.telc))}</div>` : "") +
        `<h3>${icon("target")} ${L.tests}</h3><div class="grid g2">` + (E.tests[lv] || []).map((t) => `<div class="card"><h3 class="mt0 de">${esc(t.t)}</h3><p class="muted mt0">${t.items.length} ${L.qs}${got("test", t.id) ? ` · ✓ ${P.test[t.id]}%` : ""}</p>${goBtn(["prep", lv, t.id], L.start + " →")}</div>`).join("") + `</div>` +
        `<h3>${icon("world")} ${L.official}</h3><div class="card rel">${X.official.map((o) => `<a href="${esc(o.u)}" target="_blank" rel="noopener" class="de" style="display:block;margin:6px 0">${esc(o.t)} ↗</a>`).join("")}</div>` +
        (X.kb ? `<div class="card" style="margin-top:12px"><h3 class="mt0">${icon("book-2")} ${L.kb}</h3><p class="de mt0">${esc(X.kb.t)}</p><a class="btn navy sm" href="${esc(booksTo("/band" + X.kb.band + "/"))}">${L.open} ↗</a></div>` : "") +
        `<h3>${icon("sparkles")} ${L.tips}</h3><div class="card"><ul style="margin:0">${E.general.map((g) => `<li>${esc(tx(g))}</li>`).join("")}</ul></div>`;
      V.onclick = (e) => onLv(e);
    },
    async fun(lv, id) {
      css(); const F = await data("fun"), S = Object.fromEntries(F.series.map((s) => [s.id, s]));
      if (!id) {
        lv = LV.includes(lv) && canSee(lv) ? lv : "";
        const T = F.items.filter((t) => (!lv || t.lv === lv) && canSee(t.lv));
        V.innerHTML = top(L.fun) + `<p class="muted">${L.funX}</p>` +
          `<div class="card" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">${["", ...LV].map((l) => !l || canSee(l) ? `<button type="button" class="btn sm ${l === lv ? "gold" : "soft"}" data-lv="${l}" data-view="fun">${l || L.all}</button>` : `<button type="button" class="btn sm soft lvlock" disabled aria-disabled="true" title="${KX.lock}">🔒 ${l}</button>`).join("")}${LV.some((l) => !canSee(l)) ? `<a class="small" style="margin-inline-start:auto;align-self:center" href="#shop" data-go="shop">🔒 ${KX.go}</a>` : ""}</div>` +
          `<div class="card" style="margin-bottom:14px"><b>${L.how}:</b> ${esc(tx(F.how))}${(F.playlists || []).length ? `<p style="margin:10px 0 0"><button type="button" class="btn navy sm" id="plJump">▶ ${L.plT} (${F.playlists.filter((x) => (!lv || x.lv === lv) && canSee(x.lv)).length})</button></p>` : ""}</div>` +
          F.series.map((s) => { const its = T.filter((t) => t.s === s.id); if (!its.length) return "";
            return `<h3>${icon("movie")} <span class="de">${esc(s.name)}</span> <span class="muted" style="font-weight:400">· ${esc(tx(s.kind))} · ${esc(s.by)}</span></h3><p class="muted mt0">${esc(tx(s.x))}</p><div class="grid g2" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">` +
              its.map((t) => `<div class="card tcard" data-lgo='${esc(JSON.stringify(["fun", lv, t.id]))}'><img src="https://i.ytimg.com/vi/${esc(t.yt)}/mqdefault.jpg" alt="" loading="lazy"><div class="b"><b class="de">${esc(t.t)}</b><br><span class="pill de">${t.lv}</span> <span class="pill">${esc(t.len)}</span>${got("fun", t.id) ? ' <span class="pill" style="background:#E8F7EE">✓</span>' : ""}</div></div>`).join("") + `</div>`; }).join("") +
          ((F.playlists || []).some((x) => !lv || x.lv === lv) ? `<h3 id="plH">${icon("player-play")} ${L.plT}</h3><p class="muted mt0">${L.plX}</p><div class="grid g2" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">` +
            F.playlists.filter((x) => (!lv || x.lv === lv) && canSee(x.lv)).map((x) => `<div class="card tcard pl" data-lgo='${esc(JSON.stringify(["fun", lv, x.id]))}'><img src="https://i.ytimg.com/vi/${esc(x.img)}/mqdefault.jpg" alt="" loading="lazy"><div class="b"><b class="de">${esc(x.t)}</b><br><span class="pill de">${x.range || x.lv}</span> <span class="pill">▶ ${x.pl ? L.plN : "1h"}</span> <span class="pill">${esc(x.by)}</span>${got("fun", x.id) ? ' <span class="pill" style="background:#E8F7EE">✓</span>' : ""}<p class="small muted" style="margin:6px 0 0">${esc(tx(x.x))}</p></div></div>`).join("") + `</div>` : "");
        V.onclick = (e) => onLv(e); if ($("#plJump")) $("#plJump").onclick = () => $("#plH").scrollIntoView({ behavior: "smooth" }); return;
      }
      const pl = (F.playlists || []).find((x) => x.id === id);
      if (pl) {
        V.innerHTML = top(`<span class="de">${esc(pl.t)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["fun", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
          `<div style="max-width:960px">${ytBox(pl.pl ? "https://www.youtube-nocookie.com/embed/videoseries?list=" + pl.pl : "https://www.youtube-nocookie.com/embed/" + pl.yt, pl.t)}
          <p class="muted small">${esc(pl.by)} · <span class="pill de">${pl.range || pl.lv}</span></p>
          <div class="card"><p class="mt0">${esc(tx(pl.x))}</p><p class="mt0">${L.plTip}</p><button type="button" class="btn ${got("fun", pl.id) ? "soft" : "gold"}" id="plOk">${L.plDone}</button> ${goBtn(["words", lv], "⭐ " + L.vocab, "soft")}</div></div>`;
        $("#plOk").onclick = (e) => { mark("fun", pl.id); tick(); e.target.className = "btn soft"; }; wireCC();
        V.onclick = null; return;
      }
      const t = F.items.find((x) => x.id === id); if (!t) return views.fun(lv); const s = S[t.s];
      V.innerHTML = top(`<span class="de">${esc(s.name)} · ${esc(t.t)}</span>`, `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["fun", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="grid g2"><div>${ytBox("https://www.youtube-nocookie.com/embed/" + t.yt, t.t)}
        <p class="muted small">${esc(s.by)}</p>
        <div class="card"><h3 class="mt0">👀 ${L.watchT}</h3><p class="mt0">${esc(tx(t.task))}</p></div></div>
        <div><div class="card"><h3 class="mt0">${L.wordsT}</h3><p class="mt0"><button type="button" class="btn gold sm" data-saveall="1">${L.saveAll}</button> <span class="small muted" id="saR"></span></p><table class="tb" style="width:100%">${t.words.map(([de, ar, en]) => `<tr><td class="de" style="direction:ltr;text-align:left"><b>${esc(de)}</b> <button type="button" class="btn soft sm" data-say="${esc(de)}" aria-label="${L.say}" style="padding:2px 8px">🔊</button> <button type="button" class="btn soft sm" data-svw='${esc(JSON.stringify([de, ar, en]))}' style="padding:2px 8px">${(P.words || {})[de] ? "★" : "☆"} ${L.saveW}</button></td><td>${esc(lang === "ar" ? ar : en)}</td></tr>`).join("")}</table></div>
        <h3>${L.qT}</h3>${quiz(t.id, t.q.map(([q, o, a]) => ({ t: "mc", q, o, a })))}</div></div>`;
      wireQuiz(t.id, () => mark("fun", t.id)); wireCC();
      V.onclick = (e) => { const b = e.target.closest("[data-say]"); if (b) return speak(b.dataset.say, 0.85);
        if (e.target.closest("[data-saveall]")) { const n = saveAll(t.words); $("#saR").textContent = L.savedAll(n); document.querySelectorAll("[data-svw]").forEach((v) => (v.textContent = "★ " + L.saveW)); return; }
        const v = e.target.closest("[data-svw]"); if (!v) return; const [de, ar, en] = JSON.parse(v.dataset.svw); P.words = P.words || {}; P.words[de] = P.words[de] ? 0 : ["", ar, en]; save(); v.textContent = (P.words[de] ? "★ " : "☆ ") + L.saveW; };
    },
    async words(lv, mode) {
      css(); await ready; lv = myLv(lv); const D = deck(), du = D.filter(isDue), learned = D.filter((w) => w.s.b >= 5).length;
      const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["words", lv]))}'>${icon("arrow-left")} ${L.back}</button>`;
      const mean = (w) => (lang === "ar" ? w.ar || w.en : w.en || w.ar);
      if (!mode) {
        V.innerHTML = top(L.vocab) + `<p class="muted">${L.wordsX}</p>` +
          `<div class="card" style="margin-bottom:14px;display:flex;justify-content:space-around;text-align:center;gap:8px">${[[du.length, L.due], [D.length, L.total], [learned, L.learned]].map(([n, t]) => `<div><b style="font-size:28px;display:block">${n}</b><span class="muted small">${t}</span></div>`).join("")}</div>` +
          (D.length ? `<div class="card" style="margin-bottom:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${du.length ? goBtn(["words", lv, "cards"], `${L.review} (${du.length})`) + goBtn(["words", lv, "type"], `${L.typeIt}`, "navy") : `<span>${L.noneDue}</span> ` + goBtn(["words", lv, "all"], L.practiceAll, "navy")}</div>` : `<div class="card" style="margin-bottom:14px"><p class="mt0">${L.emptyW}</p></div>`) +
          `<div class="card" style="margin-bottom:14px;display:flex;gap:6px;flex-wrap:wrap">${LV.map((l) => `<button type="button" class="btn soft sm" data-starter="${l}">＋ ${L.starter(l)}</button>`).join("")}</div>` +
          (D.length ? `<div class="card" style="margin-bottom:14px"><button type="button" class="btn navy sm" id="wAnki">${L.anki}</button> <span class="small muted">${L.ankiX}</span></div>` : "") +
          (D.length ? `<div class="card"><table class="tb" style="width:100%">${D.sort((a, b) => (a.s.d || 0) - (b.s.d || 0)).map((w) => `<tr><td class="de" style="direction:ltr;text-align:left"><b>${esc(w.de)}</b>${w.g ? `<br><small class="muted">${esc(w.g)}</small>` : ""}</td><td>${esc(mean(w))}</td><td style="white-space:nowrap"><span class="dots" title="${w.s.b}/6">${[1, 2, 3, 4, 5, 6].map((i) => `<i class="${w.s.b >= i ? "on" : ""}" style="width:8px;height:8px;margin:0 1px"></i>`).join("")}</span></td></tr>`).join("")}</table></div>` : "");
        if ($("#wAnki")) $("#wAnki").onclick = () => {
          const cl = (x) => String(x || "").replace(/[\t\r\n]+/g, " ").trim();
          const rows = D.map((w) => [cl(w.de), cl([w.ar, w.en].filter(Boolean).join(" – ")), cl(w.g)].join("\t"));
          const txt = "#separator:tab\n#html:false\n#notetype:Basic (and reversed card)\n#deck:dabei Deutsch\n#columns:Deutsch\tBedeutung\tGrammatik\n" + rows.join("\n") + "\n";
          const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" })); a.download = "dabei-deutsch-woerter.txt"; document.body.appendChild(a); a.click(); a.remove();
        };
        V.onclick = async (e) => { const b = e.target.closest("[data-starter]"); if (!b) return; const F = await data("fun"); P.words = P.words || {}; let n = 0;
          for (const it of F.items.filter((x) => x.lv === b.dataset.starter)) for (const [de, ar, en] of it.words) if (!P.words[de] && n < 15) { P.words[de] = ["", ar, en]; n++; }
          save(); views.words(lv); };
        return;
      }
      let Q, vocSet = null;
      if (/^t:/.test(mode)) {   // vocabulary set of one reading text: add its key words to the deck, then flash cards with exactly these words
        const R = await data("reading"), t = R.texts.find((x) => x.id === mode.slice(2)); if (!t) return views.words(lv);
        P.words = P.words || {}; let n = 0; const set = new Set();
        for (const k of t.voc || []) { const e = R.lex[k]; if (!e) continue; set.add(e[0]); if (!P.words[e[0]]) { P.words[e[0]] = [e[1], e[2], e[3]]; n++; } }
        save(); vocSet = t.id; mode = "cards";   // the set counts as done only after going through all its cards (audit #79)
        Q = deck().filter((w) => set.has(w.de)).sort(() => Math.random() - 0.5);
        if (n) setTimeout(() => { const h = V.querySelector(".fc"); if (h) h.insertAdjacentHTML("beforebegin", `<p class="small muted" style="text-align:center">＋ ${L.vocAdd(n)}</p>`); }, 0);
      } else Q = (mode === "all" ? D : du).sort(() => Math.random() - 0.5).slice(0, 20);
      let done = 0, right = 0;
      const grade = (w, ok) => { const s = { ...w.s }; s.b = ok ? Math.min(6, (s.b || 0) + 1) : 0; s.d = Date.now() + IV[s.b]; s.t = Date.now(); (P.srs = P.srs || {})[w.de] = s; save(); };
      const norm = (x) => x.trim().replace(/\s+/g, " ").replace(/[.!?]$/, "");
      const card = () => {
        const w = Q[0];
        if (!w) { if (done) tick(); if (vocSet && done && !got("voc", vocSet)) mark("voc", vocSet); save(); V.innerHTML = top(L.vocab, back) + `<div class="card fc"><div class="done-ic" aria-hidden="true">✓</div><h3>${L.finished}</h3><p>${L.result(right, done)}</p>${goBtn(["words", lv], L.back, "navy")}</div>`; V.onclick = null; return; }
        const prog = `<p class="muted small" style="text-align:center">${done + 1} / ${done + Q.length}</p>`;
        if (mode === "type") {
          V.innerHTML = top(L.typeIt, back) + prog + `<div class="card fc"><div class="m">${esc(mean(w))}</div>${w.g ? `<div class="g">${esc(w.g.replace(new RegExp(w.de.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), "…"))}</div>` : ""}<input id="wIn" class="dinp" style="margin-top:14px;text-align:center" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Deutsch…"><div id="wFb" style="margin-top:12px;min-height:30px"></div><button type="button" class="btn gold" id="wChk">${L.check}</button></div>`;
          const inp = $("#wIn"); inp.focus();
          const chk = () => { if ($("#wChk").dataset.next) { Q.shift(); done++; return card(); }
            const a = norm(inp.value), art = (w.g.match(/^(der|die|das)\s/) || [])[1], C2 = [w.de, art ? art + " " + w.de : null].filter(Boolean).map(norm), ok = C2.some((x) => x.toLowerCase() === a.toLowerCase());
            const exact = ok && C2.includes(a);
            grade(w, ok); if (ok) right++; else Q.push(Q[0]);
            $("#wFb").innerHTML = (ok ? `<b style="color:#1E7A4F">✓ ${esc(art ? art + " " + w.de : w.de)}</b>` + (!exact ? `<br><small class="muted">${L.wrongCase}</small>` : art && a.toLowerCase() === w.de.toLowerCase() ? `<br><small class="muted">${L.art}: ${esc(art + " " + w.de)}</small>` : "") : `<b style="color:#C62828">✗ ${esc(art ? art + " " + w.de : w.de)}</b>`);
            speak(art ? art + " " + w.de : w.de, 0.85); $("#wChk").textContent = L.cont + " →"; $("#wChk").dataset.next = "1"; };
          $("#wChk").onclick = chk; inp.onkeydown = (e) => { if (e.key === "Enter") chk(); };
        } else {
          V.innerHTML = top(L.review, back) + prog + `<div class="card fc"><div class="de1">${esc(w.de)}</div>${w.g ? `<div class="g">${esc(w.g)}</div>` : ""}<p><button type="button" class="btn soft sm" id="wSay">🔊 ${L.say}</button></p><p class="small muted" style="margin:0 0 8px">👆 ${L.fcHint}</p><div id="wM" style="display:none"><div class="m">${esc(mean(w))}</div>${lang !== "en" && w.en ? `<div class="g">${esc(w.en)}</div>` : ""}<p style="display:flex;gap:8px;justify-content:center;margin-top:16px"><button type="button" class="btn soft" id="wNo">${L.forgot}</button><button type="button" class="btn gold" id="wOk">${L.knew}</button></p></div><button type="button" class="btn navy" id="wShow">${L.show}</button></div>`;
          speak(w.de, 0.85);
          $("#wSay").onclick = () => speak(w.de, 0.85);
          $("#wShow").onclick = (e) => { $("#wShow").style.display = "none"; const m = $("#wM"); m.style.display = "block"; m.animate && m.animate([{ transform: "rotateX(90deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" }); };
          // flashcard: tap the card or press space to flip; → / 1 = I knew it, ← / 2 = not yet
          V.querySelector(".fc").onclick = (e) => { if (!e.target.closest("button") && $("#wShow").style.display !== "none") $("#wShow").click(); };
          document.onkeydown = (e) => { if (!$("#wShow")) return (document.onkeydown = null); if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
            if (e.key === " " && $("#wShow").style.display !== "none") { e.preventDefault(); $("#wShow").click(); }
            else if ($("#wM").style.display === "block" && (e.key === "ArrowRight" || e.key === "1")) $("#wOk").click();
            else if ($("#wM").style.display === "block" && (e.key === "ArrowLeft" || e.key === "2")) $("#wNo").click(); };
          $("#wOk").onclick = () => { grade(w, true); right++; done++; Q.shift(); card(); };
          $("#wNo").onclick = () => { grade(w, false); done++; Q.push(Q.shift()); if (Q.filter((x) => x === w).length > 1) Q.pop(); card(); };
        }
        V.onclick = null;
      };
      card();
    },
    async gram(lv, id) {
      css(); lv = myLv(lv); const G = await data("grammar"), R = await data("reading"), PG = P.gram || {};
      const ttl = (g) => lang === "de" ? g.de : `<span class="de">${esc(g.de)}</span> <span class="muted small">· ${esc(g[lang] || g.en)}</span>`;
      if (!id) {
        const T = G.topics.filter((g) => g.lv === lv), weak = T.filter((g) => PG[g.id] > 1 && PG[g.id] < 70);
        V.innerHTML = top(L.gram) + `<p class="muted">${L.gramX}</p>` + lvBar(lv, "gram") + (weak.length ? `<div class="card" style="margin-bottom:12px;border-inline-start:4px solid var(--gold)"><b>${L.gRev}</b><div class="it" style="margin-top:8px">${weak.map((g) => goBtn(["gram", lv, g.id], `${esc(g.de)} · ${PG[g.id]}%`, "soft")).join("")}</div></div>` : "") +
          `<div class="grid g2">` + T.map((g, i) => `<div class="card pc">${pic(g.id)}<span class="pill">${i + 1}</span>${PG[g.id] ? ` <span class="pill" style="background:${PG[g.id] >= 70 ? "#E8F7EE" : "#FFF4E0"}">${PG[g.id] > 1 ? PG[g.id] + "%" : "✓"}</span>` : ""}<h3 style="margin:8px 0 4px">${ttl(g)}</h3><p class="muted mt0 small">${g.q.length} ${L.qs} · ${g.v.length} </p>${goBtn(["gram", lv, g.id], L.open + " →")}</div>`).join("") + `</div>`;
        V.onclick = (e) => onLv(e); return;
      }
      const g = G.topics.find((x) => x.id === id); if (!g) return views.gram(lv);
      const T = G.topics.filter((x) => x.lv === g.lv), k = T.indexOf(g), nx = T[k + 1];
      const rd = g.rd.map((r) => R.texts.find((t) => t.id === r)).filter(Boolean);
      V.innerHTML = top(ttl(g), `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["gram", lv]))}'>${icon("arrow-left")} ${L.back}</button>`) +
        `<div class="card"><h3 class="mt0">${L.gRule}</h3><p style="font-size:1.05em;line-height:1.8">${esc(lang === "ar" ? g.r.ar : g.r.en)}</p></div>
        <style>.gnext .btn,.it .btn{white-space:normal;text-align:start;max-width:100%}@media (max-width:640px){.gtab tr:first-child{display:none}.gtab tr{display:block;border-bottom:1px solid #E6EAF0;padding:4px 0}.gtab,.gtab tbody{display:block;width:100%}.gtab td{display:block;border:0;white-space:normal!important;overflow-wrap:anywhere}.gtab td[data-h]::before{content:attr(data-h);display:block;font-size:.75em;color:var(--muted);font-family:var(--fb)}}</style><div class="card" style="margin-top:12px"><h3 class="mt0">${L.gForms}</h3><div><table class="vtab gtab"><tr><th>${L.gAff}</th><th>${L.gNeg}</th><th>${L.gQ}</th></tr>${g.f.map((r) => `<tr>${r.map((c, j) => `<td class="de" dir="ltr" data-h="${[L.gAff, L.gNeg, L.gQ][j]}">${c === "–" ? "" : `<button type="button" class="lnk" data-say="${esc(c)}">🔊</button> ${esc(c)}`}</td>`).join("")}</tr>`).join("")}</table></div></div>
        <div class="card" style="margin-top:12px"><h3 class="mt0">${L.gMist}</h3>${g.x.map(([w, r, a, e]) => `<div style="margin:8px 0;padding:8px 10px;background:#FBF7F2;border-radius:10px"><span class="de" dir="ltr" style="color:#B42318;text-decoration:line-through">${esc(w)}</span> → <b class="de" dir="ltr" style="color:#1E7A4F">${esc(r)}</b><div class="small muted">${esc(lang === "ar" ? a : e)}</div></div>`).join("")}</div>
        ${g.v.length ? `<div class="card" style="margin-top:12px"><h3 class="mt0">${L.gVid}</h3><div class="grid g2">${g.v.map((v) => `<div><button type="button" class="gvp" data-id="${esc(v.y)}" aria-label="▶ ${esc(v.t)}" style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;cursor:pointer;background:#111 url(https://i.ytimg.com/vi/${esc(v.y)}/mqdefault.jpg) center/cover;color:#fff;font-size:30px">▶</button><p class="de small" style="margin:6px 0 0"><b>${esc(v.t)}</b><br><span class="muted">${esc(v.ch)} · ${esc(v.d)}</span></p></div>`).join("")}</div></div>` : ""}
        <h3>${L.gEx}</h3>${quiz("g-" + g.id, g.q)}
        ${rd.length ? `<div class="card" style="margin-top:12px"><h3 class="mt0">${L.gUse}</h3><div class="it">${rd.map((t) => goBtn(["read", t.lv, t.id], `${esc(t.title)} <span class="muted">${t.lv}</span>`, "soft")).join("")}</div></div>` : ""}
        ${nx ? `<p class="gnext" style="margin-top:14px">${goBtn(["gram", lv, nx.id], esc(nx.de) + " →", "navy")}</p>` : ""}`;
      wireQuiz("g-" + g.id, (sc) => { mark("gram", g.id, Math.max(sc, PG[g.id] || 0)); });
      V.onclick = (e) => {
        const b = e.target.closest("[data-say]"); if (b) return speak(b.dataset.say, 0.9);
        const v = e.target.closest(".gvp"); if (!v) return;
        const fr = document.createElement("iframe"); fr.className = "ytbox"; fr.src = `https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de`;
        fr.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; fr.allowFullscreen = true; fr.title = v.getAttribute("aria-label"); fr.style.cssText = "display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px"; v.replaceWith(fr);
      };
    },
    async speak(lv, id) {
      css(); await ready; lv = myLv(lv); const R = await data("reading"), SP = await data("speaking").catch(() => ({ units: [] }));
      if (id && id.startsWith("s-")) return spUnit(lv, SP.units.find((u) => u.id === id));
      if (!id) {
        const T = R.texts.filter((t) => t.lv === lv), U = SP.units.filter((u) => u.lv === lv);
        V.innerHTML = top(L.speakL) + `<p class="muted">${L.spCurX}</p>` + lvBar(lv, "speak") + `<h3>${L.spCur}</h3><div class="grid g2" style="margin-bottom:18px">` + U.map((u) => `<div class="card pc">${u.img ? `<img class="cpic" src="/learn/img/${esc(u.img)}" alt="" loading="lazy">` : pic(u.id)}<span class="pill">${esc(L.spKinds[u.kind] || u.kind)}</span>${got("speak", u.id) ? ' <span class="pill" style="background:#E8F7EE">✓</span>' : ""}<h3 class="de" style="margin:8px 0 4px">${esc(u.title)}</h3><p class="muted mt0 small de">${esc(u.exam)}</p>${goBtn(["speak", lv, u.id], "" + L.open + " →")}</div>`).join("") + `</div><h3>${L.spRep}</h3><p class="muted">${L.speakX}</p><div class="grid g2">` + T.map((t) => `<div class="card"><h3 class="mt0 de">${esc(t.title)}</h3><p class="muted mt0">${sents(t).length} ${L.sents}${got("speak", t.id) ? ` · ✓ ${P.speak[t.id]}%` : ""}</p>${goBtn(["speak", lv, t.id], "" + L.go + " →")}</div>`).join("") + `</div>`;
        V.onclick = (e) => onLv(e); return;
      }
      const t = R.texts.find((x) => x.id === id); if (!t) return views.speak(lv);
      const S = sents(t), sc = [], SR = window.SpeechRecognition || window.webkitSpeechRecognition; let i = 0, rec = null;
      const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["speak", lv]))}'>${icon("arrow-left")} ${L.back}</button>`;
      const step = () => {
        if (rec) { try { rec.abort(); } catch {} rec = null; }
        if (i >= S.length) { const p = Math.round(sc.reduce((a, b) => a + b, 0) / Math.max(1, sc.length)); mark("speak", t.id, Math.max(p, (P.speak || {})[t.id] || 0));
          V.innerHTML = top(`<span class="de">${esc(t.title)}</span>`, back) + `<div class="card fc"><div class="done-ic" aria-hidden="true">✓</div><h3 id="spEnd">${L.speakDone(p)}</h3>${goBtn(["speak", lv, t.id], L.again, "soft")} ${goBtn(["read", lv, t.id], L.read, "navy")}</div>`; V.onclick = null; return; }
        const s = S[i];
        V.innerHTML = top(`${L.speakL} · <span class="de">${esc(t.title)}</span>`, back) + `<div class="card" style="max-width:760px"><p class="muted mt0">${L.sentence(i + 1, S.length)}</p>${bar(Math.round((i / S.length) * 100))}
          <p class="small" style="margin:14px 0 4px">${L.readIt}</p><p id="spS" class="df" lang="de" style="background:#F6F8FC;border-radius:10px;padding:10px 14px;margin:0">${esc(s)}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 0"><button type="button" class="btn soft" id="spP">🔊 ${L.play}</button><button type="button" class="btn soft" id="spSl">${L.slow}</button>${SR ? `<button type="button" class="btn gold" id="spT">${L.talk}</button>` : ""}</div>
          ${SR ? "" : `<p class="small muted">${L.noSR}</p><div style="display:flex;gap:6px;flex-wrap:wrap">${L.selfR.map((x, k) => `<button type="button" class="btn soft sm" data-self="${[100, 60, 30][k]}">${x}</button>`).join("")}</div>`}
          <div id="spR" class="df" style="margin:12px 0"></div><button type="button" class="btn navy" id="spN" style="display:none">${i + 1 < S.length ? L.nextS + " →" : L.done + " ✓"}</button></div>`;
        const done = (p, html) => { sc[i] = p; $("#spR").innerHTML = html + ` <b style="font-family:var(--fb)">· ${p}%</b>`; $("#spN").style.display = ""; };
        $("#spP").onclick = () => speak(s, 0.85); $("#spSl").onclick = () => speak(s, 0.6); $("#spN").onclick = () => { i++; step(); };
        if (SR) $("#spT").onclick = (e) => {
          hush();
          rec = new SR(); rec.lang = "de-DE"; rec.interimResults = false; rec.maxAlternatives = 1; e.target.disabled = true; e.target.textContent = L.listening;
          rec.onresult = (ev) => { const said = ((ev.results[0] || [])[0] || {}).transcript || ""; const r = cmpWords(s, said, true); done(r.p, `<small class="muted">${L.heard}: <bdi dir="ltr" lang="de">„${esc(said)}“</bdi></small><br>` + r.html); };
          rec.onerror = () => {}; rec.onend = () => { e.target.disabled = false; e.target.textContent = L.talk; };
          try { rec.start(); } catch { e.target.disabled = false; e.target.textContent = L.talk; }
        };
        V.onclick = (e) => { const b = e.target.closest("[data-self]"); if (b) done(+b.dataset.self, ""); };
      };
      step();
    },
    async hear(lv, id) {
      css(); await ready; lv = myLv(lv); const H = await data("listening");
      if (!id) {
        const T = H.items.filter((t) => t.lv === lv);
        V.innerHTML = top(L.hear) + `<p class="muted">${L.hearX} <span class="small">(${L.voicesCr})</span></p>` + lvBar(lv, "hear") + `<div class="card" style="margin-bottom:14px"><b>${L.how}:</b> ${esc(tx(H.how))}</div><div class="grid g2">` +
          T.map((t) => `<div class="card pc">${pic(t.id)}<h3 class="mt0 de">${KIND[t.kind] || ""} ${esc(t.t)}</h3>${t.kind ? `<span class="pill">${esc(L.kinds[t.kind] || t.kind)}</span> ` : ""}<p class="muted mt0">${esc(tx(t.sit))}</p><p class="small muted">${t.lines.length} ${L.linesN} · ${t.q.length} ${L.qs}${got("hear", t.id) ? ` · ✓ ${P.hear[t.id]}%` : ""}</p>${goBtn(["hear", lv, t.id], L.go + " →")}</div>`).join("") + `</div>`;
        V.onclick = (e) => onLv(e); return;
      }
      const d = H.items.find((x) => x.id === id); if (!d) return views.hear(lv);
      const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["hear", lv]))}'>${icon("arrow-left")} ${L.back}</button>`;
      const lineOf = d.lines.flatMap(([, t], i) => split(t).map(() => i));
      V.innerHTML = top(`<span class="de">${esc(d.t)}</span>`, back) + `<div class="grid g2"><div>
        <div class="card"><p class="mt0">${d.kind ? `<span class="pill">${KIND[d.kind] || ""} ${esc(L.kinds[d.kind] || d.kind)}</span> ` : ""}<b>${L.sitT}:</b> ${esc(tx(d.sit))}</p>${d.pre ? `<div style="background:#FFF8E1;border-radius:10px;padding:8px 12px;margin-bottom:8px"><b>${L.preT}:</b> ${esc(txa(d.pre))}</div>` : ""}<p class="small muted mt0">${L.hearTip}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn navy" id="hP">🔊 ${L.play}</button><button type="button" class="btn soft" id="hS">${L.slow}</button><button type="button" class="btn soft" id="hX">■ ${L.stop}</button><label class="small" style="display:inline-flex;gap:4px;align-items:center">${L.speedT} <select id="hR" class="inp" style="width:auto;padding:4px 6px">${[0.7, 0.85, 1, 1.15].map((r) => `<option value="${r}"${r === 1 ? " selected" : ""}>${r}×</option>`).join("")}</select></label><button type="button" class="btn soft sm" id="hT">${L.trans}</button></div>
          <div id="hTx" class="rd" lang="de" style="display:none;margin-top:12px;font-size:17px">${d.lines.map(([w, t], i) => `<p class="sn" data-l="${i}" style="margin:0 0 8px;padding:2px 6px"><b style="color:${SPC[w] || "var(--navy2)"}">${esc(d.who[w])}:</b> ${esc(t)}</p>`).join("")}</div></div>
        <div class="card"><h3 class="mt0">${L.wordsT}</h3><p class="mt0"><button type="button" class="btn gold sm" data-saveall="1">${L.saveAll}</button> <span class="small muted" id="saR"></span></p>${wgrid(d.words.map(([de, ar, en]) => [de, lang === "ar" ? ar : en]))}</div></div>
        <div><h3 class="mt0">${L.qT}</h3>${quiz(d.id, d.q.map(([q, o, a, x]) => ({ t: "mc", q, o, a, x })))}</div></div>`;
      let heard = got("hear", d.id); const unlock = () => { heard = true; const b = $("#hT"); if (b) { b.disabled = false; b.title = ""; } };
      wireQuiz(d.id, (sc) => { unlock(); mark("hear", d.id, Math.max(sc, (P.hear || {})[d.id] || 0)); });
      if (!heard) { $("#hT").disabled = true; $("#hT").title = L.trLock; $("#hTx").insertAdjacentHTML("beforebegin", `<p class="small muted" id="hLk">🔒 ${L.trLock}</p>`); }
      const LN = [...V.querySelectorAll("#hTx .sn")], cur = (i) => LN.forEach((x, j) => x.classList.toggle("cur", j === i));
      let started = false; const lk = () => { const e = $("#hLk"); if (e) e.remove(); unlock(); };
      const play = (r) => { started = true; speak(d.lines, r, { onPart: (i) => cur(lineOf[i]), onEnd: () => { cur(-1); lk(); } }); };
      $("#hP").onclick = () => play(+$("#hR").value || 1); $("#hS").onclick = () => play(0.75); $("#hX").onclick = () => { hush(); cur(-1); if (started) lk(); };
      $("#hT").onclick = (e) => { const x = $("#hTx"), on = x.style.display === "none"; x.style.display = on ? "block" : "none"; e.target.textContent = on ? L.hideT : L.trans; };
      V.onclick = (e) => { const b = e.target.closest("[data-say]"); if (b) return speak(b.dataset.say, 0.9); if (e.target.closest("[data-saveall]")) $("#saR").textContent = L.savedAll(saveAll(d.words)); };
    },
    async beruf(f, sub) {
      css(); await ready;
      if (!ENT.all && !ENT.paid) { V.innerHTML = top(L.beruf || "Beruf") + lockCard({ t: KX.lock, x: KX.paidOnly, start: !ENT.trial }); return; }
      const B = await data("beruf"), PB = P.beruf || {};
      const nm = (x) => lang === "de" ? x.de : x.t[lang] || x.t.en, mean = (w) => lang === "ar" ? w[1] : w[2];
      const back = (g) => `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(g))}'>${icon("arrow-left")} ${L.back}</button>`;
      const doneOf = (F) => [...F.units, ...F.tasks, { id: F.id + ":w" }].filter((u) => PB[u.id]).length, allOf = (F) => F.units.length + F.tasks.length + 1;
      const F = B.fields.find((x) => x.id === f);
      if (!F) {
        V.innerHTML = top(L.beruf) + `<p class="muted">${L.berufX}</p><div class="card" style="margin-bottom:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><span>${L.wayT}</span><a class="btn soft sm" href="#germany" data-gogermany="1">${L.wayGo} →</a></div><div class="grid g2">` +
          B.fields.map((x) => { const d = doneOf(x), a = allOf(x); return `<div class="card pc">${pic("bf-" + x.id)}<h3 class="mt0">${icon(x.icon)} ${esc(nm(x))}</h3><p class="muted mt0"><span class="pill de">${esc(x.lv)}</span> <span class="de">${lang === "de" ? "" : esc(x.de)}</span></p><p class="small muted">${x.units.length} ${L.unitsN} · ${x.w.length} ${L.words}${d ? ` · ✓ ${d}/${a}` : ""}</p>${bar(Math.round((d / a) * 100))}<div style="margin-top:10px">${goBtn(["beruf", x.id], L.go + " →")}</div></div>`; }).join("") + `</div>`;
        V.onclick = (e) => { if (e.target.closest("[data-gogermany]")) { e.preventDefault(); const b = document.querySelector('#nav button[data-v="germany"]'); if (b) b.click(); } };
        return;
      }
      const U = F.units.find((u) => u.id === sub), T = F.tasks.find((t) => t.id === sub);
      if (U) {   // a dialogue from work: two recorded voices, transcript, words, questions (same player as the listening section)
        const lineOf = U.lines.flatMap(([, t], i) => split(t).map(() => i));
        V.innerHTML = top(`${icon(F.icon)} <span class="de">${esc(U.t)}</span>`, back(["beruf", F.id])) + `<div class="grid g2"><div>
          <div class="card"><p class="mt0"><span class="pill de">${esc(U.lv)}</span> <b>${L.sitT}:</b> ${esc(tx(U.sit))}</p><p class="small muted mt0">${L.hearTip}</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn navy" id="hP">🔊 ${L.play}</button><button type="button" class="btn soft" id="hS">${L.slow}</button><button type="button" class="btn soft" id="hX">■ ${L.stop}</button><label class="small" style="display:inline-flex;gap:4px;align-items:center">${L.speedT} <select id="hR" class="inp" style="width:auto;padding:4px 6px">${[0.7, 0.85, 1, 1.15].map((r) => `<option value="${r}"${r === 1 ? " selected" : ""}>${r}×</option>`).join("")}</select></label><button type="button" class="btn soft sm" id="hT">${L.trans}</button></div>
            <div id="hTx" class="rd" lang="de" style="display:none;margin-top:12px;font-size:17px">${U.lines.map(([w, t], i) => `<p class="sn" data-l="${i}" style="margin:0 0 8px;padding:2px 6px"><b style="color:${SPC[w] || "var(--navy2)"}">${esc(U.who[w])}:</b> ${esc(t)}</p>`).join("")}</div></div>
          <div class="card"><h3 class="mt0">${L.wordsT}</h3><p class="mt0"><button type="button" class="btn gold sm" data-saveall="1">${L.saveAll}</button> <span class="small muted" id="saR"></span></p>${wgrid(U.words.map((w) => [w[0], mean(w)]))}</div></div>
          <div><h3 class="mt0">${L.qT}</h3>${quiz(U.id, U.q.map(([q, o, a, x]) => ({ t: "mc", q, o, a, x })))}</div></div>`;
        wireQuiz(U.id, (sc) => { (P.beruf = P.beruf || {}); mark("beruf", U.id, Math.max(sc, PB[U.id] || 0)); });
        const LN = [...V.querySelectorAll("#hTx .sn")], cur = (i) => LN.forEach((x, j) => x.classList.toggle("cur", j === i));
        const play = (r) => speak(U.lines, r, { onPart: (i) => cur(lineOf[i]), onEnd: () => cur(-1) });
        $("#hP").onclick = () => play(1); $("#hS").onclick = () => play(0.75); $("#hX").onclick = () => { hush(); cur(-1); };
        $("#hT").onclick = (e) => { const x = $("#hTx"), on = x.style.display === "none"; x.style.display = on ? "block" : "none"; e.target.textContent = on ? L.hideT : L.trans; };
        V.onclick = (e) => { const b = e.target.closest("[data-say]"); if (b) return speak(b.dataset.say, 0.9); if (e.target.closest("[data-saveall]")) $("#saR").textContent = L.savedAll(saveAll(U.words)); };
        return;
      }
      if (T) {   // writing task: the required words light up while you write, then the model text; can go to the trainer
        const key = "dd_beruf_" + T.id, has = (w, x) => x.toLowerCase().includes(w.toLowerCase());
        let own = ""; try { own = localStorage.getItem(key) || ""; } catch {}
        V.innerHTML = top(`<span class="de">${esc(T.t)}</span>`, back(["beruf", F.id])) + `<div class="card" style="max-width:860px"><p class="mt0"><span class="pill de">${esc(T.lv)}</span> <b>${L.task}:</b> ${esc(tx(T.task))}</p>
          <p class="small"><b>${L.needT}:</b> <span id="btN">${T.need.map((w) => `<span class="pill de" data-need="${esc(w)}">${esc(w)}</span>`).join(" ")}</span></p>
          <textarea id="btA" class="f de" lang="de" rows="9" style="width:100%" placeholder="${L.ownText}">${esc(own)}</textarea>
          <p class="small muted" id="btC"></p>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn soft" id="btM">${L.showModel}</button><button type="button" class="btn navy" id="btTr">${icon("message-circle")} ${L.toTrainer}</button></div><div id="btR"></div>
          <div id="btMod" class="card de" lang="de" style="display:none;background:#F6F7FB;margin-top:12px"><b>${L.model}</b><p style="margin-bottom:0">${esc(T.model)}</p></div></div>`;
        const ta = $("#btA"), upd = () => { const x = ta.value, n = toks(x).length, k = T.need.filter((w) => has(w, x)).length;
          V.querySelectorAll("[data-need]").forEach((p) => { const ok = has(p.dataset.need, x); p.style.background = ok ? "#DDF3E4" : ""; p.textContent = (ok ? "✓ " : "") + p.dataset.need; });
          $("#btC").textContent = `${L.cWords}: ${n} · ${k}/${T.need.length} ✓`; try { localStorage.setItem(key, x); } catch {}
          if (k === T.need.length && n >= 40 && !PB[T.id]) { mark("beruf", T.id, 100); PB[T.id] = 100; } };
        ta.oninput = upd; upd();
        $("#btM").onclick = () => { $("#btMod").style.display = "block"; };
        $("#btTr").onclick = async (e) => { if (ta.value.trim().length < 20) { ta.focus(); return; } e.target.disabled = true;
          const r = await DD.post("/api/me/messages", { body: (`${L.beruf}: ${T.t} (${T.lv})\n\n` + ta.value.trim()).slice(0, 2000) }).catch(() => ({}));
          e.target.disabled = false; $("#btR").innerHTML = r.ok ? `<p class="msg ok">${L.sentT}</p>` : `<p class="msg err">${esc(r.error || "✗")}</p>`; };
        V.onclick = null; return;
      }
      // one field: facts, videos, words (+ test), phrases, dialogues, writing tasks, official links
      const pool = F.w.map((w) => mean(w)), wq = F.w.map((w, i) => ({ t: "mc", q: w[0], o: [mean(w), pool[(i + 3) % pool.length], pool[(i + 7) % pool.length]], a: 0 })).filter((q) => new Set(q.o).size === 3);
      const pick = shuffle(wq, hash(F.id + new Date().toDateString())).slice(0, 10).map(([q]) => q);
      V.innerHTML = top(`${icon(F.icon)} ${esc(nm(F))}`, back(["beruf"])) + `<div class="fhead"><img src="/learn/img/gen/bf-${esc(F.id)}.webp" alt="" onerror="this.remove()"><p>${esc(tx(F.x))}</p></div>
        <div class="grid g2"><div>
          <div class="card"><h3 class="mt0">${L.facts}</h3><table class="tb" style="width:100%;table-layout:fixed;overflow-wrap:anywhere">${F.facts.map((r) => `<tr><td class="de" style="width:34%"><b>${esc(r[0])}</b></td><td>${esc(lang === "de" ? r[1] : lang === "ar" ? r[2] : r[3])}</td></tr>`).join("")}</table><p class="small muted" style="margin-bottom:0">${L.factsNote}</p>
            ${F.id === "pflege" ? `<p style="margin-bottom:0"><a class="btn soft sm" style="white-space:normal;text-align:start;height:auto" href="${esc(ctx.booksTo("/band109/"))}">${icon("notebook")} ${L.kbBook} ↗</a></p>` : ""}</div>
          ${F.units.length ? `<div class="card"><h3 class="mt0">${L.dlgT}</h3>${F.units.map((u) => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid #EEF0F5"><img class="cthumb" src="/learn/img/gen/${esc(u.id)}.webp" alt="" loading="lazy" onerror="this.remove()"><span style="flex:1;min-width:160px"><span class="pill de">${esc(u.lv)}</span> <b class="de">${esc(u.t)}</b><br><small class="muted">${esc(tx(u.sit))}</small></span><span>${PB[u.id] ? `✓ ${PB[u.id]}% ` : ""}${goBtn(["beruf", F.id, u.id], L.go + " →", PB[u.id] ? "soft" : "gold")}</span></div>`).join("")}</div>` : ""}
          ${F.tasks.length ? `<div class="card"><h3 class="mt0">${L.tasksT}</h3>${F.tasks.map((t) => `<p style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:6px 0"><span><span class="pill de">${esc(t.lv)}</span> <b class="de">${esc(t.t)}</b></span>${PB[t.id] ? "✓ " : ""}${goBtn(["beruf", F.id, t.id], L.go + " →", PB[t.id] ? "soft" : "gold")}</p>`).join("")}</div>` : ""}
          ${F.vids.length ? `<div class="card"><h3 class="mt0">${icon("movie")} ${L.vidsT}</h3><div class="grid g2">${F.vids.map(([id, t, c]) => `<div><button type="button" class="gvp" data-id="${esc(id)}" aria-label="▶ ${esc(t)}" style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;cursor:pointer;background:#111 url(https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg) center/cover;color:#fff;font-size:30px">▶</button><p class="de small" style="margin:6px 0 0"><b>${esc(t)}</b><br><span class="muted">${esc(c)}</span></p></div>`).join("")}</div></div>` : ""}
        </div><div>
          <div class="card"><h3 class="mt0">${L.wordsT}</h3><p class="mt0"><button type="button" class="btn gold sm" data-saveall="1">${L.saveAll}</button> <span class="small muted" id="saR"></span></p>${wgrid(F.w.map((w) => [w[0], mean(w)]))}</div>
          ${F.p.length ? `<div class="card"><h3 class="mt0">${L.phr}</h3>${F.p.map((w) => `<p style="margin:8px 0"><button type="button" class="btn soft sm" data-say="${esc(w[0])}" aria-label="${L.say}">🔊</button> <b class="de" lang="de">${esc(w[0])}</b><br><small class="muted">${esc(lang === "de" ? "" : mean(w))}</small></p>`).join("")}</div>` : ""}
          <div class="card"><h3 class="mt0">${L.linksT}</h3>${F.links.map(([n, u]) => `<a class="pill de" style="margin:4px;white-space:normal;overflow-wrap:anywhere" target="_blank" rel="noopener" href="${esc(u)}">${esc(n)} ↗</a>`).join("")}</div>
        </div></div>
        <div class="card qgrid" style="margin-top:14px"><h3 class="mt0">${L.wtest}${PB[F.id + ":w"] ? ` · ✓ ${PB[F.id + ":w"]}%` : ""}</h3>${quiz(F.id + "-w", pick)}</div>`;
      wireQuiz(F.id + "-w", (sc) => mark("beruf", F.id + ":w", Math.max(sc, PB[F.id + ":w"] || 0)));
      V.onclick = (e) => {
        const b = e.target.closest("[data-say]"); if (b) return speak(b.dataset.say, 0.9);
        if (e.target.closest("[data-saveall]")) return ($("#saR").textContent = L.savedAll(saveAll(F.w)));
        const v = e.target.closest(".gvp"); if (!v) return;
        const fr = document.createElement("iframe"); fr.className = "ytbox"; fr.src = `https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&cc_lang_pref=de&hl=de`;
        fr.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; fr.allowFullscreen = true; fr.title = v.getAttribute("aria-label"); fr.style.cssText = "display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px"; v.replaceWith(fr);
      };
    },
    async dict(lv, id) {
      css(); await ready; lv = myLv(lv); const R = await data("reading");
      if (!id) {
        const T = R.texts.filter((t) => t.lv === lv);
        V.innerHTML = top(L.dict) + `<p class="muted">${L.dictX}</p>` + lvBar(lv, "dict") + `<div class="grid g2">` + T.map((t) => `<div class="card"><h3 class="mt0 de">${esc(t.title)}</h3><p class="muted mt0">${sents(t).length} ${L.sents}${got("dict", t.id) ? ` · ✓ ${P.dict[t.id]}%` : ""}</p>${goBtn(["dict", lv, t.id], "" + L.go + " →")}</div>`).join("") + `</div>`;
        V.onclick = (e) => onLv(e); return;
      }
      const t = R.texts.find((x) => x.id === id); if (!t) return views.dict(lv);
      const S = sents(t), sc = []; let i = 0;
      const diff = (want, got) => cmpWords(want, got);
      const back = `<button type="button" class="btn soft sm" data-lgo='${esc(JSON.stringify(["dict", lv]))}'>${icon("arrow-left")} ${L.back}</button>`;
      const step = () => {
        if (i >= S.length) { const p = Math.round(sc.reduce((a, b) => a + b, 0) / Math.max(1, sc.length)); mark("dict", t.id, Math.max(p, (P.dict || {})[t.id] || 0));
          V.innerHTML = top(`<span class="de">${esc(t.title)}</span>`, back) + `<div class="card fc"><div class="done-ic" aria-hidden="true">✓</div><h3>${L.dictDone(p)}</h3>${goBtn(["dict", lv, t.id], L.again, "soft")} ${goBtn(["read", lv, t.id], L.read, "navy")}</div>`; V.onclick = null; return; }
        const s = S[i];
        V.innerHTML = top(`${L.dict} · <span class="de">${esc(t.title)}</span>`, back) + `<div class="card" style="max-width:760px"><p class="muted mt0">${L.sentence(i + 1, S.length)}</p>${bar(Math.round((i / S.length) * 100))}
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 0"><button type="button" class="btn navy" id="dP">🔊 ${L.play}</button><button type="button" class="btn soft" id="dS">${L.slow}</button><button type="button" class="btn soft sm" id="dV">👁 ${L.showS}</button></div>
          <p id="dNv" class="small muted" style="display:none">${L.noVoice}</p><p id="dT" class="de" style="display:none;direction:ltr;text-align:left;background:#F6F8FC;border-radius:10px;padding:8px 12px">${esc(s)}</p>
          <textarea id="dIn" class="dinp" rows="2" lang="de" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${L.yourA}"></textarea>
          <div id="dR" class="df" style="margin:12px 0"></div><button type="button" class="btn gold" id="dC">${L.check}</button></div>`;
        const play = (r) => speak(s, r); setTimeout(() => play(0.85), 250);
        $("#dP").onclick = () => play(0.85); $("#dS").onclick = () => play(0.6); $("#dV").onclick = () => { $("#dT").style.display = "block"; };
        setTimeout(() => { const vs = window.speechSynthesis ? speechSynthesis.getVoices() : []; if (!(window.DSpeak && DSpeak.has(s)) && !vs.some((v) => /^de/i.test(v.lang)) && $("#dNv")) $("#dNv").style.display = "block"; }, 1200);
        $("#dC").onclick = (e) => { if (e.target.dataset.next) { i++; return step(); } const r = diff(s, $("#dIn").value); sc.push(r.p); $("#dR").innerHTML = r.html + ` <b style="font-family:var(--fb)">· ${r.p}%</b>`; e.target.textContent = i + 1 < S.length ? L.nextS + " →" : L.done + " ✓"; e.target.dataset.next = "1"; };
        V.onclick = null;
      };
      step();
    },
  };
  const $ = (q) => V.querySelector(q) || document.querySelector(q);
  // streak and goal of the day (shown on the learning path and the home card)
  function daily() {
    const g = P.goal || 3, n = Math.min(g, (P.days || {})[today()] || 0), st = streak(), du = deck().filter(isDue).length;
    return `<div class="card" style="margin-bottom:14px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div><b>🔥 ${st}</b> ${st === 1 ? L.streak1 : L.streak}</div><div><b>${L.goal}:</b> <span class="dots">${Array.from({ length: g }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span> <small class="muted">${L.goalX(n, g)}</small></div>${du ? `<button type="button" class="btn soft sm" data-lgo='["words"]'>${du} ${L.due}</button>` : ""}</div><p class="small muted" style="margin:-6px 0 12px">☁️ ${L.sync}</p>`;
  }
  // word sheet: lemma, grammar, Arabic/English, listen, save
  function sheet(R, k, el) {
    document.querySelectorAll(".rd w.on").forEach((x) => x.classList.remove("on")); el.classList.add("on");
    const [lemma, gram, ar, en] = R.lex[k], sv = (P.words || {})[lemma];
    let s = document.getElementById("wsheet"); if (!s) { s = document.createElement("div"); s.id = "wsheet"; s.className = "wsheet"; s.setAttribute("role", "dialog"); document.body.appendChild(s); }
    s.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><div class="lm">${esc(lemma)}</div><div class="gr">${esc(gram)}</div></div><button type="button" class="btn soft sm" id="wsX" aria-label="✕">✕</button></div>
      ${lang !== "en" ? `<p style="font-size:19px;margin:10px 0 4px" dir="rtl">${esc(ar)}</p>` : ""}<p class="de" style="margin:4px 0 10px;direction:ltr;text-align:left;color:var(--navy2)">${esc(en)}</p>
      <p class="small muted de" style="direction:ltr;text-align:left;margin:0 0 10px">„${esc(el.textContent)}“</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn navy sm" id="wsS">🔊 ${L.say}</button><button type="button" class="btn ${sv ? "soft" : "gold"} sm" id="wsV">${sv ? L.saved : L.save}</button></div>`;
    s.querySelector("#wsX").onclick = () => { s.remove(); el.classList.remove("on"); };
    s.querySelector("#wsS").onclick = () => { const b = withArt(lemma, gram); speak(el.textContent === lemma || el.textContent === b ? [["N", b]] : [["N", el.textContent], ["N", b]], 0.9); };
    s.querySelector("#wsV").onclick = (e) => { P.words = P.words || {}; P.words[lemma] = P.words[lemma] ? 0 : [gram, ar, en]; save(); e.target.textContent = P.words[lemma] ? L.saved : L.save; document.querySelectorAll(".rd w").forEach((w) => { if (R.lex[+w.dataset.k][0] === lemma) w.classList.toggle("sv", !!P.words[lemma]); }); };
  }
  function myWords() {
    const W = Object.entries(P.words || {}).filter(([, v]) => v); if (!W.length) return "";
    return `<details class="card" style="margin-top:14px"><summary><b>★ ${L.myWords} (${W.length})</b> <button type="button" class="btn gold sm" data-lgo='["words"]' style="margin-inline-start:8px">${L.review}</button></summary><table class="tb" style="width:100%;margin-top:8px">${W.map(([l, [g, ar, en]]) => `<tr><td class="de" style="direction:ltr;text-align:left"><b>${esc(l)}</b><br><small class="muted">${esc(g)}</small></td><td>${esc(lang === "ar" ? ar : en)}</td></tr>`).join("")}</table></details>`;
  }
  // card for the home page: next step of the learning path
  async function todayCard(lv) {
    lv = myLv(lv); const p = await plan(lv);
    return `<div class="card" id="todayC" style="border:2px solid var(--gold);background:linear-gradient(135deg,#FFF9E6,#fff)"><h3 class="mt0">${icon("rocket")} ${L.today}: ${L.todayX}</h3>${p.next ? `<p class="mt0"><b>${esc(p.next.st)}</b> – <span class="de">${esc(p.next.t)}</span></p>` : ""}<div style="margin:8px 0 10px">${bar(p.pct)}<small class="muted">${L.progress} ${lv}: ${p.pct}%</small></div><p class="small" style="margin:0 0 10px">🔥 <b>${streak()}</b> ${streak() === 1 ? L.streak1 : L.streak} · ${L.goal}: <span class="dots">${Array.from({ length: P.goal || 3 }, (_, i) => `<i class="${i < Math.min(P.goal || 3, (P.days || {})[today()] || 0) ? "on" : ""}" style="width:10px;height:10px"></i>`).join("")}</span>${deck().filter(isDue).length ? ` · <button type="button" class="btn soft sm" data-lgo='["words"]'>${deck().filter(isDue).length} ${L.due}</button>` : ""}</p>${p.next ? goBtn(p.next.go, L.go + " →") + " " : ""}<button type="button" class="btn soft sm" data-go="learn">${L.learn}</button></div>`;
  }
  // list pages of the trial: the locked rest of A1 below the open items
  for (const [v, k] of [["read", "read"], ["hear", "hear"], ["write", "write"], ["speak", "speak"], ["gram", "gram"], ["fun", "fun"], ["dict", "dict"], ["prep", "test"]]) {
    const f = views[v]; views[v] = async function (lv, id) { const r = await f.apply(this, arguments);
      if (id == null && trialA1(myLv(lv)) && !V.querySelector(".paycard")) { const T = await teaser(); V.insertAdjacentHTML("beforeend", teaseCard(T[k])); } return r; };
  }
  return { views, labels: L, todayCard };
};
