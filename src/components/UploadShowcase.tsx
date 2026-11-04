"use client";

import Link from "next/link";
import { useState } from "react";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { LandingMotion } from "./LandingMotion";
import styles from "./LandingFeatures.module.css";

type ExampleId = (typeof UPLOAD_EXAMPLES)[number]["id"];
const PRESENTATION: Record<ExampleId, { label: string; symbol: string; title: string; body: string; keep: string; test: string; color: string }> = {
  app: { label: "App & SaaS", symbol: "▦", title: "Make the next tap obvious.", body: "Bring your screens. Get a fresh take on the layout, navigation and what deserves the spotlight.", keep: "A clear primary action", test: "Simplify the navigation", color: "peach" },
  aso: { label: "Store listings", symbol: "↗", title: "Make the first impression count.", body: "See whether your screenshots, listing copy and preview video make the value clear.", keep: "Show the product in action", test: "Lead with the main benefit", color: "lilac" },
  onboarding: { label: "Onboarding", symbol: "⇢", title: "Every screen. A clearer next step.", body: "Share your screens in order or an onboarding recording. Explore the flow, copy and path to the paywall.", keep: "Show value before asking", test: "Move permissions to the right moment", color: "mint" },
  walkthrough: { label: "Product demos", symbol: "▷", title: "Show what makes it click.", body: "Find out whether your walkthrough makes the product’s value and navigation easy to follow.", keep: "A visible product outcome", test: "Shorten the route to first value", color: "blue" },
  ugc: { label: "Marketing & UGC", symbol: "✳", title: "A stronger hook. A clearer story.", body: "Get perspective on your hook, product moment, framing and call to action.", keep: "A natural product moment", test: "Bring the hook forward", color: "peach" },
  influencer: { label: "Creator videos", symbol: "◎", title: "Make the product feel at home.", body: "Review creator–product fit, believable integration and whether the message comes through.", keep: "The creator’s own style", test: "Make the next step clearer", color: "lilac" },
};

function ReviewScene({ id }: { id: ExampleId }) {
  const data = PRESENTATION[id];
  const video = id === "ugc" || id === "influencer" || id === "walkthrough";
  return <div className={`${styles.reviewScene} ${styles[data.color]}`}>
    <div className={styles.reviewSceneTop}><span>YOUR {video ? "VIDEO" : "SCREENS"}</span><span>Illustrative preview</span></div>
    <div className={styles.reviewArtwork} aria-hidden="true">
      {video ? <div className={styles.videoMock}>
        <div className={styles.videoTop}><span>YOUR PRODUCT, IN MOTION</span><span>↗</span></div>
        <div className={styles.videoComposition}><span className={styles.orbitOne} /><span className={styles.orbitTwo} /><div className={styles.videoProduct}><span>✳</span><b>The useful part.</b><span>Show it. Make it click.</span></div><div className={styles.playDisc}>▶</div></div>
        <div className={styles.videoTimeline}><span>▶</span><div className={styles.timelineTrack}><i /></div><span>↗</span></div>
      </div> : <div className={`${styles.phoneGroup} ${id === "aso" ? styles.storeGroup : ""}`}>
        <div className={`${styles.phone} ${styles.phoneFirst}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>01 / WELCOME</span><span className={styles.phoneArt}>✳</span><b>A little more<br />possibility.</b><span className={styles.phoneLine} /><span className={styles.phoneCta}>Let’s start →</span></div>
        <div className={`${styles.phone} ${styles.phoneSecond}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>02 / YOUR GOAL</span><b>Make it<br />yours.</b><div className={styles.phoneOptions}><span>Find my focus <i>✓</i></span><span>Build a habit <i>○</i></span><span>Try something new <i>○</i></span></div><span className={styles.phoneCta}>Continue →</span></div>
        <div className={`${styles.phone} ${styles.phoneThird}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>03 / FIRST VALUE</span><span className={styles.phoneComplete}>✓</span><b>Your next step,<br />made simple.</b><span className={styles.phoneLine} /><span className={styles.phoneCta}>See my plan →</span></div>
      </div>}
      <span className={styles.annotation}><span>↳</span> {video ? "Does the hook land?" : id === "aso" ? "Is the benefit clear?" : "Where does the value click?"}</span>
    </div>
    <div className={styles.reviewResult}>
      <div className={styles.resultHeading}><span>✳</span> A fresh perspective <small>Example review</small></div>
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
  return (
    <section id="uploads" aria-labelledby="uploads-title" className={`relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6 ${styles.section}`}>
      <div className={styles.sectionHeading}>
        <div><p className={styles.eyebrow}>Show it. Get feedback.</p><h2 id="uploads-title" className={styles.heading}>Your work.<br /><span className={styles.serif}>A fresh pair of eyes.</span></h2></div>
        <p className={styles.headingAside}>From your first screen to your next campaign. Share images or a video with an AI mentor. Get what to keep, what to change and why.</p>
      </div>
      <div className={styles.reviewWorkbench}>
        <div className={styles.reviewControls}>
          <p className={styles.selectorLabel}>WHAT ARE YOU WORKING ON?</p>
          <div className={styles.exampleChoices} role="group" aria-label="Choose a review example">
            {UPLOAD_EXAMPLES.map(example => <button key={example.id} type="button" aria-pressed={selected === example.id} aria-controls="review-example" onClick={() => setSelected(example.id)} className={`${styles.exampleChoice} ${styles[PRESENTATION[example.id].color]}`}>
              <span className={styles.choiceIcon} aria-hidden="true">{PRESENTATION[example.id].symbol}</span><span>{PRESENTATION[example.id].label}</span><span className={styles.choiceArrow} aria-hidden="true">↗</span>
            </button>)}
          </div>
          <div id="review-example" className={styles.selectedCopy} aria-live="polite" aria-atomic="true">
            <h3>{data.title}</h3><p>{data.body}</p>
          </div>
          <Link href={`/chat/${item.slug}`} className={styles.reviewCta}>Review my {selected === "aso" ? "store listing" : selected === "onboarding" ? "onboarding" : selected === "app" ? "product" : "video"}<span aria-hidden="true">↗</span></Link>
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
