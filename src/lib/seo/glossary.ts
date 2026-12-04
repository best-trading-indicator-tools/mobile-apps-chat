import terms from '../../../content/glossary.json';

export type GlossaryTerm = {
  slug: string;
  term: string;
  /** Page title, led by the words people search ("Stripe Coupon", not "Coupon"). 60 characters at most. */
  seoTitle: string;
  /** The page's H1, a grammatical question that keeps the qualifier ("What is a Stripe coupon?"). */
  heading: string;
  short: string;
  formula?: string;
  example: string;
  why: string;
  pitfall: string;
  source?: { title: string; url: string };
  tools: string[];
  playbooks: string[];
  related: string[];
  guides: string[];
};

export const GLOSSARY: GlossaryTerm[] = [...(terms as GlossaryTerm[])].sort((a, b) => a.term.localeCompare(b.term));

export function getTerm(slug: string): GlossaryTerm | undefined {
  return GLOSSARY.find(term => term.slug === slug);
}

/** Short label without the parenthetical expansion, e.g. "MRR". */
export function termLabel(term: GlossaryTerm): string {
  return term.term.replace(/\s*\(.*\)$/, '');
}

/** The label as it reads mid-sentence: "payback period", but "MRR" and "App Store conversion rate" keep their capitals. */
export function termInSentence(term: GlossaryTerm): string {
  const label = termLabel(term);
  return /[A-Z]/.test(label.slice(1)) ? label : label.charAt(0).toLowerCase() + label.slice(1);
}
