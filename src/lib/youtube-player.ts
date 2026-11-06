export type YoutubePlayer = { playVideo(): void; destroy(): void };
type PlayerEvent = { target: YoutubePlayer };
type YoutubeApi = {
  Player: new (frame: HTMLIFrameElement, options: { events: {
    onReady(event: PlayerEvent): void;
    onError(): void;
    onAutoplayBlocked(): void;
  } }) => YoutubePlayer;
};

declare global {
  interface Window {
    YT?: YoutubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let loading: Promise<YoutubeApi> | undefined;

/** Share the official API between cards, but allow another attempt after a blocked load. */
export function loadYoutubePlayer(): Promise<YoutubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (loading) return loading;
  loading = new Promise<YoutubeApi>((resolve, reject) => {
    const script = document.createElement('script');
    const previous = window.onYouTubeIframeAPIReady;
    const cleanup = () => {
      clearTimeout(timeout);
      script.onerror = null;
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous;
    };
    const failed = () => {
      cleanup();
      script.remove();
      loading = undefined;
      reject(new Error('YouTube player could not load'));
    };
    const ready = () => {
      if (!window.YT?.Player) { failed(); return; }
      cleanup();
      resolve(window.YT);
      previous?.();
    };
    const timeout = setTimeout(failed, 15000);
    window.onYouTubeIframeAPIReady = ready;
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = failed;
    document.head.append(script);
  });
  return loading;
}
