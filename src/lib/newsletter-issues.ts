import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import archive from '../../content/newsletter/issues.json';

// Web versions of sent newsletter issues. The body is the exact MailCheap rich content we
// scheduled (content/newsletter/issues/<NNN>.html), turned into plain web HTML here.

export type NewsletterIssue = { number: number; subject: string; summary: string; mentors: string[]; sentAt: string | null };

const ISSUES = archive.issues as NewsletterIssue[];

// Newest first. An issue appears once its send time has passed, so a scheduled issue goes
// live on the site at the moment the email goes out, without a deploy.
export function sentIssues(now = Date.now()) {
  return ISSUES.filter(issue => issue.sentAt && Date.parse(issue.sentAt) <= now).sort((a, b) => b.number - a.number);
}

export function sentIssue(number: number, now = Date.now()) {
  return sentIssues(now).find(issue => issue.number === number);
}

// The sent issues just before and after this one, so each issue links to its neighbours
// (without them an issue is reachable only from /newsletter, and search engines leave it unindexed).
export function adjacentIssues(number: number, now = Date.now()) {
  const sent = sentIssues(now);
  return {
    older: sent.filter(issue => issue.number < number)[0],
    newer: sent.filter(issue => issue.number > number).at(-1),
  };
}

const unescapeHtml = (text: string) => text
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

export function issueWebHtml(raw: string) {
  return raw
    // MailCheap keeps custom HTML escaped inside <div data-html-block="">…</div>.
    .replace(/<div data-html-block="">([\s\S]*?)<\/div>/g, (_, inner: string) => unescapeHtml(inner))
    // Email-only parts (the "reply sauce" ask, the reply P.S.) make no sense on the web.
    .replace(/<(table|p|div)\b[^>]*\bdata-email-only\b[^>]*>[\s\S]*?<\/\1>/g, '')
    // Merge tags: keep the fallback ("Hey there,"), drop the rest.
    .replace(/\{\{\s*[\w.]+\s*\|\s*([^}]*?)\s*\}\}/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    // Same-site links stay on the site.
    .replace(/href="https:\/\/gimmethesauce\.com(\/[^"]*)?"/g, (_, path?: string) => `href="${path || '/'}"`);
}

export function issueHtml(issue: NewsletterIssue) {
  const file = join(process.cwd(), 'content/newsletter/issues', String(issue.number).padStart(3, '0') + '.html');
  return issueWebHtml(readFileSync(file, 'utf8'));
}

// The issue /newsletter shows in full: the latest sent one, or issue #1 before any send.
export function showcaseIssue(now = Date.now()) {
  return sentIssues(now)[0] ?? ISSUES.find(issue => issue.number === 1)!;
}

export function displayIssueDate(sentAt: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(new Date(sentAt));
}
