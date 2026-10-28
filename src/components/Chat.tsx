"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SourceLibrary } from "@/components/SourceLibrary";
import { Avatar } from "@/components/Avatar";
import { SettingsButton } from "@/components/SettingsDialog";
import { activeConnection, openSettings, PROVIDER_INFO, useSettings } from "@/components/settings-store";
import { isPaywallExpert, personaSubtitle, personaProfile, type Founder } from "@/lib/founders";
import { MODES, type ModeId } from "@/lib/modes";
import { VideoAttachmentEditor } from "@/components/VideoAttachmentEditor";
import { prepareVideo } from "@/lib/videos";
import { reviewVideoAudio } from "@/lib/video-audio-review";
import { videoForRequest, type PreparedVideo } from "@/lib/video-types";
import { prepareImage } from "@/lib/images";
import { MAX_IMAGES_PER_MESSAGE, MAX_REQUEST_BYTES, supportsImages, type ImageAttachment } from "@/lib/chat-types";

import { getChatHistory, useChatHistory } from "@/components/chat-history-store";
import { HistoryIcon, PersonaSidebar } from "@/components/PersonaSidebar";
import { personaConversations, type Conversation, type ConversationChanges, type HistoryMessage as Msg } from "@/lib/chat-history";
import { generateChatTitle, type TitleConnection } from "@/components/generate-chat-title";
import { splitReply, followupSuggestions } from "@/lib/chat-followups";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { APPLE_GUIDELINES_URL, cleanApplePolicyCheck, type ApplePolicyCheck } from "@/lib/apple-policy-types";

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

