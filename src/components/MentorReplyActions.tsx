"use client";
import type { Founder } from '@/lib/founders';
import type { ModeId } from '@/lib/mode-catalog';
import type { AppContext } from '@/lib/app-profile';
import { recommendationDraft } from '@/lib/workspace/experiments';
import { getAppProfiles, openAppProfiles } from './app-profile-store';
import { openAppMemory } from './AppMemoryDialog';
import { dismissExperimentHint } from './ExperimentHint';
import { ShareReplyButton } from './ShareReplyCard';

export function MentorReplyActions({ founder, text, mode, app }: { founder: Founder; text: string; mode?: ModeId; app?: AppContext }) {
  function track() {
    dismissExperimentHint();
    const open = (id: string | null) => { if (id) openAppMemory(id, recommendationDraft(text, founder.slug)); };
    if (app && getAppProfiles().getSnapshot().profiles.some(p => p.id === app.id)) open(app.id);
    else openAppProfiles({ quickSelect: true, onSelect: open });
  }
  return <div className="mt-4 flex flex-wrap items-center gap-3">
    <ShareReplyButton founder={founder} text={text} mode={mode} app={app} />
    <button type="button" onClick={track} className="inline-flex min-h-9 items-center rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-sauce hover:text-text">Track this test ↗</button>
  </div>;
}
