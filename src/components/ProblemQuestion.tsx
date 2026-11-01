'use client';

import { useEffect, useState, type RefObject } from 'react';

const suggestions = [
  { label: 'How do I get users?', prompt: 'How can I find the first customers for my product?' },
  { label: 'Why won’t users pay?', prompt: 'People try my product but very few pay. What should I investigate?' },
  { label: 'Fix my onboarding?', prompt: 'Users leave during onboarding. What should I fix first?' },
  { label: 'Is my idea any good?', prompt: 'How can I validate my product idea before spending time building it?' },
];

function TypedExample() {
  const [text, setText] = useState('');
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout>;
    let index = 0;
    let length = 0;
    let deleting = false;
    function tick() {
      const example = suggestions[index].prompt;
      length += deleting ? -1 : 1;
      setText(example.slice(0, length));
      let delay = deleting ? 18 : 36;
      if (length === example.length) { deleting = true; delay = 2200; }
      else if (length === 0) { deleting = false; index = (index + 1) % suggestions.length; delay = 450; }
      timer = setTimeout(tick, delay);
    }
    function resume() {
      clearTimeout(timer);
      if (!motion.matches && !document.hidden) timer = setTimeout(tick, 450);
    }
    resume();
    motion.addEventListener('change', resume);
    document.addEventListener('visibilitychange', resume);
    return () => { clearTimeout(timer); motion.removeEventListener('change', resume); document.removeEventListener('visibilitychange', resume); };
  }, []);
  return <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-3 text-sm font-normal leading-5 text-muted">
    <span className="motion-reduce:hidden">{text}<span className="prompt-caret ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-sauce" /></span>
    <span className="hidden motion-reduce:inline">{suggestions[0].prompt}</span>
  </span>;
}

export function ProblemQuestion({ value, onChange, inputRef }: {
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const [focused, setFocused] = useState(false);
  return <div>
    <label htmlFor="brief-problem" className="block text-sm font-medium">What’s happening?</label>
    <div className="relative mt-2">
      <textarea id="brief-problem" ref={inputRef} className="block min-h-24 w-full resize-y rounded-xl border border-line-strong bg-[#0b0b0e] px-3 py-2.5 text-sm leading-5 outline-none focus:border-sauce"
        rows={3} maxLength={2000} required value={value} onChange={e => onChange(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        placeholder={focused ? 'Tell us in your own words…' : ''} />
      {!value && !focused && <TypedExample />}
    </div>
    {!value.trim() && <div aria-label="Try a question" className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {suggestions.map(suggestion => <button key={suggestion.label} type="button"
        className="min-h-9 rounded-full border border-[#3b3b43] bg-[#24242a] px-2.5 py-2 text-xs font-medium text-[#e7e5e4] transition-colors hover:border-[#6e6e78] hover:bg-[#303037] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce"
        onClick={() => { onChange(suggestion.prompt); inputRef.current?.focus(); }}>
        {suggestion.label}
      </button>)}
    </div>}
  </div>;
}
