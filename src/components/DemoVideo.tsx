"use client";

import { useRef, useState } from "react";

const DEMO_SRC = "/demo/gimme-the-sauce-demo-v10.mp4";

/** describedBy names a visible description on the page; pass null where the page has none. */
/** quiet gives the play button a neutral look, for pages that keep orange for one action. */
export function DemoVideo({ describedBy = "demo-description", quiet = false }: { describedBy?: string | null; quiet?: boolean } = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);

  async function playDemo() {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackError(false);
    try {
      await video.play();
      video.focus();
    } catch {
      setPlaybackError(true);
    }
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-bg sm:rounded-[28px]">
        <video
          ref={videoRef}
          width={1920}
          height={1080}
          controls={started}
          playsInline
          preload="none"
          poster="/demo/gimme-the-sauce-demo-v8.webp"
          aria-label="GimmeTheSauce scripted demo: chat with a cohort of AI mentors, call Marc Lou one-to-one, invite Zach Yadegari and Matt Epstein from a mentor recommendation, and call the whole cohort"
          aria-describedby={describedBy ?? undefined}
          tabIndex={started ? 0 : -1}
          className="block aspect-video w-full bg-bg focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sauce"
          onPlay={() => setStarted(true)}
          onError={() => setPlaybackError(true)}
        >
          <source src={DEMO_SRC} type="video/mp4" />
          Your browser cannot play this video. <a href={DEMO_SRC}>Open the demo</a>.
        </video>
        {!started && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <button
              type="button"
              onClick={playDemo}
              aria-label="Play the 48-second demo with music"
              className={`pointer-events-auto inline-flex items-center justify-center gap-3 rounded-full border text-sm font-semibold text-black transition ${quiet ? 'border-[#f4f2ed] bg-[#f4f2ed] hover:bg-white' : 'border-[#ff985d] bg-sauce hover:bg-[#ff8b54]'} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-sm:absolute max-sm:bottom-3 max-sm:right-3 max-sm:h-11 max-sm:w-11 sm:px-7 sm:py-4 sm:text-base`}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5a1 1 0 0 1 1.5-.87l10 6.5a1 1 0 0 1 0 1.74l-10 6.5A1 1 0 0 1 8 18.5z" /></svg>
              <span className="hidden sm:inline">Play demo</span>
              <span className={`hidden border-l pl-3 text-sm font-medium sm:inline ${quiet ? 'border-[#b9b7b1]' : 'border-[#a03d12]'}`}>48 sec</span>
            </button>
          </div>
        )}
      </div>
      {playbackError && (
        <p role="status" className="mt-3 text-sm text-muted">
          The video couldn’t play. Try again or <a href={DEMO_SRC} className="text-text underline underline-offset-4">open the video directly</a>.
        </p>
      )}
    </div>
  );
}
