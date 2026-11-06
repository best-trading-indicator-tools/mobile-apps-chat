import test from "node:test";
import assert from "node:assert/strict";
import { messageCompletion } from "../src/lib/composer-suggestions";

test("suggestions complete a matching prefix without replacing typed wording or case", () => {
  const questions = [
    "Which metric should I watch?",
    "What should I test first?",
  ];
  assert.equal(messageCompletion("", questions), questions[0]);
  assert.equal(
    messageCompletion("what should", questions),
    "what should I test first?",
  );
  assert.equal(messageCompletion("What should I test first?", questions), null);
  assert.equal(messageCompletion("My own different question", questions), null);
  assert.equal(messageCompletion("  ", questions), null);
  assert.equal(messageCompletion("What\n", questions), null);
  assert.equal(
    messageCompletion("É", ["Évaluer le résultat comment ?"]),
    "Évaluer le résultat comment ?",
  );
  assert.equal(
    messageCompletion("@jesse-pujji How", [
      "@jesse-pujji How should I measure this?",
    ]),
    "@jesse-pujji How should I measure this?",
  );
});

test("only short finished plain-text questions can appear as ghost text", () => {
  assert.equal(
    messageCompletion("", [
      "[Add your audience]",
      "<followups>text",
      "First\nsecond",
      "x".repeat(161),
      "ok",
    ]),
    null,
  );
  assert.equal(
    messageCompletion("", ["[Your idea]", "  What should I test?  "]),
    "What should I test?",
  );
  assert.equal(messageCompletion("x".repeat(161), ["x".repeat(162)]), null);
});
