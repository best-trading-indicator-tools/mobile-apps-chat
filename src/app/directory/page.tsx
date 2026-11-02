import Link from 'next/link';
import { PERSONA_ROSTER } from '@/lib/founders';
import { discoveryPersona } from '@/lib/persona-discovery';

export const metadata = { title: 'Mentor directory and research connector' };

export default function DirectoryGuide() {
  return <>
    <h1>GimmeTheSauce founder research</h1>
    <p>Bring public founder research into your assistant. Find a maker by product or specialty, then look up what they published about a decision you face. Results include source links, summaries and dates so you can judge how closely each example fits.</p>
    <p><a href="#mentors">Browse the mentor directory</a></p>
    <h2>Connect</h2>
    <p>Add <code className="break-all">https://gimmethesauce.com/mcp/directory</code> as a remote MCP server in your assistant. Select HTTP streaming and no authentication. No Sauce account or provider key is required.</p>
    <p>Building an integration? <a href="/api/integrations">View the public API catalog (JSON)</a>.</p>
    <h2>Try a question</h2>
    <ul className="list-disc space-y-2 pl-6">
      <li>Who built DataFast, and what has he published about finding first customers?</li>
      <li>Find Pieter Levels’ sources on validating a small product before automating it.</li>
      <li>Which Cal AI sources discuss creator marketing?</li>
    </ul>
    <p>The connector returns research from its library. Your assistant writes the answer. The founders quoted or discussed are sources, and a generated recommendation represents the assistant’s interpretation.</p>
    <h2 id="mentors">Mentor directory</h2>
    <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{PERSONA_ROSTER.map(mentor =>
      <li key={mentor.slug}><Link href={`/chat/${mentor.slug}`}>{mentor.name}</Link><span className="block text-sm">{discoveryPersona(mentor).bestFor}</span></li>
    )}</ul>
  </>;
}
