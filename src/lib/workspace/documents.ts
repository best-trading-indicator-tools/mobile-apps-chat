export const documentKinds = [
  "Working note",
  "Creator brief",
  "Onboarding copy",
  "Launch checklist",
  "Experiment plan",
] as const;
export type WorkDocument = {
  id: string;
  title: string;
  body: string;
  kind: (typeof documentKinds)[number];
  mentor: string;
  updatedAt: string;
};
export function cleanDocuments(input: unknown): WorkDocument[] {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > 12)
    throw new Error("Keep up to 12 working drafts per product.");
  const ids = new Set<string>();
  return input.map((item) => {
    if (
      !item ||
      typeof item.id !== "string" ||
      !/^[\w-]{1,100}$/.test(item.id) ||
      ids.has(item.id) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      item.title.length > 140 ||
      typeof item.body !== "string" ||
      item.body.length > 32000 ||
      !documentKinds.includes(item.kind) ||
      typeof item.updatedAt !== "string" ||
      !Number.isFinite(Date.parse(item.updatedAt))
    )
      throw new Error(
        "Check the draft title and text (32,000 characters maximum).",
      );
    ids.add(item.id);
    return {
      id: item.id,
      title: item.title.trim(),
      body: item.body,
      kind: item.kind,
      mentor: typeof item.mentor === "string" ? item.mentor.slice(0, 100) : "",
      updatedAt: item.updatedAt,
    };
  });
}
