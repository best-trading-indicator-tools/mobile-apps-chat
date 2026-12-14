"use client";

import Link from "@/components/Link";
import { useState } from "react";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { LandingMotion } from "./LandingMotion";
import { UploadIllustration, UploadIcon } from "./UploadIllustrations";
import styles from "./LandingFeatures.module.css";
import v2 from "./HomeV2.module.css";

type ExampleId = (typeof UPLOAD_EXAMPLES)[number]["id"];
const PRESENTATION: Record<ExampleId, { label: string; title: string; body: string; keep: string; test: string }> = {
  app: { label: "App & SaaS", title: "Make the next tap obvious.", body: "Bring your screens. Get a fresh take on the layout, navigation and what deserves the spotlight.", keep: "A clear primary action", test: "Simplify the navigation" },
  aso: { label: "Store listings", title: "Make the first impression count.", body: "See whether your screenshots, listing copy and preview video make the value clear.", keep: "Show the product in action", test: "Lead with the main benefit" },
  onboarding: { label: "Onboarding", title: "Every screen. A clearer next step.", body: "Share your screens in order or an onboarding recording. Explore the flow, copy and path to the paywall.", keep: "Show value before asking", test: "Move permissions to the right moment" },
  walkthrough: { label: "Product demos", title: "Show what makes it click.", body: "Find out whether your walkthrough makes the product’s value and navigation easy to follow.", keep: "A visible product outcome", test: "Shorten the route to first value" },
  ugc: { label: "Marketing & UGC", title: "A stronger hook. A clearer story.", body: "Get perspective on your hook, product moment, framing and call to action.", keep: "A natural product moment", test: "Bring the hook forward" },
  influencer: { label: "Creator videos", title: "Make the product feel at home.", body: "Review creator–product fit, believable integration and whether the message comes through.", keep: "The creator’s own style", test: "Make the next step clearer" },
};

function ReviewScene({ id }: { id: ExampleId }) {
  const data = PRESENTATION[id];
  const video = id === "ugc" || id === "influencer" || id === "walkthrough";
  return <div className={styles.reviewScene}>
    <div className={styles.reviewSceneTop}><span>YOUR {video ? "VIDEO" : "SCREENS"}</span><span>Illustrative preview</span></div>
    <div className={styles.reviewArtwork} aria-hidden="true">
      <UploadIllustration id={id} />
    </div>
    <div className={styles.reviewResult}>
      <div className={styles.resultHeading}><UploadIcon id={id} /> {data.label} review <small>Example feedback</small></div>
      <div className={styles.resultLine}><span className={styles.keep}>KEEP</span><p>{data.keep}</p><span aria-hidden="true">✓</span></div>
      <div className={styles.resultLine}><span className={styles.test}>EXPLORE</span><p>{data.test}</p><span aria-hidden="true">↗</span></div>
    </div>
  </div>;
}

export function UploadShowcase() {
  const [selected, setSelected] = useState<ExampleId>("onboarding");
  const [replay, setReplay] = useState(0);
  const item = UPLOAD_EXAMPLES.find(example => example.id === selected)!;
  const data = PRESENTATION[selected];
  const video = selected === "ugc" || selected === "influencer" || selected === "walkthrough";
  return (
    <section id="uploads" aria-labelledby="uploads-title" className={`relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6 ${styles.section}`}>
      <div className={styles.sectionHeading} data-rv>
        <div><p className={styles.eyebrow}>Show it. Get feedback.</p><h2 id="uploads-title" className={styles.heading}>Your work.<br /><span className={`${styles.serif} ink`}>A fresh pair of eyes.</span></h2></div>
        <p className={styles.headingAside}>From your first screen to your next campaign. Share images or a video with an AI mentor. Get what to keep, what to change and why.</p>
      </div>
      <div className={styles.reviewWorkbench} data-rv>
        <div className={styles.reviewControls}>
          <p className={styles.selectorLabel}>WHAT ARE YOU WORKING ON?</p>
          <div className={styles.exampleChoices} role="group" aria-label="Choose a review example">
            {UPLOAD_EXAMPLES.map(example => <button key={example.id} type="button" aria-pressed={selected === example.id} aria-controls="review-example" onClick={() => setSelected(example.id)} className={styles.exampleChoice}>
              <span className={styles.choiceIcon}><UploadIcon id={example.id} /></span><span>{PRESENTATION[example.id].label}</span><span className={styles.choiceArrow} aria-hidden="true">↗</span>
            </button>)}
          </div>
          <div id="review-example" className={styles.selectedCopy} aria-live="polite" aria-atomic="true">
            <h3>{data.title}</h3><p>{data.body}</p>
          </div>
          {/* Screens go straight into the roast box; videos are reviewed in the chat. */}
          <div className="mt-6">{video
            ? <Link href={`/chat/${item.slug}?mode=roast`} className={v2.roastUp}><span>Roast <em>it</em> in chat</span><span aria-hidden="true" className="text-sauce">↗</span></Link>
            : <a href="#roast" data-roast-up className={v2.roastUp}><span>Roast <em>it</em></span><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg></a>}</div>
          <p className={styles.modeNote}>{video ? "Add your video in the chat." : "Drop your screenshots into the box above."}</p>
          <p className={styles.modeNote}>Your mentor. Your mode. Normal, Roast, Deep dive & more.</p>
        </div>
        <div className={styles.reviewStage}>
          <LandingMotion key={`${selected}-${replay}`}><ReviewScene id={selected} /></LandingMotion>
          <div className={styles.stageFooter}><span><b>01</b> Share <i>→</i> <b>02</b> Review <i>→</i> <b>03</b> Refine</span><button type="button" onClick={() => setReplay(value => value + 1)} aria-label="Replay the review animation">↻ <span>Replay</span></button></div>
        </div>
      </div>
      <div className={styles.uploadFootnote}><span>Images + video</span><span>Up to 5 minutes / 250 MB</span><span>Reviews what you upload</span></div>
      <details className={styles.details}>
        <summary>Formats & review limits<span aria-hidden="true">+</span></summary>
        <div className={styles.faqBody}>
          <p>Attach multiple pictures and one video per message. For onboarding, put screenshots in the order users see them or share a screen recording. Pictures are resized to fit. Videos can be up to 5 minutes and 250 MB.</p>
          <p>Sauce reviews what you upload; it doesn’t open or navigate your app or website. Video reviews use sampled frames, so brief screens or interactions may be missed. Choose a vision-capable model.</p>
          <p>Speech is transcribed automatically when detected. OpenAI/Gemini can listen for clarity, noise, echo and voice delivery; other providers receive local audio level checks. Feedback depends on the uploaded material, the persona’s expertise and your selected mode. The illustrations above are examples, not a live analysis.</p>
        </div>
      </details>
    </section>
  );
}
