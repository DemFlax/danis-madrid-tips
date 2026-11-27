/* Dani's Madrid quiz: a 4-question game that unlocks the guide.
   Content lives in QUIZ_CONFIG; the logic below doesn't need editing to change questions. */
const QUIZ_CONFIG = {
  // Paste the Google Apps Script web app URL (ends in /exec) to log answers in the Sheet.
  // Leave empty and the quiz still works; answers just aren't saved.
  sheetUrl: "",
  storageKey: "dmt-quiz-done",
  // Real-face sticker used for the "you got it" effect and the face confetti
  faceImage: "assets/dani-face.webp",
  // Time on a right answer before moving to the next question (ms)
  advanceAfter: 3000,
  intro: {
    say: "¡Hola! Before my secret Madrid tips, a tiny quiz. Four questions. Zero pressure. OK, a little pressure.",
    kicker: "QUICK QUIZ",
    title: "Unlock Dani's Madrid tips",
    lead: "Takes 30 seconds. Snacks not included.",
    button: "Let's play",
  },
  questions: [
    {
      id: "q1",
      title: "What do locals drink instead of sangria?",
      tag: "¡Olé!",
      say: "Easy one to warm up. I hope.",
      options: [
        { text: "Tinto de verano", icon: "🍷", correct: true,
          say: "¡Olé! Red wine and lemon soda, over ice. The locals' secret weapon." },
        { text: "Liquid paella", icon: "🥘",
          say: "Liquid paella?! I'm going to pretend I didn't hear that. Try again!" },
        { text: "Olive oil shots", icon: "🫒",
          say: "Healthy? Maybe. A thing? Absolutely not. Try again!" },
      ],
    },
    {
      id: "q2",
      title: "How do Spaniards do tapas?",
      tag: "¡Eso es!",
      say: "You did this today, so no excuses.",
      options: [
        { text: "Bar hopping", icon: "🚶", correct: true,
          say: "¡Eso es! One drink, one tapa, next bar. You're basically a madrileño now." },
        { text: "Delivery to bed", icon: "🛏️",
          say: "Tapas in bed? Crumbs everywhere. Nope. Try again!" },
        { text: "One bar, forever", icon: "🪑",
          say: "Loyal, I like it. But in Madrid we keep moving! Try again." },
      ],
    },
    {
      id: "q3",
      title: "Who's your favourite guide ever?",
      tag: "Correct! x3",
      say: "Take your time. Think carefully.",
      allCorrect: true,
      options: [
        { text: "Dani", icon: "🎩", say: "Correct! Also, excellent taste." },
        { text: "No one better than Dani", icon: "🏆", say: "Correct! You're a very wise person." },
        { text: "Of course Dani", icon: "⭐", say: "Correct! Was it ever in doubt?" },
      ],
      afterSay: " (Spoiler: they were all correct. I'm very humble.)",
    },
  ],
  open: {
    id: "q4",
    kicker: "LAST ONE",
    title: "What did you enjoy most today?",
    say: "No wrong answers. For real this time.",
    placeholder: "A dish, a story, a moment…",
    nudge: "Even one word makes my day. Or tap again to skip.",
    button: "Unlock my guide",
    maxLength: 500,
  },
  done: {
    say: "¡Enhorabuena! You passed with flying colours. Enjoy Madrid!",
    badge: "GUIDE UNLOCKED",
    tag: "Unlocked!",
    title: "You're officially a tapas pro",
    lead: "Here are my personal recommendations for the rest of your trip.",
    button: "Show me the tips",
  },
};

