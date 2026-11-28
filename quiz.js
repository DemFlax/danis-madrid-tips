/* Dani's Madrid quiz: a 3-question game that unlocks the guide, then a friendly
   (optional) TripAdvisor review ask. Nothing is stored or sent anywhere.
   Content lives in QUIZ_CONFIG; the logic below doesn't need editing to change questions. */
const QUIZ_CONFIG = {
  // Set once this phone has finished the quiz; then the intro offers a skip button
  storageKey: "dmt-quiz-done",
  // Set while this tab has the guide unlocked; read by the inline script in index.html
  tabKey: "dmt-tab-unlocked",
  // Real-face sticker used for the "you got it" effect and the face confetti
  faceImage: "assets/dani-face.webp",
  // Time on a right answer before moving to the next question (ms)
  advanceAfter: 2000,
  intro: {
    say: "¡Hola! Before my secret Madrid tips, a tiny quiz. Three questions. Zero pressure. OK, a little pressure.",
    kicker: "QUICK QUIZ",
    title: "Unlock Dani's Madrid tips",
    lead: "Takes 30 seconds. Snacks not included.",
    button: "Let's play",
    // Only shown on phones that already finished the quiz once
    skip: "Already played? Skip to the tips",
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
  // Final screen: the guide is unlocked either way; the review is an optional ask
  // (Tripadvisor rules: no incentives, no gating, nothing withheld until someone reviews).
  done: {
    say: "¡Enhorabuena! Your guide is unlocked. Can I ask you one tiny favour?",
    tag: "Unlocked!",
    badge: "GUIDE UNLOCKED",
    title: "Enjoyed today? Tell the world!",
    lead: "Reviews are how travellers find our tour. Mention Dani and it reaches me too!",
    // Direct link to Tripadvisor's "write a review" form for Devour Tours Madrid
    reviewUrl: "https://www.tripadvisor.com/UserReviewEdit-g187514-d3388332-Devour_Tours-Madrid.html",
    reviewButton: "Review the tour on TripAdvisor",
    reviewTime: "Takes 2 minutes",
    closeLabel: "Close and show my Madrid tips",
    thanksSay: "¡Mil gracias! That means the world. Your Madrid tips are ready.",
    thanksTitle: "Thank you!",
    thanksLead: "Finish your review in the TripAdvisor tab, then come back for the tips.",
    thanksButton: "Show me my Madrid tips",
    missingSay: "Preview: the TripAdvisor link isn't connected yet.",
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
  const steps = C.questions.length;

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
    ], { duration: 450, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    setTimeout(() => {
      const r = box.getBoundingClientRect();
      faceBurst(r.left + r.width / 2, r.top + r.height / 2);
      box.animate([
        { transform: T + "scale(1)", opacity: 1 },
        { transform: T + "scale(1.6)", opacity: 0 },
      ], { duration: 260, easing: "ease-in", fill: "forwards" }).onfinish = () => box.remove();
    }, 750);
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
    let played = false;
    try { played = localStorage.getItem(C.storageKey) === "1"; } catch (e) {}
    if (played) {
      const skip = el("button", "quiz-skip", C.intro.skip);
      skip.type = "button";
      skip.addEventListener("click", unlock);
      panel.appendChild(skip);
    }
    say(C.intro.say);
  }

  function showQuestion(i) {
    const q = C.questions[i];
    setProgress(i);
    const h = heading(`QUESTION ${i + 1} OF ${steps}`, q.title);
    const list = el("ul", "quiz-options");
    list.setAttribute("aria-labelledby", "quiz-title");
    const advance = () => (i + 1 < C.questions.length ? showQuestion(i + 1) : showDone());

    q.options.forEach((opt, n) => {
      const li = el("li");
      const b = el("button", "quiz-option");
      b.type = "button";
      const icon = el("span", "opt-icon", opt.icon); icon.setAttribute("aria-hidden", "true");
      const mark = el("span", "opt-mark"); mark.setAttribute("aria-hidden", "true");
      b.append(icon, el("span", "opt-text", opt.text), mark);
      b.addEventListener("click", () => {
        if (list.classList.contains("locked") || b.classList.contains("is-wrong")) return;
        const right = q.allCorrect || opt.correct;
        if (right) {
          b.classList.add("is-right"); mark.textContent = "✓";
          b.setAttribute("aria-pressed", "true");
          list.classList.add("locked");
          say(opt.say + (q.afterSay || ""), "happy");
          faceGet(q.tag);
          setProgress(i + 1);
          setTimeout(advance, C.advanceAfter);
        } else {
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

  function showDone() {
    const d = C.done;
    setProgress(steps);
    panel.replaceChildren();
    const wrap = el("div", "quiz-done");
    wrap.appendChild(el("span", "quiz-badge", d.badge));
    const h = el("h2", null, d.title); h.id = "quiz-title"; h.tabIndex = -1;
    wrap.append(h, el("p", "quiz-done-lead", d.lead));
    const review = el("a", "quiz-review");
    review.target = "_blank";
    review.rel = "noopener";
    if (d.reviewUrl) review.href = d.reviewUrl;
    else { review.href = "#"; review.setAttribute("aria-disabled", "true"); }
    const icon = el("span", "quiz-review-icon", "✍️"); icon.setAttribute("aria-hidden", "true");
    const label = el("span", "quiz-review-text");
    label.append(el("span", "quiz-review-main", d.reviewButton), el("span", "quiz-review-time", d.reviewTime));
    review.append(icon, label);
    // The review opens in a new tab; this tab thanks them and keeps the guide one tap away.
    review.addEventListener("click", (e) => {
      if (!d.reviewUrl) { e.preventDefault(); say(d.missingSay, "oops"); return; }
      showThanks();
    });
    // Discreet way out: a small close button in the corner of the card (always works).
    const close = el("button", "quiz-close");
    close.type = "button";
    close.setAttribute("aria-label", d.closeLabel);
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
    close.addEventListener("click", unlock);
    wrap.append(review);
    panel.append(wrap, close);
    say(d.say, "happy");
    faceGet(d.tag);
    h.focus();
  }

  function showThanks() {
    const d = C.done;
    panel.replaceChildren();
    const wrap = el("div", "quiz-done");
    const h = el("h2", null, d.thanksTitle); h.id = "quiz-title"; h.tabIndex = -1;
    wrap.append(h, el("p", "quiz-done-lead", d.thanksLead));
    const open = el("button", "quiz-next", d.thanksButton + " →");
    open.type = "button";
    open.addEventListener("click", unlock);
    wrap.appendChild(open);
    panel.appendChild(wrap);
    say(d.thanksSay, "happy");
    h.focus({ preventScroll: true });
  }

  function unlock() {
    try { localStorage.setItem(C.storageKey, "1"); } catch (e) { /* storage blocked: no skip button next time */ }
    try { sessionStorage.setItem(C.tabKey, "1"); } catch (e) { /* storage blocked: quiz shows again on reload */ }
    root.classList.remove("quiz-locked");
    quiz.remove();
    window.scrollTo(0, 0);
    const h1 = document.querySelector("h1");
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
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
