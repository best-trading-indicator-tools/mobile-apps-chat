import { cleanCallVisual, type CallVisual } from './call-visual';
import { cleanContentAttribution, type ContentAttribution } from './content-attribution';
import { storeVideoUrl, youtubePreviewUrl } from './store-preview-types';
import { cleanAppContext, type AppContext } from "./app-profile";
import { MODES, type ModeId } from "./mode-catalog";
import type { ImageAttachment } from "./chat-types";
import { cleanGeneratedTitle, fallbackTitle, hasTitleContext } from "./chat-titles";
import { cleanApplePolicyCheck, type ApplePolicyCheck } from "./apple-policy-types";
import { cleanWebLookup, type WebLookup } from './web-lookup';
import { MAX_GUEST_MENTORS } from './mentor-mentions';

export type HistoryMessage = {
  role: "user" | "assistant";
  content: string;
  mode?: ModeId;
  personaSlug?: string;
  replyStatus?: "queued" | "pending" | "complete" | "error" | "stopped";
  replyError?: string;
  backupModel?: string;
  appContext?: AppContext;
  webLookup?: WebLookup;
  appImages?: ImageAttachment[];
  images?: ImageAttachment[];
  imageNames?: string[];
  video?: import("./video-types").VideoAttachment & { previewUrl?: string; audioPreviewUrl?: string };
  videoName?: string;
  videoSourceUrl?: string;
  applePolicy?: ApplePolicyCheck;
  callVisual?: CallVisual;
  callDisplay?: string;
  // Live only, never saved: when a reasoning model started thinking on this pending reply.
  thinkingSince?: number;
  // Live only. No quality badge is persisted or presented as independent verification.
  checking?: boolean;
};

export type Conversation = {
  id: string;
  slug: string;
  title: string;
  renamed: boolean;
  generatedTitle?: boolean;
  titleAttemptMessages?: number;
  createdAt: number;
  updatedAt: number;
  mode: ModeId;
  messages: HistoryMessage[];
  draft: string;
  entry?: 'mobile_roast_v1' | 'home_team_roast_v1';
  promptExampleId?: string;
  contentSource?: ContentAttribution;
  appProfileId?: string | null;
  mentorSlugs?: string[];
  /** Set when a mentor check-in opened this chat; the chat and call transcript show that test. */
  checkIn?: CheckInLink;
  deletedAt?: number;
};
export type CheckInLink = { productId: string; testId: string };
export function cleanCheckInLink(value: unknown): CheckInLink | undefined {
  const v = value as Partial<CheckInLink> | null;
  if (v && typeof v.productId === "string" && /^[\w-]{1,100}$/.test(v.productId) && typeof v.testId === "string" && /^[\w-]{1,100}$/.test(v.testId))
    return { productId: v.productId, testId: v.testId };
}

export type ConversationChanges = Pick<Conversation, "messages" | "mode" | "draft" | "appProfileId" | "mentorSlugs">;
export type HistorySnapshot = { conversations: Conversation[]; ready: boolean; error: string | null };
export type HistoryStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

export const HISTORY_PREFIX = "sauce.history.v1.";
export const EMPTY_HISTORY: HistorySnapshot = { conversations: [], ready: false, error: null };
const STORAGE_WARNING = "Chat history couldn’t be saved in this browser. Keep this tab open; check your browser storage before leaving.";

export function conversationKey(slug: string, id: string) {
  return `${HISTORY_PREFIX}${slug}.${id}`;
}

function validMode(value: unknown): value is ModeId {
  return MODES.some(mode => mode.id === value);
}

// Persist text, app context and attachment names. API keys and image pixels never enter history storage.
function savedAppContext(raw: unknown) {
  try {
    const context = cleanAppContext(raw);
    if (context.attachedScreenshots.length) context.screenshotNote = "Store screenshot selections are saved. Pixels are retrieved again for a retry.";
    return context;
  } catch { return undefined; }
}

