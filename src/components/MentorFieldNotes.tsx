import Link from 'next/link';
import type { FieldNote } from '@/lib/blog-navigation';

export function MentorFieldNotes({ guides }: { guides: FieldNote[] }) {
  if (!guides.length) return null;
  return <nav aria-label="Related maker guides" className="mt-7 w-full rounded-2xl border border-line bg-panel p-4 text-left">
    <h2 className="text-sm font-semibold text-text">Bring a concrete problem</h2>
    <p className="mt-1 text-xs text-dim">Worked examples from GimmeTheSauce editorial</p>
    <ul className="mt-3 space-y-3">{guides.map(guide => <li key={guide.url}>
      <Link href={guide.url.replace('https://gimmethesauce.com', '')} className="text-sm text-sauce underline underline-offset-4">{guide.title}</Link>
      <p className="mt-1 text-xs leading-5 text-muted">{guide.decision}</p>
    </li>)}</ul>
  </nav>;
}
