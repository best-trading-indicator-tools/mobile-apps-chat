/** Offer the guide only after the first finished exchange, never during a team round. */
export function experimentHintReply(
  messages: readonly { role: string; content: string; replyStatus?: string }[],
  streaming: boolean,
  hasExperiments: boolean,
): number {
  if (
    streaming ||
    hasExperiments ||
    messages.filter((message) => message.role === "user").length !== 1
  )
    return -1;
  if (
    messages.some(
      (message) =>
        message.replyStatus === "pending" || message.replyStatus === "queued",
    )
  )
    return -1;
  return messages.findIndex(
    (message) =>
      message.role === "assistant" &&
      message.content.trim().length > 0 &&
      (!message.replyStatus || message.replyStatus === "complete"),
  );
}
