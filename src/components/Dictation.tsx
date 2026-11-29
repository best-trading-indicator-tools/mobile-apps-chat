'use client';

import { transcribeDictation } from '@/lib/local-dictation';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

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
  const session = useRef<AbortController | null>(null);
  const stopRecording = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<'idle' | 'recording' | 'working'>('idle');
  const [notice, setNotice] = useState('');

  const release = useCallback(() => {
    session.current?.abort();
    session.current = null;
    stopRecording.current = null;
  }, []);
  const cancel = useCallback(() => {
    release();
    setPhase('idle');
    setNotice('');
  }, [release]);
  useEffect(() => {
    window.addEventListener('pagehide', cancel);
    return () => { window.removeEventListener('pagehide', cancel); release(); };
  }, [cancel, release]);

  async function toggle() {
    if (session.current) {
      if (stopRecording.current) {
        stopRecording.current();
        stopRecording.current = null;
        setPhase('working');
      } else {
        cancel();
      }
      return;
    }

    const input = field.current;
    if (!input) return;
    const base = input.value;
    const limit = input.maxLength;
    if (limit >= 0 && base.length >= limit) {
      setNotice('The field is full. Shorten your draft to add more.');
      input.focus();
      return;
    }

    const controller = new AbortController();
    session.current = controller;
    setPhase('working');
    setNotice('Waiting for microphone access…');
    try {
      const text = await transcribeDictation(controller.signal, stop => {
        stopRecording.current = stop;
        setPhase('recording');
        setNotice('Listening… tap the mic to transcribe.');
      }, progress => {
        stopRecording.current = null;
        setPhase('working');
        setNotice(progress);
      });
      controller.signal.throwIfAborted();
      const separator = base && !/\s$/.test(base) ? ' ' : '';
      const draft = base + separator + text;
      onDraft(limit < 0 ? draft : draft.slice(0, limit));
      setNotice(limit >= 0 && draft.length >= limit ? 'Character limit reached. Review your draft before sending.' : '');
    } catch (error) {
      if (controller.signal.aborted) return;
      const denied = error instanceof Error && error.name === 'NotAllowedError';
      const message = denied ? 'Allow microphone access in your browser settings.'
        : error instanceof Error ? error.message : 'Dictation could not finish.';
      setNotice(message + ' ' + systemDictationHint());
    } finally {
      if (session.current === controller) {
        session.current = null;
        stopRecording.current = null;
        setPhase('idle');
        input.focus({ preventScroll: true });
      }
    }
  }

  return { listening: phase !== 'idle', working: phase === 'working', toggle, notice, cancel };
}

export function DictationButton({ listening, working, toggle, label, showLabel = false, disabled = false }: {
  listening: boolean; working: boolean; toggle: () => void; label: string; showLabel?: boolean; disabled?: boolean;
}) {
  const action = working ? 'Cancel dictation' : listening ? 'Stop dictation' : label;
  return <button type="button" onClick={toggle} disabled={disabled}
    aria-label={action} aria-pressed={listening}
    title={listening ? action : 'Dictate on your device'}
    className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-sauce disabled:opacity-40 ${showLabel ? 'border border-line px-3 text-sm' : 'w-10'} ${listening ? 'bg-red-600 text-white' : 'text-muted hover:bg-panel-strong hover:text-text'}`}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {listening ? <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /> : <>
        <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>}
    </svg>
    {showLabel && (listening ? action : 'Dictate')}
  </button>;
}
