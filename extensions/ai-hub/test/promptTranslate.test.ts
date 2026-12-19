import assert from "node:assert/strict";
import test from "node:test";
import {
  looksNonEnglish,
  shouldTranslate,
  translationSavings,
} from "../src/promptTranslatePure";

test("detects Russian prompts", () => {
  assert.equal(looksNonEnglish("Переведи этот запрос в облако пожалуйста"), true);
  assert.equal(looksNonEnglish("Translate this prompt please"), false);
});

test("translation is opt-in and fail-closed on English", () => {
  assert.equal(shouldTranslate({ enabled: false, text: "Привет мир это длинный промпт" }), false);
  assert.equal(shouldTranslate({ enabled: true, text: "Hello world" }), false);
  assert.equal(shouldTranslate({ enabled: true, text: "Привет мир это длинный промпт" }), true);
});

test("measures token estimate delta", () => {
  const m = translationSavings("абвгдеёжзийклмнопрстуфхцчшщ", "short");
  assert.ok(m.tokens_before > m.tokens_after);
  assert.ok(m.saved > 0);
});
