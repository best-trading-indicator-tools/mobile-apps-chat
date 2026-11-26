import { AI_LOGOS } from "./ai-logos";
import styles from "./AiLogoMarquee.module.css";

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <ul className={styles.track} aria-hidden={hidden || undefined}>
      {AI_LOGOS.map(logo => (
        <li key={logo.name} className={styles.item}>
          <svg className={styles.mark} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={logo.d} /></svg>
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
      <div className={styles.viewport} aria-label="Works with ChatGPT, Claude, Gemini, Grok, Codex, Claude Code, Antigravity, Cursor and DeepSeek" role="group">
        <div className={styles.rail}>
          <Track />
          <Track hidden />
        </div>
      </div>
    </div>
  );
}
