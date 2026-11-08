'use client';
import type { AppProfile } from '@/lib/app-profile';
import { storePreviews, turnStoreMedia, type StoreChoices } from '@/lib/turn-store-media';

export function TurnStoreMedia({ profile, text, choices, onChange, disabled }: {
  profile: AppProfile; text: string; choices: StoreChoices; onChange: (next: StoreChoices) => void; disabled: boolean;
}) {
  const media = turnStoreMedia(text, choices);
  const previews = storePreviews(profile);
  if (!profile.selectedScreenshots.length && !previews.length) return null;
  const chip = 'rounded-lg border px-2.5 py-1.5 text-xs bg-panel text-muted border-line hover:text-text focus-visible:outline-sauce aria-pressed:border-sauce aria-pressed:text-sauce disabled:opacity-50';
  return <fieldset disabled={disabled} className="my-2 flex flex-wrap items-center gap-2" aria-label="Product media for this message">
    <span className="text-xs text-dim">Include this turn</span>
    {!!profile.selectedScreenshots.length && <button type="button" className={chip} aria-pressed={media.screenshots} onClick={() => onChange({ ...choices, screenshots: !media.screenshots })}>{media.screenshots && <span aria-hidden="true">✓ </span>}ASO screenshots ({profile.selectedScreenshots.length})</button>}
    {!!previews.length && <button type="button" className={chip} aria-pressed={media.preview} onClick={() => onChange({ ...choices, preview: !media.preview })}>{media.preview && <span aria-hidden="true">✓ </span>}App preview</button>}
    {media.preview && previews.length > 1 && <select aria-label="Choose app preview" className="max-w-full rounded-lg bg-panel text-xs text-text" value={choices.previewUrl || ''} onChange={e => onChange({ ...choices, previewUrl: e.target.value })}>
      <option value="">Choose preview…</option>{previews.map(p => <option key={p.url} value={p.url}>{p.label}</option>)}
    </select>}
  </fieldset>;
}
