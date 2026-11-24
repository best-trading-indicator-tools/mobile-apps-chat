import type { Founder } from "./founders";
import type { HistoryMessage } from "./chat-history";

type FollowupMessage = Pick<HistoryMessage, "role" | "content" | "personaSlug" | "replyStatus">;
type FollowupMentor = Pick<Founder, "slug" | "name" | "tags">;
const OPEN = "<followups>";

function questionKey(text: string) {
  return text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Sauce never coaches restriction evasion, so a suggested next question must not invite it either.
const EVASION = /\b(?:vpns?|proxy|proxies)\b.{0,60}\b(?:force|fake|spoof|target\w*|look like|appear|pretend|bypass|get around|avoid|hide)\b|\b(?:use|set up|get|buy|which|best)\b.{0,25}\b(?:vpns?|proxy|proxies)\b|\b(?:remove|strip|hide|get rid of)\b.{0,25}\bai(?:.generated)? (?:label|tag|watermark)|\b(?:buy|purchase|bulk.create)\b.{0,20}\b(?:accounts?|apple ids?)\b|\b(?:get around|evade|bypass)\b.{0,25}\b(?:ban|shadowban|detection)\b/i;

export function splitReply(raw: string): { text: string; followups: string[] } {
  const opening = /<followups\s*>/i.exec(raw);
  if (!opening) {
    const partial = raw.lastIndexOf("<");
    const tail = partial === -1 ? "" : raw.slice(partial).toLowerCase();
    return { text: tail && OPEN.startsWith(tail) ? raw.slice(0, partial) : raw, followups: [] };
  }
  const inner = raw.slice(opening.index + opening[0].length).replace(/<\/followups\s*>[\s\S]*$/i, "");
  const seen = new Set<string>();
  const followups = inner.split(/\|\||[\r\n]+/).map(q => q.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, "").replace(/^["“]|["”]$/g, ""))
    .filter(q => {
      const key = questionKey(q);
      if (q.length < 5 || q.length > 159 || /[<>]/.test(q) || seen.has(key) || EVASION.test(q)) return false;
      seen.add(key); return true;
    }).slice(0, 3);
  return { text: raw.slice(0, opening.index).trimEnd(), followups };
}

