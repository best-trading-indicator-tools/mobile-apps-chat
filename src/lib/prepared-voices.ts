// Only add a sample after checking its source, speaker and selected interval.
export const PREPARED_VOICES: Record<string, { audio: string; source: string; title: string; interval: string; transcript: string }> = {
  'marc-louvion': {
    audio: '/voices/marc-louvion.wav',
    source: 'https://www.youtube.com/watch?v=eqgUjOByexc&t=67',
    title: 'Marc Lou — My story', interval: '1:07–1:18',
    transcript: "So in this video, I'm going to share my story transparently from everything I did and what I learned from it, and I hope it inspires anyone on the journey. So let's get started.",
  },
};
