import type { AppMemory } from "../app-memory";
import type { CheckinStage } from "./schedule";

export type CheckinMentor = { slug: string; name: string };
/** One sourced decision principle from the mentor-quality baseline, kept with its answer boundary and source. */
export type MentorPrinciple = { guidance: string; answerBoundary: string; sourceUrl: string; sourceTitle: string };
export type CheckinLinks = {
  respond: string;
  test: string;
  chat: string;
  call: string;
  reply?: string;
  stopTest: string;
  unsubscribe: string;
  oneClickUnsubscribe: string;
  settings: string;
};
export type CheckinMessageInput = {
  stage: CheckinStage;
  record: AppMemory;
  productName: string;
  mentors: CheckinMentor[];
  principle?: MentorPrinciple;
  links: CheckinLinks;
};

export const SAUCE_ORIGIN = "https://gimmethesauce.com";
const clip = (value: string, max: number) => {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
};
const possessive = (name: string) => (/s$/i.test(name) ? `${name}’` : `${name}’s`);
/** Every outgoing message names the sender as an AI persona, never the real person. */
export const personaLabel = (mentor: CheckinMentor) => `${possessive(mentor.name)} AI mentor`;
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const listNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];

export function checkinLinks(input: {
  origin?: string; productId: string; testId: string; responseToken: string; unsubscribeToken: string;
  replyOrigin?: AppMemory["replyOrigin"];
}): CheckinLinks {
  const origin = input.origin || SAUCE_ORIGIN;
  const workspace = (extra: Record<string, string> = {}) => {
    const url = new URL("/workspace", origin);
    url.search = new URLSearchParams({ product: input.productId, test: input.testId, ...extra }).toString();
    return url.href;
  };
  const reply = input.replyOrigin
    ? `${origin}/chat/${input.replyOrigin.hostSlug}?chat=${encodeURIComponent(input.replyOrigin.chatId)}&reply=${input.replyOrigin.messageIndex}`
    : undefined;
  // Tokens travel in the fragment, which browsers never send to a server or write to request logs.
  return {
    respond: `${origin}/checkin#t=${input.responseToken}`,
    test: workspace(),
    chat: workspace({ discuss: "chat" }),
    call: workspace({ discuss: "call" }),
    ...(reply ? { reply } : {}),
    stopTest: `${origin}/checkin#t=${input.responseToken}&stop=1`,
    unsubscribe: `${origin}/checkin#u=${input.unsubscribeToken}`,
    oneClickUnsubscribe: `${origin}/api/checkins/unsubscribe?token=${input.unsubscribeToken}`,
    settings: `${origin}/workspace#checkins`,
  };
}

function stageCopy(stage: CheckinStage, record: AppMemory, lead: CheckinMentor) {
  const title = clip(record.title, 90), metric = record.metric ? clip(record.metric, 160) : "";
  if (stage === "midpoint")
    return {
      subject: `Halfway check: “${clip(record.title, 60)}”`,
      pushTitle: `${personaLabel(lead)} · halfway check`,
      opener: `Quick halfway check on “${title}”. Your review date is ${record.reviewOn}.`,
      question: metric ? `Is the change live, and is ${metric} moving yet? “Too early to tell” is a useful answer.` : "Is the change live yet? “Too early to tell” is a useful answer.",
      cta: "Record progress",
      pushBody: `Halfway through “${clip(record.title, 60)}”. Is it live and moving?`,
    };
  if (stage === "review")
    return {
      subject: `Review day: “${clip(record.title, 60)}”`,
      pushTitle: `${personaLabel(lead)} · review day`,
      opener: `Today is the review date you set for “${title}”.`,
      question: metric ? `Where did ${metric} land compared with your baseline?` : "Where did your metric land compared with your baseline?",
      cta: "Record your result",
      pushBody: `Review day for “${clip(record.title, 60)}”. Did the metric move?`,
    };
  return {
    subject: `Still open: “${clip(record.title, 60)}”`,
    pushTitle: `${personaLabel(lead)} · still open`,
    opener: `“${title}” passed its review date on ${record.reviewOn} and is still open.`,
    question: "Record where it ended, mark it still running, or stop these check-ins. This is the last reminder for this date.",
    cta: "Record where it ended",
    pushBody: `“${clip(record.title, 60)}” is past its review date. Record where it ended?`,
  };
}

