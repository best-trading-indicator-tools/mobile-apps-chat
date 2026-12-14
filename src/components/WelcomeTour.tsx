"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { usePathname, useRouter } from "next/navigation";
import roster from "../../content/roster.json";
import { openSettings } from "./settings-store";
import { dismissWelcome, needsWelcome, openWelcome } from "./onboarding-store";
import { trapDialogFocus } from "./dialog-focus";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { openAppProfiles } from "./app-profile-store";
import { SauceLogo } from "./SauceLogo";
import { Avatar } from "./Avatar";
import { useAccount } from "./AccountState";
import { getChatHistory } from "./chat-history-store";
import { ROAST_ENTRY, stashTeamRoast, TEAM_ROAST_GUESTS, TEAM_ROAST_HOST, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_URL } from "@/lib/roast-entry";
import styles from "./WelcomeTour.module.css";

const STEPS = ["Ask", "Context", "Test", "Workspace"];
// All three portraits are JPEGs in /public/avatars; the roster file carries names only.
const ROAST_TEAM = [TEAM_ROAST_HOST, ...TEAM_ROAST_GUESTS].map(slug => ({ slug, name: roster.find(persona => persona.slug === slug)?.name || slug, avatar: `/avatars/${slug}.jpg` }));
const QUESTIONS = [
  { label: "App idea", question: "What is the weakest assumption in my app idea?" },
  { label: "Paywall", question: "What would you change first on my paywall, and why?" },
  { label: "Onboarding", question: "Where could a new user drop off before seeing the value?" },
];
const TITLES = [
  "What should we roast?",
  "Bring your product into the chat.",
  "Pick one recommendation to test.",
  "Find your saved work.",
];
const DESCRIPTIONS = [
  "Start with one question. You can add a screenshot in the chat.",
  "Add a product for your mentors to reference, or attach a screen when you send a message.",
  "Saving a test records one change you plan to try and how you’ll measure it. Add the result after you run the test.",
  "Workspace is where you keep each product’s working drafts, tests, and results.",
];
const WELCOME_PATHS = new Set([
  "/",
  ...roster.map((persona) => `/chat/${persona.slug}`),
]);
const EXPERIMENT_STEPS = [
  {
    label: "Save",
    title: "Choose one thing to try.",
    text: (
      <>
        Under a mentor’s answer, choose <strong>Track this test</strong>. Select
        your product, review the draft, and choose <strong>Save test</strong>.
      </>
    ),
    status: "Planned",
    field: "THE CHANGE",
    value: "Try a shorter path to the first useful action.",
    note: "Choose a metric before you start. Nothing is saved until you confirm.",
  },
  {
    label: "Track",
    title: "Give the test a home.",
    text: (
      <>
        Open <strong>My workspace</strong> from the chat sidebar, or{" "}
        <strong>Workspace</strong> on the homepage. Select your product and find
        the test under <strong>All activity</strong> or{" "}
        <strong>In progress</strong>.
      </>
    ),
    status: "Running",
    field: "WHAT TO WATCH",
    value: "How many new users reach that first useful action?",
    note: "Update the test when you start. Keep the audience and measurement window clear.",
  },
  {
    label: "Learn",
    title: "Bring back what happened.",
    text: (
      <>
        Choose <strong>Add result</strong> on a running test. Record the
        outcome, then choose <strong>Review with mentors</strong> to open a
        review draft you can send.
      </>
    ),
    status: "Completed",
    field: "YOUR OBSERVATION",
    value: "Record the result, the sample, and what else changed.",
    note: "Your report becomes context for the next conversation. It is not proof of what caused the result.",
  },
];

function ExperimentWalkthrough() {
  const [stage, setStage] = useState(0);
  const current = EXPERIMENT_STEPS[stage];
  return (
    <div className={styles.walkthrough}>
      <div
        className={styles.flowChoices}
        role="group"
        aria-label="Explore the experiment flow"
      >
        {EXPERIMENT_STEPS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={stage === index}
            aria-controls="experiment-preview"
            onClick={() => setStage(index)}
          >
            <span>0{index + 1}</span>
            {item.label}
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M5 12h14m-5-5 5 5-5 5" />
            </svg>
          </button>
        ))}
      </div>
      <div
        id="experiment-preview"
        className={styles.flowDetail}
        aria-live="polite"
        aria-atomic="true"
      >
        <h3>{current.title}</h3>
        <p>{current.text}</p>
        <div className={styles.example}>
          <div className={styles.exampleTop}>
            <span>Example experiment</span>
            <span className={styles.status} data-stage={stage}>
              {current.status}
            </span>
          </div>
          <div className={styles.exampleContent} key={stage}>
            <small>{current.field}</small>
            <p>{current.value}</p>
          </div>
          <div className={styles.exampleFoot}>
            Illustration only. This does not create a test.
          </div>
        </div>
        <p className={styles.flowNote}>{current.note}</p>
      </div>
    </div>
  );
}

