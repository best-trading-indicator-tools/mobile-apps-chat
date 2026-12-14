import Link from '@/components/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { connection } from 'next/server';
import './tools.css';

export const metadata: Metadata = { title: 'Free growth tools for app & SaaS makers', description: 'Free tools for app and SaaS makers: roast your App Store page, paywall, onboarding or video hook, then run the numbers on views, ads, creators, pricing and retention.', alternates: { canonical: '/tools' } };
export const instant=false;
export default async function ToolsPage() {
  await connection();
  return <main className="tools-directory">
    <section className="tools-intro"><div><p className="tools-eyebrow">The maker’s workbench</p><h1>Make your next move<br /><em>make sense.</em></h1><p>Before you buy the views or scale the ads, run the numbers.</p></div><div className="tools-intro-note"><span aria-hidden="true">↗</span><p>Free to use.<br />Your numbers stay in your browser.</p></div></section>
    <div className="tools-grid">{publicGrowthTools().map((tool, i) => <Link href={'/tools/'+tool.slug} key={tool.slug} className={`tool-preview tool-preview-${tool.accent}`}>
      <div className="tool-preview-art"><Image src={tool.image} alt={tool.alt} width={960} height={600} unoptimized priority={i === 0} /><span className="tool-preview-caption">Illustrative preview</span><span className="tool-preview-open" aria-hidden="true">↗</span></div>
      <div className="tool-preview-copy"><p className="tools-eyebrow">{tool.eyebrow}</p><h2>{tool.name}</h2><p>{tool.description}</p><span className="tool-preview-link">Run the numbers <span aria-hidden="true">↗</span></span></div>
    </Link>)}</div>
    <section className="tools-next"><span className="tools-next-mark" aria-hidden="true">?</span><div><h2>The calculation is the beginning.</h2><p>Each tool can turn your scenario into an editable draft for a relevant AI mentor. Work out what to test next.</p></div><Link href="/start">Find your mentors ↗</Link></section>
  </main>;
}