export function Chat({ founder, roster }: { founder: Founder; roster: Founder[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slugs = useMemo(() => roster.map(persona => persona.slug), [roster]);
  const snapshot = useChatHistory(slugs);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeSidebar = useCallback(() => setMobileOpen(false), []);
  const requestedId = searchParams.get("chat");
  const urlMode = searchParams.get("mode");
  const defaultMode: ModeId = MODES.some(mode => mode.id === urlMode) ? urlMode as ModeId : isPaywallExpert(founder) ? "roast" : "normal";
  const chats = personaConversations(snapshot, founder.slug);
  const active = chats.find(chat => chat.id === requestedId);

  useEffect(() => {
    if (!snapshot.ready || active) return;
    const repository = getChatHistory(slugs);
    // Re-read before creating, including during React's development effect replay.
    const existing = personaConversations(repository.getSnapshot(), founder.slug)[0];
    const chat = existing ?? repository.create(founder.slug, defaultMode);
    if (urlMode && existing) repository.update(chat.slug, chat.id, { messages: chat.messages, draft: chat.draft, mode: defaultMode });
    router.replace(`/chat/${founder.slug}?chat=${chat.id}`, { scroll: false });
  }, [snapshot.ready, active, founder.slug, defaultMode, urlMode, slugs, router]);

  const selectChat = useCallback((chat: Conversation) => {
    router.push(`/chat/${chat.slug}?chat=${chat.id}`, { scroll: false });
    setMobileOpen(false);
  }, [router]);
  const newChat = useCallback((slug: string) => {
    const persona = roster.find(item => item.slug === slug)!;
    const chat = getChatHistory(slugs).create(slug, isPaywallExpert(persona) ? "roast" : "normal");
    selectChat(chat);
  }, [roster, slugs, selectChat]);
  const saveChat = useCallback((changes: ConversationChanges) => {
    if (requestedId) getChatHistory(slugs).update(founder.slug, requestedId, changes);
  }, [founder.slug, requestedId, slugs]);
  const titleChat = useCallback((changes: ConversationChanges, connection: TitleConnection) => {
    if (!requestedId) return;
    const repository = getChatHistory(slugs);
    repository.update(founder.slug, requestedId, changes);
    void generateChatTitle(repository, founder.slug, requestedId, connection);
  }, [founder.slug, requestedId, slugs]);

  return <div className="flex h-dvh overflow-hidden">
    <PersonaSidebar founder={founder} roster={roster} snapshot={snapshot} activeId={active?.id}
      mobileOpen={mobileOpen} onClose={closeSidebar} onSelect={selectChat} onNew={newChat}
      onRename={(chat, title) => getChatHistory(slugs).rename(chat.slug, chat.id, title)}
      onDelete={chat => getChatHistory(slugs).trash(chat.slug, chat.id)}
      onRestore={chat => getChatHistory(slugs).restore(chat.slug, chat.id)} />
    {active ? <ConversationView key={`${founder.slug}/${active.id}`} founder={founder} thread={active}
      onSave={saveChat} onTitle={titleChat} onNew={() => newChat(founder.slug)} onOpenHistory={() => setMobileOpen(true)} historyWarning={snapshot.error} />
      : <main className="flex flex-1 items-center justify-center text-sm text-dim" role="status">Opening your conversation…</main>}
  </div>;
}

function ConversationView({ founder, thread, onSave, onTitle, onNew, onOpenHistory, historyWarning }: {
  founder: Founder; thread: Conversation; onSave: (changes: ConversationChanges) => void;
  onTitle: (changes: ConversationChanges, connection: TitleConnection) => void;
  onNew: () => void; onOpenHistory: () => void; historyWarning: string | null;
}) {
  const settings = useSettings();
  const conn = activeConnection(settings);
  const [messages, setMessages] = useState<Msg[]>(thread.messages);
  const [mode, setMode] = useState<ModeId>(thread.mode);
  const [input, setInput] = useState(thread.draft);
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
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stickRef = useRef(true);
  const [listening, setListening] = useState(false);
  const voiceSupported = useSyncExternalStore(noopSubscribe, () => !!getRecognition(), () => false);
  const recognitionRef = useRef<Recognition | null>(null);

  async function addMedia(files: File[]) {
    if (!files.length || preparingRef.current || sendingRef.current || transcribing) return;
    const videoFiles = files.filter(f => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm)$/i.test(f.name));
    const imageFiles = files.filter(f => !videoFiles.includes(f));
    if (images.length + imageFiles.length > MAX_IMAGES_PER_MESSAGE) { setError("Attach up to 4 pictures per message."); return; }
    if (videoFiles.length + (video ? 1 : 0) > 1) { setError("Attach one video per message. Remove the current video to replace it."); return; }
    preparingRef.current = true;
    setPreparing(true); setPrepareStatus("Preparing pictures…"); setError(null);
    const controller = new AbortController(); prepareAbort.current = controller;
    try {
      const prepared = await Promise.all(imageFiles.map(prepareImage));
      const clip = videoFiles[0] ? await prepareVideo(videoFiles[0], controller.signal, setPrepareStatus) : null;
      controller.signal.throwIfAborted();
      setImages(previous => [...previous, ...prepared]);
      if (clip) { videoUrls.current.add(clip.previewUrl); setVideo(clip); }
    } catch (e) { if (!controller.signal.aborted) setError((e as Error).message); }
    finally { preparingRef.current = false; setPreparing(false); prepareAbort.current = null; }
  }

  function removeVideo() {
    if (video) { URL.revokeObjectURL(video.previewUrl); videoUrls.current.delete(video.previewUrl); }
    setVideo(null); setTranscribing(false);
  }
  useEffect(() => {
    const urls = videoUrls.current;
    return () => { prepareAbort.current?.abort(); for (const url of urls) URL.revokeObjectURL(url); urls.clear(); };
  }, []);

  // Keep the composer sized to its content, including text that arrives from dictation.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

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

  const latestConversation = useRef<ConversationChanges>({ messages: thread.messages, mode: thread.mode, draft: thread.draft });
  useEffect(() => {
    latestConversation.current = { messages, mode, draft: input };
    const timer = window.setTimeout(() => onSave(latestConversation.current), 200);
    return () => window.clearTimeout(timer);
  }, [messages, mode, input, onSave]);

  const titleProvider = conn?.provider, titleModel = conn?.model, titleKey = conn?.apiKey;
  useEffect(() => {
    if (streaming || sendingRef.current || !titleProvider || !titleModel || !titleKey) return;
    onTitle(latestConversation.current, { provider: titleProvider, model: titleModel, apiKey: titleKey });
  }, [messages, streaming, titleProvider, titleModel, titleKey, onTitle]);

  // Flush drafts and partial replies when switching chats or leaving the page.
  // The keyed component and captured thread ID keep late streams in their original chat.
  useEffect(() => {
    const flush = () => onSave(latestConversation.current);
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, [onSave]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, error, streaming]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if ((!content && !images.length && !video) || sendingRef.current || preparingRef.current || transcribing) return;
      if (!conn) {
        openSettings();
        return;
      }
      if ((images.length || video || messages.some(m => m.images?.length || m.video)) && !supportsImages(conn.provider, conn.model)) {
        setError("This model cannot read pictures or video frames. Choose a vision-capable model in Settings.");
        return;
      }
      if (messages.length >= 38) { setError("This conversation is full. Start a new chat to keep going."); return; }
      if (recognitionRef.current) {
        // Late dictation results must not refill the box after sending.
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
      }
      setError(null);
      sendingRef.current = true;
      setInput("");
      setImages([]);
      setVideo(null);
      stickRef.current = true;
      const history: Msg[] = [...messages.filter(m => m.content || m.images?.length || m.video || m.videoName || m.imageNames?.length), { role: "user", content: content || (video ? "Review this video." : "Review these pictures."), ...(images.length ? { images } : {}), ...(video ? { video } : {}) }];
      setMessages([...history, { role: "assistant", content: "", mode }]);
      setStreaming(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      let acc = "";
      let applePolicy: ApplePolicyCheck | undefined;
      let preparedVideo = video;
      try {
        if (video) {
          preparedVideo = await reviewVideoAudio(video, conn, ctrl.signal, setAudioStatus);
          history[history.length - 1] = { ...history[history.length - 1], video: preparedVideo };
          setMessages([...history, { role: "assistant", content: "", mode }]);
          setAudioStatus("");
        }
        const body = JSON.stringify({
          provider: conn.provider, model: conn.model, slug: founder.slug, mode,
          messages: history.map(m => ({ role: m.role, content: m.role === "assistant" ? splitReply(m.content).text : m.content + (m.videoName && !m.video ? `\n[Earlier video is no longer attached: ${m.videoName}. Its frames and transcript are unavailable. Ask for reattachment if needed.]` : "") + (m.imageNames?.length && !m.images?.length ? `\n[Earlier screenshots are no longer attached: ${m.imageNames.join(", ")}. Do not pretend to see them.]` : ""), ...(m.images?.length ? { images: m.images } : {}), ...(m.video ? { video: videoForRequest(m.video) } : {}) })),
        });
        if (new Blob([body]).size > MAX_REQUEST_BYTES) throw new Error("This chat is too large. Start a new chat or use fewer pictures/videos.");
        const res = await fetch("/api/chat", {
          method: "POST",
          signal: ctrl.signal,
          headers: { "Content-Type": "application/json", "x-sauce-key": conn.apiKey },
          body,
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || `Request failed (${res.status})`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let completed = false;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line) continue;
            const event = JSON.parse(line);
            if (event.type === "error") throw new Error(event.message);
            if (event.type === "done") completed = true;
            if (event.type === "delta") acc += event.text;
            if (event.type === "apple-policy") applePolicy = cleanApplePolicyCheck(event.check);
          }
          setMessages((prev) => {
            const next = prev.slice();
            next[next.length - 1] = { role: "assistant", content: acc, mode, applePolicy };
            return next;
          });
        }
        if (!completed) throw new Error("The connection ended before the reply finished. Please try again.");
        if (!acc.trim()) throw new Error("Empty reply from the model. Try again.");
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError((e as Error).message);
        }
        if (!acc) { setMessages(messages); setInput(text); setImages(images); setVideo(preparedVideo); }
      } finally {
        setAudioStatus("");
        setStreaming(false);
        sendingRef.current = false;
        abortRef.current = null;
        inputRef.current?.focus();
      }
    },
    [conn, founder.slug, messages, mode, images, video, transcribing],
  );

  function stop() {
    abortRef.current?.abort();
  }

  const suggestions = streaming || error ? [] : followupSuggestions(messages, founder.tags);
  const activeMode = MODES.find((m) => m.id === mode)!;

  return (
    <>
      {/* Conversation */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-[0.16] blur-3xl"
          style={{ background: `radial-gradient(60% 60% at 50% 0%, ${founder.accent}, transparent 70%)` }}
        />
        <header className="relative z-10 flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
          <button onClick={onOpenHistory} className="lg:hidden rounded-lg p-1.5 text-muted hover:text-text" aria-label="Open chat history"><HistoryIcon name="sidebar" /></button>
          <Avatar src={founder.avatar} name={founder.name} size={36} accent={founder.accent} ring eager />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight">{founder.name}</p>
            <p className="truncate text-xs text-dim" title={personaSubtitle(founder)}>{thread.title}</p>
          </div>
          <button onClick={onNew} aria-label="Start a new conversation" title="New chat" className="rounded-lg p-2 text-dim hover:bg-white/5 hover:text-text"><HistoryIcon name="edit" /></button>
          <SettingsButton compact />
        </header>

        <div
          ref={scrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
          className="relative flex-1 overflow-y-auto"
        >
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pb-10 pt-8">
            {historyWarning && <p role="alert" className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">{historyWarning}</p>}
            {messages.length === 0 ? (
              <EmptyState founder={founder} onPick={send} onUpload={prompt => { setInput(prompt); fileRef.current?.click(); }} />
            ) : (
              <div className="space-y-7">
                {messages.map((m, i) => (
                  <Message
                    key={i}
                    msg={m}
                    founder={founder}
                    pending={streaming && i === messages.length - 1}
                  />
                ))}
              </div>
            )}

            {error && (
              <div role="alert" className="mt-6 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200 hairline">
                {error}{" "}
                {/key|Settings/i.test(error) && (
                  <button onClick={() => openSettings()} className="underline underline-offset-4">
                    Open settings
                  </button>
                )}
              </div>
            )}

            {suggestions.length > 0 && (
              <div aria-label="Suggested follow-up questions" className="mt-5 flex flex-wrap gap-2 pl-11">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rise rounded-full bg-white/[0.04] hairline px-3.5 py-2 text-left text-[13px] text-muted transition hover:bg-white/[0.08] hover:text-text"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="relative z-10 border-t border-line bg-bg/80 backdrop-blur-xl">
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-3 pb-4">
            <div role="group" aria-label="Chat mode" className="mb-2 flex flex-wrap items-center gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  aria-pressed={mode === m.id}
                  title={m.blurb}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    mode === m.id ? "bg-white text-black" : "bg-white/[0.04] text-muted hairline hover:text-text"
                  }`}
                >
                  <span className="mr-1">{m.emoji}</span>
                  {m.label}
                </button>
              ))}
            </div>
            <p className="mb-2.5 text-[11px] text-dim">{activeMode.blurb}</p>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" multiple className="hidden" aria-label="Choose pictures or video" onChange={e => { void addMedia(Array.from(e.target.files || [])); e.target.value = ""; }} />
            <div className="max-h-[40dvh] overflow-y-auto">
            {images.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{images.map(image => <div key={image.id} className="relative rounded-xl border border-line bg-panel p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.dataUrl} alt={image.name} className="h-20 w-20 rounded-lg object-contain" />
              <button type="button" aria-label={`Remove ${image.name}`} onClick={() => setImages(current => current.filter(i => i.id !== image.id))} className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-black">×</button>
            </div>)}</div>}
            {video && <VideoAttachmentEditor key={video.id} video={video} onChange={setVideo} onRemove={removeVideo} onBusy={setTranscribing} provider={conn?.provider} />}
            {audioStatus && <p role="status" className="mb-2 text-xs text-muted">{audioStatus}</p>}
            {preparing && <div className="mb-2 flex items-center gap-3 text-xs text-muted"><p role="status">{prepareStatus}</p><button type="button" className="text-sauce" onClick={() => prepareAbort.current?.abort()}>Cancel</button></div>}
            </div>
            <form
              onDragOver={e => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); void addMedia(Array.from(e.dataTransfer.files)); }}
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className={`glass flex items-end gap-1 sm:gap-2 rounded-3xl p-2 focus-within:ring-2 focus-within:ring-sauce/30 ${dragging ? "ring-2 ring-sauce" : ""}`}
            >
              <button type="button" onClick={() => fileRef.current?.click()} disabled={streaming || preparing || transcribing} aria-label="Upload pictures or video" title="Upload pictures or a video, or drop files here" className="grid h-10 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-white/10 disabled:opacity-30"><svg width="19" height="19" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.6"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><path d="m4 17 5-5 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.6"/></svg></button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                readOnly={listening}
                maxLength={12000}
                aria-label="Your message"
                onPaste={e => { const files = Array.from(e.clipboardData.items).filter(i => i.type.startsWith("image/")).map(i => i.getAsFile()).filter((f): f is File => !!f); if (files.length) { e.preventDefault(); void addMedia(files); } }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                placeholder={
                  listening
                    ? "Listening… tap mic to stop"
                    : founder.specialty === "app-review"
                    ? "Ask about App Store review risks…"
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
                    : `Ask ${founder.name.split(" ")[0]} about your app…`
                }
                className="min-w-0 max-h-[200px] flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-dim"
              />
              {!streaming && (
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${
                    listening ? "bg-red-500/90 text-white" : "text-muted hover:bg-white/[0.08] hover:text-text"
                  }`}
                  aria-label={listening ? "Stop voice input" : "Speak your message"}
                  aria-pressed={listening}
                  title={listening ? "Stop dictation" : "Voice: speak instead of typing"}
                >
                  {listening && <span className="absolute inset-0 animate-ping rounded-full bg-red-500/40" />}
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
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-text hover:bg-white/15"
                  aria-label="Stop"
                >
                  <span className="h-3 w-3 rounded-[3px] bg-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={(!input.trim() && !images.length && !video) || preparing || transcribing}
                  className="grid h-10 w-10 place-items-center rounded-full sauce-bg text-white transition disabled:opacity-30"
                  aria-label="Send"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              )}
            </form>
            <p className="mt-2 text-center text-[10px] text-dim">4 pictures (PNG/JPEG/WebP) + 1 video (MP4/MOV/WebM, 5 min, 250 MB) · {listening ? "Listening — tap the mic to finish" : voiceSupported ? "Dictation uses your browser’s speech service; review before sending" : "Voice needs a browser with speech recognition, such as Chrome"}</p>
            <p className="mt-2 text-center text-[11px] text-dim">
              {conn ? (
                <>
                  {PROVIDER_INFO[conn.provider].label} · {conn.model} · key in tab memory ·{" "}
                </>
              ) : (
                <>
                  <button onClick={() => openSettings()} className="text-muted underline underline-offset-4 hover:text-text">
                    Add your API key
                  </button>{" "}
                  to start ·{" "}
                </>
              )}
              {founder.specialty === "app-review" ? "Independent AI reviewer · not affiliated with Apple" : isPaywallExpert(founder) ? "Independent AI analyst · not affiliated with Adapty" : `AI persona, not the real ${founder.name.split(" ")[0]}`}
            </p>
          </div>
        </div>
      </main>

      {/* Dossier */}
      <aside className="hidden xl:block w-[300px] shrink-0 overflow-y-auto scrollbar-none border-l border-line bg-bg-2/60 p-6">
        <Dossier founder={founder} />
      </aside>
    </>
  );
}

