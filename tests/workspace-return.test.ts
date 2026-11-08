import test from "node:test";
import assert from "node:assert/strict";
import { outOfCredit } from "../src/lib/provider-credit";
import { runMentorRound } from "../src/lib/mentor-round";
import { reviewCalendar } from "../src/lib/workspace/review-calendar";
import {
  cleanAppContext,
  cleanAppProfile,
  emptyAppProfile,
} from "../src/lib/app-profile";
import type { Conversation, HistoryMessage } from "../src/lib/chat-history";
import { recommendationDraft, originalReplyHref } from "../src/lib/workspace/experiments";
import { cleanAppMemories } from "../src/lib/app-memory";

test("credit failures are distinct from rate limits and invalid credentials", () => {
  assert.equal(outOfCredit({ status: 402 }), true);
  assert.equal(
    outOfCredit({ status: 429, error: { code: "insufficient_quota" } }),
    true,
  );
  assert.equal(
    outOfCredit({
      status: 400,
      error: { error: { message: "Your credit balance is too low" } },
    }),
    true,
  );
  for (const status of [401, 403, 429, 500])
    assert.equal(outOfCredit({ status, message: "Rate limited" }), false);
});
test("only exhausted credit before a visible reply retries the same speaker on an eligible key", async () => {
  for (const scenario of [
    "http credit",
    "stream credit",
    "rate limit",
    "partial credit",
    "free",
  ]) {
    const providers: string[] = [],
      speakers: string[] = [],
      replies: HistoryMessage[] = [];
    const success = [
      JSON.stringify({ type: "delta", text: "A useful answer" }),
      JSON.stringify({ type: "done" }),
    ].join("\n");
    await runMentorRound({
      history: [{ role: "user", content: "Which step should I try?" }],
      hostSlug: "marc-louvion",
      participants: ["marc-louvion"],
      mode: "normal",
      signal: new AbortController().signal,
      connection: {
        provider: "deepseek",
        model: "deepseek-v4-pro",
        apiKey: "primary-fixture",
        free: scenario === "free",
      },
      backups: [
        { provider: "openai", model: "gpt-6-sol", apiKey: "backup-fixture" },
      ],
      hybridSearch: false,
      onReply: (_slug, r) => replies.push(r),
      request: async (_url, init) => {
        const body = JSON.parse(String(init?.body));
        providers.push(body.provider);
        speakers.push(body.slug);
        if (providers.length > 1) return new Response(success);
        if (scenario === "rate limit")
          return Response.json({ error: "Too many requests" }, { status: 429 });
        if (scenario === "stream credit" || scenario === "partial credit")
          return new Response(
            (scenario === "partial credit"
              ? JSON.stringify({ type: "delta", text: "Partial" }) + "\n"
              : "") +
              JSON.stringify({
                type: "error",
                code: "provider_credit",
                message: "No credits",
              }) +
              "\n",
          );
        return Response.json(
          { error: "Out of credits", code: "provider_credit" },
          { status: 402 },
        );
      },
    });
    const switched = ["http credit", "stream credit"].includes(scenario);
    assert.deepEqual(
      providers,
      switched ? ["deepseek", "openai"] : ["deepseek"],
      scenario,
    );
    assert.ok(speakers.every((s) => s === "marc-louvion"));
    assert.equal(replies.at(-1)?.replyStatus, switched ? "complete" : "error");
    if (switched) assert.match(replies.at(-1)?.backupModel || "", /openai/);
  }
});
test("calendar rescheduling preserves the event and opens its exact test", () => {
  const record = {
    id: "test-1",
    kind: "experiment",
    status: "planned",
    reviewOn: "2026-11-12",
    title: "Check, activation\nagain",
    detail: "",
    evidence: "",
    outcome: "",
    confirmedAt: "2026-11-08T12:00:00Z",
    observedOn: "",
  } as const;
  const event = (reviewOn: string) =>
    reviewCalendar(
      [{ product: "product-1", record: { ...record, reviewOn } }],
      "https://gimmethesauce.com",
    ).replace(/\r\n /g, "");
  for (const date of ["2026-11-12", "2026-11-19"]) {
    const content = event(date);
    assert.match(content, /UID:product-1.test-1@gimmethesauce.com/);
    assert.ok(
      content.includes("DTSTART:" + date.replace(/-/g, "") + "T090000"),
    );
    assert.ok(content.includes("product=product-1&test=test-1&review=1"));
    assert.match(content, /BEGIN:VALARM/);
    assert.match(content, /Check\\, activation\\nagain/);
  }
  assert.doesNotMatch(
    reviewCalendar(
      [{ product: "p", record: { ...record, status: "completed" } }],
      "https://example.com",
    ),
    /BEGIN:VEVENT/,
  );
});
test("product drafts survive storage but stay outside automatic mentor context", () => {
  const profile = {
    ...emptyAppProfile(),
    name: "Example",
    documents: [
      {
        id: "brief",
        kind: "Creator brief",
        title: "Interview",
        body: "Draft copy",
        mentor: "marc-louvion",
        updatedAt: new Date().toISOString(),
      },
    ],
  };
  assert.equal(cleanAppProfile(profile).documents?.[0].body, "Draft copy");
  assert.equal(cleanAppContext(profile).documents, undefined);
});

