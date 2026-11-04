import type { CSSProperties } from "react";
import styles from "./LandingFeatures.module.css";

export type UploadExampleId = "app" | "aso" | "onboarding" | "walkthrough" | "ugc" | "influencer";

export function UploadIcon({ id }: { id: UploadExampleId }) {
  const paths = {
    app: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11" /></>,
    aso: <><path d="M5 9h14l1 11H4L5 9Z" /><path d="M8 9V7a4 4 0 0 1 8 0v2m-7 5 3-3 3 3m-3-3v6" /></>,
    onboarding: <><rect x="3" y="5" width="6" height="14" rx="2" /><path d="M12 12h9m-3-3 3 3-3 3M5.5 16h1" /></>,
    walkthrough: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m10 9 5 3-5 3V9Z" /></>,
    ugc: <><path d="m4 5 16 3-3 12-16-3L4 5Z" transform="translate(1 0)" /><path d="m10 10 5 3-6 2 1-5Z" /></>,
    influencer: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-13 4 2v7l-4 2V7Z" /></>,
  };
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[id]}</svg>;
}

function AppScene() {
  return <div className={styles.appWindow}>
    <div className={styles.windowBar}><span className={styles.windowDots}>● ● ●</span><span>Workspace</span><span>↗</span></div>
    <div className={styles.appWindowBody}>
      <div className={styles.appRail}><b>W.</b><span className={styles.railActive}>Overview</span><span>Projects</span><span>Feedback</span></div>
      <div className={styles.appContent}><div className={styles.appTitle}><b>Make something<br />worth shipping.</b><span className={styles.appAction}>+ New project</span></div>
        <div className={styles.taskRow}><i />Landing page</div><div className={styles.taskRow}><i />Onboarding flow</div><div className={styles.taskRow}><i />Launch checklist</div>
      </div>
    </div>
    <span className={styles.focusCallout}><i /> One obvious next action</span>
  </div>;
}

function StoreScene() {
  return <div className={styles.storeListing}>
    <div className={styles.storeIdentity}><div className={styles.focusLogo}>f<span>.</span></div><div><b>Focus</b><span>Space for your best work.</span></div><span className={styles.storeGet}>Get</span></div>
    <div className={styles.storePosters}>
      <div className={styles.storePoster}><span>01 / BENEFIT</span><b>Less noise.<br />More done.</b><div className={styles.focusDial}><span>Focus<br /><strong>25:00</strong></span></div></div>
      <div className={styles.storePoster}><span>02 / EXPERIENCE</span><b>Make room<br />for deep work.</b><div className={styles.storeSchedule}><i>09:00 <em>Deep work</em></i><i>10:30 <em>Take a break</em></i></div></div>
    </div>
  </div>;
}

function OnboardingScene() {
  return <div className={styles.phoneGroup}>
    <div className={`${styles.phone} ${styles.phoneFirst}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>01 / Welcome</span><span className={styles.phoneArt}>f.</span><b>Less noise.<br />More focus.</b><span className={styles.phoneCta}>Get started →</span></div>
    <div className={`${styles.phone} ${styles.phoneSecond}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>02 / Your goal</span><b>Find your<br />focus.</b><div className={styles.phoneOptions}><span>Focus <i>✓</i></span><span>Build a habit <i>○</i></span></div><span className={styles.phoneCta}>Continue →</span></div>
    <div className={`${styles.phone} ${styles.phoneThird}`}><div className={styles.phoneNotch} /><span className={styles.phoneStep}>03 / Your plan</span><span className={styles.phoneComplete}>✓</span><b>A plan<br />for you.</b><span className={styles.phoneCta}>See my plan →</span></div>
  </div>;
}

function WalkthroughScene() {
  return <div className={styles.walkthrough}>
    <div className={styles.windowBar}><span className={styles.windowDots}>● ● ●</span><span>From idea to live</span><span>↗</span></div>
    <div className={styles.demoSteps}><span>01 Create</span><i>→</i><span>02 Set up</span><i>→</i><span>03 Share</span></div>
    <div className={styles.publishDemo}><div className={styles.publishFields}><span>YOUR PROJECT</span><b>The next<br />big thing.</b><div className={styles.publishButton}>Publish <span>↗</span></div></div><div className={styles.publishOutcome}><span>✓</span><b>You’re live.</b><small>Ready to share.</small></div><svg className={styles.demoCursor} width="20" height="24" viewBox="0 0 20 24" fill="#fff" stroke="#17181b" strokeWidth="1.5"><path d="M2 1v19l5-5 4 8 4-2-4-8h7L2 1Z" /></svg></div>
    <div className={styles.demoTimeline}><span>▷</span><div><i /></div><span>Create → Share</span></div>
  </div>;
}

function UgcScene() {
  return <div className={styles.ugcStoryboard}>
    <div className={styles.storyboardTop}>Make the first seconds count.</div>
    <div className={styles.storyboardFrames}>
      <div className={styles.hookFrame}><span>01 / Hook</span><b>Another<br /><em>lost idea?</em></b></div>
      <div className={styles.productFrame}><span>02 / Product</span><div className={styles.noteStack}><div aria-hidden="true" /><div>Idea saved.<small>All in one place.</small></div></div></div>
      <div className={styles.actionFrame}><span>03 / Action</span><b>Keep the<br />next one.</b><i>Try it now ↗</i></div>
    </div>
    <div className={styles.audioTrack}><span>VOICE</span><div>{[7,11,5,18,23,14,8,20,26,12,6,16,21,8,13,25,19,9,17,23,10,5,16,22,14,8,18,11,21,16,6,12].map((height,i)=><i key={i} style={{height, "--bar":i} as CSSProperties} />)}</div><span>→</span></div>
  </div>;
}

function CreatorScene() {
  return <div className={styles.creatorStory}>
    <div className={styles.creatorHeader}><div className={styles.creatorMonogram}>C</div><b>The creator’s perspective</b></div>
    <div className={styles.creatorQuote}><span>STORY FIRST</span><b>“Here’s how I<br />actually use it.”</b></div>
    <div className={styles.creatorIntegration}><span className={styles.integrationLink}>↳</span><div className={styles.integrationProduct}><span>N.</span><div><b>A product that belongs</b><small>Part of the daily routine.</small></div></div></div>
    <div className={styles.creatorChecks}><span><i>✓</i> Audience fit</span><span><i>✓</i> Natural delivery</span></div>
  </div>;
}

export function UploadIllustration({ id }: { id: UploadExampleId }) {
  switch (id) {
    case "app": return <AppScene />;
    case "aso": return <StoreScene />;
    case "onboarding": return <OnboardingScene />;
    case "walkthrough": return <WalkthroughScene />;
    case "ugc": return <UgcScene />;
    case "influencer": return <CreatorScene />;
  }
}
