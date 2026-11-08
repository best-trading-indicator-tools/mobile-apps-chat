import type { AppMemory, ReplyOrigin } from "../app-memory";
import type { Conversation } from "../chat-history";
import { splitReply } from "../chat-followups";

export function originalReplyHref(record: AppMemory, chats: Conversation[]) {
  const origin = record.replyOrigin;
  if (!origin || !record.sourceReply) return;
  const chat = chats.find(c => c.slug === origin.hostSlug && c.id === origin.chatId && !c.deletedAt);
  const message = chat?.messages[origin.messageIndex];
  if (message?.role !== 'assistant' || (message.personaSlug || origin.hostSlug) !== record.mentorSlug
    || splitReply(message.content).text.slice(0, 4000).trim() !== record.sourceReply.trim()) return;
  return `/chat/${origin.hostSlug}?chat=${encodeURIComponent(origin.chatId)}&reply=${origin.messageIndex}`;
}

export function experimentReviewDraft(name: string, record: AppMemory) {
  const fields = [
    `Test: ${record.title}`,
    `Status I recorded: ${record.status}`,
    record.detail && `Planned change: ${record.detail}`,
    record.metric && `Metric: ${record.metric}`,
    record.baseline && `Baseline: ${record.baseline}`,
    record.reviewOn && `Planned check-in: ${record.reviewOn}`,
    record.observedOn && `Observation date: ${record.observedOn}`,
    record.outcome && `Reported result: ${record.outcome}`,
    record.evidence && `Evidence and limits: ${record.evidence}`,
    record.sourceReply &&
      `Original AI suggestion (not evidence of action):\n${record.sourceReply}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return `Review this saved experiment for ${name}. Separate my confirmed actions, reported outcomes and the original AI suggestion. If the evidence is incomplete, explain what is still unknown. Recommend whether to continue, adjust, stop or collect more evidence. Do not infer causality from a before/after comparison.\n\n${fields}`;
}
export function recommendationDraft(
  text: string,
  mentorSlug: string,
  replyOrigin?: ReplyOrigin,
): Partial<AppMemory> {
  const lines = text.replace(/[#*_`]/g, "").split(/\r?\n/).map(line => line.trim());
  const actionLabel = /^(?:next (?:step|move)|(?:suggested |recommended )?(?:test|experiment|action)|what to change)\s*:\s*/i;
  const labeled = lines.findIndex(line => actionLabel.test(line));
  const suggestion = labeled < 0 ? lines.join("\n") : [lines[labeled].replace(actionLabel, ""), ...lines.slice(labeled + 1)].join("\n");
  const greeting = /^(?:(?:hi|hey|hello)(?: there)?|what['’]?s up|good question|sure|absolutely)[,.!?\s]*$/i;
  const change = suggestion.split(/(?<=[.!?])\s+|\n+/)
    .map(sentence => sentence.trim())
    .find(sentence => sentence && !greeting.test(sentence)) || "";
  return {
    kind: "experiment",
    status: "planned",
    title: change.slice(0, 120),
    detail: change.slice(0, 1200),
    sourceReply: text.slice(0, 4000),
    mentorSlug,
    ...(replyOrigin ? { replyOrigin } : {}),
  };
}
