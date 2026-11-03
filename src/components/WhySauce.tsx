const DIFFERENCES = [
  {
    title: "The research is already done.",
    body: "Founder personas draw on curated public posts, interviews and examples from their own products. You get a source library to inspect, not just a famous name in a prompt.",
    detail: "Public sources. Distinct perspectives.",
  },
  {
    title: "Your product comes with you.",
    body: "Save your SaaS description and website, or import your mobile app’s store listing. Add your goals and choose that product in any chat. Bring screenshots or a video when you want feedback on the actual experience.",
    detail: "Less re-explaining. More useful context.",
  },
  {
    title: "One question. A room of mentors.",
    body: "Find the right expertise for your problem, then invite other personas with @. They work from the same brief, so you can compare their takes in one place.",
    detail: "Growth, product, pricing. Together.",
  },
];

export function WhySauce() {
  return (
    <section id="why-sauce" aria-labelledby="why-sauce-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6">
      <div id="faq" className="scroll-mt-8 border-t border-line pt-12 sm:pt-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-sauce">FAQ</p>
        <h2 id="why-sauce-title" className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
          Why use GimmeTheSauce when I can ask ChatGPT, Claude, or Grok with web search?
        </h2>
        <div className="mt-6 max-w-3xl space-y-6 text-base leading-relaxed text-muted">
          <p>
            Because asking the same question doesn’t mean the assistant has the same sources. I scan founders’ tweets, interviews, and other material for each AI mentor, including sources those assistants can’t access through web search. So when you ask about a paywall or a creator campaign, the answer can draw on what that person actually tried, what happened, and the numbers they shared.
          </p>
          <ul className="list-disc space-y-5 pl-5 marker:text-sauce">
            <li>
              <strong className="text-text">“My creator ad gets installs, but almost nobody starts a trial. What should I change?”</strong>{" "}
              Show the same ad and onboarding recording to <strong>Julia Pintar’s</strong> and <strong>Vahe Baghdasaryan’s</strong> AI mentors. Ask Julia what the ad promises a viewer. Ask Vahe whether the trial screen delivers on that promise. That gives you a specific place to start testing.
            </li>
            <li>
              <strong className="text-text">“I have one week to ship. What can I cut and still charge for?”</strong>{" "}
              Ask <strong>Pieter Levels’</strong> AI mentor what he’d cut to get the app out by Friday. Then ask <strong>Marc Lou’s</strong> AI mentor which of those cuts would take away the reason to pay.
            </li>
          </ul>
          <p>
            You come to Sauce when you care <strong className="text-text">whose experience the answer draws on</strong>, including the parts you’d never find by typing their name into a prompt.
          </p>
        </div>
        <div className="mt-10 grid gap-8 sm:mt-12 md:grid-cols-3 md:gap-7">
          {DIFFERENCES.map((item, index) => (
            <div key={item.title} className="border-t border-line pt-5">
              <p className="font-mono text-xs text-dim">0{index + 1}</p>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
              <p className="mt-4 text-xs text-[#e5b096]">{item.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-9 border-t border-line pt-5 text-sm leading-relaxed text-muted">
          <span className="font-medium text-text">Still powered by the model you choose.</span>{" "}
          The advantage is what it has to work with: founder playbooks, your product and different perspectives. The goal is a useful decision, even when the answer is “keep this as it is.”
        </p>
      </div>
    </section>
  );
}
