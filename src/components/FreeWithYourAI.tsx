import Link from "@/components/Link";
import { Avatar } from "./Avatar";
import { Fragment, type CSSProperties } from "react";
import { LandingMotion } from "./LandingMotion";
import { getFounder, PERSONA_ROSTER } from "@/lib/founders";
import styles from "./FreeWithYourAI.module.css";
import v2 from "./HomeV2.module.css";
import { AI_LOGOS } from "@/lib/ai-logos";

const ACCESS = [
  {
    name: "Your ChatGPT, Claude or Grok plan",
    detail: "Pair it once from the connection page. Your plan’s usage limits apply.",
    cost: "Nothing extra",
  },
  {
    name: "Your API key",
    detail: "Claude, OpenAI, Gemini, Grok or DeepSeek. The key stays in your browser.",
    cost: "Your provider’s API rates",
  },
];

// Founders whose latest public revenue claim is at least $100K a month.
const BIG_EARNERS = PERSONA_ROSTER.filter(f => f.kind !== "expert" && (f.mrr?.monthly ?? 0) >= 100_000).length;

// [topic, alone, Sauce lead (bright), Sauce rest]
const ROWS: [string, string, string, string][] = [
  ["Who answers", "One general assistant", "The founder you pick,", " answering from their own posts, interviews and talks. @mention several into one chat or call"],
  ["Where the advice comes from", "Everything it learned, good advice and bad mixed together", "What worked for founders making real money:", ` ${BIG_EARNERS} report over $100K a month, gathered from X, YouTube, podcasts and articles`],
  ["Can you check it?", "When it searches the web and cites a page", "Sources under the reply,", " linking to the post or video where they said it"],
  ["Your app", "Whatever you put in projects or memory", "Your store listing or brief,", " saved once and picked in any mentor chat"],
  ["When founders disagree", "One blended answer, unless you prompt for personas", "Each founder’s most recent dated statement wins;", " disagreements stay visible"],
  ["App Store rules", "Its training, or a web search if it runs one", "Apple’s official guidelines,", " checked for replies about your app"],
  ["After the answer", "A chat history", "Track this test in Workspace,", " then review the results with your mentors"],
];

const Dash = () => <svg className={styles.markAlone} viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.25" /><path d="M5.5 8h5" /></svg>;
const Check = () => <svg className={styles.markSauce} viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" /><path d="m4.9 8.3 2.1 2.1 4.2-4.6" /></svg>;

