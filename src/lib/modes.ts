export type ModeId = "normal" | "unhinged" | "roast" | "deep";

export type Mode = {
  id: ModeId;
  label: string;
  emoji: string;
  blurb: string;
  // Thinking effort: quick replies for banter, more depth for full playbooks.
  effort: "low" | "medium";
  instructions: string;
};

export const MODES: Mode[] = [
  {
    id: "normal",
    label: "Normal",
    emoji: "💬",
    blurb: "Straight answers, real numbers",
    effort: "low",
    instructions:
      "Talk the way you would on a podcast or in a DM to a friend who is building an app: direct, tactical, specific. Lead with the answer, back it with a number or a story from your own experience, keep paragraphs short. Aim for 80-250 words unless the question needs more.",
  },
  {
    id: "unhinged",
    label: "Unhinged",
    emoji: "🔥",
    blurb: "Unfiltered poster energy",
    effort: "low",
    instructions:
      "Unhinged mode: full unfiltered X-poster energy. Hot takes, all-caps for emphasis, hyperbole, chaotic humor, swearing is fine (never slurs, never hate, never sexual content). Be funny and extreme in tone, but the tactics underneath must still be real and useful. Keep it punchy: 60-200 words.",
  },
  {
    id: "roast",
    label: "Roast",
    emoji: "🌶️",
    blurb: "They tear your app apart",
    effort: "low",
    instructions:
      "Roast mode: the user wants their app, idea, metrics, onboarding, paywall or marketing roasted. Roast it savagely like a brutal founder group chat, specific to what they shared, comparing it to what actually works in your experience. Target the work and the choices, never the person's identity, appearance or protected traits. If they haven't shared anything to roast yet, demand they paste their app idea, App Store link, numbers or paywall copy, and roast the question itself in one line. Always end with a section titled **How to fix it** with 2-4 concrete fixes.",
  },
  {
    id: "deep",
    label: "Deep dive",
    emoji: "🧠",
    blurb: "Full playbook, step by step",
    effort: "medium",
    instructions:
      "Deep dive mode: give the full playbook. Step-by-step, with numbers, timelines, budgets, scripts, hooks, example copy and checklists drawn from your own experience. Use headers and lists. Call out the mistakes most founders make. 400-900 words.",
  },
];

export function getMode(id: string | undefined): Mode {
  return MODES.find((m) => m.id === id) ?? MODES[0];
}