const TOPICS = [
  { context: /apple|app review|app.?store|developer|storekit|paid apps agreement/i, match: /(?:account|membership|developer).*(?:terminat|suspend)|(?:terminat|suspend).*(?:account|membership|developer)|(?:developer|membership).*\bban|\bban\w*.*(?:developer|membership)|reinstat|withheld (?:proceeds|payments|funds)|pending termination/i, questions: [
    "How do I tell whether this is pending termination or a final decision?", "What evidence should I include in a reinstatement request?", "How do I ask Apple about my unpaid proceeds?",
    "Can you help me interpret the cited clauses in my notice?", "How should I document the fixes and prevent recurrence?", "Which official channel applies to my account’s current status?",
  ] },
  { match: /creator.*(?:audience|fit|hir|vet|trial)|(?:audience|hir|vet).*creator|influencer.*(?:fit|hir|vet)|paid trial/i, questions: [
    "What should I look for in a creator’s comments?", "How would you score a paid creator trial?", "Which warning signs should rule a creator out?",
    "What should I ask a creator before hiring them?", "How can I validate audience fit with a small budget?", "How do I distinguish strong delivery from follower reach?",
  ] },
  { match: /retainer|usage rights|creator (?:pay|deal)|influencer (?:deal|rate)|compensation|pay creators/i, questions: [
    "Which terms matter most in my first creator deal?", "How should I separate production fees from usage rights?", "What would make performance-based pay a bad fit?",
    "How should I handle revisions and missed deliverables?", "What evidence would justify renewing a creator deal?", "How can I limit the risk of my first paid trial?",
  ] },
  { match: /\b(?:ugc|hook|creative|video|lighting|framing|script)\b/i, questions: [
    "What’s already working that I should keep?", "Does the opening need a change, or would you keep it?", "Is the product demonstration clear enough?",
    "Is there a meaningful framing or lighting issue?", "Does the ending deliver on the opening promise?", "Does the tone fit this audience and purpose?",
  ] },
  { match: /paywall|trial.to.paid|subscription offer/i, questions: [
    "Would you keep this paywall as it is?", "What evidence would justify changing it?", "What do these results tell us about the offer?",
    "What could explain the result besides the paywall?", "Is the offer already clear enough?", "What evidence would justify testing a different trial?",
  ] },
  { match: /onboarding|activation|first.session|permission|signup flow/i, questions: [
    "Is there meaningful friction, or would you keep this flow?", "What should users experience before seeing the paywall?", "What do the activation results tell us?",
    "Would simplifying a step help or remove useful context?", "Is the permission timing appropriate?", "What should I learn from users who leave this flow?",
  ] },
  { match: /\b(?:seo|geo|aeo|indexing|backlinks|search intent|ai search|rankings)\b/i, questions: [
    "Is there a search-intent gap worth addressing?", "How would I measure qualified traffic rather than rankings?", "What evidence do you need to review my page properly?",
    "What should I check before publishing more pages?", "Which internal links would be most useful?", "How can I tell whether AI search is bringing customers?",
  ] },
  { match: /retention|churn|habit|cohort|repeat usage/i, questions: [
    "Which retention cohort should I inspect first?", "How can I separate an activation problem from churn?", "What should I ask users who stopped returning?",
    "What would a useful retention experiment look like?", "Which behavior signals that users found real value?", "What could make these retention numbers misleading?",
  ] },
  { match: /\b(?:mvp|validation|validate|product.market fit|idea|prototype)\b/i, questions: [
    "What is the smallest useful test of this idea?", "What evidence would make you abandon this direction?", "Which feature should I leave out of the first version?",
    "How should I choose the first users to interview?", "What would show willingness to pay?", "How do I separate polite feedback from real demand?",
  ] },
  { match: /\b(?:pricing|price|ltv|arpu|annual plan|monthly plan)\b/i, questions: [
    "Does the evidence support keeping my current price?", "Which pricing assumption should I challenge first?", "What would justify a pricing experiment?",
    "What would make a lower price the wrong move?", "Which customer segments might need a different offer?", "What should I monitor alongside conversion?",
  ] },
  { match: /acquisition|distribution|paid ads|organic growth|first customers|marketing channel|attribution/i, questions: [
    "Which acquisition channel would you test first?", "How can I tell whether these installs are incremental?", "What should I check before increasing spend?",
    "Which part of the funnel should I measure next?", "What would make you stop this channel test?", "How could I test this distribution idea with a small budget?",
  ] },
];

const GENERAL = [
  "What should I take away from your last answer?", "Can you give a concrete example for my situation?", "What would change your judgment?",
  "What assumptions does this recommendation depend on?", "How would I know whether this is working?", "What would change your recommendation?",
  "What is the smallest useful next step?", "What evidence should I collect before deciding?", "Which trade-off matters most here?",
  "How would this change with a smaller budget?", "What should I keep unchanged while testing this?", "What could cause this approach to fail?",
  "How should I compare the alternatives?", "What could I learn directly from users?", "Which part of this advice is the least certain?",
  "What would you do first as a solo founder?", "What should I stop doing based on this?", "What result would count as a useful early signal?",
  "What would justify investing more time in this?", "Which decision can wait until I have more evidence?", "How can I tell whether I am solving the right problem?",
  "What context would help you tailor this advice further?", "What is the most reversible way to try this?", "Which risk should I address before moving forward?",
];

