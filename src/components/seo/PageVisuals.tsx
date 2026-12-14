import Link from '@/components/Link';
import type { CSSProperties } from 'react';
import type { Founder } from '@/lib/founders';
import { EVIDENCE_LABEL } from '@/lib/knowledge';
import { xPostReference, youtubeReference } from '@/lib/reply-visuals';
import { XPostCard } from '@/components/XPostCard';
import { YoutubeCard } from '@/components/YoutubeCard';
import { BlogCover } from '@/components/BlogCover';
import type { PlaybookVisual } from '@/lib/seo/playbook-visuals';
import s from './PageVisuals.module.css';

// Visuals for the reference pages (about, changelog, methodology, connect, debates, questions,
// playbooks, press). Each one carries the page's main idea and is drawn from the same data the
// page already uses. Motion runs once on load and is off under prefers-reduced-motion.

const delay = (i: number): CSSProperties => ({ '--d': `${i * 70}ms` } as CSSProperties);

/* eslint-disable @next/next/no-img-element -- avatars and art are small static files served from /public */
export function Portrait({ founder, size, className }: { founder: Founder; size: number; className?: string }) {
  return <img src={founder.avatar} alt={founder.name} width={size} height={size} loading="lazy" decoding="async" className={`${s.portrait} ${className ?? ''}`} style={{ width: size, height: size }} />;
}

/** About: the real faces behind the mentors, each linking to its chat and sources. */
export function MentorWall({ mentors, total }: { mentors: Founder[]; total: number }) {
  return <figure className={s.wallFigure}>
    <ul className={s.wall}>{mentors.map((m, i) => <li key={m.slug} className={s.wallItem} style={delay(i % 12)}>
      <Link href={'/chat/' + m.slug} className={s.wallLink} title={m.name}>
        <img src={m.avatar} alt={m.name} width={96} height={96} loading="lazy" decoding="async" />
      </Link>
    </li>)}</ul>
    <figcaption className={s.wallCaption}>
      <span><b>{total}</b> AI mentors, each built from one person’s public posts, interviews and reports.</span>
      <Link href="/directory" className={s.wallMore}>Browse all ↗</Link>
    </figcaption>
  </figure>;
}

const KIND_ORDER = ['Mentor', 'Product', 'Tool', 'Pages', 'Other'] as const;
const kindGroup = (kind: string) => (KIND_ORDER as readonly string[]).includes(kind) ? kind : 'Other';

/** Changelog: one column per day, one square per release, colored by kind. Real entries only. */
export function ReleaseChart({ entries, days = 35 }: { entries: { date: string; kind: string; title: string }[]; days?: number }) {
  if (!entries.length) return null;
  const last = new Date(entries.map(e => e.date).sort().at(-1)! + 'T12:00:00Z');
  const first = new Date(entries.map(e => e.date).sort()[0] + 'T12:00:00Z');
  const span = Math.min(days, Math.round((last.getTime() - first.getTime()) / 864e5) + 1);
  const columns = Array.from({ length: span }, (_, i) => {
    const d = new Date(last.getTime() - (span - 1 - i) * 864e5);
    const iso = d.toISOString().slice(0, 10);
    const items = entries.filter(e => e.date === iso).sort((a, b) => KIND_ORDER.indexOf(kindGroup(a.kind) as typeof KIND_ORDER[number]) - KIND_ORDER.indexOf(kindGroup(b.kind) as typeof KIND_ORDER[number]));
    return { iso, d, items };
  });
  const shown = columns.flatMap(c => c.items);
  const counts = KIND_ORDER.map(k => [k, shown.filter(e => kindGroup(e.kind) === k).length] as const).filter(([, n]) => n > 0);
  const max = Math.max(...columns.map(c => c.items.length), 1);
  const label = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return <figure className={s.chart} aria-labelledby="release-chart-caption">
    <div className={s.chartHead}>
      <p className={s.chartTotal}><b>{shown.length}</b> releases in {span} days</p>
      <ul className={s.legend} aria-hidden="true">{counts.map(([k, n]) => <li key={k}><i className={s['k' + k]} />{k === 'Pages' ? 'Pages' : k === 'Other' ? 'Trust, data & integrations' : k + 's'} <span>{n}</span></li>)}</ul>
    </div>
    <div className={s.bars} style={{ '--cols': span, '--rows': max } as CSSProperties} aria-hidden="true">
      {columns.map((c, ci) => <div key={c.iso} className={s.day} title={`${label(c.d)}: ${c.items.length ? c.items.map(e => e.title).join(' · ') : 'no release'}`}>
        <div className={s.stack}>{c.items.map((e, i) => <i key={e.title} className={s['k' + kindGroup(e.kind)]} style={delay(ci + i)} />)}</div>
        {(ci === 0 || ci === span - 1 || (span - 1 - ci) % 7 === 0) && <span className={s.dayLabel}>{label(c.d)}</span>}
      </div>)}
    </div>
    <figcaption id="release-chart-caption" className="sr-only">{shown.length} releases between {label(columns[0].d)} and {label(last)}: {counts.map(([k, n]) => `${n} ${k.toLowerCase()}`).join(', ')}.</figcaption>
  </figure>;
}

