"use client";
import { backupConnections } from "./settings-store";
import { AssistantHandoff } from './AssistantHandoff';
import { FREE_REPLIES_PER_DAY, FREE_TEAM_SIZE, freeAllowanceDay, readFreeAllowance } from '@/lib/free-allowance';


import { useRouter, useSearchParams } from "next/navigation";
import Link from 'next/link';
import { ChatSponsorPlacement } from './ChatSponsorPlacement';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SupportLink } from './SupportLink';
import { MentorInviteDialog } from './MentorInviteDialog';
import { ChatImageViewer, ImageZoom } from './ChatImageViewer';
import { CallVisualCard, CallVisualSource } from './CallVisualCard';
import { ReplyContent } from './ReplyContent';
import { FollowupQuestions } from "./FollowupQuestions";
import { SourceLibrary } from "@/components/SourceLibrary";
import { useChatScroll } from './use-chat-scroll';
import { useDossierPanel } from './use-dossier-panel';
import { Avatar } from "@/components/Avatar";
import { SettingsButton } from "@/components/SettingsDialog";
import { activeConnection, openSettings, PROVIDER_INFO, useSettings } from "@/components/settings-store";
import { REVENUE_PERIOD, isAdaptyExpert, isPaywallExpert, isSourceBuiltExpert, reportPublisher, personaSubtitle, personaProfile, type Founder } from "@/lib/founders";
import { ReplyModePicker } from "./ReplyModePicker";
import { MODES, type ModeId } from "@/lib/mode-catalog";
import { VideoPlayer } from './VideoPlayer';
import { VideoAttachmentEditor } from "@/components/VideoAttachmentEditor";
import { prepareStorePreview } from '@/lib/store-preview-client';
import type { StorePreview } from '@/lib/store-preview-types';
import { StorePreviewList } from './StorePreviewList';
import { prepareVideo } from "@/lib/videos";

import { type PreparedVideo } from "@/lib/video-types";
import { prepareChatImages } from "@/lib/chat-images";
import { connectionHasImages, imageConnectionError, type ImageAttachment } from "@/lib/chat-types";

import { getChatHistory, useChatHistory } from "@/components/chat-history-store";
import { HistoryIcon, PersonaSidebar } from "@/components/PersonaSidebar";
import { personaConversations, type Conversation, type ConversationChanges, type HistoryMessage as Msg } from "@/lib/chat-history";
import { generateChatTitle, type TitleConnection } from "@/components/generate-chat-title";
import type { ReplyOrigin } from "@/lib/app-memory";
import { splitReply, mentorFollowups } from "@/lib/chat-followups";
import { APPLE_GUIDELINES_URL } from "@/lib/apple-policy-types";

import { MentorPicker } from "@/components/MentorPicker";
import { PRODUCT_DESIGN_MENTOR, showProductDesignAction } from '@/lib/product-design';
import { mentionAtCaret, conversationMentors, mentorMatches, removeMention, MAX_GUEST_MENTORS, DEFAULT_MENTOR_TEAM_SIZE } from "@/lib/mentor-mentions";
import { chatRespondents } from "@/lib/call-routing";
import { mentorRetryContext, runMentorRound } from "@/lib/mentor-round";
import { recordConversationUsage } from "@/lib/conversation-usage";
import { releasedContentAttribution } from '@/lib/content-attribution';
import { recordChatEngagement } from '@/lib/chat-engagement';
import { claimTeamRoastAutosend, hasTeamRoastImages, openRoastStarter, openTeamRoast, roastOpeningMessage, ROAST_ENTRY, takeTeamRoastImages, TEAM_ROAST_ENTRY } from '@/lib/roast-entry';
import { openMentorGroup, openTeamStarter, type TeamStarter } from '@/lib/team-starters';
import { countUsage } from "@/lib/usage";
import { getAppProfiles, useAppProfiles } from "./app-profile-store";
import { prepareProductTurn, restoreProductMedia } from '@/lib/prepare-product-turn';
import { turnStoreMedia, type StoreChoices } from '@/lib/turn-store-media';
import { TurnStoreMedia } from './TurnStoreMedia';
import type { AppContext } from "@/lib/app-profile";
import "./ChatOptions.css";
import { ShareChat } from './ShareChat';
import { MentorReplyActions } from './MentorReplyActions';
import { CheckInCard } from './CheckInCard';
import { searchConnection, webMode } from '@/lib/web-lookup';
import { WebLookupStatus, WebLookupSources } from './WebLookup';
import { fetchTestAssets } from './TestAssets';
import { ExperimentHint } from "./ExperimentHint";
import { SuggestedMessageInput } from "./SuggestedMessageInput";
import { QuestionMentorChips } from "./QuestionMentorChips";
import { mentorsForQuestion } from "@/lib/question-mentors";
import { experimentHintReply } from "@/lib/workspace/experiment-onboarding";
import { ProductContextMenu } from './ProductContextMenu';
import { useAccount } from './AccountState';
import { currentWorkspaceId } from '@/lib/workspace/local-storage';
import dynamic from 'next/dynamic';
import { CallIcon } from './CallIcon';

const ROAST_DRAFT_HINT = 'Fill in the brackets or replace the example with your own question.';
const VoiceCallDialog = dynamic(() => import('./VoiceCallDialog').then(module => module.VoiceCallDialog), { ssr: false });

// Minimal typing for the Web Speech API (Chrome/Edge/Safari; prefixed in WebKit).
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const noopSubscribe = () => () => {};