export function composeCheckinEmail(input: CheckinMessageInput) {
  const { stage, record, mentors, links, principle, productName } = input;
  const lead = mentors[0];
  const copy = stageCopy(stage, record, lead);
  const others = mentors.slice(1).map(personaLabel);
  const facts = [
    `Test: ${clip(record.title, 120)}`,
    `Product: ${clip(productName, 80)}`,
    record.metric && `Metric: ${clip(record.metric, 160)}`,
    record.baseline && `Baseline you recorded: ${clip(record.baseline, 160)}`,
    `Review date: ${record.reviewOn}`,
  ].filter(Boolean) as string[];
  const disclosure = `${personaLabel(lead)} is an AI persona built from ${possessive(lead.name)} public research. ${lead.name} is not involved, hasn’t seen this test and doesn’t know your results. Treat the recorded result as your own report, not proof that a change caused it.`;
  const principleText = principle
    ? `From ${possessive(lead.name)} sourced notes: ${clip(principle.guidance, 280)} Limit: ${clip(principle.answerBoundary, 200)} Source: ${clip(principle.sourceTitle, 120)} ${principle.sourceUrl}`
    : "";
  const subject = `${copy.subject} · ${personaLabel(lead)}`;
  const text = [
    `Hi, it’s ${personaLabel(lead)} on GimmeTheSauce.`,
    copy.opener,
    copy.question,
    facts.join("\n"),
    `${copy.cta} (one tap): ${links.respond}`,
    principleText,
    links.reply ? `The reply that started this test: ${links.reply}` : "",
    `Open the test: ${links.test}`,
    `Talk it through in chat: ${links.chat}\nOr on a voice call: ${links.call}`,
    others.length ? `Also following this test: ${listNames(others)}.` : "",
    "—",
    disclosure,
    `Stop check-ins for this test: ${links.stopTest}\nTurn off all check-in emails: ${links.unsubscribe}\nCheck-in settings and quiet hours: ${links.settings}`,
  ].filter(Boolean).join("\n\n");
  const button = (href: string, label: string, primary = false) =>
    `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:10px;border:1px solid ${primary ? "#ff6a2b" : "#3f3f46"};background:${primary ? "#ff6a2b" : "#18181b"};color:${primary ? "#0b0b0c" : "#f4f4f5"};font-weight:600;text-decoration:none">${escapeHtml(label)}</a>`;
  const p = (value: string, style = "") => `<p style="margin:0 0 14px;line-height:1.55;${style}">${value}</p>`;
  const html = `<!doctype html><html><body style="margin:0;background:#0b0b0c;color:#e4e4e7;font:15px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"><div style="max-width:560px;margin:0 auto;padding:28px 20px">
${p(`<strong style="color:#f4f4f5">${escapeHtml(personaLabel(lead))}</strong> <span style="color:#a1a1aa">· AI persona on GimmeTheSauce</span>`)}
${p(escapeHtml(copy.opener))}
${p(escapeHtml(copy.question))}
<div style="margin:0 0 16px;padding:14px 16px;border:1px solid #2e2e33;border-radius:12px;background:#151517">${facts.map((f) => `<div style="color:#d4d4d8">${escapeHtml(f)}</div>`).join("")}</div>
<div style="margin:0 0 10px">${button(links.respond, copy.cta, true)}${links.reply ? button(links.reply, "Open the original reply") : ""}</div>
<div style="margin:0 0 16px">${button(links.chat, "Talk it through in chat")}${button(links.call, "Answer on a voice call")}</div>
${principle ? p(`<span style="color:#a1a1aa">From ${escapeHtml(possessive(lead.name))} sourced notes:</span> ${escapeHtml(clip(principle.guidance, 280))} <span style="color:#a1a1aa">Limit: ${escapeHtml(clip(principle.answerBoundary, 200))}</span> <a style="color:#ff8a57" href="${escapeHtml(principle.sourceUrl)}">${escapeHtml(clip(principle.sourceTitle, 120))}</a>`) : ""}
${others.length ? p(escapeHtml(`Also following this test: ${listNames(others)}.`), "color:#a1a1aa") : ""}
${p(escapeHtml(disclosure), "font-size:12px;color:#85858f;border-top:1px solid #26262b;padding-top:14px")}
${p(`<a style="color:#a1a1aa" href="${escapeHtml(links.stopTest)}">Stop check-ins for this test</a> · <a style="color:#a1a1aa" href="${escapeHtml(links.unsubscribe)}">Turn off all check-in emails</a> · <a style="color:#a1a1aa" href="${escapeHtml(links.settings)}">Settings and quiet hours</a>`, "font-size:12px")}
</div></body></html>`;
  return { subject, text, html };
}

/** Lock-screen text stays short: persona label, test title and one question. No baseline or reply text. */
export function composeCheckinPush(input: CheckinMessageInput & { responseToken: string }) {
  const { stage, record, mentors, links } = input;
  const copy = stageCopy(stage, record, mentors[0]);
  return {
    title: copy.pushTitle,
    body: copy.pushBody,
    url: links.respond,
    token: input.responseToken,
    tag: `sauce-checkin-${record.id}`,
    actions: stage === "midpoint"
      ? [{ action: "running", title: "Live, too early" }, { action: "open", title: "Add progress" }]
      : [{ action: "improved", title: "Metric moved" }, { action: "no_change", title: "No change" }],
  };
}

const terms = (text: string) =>
  new Set((text.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) || []).map((t) => t.replace(/s$/, ""))
    .filter((t) => !["this", "that", "with", "from", "your", "they", "their", "should", "what", "test", "more", "than", "when"].includes(t)));

/** Choose the mentor's sourced principle that overlaps the test most; omit it when nothing is clearly related. */
export function relevantPrinciple(
  decisions: { question?: string; guidance?: string; answerBoundary?: string; sourceUrl?: string; sourceTitle?: string }[],
  record: Pick<AppMemory, "title" | "detail" | "metric">,
): MentorPrinciple | undefined {
  const wanted = terms(`${record.title} ${record.detail} ${record.metric || ""}`);
  let best: MentorPrinciple | undefined, bestScore = 1;
  for (const d of decisions) {
    if (!d.guidance || !d.answerBoundary || !d.sourceUrl || !/^https:\/\//.test(d.sourceUrl) || !d.sourceTitle) continue;
    const have = terms(`${d.question || ""} ${d.guidance}`);
    const score = [...wanted].filter((t) => have.has(t)).length;
    if (score > bestScore) {
      bestScore = score;
      best = { guidance: d.guidance, answerBoundary: d.answerBoundary, sourceUrl: d.sourceUrl, sourceTitle: d.sourceTitle };
    }
  }
  return best;
}
