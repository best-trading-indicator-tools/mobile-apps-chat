'use client';

import { transcribeDictation } from '@/lib/local-dictation';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function systemDictationHint() {
  const agent = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) {
    return 'Tap the microphone on your keyboard to dictate here.';
  }
  if (/Windows/i.test(agent)) return 'Press Windows + H to dictate here.';
  if (/Macintosh|Mac OS/i.test(agent)) return 'Use your Mac’s Dictation shortcut or choose Edit → Start Dictation.';
  return 'Use your system’s voice typing in this field, or type your message.';
}

const LANGUAGE_KEY = 'sauce.dictation.language';
const LANGUAGE_EVENT = 'sauce:dictation-language';
let tabLanguage = '';
function readLanguage() {
  try { return tabLanguage || localStorage.getItem(LANGUAGE_KEY) || 'auto'; }
  catch { return tabLanguage || 'auto'; }
}
function subscribeLanguage(notify: () => void) {
  const sync = (event: StorageEvent) => {
    if (event.key === LANGUAGE_KEY || event.key === null) { tabLanguage = ''; notify(); }
  };
  window.addEventListener(LANGUAGE_EVENT, notify);
  window.addEventListener('storage', sync);
  return () => { window.removeEventListener(LANGUAGE_EVENT, notify); window.removeEventListener('storage', sync); };
}
function chooseLanguage(value: string) {
  tabLanguage = value;
  try { localStorage.setItem(LANGUAGE_KEY, value); } catch { /* Available for this tab. */ }
  window.dispatchEvent(new Event(LANGUAGE_EVENT));
}

export function useDictation(field: RefObject<HTMLTextAreaElement | null>, onDraft: (value: string) => void) {
  const active = useRef<Recognition | null>(null);
  const session = useRef<AbortController | null>(null);
  const stopRecording = useRef<(() => void) | null>(null);
  const [listening, setListening] = useState(false);
  const [working, setWorking] = useState(false);
  const language = useSyncExternalStore(subscribeLanguage, readLanguage, () => 'auto');
  const [notice, setNotice] = useState('');

  // Discard late results when navigating away or replacing the draft.
  const release = useCallback(() => {
    session.current?.abort();
    session.current = null;
    stopRecording.current = null;
    const rec = active.current;
    if (!rec) return;
    active.current = null;
    rec.onresult = rec.onerror = rec.onend = null;
    try { rec.abort(); } catch { /* The browser may have already ended this session. */ }
  }, []);
  useEffect(() => {
    function cancel() { release(); setListening(false); setWorking(false); setNotice(''); }
    window.addEventListener('pagehide', cancel);
    return () => { window.removeEventListener('pagehide', cancel); release(); };
  }, [release]);

  function toggle() {
    if (session.current) {
      if (stopRecording.current) {
        stopRecording.current();
        stopRecording.current = null;
      } else {
        release(); setListening(false); setWorking(false); setNotice('');
      }
      return;
    }
    if (active.current) { active.current.stop(); return; }
    const input = field.current;
    if (!input) return;
    const browser = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;

    const base = input.value;
    const limit = input.maxLength;
    if (limit >= 0 && base.length >= limit) {
      setNotice('The field is full. Shorten your draft to add more.');
      input.focus();
      return;
    }
    function writeTranscript(spoken: string) {
      const separator = base && spoken && !/\s$/.test(base) ? ' ' : '';
      const draft = base + separator + spoken;
      onDraft(limit < 0 ? draft : draft.slice(0, limit));
      const full = limit >= 0 && draft.length >= limit;
      if (full) setNotice('Character limit reached. Review your draft before sending.');
      return full;
    }
    setNotice('');
    if (language === 'auto' || !Ctor) {
      const controller = new AbortController();
      session.current = controller;
      setListening(true);
      setWorking(true);
      setNotice('Waiting for microphone access…');
      void (async () => {
        try {
          const text = await transcribeDictation(controller.signal, stop => {
            stopRecording.current = stop; setWorking(false); setNotice('Listening… tap the mic to transcribe.');
          }, progress => {
            stopRecording.current = null; setWorking(true); setNotice(progress);
          }, language === 'auto' ? undefined : language.split('-')[0]);
          controller.signal.throwIfAborted();
          setNotice('');
          writeTranscript(text);
        } catch (error) {
          if (controller.signal.aborted) return;
          const message = error instanceof Error ? error.message : 'Dictation could not finish.';
          const denied = error instanceof Error && error.name === 'NotAllowedError';
          setNotice((denied ? 'Allow microphone access in your browser settings.' : message) + ' ' + systemDictationHint());
        } finally {
          if (session.current === controller) {
            session.current = null; stopRecording.current = null;
            setListening(false); setWorking(false); input?.focus({ preventScroll: true });
          }
        }
      })();
      return;
    }
    try {
      const rec = new Ctor();
      active.current = rec;
      rec.lang = language;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = event => {
        const spoken = Array.from(event.results, result => result[0]?.transcript.trim()).filter(Boolean).join(' ');
        if (writeTranscript(spoken)) rec.stop();
      };
      rec.onerror = ({ error }) => {
        if (error === 'aborted') return;
        if (error === 'no-speech') { setNotice('No speech detected. Tap the mic to try again.'); return; }
        const reason = error === 'not-allowed' || error === 'service-not-allowed'
          ? 'Microphone access was denied. Allow it in your browser settings.'
          : 'Browser dictation is unavailable.';
        setNotice(reason + ' Choose Auto for on-device transcription, or use your keyboard’s dictation.');
      };
      rec.onend = () => {
        active.current = null;
        setListening(false);
        input.focus({ preventScroll: true });
      };
      rec.start();
      setListening(true);
    } catch {
      release();
      setListening(false);
      input.focus();
      setNotice('Couldn’t start browser dictation. ' + systemDictationHint());
    }
  }

  const cancel = useCallback(() => {
    release();
    setNotice('');
    setListening(false); setWorking(false);
  }, [release]);

  return { listening, working, language, toggle, notice, cancel };
}

export function DictationButton({ listening, working, language, toggle, label, showLabel = false, disabled = false }: {
  listening: boolean; working: boolean; language: string; toggle: () => void; label: string; showLabel?: boolean; disabled?: boolean;
}) {
  const action = working ? 'Cancel dictation' : listening ? 'Stop dictation' : label;
  return <><button type="button" onClick={toggle} disabled={disabled}
    aria-label={action} aria-pressed={listening}
    title={listening ? action : language === 'auto' ? 'Dictate on your device. Spoken language is detected automatically.' : 'Dictate in the selected language'}
    className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-sauce disabled:opacity-40 ${showLabel ? 'border border-line px-3 text-sm' : 'w-10'} ${listening ? 'bg-red-600 text-white' : 'text-muted hover:bg-panel-strong hover:text-text'}`}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {listening ? <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /> : <>
        <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>}
    </svg>
    {showLabel && (listening ? action : 'Dictate')}
  </button>
    <select aria-label="Dictation language" title="Auto detects the spoken language on your device"
      value={language} disabled={disabled || listening} onChange={event => chooseLanguage(event.target.value)}
      className="h-9 max-w-20 shrink-0 rounded-lg bg-panel px-1 text-xs text-muted focus-visible:outline-2 focus-visible:outline-sauce">
      <option value="auto">Auto</option>
      <option value="fr-FR">Français</option>
      <option value="en-US">English</option>
      {language !== 'auto' && !['fr-FR', 'en-US'].includes(language) && <option value={language}>{language}</option>}
    </select></>;
}