test("sync identifies old local records and reordered database JSON as the same content", async () => {
  const { chatFingerprint } = await import("../src/lib/workspace/chat-cloud");
  const old = {
    slug: "marc-louvion",
    id: "legacy",
    title: "Saved",
    renamed: true,
    createdAt: 123,
    updatedAt: 123,
    mode: "normal" as const,
    draft: "Continue",
    messages: [{ role: "user" as const, content: "My question" }],
  };
  const newer = {
    ...old,
    updatedAt: 456,
    messages: [
      { content: "My question", imageNames: [], role: "user" as const },
    ],
  };
  assert.equal(await chatFingerprint(old), await chatFingerprint(newer));
  assert.notEqual(
    await chatFingerprint(old),
    await chatFingerprint({ ...newer, draft: "Edited" }),
  );
});

test("an experiment links only to the saved reply in an available chat and keeps its origin out of model context", () => {
  const origin = { hostSlug: "jesse-venticinque", chatId: "test-chat", messageIndex: 1 };
  const suggestion = "Interview the returning founders.";
  const [record] = cleanAppMemories([{
    ...recommendationDraft(suggestion, "rahul-vohra", origin), id: "exp1", confirmedAt: new Date().toISOString(),
  }]);
  const chat: Conversation = {
    id: origin.chatId, slug: origin.hostSlug, title: "Interview plan", renamed: true,
    createdAt: 1, updatedAt: 1, draft: "", mode: "normal",
    messages: [{role: "user", content: "What next?"}, {role: "assistant", personaSlug: "rahul-vohra", content: suggestion + "<followups>Who first?</followups>"}],
  };
  assert.equal(originalReplyHref(record, [chat]), "/chat/jesse-venticinque?chat=test-chat&reply=1");
  assert.equal(originalReplyHref(record, [{...chat, deletedAt: 2}]), undefined);
  assert.equal(originalReplyHref(record, [{...chat, messages: [chat.messages[0], {...chat.messages[1], content:"A revised answer."}]}]), undefined);
  assert.equal(originalReplyHref({...record, replyOrigin: undefined}, [chat]), undefined);
  assert.equal(cleanAppMemories([{...record, replyOrigin:{...origin, chatId:"../private"}}])[0].replyOrigin, undefined);
  const profile = {...emptyAppProfile(), name:"Example", memories:[record]};
  assert.deepEqual(cleanAppProfile(profile).memories?.[0].replyOrigin, origin);
  assert.equal(cleanAppContext(profile).memories?.[0].replyOrigin, undefined);
  assert.equal(cleanAppContext(profile).memories?.[0].sourceReply, suggestion);
});
