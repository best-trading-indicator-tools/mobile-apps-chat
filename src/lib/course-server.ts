import 'server-only';
import { COURSE_STEPS, type CourseStep } from './course';
import { getPlaybook, playbookMentors } from './seo/playbooks';
import { mentorDecisions } from './seo/founder-profile';
import { FOUNDERS } from '@/data/founders.generated';
import { publicGrowthTools } from './growth-tools-server';
import type { GrowthTool } from './growth-tools';
import type { MentorDecision } from './seo/founder-profile';
import type { Founder } from './founders';
import { HOUSE_RULES, PAYWALL_HOUSE_RULES } from './roast/house-rules';
import { lessonNotes } from './course-lessons-server';
import { stepChapters } from './course-chapters';

export type StepLesson = { decisions: (MentorDecision & { founder: Founder })[]; mentors: Founder[] };

type Taught = MentorDecision & { founder: Founder };
let assigned: Map<string, Taught[]> | null = null;

/**
 * Hands each founder's sourced decision to at most one step: the first step, in course order,
 * whose topic matches the maker question. Within a step, the step playbook's mentors come first
 * and each mentor speaks once before anyone speaks twice.
 */
function assignDecisions(): Map<string, Taught[]> {
  if (assigned) return assigned;
  const all: Taught[] = FOUNDERS.flatMap(founder => mentorDecisions(founder.slug).map(d => ({ ...d, founder })));
  const used = new Set<Taught>();
  assigned = new Map();
  for (const step of COURSE_STEPS) {
    const playbook = getPlaybook(step.playbook);
    const rank = new Map((playbook ? playbookMentors(playbook) : []).map((f, i) => [f.slug, i]));
    const hits = all.filter(d => !used.has(d) && step.topic.test(d.question))
      .sort((a, b) => (rank.get(a.founder.slug) ?? 999) - (rank.get(b.founder.slug) ?? 999));
    const seen = new Set<string>();
    const first = hits.filter(d => !seen.has(d.founder.slug) && seen.add(d.founder.slug));
    const list = [...first, ...hits.filter(d => !first.includes(d))].slice(0, 6);
    list.forEach(d => used.add(d));
    assigned.set(step.id, list);
  }
  return assigned;
}

/** The sourced founder decisions that teach this step, and the mentors to ask about it. */
export function stepLesson(step: CourseStep, max = 4): StepLesson {
  const decisions = (assignDecisions().get(step.id) ?? []).slice(0, max);
  const playbook = getPlaybook(step.playbook);
  const mentors = [...new Map([...decisions.map(d => d.founder), ...(playbook ? playbookMentors(playbook) : [])].map(f => [f.slug, f])).values()];
  return { decisions, mentors };
}

/** Course steps whose lesson teaches one of this mentor's sourced decisions, in course order. */
export function stepsTaughtBy(slug: string): CourseStep[] {
  const taught = assignDecisions();
  return COURSE_STEPS.filter(step => (taught.get(step.id) ?? []).slice(0, 4).some(d => d.founder.slug === slug));
}

/** Released tools of a step, in the step's order. Unreleased tools are left out, never linked early. */
export function stepTools(step: CourseStep, today?: string): GrowthTool[] {
  const released = publicGrowthTools(today);
  return step.tools.map(slug => released.find(t => t.slug === slug)).filter((t): t is GrowthTool => !!t);
}

export function courseOutline(today?: string) {
  return COURSE_STEPS.map((step, i) => ({ id: step.id, n: i + 1, short: step.short, title: step.title, goal: step.goal, tools: stepTools(step, today).map(t => ({ slug: t.slug, name: t.name })) }));
}

/** David Attias's repeated live-roast rules for this step, each with how many sessions carry it and the latest session. */
export function stepHouseRules(step: CourseStep) {
  if (!step.house) return [];
  const rules = step.house.kind === 'app-store' ? HOUSE_RULES : PAYWALL_HOUSE_RULES;
  return step.house.ids.map(id => rules.find(r => r.id === id)).filter(r => r !== undefined)
    .map(r => ({ id: r.id, rule: r.rule, sessions: r.sessions, of: r.of, latest: r.sources.at(-1) }));
}

const ORIGIN = 'https://gimmethesauce.com';