export function savedMessages(value: unknown): HistoryMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter(message => message && ["user", "assistant"].includes(message.role) && typeof message.content === "string")
    .map(message => ({
      role: message.role as "user" | "assistant",
      content: message.content,
      ...(message.role === "user" && savedAppContext(message.appContext) ? { appContext: savedAppContext(message.appContext) } : {}),
      ...(message.role === 'user' && cleanWebLookup(message.webLookup) ? { webLookup: cleanWebLookup(message.webLookup) } : {}),
      ...(message.role === "assistant" && typeof message.personaSlug === "string" && /^[a-z0-9-]{1,80}$/.test(message.personaSlug) ? { personaSlug: message.personaSlug } : {}),
      ...(message.role === "assistant" && ["queued", "pending", "complete", "error", "stopped"].includes(message.replyStatus)
        ? { replyStatus: (["queued", "pending"].includes(message.replyStatus) ? "stopped" : message.replyStatus) as HistoryMessage["replyStatus"] } : {}),
      ...(message.role === "assistant" && typeof message.replyError === "string" ? { replyError: message.replyError.slice(0, 400) } : {}),
      ...(validMode(message.mode) ? { mode: message.mode } : {}),
      ...(message.role === "assistant" && typeof message.backupModel === "string" ? { backupModel: message.backupModel.slice(0,120) } : {}),
      ...(message.role === "assistant" && typeof message.callDisplay === "string" && message.callDisplay ? { callDisplay: message.callDisplay.slice(0, 16000) } : {}),
      ...(message.role === "assistant" && message.callVisual ? { callVisual: cleanCallVisual(message.callVisual) } : {}),
      ...(message.role === "assistant" && cleanApplePolicyCheck(message.applePolicy) ? { applePolicy: cleanApplePolicyCheck(message.applePolicy) } : {}),
      ...(typeof message.video?.name === "string" ? { videoName: message.video.name.slice(0,160) } : typeof message.videoName === "string" ? { videoName: message.videoName.slice(0,160) } : {}),
      ...(storeVideoUrl(message.video?.storePreviewUrl || message.videoSourceUrl) || youtubePreviewUrl(message.video?.storePreviewUrl || message.videoSourceUrl) ? { videoSourceUrl: storeVideoUrl(message.video?.storePreviewUrl || message.videoSourceUrl) || youtubePreviewUrl(message.video?.storePreviewUrl || message.videoSourceUrl) } : {}),
      imageNames: (Array.isArray(message.images) ? message.images.map((image: ImageAttachment) => image?.name) : Array.isArray(message.imageNames) ? message.imageNames : []).filter((name: unknown): name is string => typeof name === "string"),
    }))
    .filter(message => message.content.length > 0 || message.imageNames.length > 0 || !!message.videoName || !!message.replyStatus);
}

export const conversationTitle = fallbackTitle;

function savedMentors(value: unknown, host: string, slugs: Set<string>): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((slug): slug is string => typeof slug === 'string' && slug !== host && slugs.has(slug)))].slice(0, MAX_GUEST_MENTORS) : [];
}

export function parseConversation(raw: string | null, slugs: Set<string>): Conversation | null {
  if (!raw) return null;
  const value = JSON.parse(raw);
  if (!value || typeof value.id !== "string" || !/^[\w-]+$/.test(value.id) || !slugs.has(value.slug)
    || !Number.isFinite(value.createdAt) || !Number.isFinite(value.updatedAt) || !Array.isArray(value.messages)) return null;
  const messages = savedMessages(value.messages);
  const draft = typeof value.draft === "string" ? value.draft : "";
  return {
    id: value.id, slug: value.slug, messages, draft,
    ...(cleanContentAttribution(value.contentSource) ? { contentSource: cleanContentAttribution(value.contentSource) } : {}),
    ...(value.entry === 'mobile_roast_v1' || value.entry === 'home_team_roast_v1' ? { entry: value.entry } : {}),
    ...(cleanCheckInLink(value.checkIn) ? { checkIn: cleanCheckInLink(value.checkIn) } : {}),
    ...(typeof value.promptExampleId === 'string' && /^[a-z0-9-]{1,80}$/.test(value.promptExampleId) ? { promptExampleId: value.promptExampleId } : {}),
    ...(Array.isArray(value.mentorSlugs) ? { mentorSlugs: savedMentors(value.mentorSlugs, value.slug, slugs) } : {}),
    ...(value.appProfileId === null || (typeof value.appProfileId === "string" && /^[\w-]{1,100}$/.test(value.appProfileId)) ? { appProfileId: value.appProfileId } : {}),
    title: (value.renamed === true || value.generatedTitle === true) && typeof value.title === "string" && value.title.trim() ? value.title.slice(0, 100) : conversationTitle(messages),
    renamed: value.renamed === true,
    ...(value.generatedTitle === true ? { generatedTitle: true } : {}),
    ...(Number.isSafeInteger(value.titleAttemptMessages) && value.titleAttemptMessages > 0 ? { titleAttemptMessages: value.titleAttemptMessages } : {}),
    createdAt: value.createdAt, updatedAt: value.updatedAt,
    mode: validMode(value.mode) ? value.mode : "normal",
    ...(Number.isFinite(value.deletedAt) ? { deletedAt: value.deletedAt } : {}),
  };
}

