import Link from "next/link";
import { Avatar } from "./Avatar";
import { LandingMotion } from "./LandingMotion";
import { PERSONA_ROSTER } from "@/lib/founders";
import styles from "./LandingFeatures.module.css";

export function WhySauce() {
  const mentors = ["marc-louvion", "julia-pintar", "pieter-levels"]
    .map(slug => PERSONA_ROSTER.find(persona => persona.slug === slug))
    .filter(persona => persona !== undefined);
  return (
    <section id="why-sauce" aria-labelledby="why-sauce-title" className={`relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6 ${styles.section}`}>
      <div id="faq" className="scroll-mt-8 border-t border-line pt-12 sm:pt-16">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>The ingredients make the difference</p>
            <h2 id="why-sauce-title" className={styles.heading}>Better context.<br /><span className={styles.serif}>Sharper advice.</span></h2>
          </div>
          <div className={styles.headingAside}>
            <p>Founder playbooks. Your product. A few different perspectives. Give your next decision more to work with.</p>
            <Link href="/start" className={styles.textLink}>Find my mentors <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <div className={styles.ingredientGrid}>
          <article className={`${styles.ingredient} ${styles.peach}`}>
            <LandingMotion className={styles.ingredientScene}>
              <div className={styles.sceneOverline}><span>01 / THE RESEARCH</span><span aria-hidden="true">↗</span></div>
              <div className={styles.sourceStack} aria-hidden="true">
                <div className={`${styles.sourceSlip} ${styles.slipBack}`}><span>↗ PUBLIC POSTS</span><b>What they shared.</b></div>
                <div className={`${styles.sourceSlip} ${styles.slipMiddle}`}><span>↗ INTERVIEWS</span><b>How they built it.</b></div>
                <div className={`${styles.sourceSlip} ${styles.slipFront}`}><span>↗ PRODUCT EXAMPLES</span><b>Go to the source<span className={styles.sourceDot}>.</span></b><div className={styles.sourceLines}><i /><i /></div><span className={styles.sourceTag}>Curated. Inspectable.</span></div>
              </div>
              <span className={styles.sceneCaption}>From public experience to useful context</span>
            </LandingMotion>
            <div className={styles.ingredientCopy}>
              <h3>The research is already done.</h3>
              <p>Curated public posts, interviews and product examples behind each founder persona. A source library you can actually inspect.</p>
              <span className={styles.featureTag}>Public sources. Distinct perspectives.</span>
            </div>
          </article>
          <article className={`${styles.ingredient} ${styles.lilac}`}>
            <LandingMotion className={styles.ingredientScene}>
              <div className={styles.sceneOverline}><span>02 / YOUR CONTEXT</span><span aria-hidden="true">↗</span></div>
              <div className={styles.contextDemo} aria-hidden="true">
                <div className={styles.productCard}>
                  <span className={styles.productIcon}>✳</span>
                  <div><b>Your next big thing</b><span>Product brief · Saved</span></div>
                  <span className={styles.check}>✓</span>
                </div>
                <div className={styles.contextConnector}><span /></div>
                <div className={styles.contextChips}><span>My audience</span><span>My goals</span><span>My product</span></div>
                <div className={styles.contextChat}><span>↳</span> Ready for the next conversation <b>✓</b></div>
              </div>
              <span className={styles.sceneCaption}>Your brief, ready to bring into any chat</span>
            </LandingMotion>
            <div className={styles.ingredientCopy}>
              <h3>Your product comes with you.</h3>
              <p>Save your SaaS brief or import your app’s store listing. Add your goals, then choose that product in any chat.</p>
              <span className={styles.featureTag}>Less re-explaining. More useful context.</span>
            </div>
          </article>
          <article className={`${styles.ingredient} ${styles.mint}`}>
            <LandingMotion className={styles.ingredientScene}>
              <div className={styles.sceneOverline}><span>03 / THE PERSPECTIVES</span><span aria-hidden="true">↗</span></div>
              <div className={styles.mentorDemo}>
                <div className={styles.questionBubble}>What should I focus on next?</div>
                <div className={styles.mentorRow}>{mentors.map((mentor, i) => <div key={mentor.slug} className={styles.mentorSeat}>
                  <Avatar src={mentor.avatar} name={`${mentor.name} AI persona`} size={48} />
                  <span>{["Product", "Growth", "Shipping"][i]}</span>
                </div>)}</div>
                <div className={styles.invitePill}><span>@</span> One brief. Different takes.</div>
              </div>
              <span className={styles.sceneCaption}>Illustration · Researched AI personas</span>
            </LandingMotion>
            <div className={styles.ingredientCopy}>
              <h3>A room of mentors.</h3>
              <p>Invite other personas with @. Compare their takes on the same brief, with every perspective in one conversation.</p>
              <span className={styles.featureTag}>Growth, product, pricing. Together.</span>
            </div>
          </article>
        </div>
        <details className={styles.details}>
          <summary>Why use Sauce alongside ChatGPT, Claude or Grok?<span aria-hidden="true">+</span></summary>
          <div className={styles.faqBody}>
            <p>Asking the same question doesn’t mean the assistant has the same sources. Each AI mentor draws on curated founder posts, interviews and product examples, including material that may not be available through web search. You can inspect the source library behind the persona.</p>
            <p><strong>“My creator ad gets installs, but almost nobody starts a trial.”</strong> Show the ad and onboarding to Julia Pintar’s and Vahe Baghdasaryan’s AI mentors. Ask Julia what the ad promises and Vahe whether the trial screen delivers on it.</p>
            <p><strong>“I have one week to ship. What can I cut and still charge for?”</strong> Ask Pieter Levels’ AI mentor what to cut, then Marc Lou’s AI mentor which cuts would remove the reason to pay.</p>
          </div>
        </details>
        <p className={styles.modelNote}><span aria-hidden="true">✳</span><span><strong>Still powered by the model you choose.</strong> Better context for a useful decision — including “keep this as it is.”</span></p>
      </div>
    </section>
  );
}