export function WelcomeTour() {
  const router = useRouter();
  const account = useAccount();
  const [question, setQuestion] = useState("");
  const [starterError, setStarterError] = useState("");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [asset, setAsset] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const upload = UPLOAD_EXAMPLES[asset];

  useEffect(() => {
    const show = () => {
      setStep(0);
      setStarterError("");
      setOpen(true);
    };
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const guidedRoast =
        pathname === "/chat/marc-louvion" &&
        (params.get("starter") === "free-roast" ||
          getChatHistory(roster.map((persona) => persona.slug))
            .getSnapshot()
            .conversations.some(
              (chat) =>
                chat.id === params.get("chat") &&
                chat.slug === "marc-louvion" &&
                chat.entry === ROAST_ENTRY,
            ));
      const focusedEntry =
        guidedRoast ||
        // The homepage hero is the roast box itself, so the tour never opens over it on its own (Dave, 27 November 2026).
        // "Getting started" in the header still opens it.
        pathname === "/";
      // Keep the first-use action reachable on the homepage and in the guided roast.
      if (!focusedEntry && WELCOME_PATHS.has(pathname) && needsWelcome())
        show();
      else if (focusedEntry || !WELCOME_PATHS.has(pathname)) setOpen(false);
    }, 0);
    window.addEventListener("sauce:open-welcome", show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("sauce:open-welcome", show);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    heading.current?.focus();
    content.current?.scrollTo(0, 0);
  }, [open, step]);

  function finish() {
    dismissWelcome();
    dialog.current?.close();
    setOpen(false);
  }
  function go(url: string) {
    finish();
    router.push(url);
  }

  // Same team roast as the homepage box: the question opens a team chat that sends it once.
  function startReview() {
    if (question.trim() && !stashTeamRoast(question)) { setStarterError("Couldn't open the chat. Your question is still here."); return; }
    setQuestion("");
    go(TEAM_ROAST_URL);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-description"
      onKeyDown={trapDialogFocus}
      onCancel={(event) => {
        event.preventDefault();
        finish();
      }}
      className={styles.tour}
    >
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <SauceLogo compact />
          <button
            type="button"
            onClick={finish}
            className={styles.close}
            aria-label="Close getting started"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ol className={styles.progress} aria-label="Getting started progress">
          {STEPS.map((label, index) => (
            <li key={label}>
              <button
                type="button"
                aria-current={step === index ? "step" : undefined}
                onClick={() => setStep(index)}
              >
                {label}
              </button>
            </li>
          ))}
        </ol>
      </header>
      <div ref={content} className={styles.content}>
        <h2 ref={heading} id="welcome-title" tabIndex={-1}>
          {step === 0 ? <>What should we <em>roast?</em></> : TITLES[step]}
        </h2>
        <p id="welcome-description" className={styles.description}>
          {DESCRIPTIONS[step]}
        </p>
        {step === 0 && (
          <>
            <form className={styles.reviewForm} onSubmit={event => { event.preventDefault(); startReview(); }}>
              <label htmlFor="welcome-question">Your question</label>
              <textarea id="welcome-question" rows={2} value={question} maxLength={TEAM_ROAST_MAX_LENGTH} placeholder="What are you working on?" onChange={event => setQuestion(event.target.value)} />
              <div className={styles.topics} role="group" aria-label="Example questions">
                {QUESTIONS.map(item => <button key={item.label} type="button" aria-pressed={question === item.question} onClick={() => { setQuestion(item.question); document.getElementById("welcome-question")?.focus(); }}>{item.label}</button>)}
              </div>
              <div className={styles.mentorLine}>
                <span className={styles.teamFaces} aria-hidden="true">{ROAST_TEAM.map(persona => <Avatar key={persona.slug} src={persona.avatar} name={persona.name} size={32} eager />)}</span>
                <div><strong>{ROAST_TEAM.map(persona => persona.name.split(" ")[0]).join(", ").replace(/, ([^,]*)$/, " & $1")}</strong><small>AI mentors · Team roast</small></div>
                <button className={styles.primary} disabled={!account.ready} type="submit">Roast it <span aria-hidden="true">→</span></button>
              </div>
              {starterError && <p role="alert">{starterError}</p>}
            </form>
            <div className={styles.reviewFoot}><p>Free forever: it runs on your ChatGPT, Claude or Grok plan, or your API key.</p>
              <button type="button" onClick={() => go("/start")}>Find a mentor <span aria-hidden="true">↗</span></button>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <button
              type="button"
              className={styles.productButton}
              onClick={() => {
                finish();
                openAppProfiles({
                  quickSelect: true,
                  onSelect: () => router.push("/start"),
                });
              }}
            >
              <span className={styles.productIcon} aria-hidden="true">
                +
              </span>
              <span>
                <strong>Add your app or SaaS</strong>
                <small>
                  A description, an idea, or a store listing. All optional.
                </small>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
            <details className={styles.disclosure}>
              <summary>Example questions for screenshots and videos</summary>
              <div>
            <div
              className={styles.uploadChoices}
              role="group"
              aria-label="Explore upload types"
            >
              {UPLOAD_EXAMPLES.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={asset === index}
                  onClick={() => setAsset(index)}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <div className={styles.uploadPrompt} aria-live="polite">
              <span>A QUESTION TO START WITH</span>
              <p>“{upload.prompt}”</p>
            </div>
              </div>
            </details>
            <p className={styles.secondaryNote}>
              Share an image, or start with text. Video reviews and multi-mentor
              teams need a compatible connection in Settings.
            </p>
            <details className={styles.disclosure}>
              <summary>How uploads and mentor teams work</summary>
              <div>
                <p>
                  Pictures and video frames go to your chosen AI provider when
                  you send. Videos use sampled frames, so brief actions may be
                  missed. Speech can be transcribed locally; sound review
                  depends on your provider.
                </p>
                <p>
                  In a chat, use <strong>Invite mentors</strong> or type{" "}
                  <strong>@</strong> for another perspective. Each invited
                  mentor uses a separate reply.
                </p>
                <a href="/trust" onClick={finish}>
                  Read the data details ↗
                </a>
              </div>
            </details>
          </>
        )}
        {step === 2 && (
          <>
            <ExperimentWalkthrough />
            <button
              type="button"
              className={styles.textLink}
              onClick={() => go("/workspace")}
            >
              Open workspace <span aria-hidden="true">↗</span>
            </button>
          </>
        )}
        {step === 3 && (
          <>
            <div className={styles.workspaceCard}>
              <div className={styles.workspacePath}>
                <span>Home</span>
                <span aria-hidden="true">/</span>
                <strong>Workspace</strong>
              </div>
              <h3>Save and reopen a mentor reply</h3>
              <p>
                Under a mentor reply, choose <strong>Save as draft</strong>,
                select your product, edit the text, and click <strong>Save draft</strong>.
              </p>
              <p>
                In <strong>Workspace</strong>, select the same product, expand{" "}
                <strong>Working drafts</strong>, and click the draft title to reopen it.
              </p>
              <button
                type="button"
                className={styles.primary}
                onClick={() => go("/workspace")}
              >
                Open workspace <span aria-hidden="true">↗</span>
              </button>
              <small>
                Sign in with Google or email to sync products and their saved work.
                {" "}
                You choose which existing products to import after signing in.
                Chats stay on this device until you choose to sync or share them.
              </small>
            </div>
            <details className={styles.disclosure}>
              <summary>Advanced website settings</summary>
              <div>
                <p>
                  Use your AI on this computer or connect a provider by API key. A visual model can review screenshots and sampled video frames through either connection.
                </p>
                <p>
                  Keys stay in this browser and pass through Sauce to your
                  provider for requests. Remove them in Settings, especially on
                  a shared device.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    finish();
                    openSettings();
                  }}
                >
                  Open Advanced settings ↗
                </button>
                <p>
                  Voice calls need an AI provider connection and Fish Audio
                  setup. They are optional.
                </p>
                <a href="/voice" onClick={finish}>
                  Voice setup and costs ↗
                </a>
              </div>
            </details>
            <details className={styles.disclosure}>
              <summary>Use Sauce in another assistant</summary>
              <div>
                <p>
                  MCP and the portable skill bring Sauce’s public research to
                  Claude, ChatGPT, or another compatible assistant. Your
                  assistant’s plan and data policies apply.
                </p>
                <Link href="/connect" onClick={finish}>
                  Optional connections ↗
                </Link>
              </div>
            </details>
            <details className={styles.disclosure}>
              <summary>Privacy and your data</summary>
              <div>
                <p>
                  Chats start on this device. Enable sync on an individual chat to keep its text, draft and call transcript in your account. Products, working drafts and saved tests sync when signed in.
                </p>
                <p>
                  Sending a question shares the conversation and selected
                  product context with the model provider. Knowledge search can
                  send a short question excerpt to find relevant research;
                  keyword-only search is available in Settings.
                </p>
                <a href="/trust" onClick={finish}>
                  How Sauce handles your data ↗
                </a>
              </div>
            </details>
          </>
        )}
      </div>
      <footer className={styles.footer}>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((value) => value - 1)}
            className={styles.back}
          >
            ← Back
          </button>
        ) : (
          <button type="button" onClick={finish} className={styles.back}>
            Skip for now
          </button>
        )}
        <button
          type="button"
          className={styles.primary}
          onClick={() =>
            step < STEPS.length - 1
              ? setStep((value) => value + 1)
              : go("/start")
          }
        >
          {
            [
              "Next: Context",
              "Next: Test",
              "Next: Workspace",
              "Find my mentors",
            ][step]
          }{" "}
          <span aria-hidden="true">→</span>
        </button>
      </footer>
    </dialog>
  );
}

export function WelcomeButton() {
  return (
    <button
      onClick={openWelcome}
      className="inline-flex min-h-10 items-center rounded-full px-3 py-2 text-sm text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce"
    >
      Getting started
    </button>
  );
}
