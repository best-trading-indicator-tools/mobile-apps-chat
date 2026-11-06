import { type AppMemory } from "../app-memory";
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
): Partial<AppMemory> {
  return {
    kind: "experiment",
    status: "planned",
    title:
      text
        .replace(/[#*_`]/g, "")
        .split(/[.!?\n]/)
        .find((line) => line.trim())
        ?.trim()
        .slice(0, 100) || "My next test",
    detail: text.slice(0, 1200),
    sourceReply: text.slice(0, 4000),
    mentorSlug,
  };
}
