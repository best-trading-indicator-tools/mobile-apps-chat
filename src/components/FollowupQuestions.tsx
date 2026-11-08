"use client";

import { useState } from "react";
import { withoutEmDashes } from "@/lib/chat-markdown";
import type { mentorFollowups } from "@/lib/chat-followups";

type Props = {
  suggestions: ReturnType<typeof mentorFollowups>;
  value: string;
  onChoose: (draft: string) => void;
  disabled?: boolean;
  inCall?: boolean;
};

export function FollowupQuestions({ suggestions, value, onChoose, disabled, inCall }: Props) {
  const [replacement, setReplacement] = useState<{ original: string; next: string } | null>(null);
  const pending = replacement?.original === value && suggestions.some(item => item.draft === replacement.next) ? replacement : null;

  function choose(draft: string) {
    if (value.trim() && !suggestions.some(item => item.draft === value)) {
      setReplacement({ original: value, next: draft });
      return;
    }
    setReplacement(null);
    onChoose(draft);
  }

  function finish(draft: string) {
    setReplacement(null);
    onChoose(draft);
  }

  return <div aria-label={inCall ? "Follow-up questions" : "Suggested follow-up questions"}
    className={inCall ? "mt-3 grid gap-2" : "mt-5 flex flex-wrap gap-2 pl-11"}>
    {suggestions.map(({ label, question, draft }) => <button key={draft} type="button" disabled={disabled}
      onClick={() => choose(draft)}
      className={inCall ? "rounded-lg border border-line bg-panel px-3 py-2 text-left text-xs text-muted hover:text-text" :
        "rise rounded-full border border-line bg-panel px-3.5 py-2 text-left text-[13px] text-muted transition hover:border-line-strong hover:text-text hover:bg-panel-strong"}>
      {label && <span className="mr-1.5 text-sauce">@{label} </span>}{inCall ? question : withoutEmDashes(question)}
    </button>)}
    {pending && <div role="group" aria-label="Replace edited draft" className="w-full rounded-xl border border-line bg-panel p-3 text-sm">
      <p>Replace your edited draft with this question?</p>
      <p className="mt-1 break-words text-muted">{pending.next}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={disabled} onClick={() => finish(value)} className="rounded-lg border border-line px-3 py-2">Keep my draft</button>
        <button type="button" disabled={disabled} onClick={() => finish(pending.next)} className="rounded-lg px-3 py-2 text-muted hover:text-text">Use question</button>
      </div>
    </div>}
  </div>;
}