(() => {
  const root = document.documentElement;
  const quiz = document.getElementById("quiz");
  if (!quiz || !root.classList.contains("quiz-locked")) { quiz && quiz.remove(); return; }

  const C = QUIZ_CONFIG;
  const panel = quiz.querySelector(".quiz-card");
  const bubble = quiz.querySelector(".quiz-bubble");
  const sayEl = bubble.querySelector("p");
  const avatar = quiz.querySelector(".quiz-avatar");
  const progress = quiz.querySelector(".quiz-progress");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const steps = C.questions.length + 1;

  const result = {
    sid: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)),
    startedAt: new Date().toISOString(),
    answers: {},
  };
  let moodTimer;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function say(text, mood) {
    sayEl.textContent = text;
    bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
    clearTimeout(moodTimer);
    avatar.classList.remove("is-happy", "is-oops", "is-talking"); void avatar.offsetWidth;
    if (mood) avatar.classList.add("is-" + mood);
    if (mood !== "oops" && !reduceMotion) avatar.classList.add("is-talking");
    moodTimer = setTimeout(() => avatar.classList.remove("is-talking", "is-oops"), mood === "oops" ? 1400 : 900);
  }

  function setProgress(i) {
    progress.querySelectorAll("li").forEach((li, n) => {
      li.className = n < i ? "done" : n === i ? "current" : "";
    });
    progress.setAttribute("aria-label", i < steps ? `Question ${i + 1} of ${steps}` : "Quiz complete");
  }

  // "You got it": Dani's real face zooms in with sun rays, then bursts into falling mini faces.
  function faceGet(label) {
    if (reduceMotion || !Element.prototype.animate) return;
    const box = el("div", "face-get");
    box.setAttribute("aria-hidden", "true");
    const rays = el("div", "face-rays");
    const img = el("img"); img.src = C.faceImage; img.alt = "";
    box.append(rays, img, el("span", "face-tag", label));
    quiz.appendChild(box);
    const T = "translate(-50%, -50%) ";
    box.animate([
      { transform: T + "scale(.05) rotate(-40deg)", opacity: 0 },
      { transform: T + "scale(1.18) rotate(6deg)", opacity: 1, offset: .7 },
      { transform: T + "scale(1) rotate(0)", opacity: 1 },
    ], { duration: 650, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    setTimeout(() => {
      const r = box.getBoundingClientRect();
      faceBurst(r.left + r.width / 2, r.top + r.height / 2);
      box.animate([
        { transform: T + "scale(1)", opacity: 1 },
        { transform: T + "scale(1.6)", opacity: 0 },
      ], { duration: 260, easing: "ease-in", fill: "forwards" }).onfinish = () => box.remove();
    }, 1150);
  }

  function faceBurst(x, y) {
    const H = window.innerHeight, W = window.innerWidth;
    const colours = ["#f6bd41", "#17213a", "#fffdf7"];
    for (let i = 0; i < 30; i++) {
      const kind = i < 14 ? "face" : i % 3 === 0 ? "olive" : "paper";
      const bit = el("div", "face-bit" + (kind === "face" ? "" : " " + kind));
      if (kind === "face") {
        const img = el("img"); img.src = C.faceImage; img.alt = "";
        bit.style.width = (30 + Math.random() * 26) + "px";
        bit.appendChild(img);
      } else if (kind === "paper") {
        bit.style.background = colours[i % colours.length];
      }
      quiz.appendChild(bit);
      const dx = (Math.random() * 2 - 1) * W * 0.55;
      const up = -(80 + Math.random() * H * 0.35);
      const spin = (Math.random() * 2 - 1) * 540;
      const dur = 1500 + Math.random() * 900;
      bit.animate([
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.3) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x + dx * 0.6}px, ${y + up}px) translate(-50%, -50%) scale(1) rotate(${spin * 0.4}deg)`, opacity: 1, offset: .3 },
        { transform: `translate(${x + dx}px, ${H + 80}px) translate(-50%, -50%) scale(1) rotate(${spin}deg)`, opacity: 1 },
      ], { duration: dur, easing: "cubic-bezier(.25,.6,.55,1)", fill: "forwards" }).onfinish = () => bit.remove();
    }
  }

  function heading(kicker, title, lead) {
    panel.replaceChildren();
    panel.appendChild(el("p", "quiz-kicker", kicker));
    const h = el("h2", null, title);
    h.id = "quiz-title";
    h.tabIndex = -1;
    panel.appendChild(h);
    if (lead) panel.appendChild(el("p", "quiz-lead", lead));
    return h;
  }

  function focusTitle(h, started) { if (started) h.focus({ preventScroll: false }); }

  function showIntro() {
    setProgress(0);
    heading(C.intro.kicker, C.intro.title, C.intro.lead);
    const go = el("button", "quiz-next", C.intro.button + " →");
    go.type = "button";
    go.addEventListener("click", () => showQuestion(0));
    panel.appendChild(go);
    say(C.intro.say);
  }

  function showQuestion(i) {
    const q = C.questions[i];
    setProgress(i);
    const h = heading(`QUESTION ${i + 1} OF ${steps}`, q.title);
    const list = el("ul", "quiz-options");
    list.setAttribute("aria-labelledby", "quiz-title");
    const record = { tries: 0, wrong: [] };
    result.answers[q.id] = record;
    const advance = () => (i + 1 < C.questions.length ? showQuestion(i + 1) : showOpen());

    q.options.forEach((opt, n) => {
      const li = el("li");
      const b = el("button", "quiz-option");
      b.type = "button";
      const icon = el("span", "opt-icon", opt.icon); icon.setAttribute("aria-hidden", "true");
      const mark = el("span", "opt-mark"); mark.setAttribute("aria-hidden", "true");
      b.append(icon, el("span", "opt-text", opt.text), mark);
      b.addEventListener("click", () => {
        if (list.classList.contains("locked") || b.classList.contains("is-wrong")) return;
        record.tries++;
        const right = q.allCorrect || opt.correct;
        if (right) {
          record.answer = opt.text;
          b.classList.add("is-right"); mark.textContent = "✓";
          b.setAttribute("aria-pressed", "true");
          list.classList.add("locked");
          say(opt.say + (q.afterSay || ""), "happy");
          faceGet(q.tag);
          setProgress(i + 1);
          setTimeout(advance, C.advanceAfter);
        } else {
          record.wrong.push(opt.text);
          b.classList.add("is-wrong"); mark.textContent = "✗";
          b.setAttribute("aria-disabled", "true");
          say(opt.say, "oops");
        }
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    panel.append(list);
    say(q.say);
    focusTitle(h, true);
  }

  function showOpen() {
    const o = C.open;
    setProgress(steps - 1);
    const h = heading(o.kicker, o.title);
    const field = el("div", "quiz-field");
    const label = el("label", "quiz-lead", "A few words is plenty (optional, but appreciated).");
    label.htmlFor = "quiz-open";
    const ta = el("textarea");
    ta.id = "quiz-open"; ta.maxLength = o.maxLength; ta.rows = 4; ta.placeholder = o.placeholder;
    ta.setAttribute("aria-describedby", "quiz-count");
    const count = el("p", "quiz-count", `0 / ${o.maxLength}`); count.id = "quiz-count";
    ta.addEventListener("input", () => { count.textContent = `${ta.value.length} / ${o.maxLength}`; });
    field.append(label, ta, count);
    const submit = el("button", "quiz-submit", o.button + " 🔓");
    submit.type = "button";
    let nudged = false;
    submit.addEventListener("click", () => {
      const text = ta.value.trim();
      if (!text && !nudged) { nudged = true; say(o.nudge, "oops"); ta.focus(); return; }
      result.answers[o.id] = { answer: text };
      send();
      showDone();
    });
    panel.append(field, submit);
    say(o.say);
    focusTitle(h, true);
  }

  function showDone() {
    const d = C.done;
    setProgress(steps);
    panel.replaceChildren();
    const wrap = el("div", "quiz-done");
    wrap.appendChild(el("span", "quiz-badge", d.badge));
    const h = el("h2", null, d.title); h.id = "quiz-title"; h.tabIndex = -1;
    wrap.append(h, el("p", null, d.lead));
    const open = el("button", "quiz-next", d.button + " →");
    open.type = "button";
    open.addEventListener("click", unlock);
    wrap.appendChild(open);
    panel.appendChild(wrap);
    say(d.say, "happy");
    faceGet(d.tag);
    h.focus();
  }

  function unlock() {
    try { localStorage.setItem(C.storageKey, "1"); } catch (e) { /* private mode: quiz shows again next time */ }
    root.classList.remove("quiz-locked");
    quiz.remove();
    window.scrollTo(0, 0);
    const h1 = document.querySelector("h1");
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }

  function send() {
    if (!C.sheetUrl) { console.info("[quiz] sheetUrl not set: answers not saved."); return; }
    const a = result.answers;
    const pick = (id) => a[id] || {};
    const payload = {
      sid: result.sid,
      startedAt: result.startedAt,
      seconds: Math.round((Date.now() - Date.parse(result.startedAt)) / 1000),
      q1: pick("q1").answer, q1Tries: pick("q1").tries, q1Wrong: (pick("q1").wrong || []).join(" | "),
      q2: pick("q2").answer, q2Tries: pick("q2").tries, q2Wrong: (pick("q2").wrong || []).join(" | "),
      q3: pick("q3").answer,
      q4: pick("q4").answer,
      lang: navigator.language || "",
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone) || "",
      device: window.matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop",
      src: new URLSearchParams(location.search).get("src") || "",
    };
    try {
      fetch(C.sheetUrl, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    } catch (e) { /* never block the guide on logging */ }
  }

  for (let i = 0; i < steps; i++) progress.appendChild(el("li"));
  avatar.classList.add("is-enter");
  avatar.addEventListener("animationend", (e) => { if (e.animationName === "av-drop") avatar.classList.remove("is-enter"); });
  // Tap the minion for a twirl
  avatar.addEventListener("click", () => {
    if (avatar.classList.contains("is-happy") || avatar.classList.contains("is-oops")) return;
    avatar.classList.remove("is-twirl"); void avatar.offsetWidth; avatar.classList.add("is-twirl");
    setTimeout(() => avatar.classList.remove("is-twirl"), 850);
  });
  showIntro();
})();