function EmptyState({ founder, onPick, onUpload }: { founder: Founder; onPick: (q: string) => void; onUpload: (q:string) => void }) {
  return (
    <div className="rise flex flex-col items-center pt-6 text-center">
      <Avatar src={founder.avatar} name={founder.name} size={88} accent={founder.accent} ring eager />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{founder.name}</h1>
      <p className="mt-1.5 text-sm text-muted">{founder.headline}</p>
      {founder.mrr && (
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/[0.04] hairline px-3 py-1 text-xs text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-good" />
          {founder.mrr.label} · claimed {founder.mrr.asOf}
        </p>
      )}
      {founder.bio && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">{founder.bio}</p>}
      <p className="mt-5 max-w-lg text-sm text-muted">Upload pictures or a video for feedback from {founder.specialty === "app-review" ? "this independent reviewer" : founder.name.split(" ")[0]}. Your chosen mode shapes the review.</p>
      <div className="mt-4 grid w-full gap-2.5 sm:grid-cols-2">
        {(founder.specialty === "app-review" ? ["Upload app screens — flag App Store review risks", "Upload onboarding or paywall video — check the visible flow"] : isPaywallExpert(founder) ? ["Upload onboarding video — find friction before the paywall", "Upload paywall pictures — what should I test?"] : founder.specialty === "search" ? ["Upload page pictures — improve clarity and search intent", "Upload a product demo — sharpen the message"] : founder.specialty === "x-growth" ? ["Upload X post or profile pictures — roast the hook and positioning", "Upload X video — review the opening and message"] : founder.specialty === "launch" ? ["Upload my launch video — improve the hook and story", "Upload product pictures — sharpen the launch pitch"] : ["Upload UGC video — review hook, lighting and framing", "Upload onboarding video or pictures — find friction"]).map(prompt => <button key={prompt} onClick={() => onUpload(prompt.replace(/^Upload /, "Review my "))} className="rounded-2xl border border-sauce/25 bg-sauce/5 px-4 py-3.5 text-left text-sm text-text hover:bg-sauce/10">↑ {prompt}</button>)}
      </div>
      <p className="mt-2 text-[11px] text-dim">Speech is detected and transcribed automatically. OpenAI or Gemini can also review sound and voice; other providers get local audio level checks. A vision-capable model is required.</p>
      <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted"><a href={APPLE_GUIDELINES_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Apple’s official guidelines</a> inform mobile app advice across personas. Checked before each reply; a failed check is labeled. AI guidance cannot guarantee approval or account safety.</p>
      <details className="mt-4 w-full rounded-2xl border border-line p-4 text-left">
        <summary className="cursor-pointer text-sm text-muted">More upload ideas: app screens, ASO, walkthroughs & influencer videos</summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {UPLOAD_EXAMPLES.map(item => <button key={item.id} onClick={() => onUpload(item.prompt)} className="rounded-xl bg-white/[0.03] p-3 text-left hover:bg-white/[0.07]">
            <span className="block text-sm text-text">↑ {item.title}</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">{item.description}</span>
          </button>)}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-dim">Stay with {founder.specialty === "app-review" ? "this reviewer" : founder.name.split(" ")[0]} and your chosen mode. Get what to keep, what to change and why.</p>
      </details>
      <div className="mt-5 grid w-full gap-2.5 sm:grid-cols-2">
        {founder.starters.slice(0, 6).map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="group rounded-2xl bg-white/[0.03] hairline px-4 py-3.5 text-left text-sm text-muted transition hover:bg-white/[0.06] hover:text-text"
          >
            <span className="mr-2 opacity-50 group-hover:opacity-100" style={{ color: founder.accent }}>
              ↗
            </span>
            {q}
          </button>
        ))}
      </div>
      <details className="xl:hidden mt-7 w-full rounded-2xl border border-line p-4 text-left">
        <summary className="cursor-pointer text-sm text-muted">About this persona & sources</summary>
        <div className="mt-5"><Dossier founder={founder} /></div>
      </details>
    </div>
  );
}