export function FreeWithYourAI() {
  const mentor = getFounder("zach-yadegari");
  const faces = PERSONA_ROSTER.filter(f => f.kind !== "expert" && f.specialty !== "app-review").slice(0, 5);
  return (
    <section id="free" aria-labelledby="free-title" className={`relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6 ${styles.section}`}>
      <div className={styles.head} data-rv>
        <p className={styles.eyebrow}>Free forever</p>
        <h2 id="free-title" className={styles.title}>Runs on the AI<br /><span className={`${styles.serif} ink`}>you already pay for.</span></h2>
        <p className={styles.lede}>Sauce costs nothing. Connect the ChatGPT, Claude or Grok plan you already have, or use your API key instead.</p>
        <ul className={v2.aiLogos} aria-label="Works with">
          {AI_LOGOS.map(ai => <li key={ai.file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo, already sized */}
            <img src={`/brand/ai/${ai.file}.png`} alt="" width={26} height={26} loading="lazy" decoding="async" />{ai.name}
          </li>)}
        </ul>
      </div>

      <div data-rv>
      <LandingMotion className={styles.flow}>
        <div className={styles.access}>
          <p className={styles.accessLabel}>Pick one</p>
          {ACCESS.map((option, index) => <Fragment key={option.name}>
            {index > 0 && <p className={styles.or}><span>or</span></p>}
            <div className={styles.plug}>
              <b>{option.name}</b>
              <span>{option.detail}</span>
              <span className={styles.cost}><span className={styles.costLabel}>You pay</span> {option.cost}</span>
            </div>
          </Fragment>)}
        </div>
        <div className={styles.wire} aria-hidden="true"><i /></div>
        <div className={styles.hub}>
          <span className={styles.hubLabel}>GimmeTheSauce</span>
          <span className={styles.price}>$0</span>
          <span className={styles.hubChips}><span>{PERSONA_ROSTER.length} founder mentors</span><span>Your app, saved once</span><span>Sources you can open</span></span>
        </div>
        <div className={`${styles.wire} ${styles.wireOut}`} aria-hidden="true"><i /></div>
        <div className={styles.reply} aria-hidden="true">
          <div className={styles.replyHead}>
            {mentor && <Avatar src={mentor.avatar} name={mentor.name} size={36} />}
            <div><b>{mentor?.name ?? "Your mentor"}</b><span>AI mentor</span></div>
          </div>
          <p>Show the result in the first two seconds, then measure installs from that video.</p>
          <span className={styles.sourceChip}>↗ 3 sources</span>
        </div>
      </LandingMotion>
      <p className={styles.flowNote}>Illustration. With a plan, a one-line connector on your computer generates the replies; it needs Node.js 22 or later. <Link href="/connect#computer">Connect your plan <span aria-hidden="true">↗</span></Link></p>
      </div>

      <div className={styles.compare} aria-labelledby="compare-title">
        <div className={styles.compareHead} data-rv>
          <div>
            <p className={styles.eyebrow}>Why not just ask ChatGPT?</p>
            <h3 id="compare-title" className={styles.subtitle}>Same model. <span className={`${styles.serif} ink`}>Shortlisted from founders making real money.</span></h3>
            <p className={styles.compareLede}>Sauce keeps what founders actually did and said, and answers from that. {BIG_EARNERS} of its mentors report over $100K a month in revenue; others built Airbnb, Duolingo or Shopify. Answers link back to the post or video they come from.</p>
          </div>
          <p className={styles.question}><span>Same question, asked both ways</span>“My app gets installs, but almost nobody starts a trial. What should I change?”</p>
        </div>
        <div data-rv>
        <LandingMotion className={styles.board}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">What changes</span></th>
                <th scope="col" className={styles.aloneHead}>
                  <span className={styles.colKicker}>Alone</span>
                  <span className={styles.colName}>ChatGPT, Claude or Grok</span>
                </th>
                <th scope="col" className={styles.sauceHead}>
                  <span className={styles.faces} aria-hidden="true">
                    {faces.map((f, i) => <span key={f.slug} className={styles.face} style={{ "--i": i } as CSSProperties}><Avatar src={f.avatar} name="" size={28} /></span>)}
                    <span className={styles.faceMore}>+{PERSONA_ROSTER.length - faces.length}</span>
                  </span>
                  <span className={styles.colKicker}>In Sauce</span>
                  <span className={styles.colName}>The same model, with {PERSONA_ROSTER.length} founders behind it</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([topic, alone, lead, rest]) => <tr key={topic}>
                <th scope="row">{topic}</th>
                <td data-label="Alone" className={styles.alone}><div className={styles.cell}><Dash /><span>{alone}</span></div></td>
                <td data-label="In Sauce" className={styles.sauce}><div className={styles.cell}><Check /><span><b>{lead}</b>{rest}</span></div></td>
              </tr>)}
            </tbody>
          </table>
        </LandingMotion>
        </div>
        <p className={styles.vsLinks}>Detailed comparisons: <Link href="/vs/chatgpt">ChatGPT</Link> · <Link href="/vs/claude">Claude</Link> · <Link href="/vs/grok">Grok</Link></p>
        <div className={styles.actions}>
          <a href="#roast" data-roast-up className={v2.roastUp}><span>Roast <em>it</em></span><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg></a>
          <Link href="/connect#computer" className={styles.secondary}>Connect my ChatGPT, Claude or Grok <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
