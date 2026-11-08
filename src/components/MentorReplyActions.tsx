"use client";
import type { Founder } from '@/lib/founders';
import type { AppContext } from '@/lib/app-profile';
import { recommendationDraft } from '@/lib/workspace/experiments';
import { useState } from "react";
import { SaveReplyTestDialog } from "./SaveReplyTestDialog";
import { dismissExperimentHint } from './ExperimentHint';

export function MentorReplyActions({ founder, text, app }: { founder: Founder; text: string; app?: AppContext }) {
  const [open,setOpen] = useState(false);
  function track() { dismissExperimentHint(); setOpen(true); }
  return <div className="mt-4">
    <button type="button" onClick={track} className="inline-flex min-h-9 items-center rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-sauce hover:text-text">Track this test ↗</button>
    {open && <SaveReplyTestDialog initial={recommendationDraft(text, founder.slug)} contextId={app?.id} mentor={founder.name} onClose={()=>setOpen(false)} />}
  </div>;
}
