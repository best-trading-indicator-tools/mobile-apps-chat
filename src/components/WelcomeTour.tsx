"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import roster from "../../content/roster.json";
import { openSettings } from "./settings-store";
import { dismissWelcome, needsWelcome, openWelcome } from "./onboarding-store";
import { trapDialogFocus } from "./dialog-focus";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { openAppProfiles } from "./app-profile-store";
import { SauceLogo } from "./SauceLogo";
import { getChatHistory } from "./chat-history-store";
import { ROAST_ENTRY, ROAST_ENTRY_URL } from "@/lib/roast-entry";
import { FREE_REPLIES_PER_DAY } from "@/lib/free-allowance";
import styles from "./WelcomeTour.module.css";

const STEPS = ["Start here", "Bring context", "Run a test", "Your workspace"];
const TITLES = [
  "A useful next move.",
  "Show what you’re building.",
  "Make the advice actionable.",
  "Pick up where you left off.",
];
const DESCRIPTIONS = [
  "Bring an idea, a product, or a question. Get a mentor’s perspective, then choose one thing worth trying.",
  "A little context makes the advice more specific. Add your product, or share the screen you want to improve.",
  "Save one recommendation as an experiment. Run it, record what happened, and bring the result back to your mentors.",
  "Your products, experiments, and results live in Workspace. Open it from the homepage or any mentor chat.",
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
        your product, review the draft, and <strong>Confirm & save</strong>.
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
        Choose <strong>Add results</strong> on a running test. Record the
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
        (pathname === "/" && window.matchMedia("(max-width: 639px)").matches);
      // Keep the first-use action reachable on phones and in the guided roast.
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
                <span
                  className={styles.progressLine}
                  data-reached={index <= step}
                />
                <span className={styles.stepNumber}>0{index + 1}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
      </header>
      <div ref={content} className={styles.content}>
        <p className={styles.eyebrow}>GETTING STARTED / 0{step + 1}</p>
        <h2 ref={heading} id="welcome-title" tabIndex={-1}>
          {TITLES[step]}
        </h2>
        <p id="welcome-description" className={styles.description}>
          {DESCRIPTIONS[step]}
        </p>
        {step === 0 && (
          <>
            <div className={styles.startCard}>
              <div className={styles.included}>
                <span /> INCLUDED ON SAUCE
              </div>
              <h3>
                A review. Two follow-ups.
                <br />A clearer next step.
              </h3>
              <p>
                {FREE_REPLIES_PER_DAY} replies per day with one mentor, while
                the shared daily allowance is available. No account or API key
                needed.
              </p>
              <button
                type="button"
                className={styles.primary}
                onClick={() => go(ROAST_ENTRY_URL)}
              >
                Get my first review <span aria-hidden="true">↗</span>
              </button>
              <button
                type="button"
                className={styles.textLink}
                onClick={() => go("/start")}
              >
                Find the right mentor for my question{" "}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div className={styles.quietNote}>
              <strong>You decide what to try.</strong>
              <p>
                Mentors are AI personas grounded in public founder research.
                They can challenge an idea; you make the call.
              </p>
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
            <p className={styles.secondaryNote}>
              Share an image, or start with text. Video reviews and multi-mentor
              teams need your own provider connection in Advanced settings.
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
              <h3>Your work, ready when you are.</h3>
              <p>
                Start on this device. Sign in with Google or email when you want
                your products and tests available across devices.
              </p>
              <button
                type="button"
                className={styles.primary}
                onClick={() => go("/workspace")}
              >
                Open workspace <span aria-hidden="true">↗</span>
              </button>
              <small>
                You choose which existing products to import after signing in.
                Chats stay in this browser.
              </small>
            </div>
            <div className={styles.optionalLabel}>WHEN YOU NEED MORE</div>
            <details className={styles.disclosure}>
              <summary>Advanced website settings</summary>
              <div>
                <p>
                  Connect your own provider for more replies, video reviews, and
                  mentor teams. Your provider’s API billing applies separately
                  from a chat subscription.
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
                <a href="/connect" onClick={finish}>
                  Optional connections ↗
                </a>
              </div>
            </details>
            <details className={styles.disclosure}>
              <summary>Privacy and your data</summary>
              <div>
                <p>
                  Chats and drafts stay on this device, separated by signed-in
                  account. Clearing browser data removes them. Optional sign-in
                  syncs products, tests, and pictures you choose to save.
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
              "Bring your context",
              "See the experiment flow",
              "Keep your progress",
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