/** The MCP twin of /course: the outline, or one step with its lesson, tools and checkpoint. Static data, no model call. */
export function courseTool(stepId?: string) {
  const outline = courseOutline().map(s => ({ step: s.n, id: s.id, title: s.title, goal: s.goal, url: `${ORIGIN}/course/${s.id}` }));
  const step = stepId ? COURSE_STEPS.find(s => s.id === stepId) : undefined;
  if (!step) return {
    course: 'From idea to revenue', url: `${ORIGIN}/course`, steps: outline,
    use: 'Find the first step the user has not done, or the one their question belongs to, and call again with its id. Progress is kept in the visitor’s browser on the website; hosts cannot read it.',
    certificate: { url: `${ORIGIN}/course/certificate`, how: 'On the website, passing the quiz of every chapter unlocks a certificate with the learner’s name, to post on LinkedIn or X, add to a LinkedIn profile or download as an image. It is issued from the website progress only: a host cannot issue one for chapters studied in chat.' },
  };
  const n = COURSE_STEPS.indexOf(step) + 1;
  const { decisions } = stepLesson(step);
  const chapters = stepChapters(step.id).map((c, k) => {
    const notes = lessonNotes(c);
    const num = (t: string) => t.replace(/\[([a-z0-9-]+)\]/g, (_, key: string) => `[${notes.find(x => x.key === key)?.n ?? ''}]`);
    return {
      chapter: k + 1, id: c.id, title: c.title, summary: c.summary, minutes: c.minutes, url: `${ORIGIN}/course/${step.id}/${c.id}`,
      intro: num(c.intro), sections: c.sections.map(x => ({ heading: x.h, text: x.p.map(num) })), takeaway: num(c.takeaway),
      quiz: c.quiz.map(q => ({ question: q.q, options: q.options, answer: q.options[q.answer], why: num(q.why) })),
      notes: notes.map(n => ({ n: n.n, source: n.label, detail: n.detail, url: n.internal ? ORIGIN + n.url : n.url })),
    };
  });
  return {
    step: n, of: COURSE_STEPS.length, id: step.id, title: step.title, url: `${ORIGIN}/course/${step.id}`,
    goal: step.goal, why: step.why, moves: step.moves, doneWhen: step.done,
    tools: stepTools(step).map(t => ({ name: t.name, url: `${ORIGIN}/tools/${t.slug}`, purpose: t.short })),
    pages: step.links.map(l => ({ title: l.label, url: ORIGIN + l.href, purpose: l.note })),
    chapters,
    moreDecisions: decisions.map(d => ({ mentor: d.founder.name, question: d.question, guidance: d.guidance, limit: d.answerBoundary, source: d.sourceTitle, sourceUrl: d.sourceUrl })),
    liveRoastRules: stepHouseRules(step).map(r => ({ rule: r.rule, sessions: `${r.sessions} of ${r.of}`, latestSession: r.latest?.url, note: 'One practitioner’s repeated judgment for new apps, not a measured lift.' })),
    growthIq: step.quiz ? `${ORIGIN}/growth-iq/${step.quiz}` : undefined,
    mentorDraft: step.prompt,
    next: COURSE_STEPS[n] ? { id: COURSE_STEPS[n].id, title: COURSE_STEPS[n].title } : undefined,
  };
}

const PAGE_ACTIONS: Record<string, string> = { '/ideas': 'Browse ideas with receipts', '/workspace': 'Open your workspace' };
export type StepAction = { href: string; label: string } | null;

/** The control behind each move: a released tool or a Sauce page. Unreleased tools leave the move without a button. */
export function stepActions(step: CourseStep, today?: string): StepAction[] {
  const released = publicGrowthTools(today);
  return step.moves.map((_, i) => {
    const a = step.actions[i];
    if (!a) return null;
    if (a.startsWith('/')) return { href: a, label: PAGE_ACTIONS[a] ?? 'Open' };
    const tool = released.find(t => t.slug === a);
    return tool ? { href: `/tools/${tool.slug}`, label: `Open ${tool.name}` } : null;
  });
}

/** Steps and chapter ids in order: what the browser needs to work out which chapter is open. */
export function courseMap() {
  return COURSE_STEPS.map((s, i) => ({ id: s.id, n: i + 1, short: s.short, title: s.title, chapters: stepChapters(s.id).map(c => ({ id: c.id, title: c.title })) }));
}
