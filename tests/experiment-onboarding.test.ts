import test from "node:test";
import assert from "node:assert/strict";
import { experimentHintReply } from "../src/lib/workspace/experiment-onboarding";
import { recommendationDraft } from "../src/lib/workspace/experiments";

const user = { role: "user", content: "What should I test first?" };
const reply = { role: "assistant", content: "Try one change and measure the outcome.", replyStatus: "complete" };

test("a reply draft skips greetings, keeps decimal prices and retains the original advice", () => {
  const text = "What's up. Offer ten people the $9.99 trial. Then record paid starts.";
  const draft = recommendationDraft(text, "marc-louvion");
  assert.equal(draft.detail, "Offer ten people the $9.99 trial.");
  assert.equal(draft.sourceReply, text);
  assert.equal(recommendationDraft("Hey!", "marc-louvion").title, "");
});

test("an explicitly labeled test takes priority over the mentor's opening commentary", () => {
  const text = "Your pricing page hides the renewal price.\n\n**Next step:**\nMove it beside the trial button.";
  assert.equal(recommendationDraft(text, "marc-louvion").detail, "Move it beside the trial button.");
});

test("experiment guide belongs to the first completed exchange", () => {
  assert.equal(experimentHintReply([], false, false), -1);
  assert.equal(experimentHintReply([user], false, false), -1);
  assert.equal(experimentHintReply([user, reply], false, false), 1);
  assert.equal(experimentHintReply([user, reply, reply], false, false), 1);
  assert.equal(experimentHintReply([user, { ...reply, replyStatus: undefined }], false, false), 1);
  assert.equal(experimentHintReply([user, reply, user, reply], false, false), -1);
  assert.equal(experimentHintReply([user, reply], false, true), -1);
});

test("guide never interrupts a stream or treats an incomplete reply as advice", () => {
  assert.equal(experimentHintReply([user, reply], true, false), -1);
  for (const replyStatus of ["pending", "queued", "error", "stopped"]) {
    assert.equal(experimentHintReply([user, { ...reply, replyStatus }], false, false), -1, replyStatus);
  }
  assert.equal(experimentHintReply([user, reply, { ...reply, replyStatus: "queued" }], false, false), -1);
  assert.equal(experimentHintReply([user, { ...reply, content: "   " }], false, false), -1);
  assert.equal(experimentHintReply([user, { ...reply, replyStatus: "error" }, reply], false, false), 2);
});
