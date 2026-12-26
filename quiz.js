/* Dani's Madrid quiz: a 3-question game that unlocks the guide straight away.
   Nothing is stored or sent anywhere.
   Content lives in QUIZ_CONFIG; the logic below doesn't need editing to change questions. */
// Last question, shared by every tour: the guide joke (all answers are right)
const FAVOURITE_GUIDE = {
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
};

const QUIZ_CONFIG = {
  // Set once this phone has finished the quiz (informative only: the game QR always shows the quiz)
  storageKey: "dmt-quiz-done",
  // Set while this tab has the guide unlocked; read by the inline script in index.html
  tabKey: "dmt-tab-unlocked",
  // Real-face sticker used for the "you got it" effect and the face confetti
  faceImage: "assets/dani-face.webp",
  // Time on a right answer before moving to the next question (ms)
  advanceAfter: 2000,
  // Time on the last right answer before the guide opens (a bit longer to read the joke)
  finishAfter: 3000,
  intro: {
    say: "¡Hola! Before my secret Madrid tips, a tiny quiz. Three questions. Zero pressure. OK, a little pressure.",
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
    FAVOURITE_GUIDE,
  ],
};

// Questions per tour. Default (site root, game QR "TTH"): Tapas, Taverns & History, above.
// ?ult (the /ult/ page, game QR "ULT"): Ultimate Spanish Cuisine Tour. Same prize: the guide.
// Both ULT questions work for morning and evening departures (calamari sandwich and vermouth are in both).
// ?timeout (the /timeout/ page): Taste Madrid, the Time Out & Devour Tapas Tour in Malasaña. Same prize.
const QUIZ_TOURS = {
  ult: {
    intro: Object.assign({}, QUIZ_CONFIG.intro, {
      lead: "Takes 30 seconds. You've eaten enough for today anyway.",
    }),
    questions: [
      {
        id: "u1",
        title: "What goes inside Madrid's most famous sandwich?",
        tag: "¡Olé!",
        say: "Easy one to warm up. You literally ate it.",
        options: [
          { text: "Fried calamari", icon: "🦑", correct: true,
            say: "¡Olé! Crispy squid in a bread roll. Sounds weird, tastes amazing." },
          { text: "Leftover paella", icon: "🥘",
            say: "Paella in a sandwich? Chaos. Pure chaos. Try again!" },
          { text: "Peanut butter & jelly", icon: "🥜",
            say: "Very American of you. Not very Madrid. Try again!" },
        ],
      },
      {
        id: "u2",
        title: "What's “la hora del vermut”?",
        tag: "¡Eso es!",
        say: "You did this today, so no excuses.",
        options: [
          { text: "A drink before lunch", icon: "🍸", correct: true,
            say: "¡Eso es! A little vermouth, an olive, lots of chatting. Very madrileño." },
          { text: "Nap time", icon: "😴",
            say: "Close, but that's the siesta. Different sport. Try again!" },
          { text: "A famous clock tower", icon: "🕰️",
            say: "Sounds fancy. Totally made up. Try again!" },
        ],
      },
      FAVOURITE_GUIDE,
    ],
  },
  timeout: {
    intro: Object.assign({}, QUIZ_CONFIG.intro, {
      lead: "Takes 30 seconds. Shorter than the walk to the next bar.",
    }),
    questions: [
      {
        id: "t1",
        title: "What's red vermouth usually made from?",
        tag: "¡Olé!",
        say: "Madrid runs on vermouth. This one's a bit sneaky.",
        options: [
          { text: "Red wine", icon: "🍷",
            say: "Makes sense. Looks right. Still wrong! Don't trust the colour. Try again!" },
          { text: "White wine", icon: "🥂", correct: true,
            say: "¡Olé! White wine, herbs and spices. The red is mostly caramel. Sneaky!" },
          { text: "Grandma's cough syrup", icon: "👵",
            say: "Same colour, very different party. Try again!" },
        ],
      },
      {
        id: "t2",
        title: "What was our croqueta bar before it was a bar?",
        tag: "¡Eso es!",
        say: "Malasaña loves a makeover. This bar had one too.",
        options: [
          { text: "A tobacco shop", icon: "🏪", correct: true,
            say: "¡Eso es! A state-run tobacco shop. The croquetas are a big upgrade." },
          { text: "A tiny bullring", icon: "🐂",
            say: "In there? Very small bull. Very brave waiters. Try again!" },
          { text: "Dani's living room", icon: "🛋️",
            say: "I wish. Croquetas on the sofa, every night. Try again!" },
        ],
      },
      FAVOURITE_GUIDE,
    ],
  },
};
const QUIZ_TOUR = Object.keys(QUIZ_TOURS).find((tour) => new URLSearchParams(location.search).has(tour)) || "tth";
if (QUIZ_TOURS[QUIZ_TOUR]) Object.assign(QUIZ_CONFIG, QUIZ_TOURS[QUIZ_TOUR]);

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
    say(C.intro.say);
  }

  function showQuestion(i) {
    const q = C.questions[i];
    setProgress(i);
    const h = heading(`QUESTION ${i + 1} OF ${steps}`, q.title);
    const list = el("ul", "quiz-options");
    list.setAttribute("aria-labelledby", "quiz-title");
    const last = i + 1 === steps;
    const advance = () => (last ? unlock() : showQuestion(i + 1));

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
          setTimeout(advance, last ? C.finishAfter : C.advanceAfter);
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

  function unlock() {
    try { localStorage.setItem(C.storageKey, "1"); } catch (e) { /* storage blocked: nothing lost */ }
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
