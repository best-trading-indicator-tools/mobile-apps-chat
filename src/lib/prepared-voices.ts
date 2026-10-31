// Only add a sample after checking its source, speaker and selected interval.
export const PREPARED_VOICES: Record<string, { audio: string; source: string; title: string; interval: string; transcript: string; cleanup: { method: 'htdemucs-vocals'; checkedOn: string } }> = {
  'marc-louvion': {
    audio: '/voices/marc-louvion.wav',
    source: 'https://www.youtube.com/watch?v=m11x-jMoEnE&t=145',
    title: '1of10 Podcast — Marc Lou', interval: '2:25.46–2:48.60',
    cleanup: { method: 'htdemucs-vocals', checkedOn: '2026-10-31' },
    transcript: "I never thought I would be a YouTuber and I never even dreamed of being a YouTuber. And actually, to this point, I don't introduce myself as a YouTuber. I would say more YouTube as a place where I can share stories of what I do. So my stuff, the things I really like is to create things. And mostly I create apps like little softwares, little websites, free tools that I put on the Internet.",
  },
};

