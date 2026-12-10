import { contentGoalMetadata, type ContentAttribution } from './content-attribution';
import { initDataFast } from 'datafast';
import { datafastSite, isDatafastHost } from './datafast';
import { isOwnerBrowser } from './owner';

let client: ReturnType<typeof initDataFast> | undefined;

export function getBrowserDataFast() {
  if (typeof window === 'undefined' || !isDatafastHost(window.location.hostname) || isOwnerBrowser()) return;
  // Supply sanitized page paths explicitly so private chat and checkout IDs stay local.
  return client ??= initDataFast({
    ...datafastSite,
    cookieless: true,
    autoCapturePageviews: false,
    maxQueueSize: 1,
  }).catch(error => {
    client = undefined;
    throw error;
  });
}

export type ChatEntry = 'standard' | 'mobile_roast_v1' | 'home_team_roast_v1';
export type EngagementGoal = 'chat_first_reply' | 'chat_continued' | 'chat_reply_failed' | 'chat_connection_needed';

export function trackChatStarted(persona: string, channel = 'text', entry: ChatEntry = 'standard', source?: ContentAttribution) {
  void getBrowserDataFast()?.then(datafast => datafast.track('chat_started', { persona, channel, entry, ...contentGoalMetadata(source) }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}

export function trackEngagementGoal(goal: EngagementGoal, persona: string, entry: ChatEntry, access: 'free' | 'connected', source?: ContentAttribution) {
  // Fixed metadata only: no messages, errors, keys, product names or conversation IDs.
  void getBrowserDataFast()?.then(datafast => datafast.track(goal, { persona, channel: 'text', entry, access, ...contentGoalMetadata(source) }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}

export type NewsletterPlacement = 'article' | 'blog_index' | 'popup' | 'newsletter_page' | 'home';

export function trackNewsletterSignup(placement: NewsletterPlacement) {
  // Placement only: never the email address.
  void getBrowserDataFast()?.then(datafast => datafast.track('newsletter_signup', { placement }))
    .catch(() => {});
}

export function trackArticleView(slug: string) {
  void getBrowserDataFast()?.then(datafast => datafast.track('article_view', { content_type: 'article', content_slug: slug }))
    .catch(() => {});
}

export function trackContentMentorClick(persona: string, source?: ContentAttribution) {
  if (!source) return;
  void getBrowserDataFast()?.then(datafast => datafast.track('content_mentor_click', { persona, ...contentGoalMetadata(source) }))
    .catch(() => {});
}

export function trackToolAction(goal:'tool_interacted'|'tool_saved'|'tool_exported',slug:string){
  const metadata=contentGoalMetadata({kind:'tool',slug,placement:'tool'});
  if(!metadata.content_slug)return;
  void getBrowserDataFast()?.then(datafast=>datafast.track(goal,metadata)).catch(()=>{});
}

export type HomeRoastGoal = 'home_roast_focus' | 'home_roast_submit';
export type HomeRoastMetadata = { team: 'default' | 'suggested' | 'custom'; mentors: string; starter: string; screenshots: string };

/** Top of the homepage funnel. The chat adds chat_started, chat_first_reply and chat_continued (entry home_team_roast_v1). */
export function trackHomeRoast(goal: HomeRoastGoal, metadata?: HomeRoastMetadata) {
  // Fixed metadata only: never the question, file names or pictures.
  void getBrowserDataFast()?.then(datafast => datafast.track(goal, metadata ?? {}))
    .catch(() => { /* Analytics must not interrupt the homepage. */ });
}

export type HandoffTarget = 'chatgpt' | 'claude' | 'tool' | 'connect' | 'mcp';
/** No AI connected: which route the visitor took. Fixed labels only, never the question. */
export function trackHandoff(persona: string, target: HandoffTarget) {
  void getBrowserDataFast()?.then(datafast => datafast.track('chat_handoff', { persona, target }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}
