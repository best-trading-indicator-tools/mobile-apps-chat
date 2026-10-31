# AI mentor calls

The public setup guide is `/voice`, linked from the landing page, call setup and the Voice mode onboarding step. Provider facts for those surfaces live in `src/lib/voice-info.ts`. Keep the dated free window and separate chat-provider costs clear; Sauce is not affiliated with Fish Audio.

Call setup is a four-step wizard: connect the AI provider inline, connect Fish Audio, select a voice, then review microphone access and start. Existing connections resume at the first missing step. No microphone permission is requested before Start call.

The Call button in a mentor chat opens a one-to-one audio call. It uses the same persona research, selected tone, conversation and app context as text chat. A separate voice delivery instruction keeps replies speakable. The call is always labeled an AI simulation. There is no camera or simulated live video of the real person.

The browser uses Silero VAD v6 to find turns and Whisper Base to transcribe locally. The first call downloads the speech model. Recognition preserves the spoken language rather than translating it. The call prompt follows the latest user message’s language (unless the user requests another), so French input receives a French answer; the same Fish reference can speak supported languages. Fish Audio receives the mentor's reply text and a voice reference, and streams 24 kHz PCM back through Sauce. Users bring both their chat-provider key and Fish key; neither is persisted. The default is `s2.1-pro-free`; the paid model is an explicit selection. There is no automatic paid fallback.

Mute disables microphone tracks. Barge-in cancels the current reply and scheduled audio; a manual Interrupt control is also available. Headphones improve echo rejection. Hang-up, unmount, page navigation and a hidden tab stop the microphone, transcription worker and playback. Provider requests already sent may still incur charges. Transcripts are saved in the current browser chat. Calls are limited to the current host, even when other mentors appear in the earlier text conversation.

## Voice sources and scaling

Prepared references are indexed by the canonical founder slug in `src/lib/prepared-voices.ts`, with a WAV asset in `public/voices/`. Each includes the original video URL, interval and exact words. These are recordings used as cloning references, not generated demos or evidence that the founder participates. Marc Louvion’s reference is a cleaned interview excerpt from the 1of10 Podcast, `m11x-jMoEnE`, 2:25.46–2:48.60. See [voice reference quality](voice-reference-quality.md) for the cleanup requirements and checks.

Every speech request supplies the selected clip using Fish's documented MessagePack `references` field. This is instant/reference cloning and creates **no saved model** in the Fish library. Many founders therefore do not require many saved voice slots. Account request limits, generation rules and current model availability still apply. Free-model latency is not guaranteed. Existing Fish voice IDs are supported separately and must be accessible to the caller's key.

Users can also upload a short audio/video recording, select 10–30 seconds, preview the excerpt and use it as a voice. The browser extracts mono 16 kHz PCM. If no transcript is supplied, local Whisper supplies one. Uploaded references live only in tab memory and are excluded from persisted settings. They are sent to Fish with speech requests; Fish's processing/retention policies apply. They disappear on reload. No arbitrary URL fetching occurs in the voice API.

### Add another prepared founder voice

1. Find an original public video or podcast. Check the speaker, and select 10–30 seconds with complete words, one speaker, no competing music and little noise. Do not use another participant's voice or silently substitute a generic voice. Synthetic expert personas need a separately selected original voice, not an invented founder recording.
2. With `yt-dlp`, `ffmpeg` and `uv` installed, prepare a candidate locally:

   ```sh
   npm run voice:prepare -- --slug founder-slug --url 'https://www.youtube.com/watch?v=VIDEO_ID' --start 67.4 --duration 20 --transcript-file transcript.txt
   ```

3. Review the original interval and exported WAV, correct the transcript, and test a generated line for identity, intelligibility and pacing. The helper selects the original audio track, trims accurately and removes background audio with local HTDemucs vocal extraction. It produces candidates and a processing record under `output/voices/`; it does not publish or create Fish models. Check residual music, overlap and extraction artifacts before using a candidate.
4. Copy the reviewed WAV to `public/voices/founder-slug.wav` and add its attribution and transcript to `PREPARED_VOICES`. Run `node --conditions=react-server --import tsx --test tests/prepared-voices.test.ts tests/voice.test.ts`, the normal build and integration checks. The server's asset tracing includes these WAV files.
5. Keep a short record of source, interval and checks. Voices without a reviewed sample remain upload/voice-ID setup only. Adding one reference does not require a change to the call engine.

## Costs and live checks

Official documentation checked October 31, 2026 lists S2.1 Pro Free at $0 per million UTF-8 bytes and paid S2.1 Pro at $15. The call UI's paid estimate counts submitted reply bytes and excludes the chat model. Provider billing is authoritative. Fish currently advertises the free window through November 30, 2026; it is not a promise of permanently free access. See [the current free-tier announcement](https://fish.audio/blog/s2-1-pro-free-api/). Local speech recognition has no API fee, but uses device CPU and model download bandwidth.

The initial test account returned a zero API balance and a 403 on persistent model creation (`0/0` slots). The documented direct-reference free-model request succeeded. This is why prepared references do not depend on creating a saved model. Website subscription slots and API model-creation limits are separate.

Browser validation used synthetic microphone audio with the real local recognizer and live Fish speech; chat-provider replies were mocked. English input, French input and a switch back to English were checked. A separate French Fish request succeeded with Marc's English reference clip. Recognition is not perfect, and neither automated transcription nor a successful synthesis request establishes voice-similarity quality. The local worker explicitly detects Whisper's language token on every turn because Transformers.js 4.3.2 otherwise defaults to English. The browser checks also verified interruption, mute/unmute, track cleanup, responsive layouts and memory-only credentials. Free-model tests left the observed API credit balance at zero; no paid fallback was used.

References: [Fish API pricing](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits), [TTS request schema](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech), [Voice cloning](https://docs.fish.audio/features/voice-cloning).

MCP and the portable skill continue serving the same canonical mentor context. They do not start microphone sessions, access browser settings or accept Fish keys. `get_capabilities` records this boundary.

## Call responsiveness

Calls use a dedicated short spoken delivery prompt without the written-response or visual-renderer style blocks. A short complete sentence can start synthesis while the model continues writing; at most one following phrase is prefetched. Interrupting or ending the call cancels both playback and pending speech requests. The local recognizer warms up and the selected app context is prepared before Listening, rather than waiting for the first spoken question. Whisper detects the language and transcribes in a single decoder run, avoiding a second full audio encoding on each turn. The prefix explicitly selects transcription, so French is not translated to English; language detection starts fresh for every turn/chunk.

The call distinguishes local transcription, AI response preparation and waiting for Fish Audio. A local timing disclosure measures end-of-utterance to first scheduled audio, split into recognition, AI-to-first-spoken-phrase (including any request preparation), and Fish synthesis. These timings are not sent to analytics and contain no credentials or transcript. They exclude the speech-end silence window and do not claim a latency guarantee for Fish’s free tier.
