// Checks the quiz content and the entry pages. No dependencies: `node --test`.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// Runs quiz.js as the page would with that query string, without a DOM, and returns the chosen content.
function configFor(search) {
  const context = {
    location: { search },
    URLSearchParams,
    document: { documentElement: {}, getElementById: () => null },
  };
  vm.runInNewContext(read("quiz.js") + "\n;globalThis.config = QUIZ_CONFIG;", context);
  return JSON.parse(JSON.stringify(context.config));
}

// Query string that an entry page (/ult/, /timeout/) sends the visitor to.
function redirectOf(page) {
  const html = read(page);
  const script = html.match(/location\.replace\("\.\.\/(\?[^"]+)"/);
  assert.ok(script, `${page} has no redirect`);
  const target = `../${script[1]}`;
  assert.ok(html.includes(`content="0; url=${target}"`), `${page}: the no-script redirect differs`);
  assert.ok(html.includes(`<a href="${target}">`), `${page}: the visible link differs`);
  return script[1];
}

const ids = (search) => configFor(search).questions.map((q) => q.id);

test("the root keeps the Tapas, Taverns & History questions", () => {
  assert.deepEqual(ids(""), ["q1", "q2", "q3"]);
});

test("/ult/ keeps the Ultimate Spanish Cuisine questions", () => {
  assert.deepEqual(ids(redirectOf("ult/index.html")), ["u1", "u2", "q3"]);
});

test("/timeout/ opens the Time Out Malasaña questions", () => {
  assert.deepEqual(ids(redirectOf("timeout/index.html")), ["t1", "t2", "q3"]);
});

for (const [name, search] of [["root", ""], ["ult", "?ult=1"], ["timeout", "?timeout=1"]]) {
  test(`${name}: every question can be answered and every answer gets a reply`, () => {
    const { intro, questions } = configFor(search);
    for (const key of ["say", "kicker", "title", "lead", "button"]) assert.ok(intro[key], `intro.${key}`);
    assert.equal(questions.length, 3);
    for (const q of questions) {
      assert.ok(q.title && q.tag && q.say, q.id);
      assert.equal(q.options.length, 3, q.id);
      for (const o of q.options) assert.ok(o.text && o.icon && o.say, `${q.id}: ${o.text}`);
      const right = q.options.filter((o) => o.correct).length;
      assert.equal(right, q.allCorrect ? 0 : 1, `${q.id}: right answers`);
    }
  });
}