const ArrowRight = () => <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** Methodology: public sources are labeled, and only three labels can inform answers. Mirrors hasKnowledge() in lib/knowledge. */
export function EvidencePipeline() {
  const pass = (['verified', 'captured', 'curated'] as const).map(k => EVIDENCE_LABEL[k]);
  const hold = (['secondary', 'reference'] as const).map(k => EVIDENCE_LABEL[k]);
  return <figure className={s.pipe} aria-labelledby="pipeline-caption">
    <div className={s.pipeRow}>
      <div className={s.stage} style={delay(0)}>
        <span className={s.stageNum}>1 · Find</span>
        <span className={s.stageTitle}>Public material</span>
        <ul className={s.sourceChips}>{['Posts', 'Interviews', 'Talks', 'Articles', 'Reports'].map(x => <li key={x}>{x}</li>)}</ul>
        <p className={s.stageNote}><span className={s.no}>✕</span> Private messages, leaks, paid courses</p>
      </div>
      <span className={s.arrow} aria-hidden="true"><ArrowRight /></span>
      <div className={s.stage} style={delay(3)}>
        <span className={s.stageNum}>2 · Label</span>
        <span className={s.stageTitle}>Checked against the original</span>
        <div className={s.gate}>
          <div className={s.bucketPass}>
            <span className={s.bucketHead}>Can inform answers</span>
            <ul>{pass.map((x, i) => <li key={x} style={delay(5 + i)}>{x}</li>)}</ul>
          </div>
          <div className={s.bucketHold}>
            <span className={s.bucketHead}>Context only, never fact</span>
            <ul>{hold.map((x, i) => <li key={x} style={delay(8 + i)}>{x}</li>)}</ul>
          </div>
        </div>
      </div>
      <span className={s.arrow} aria-hidden="true"><ArrowRight /></span>
      <div className={s.stage} style={delay(6)}>
        <span className={s.stageNum}>3 · Answer</span>
        <span className={s.stageTitle}>Decision, source and limit</span>
        <div className={s.decision}>
          <span className={s.decisionQ}>A maker’s decision</span>
          <span className={s.decisionLine}>Guidance the source supports</span>
          <span className={s.decisionLimit}>Limit: what an answer may not claim</span>
        </div>
        <ul className={s.channels}>{['Website', 'Voice calls', 'MCP', 'Agent Skill'].map(x => <li key={x}>{x}</li>)}</ul>
      </div>
    </div>
    <p className={s.loop}><span className={s.loopLine} aria-hidden="true" />New material re-enters step 1: mentor research weekly, revenue figures monthly</p>
    <figcaption id="pipeline-caption" className="sr-only">Mentors are built from public posts, interviews, talks, articles and reports, never private messages, leaks or paid courses. Each source is labeled. {pass.join(', ')} can inform answers; {hold.join(' and ')} are context only. Each decision carries its source and a limit, and the same guidance reaches the website, voice calls, MCP and the Agent Skill. Research is refreshed weekly and revenue monthly.</figcaption>
  </figure>;
}