function Message({ msg, founder, pending }: { msg: Msg; founder: Founder; pending: boolean }) {
  if (msg.role === "user") {
    return (
      <div className="rise flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-white/[0.08] px-4 py-3 text-[15px] leading-relaxed">
          {msg.images?.length ? <div className="mb-2 flex flex-wrap gap-2">{msg.images.map(image => <a key={image.id} href={image.dataUrl} download={image.name} aria-label={`Download ${image.name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.dataUrl} alt={image.name} className="max-h-64 max-w-full w-36 rounded-xl object-contain bg-black/20" />
          </a>)}</div> : msg.imageNames?.length ? <p className="mb-2 text-xs text-muted">{msg.imageNames.length} earlier screenshot(s). Reattach to include them in this conversation.</p> : null}
          {msg.video ? <div className="mb-3">
            {msg.video.previewUrl && <video src={msg.video.previewUrl} controls playsInline preload="metadata" aria-label={`Attached video ${msg.video.name}`} className="mb-2 max-h-64 max-w-full rounded-xl" />}
            <p className="text-xs text-muted">{msg.video.name} · {msg.video.times.length} sampled frames · {msg.video.transcript ? "speech transcript included" : msg.video.audio?.speech === 'not-detected' ? "no speech detected" : "no transcript"}{msg.video.audio?.listening ? " · listening notes included" : msg.video.audio?.metrics ? " · audio level checks included" : ""}</p>
            {msg.video.audio?.listeningFailed && <p className="mt-1 text-xs text-sauce">Sound review could not finish. Feedback uses available frames, speech text and level checks{msg.video.audio.listening ? ", plus the audio intervals that completed" : ""}.</p>}
          </div> : msg.videoName ? <p className="mb-2 text-xs text-muted">Earlier video: {msg.videoName}. Reattach to include its frames and speech transcript.</p> : null}
          {msg.content}
        </div>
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
          {mode && mode.id !== "normal" && (
            <span>
              {" "}
              · {mode.emoji} {mode.label}
            </span>
          )}
        </p>
        {text ? (
          <div className="prose-chat overflow-x-auto">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{ a: (props) => <a {...props} target="_blank" rel="noreferrer" /> }}
            >
              {text}
            </ReactMarkdown>
          </div>
        ) : pending ? (
          <div className="typing flex gap-1 pt-2">
            <span className="h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted" />
          </div>
        ) : null}
        {msg.applePolicy && <p className={`mt-3 text-[11px] leading-relaxed ${msg.applePolicy.status === "fallback" ? "text-amber-300" : "text-dim"}`}>
          <a href={APPLE_GUIDELINES_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4">Apple guidelines</a>
          {msg.applePolicy.status === "live" ? ` · checked ${new Date(msg.applePolicy.checkedAt).toLocaleString()}` : ` · live check unavailable; using copy checked ${new Date(msg.applePolicy.fetchedAt).toLocaleDateString()}. Verify current rules before acting.`}
          <span className="block">Source updated {msg.applePolicy.sourceDate}. Guidance, not Apple approval.</span>
        </p>}
      </div>
    </div>
  );
}

function Dossier({ founder }: { founder: Founder }) {
  const profile = personaProfile(founder);
  return (
    <div className="space-y-7 text-sm">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Dossier</p>
        <a
          href={profile.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-muted hover:text-text"
        >
          {profile.label} ↗
        </a>
      </div>
      {founder.mrr && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Claimed revenue</p>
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
            <span key={t} className="rounded-full bg-white/[0.04] hairline px-2.5 py-1 text-[11px] text-muted">
              {t}
            </span>
          ))}
        </div>
      )}
      <SourceLibrary key={founder.slug} founder={founder} />
      <p className="text-[11px] leading-relaxed text-dim">
        {founder.specialty === "app-review" ? "Independent AI reviewer using Apple’s public guidelines, checked before each reply. Not affiliated with Apple and cannot approve apps or guarantee account safety." : isPaywallExpert(founder) ? "Independent AI analyst based on Adapty’s published report and skill. Not an official Adapty service." : `AI simulation built from curated public research. Not affiliated with or endorsed by ${founder.name}.`}
      </p>
    </div>
  );
}