function getRecognition(): (new () => Recognition) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function Chat({ founder, roster, attributionArticles = [], teamStarters = [] }: { founder: Founder; roster: Founder[]; attributionArticles?: string[]; teamStarters?: TeamStarter[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slugs = useMemo(() => roster.map(persona => persona.slug), [roster]);
  const snapshot = useChatHistory(slugs);
  const account = useAccount();
  const accountId = account.user?.id || null;
  const apps = useAppProfiles();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeSidebar = useCallback(() => setMobileOpen(false), []);
  const requestedId = searchParams.get("chat");
  const linkedReply = searchParams.get("reply");
  const startCall = searchParams.get("call") === "1";
  const urlMode = searchParams.get("mode");
  const roastStarter = searchParams.get('starter') === 'free-roast' && founder.slug === 'marc-louvion';
  // The homepage roast box can open a team hosted by any founder the visitor picked.
  const teamRoastStarter = searchParams.get('starter') === 'team-roast';
  const teamStarter = teamStarters.find(example => example.id === searchParams.get('team') && example.mentors[0] === founder.slug);
  // A shared chat's "chat with these mentors" link: /chat/<host>?with=<guest>,<guest>
  const withParam = searchParams.get('with');
  const groupGuests = useMemo(() => withParam === null ? null
    : [...new Set(withParam.split(',').filter(slug => slug !== founder.slug && slugs.includes(slug)))].slice(0, MAX_GUEST_MENTORS), [withParam, founder.slug, slugs]);
  const defaultMode: ModeId = MODES.some(mode => mode.id === urlMode) ? urlMode as ModeId : isPaywallExpert(founder) ? "roast" : "normal";
  const chats = personaConversations(snapshot, founder.slug);
  const active = chats.find(chat => chat.id === requestedId);

  useEffect(() => {
    if (!account.ready || !snapshot.ready || !apps.ready || active || (requestedId && linkedReply !== null)) return;
    const repository = getChatHistory(slugs);
    if (teamStarter) {
      const chat = openTeamStarter(repository, teamStarter, apps.defaultId);
      router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
      return;
    }
    if (groupGuests) {
      const chat = openMentorGroup(repository, founder.slug, groupGuests, apps.defaultId);
      router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
      return;
    }
    if (teamRoastStarter) {
      const chat = openTeamRoast(repository, founder.slug);
      router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
      return;
    }
    if (roastStarter) {
      const chat = openRoastStarter(repository);
      router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
      return;
    }
    // Re-read before creating, including during React's development effect replay.
    const existing = personaConversations(repository.getSnapshot(), founder.slug)[0];
    const chat = existing ?? repository.create(founder.slug, defaultMode, apps.defaultId);
    if (urlMode && existing) repository.update(chat.slug, chat.id, { messages: chat.messages, draft: chat.draft, mode: defaultMode });
    router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
  }, [account.ready, snapshot.ready, apps.ready, apps.defaultId, active, founder.slug, defaultMode, urlMode, roastStarter, teamRoastStarter, teamStarter, groupGuests, slugs, router, requestedId, linkedReply]);

  // Drop the one-shot call flag so a reload does not reopen the call.
  useEffect(() => {
    if (startCall && active) router.replace(`/chat/${founder.slug}?chat=${active.id}`, { scroll: false });
  }, [startCall, active, founder.slug, router]);

  const selectChat = useCallback((chat: Conversation) => {
    router.push(`/chat/${chat.slug}?chat=${chat.id}`, { scroll: false });
    setMobileOpen(false);
  }, [router]);
  const newChat = useCallback((slug: string) => {
    const persona = roster.find(item => item.slug === slug)!;
    const chat = getChatHistory(slugs).create(slug, isPaywallExpert(persona) ? "roast" : "normal", getAppProfiles().getSnapshot().defaultId);
    selectChat(chat);
  }, [roster, slugs, selectChat]);
  const saveChat = useCallback((changes: ConversationChanges) => {
    if (requestedId && currentWorkspaceId() === accountId) getChatHistory(slugs).update(founder.slug, requestedId, changes);
  }, [accountId, founder.slug, requestedId, slugs]);
  const titleChat = useCallback((changes: ConversationChanges, connection: TitleConnection) => {
    if (!requestedId || currentWorkspaceId() !== accountId) return;
    const repository = getChatHistory(slugs);
    repository.update(founder.slug, requestedId, changes);
    void generateChatTitle(repository, founder.slug, requestedId, connection);
  }, [accountId, founder.slug, requestedId, slugs]);

  return <div className="flex h-dvh overflow-hidden">
    <PersonaSidebar founder={founder} roster={roster} snapshot={snapshot} activeId={active?.id}
      mobileOpen={mobileOpen} onClose={closeSidebar} onSelect={selectChat} onNew={newChat}
      onRename={(chat, title) => getChatHistory(slugs).rename(chat.slug, chat.id, title)}
      onDelete={chat => getChatHistory(slugs).trash(chat.slug, chat.id)}
      onRestore={chat => getChatHistory(slugs).restore(chat.slug, chat.id)} />
    {active ? <ConversationView key={`${accountId || 'guest'}/${founder.slug}/${active.id}`} founder={founder} roster={roster} attributionArticles={attributionArticles} thread={active} linkedReply={linkedReply} startCall={startCall}
      onSave={saveChat} onTitle={titleChat} onNew={() => newChat(founder.slug)} onOpenHistory={() => setMobileOpen(true)} historyWarning={snapshot.error} />
      : <main className="min-w-0 flex-1 overflow-y-auto p-6 sm:p-10"><div className="mx-auto max-w-xl">
          <p className="text-sm text-muted">AI mentor</p>
          <h1 className="mt-2 text-3xl font-semibold">{founder.name}</h1>
          <p className="mt-4 leading-7 text-muted">{founder.bio}</p>
          <p className="mt-5 text-sm text-dim" role="status">{requestedId && linkedReply !== null && account.ready && snapshot.ready && apps.ready
            ? <>This original chat is unavailable here. <Link href="/workspace" className="underline">Back to Workspace</Link></>
            : "Opening your conversation…"}</p>
        </div></main>}
  </div>;
}

function ConversationView({ founder, roster, attributionArticles, thread, linkedReply, startCall, onSave, onTitle, onNew, onOpenHistory, historyWarning }: {
  founder: Founder; roster: Founder[]; attributionArticles: string[]; thread: Conversation; linkedReply: string | null; startCall?: boolean; onSave: (changes: ConversationChanges) => void;
  onTitle: (changes: ConversationChanges, connection: TitleConnection) => void;
  onNew: () => void; onOpenHistory: () => void; historyWarning: string | null;
}) {
  const settings = useSettings();
  const [dossierExpanded, setDossierExpanded] = useDossierPanel();
  const dossierToggleRef = useRef<HTMLButtonElement>(null);
  const apps = useAppProfiles();
  const [appProfileId, setAppProfileId] = useState<string | null>(thread.appProfileId || null);
  const appProfile = apps.profiles.find(p => p.id === appProfileId);
  const conn = activeConnection(settings);
  const [messages, setMessages] = useState<Msg[]>(thread.messages);
  const [freeRoastDone, setFreeRoastDone] = useState(false);
  const [mode, setMode] = useState<ModeId>(thread.mode);
  const [input, setInput] = useState(thread.draft);
  const [mediaChoices, setMediaChoices] = useState<StoreChoices>({});
  const media = turnStoreMedia(input, mediaChoices);
  const [optionsPanel, setOptionsPanel] = useState<'product' | 'team' | 'search' | null>(null);
  function toggleOptions(panel: 'product' | 'team' | 'search') {
    setOptionsPanel(current => current === panel ? null : panel);
  }
  const productTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (optionsPanel !== 'product') return;
    function outside(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && !target.closest('#chat-product-options, [aria-controls="chat-product-options"], dialog')) setOptionsPanel(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('dialog:modal')) {
        setOptionsPanel(null); productTrigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [optionsPanel]);
  const [caret, setCaret] = useState(thread.draft.length);
  const [mentionDismissed, setMentionDismissed] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [hiddenQuestionMentors, setHiddenQuestionMentors] = useState('');
  const [mentorSlugs, setMentorSlugs] = useState(thread.mentorSlugs || []);
  const guests = conversationMentors(input, roster, founder.slug, mentorSlugs);
  const [referral, setReferral] = useState<Founder | null>(null);
  const referralJoined = !!referral && (referral.slug === founder.slug || mentorSlugs.includes(referral.slug));
  const referralFull = guests.length >= MAX_GUEST_MENTORS && !guests.some(guest => guest.slug === referral?.slug);
  const [expandedTeam, setExpandedTeam] = useState(() => guests.length >= DEFAULT_MENTOR_TEAM_SIZE);
  const pickerLimit = expandedTeam ? MAX_GUEST_MENTORS : DEFAULT_MENTOR_TEAM_SIZE - 1;
  const mention = !mentionDismissed ? mentionAtCaret(input, caret) : null;
  // Mentors who fit the question being typed: local topic match, no model call. Never more than the free team slots.
  const questionMentors = mentorsForQuestion(input, roster, [founder.slug, ...guests.map(p => p.slug)], appProfile?.productType, Math.min(DEFAULT_MENTOR_TEAM_SIZE, Math.max(0, pickerLimit - guests.length)));
  const questionMentorsKey = questionMentors.map(match => match.persona.slug).join(',');
  const pickerSuggestions = mention && !mention.query ? questionMentors : [];
  const mentorOptions = [...pickerSuggestions.map(match => match.persona), ...mentorMatches(roster, mention?.query || '', [founder.slug, ...guests.map(p => p.slug)])
    .filter(persona => !pickerSuggestions.some(match => match.persona.slug === persona.slug))].slice(0, 8);
  const activeMentionIndex = Math.min(mentionIndex, Math.max(0, mentorOptions.length - 1));
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [video, setVideo] = useState<PreparedVideo | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [audioStatus, setAudioStatus] = useState("");
  const [prepareStatus, setPrepareStatus] = useState("");
  const prepareAbort = useRef<AbortController | null>(null);
  const videoUrls = useRef(new Set<string>());
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const preparingRef = useRef(false);
  const [streaming, setStreaming] = useState(false);
  const experimentHintIndex = experimentHintReply(messages, streaming, apps.profiles.some(profile => profile.memories?.some(memory => memory.kind === "experiment" || memory.kind === "result")));
  // A check-in's "Answer on a voice call" link opens the call with the same test and draft as the chat.
  const [callOpen, setCallOpen] = useState(!!startCall);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { scrollRef, contentRef, replySpaceRef, following, beginReply, jumpToLatest, scrollEvents } = useChatScroll(messages, error, streaming, linkedReply);
  const [listening, setListening] = useState(false);
  const voiceSupported = useSyncExternalStore(noopSubscribe, () => !!getRecognition(), () => false);
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = sessionStorage.getItem(`sauce.review.assets.${thread.id}`); } catch { return; }
    if (!raw) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate saved review assets from external session storage
    preparingRef.current = true; setPreparing(true); setPrepareStatus('Loading saved pictures…');
    const controller = new AbortController();
    void (async () => {
      try {
        const target = JSON.parse(raw!);
        if (target.product !== thread.appProfileId || !target.memory) return;
        const assets = await fetchTestAssets(target.product, target.memory, controller.signal);
        const files = await Promise.all(assets.map(async asset => {
          const response = await fetch(asset.url, { signal: controller.signal }); if (!response.ok) throw new Error('Picture unavailable.');
          return new File([await response.blob()], `${asset.stage}: ${asset.name}`, { type: 'image/jpeg' });
        }));
        const prepared = await prepareChatImages(files, { history: [], signal: controller.signal });
        if (!controller.signal.aborted) { setImages(prepared); sessionStorage.removeItem(`sauce.review.assets.${thread.id}`); }
      } catch { if (!controller.signal.aborted) setError('Your review draft is ready, but saved pictures could not be attached. Reattach them before asking for a visual comparison.'); }
      finally { if (!controller.signal.aborted) { preparingRef.current = false; setPreparing(false); setPrepareStatus(''); } }
    })();
    return () => controller.abort();
  }, [thread.id, thread.appProfileId]);

  function updateInput(value: string, position: number) {
    if (error === ROAST_DRAFT_HINT) setError(null);
    setInput(value); setCaret(position); setMentionDismissed(false); setMentionIndex(0);
  }

  function pickMentor(persona: Founder) {
    if (!mention || guests.length >= pickerLimit) return;
    const before = input.slice(0, mention.start);
    const insertion = `@${persona.slug} `;
    updateInput(before + insertion + input.slice(mention.end), before.length + insertion.length);
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.setSelectionRange(before.length + insertion.length, before.length + insertion.length); });
  }

  function inviteSuggestedMentor(persona: Founder) {
    if (guests.length >= pickerLimit) return;
    const insertion = `@${persona.slug} `;
    const position = Math.min(caret, input.length) + insertion.length;
    updateInput(insertion + input, position);
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.setSelectionRange(position, position); });
  }

  function openMentors() {
    setOptionsPanel(null);
    const position = inputRef.current?.selectionStart ?? input.length;
    const before = input.slice(0, position);
    const insertion = `${before && !/\s$/.test(before) ? ' ' : ''}@`;
    updateInput(before + insertion + input.slice(position), before.length + insertion.length);
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.setSelectionRange(before.length + insertion.length, before.length + insertion.length); });
  }

  async function addMedia(files: File[]) {
    if (!files.length || preparingRef.current || sendingRef.current || transcribing) return;
    const videoFiles = files.filter(f => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm)$/i.test(f.name));
    const imageFiles = files.filter(f => !videoFiles.includes(f));
    if (videoFiles.length + (video ? 1 : 0) > 1) { setError("Attach one video per message. Remove the current video to replace it."); return; }
    preparingRef.current = true;
    setPreparing(true); setPrepareStatus("Preparing pictures…"); setError(null);
    const controller = new AbortController(); prepareAbort.current = controller;
    let clip: PreparedVideo | null = null;
    try {
      clip = videoFiles[0] ? await prepareVideo(videoFiles[0], controller.signal, setPrepareStatus) : null;
      const prepared = await prepareChatImages([...images, ...imageFiles], {
        history: messages, video: clip || video, signal: controller.signal, onProgress: setPrepareStatus,
        reservedScreenshots: appProfile && media.screenshots ? appProfile.selectedScreenshots.length : 0,
      });
      controller.signal.throwIfAborted();
      setImages(prepared);
      if (clip) { videoUrls.current.add(clip.previewUrl); setVideo(clip); }
    } catch (e) {
      if (clip) for (const url of [clip.previewUrl, clip.audioPreviewUrl]) if (url) URL.revokeObjectURL(url);
      if (!controller.signal.aborted) setError((e as Error).message);
    }
    finally { preparingRef.current = false; setPreparing(false); prepareAbort.current = null; }
  }

  async function addStorePreview(preview: StorePreview) {
    if (!appProfile || preparingRef.current || sendingRef.current || transcribing) return;
    if (video) { setError("Remove or send the current video before reviewing another preview."); return; }
    preparingRef.current = true; setPreparing(true); setError(null);
    const controller = new AbortController(); prepareAbort.current = controller;
    try {
      const clip = await prepareStorePreview(preview, appProfile.name, controller.signal, setPrepareStatus);
      videoUrls.current.add(clip.previewUrl); if (clip.audioPreviewUrl) videoUrls.current.add(clip.audioPreviewUrl); setVideo(clip);
      setMediaChoices(current => ({ ...current, preview: true, previewUrl: preview.url }));
      if (!input.trim()) setInput("Review my store preview. What should I keep, change, or test first?");
    } catch (e) { if (!controller.signal.aborted) setError((e as Error).message); }
    finally { preparingRef.current = false; setPreparing(false); prepareAbort.current = null; }
  }

  function removeVideo() {
    if (video) { for (const url of [video.previewUrl, video.audioPreviewUrl]) if (url) { URL.revokeObjectURL(url); videoUrls.current.delete(url); } }
    if (video?.storePreviewUrl) setMediaChoices(current => ({ ...current, preview: false, previewUrl: undefined }));
    setVideo(null); setTranscribing(false);
  }
  function selectProduct(id: string | null) {
    if (id !== appProfileId) { setMediaChoices({}); if (video?.storePreviewUrl) removeVideo(); }
    setAppProfileId(id);
  }
  useEffect(() => {
    const select = (event: Event) => {
      if (!sendingRef.current) selectProduct((event as CustomEvent<string | null>).detail);
    };
    window.addEventListener('sauce:use-app', select);
    return () => window.removeEventListener('sauce:use-app', select);
  });
  useEffect(() => {
    const urls = videoUrls.current;
    return () => { prepareAbort.current?.abort(); for (const url of urls) URL.revokeObjectURL(url); urls.clear(); };
  }, []);

  function toggleVoice() {
    if (recognitionRef.current) {
      recognitionRef.current?.stop();
      return;
    }
    const Ctor = getRecognition();
    if (!Ctor) {
      setError("Voice input isn't supported in this browser. Try Chrome, Edge or Safari.");
      return;
    }
    const rec = new Ctor();
    rec.lang = navigator.language || "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    const base = input.trim();
    rec.onresult = (e) => {
      const spoken = Array.from(e.results).map(r => r[0].transcript.trim()).join(" ").trim();
      setInput(base && spoken ? `${base} ${spoken}` : base || spoken);
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("Microphone access is blocked. Allow it in your browser's site settings to use voice.");
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        setError(`Voice input stopped (${e.error}).`);
      }
    };
    rec.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      inputRef.current?.focus();
    };
    recognitionRef.current = rec;
    setError(null);
    setListening(true);
    try { rec.start(); }
    catch { recognitionRef.current = null; setListening(false); setError("Couldn't start voice input. Check microphone access and try again."); }
  }

  useEffect(() => () => {
    abortRef.current?.abort();
    const rec = recognitionRef.current;
    if (rec) { rec.onresult = null; rec.onend = null; rec.onerror = null; rec.abort(); }
  }, []);

  const contentSource = useMemo(() => releasedContentAttribution(thread.contentSource, attributionArticles), [thread.contentSource, attributionArticles]);
  const latestConversation = useRef<ConversationChanges>({ messages: thread.messages, mode: thread.mode, draft: thread.draft, appProfileId: thread.appProfileId || null, mentorSlugs: thread.mentorSlugs });
  useEffect(() => {
    latestConversation.current = { messages, mode, draft: input, appProfileId, mentorSlugs };
    const timer = window.setTimeout(() => onSave(latestConversation.current), 200);
    return () => window.clearTimeout(timer);
  }, [messages, mode, input, appProfileId, mentorSlugs, onSave]);

  const titleProvider = conn?.provider, titleModel = conn?.model, titleKey = conn?.apiKey;
  useEffect(() => {
    if (callOpen || streaming || sendingRef.current || !titleProvider || !titleModel || !titleKey) return;
    onTitle(latestConversation.current, { provider: titleProvider, model: titleModel, apiKey: titleKey });
  }, [messages, streaming, callOpen, titleProvider, titleModel, titleKey, onTitle]);

  // Flush drafts and partial replies when switching chats or leaving the page.
  // The keyed component and captured thread ID keep late streams in their original chat.
  useEffect(() => {
    const flush = () => onSave(latestConversation.current);
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, [onSave]);

  const send = useCallback(
    async (text: string) => {
      const wanted = turnStoreMedia(text, mediaChoices);
      const hasMedia = images.length > 0 || Boolean(video && (!video.storePreviewUrl || wanted.preview)) || !!(appProfile && (wanted.screenshots || wanted.preview));
      if ((!text.trim() && !hasMedia) || sendingRef.current || preparingRef.current || transcribing) return;
      const content = thread.entry === ROAST_ENTRY && !messages.length ? roastOpeningMessage(text, hasMedia) : text.trim();
      if (content === null) {
        setError(ROAST_DRAFT_HINT);
        inputRef.current?.focus();
        return;
      }
      if (appProfileId && !appProfile) { setError("This product profile was removed. Choose another product or No product context before sending."); return; }
      // A keyless visitor's first message in a new chat is the free roast.
      const invited = conversationMentors(content, roster, founder.slug, mentorSlugs);
      // A team's opening round can also be free: one reply per mentor, from the same daily allowance.
      const userTurns = messages.filter(m => m.role === "user").length, freeLeft = FREE_REPLIES_PER_DAY - freeRepliesUsed();
      const freeTeam = invited.length > 0 && !userTurns && invited.length < FREE_TEAM_SIZE && freeLeft > 0;
      const freeRoast = !conn && !video && !(appProfile && wanted.preview) && (invited.length ? freeTeam : userTurns < FREE_REPLIES_PER_DAY && !freeRoastUsed());
      let freeAnswered = false, freeAnsweredReplies = 0;
      const connection = conn ?? (freeRoast ? FREE_CONNECTION : null);
      if (!connection) {
        recordChatEngagement(thread.id, founder.slug, 'connection_needed', thread.entry || 'standard', 'connected', contentSource);
        openSettings();
        return;
      }
      if (hasMedia && !connectionHasImages(connection)) {
        setError(imageConnectionError(connection));
        return;
      }
      if (invited.length > MAX_GUEST_MENTORS) { setError(`Invite up to ${MAX_GUEST_MENTORS + 1} mentors including your host.`); return; }
      const team = [founder, ...invited];
      const participants = team.map(person => person.slug);
      const lastSpeaker = messages.findLast(m => m.role === 'assistant' && m.content.trim() && (!m.replyStatus || m.replyStatus === 'complete'))?.personaSlug;
      // A free team round answers with as many mentors as the visitor has free replies left today.
      const respondents = chatRespondents(content, team, lastSpeaker).slice(0, freeRoast && invited.length ? freeLeft : undefined);
      if (!respondents.length) { setError('Choose at least one mentor to answer.'); return; }
      if (messages.length + 1 + respondents.length > 40) { setError("This conversation is full. Start a new chat to keep going."); return; }
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
      }
      setError(null);
      countUsage({ name: 'Message Sent', props: { persona: founder.slug, mode } });
      countUsage({ name: 'Mentor Round', props: { mentors: participants.length, attachment: video ? 'video' : images.length ? 'images' : 'none' } });
      sendingRef.current = true;
      setMentionDismissed(true);
      setInput(""); setImages([]); setVideo(null);
      beginReply(messages.length + 1);
      const history: Msg[] = [...messages, { role: "user", content: content || (video || wanted.preview ? "Review this video." : "Review these pictures."), ...(images.length ? { images } : {}), ...(video ? { video } : {}) }];
      const queued: Msg[] = respondents.map(slug => ({ role: "assistant", personaSlug: slug, content: "", mode, replyStatus: "queued" }));
      setMessages([...history, ...queued]);
      setStreaming(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const user = await prepareProductTurn({ text: history[history.length - 1].content, profile: appProfile, choices: mediaChoices, history: messages, images, video, connection, signal: ctrl.signal, progress: setAudioStatus });
        for (const url of [user.video?.previewUrl, user.video?.audioPreviewUrl]) if (url) videoUrls.current.add(url);
        history[history.length - 1] = user;
        setMediaChoices({}); setMessages([...history, ...queued]); setAudioStatus("");
        recordConversationUsage(thread.id, participants, !messages.length, 'text', thread.entry || 'standard', contentSource);
        recordChatEngagement(thread.id, founder.slug, messages.length ? 'submitted' : 'first_submitted', thread.entry || 'standard', freeRoast ? 'free' : 'connected', contentSource);
        if (conn && !messages.length) countUsage({ name: 'Connected Chat Started', props: { persona: founder.slug } });
        await runMentorRound({ backups: backupConnections(settings), history, hostSlug: founder.slug, participants, respondents, connection, mode, signal: ctrl.signal,
          hybridSearch: settings.hybridSearch !== false,
          lookup: { mode: webMode(settings.webMode), connection: searchConnection(settings) },
          onLookupStatus: setAudioStatus,
          onLookup: lookup => {
            history[history.length - 1] = { ...history[history.length - 1], webLookup: lookup };
            setMessages([...history, ...queued]);
          },
          onReply: (slug, reply) => {
            if (reply.replyStatus === 'complete' && splitReply(reply.content).text.trim()) {
              freeAnswered = true; freeAnsweredReplies++;
              recordChatEngagement(thread.id, founder.slug, 'reply_complete', thread.entry || 'standard', freeRoast ? 'free' : 'connected', contentSource);
            }
            if (reply.replyStatus === 'error') recordChatEngagement(thread.id, founder.slug, 'reply_failed', thread.entry || 'standard', freeRoast ? 'free' : 'connected', contentSource);
            setMessages(previous => {
              const next = previous.slice();
              next[history.length + respondents.indexOf(slug)] = reply;
              return next;
            });
          },
        });
        // The server enforces the limit; locally, only an answered free roast shows the "that was it" note.
        if (freeRoast) {
          // The server enforces the real count; locally, count answered mentors (at least one, as before).
          markFreeRoastUsed(Math.max(1, freeAnsweredReplies)); setFreeRoastDone(freeAnswered);
          countUsage({ name: 'Free Roast', props: { persona: founder.slug, answered: freeAnswered } });
        }
      } catch (e) {
        if (!ctrl.signal.aborted) setError((e as Error).message);
        // Context or audio preparation failed before any mentor request; restore the unsent material.
        setMessages(messages); setInput(text); setImages(images); setVideo(video); setMediaChoices(mediaChoices);
      } finally {
        setAudioStatus(""); setStreaming(false); sendingRef.current = false; abortRef.current = null;
        inputRef.current?.focus({ preventScroll: true });
      }
    },
    [thread.id, thread.entry, contentSource, conn, founder, roster, mentorSlugs, messages, mode, images, video, mediaChoices, transcribing, appProfile, appProfileId, settings, beginReply, setImages, setVideo, setError],
  );

  // The homepage roast box already asked: send its question once, as soon as the team chat opens.
  const roastImagesFor = useRef<string | null>(null);
  useEffect(() => {
    if (thread.entry !== TEAM_ROAST_ENTRY || messages.length || !input.trim()) return;
    // Screenshots from the box join first; the render that has them in state sends.
    if (hasTeamRoastImages(thread.id)) {
      roastImagesFor.current = thread.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- screenshots handed over from the homepage box in session storage
      setImages(takeTeamRoastImages(thread.id));
      return;
    }
    if (roastImagesFor.current === thread.id && !images.length) return;
    // Claimed when the timer fires, so an effect replay that clears it cannot lose the send.
    const timer = setTimeout(() => { if (claimTeamRoastAutosend(thread.id)) void send(input); }, 0);
    return () => clearTimeout(timer);
  }, [thread.entry, thread.id, messages.length, input, images, send]);

  async function retryReply(index: number) {
    if (sendingRef.current || preparingRef.current || transcribing) return;
    if (!conn) { openSettings(); return; }
    const retry = mentorRetryContext(messages, index, founder.slug);
    if (!retry) return;
    const { history, userIndex, slug, participants, round } = retry;
    const ctrl = new AbortController(); abortRef.current = ctrl;
    sendingRef.current = true; setStreaming(true); setError(null);
    try {
      const context = history[userIndex].appContext;
      if (context) {
        setAudioStatus("Preparing saved product context…");
        history[userIndex] = await restoreProductMedia(history[userIndex], history.slice(0, userIndex), conn, ctrl.signal, setAudioStatus);
        for (const url of [history[userIndex].video?.previewUrl, history[userIndex].video?.audioPreviewUrl]) if (url) videoUrls.current.add(url);
        setMessages(previous => previous.map((message, i) => i === userIndex ? history[userIndex] : message));
        setAudioStatus("");
      }
      await runMentorRound({ backups: backupConnections(settings), history, hostSlug: founder.slug, participants, respondents: [slug], round, connection: conn, deviceWebMode: webMode(settings.webMode), mode: messages[index].mode || mode, signal: ctrl.signal,
        hybridSearch: settings.hybridSearch !== false,
        onReply: (_, reply) => {
          if (reply.replyStatus === 'complete' && splitReply(reply.content).text.trim()) recordChatEngagement(thread.id, founder.slug, 'reply_complete', thread.entry || 'standard', 'connected', contentSource);
          if (reply.replyStatus === 'error') recordChatEngagement(thread.id, founder.slug, 'reply_failed', thread.entry || 'standard', 'connected', contentSource);
          setMessages(previous => previous.map((message, i) => i === index ? reply : message));
        },
      });
    } catch (e) { if (!ctrl.signal.aborted) setError((e as Error).message); } finally { setAudioStatus(""); sendingRef.current = false; setStreaming(false); abortRef.current = null; }
  }

  function stop() {
    abortRef.current?.abort();
  }

  const lastQuestion = messages.findLast(message => message.role === "user")?.content || "";
  const followupTeam = [founder, ...conversationMentors(lastQuestion, roster, founder.slug, mentorSlugs)];
  const suggestions = streaming || error ? [] : mentorFollowups(messages, followupTeam);

  const designMentor = !streaming && !error && showProductDesignAction(messages, [founder.slug, ...guests.map(p => p.slug)])
    ? roster.find(p => p.slug === PRODUCT_DESIGN_MENTOR) : undefined;
  const composerSuggestions = video ? ["Review this video. What should I keep, change, or test first?"]
    : images.length ? ["Review these images. What should I keep, change, or test first?"]
    : messages.length ? suggestions.map(suggestion => suggestion.draft)
    : appProfile ? [`What should I test next for ${appProfile.name}?`, ...founder.starters] : founder.starters;

  return (
    <ChatImageViewer>
      {referral && <MentorInviteDialog mentor={referral} alreadyJoined={referralJoined} full={referralFull}
        onClose={() => setReferral(null)} onInvite={() => {
          if (referralJoined || referralFull) return;
          setMentorSlugs(current => current.includes(referral.slug) ? current : [...current, referral.slug]);
          if (guests.length >= DEFAULT_MENTOR_TEAM_SIZE - 1) setExpandedTeam(true);
          setReferral(null);
        }} />}
      {/* Conversation */}
      {callOpen && <VoiceCallDialog threadId={thread.id} checkIn={thread.checkIn} initialText={thread.checkIn && !messages.length ? input : undefined} founder={founder} roster={roster} participants={guests} mode={mode} history={messages} appProfile={appProfile} onAppChange={selectProduct} onModeChange={setMode} onPeopleChange={people => {
        setMentorSlugs(people.filter(person => person.slug !== founder.slug).map(person => person.slug));
        setInput(current => guests.filter(person => !people.some(p => p.slug === person.slug)).reduce((text, person) => removeMention(text, person), current));
        setMentionDismissed(true);
        if (people.length >= DEFAULT_MENTOR_TEAM_SIZE) setExpandedTeam(true);
      }} onMessages={next => {
        if (next.length === 1 && next[0].role === 'user') recordConversationUsage(thread.id, [founder.slug], true, 'voice', thread.entry || 'standard', contentSource);
        for (const message of next) for (const url of [message.video?.previewUrl, message.video?.audioPreviewUrl]) if (url?.startsWith('blob:')) videoUrls.current.add(url);
        setMessages(next);
      }} onClose={() => setCallOpen(false)} />}
      <main className="relative flex min-w-0 flex-1 flex-col bg-bg">
        <header className="relative z-10 flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
          <button onClick={onOpenHistory} className="lg:hidden rounded-lg p-1.5 text-muted hover:text-text" aria-label="Open chat history"><HistoryIcon name="sidebar" /></button>
          <Avatar src={founder.avatar} name={founder.name} size={36} accent={founder.accent} ring eager />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight">{founder.name}</p>
            <p className="truncate text-xs text-dim" title={personaSubtitle(founder)}>{thread.title}</p>
          </div>
          <ShareChat key={thread.id} threadId={thread.id} host={founder.slug} messages={messages} />
          <button onClick={onNew} aria-label="Start a new conversation" title="New chat" className="chat-primary-action rounded-lg p-2"><HistoryIcon name="plus" /></button>
          <button disabled={streaming || preparing || transcribing || listening} onClick={() => setCallOpen(true)} aria-label={`Call ${founder.name}`} title={`Voice call with ${founder.name}’s AI mentor`} className="flex items-center gap-2 rounded-full border border-[#3f3f46] bg-[#242428] px-3 py-2 text-sm text-[#f4f4f5] hover:bg-[#323238] disabled:opacity-40"><CallIcon size={17} /><span className="hidden sm:inline">Call</span></button>
          <SettingsButton compact />
          <button ref={dossierToggleRef} type="button" onClick={() => setDossierExpanded(!dossierExpanded)}
            aria-expanded={dossierExpanded} aria-controls="persona-dossier"
            className="hidden xl:inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-muted hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-sauce"
            title={dossierExpanded ? "Hide persona details and sources" : "Show persona details and sources"}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M15 4v16" /></svg>
            {dossierExpanded ? "Hide details" : "Show details"}
          </button>
        </header>

        <div
          ref={scrollRef}
          {...scrollEvents}
          role="region"
          aria-label="Conversation messages"
          tabIndex={0}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-y-contain scroll-pb-16 [overflow-anchor:none] outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-sauce"
        >
          <div ref={contentRef} className="mx-auto w-full max-w-3xl px-4 sm:px-6 pb-16 pt-8">
            <div className="mb-5 flex flex-wrap gap-2">
              <Link href="/start" className="inline-flex rounded-full border border-line px-3 py-2 text-xs text-muted hover:text-text hover:bg-panel-strong bg-panel">Find the right mentors for a problem ↗</Link>
              <a href="#about" className="inline-flex rounded-full border border-line px-3 py-2 text-xs text-muted hover:text-text hover:bg-panel-strong bg-panel">About {founder.name} & sources ↓</a>
            </div>
            {historyWarning && <p role="alert" className="mb-5 rounded-xl border border-[#5d492f] bg-[#322819] px-4 py-3 text-xs text-amber-200">{historyWarning}</p>}
            {thread.checkIn && <CheckInCard link={thread.checkIn} />}
            {messages.length === 0 && thread.entry === ROAST_ENTRY ? (
              <div className="rounded-2xl border border-line bg-panel p-5">
                <p className="text-xs font-medium text-sauce">Your first roast with Marc</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">What are you building?</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">Make the draft below yours: add your idea and who it helps. Marc’s AI mentor will challenge the assumptions and suggest a first test.</p>
                <p className="mt-3 text-xs leading-relaxed text-muted">Screenshots are optional. Your review and two follow-ups need no API key, while the daily allowance is available. Save a useful next step as a test in Workspace.</p>
                <button type="button" onClick={() => inputRef.current?.focus()} className="mt-4 rounded-full border border-line bg-panel-strong px-4 py-2.5 text-sm font-medium hover:border-line-strong">Edit my idea ↓</button>
              </div>
            ) : messages.length === 0 ? (
              <EmptyState founder={founder} onPick={send} onUpload={() => fileRef.current?.click()} />
            ) : (
              <div className="space-y-7">
                {messages.map((m, i) => (
                  <div key={i} data-chat-message={i} data-chat-role={m.role} tabIndex={-1} className="rounded-lg focus-visible:outline-2 focus-visible:outline-sauce">
                    <Message team={mentorSlugs} origin={{ hostSlug: founder.slug, chatId: thread.id, messageIndex: i }}
                      onPrepare={prompt=>{if(input.trim() || streaming || listening)return false;updateInput(prompt,prompt.length);requestAnimationFrame(()=>inputRef.current?.focus());return true;}}
                      showExperimentHint={i === experimentHintIndex}
                      msg={m} roster={roster} onMentorClick={setReferral}
                      founder={roster.find(persona => persona.slug === m.personaSlug) || founder}
                      pending={streaming && m.replyStatus === "pending"}
                      waiting={i > messages.findLastIndex(message => message.role === "user") + 1}
                      onRetry={() => retryReply(i)} retryDisabled={streaming || preparing || transcribing}
                      app={messages.slice(0, i).findLast(message => message.role === "user")?.appContext}
                    />
                  </div>
                ))}
              </div>
            )}

            {designMentor && <button type="button" onClick={() => setReferral(designMentor)} className="mt-4 cursor-pointer rounded-full border border-line bg-panel px-4 py-2 text-sm hover:bg-panel-strong">Invite Tim Gabe for a design review</button>}
            <ChatSponsorPlacement conversationId={`${founder.slug}/${thread.id}`} messages={messages} streaming={streaming} />

            {freeRoastDone && !conn && (
              <div role="status" className="mt-6 rounded-2xl border border-sauce bg-sauce-soft px-4 py-3 text-sm text-text">
                {Math.max(0, FREE_REPLIES_PER_DAY - freeRepliesUsed()) > 0 ? "Ask a follow-up below, or keep going with your ChatGPT, Claude or Grok plan." : "Keep going with your ChatGPT, Claude or Grok plan, or your API key."}{" "}
                <button onClick={() => openSettings()} className="font-semibold underline underline-offset-4">Connect your AI</button>
              </div>
            )}

            {suggestions.length > 0 && <FollowupQuestions suggestions={suggestions} value={input}
              disabled={listening || preparing || transcribing} onChoose={next => {
                updateInput(next, next.length);
                inputRef.current?.focus();
              }} />}
            <div ref={replySpaceRef} aria-hidden="true" />
          </div>
        </div>

        {/* Composer */}
        <div className="relative z-10 border-t border-line bg-bg">
          {/* Overlay, not in flow: showing it must not resize the message list, or it shakes at the bottom. */}
          {/* The list's scroll-pb-16 keeps anything scrolled into view (e.g. the replace-draft choice) clear of it. */}
          {!following && messages.length > 0 && <button type="button" onClick={jumpToLatest} className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#45454d] bg-[#25252c] px-4 py-2 text-xs font-medium text-text shadow-lg hover:bg-[#33333c]">↓ Jump to latest</button>}
          <div className="chat-composer-tools relative mx-auto w-full max-w-3xl px-4 sm:px-6 pt-3 pb-4">
            <div className="chat-controls" role="group" aria-label="Chat options">
              <button ref={productTrigger} type="button" aria-expanded={optionsPanel === 'product'} aria-controls="chat-product-options" onClick={() => toggleOptions('product')}>
                <span className="chat-control-label">Product</span><span className="chat-control-value">{appProfile?.name || 'Add product'}</span>
              </button>
              <ReplyModePicker mode={mode} onChange={setMode} label="Chat mode" />
              <button type="button" aria-expanded={optionsPanel === 'team'} aria-controls="chat-team-options" onClick={() => toggleOptions('team')}>
                <span className="chat-control-label">Team</span><span className="chat-control-value">{guests.length + 1} mentor{guests.length !== 0 && 's'}</span>
              </button>
              <button type="button" aria-expanded={optionsPanel === 'search'} aria-controls="chat-search-options" onClick={() => toggleOptions('search')}>Web search</button>
            </div>
            <div id="chat-product-options" className="chat-options-panel chat-product-panel" hidden={optionsPanel !== 'product'}>
              <ProductContextMenu profiles={apps.profiles} selectedId={appProfileId} disabled={streaming} onEdit={selectProduct} onSelect={id => {
                try { getAppProfiles().select(id); selectProduct(id); setError(null); } catch (err) { setError((err as Error).message); }
              }} />
            {appProfile && <StorePreviewList profile={appProfile} messages={messages} preparedUrl={video?.storePreviewUrl} disabled={streaming || preparing || transcribing || !!video} onReview={addStorePreview} onUpload={() => fileRef.current?.click()} />}
            </div>
            <div id="chat-team-options" className="chat-options-panel" hidden={optionsPanel !== 'team'}>
            <div className="mb-2 flex max-h-28 flex-wrap items-center gap-2 overflow-y-auto" aria-label="Mentors for this message">
              <button type="button" onClick={openMentors} disabled={streaming || listening} className="rounded-lg px-1 py-1 text-xs text-muted hover:text-text disabled:opacity-40">@ Invite mentors</button>
              {guests.map(persona => <button key={persona.slug} type="button" disabled={streaming || listening} onClick={() => { setMentorSlugs(slugs => slugs.filter(slug => slug !== persona.slug)); setInput(removeMention(input, persona)); setMentionDismissed(true); }} aria-label={`Remove ${persona.name} from this ${mentorSlugs.includes(persona.slug) ? 'chat' : 'message'}`} className="flex items-center gap-1.5 rounded-full border border-line px-2 py-1 text-xs text-muted hover:text-text disabled:opacity-40 bg-panel">
                <Avatar src={persona.avatar} name={persona.name} size={18} />{persona.name}{mentorSlugs.includes(persona.slug) && <span className="text-[10px] text-dim">In this chat</span>}<span aria-hidden="true">×</span>
              </button>)}
              {guests.length > 0 && guests.length <= MAX_GUEST_MENTORS && guests.some(persona => !mentorSlugs.includes(persona.slug)) && <button type="button" disabled={streaming || listening} onClick={() => setMentorSlugs(guests.map(persona => persona.slug))} className="min-h-9 rounded-lg px-2 py-1 text-xs text-sauce hover:bg-panel-strong disabled:opacity-40">Keep this team for follow-ups</button>}
            </div>
            {guests.length > 0 && <p className="mb-2 text-[11px] text-dim">Name or @mention one mentor for a single reply. Otherwise everyone answers using your key. {mentorSlugs.length ? 'Saved teammates stay for follow-ups.' : 'These guests join this message only.'}</p>}
            </div>
            <div id="chat-search-options" className="chat-options-panel" hidden={optionsPanel !== 'search'}>
              <WebLookupStatus settings={settings} disabled={streaming} />
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" multiple className="hidden" aria-label="Choose pictures or video" onChange={e => { void addMedia(Array.from(e.target.files || [])); e.target.value = ""; }} />
            <div className="max-h-[40dvh] overflow-y-auto">
            {images.length > 0 && <><p className="mb-1 text-xs text-muted">{images.length} picture{images.length === 1 ? '' : 's'} attached · sent in this order</p><div className="mb-2 flex gap-2 overflow-x-auto px-1 py-2">{images.map((image, index) => <div key={image.id} className="relative shrink-0 rounded-xl border border-line bg-panel p-1">
              <ImageZoom src={image.dataUrl} label={image.name} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.dataUrl} alt={image.name} className="h-20 w-20 rounded-lg object-contain" />
              </ImageZoom>
              <span className="absolute bottom-1 left-1 rounded bg-panel px-1.5 text-[10px] text-muted">{index + 1}</span>
              <button type="button" disabled={preparing || streaming} aria-label={`Remove ${image.name}`} onClick={() => setImages(current => current.filter(i => i.id !== image.id))} className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-black disabled:opacity-40">×</button>
            </div>)}</div></>}
            {video && <VideoAttachmentEditor key={video.id} video={video} onChange={setVideo} onRemove={removeVideo} onBusy={setTranscribing} provider={conn?.apiKey ? conn.provider : undefined} />}
            {audioStatus && <p role="status" className="mb-2 text-xs text-muted">{audioStatus}</p>}
            {preparing && <div className="mb-2 flex items-center gap-3 text-xs text-muted"><p role="status">{prepareStatus}</p><button type="button" className="text-sauce" onClick={() => prepareAbort.current?.abort()}>Cancel</button></div>}
            </div>
            <div className="relative">
            {error && (
              <div id="chat-composer-error" role="alert" className="mb-2 rounded-xl bg-[#361f24] px-3 py-2 text-sm text-red-200 hairline">
                {error}{" "}
                {/key|Settings/i.test(error) && (
                  <button onClick={() => openSettings()} className="underline underline-offset-4">
                    Open settings
                  </button>
                )}
              </div>
            )}
            {!mention && !streaming && !listening && !callOpen && questionMentorsKey !== hiddenQuestionMentors && <QuestionMentorChips suggestions={questionMentors} onInvite={inviteSuggestedMentor} onDismiss={() => setHiddenQuestionMentors(questionMentorsKey)} />}
            {mention && !streaming && !listening && <MentorPicker options={mentorOptions} reasons={Object.fromEntries(pickerSuggestions.map(match => [match.persona.slug, match.reason]))} active={activeMentionIndex} limitReached={guests.length >= pickerLimit} canExpand={!expandedTeam && guests.length < MAX_GUEST_MENTORS} onExpand={() => { setExpandedTeam(true); inputRef.current?.focus(); }} onPick={pickMentor} onClose={() => setMentionDismissed(true)} />}
            {appProfile && <TurnStoreMedia profile={appProfile} text={input} choices={mediaChoices} onChange={setMediaChoices} disabled={streaming || preparing || transcribing} />}
            <form
              onDragOver={e => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); void addMedia(Array.from(e.dataTransfer.files)); }}
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className={`surface-panel flex items-end gap-1 sm:gap-2 rounded-3xl p-2 focus-within:ring-2 focus-within:ring-sauce/30 ${dragging ? "ring-2 ring-sauce" : ""}`}
            >
              <button type="button" onClick={() => fileRef.current?.click()} disabled={streaming || preparing || transcribing} aria-label="Upload pictures or video" title="Upload pictures or a video, or drop files here" className="grid h-10 w-9 shrink-0 enabled:cursor-pointer place-items-center rounded-full text-muted hover:bg-panel-strong disabled:opacity-30"><svg width="19" height="19" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.6"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><path d="m4 17 5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.6"/></svg></button>
              <SuggestedMessageInput
                inputRef={inputRef}
                value={input}
                suggestions={composerSuggestions}
                blocked={streaming || listening || preparing || transcribing || !!mention || !!error || callOpen}
                onAccept={message => updateInput(message, message.length)}
                onChange={(e) => updateInput(e.target.value, e.target.selectionStart)}
                onSelect={e => setCaret(e.currentTarget.selectionStart)}
                aria-autocomplete="list"
                aria-controls={mention && !streaming ? "mentor-options" : undefined}
                aria-activedescendant={mention && !streaming && guests.length < pickerLimit && mentorOptions[activeMentionIndex] ? `mentor-option-${mentorOptions[activeMentionIndex].slug}` : undefined}
                readOnly={listening}
                maxLength={12000}
                aria-label="Your message"
                aria-describedby={error ? 'chat-composer-error' : undefined}
                aria-invalid={error === ROAST_DRAFT_HINT || undefined}
                onPaste={e => { const files = Array.from(e.clipboardData.items).filter(i => i.type.startsWith("image/")).map(i => i.getAsFile()).filter((f): f is File => !!f); if (files.length) { e.preventDefault(); void addMedia(files); } }}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (mention && !streaming && !listening) {
                    if (e.key === "Escape") { e.preventDefault(); setMentionDismissed(true); return; }
                    if (mentorOptions.length && guests.length < pickerLimit) {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const next = (activeMentionIndex + (e.key === "ArrowDown" ? 1 : -1) + mentorOptions.length) % mentorOptions.length;
                        setMentionIndex(next);
                        document.getElementById(`mentor-option-${mentorOptions[next].slug}`)?.scrollIntoView({ block: "nearest" });
                        return;
                      }
                      if ((e.key === "Enter" && !e.shiftKey) || (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey)) { e.preventDefault(); pickMentor(mentorOptions[activeMentionIndex]); return; }
                    }
                  }
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={thread.entry === ROAST_ENTRY && !messages.length ? 4 : 1}
                placeholder={
                  listening
                    ? "Listening… tap mic to stop"
                    : founder.specialty === "app-review"
                    ? "Ask about App Store review risks…"
                    : founder.specialty === "compliance"
                    ? "Ask if a paywall or onboarding will pass store review…"
                    : founder.specialty === "subscriptions"
                    ? "Ask about pricing, trials, LTV or retention…"
                    : mode === "roast"
                    ? `What should ${founder.name.split(" ")[0]} roast?`
                    : founder.specialty === "search"
                    ? "Ask Ilias about SEO, GEO or AEO…"
                    : founder.specialty === "ugc"
                    ? "Ask Julia anything about UGC…"
                    : founder.specialty === "launch"
                    ? "Plan your launch video with Matt…"
                    : founder.specialty === "x-growth"
                    ? "Ask Rob about growing on X…"
                    : founder.specialty === "reddit"
                    ? "Ask about getting app users from Reddit…"
                    : founder.specialty === "mini-drama"
                    ? "Ask about AI mini-dramas and story videos for your app…"
                    : `Ask ${founder.name.split(" ")[0]} about your product…`
                }
              />
              {!streaming && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${
                    listening ? "bg-red-600 text-white" : "text-muted hover:bg-panel-strong hover:text-text"
                  }`}
                  aria-label={listening ? "Stop voice input" : "Speak your message"}
                  aria-pressed={listening}
                  title={listening ? "Stop dictation" : "Voice: speak instead of typing"}
                >
                  {listening && <span className="absolute inset-0 animate-ping rounded-full bg-[#361f24]" />}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="relative">
                    <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              )}
              {streaming ? (
                <button
                  type="button"
                  onClick={stop}
                  className="grid h-10 w-10 place-items-center rounded-full bg-panel-strong text-text hover:bg-panel-strong"
                  aria-label="Stop"
                >
                  <span className="h-3 w-3 rounded-[3px] bg-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={(!input.trim() && !images.length && !video && !(appProfile && (media.screenshots || media.preview))) || preparing || transcribing}
                  className="chat-primary-action grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  aria-label="Send"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              )}
            </form>
            </div>
            <p className={`${optionsPanel || listening ? 'block' : 'hidden'} mt-2 text-center text-[10px] text-dim sm:block`}>Pictures (PNG/JPEG/WebP, 15 MB each) + 1 video (MP4/MOV/WebM, 5 min, 250 MB) · {listening ? "Listening — tap the mic to finish" : voiceSupported ? "Dictation uses your browser’s speech service; review before sending" : "Voice needs a browser with speech recognition, such as Chrome"}</p>
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2">
              <p className="text-center text-[11px] text-dim">
                {conn ? (
                  <>
                    {conn.device ? conn.device.model + ' · paired computer' : <>{PROVIDER_INFO[conn.provider].label}<span className="hidden sm:inline"> · {conn.model} · key saved in this browser</span></>} · <span title="Each written reply uses one draft call and one review call on your selected model. Both are billed by your provider; checks do not guarantee accuracy.">Draft + review · 2 AI calls per reply</span> ·{" "}
                  </>
                ) : (
                  <>
                    <a href="/workspace" className="text-muted underline underline-offset-4 hover:text-text">Workspace</a> ·{" "}
                    <button onClick={() => openSettings()} className="text-muted underline underline-offset-4 hover:text-text">Connect your AI</button> ·{" "}
                  </>
                )}
                {founder.specialty === "app-review" ? "Independent AI reviewer · not affiliated with Apple" : founder.specialty === "reddit" ? "Independent AI · not Matt Neves · not affiliated with Reddit" : founder.specialty === "mini-drama" ? "Independent AI · not the creators it cites · not affiliated with any AI video tool" : reportPublisher(founder) ? `Independent AI analyst · not affiliated with ${reportPublisher(founder)}` : `AI persona, not the real ${founder.name.split(" ")[0]}`}
              </p>
              {!callOpen && <SupportLink surface="chat" />}
            </div>
            {!conn && <AssistantHandoff mentor={founder.slug} mode={mode} messages={messages} question={input} />}
          </div>
        </div>
      </main>

      {/* Dossier */}
      <aside id="persona-dossier" aria-label="Persona details" className={dossierExpanded ? "hidden xl:block w-[300px] shrink-0 overflow-y-auto scrollbar-none border-l border-line bg-bg-2 p-6" : "hidden"}>
        <Dossier founder={founder} onClose={() => { dossierToggleRef.current?.focus(); setDossierExpanded(false); }} />
      </aside>
    </ChatImageViewer>
  );
}

function MentorRevenue({ founder }: { founder: Founder }) {
  if (founder.specialty === "app-review" || isSourceBuiltExpert(founder)) return null;
  const revenue = founder.revenueLast30Days;
  const pill = "mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 rounded-full bg-panel hairline px-3 py-1 text-xs text-muted";
  if (!revenue) return <p className={pill}>{REVENUE_PERIOD} · Unavailable</p>;
  const amount = "$" + revenue.amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return (
    <a href={revenue.source} target="_blank" rel="noreferrer" className={pill + " hover:text-text focus-visible:outline-2 focus-visible:outline-sauce"}
       title={`${revenue.scope} · As of ${revenue.asOf} · Open source`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-good" aria-hidden="true" />
      <span>{REVENUE_PERIOD}</span><strong className="font-semibold text-text">{amount}</strong>
      <span>· {revenue.scope}</span>
    </a>
  );
}

function EmptyState({ founder, onPick, onUpload }: { founder: Founder; onPick: (q: string) => void; onUpload: () => void }) {
  return (
    <div className="rise flex flex-col items-center pt-6 text-center">
      <Avatar src={founder.avatar} name={founder.name} size={88} accent={founder.accent} ring eager />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{founder.name}</h1>
      <p className="mt-1.5 text-sm text-muted">{founder.headline}</p>
      <MentorRevenue founder={founder} />
      {founder.bio && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">{founder.bio}</p>}
      <div className="mt-5 grid w-full gap-2.5 sm:grid-cols-2">
        {founder.starters.slice(0, 6).map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="group rounded-2xl bg-panel hairline px-4 py-3.5 text-left text-sm text-muted transition hover:bg-panel-strong hover:text-text"
          >
            <span className="mr-2 opacity-50 group-hover:opacity-100" style={{ color: founder.accent }}>
              ↗
            </span>
            {q}
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3 text-sm">
        <span className="text-dim">or</span>
        <button type="button" onClick={onUpload} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-muted transition hover:border-line-strong hover:text-text focus-visible:outline-2 focus-visible:outline-sauce bg-panel">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8" cy="8" r="1.5" /><path d="m4 17 5-5 4 4 3-3 5 5" /></svg>
          Upload images or a video
        </button>
      </div>
      <details className="xl:hidden mt-7 w-full rounded-2xl border border-line p-4 text-left bg-panel">
        <summary className="cursor-pointer text-sm text-muted">About this persona & sources</summary>
        <div className="mt-5"><Dossier founder={founder} /></div>
      </details>
    </div>
  );
}

const FREE_ROAST_FLAG = "sauce-free-replies-v2";
// The server picks and pays for the free model; this one only drives client-side capability checks.
const FREE_CONNECTION = { provider: "openai" as const, model: "gpt-6.1-sol", apiKey: "", free: true };
function freeRepliesUsed() { try { return readFreeAllowance(localStorage.getItem(FREE_ROAST_FLAG)); } catch { return 0; } }
function freeRoastUsed() { return freeRepliesUsed() >= FREE_REPLIES_PER_DAY; }
function markFreeRoastUsed(replies = 1) { try { localStorage.setItem(FREE_ROAST_FLAG, JSON.stringify({ day: freeAllowanceDay(), count: Math.min(FREE_REPLIES_PER_DAY, freeRepliesUsed() + replies) })); } catch { /* still limited server-side */ } }

function ThinkingTime({ since }: { since: number }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <span className="text-xs text-dim" role="status">Thinking… {Math.max(0, Math.round((now - since) / 1000))}s</span>;
}

function Message({ msg, origin, team, founder, roster, onMentorClick, pending, waiting, onRetry, retryDisabled, app, showExperimentHint, onPrepare }: { origin: ReplyOrigin; team?: string[]; onPrepare:(prompt:string)=>boolean; showExperimentHint: boolean; msg: Msg; founder: Founder; roster: Founder[]; onMentorClick: (mentor: Founder) => void; pending: boolean; waiting: boolean; onRetry: () => void; retryDisabled: boolean; app?: AppContext }) {
  if (msg.role === "user") {
    return (
      <div className="rise">
        <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl border border-line bg-bg-2 px-4 py-3 text-[15px] leading-relaxed">
          {msg.images?.length ? <div className="mb-2 flex flex-wrap gap-2">{msg.images.map(image => <ImageZoom key={image.id} src={image.dataUrl} download={image.name} label={image.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.dataUrl} alt={image.name} className="max-h-64 max-w-full w-36 rounded-xl object-contain bg-bg" />
          </ImageZoom>)}</div> : msg.imageNames?.length ? <p className="mb-2 text-xs text-muted">{msg.imageNames.length} earlier screenshot(s). Reattach to include them in this conversation.</p> : null}
          {msg.video ? <div className="mb-3">
            {msg.video.previewUrl && <VideoPlayer src={msg.video.previewUrl} audioSrc={msg.video.audioPreviewUrl} label={`Attached video ${msg.video.name}`} className="mb-2 max-h-64 max-w-full rounded-xl" />}
            <p className="text-xs text-muted">{msg.video.name} · {msg.video.times.length} sampled frames · {msg.video.transcript ? "speech transcript included" : msg.video.audio?.speech === 'not-detected' ? "no speech detected" : "no transcript"}{msg.video.audio?.listening ? " · listening notes included" : msg.video.audio?.metrics ? " · audio level checks included" : ""}</p>
            {msg.video.audio?.listeningFailed && <p className="mt-1 text-xs text-sauce">Sound review could not finish. Feedback uses available frames, speech text and level checks{msg.video.audio.listening ? ", plus the audio intervals that completed" : ""}.</p>}
          </div> : msg.videoName ? <p className="mb-2 text-xs text-muted">Earlier video: {msg.videoName}. Reattach to include its frames and speech transcript.</p> : null}
          {msg.appContext && <details className="mb-2 text-xs text-dim"><summary className="cursor-pointer">Product context: {msg.appContext.name}</summary><p className="mt-1">{msg.appContext.screenshotNote}</p></details>}
          {msg.content}
        </div>
        </div>
        <WebLookupSources lookup={msg.webLookup} />
      </div>
    );
  }
  const { text } = splitReply(msg.content);
  const mode = MODES.find((m) => m.id === msg.mode);
  return (
    <div className="rise flex gap-3">
      <Avatar src={founder.avatar} name={founder.name} size={32} />
      <div className="min-w-0 flex-1 pt-1">
        <p className="mb-1.5 text-xs text-dim">
          <span className="text-muted">{founder.name}</span>
          {msg.callVisual && <CallVisualSource visual={msg.callVisual} />}
          {mode && mode.id !== "normal" && (
            <span>
              {" "}
              · {mode.emoji} {mode.label}
            </span>
          )}
        </p>
        {text ? (
          <ReplyContent text={text} pending={pending} roster={roster} onMentorClick={onMentorClick} />
        ) : pending ? (
          <div className="flex items-center gap-3 pt-2">
            <div className="typing flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-muted" />
              <span className="h-1.5 w-1.5 rounded-full bg-muted" />
              <span className="h-1.5 w-1.5 rounded-full bg-muted" />
            </div>
            {msg.checking ? <span className="text-xs text-muted" role="status">Checking the answer…</span> : msg.thinkingSince && <ThinkingTime since={msg.thinkingSince} />}
          </div>
        ) : null}
        {msg.backupModel && <p className="mt-2 text-xs text-muted">Using backup · {msg.backupModel}</p>}
        {msg.callDisplay && <ReplyContent text={msg.callDisplay} roster={roster} onMentorClick={onMentorClick} />}
        {msg.callVisual && <CallVisualCard visual={msg.callVisual} />}
        {text && !pending && (!msg.replyStatus || msg.replyStatus === "complete") && <MentorReplyActions origin={origin} team={team} founder={founder} text={text} app={app} onPrepare={onPrepare} />}
        {showExperimentHint && text && !pending && <ExperimentHint productId={app?.id} />}
        {msg.replyStatus === "queued" && <p className="text-xs text-dim" role="status">{waiting ? "Waiting for their turn…" : "Preparing context…"}</p>}
        {(msg.replyStatus === "error" || msg.replyStatus === "stopped") && <div className="mt-2 text-xs text-muted" role="status">
          <p>{msg.replyStatus === "stopped" ? "Reply stopped." : msg.replyError || "This reply could not finish."}</p>
          <button type="button" disabled={retryDisabled} onClick={onRetry} className="mt-2 text-sauce underline underline-offset-4 disabled:opacity-40">{msg.replyStatus === "error" ? "Try again" : text ? "Retry this opinion" : "Get this opinion"}</button>
          {/key|Settings/i.test(msg.replyError || "") && <button type="button" onClick={() => openSettings()} className="ml-3 underline underline-offset-4">Open settings</button>}
        </div>}
        {msg.applePolicy && <p className={`mt-3 text-[11px] leading-relaxed ${msg.applePolicy.status === "fallback" ? "text-amber-300" : "text-dim"}`}>
          <a href={APPLE_GUIDELINES_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Apple guidelines</a>
          {msg.applePolicy.status === "live" ? ` · checked ${new Date(msg.applePolicy.checkedAt).toLocaleString()}` : ` · live check unavailable; using copy checked ${new Date(msg.applePolicy.fetchedAt).toLocaleDateString()}. Verify current rules before acting.`}
          <span className="block">Source updated {msg.applePolicy.sourceDate}. Guidance, not Apple approval.</span>
        </p>}
      </div>
    </div>
  );
}

function Dossier({ founder, onClose }: { founder: Founder; onClose?: () => void }) {
  const profile = personaProfile(founder);
  return (
    <div className="space-y-7 text-sm">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Dossier</p>
          {onClose && <button type="button" onClick={onClose} aria-label="Collapse persona details" title="Collapse persona details" className="-my-2 -mr-2 rounded-lg p-2 text-dim hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-sauce">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
          </button>}
        </div>
        <a
          href={profile.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-muted hover:text-text"
        >
          {profile.label} ↗
        </a>
      </div>
      {founder.mentoring && (
        <div className="rounded-2xl border border-sauce bg-sauce-soft p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-sauce">Real mentoring</p>
          <p className="mt-2 text-text">Want advice from the real {founder.name.split(" ")[0]}? {founder.mentoring.note}</p>
          <a href={`mailto:${founder.mentoring.email}`} className="mt-2 inline-block font-medium text-text underline underline-offset-4">{founder.mentoring.email}</a>
        </div>
      )}
      {founder.tools && (
        <div className="rounded-2xl border border-sauce bg-sauce-soft p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-sauce">{founder.name.split(" ")[0]}&apos;s tools</p>
          <ul className="mt-2 space-y-1.5">
            {founder.tools.links.map(link => (
              <li key={link.url} className="text-text">
                <a href={link.url} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-4">{link.label} ↗</a>
                <span className="text-muted"> · {link.for}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {founder.revenueLast30Days && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">{REVENUE_PERIOD}</p>
          <p className="mt-2 text-lg font-semibold">${founder.revenueLast30Days.amount.toLocaleString("en-US")} · {founder.revenueLast30Days.scope}</p>
          <a href={founder.revenueLast30Days.source} target="_blank" rel="noreferrer" className="text-xs text-dim underline underline-offset-4 hover:text-text">
            Source · {founder.revenueLast30Days.asOf}
          </a>
        </div>
      )}
      {founder.mrr && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Historical revenue disclosure</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{founder.mrr.label}</p>
          <p className="mt-1 text-xs text-dim">
            Self-reported, {founder.mrr.asOf}
            {founder.mrr.source && (
              <>
                {" · "}
                <a href={founder.mrr.source} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-text">
                  source
                </a>
              </>
            )}
          </p>
        </div>
      )}
      {founder.exit && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Exits</p>
          <p className="mt-2 text-muted">{founder.exit}</p>
        </div>
      )}
      {founder.revenueNote && <p className="text-xs leading-relaxed text-dim">{founder.revenueNote}</p>}
      {founder.apps.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Products & projects</p>
          <ul className="mt-2 space-y-2">
            {founder.apps.map((a) => (
              <li key={a.name}>
                <span className="text-text">{a.name}</span>
                {a.note && <span className="text-dim"> · {a.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {founder.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {founder.tags.map((t) => (
            <span key={t} className="rounded-full bg-panel hairline px-2.5 py-1 text-[11px] text-muted">
              {t}
            </span>
          ))}
        </div>
      )}
      <SourceLibrary key={founder.slug} founder={founder} />
      <p className="text-[11px] leading-relaxed text-dim">
        {founder.specialty === "app-review" ? "Independent AI reviewer using Apple’s public guidelines, checked before each reply. Not affiliated with Apple and cannot approve apps or guarantee account safety." : founder.specialty === "compliance" ? "Independent AI analyst based on Adapty’s public paywall-compliance skill. Not an official Adapty service, not legal advice, and it cannot approve an app." : isAdaptyExpert(founder) ? "Independent AI analyst based on Adapty’s published report and skill. Not an official Adapty service." : founder.specialty === "mobile-ua" ? "Independent AI analyst based on AppsFlyer’s published research. Not an official AppsFlyer service or endorsement of any ad network." : founder.specialty === "reddit" ? "Independent AI expert built on Matt Neves’s public Reddit guide and reel. Not Matt Neves, and not affiliated with or endorsed by Reddit." : founder.specialty === "mini-drama" ? "Independent AI expert built on public X posts by AI story-video creators. Not any of those creators, and not affiliated with or endorsed by the tools they name." : `AI simulation built from curated public research. Not affiliated with or endorsed by ${founder.name}.`}
      </p>
    </div>
  );
}
