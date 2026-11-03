// Editorial order for the app-builder / indie-hacker audience, curated Oct 29, 2026.
// Based on public visibility and the existing research packs, not revenue or a live
// follower-count score. Adapty and the SEO specialist are placed separately below.
export const RECOGNITION_ORDER = [
  "pieter-levels",
  "nikita-bier",
  "marc-louvion",
  "jon-yongfook",
  "tibo-maker",
  "roy-lee",
  "david-park",
  "zach-yadegari",
  "blake-anderson",
  "jake-castillo",
  "matt-moss",
  "sarah-perl",
  "jake-mor",
  "vahe-baghdasaryan",
  "hunter-isaacson",
  "josh-mohrer",
  "adam-lyttle",
  "nevo-david",
  "robby-frank",
  "joseph-choi",
  "dawson-gibbs",
  "alexxgrowth",
  "karol-zdebel",
  "mauro-botanes",
  "jacob-rodri",
  "david-attias",
  "jack-friks",
  "mau-baron",
  "alex-slater",
  "connor-mclaren",
  "matt-epstein",
  "matt-gittleson",
  "jake-motyl",
  "oliver-brocato",
  "shamus-madan",
  "david-im",
  "rob-hallam",
  // Specialty placement in founders.ts keeps subscription experts at the end.
  "adapty-subscriptions",
  "jesse-venticinque",
  "guillem-ros",
  "ernesto-lopez",
  "nicole",
  "aaron-paul",
  "jay-raavi",
  "max-hirsch",
  "george-lampropoulos",
  "lino-leighton",
  "julia-pintar",
  "alex-vech",
  "henry-langmack",
  "lucas-carry",
  "michael-que",
  "yves-benchimol",
  "anada-lakra",
  "luke-martin-fuller",
  "patrick-stuart-constant",
];

const recognitionRank = new Map(RECOGNITION_ORDER.map((slug, index) => [slug, index]));

export function compareRecognition(a: { slug: string }, b: { slug: string }): number {
  // Unlisted additions remain visible after the curated entries.
  return (recognitionRank.get(a.slug) ?? RECOGNITION_ORDER.length)
    - (recognitionRank.get(b.slug) ?? RECOGNITION_ORDER.length);
}
