'use client';
import type { AppProfile } from '@/lib/app-profile';
import type { HistoryMessage } from '@/lib/chat-history';
import { youtubePreviewUrl, type StorePreview } from '@/lib/store-preview-types';

export function StorePreviewList({ profile, messages, preparedUrl, disabled, onReview, onUpload }: {
  profile: AppProfile; messages: HistoryMessage[]; preparedUrl?: string; disabled: boolean;
  onReview: (preview: StorePreview) => void; onUpload: () => void;
}) {
  const previews = profile.listings.flatMap(listing => listing.previews || []);
  if (!previews.length) return null;
  return <details className="mb-3 rounded-xl border border-line bg-[#18181d] px-3 py-2 text-xs">
    <summary className="cursor-pointer text-muted">Store previews ({previews.length})</summary>
    <div className="mt-2 space-y-3">{previews.map(preview => {
      const clip = !!youtubePreviewUrl(preview.url) && !!preview.mediaUrl;
      const reviewed = messages.some((message, i) => {
        if ((message.video?.storePreviewUrl || message.videoSourceUrl) !== preview.url) return false;
        const nextUser = messages.findIndex((m, j) => j > i && m.role === 'user');
        return messages.slice(i + 1, nextUser === -1 ? undefined : nextUser).some(m => m.role === 'assistant' && m.replyStatus === 'complete');
      });
      return <div key={preview.url} className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <a href={preview.url} target="_blank" rel="noreferrer" className="text-sauce">{preview.label} ↗</a>
        <span className="text-dim">{preparedUrl === preview.url ? (clip ? 'Clip ready · send to analyze' : 'Ready · send to analyze') : reviewed ? (clip ? 'Clip analyzed · full video not analyzed' : 'Analyzed in this chat · sampled frames') : 'Linked · not analyzed'}</span>
        {preview.mediaUrl ? <button type="button" disabled={disabled} onClick={() => onReview(preview)} className="ml-auto rounded-lg border border-line bg-[#242429] px-2.5 py-1.5 text-text disabled:opacity-40">{clip ? 'Review store clip' : 'Review preview'}</button>
          : <button type="button" disabled={disabled} onClick={onUpload} className="ml-auto text-sauce disabled:opacity-40">Upload video to review</button>}
        {clip && <p className="w-full text-dim">Google Play exposes a short store clip. <button type="button" disabled={disabled} className="text-sauce disabled:opacity-40" onClick={onUpload}>Upload the full video</button> for a complete preview review.</p>}
        {!preview.mediaUrl && <p className="w-full text-dim">YouTube link only. Upload the video to include its frames and audio.</p>}
      </div>;
    })}</div>
  </details>;
}