export function personaConversations(snapshot: HistorySnapshot, slug: string) {
  return snapshot.conversations.filter(chat => chat.slug === slug && !chat.deletedAt)
    .sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt || a.id.localeCompare(b.id));
}

export function searchConversations(chats: Conversation[], query: string) {
  const term = query.trim().toLocaleLowerCase();
  return term ? chats.filter(chat => [chat.title, chat.draft, ...chat.messages.map(message => message.content)].some(text => text.toLocaleLowerCase().includes(term))) : chats;
}

/** One record per conversation keeps edits to separate chats in separate tabs independent. */
export class ChatHistory {
  private snapshot: HistorySnapshot;
  private listeners = new Set<() => void>();
  private slugs: Set<string>;

  constructor(private storage: HistoryStorage | null, slugs: string[], private now = Date.now, private makeId = () => crypto.randomUUID()) {
    this.slugs = new Set(slugs);
    const conversations: Conversation[] = [];
    let error: string | null = storage ? null : STORAGE_WARNING;
    if (storage) {
      try {
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i);
          if (!key?.startsWith(HISTORY_PREFIX)) continue;
          try {
            const chat = parseConversation(storage.getItem(key), this.slugs);
            if (chat && key === conversationKey(chat.slug, chat.id)) conversations.push(chat);
          } catch { error = "Some saved history could not be opened. The original data has been kept in your browser."; }
        }
        for (const slug of slugs) {
          const legacyKey = `sauce.chat.${slug}`;
          const raw = storage.getItem(legacyKey);
          if (!raw) continue;
          try {
            const legacy = JSON.parse(raw);
            const messages = savedMessages(legacy?.messages);
            if (!messages.length) continue;
            if (!conversations.some(chat => chat.slug === slug && chat.id === "legacy")) {
              const time = this.now();
              const chat: Conversation = { id: "legacy", slug, title: conversationTitle(messages), renamed: false, messages, mode: validMode(legacy.mode) ? legacy.mode : "normal", draft: "", createdAt: time, updatedAt: time };
              // Remove the old record only after its replacement is safely saved.
              conversations.push(chat);
              storage.setItem(conversationKey(slug, chat.id), JSON.stringify(chat));
            }
            storage.removeItem(legacyKey);
          } catch { error = STORAGE_WARNING; }
        }
      } catch { error = STORAGE_WARNING; }
    }
    this.snapshot = { conversations, ready: true, error };
  }

  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private publish(conversations: Conversation[], error = this.snapshot.error) {
    this.snapshot = { conversations, ready: true, error };
    this.listeners.forEach(listener => listener());
  }

  private save(chat: Conversation) {
    let error = this.snapshot.error;
    try {
      if (!this.storage) throw new Error("Storage unavailable");
      this.storage.setItem(conversationKey(chat.slug, chat.id), JSON.stringify(chat));
    } catch { error = STORAGE_WARNING; }
    this.publish([...this.snapshot.conversations.filter(item => !(item.slug === chat.slug && item.id === chat.id)), chat], error);
  }

  importConversation(value: Conversation) {
    const chat = parseConversation(JSON.stringify(value), this.slugs);
    if (!chat) throw new Error("This saved conversation could not be read.");
    this.save(chat);
    if (this.storage?.getItem(conversationKey(chat.slug, chat.id)) !== JSON.stringify(chat)) throw new Error("Could not save the conversation on this device.");
    return chat;
  }

  create(slug: string, mode: ModeId, appProfileId?: string | null, starter?: { entry?: 'mobile_roast_v1' | 'home_team_roast_v1'; draft: string; promptExampleId?: string; contentSource?: ContentAttribution; checkIn?: CheckInLink }) {
    if (!this.slugs.has(slug)) throw new Error("Unknown persona");
    const time = this.now();
    const chat: Conversation = { id: this.makeId(), slug, appProfileId: appProfileId || null, title: "New chat", renamed: false, createdAt: time, updatedAt: time, mode, messages: [], draft: starter?.draft || "", ...(starter?.entry ? { entry: starter.entry } : {}), ...(cleanCheckInLink(starter?.checkIn) ? { checkIn: cleanCheckInLink(starter?.checkIn) } : {}), ...(starter?.promptExampleId && /^[a-z0-9-]{1,80}$/.test(starter.promptExampleId) ? { promptExampleId: starter.promptExampleId } : {}), ...(cleanContentAttribution(starter?.contentSource) ? { contentSource: cleanContentAttribution(starter?.contentSource) } : {}) };
    this.save(chat);
    return chat;
  }

  update(slug: string, id: string, changes: ConversationChanges) {
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id);
    // A late stream or component cleanup must never recreate a deleted conversation.
    if (!current || current.deletedAt) return;
    const messages = savedMessages(changes.messages);
    const appProfileId = changes.appProfileId === undefined ? current.appProfileId : changes.appProfileId;
    const mentorSlugs = changes.mentorSlugs === undefined ? current.mentorSlugs : savedMentors(changes.mentorSlugs, slug, this.slugs);
    if (JSON.stringify(messages) === JSON.stringify(current.messages) && current.draft === changes.draft && current.mode === changes.mode && current.appProfileId === appProfileId && JSON.stringify(current.mentorSlugs) === JSON.stringify(mentorSlugs)) return;
    this.save({ ...current, messages, appProfileId, mentorSlugs, draft: changes.draft, mode: changes.mode, title: current.renamed || current.generatedTitle ? current.title : conversationTitle(messages), updatedAt: this.now() });
  }

  beginTitle(slug: string, id: string) {
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id);
    if (!current || current.deletedAt || current.renamed || current.generatedTitle || !hasTitleContext(current.messages)
      || (current.titleAttemptMessages ?? 0) >= current.messages.length) return null;
    const attempt = current.messages.length;
    this.save({ ...current, titleAttemptMessages: attempt });
    return { messages: current.messages, attempt };
  }

  applyTitle(slug: string, id: string, attempt: number, raw: unknown) {
    const title = cleanGeneratedTitle(raw);
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id);
    if (!title || !current || current.deletedAt || current.renamed || current.generatedTitle || current.titleAttemptMessages !== attempt) return;
    // Title-only updates must not reorder chats or replace their messages and drafts.
    this.save({ ...current, title, generatedTitle: true });
  }

  rename(slug: string, id: string, title: string) {
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id && !chat.deletedAt);
    if (current && title.trim()) this.save({ ...current, title: title.trim().slice(0, 100), renamed: true });
  }

  trash(slug: string, id: string) {
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id && !chat.deletedAt);
    if (current) this.save({ ...current, deletedAt: this.now() });
  }

  restore(slug: string, id: string) {
    const current = this.snapshot.conversations.find(chat => chat.slug === slug && chat.id === id && chat.deletedAt);
    if (current) { const restored = { ...current }; delete restored.deletedAt; this.save(restored); }
  }

  // Apply only the changed record; never overwrite another chat with a stale whole-library snapshot.
  receive(key: string | null, value: string | null) {
    if (!key?.startsWith(HISTORY_PREFIX)) return;
    try {
      const chat = parseConversation(value, this.slugs);
      const others = this.snapshot.conversations.filter(item => conversationKey(item.slug, item.id) !== key);
      if (chat && key === conversationKey(chat.slug, chat.id)) this.publish([...others, chat]);
      else if (value === null) this.publish(others);
    } catch { /* Retain the current readable copy if another tab writes invalid data. */ }
  }
}