/** Connect pages: what happens when an assistant uses the Sauce MCP server. */
export function McpFlow({ client, example, tools }: { client: string; example: string; tools: string[] }) {
  return <figure className={s.mcp} aria-labelledby="mcp-flow-caption">
    <div className={s.mcpRow}>
      <div className={s.mcpNode} style={delay(0)}>
        <span className={s.stageNum}>1 · {client}</span>
        <span className={s.stageTitle}>You ask as usual</span>
        <p className={s.bubble}>{example}</p>
      </div>
      <div className={s.mcpWire} aria-hidden="true">
        <div className={s.mcpLine}><span className={s.mcpPacket} /></div>
        <span className={s.mcpWireLabel}>Short public topic</span>
      </div>
      <div className={`${s.mcpNode} ${s.mcpSauce}`} style={delay(3)}>
        <span className={s.stageNum}>2 · Sauce MCP</span>
        <span className={s.stageTitle}>Returns sourced research</span>
        <ul className={s.toolList}>{tools.map(t => <li key={t}>{t}</li>)}</ul>
        <ul className={s.mcpFacts}><li><span className={s.no}>✕</span> No account or API key</li><li><span className={s.no}>✕</span> No model call on Sauce’s side</li></ul>
      </div>
      <div className={s.mcpWire} aria-hidden="true">
        <div className={s.mcpLine}><span className={`${s.mcpPacket} ${s.mcpPacketBack}`} /></div>
        <span className={s.mcpWireLabel}>Research and source links</span>
      </div>
      <div className={s.mcpNode} style={delay(6)}>
        <span className={s.stageNum}>3 · {client}’s model</span>
        <span className={s.stageTitle}>Writes the answer</span>
        <div className={s.answerLines} aria-hidden="true"><i /><i /><i /></div>
        <p className={s.stageNote}>With its own model and usage limits, citing the sources.</p>
      </div>
    </div>
    <figcaption id="mcp-flow-caption" className="sr-only">You ask {client} a question. It calls a Sauce MCP tool such as {tools.join(', ')} with a short public topic. Sauce needs no account or API key and makes no model call; it returns the mentor’s approach, research notes and source links. {client}’s own model writes the answer.</figcaption>
  </figure>;
}

/** Questions: the mentor's photo beside the short answer, so the page reads as one person's sourced view. */
export function PortraitAnswer({ founder, children }: { founder: Founder; children: React.ReactNode }) {
  return <div className={s.answer}>
    <Link href={'/chat/' + founder.slug} aria-label={`${founder.name}: profile and sources`}><Portrait founder={founder} size={112} className={s.answerPhoto} /></Link>
    <div className="min-w-0">{children}</div>
  </div>;
}

/** The source itself, when it is a YouTube video or an X post: the same players the chat uses. */
export function SourceMedia({ url, title }: { url: string; title: string }) {
  const kind = youtubeReference(url) ? 'video' : xPostReference(url) ? 'post' : null;
  if (!kind) return null;
  return <section aria-label="Source" className={s.watch}>
    <span className={s.watchLabel}>{kind === 'video' ? 'Watch the source' : 'Read the source post'}</span>
    {kind === 'video' ? <YoutubeCard url={url} label={title} /> : <XPostCard url={url} label={title} />}
  </section>;
}

/** Debates: the two people whose public sources disagree, face to face. */
export function FaceOff({ left, right, question }: { left: Founder; right: Founder; question: string }) {
  return <figure className={s.face} aria-label={`${left.name} and ${right.name} on: ${question}`}>
    <div className={s.faceRow}>
      <Link href={'/chat/' + left.slug} className={`${s.faceSide} ${s.faceLeft}`}>
        <Portrait founder={left} size={132} className={s.facePhoto} />
        <span className={s.faceName}>{left.name}</span>
        <span className={s.faceHead}>{left.headline}</span>
      </Link>
      <span className={s.vs} aria-hidden="true">vs</span>
      <Link href={'/chat/' + right.slug} className={`${s.faceSide} ${s.faceRight}`}>
        <Portrait founder={right} size={132} className={s.facePhoto} />
        <span className={s.faceName}>{right.name}</span>
        <span className={s.faceHead}>{right.headline}</span>
      </Link>
    </div>
    <figcaption className={s.faceQ}>{question}</figcaption>
  </figure>;
}