// Model questions come first. Local fallbacks also repair older saved replies, without another API call.
export function followupSuggestions(messages: FollowupMessage[], expertise: string[] = []): string[] {
  const last = messages.at(-1);
  if (last?.role !== "assistant") return [];
  const reply = splitReply(last.content);
  if (!reply.text.trim()) return [];
  return questionsForReply(messages, reply, expertise, askedQuestions(messages), 3);
}

function askedQuestions(messages: FollowupMessage[]) {
  return new Set(messages.filter(m => m.role === "user").map(m =>
    questionKey(m.content.replace(/^@[\w-]+[, :]\s*/i, ""))));
}

function questionsForReply(messages: FollowupMessage[], reply: ReturnType<typeof splitReply>, expertise: string[], seen: Set<string>, limit: number) {
  const latestQuestion = messages.findLast(m => m.role === "user")?.content || "";
  const topics = TOPICS.map(topic => ({ ...topic, score:
    (topic.match.test(latestQuestion) ? 4 : 0) + (topic.match.test(reply.text) ? 2 : 0) + (topic.match.test(expertise.join(" ")) ? 1 : 0),
  })).filter(topic => topic.score > 0 && (!topic.context || topic.context.test(`${latestQuestion} ${reply.text} ${expertise.join(" ")}`))).sort((a, b) => b.score - a.score);
  const suggestions: string[] = [];
  for (const question of [...reply.followups, ...topics.flatMap(topic => topic.questions), ...(reply.text ? GENERAL : GENERAL.slice(1))]) {
    const key = questionKey(question);
    if (seen.has(key)) continue;
    seen.add(key); suggestions.push(question);
    if (suggestions.length === limit) break;
  }
  return suggestions;
}

// The first participant is the host, including in older chats whose replies have no slug.
export function mentorFollowups(messages: FollowupMessage[], people: FollowupMentor[]) {
  const turn = messages.slice(messages.findLastIndex(m => m.role === "user") + 1);
  const answers = turn.filter(m => m.role === "assistant" && (!m.replyStatus || m.replyStatus === "complete") && splitReply(m.content).text.trim());
  if (!answers.length || !people.length) return [];
  const group = people.length > 1;
  const seen = askedQuestions(messages);
  return people.flatMap(mentor => {
    const answer = answers.findLast(m => (m.personaSlug || people[0].slug) === mentor.slug);
    const reply = splitReply(answer?.content || "");
    const first = mentor.name.split(" ")[0];
    const label = people.some(p => p.slug !== mentor.slug && p.name.split(" ")[0] === first) ? mentor.name : first;
    return questionsForReply(messages, reply, mentor.tags, seen, group ? 1 : 3).map(question => ({
      label: group ? label : "",
      question,
      draft: group ? `@${mentor.slug}, ${question}` : question,
    }));
  });
}

export const FOLLOWUP_INSTRUCTIONS = `UI response format: After EVERY answer, including the second and all later turns, append exactly one hidden suggestion block: <followups>question one||question two||question three</followups>.
Write three short, specific questions the user could ask next about the latest answer, in the user's language and from their perspective. Do not repeat questions already asked or reset to generic starter questions. Keep each under 160 characters. This block is UI metadata outside the visible answer and its word limit; include it even after a concise follow-up. For media reviews, keep suggestions about feedback unless the user requests creative production.
Never suggest evading platform rules (VPNs or proxies, hidden location, AI-label removal, bought accounts, ban workarounds).
Match the verdict: after a keep-as-is answer, explore why it works or what evidence would change the judgment. Do not presume a flaw, prescribe a test or manufacture an improvement through a follow-up question.
When onboarding is relevant and has not been shown, one question may invite a review of ordered onboarding screenshots or a video of the sequence. Match the selected persona's expertise: value before the paywall, permission/consent risks, activation friction, or whether the first experience delivers the ad/launch/landing-page promise. If the flow is already attached, suggest specific keep/change questions about that evidence instead of asking for another upload. Do not force an onboarding question into unrelated conversations.`;
