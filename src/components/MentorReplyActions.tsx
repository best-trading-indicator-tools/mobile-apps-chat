"use client";
import type { ReplyOrigin } from '@/lib/app-memory';
import type { Founder } from '@/lib/founders';
import type { AppContext } from '@/lib/app-profile';
import { recommendationDraft } from '@/lib/workspace/experiments';
import { WorkDocumentEditor } from './WorkDocumentEditor';
import { useState } from "react";
import { SaveReplyTestDialog } from "./SaveReplyTestDialog";
import { dismissExperimentHint } from './ExperimentHint';

export function MentorReplyActions({ founder, text, app, onPrepare, origin, team }: { origin: ReplyOrigin; founder: Founder; text: string; app?: AppContext; onPrepare?:(prompt:string)=>boolean; team?: string[] }) {
  const [open,setOpen] = useState(false);
  const [editing,setEditing] = useState(false);
  function track() { dismissExperimentHint(); setOpen(true); }
  return <div className="mt-4">
    <button type="button" onClick={track} className="inline-flex min-h-9 items-center rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-sauce hover:text-text">Track this test ↗</button>
    <button type="button" onClick={()=>setEditing(true)} className="ml-3 min-h-9 text-xs text-muted hover:text-text">Save as draft</button>
    {editing && <WorkDocumentEditor source={text} onPrepare={onPrepare} productId={app?.id} mentor={founder.slug} onClose={()=>setEditing(false)}/>}
    {open && <SaveReplyTestDialog initial={recommendationDraft(text, founder.slug, origin)} contextId={app?.id} mentor={founder.name} team={team} onClose={()=>setOpen(false)} />}
  </div>;
}
