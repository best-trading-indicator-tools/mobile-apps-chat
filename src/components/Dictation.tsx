'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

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

export function useDictation(field: RefObject<HTMLTextAreaElement | null>, onDraft: (value: string) => void) {
  const active = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');

  // Discard late results when navigating away or replacing the draft.
  const release = useCallback(() => {
    const rec = active.current;
    if (!rec) return;
    active.current = null;
    rec.onresult = rec.onerror = rec.onend = null;
    try { rec.abort(); } catch { /* The browser may have already ended this session. */ }
  }, []);
  useEffect(() => {
    window.addEventListener('pagehide', cancel);
    function cancel() { release(); setListening(false); }
    return () => { window.removeEventListener('pagehide', cancel); release(); };
  }, [release]);

  function toggle() {
    if (active.current) { active.current.stop(); return; }
    const input = field.current;
    if (!input) return;
    const browser = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Ctor) { input.focus(); setNotice(systemDictationHint()); return; }

    const base = input.value;
    const limit = input.maxLength;
    if (limit >= 0 && base.length >= limit) {
      setNotice('The field is full. Shorten your draft to add more.');
      input.focus();
      return;
    }
    setNotice('');
    try {
      const rec = new Ctor();
      active.current = rec;
      rec.lang = navigator.language || 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = event => {
        const spoken = Array.from(event.results, result => result[0]?.transcript.trim()).filter(Boolean).join(' ');
        const separator = base && spoken && !/\s$/.test(base) ? ' ' : '';
        const draft = base + separator + spoken;
        onDraft(limit < 0 ? draft : draft.slice(0, limit));
        if (limit >= 0 && draft.length >= limit) {
          setNotice('Character limit reached. Review your draft before sending.');
          rec.stop();
        }
      };
      rec.onerror = ({ error }) => {
        if (error === 'aborted') return;
        if (error === 'no-speech') { setNotice('No speech detected. Tap the mic to try again.'); return; }
        const reason = error === 'not-allowed' || error === 'service-not-allowed'
          ? 'Microphone access was denied. Allow it in your browser settings.'
          : 'Browser dictation is unavailable.';
        setNotice(reason + ' ' + systemDictationHint());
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
    setListening(false);
  }, [release]);

  return { listening, toggle, notice, cancel };
}

export function DictationButton({ listening, toggle, label, showLabel = false, disabled = false }: {
  listening: boolean; toggle: () => void; label: string; showLabel?: boolean; disabled?: boolean;
}) {
  return <button type="button" onClick={toggle} disabled={disabled}
    aria-label={listening ? 'Stop dictation' : label} aria-pressed={listening}
    title={listening ? 'Stop dictation' : 'Dictate with your browser’s speech service'}
    className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-sauce disabled:opacity-40 ${showLabel ? 'border border-line px-3 text-sm' : 'w-10'} ${listening ? 'bg-red-600 text-white' : 'text-muted hover:bg-panel-strong hover:text-text'}`}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {listening ? <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /> : <>
        <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>}
    </svg>
    {showLabel && (listening ? 'Stop dictation' : 'Dictate')}
  </button>;
}
