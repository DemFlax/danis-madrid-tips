# danis-madrid-tips

Static site (no build, no dependencies) with Dani's Madrid guide, unlocked by a 3-question quiz. GitHub Pages publishes `main` at https://demflax.github.io/danis-madrid-tips/, so every merge goes live to real guests.

- Tests: `node --check quiz.js` and `node --test`. CI: `.github/workflows/ci.yml`.
- Entries: `/` (Tapas, Taverns & History), `/ult/` (Ultimate Spanish Cuisine), `/timeout/` (Time Out Malasaña), `/tips/` (guide without the quiz). The guide itself lives only in `index.html`.
- New tour quiz: add its questions to `QUIZ_TOURS` in `quiz.js`, copy `ult/index.html` to a new folder, and extend `test/quiz.test.js`.
- When `quiz.js` or `quiz.css` changes, bump its `?v=` in `index.html`; otherwise phones keep the cached file.
