export type ModeId = "normal" | "unhinged" | "roast" | "deep" | "angry" | "drama" | "conspiracy" | "hype";

export type PublicMode = {
  id: ModeId;
  label: string;
  emoji: string;
  blurb: string;
  // Thinking effort: quick replies for banter, more depth for full playbooks.
  effort: "low" | "medium";
};

export const MODES: PublicMode[] = [
  {
    id: "normal",
    label: "Normal",
    emoji: "💬",
    blurb: "Straight answers, real numbers",
    effort: "low",
  },
  {
    id: "unhinged",
    label: "Unhinged",
    emoji: "🔥",
    blurb: "Unfiltered poster energy",
    effort: "low",
  },
  {
    id: "roast",
    label: "Roast",
    emoji: "🌶️",
    blurb: "Sharp feedback. Earned criticism.",
    effort: "low",
  },
  {
    id: "deep",
    label: "Deep dive",
    emoji: "🧠",
    blurb: "Full playbook, step by step",
    effort: "medium",
  },
  {
    id: "angry",
    label: "Angry",
    emoji: "😤",
    blurb: "Zero patience for bad decisions",
    effort: "low",
  },
  {
    id: "drama",
    label: "Drama",
    emoji: "🎭",
    blurb: "Every launch has a plot twist",
    effort: "low",
  },
  {
    id: "conspiracy",
    label: "Conspiracy",
    emoji: "🕵️",
    blurb: "Connect the dots. Test the theory.",
    effort: "low",
  },
  {
    id: "hype",
    label: "Hype",
    emoji: "🚀",
    blurb: "Big energy. Next move ready.",
    effort: "low",
  },
];

export function publicMode(id: string | undefined): PublicMode {
  return MODES.find(mode => mode.id === id) ?? MODES[0];
}
