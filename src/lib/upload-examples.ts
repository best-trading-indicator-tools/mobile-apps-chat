// Public examples shared by the landing page, welcome tour and chat starters.
// These are review scopes, not claims about what an individual founder has said.
export const UPLOAD_EXAMPLES = [
  { id: "app", title: "App screenshots", description: "Clarity, layout, navigation and what to improve on each screen.", prompt: "Review my app screenshots: what should I keep or change to make the app easier to use?", slug: "marc-louvion" },
  { id: "aso", title: "ASO & store listings", description: "Store screenshots, listing copy and preview videos: is the value clear?", prompt: "Review my App Store or Google Play listing assets: what should I keep or change in the message and screenshot sequence?", slug: "adam-lyttle" },
  { id: "onboarding", title: "Onboarding videos", description: "First-use flow, confusing steps, permissions and the path to the paywall.", prompt: "Review my onboarding recording: where is the flow unclear, and what should I keep or change?", slug: "adapty" },
  { id: "walkthrough", title: "App walkthrough videos", description: "Feature demos, product value and how easy the visible journey is to follow.", prompt: "Review my app walkthrough: is the product value and navigation clear? What should I keep or change?", slug: "pieter-levels" },
  { id: "ugc", title: "Marketing & UGC videos", description: "Hook, story, product moment, visible lighting, framing and CTA.", prompt: "Review my marketing / UGC video: what should I keep or change in the hook, content, lighting and framing?", slug: "julia-pintar" },
  { id: "influencer", title: "Influencer videos", description: "Creator–product fit, believable integration, message and call to action.", prompt: "Review my influencer video: does the product integration feel natural, and what should I keep or change?", slug: "julia-pintar" },
] as const;
