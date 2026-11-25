import type { Founder } from './founders';

// Public examples shared by the landing page, welcome tour and chat starters.
// These are review scopes, not claims about what an individual founder has said.
export const UPLOAD_EXAMPLES = [
  { id: "app", title: "App & SaaS screenshots", description: "Clarity, layout, navigation and what to improve on each screen.", prompt: "Review my product screenshots: what should I keep or change to make the experience easier to use?", slug: "marc-louvion" },
  { id: "aso", title: "ASO & store listings", description: "Store screenshots, listing copy and preview videos: is the value clear?", prompt: "Review my App Store or Google Play listing assets: what should I keep or change in the message and screenshot sequence?", slug: "adam-lyttle" },
  { id: "onboarding", title: "Onboarding screenshots & videos", description: "Screenshots in order or a screen recording of the sequence: review flow, copy, friction, permissions and the path to first value or purchase.", prompt: "Review my onboarding screenshots in order or the attached screen recording of the sequence. What should I keep or change in the flow, copy, permission timing and path to first value or purchase?", slug: "adapty" },
  { id: "walkthrough", title: "Product walkthrough videos", description: "Feature demos, product value and how easy the visible journey is to follow.", prompt: "Review my product walkthrough: is the product value and navigation clear? What should I keep or change?", slug: "pieter-levels" },
  { id: "ugc", title: "Marketing & UGC videos", description: "Hook, story, product moment, visible lighting, framing and CTA.", prompt: "Review my marketing / UGC video: what should I keep or change in the hook, content, lighting and framing?", slug: "julia-pintar" },
  { id: "influencer", title: "Influencer videos", description: "Creator–product fit, believable integration, message and call to action.", prompt: "Review my influencer video: does the product integration feel natural, and what should I keep or change?", slug: "julia-pintar" },
] as const;

type UploadQuestion = { question: string; formats: string; prompt: string };

// These are suggested review questions, not statements attributed to the real founders.
export function personaUploadQuestions(founder: Pick<Founder, 'specialty' | 'tags'>): UploadQuestion[] {
  const specialty = founder.specialty;
  const tags = founder.tags.join(' ');
  const primary = specialty === 'app-review'
    ? { question: 'Do my paywalls, trial promises or payment-exit flow create review risks?', formats: 'Screenshots or a video, including closing or cancelling payment' }
    : specialty === 'compliance'
      ? { question: 'Would the App Store or Google Play reject this paywall, and what should I change?', formats: 'Paywall screenshots, a screen recording or the rejection notice' }
    : specialty === 'subscriptions'
      ? { question: 'Are my subscription prices and trial terms clear, and what should I test?', formats: 'Subscription screenshots or an onboarding video' }
    : specialty === 'paywalls'
      ? { question: 'What should I keep or test on this paywall?', formats: 'Paywall screenshots or a screen recording' }
      : specialty === 'search'
        ? { question: 'Does my landing page match what people are searching for?', formats: 'Page screenshots or a product demo video' }
        : specialty === 'x-growth'
          ? { question: 'Would this hook give people on X a reason to stop?', formats: 'X post/profile screenshots or an X video' }
          : specialty === 'launch'
            ? { question: 'Does my launch make the product worth trying?', formats: 'Launch video or product screenshots' }
            : specialty === 'ugc' || /ugc|creator|influencer|creative/i.test(tags)
              ? { question: 'What should I keep or change in this UGC video?', formats: 'Marketing video or creative screenshots' }
              : { question: 'Is the value of my product clear from these screens?', formats: 'App or SaaS screenshots, or a walkthrough video' };
  const onboarding = specialty === 'app-review' ? 'Where does my onboarding create permission or consent risks?'
    : specialty === 'compliance' ? 'Which of my onboarding screens have the shapes stores have rejected?'
    : specialty === 'paywalls' || /paywall|pricing|monetization/i.test(tags) ? 'Does my onboarding build enough value before the paywall?'
    : specialty === 'ugc' || /ugc|creator|influencer|creative/i.test(tags) ? 'Does my onboarding deliver what my ad promises?'
    : specialty === 'search' ? 'Does my onboarding deliver the promise on my landing page?'
    : specialty === 'x-growth' ? 'Does my onboarding deliver what my X posts promise?'
    : specialty === 'launch' ? 'Does my onboarding deliver the experience shown in my launch?'
    : /retention|research|customer/i.test(tags) ? 'Which onboarding step might delay the first useful result?'
    : 'Where could I simplify my onboarding and make its value clearer?';
  return [
    { ...primary, prompt: `${primary.question} Review the attached material and tell me what to keep, what to change and why.` },
    { question: onboarding, formats: 'Onboarding screenshots in order or a video of the sequence', prompt: `${onboarding} Review my attached onboarding screenshots in order or the screen recording of the sequence. Tell me what to keep, what to change and why.` },
  ];
}