/** Playbooks: the panel of mentors whose documented work matches this playbook. */
export function MentorPanel({ mentors, topic, decisions }: { mentors: Founder[]; topic: string; decisions: number }) {
  const shown = mentors.slice(0, 8);
  if (!shown.length) return null;
  return <figure className={s.panel}>
    <ul className={s.panelFaces}>{shown.map((m, i) => <li key={m.slug} style={{ ...delay(i), zIndex: shown.length - i }}>
      <Link href={'/chat/' + m.slug} title={m.name}><Portrait founder={m} size={84} /></Link>
    </li>)}</ul>
    <figcaption className={s.panelCaption}>
      <span className={s.panelNames}>{shown.slice(0, 3).map(m => m.name).join(', ')}{mentors.length > 3 ? ` and ${mentors.length - 3} more` : ''}</span>
      <span className={s.panelSub}>{mentors.length} {mentors.length === 1 ? 'mentor' : 'mentors'} with public {topic} material{decisions ? ` · ${decisions} sourced ${decisions === 1 ? 'decision' : 'decisions'} below` : ''}</span>
    </figcaption>
  </figure>;
}

const BASIS: Record<string, string> = { observed: 'Measured data', 'self-reported': 'Founder-reported', 'product-example': 'Real product', reference: 'Reference', conceptual: 'Framework', illustrative: 'Illustration' };

/**
 * Playbooks: a figure saved from a public source (chart, product screen, framework), shown with what it
 * is, who published it and a link to the original. Clicking the image opens it full size.
 */
export function SourceFigure({ visual, lead }: { visual: PlaybookVisual; lead?: boolean }) {
  return <figure className={lead ? s.figLead : s.fig}>
    <a href={visual.src} target="_blank" className={s.figFrame} aria-label={`Open full size: ${visual.title}`}>
      <img src={visual.src} alt={visual.title} width={visual.width} height={visual.height} loading={lead ? 'eager' : 'lazy'} decoding="async" />
    </a>
    <figcaption className={s.figCaption}>
      {visual.basis && BASIS[visual.basis] && <span className={s.figBasis}>{BASIS[visual.basis]}</span>}
      <span className={s.figText}>{visual.caption}</span>
      <a href={visual.sourceUrl} rel="nofollow noopener" target="_blank" className={s.figCredit}>{visual.credit || 'Source'} ↗</a>
    </figcaption>
  </figure>;
}

export function FigurePair({ visuals }: { visuals: PlaybookVisual[] }) {
  if (!visuals.length) return null;
  return <div className={visuals.length > 1 ? s.figPair : s.figSingle}>{visuals.map(v => <SourceFigure key={v.id} visual={v} />)}</div>;
}

/** Playbooks: the related guides with their cover art instead of a bare link list. */
export function GuideCards({ guides }: { guides: { slug: string; title: string; summary?: string; image?: { src: string; small: string; width: number; height: number }; imageAlt?: string }[] }) {
  if (!guides.length) return null;
  return <ul className={s.guideCards}>{guides.map(g => <li key={g.slug}>
    <Link href={'/blog/' + g.slug} className={s.guideCard}>
      {g.image && <BlogCover image={g.image} alt={g.imageAlt ?? ''} card />}
      <span className={s.guideTitle}>{g.title}</span>
    </Link>
  </li>)}</ul>;
}

/** Tool cards with each calculator's own art, for pages that link released tools. */
export function ToolArtCards({ tools }: { tools: { slug: string; name: string; short: string }[] }) {
  if (!tools.length) return null;
  return <ul className={s.toolCards}>{tools.map(t => <li key={t.slug}>
    <Link href={'/tools/' + t.slug} className={s.toolCard}>
      <img src={`/tool-art/${t.slug}.png`} alt="" width={1200} height={750} loading="lazy" decoding="async" />
      <span className={s.toolName}>{t.name} ↗</span>
      <span className={s.toolShort}>{t.short}</span>
    </Link>
  </li>)}</ul>;
}

/** Press: the actual files, previewed at their real aspect ratios. */
export function AssetPreviews({ assets }: { assets: { href: string; label: string; kind: 'logo' | 'icon' | 'social' | 'alt' }[] }) {
  return <ul className={s.assets}>{assets.map(a => <li key={a.href} className={s['asset_' + a.kind]}>
    <a href={a.href} download className={s.assetCard}>
      <span className={s.assetFrame}><img src={a.href} alt={a.label} loading="lazy" decoding="async" /></span>
      <span className={s.assetLabel}>{a.label} <span aria-hidden="true">↓</span></span>
    </a>
  </li>)}</ul>;
}
/* eslint-enable @next/next/no-img-element */
