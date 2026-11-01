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
      <div className="border-t border-line pt-12 sm:pt-16">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-sauce">Why not just ask an LLM?</p>
        <div className="mt-4 grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <h2 id="why-sauce-title" className="max-w-xl text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
            Same models.<br />A better <span className="font-serif font-normal italic sauce-text">starting point.</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            You could collect the interviews, build the persona prompts and assemble the context yourself. Sauce brings that work together, so you can spend less time setting up a chat and more time deciding what to do next.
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
