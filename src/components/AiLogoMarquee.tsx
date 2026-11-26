import styles from "./AiLogoMarquee.module.css";

// Official app icons in public/brand/ai/ (144 px): ChatGPT, Claude, Gemini, Grok and DeepSeek from their App Store
// listings, Codex from openai.com/codex, Cursor and Antigravity from their macOS apps. Trademarks belong to their owners;
// they only name the assistants Sauce runs on.
const AI_LOGOS = [
  { name: "ChatGPT", file: "chatgpt" },
  { name: "Claude", file: "claude" },
  { name: "Gemini", file: "gemini" },
  { name: "Grok", file: "grok" },
  { name: "Codex", file: "codex" },
  { name: "Cursor", file: "cursor" },
  { name: "Antigravity", file: "antigravity" },
  { name: "DeepSeek", file: "deepseek" },
];

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <ul className={styles.track} aria-hidden={hidden || undefined}>
      {AI_LOGOS.map(logo => (
        <li key={logo.name} className={styles.item}>
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static icons, no optimisation needed */}
          <img className={styles.mark} src={`/brand/ai/${logo.file}.png`} alt="" width={44} height={44} loading="eager" decoding="async" />
          <span>{logo.name}</span>
        </li>
      ))}
    </ul>
  );
}

// Hero strip: the AI subscriptions and assistants Sauce runs on, scrolling in a loop.
export function AiLogoMarquee() {
  return (
    <div className={styles.wrap}>
      <a href="#free" className={styles.label}>
        Runs on the AI you already pay for <span aria-hidden="true">↓</span>
      </a>
      <div className={styles.viewport} aria-label={`Works with ${AI_LOGOS.map(l => l.name).join(", ")}`} role="group">
        <div className={styles.rail}>
          <Track />
          <Track hidden />
        </div>
      </div>
    </div>
  );
}
