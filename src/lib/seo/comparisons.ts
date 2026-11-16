import data from '../../../content/comparisons.json';

export type Comparison = {
  slug: string;
  name: string;
  url: string;
  checked: string;
  category: string;
  title: string;
  description: string;
  summary: string;
  rows: { aspect: string; sauce: string; them: string }[];
  chooseThem: string[];
  chooseSauce: string[];
};

export const COMPARISONS = data as Comparison[];

export function getComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find(item => item.slug === slug);
}
