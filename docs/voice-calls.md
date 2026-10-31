# AI mentor calls

The public setup guide is `/voice`, linked from the landing page, call setup and the Voice mode onboarding step. Provider facts for those surfaces live in `src/lib/voice-info.ts`. Keep the dated free window and separate chat-provider costs clear; Sauce is not affiliated with Fish Audio.

Call setup is a four-step wizard: connect the AI provider inline, connect Fish Audio, select a voice, then review microphone access and start. Existing connections resume at the first missing step. No microphone permission is requested before Start call.

The Call button in a mentor chat opens a call with the host and invited chat mentors (up to eight). It uses the same persona research, selected tone, conversation and app context as text chat. A separate voice delivery instruction keeps replies speakable. The call is always labeled an AI simulation. There is no camera or simulated live video of the real person.

The call toolbar exposes **App context** and **Invite mentors** before and during calls. Users can edit a saved profile, select/add another app, or clear the selection, and add/remove guests without reconnecting the microphone. Opening these controls pauses input while the current response keeps playing; returning restores the previous mute setting. Fast transcription still bills the connected pause. Changes apply to the next question, whose app snapshot and participant list are fixed for that round. Earlier messages keep their original context. Invited mentors persist in the chat and use their prepared voice or labeled generic fallback; invitation alone never triggers a reply. The current caption only shows turns from this call and the portrait matches its speaker. Earlier conversation remains in the transcript.

The browser uses Silero VAD v6 to find turns and Whisper Base to transcribe locally. The first call downloads the speech model. Recognition preserves the spoken language rather than translating it. The call prompt follows the latest user message’s language (unless the user requests another), so French input receives a French answer; the same Fish reference can speak supported languages. Fish Audio receives the mentor's reply text and a voice reference, and streams 24 kHz PCM back through Sauce. Users bring both their chat-provider key and Fish key; neither is persisted. The default is `s2.1-pro-free`; the paid model is an explicit selection. There is no automatic paid fallback.

Mute disables microphone tracks. Barge-in cancels the current reply and scheduled audio; a manual Interrupt control is also available. Headphones improve echo rejection. Hang-up, unmount and page navigation stop the microphone, transcription worker and playback. Pause suspends a separate speaker AudioContext, so the voice and the caption freeze mid-word while the microphone keeps listening; Resume continues, and speaking or typing clears the pause. Captions align to the audio itself: quiet stretches (RMS under 0.015 for 220 ms or more) are detected as audio is scheduled, and each sentence is matched to the longest pause near its estimated end, so the text re-anchors at every sentence. Measured speaking rates are saved per voice for later calls. Turns made only of fillers ("Mm-hmm", "Euh") and Whisper's silence captions are ignored, so room noise doesn't make the mentor talk. Spoken text drops citation links such as "(source)"; the transcript keeps them. A call keeps running when another window covers the tab; one left in a background tab ends after 10 minutes. The center caption follows the speech: each reply reports the text sent to the voice and when its audio is scheduled, and the caption reveals text at the measured speaking rate, pausing with audio gaps and freezing on interruption. Provider requests already sent may still incur charges. Transcripts are saved in the current browser chat. One mentor answers by default, starting with the host. Explicitly addressing a participant changes the current mentor for follow-ups; an explicit team request queues everyone sequentially. A single cancellation controller covers the round, so interruption stops later speakers as well. Local EN/FR routing costs no extra LLM request. A UI recipient selector is available when speech recognition misses a name.

## Voice sources and scaling

Prepared references are indexed by the canonical founder slug in `src/lib/prepared-voices.ts`, with a WAV asset in `public/voices/`. Each includes the original video URL, interval and exact words. These are recordings used as cloning references, not generated demos or evidence that the founder participates. The `/voice#voices` catalog lists the currently prepared recordings and original source intervals. Marc’s original music-backed reference has been replaced with an interview excerpt.

Prepared/sample speech requests supply the selected clip using Fish's documented MessagePack `references` field. A clearly labeled generic AI voice is selected automatically when a prepared reference is unavailable; it uses a stable synthetic reference, never another founder’s recording. This is instant/reference cloning and creates **no saved model** in the Fish library. Many founders therefore do not require many saved voice slots. Account request limits, generation rules and current model availability still apply. Free-model latency is not guaranteed. Existing Fish voice IDs are supported separately and must be accessible to the caller's key.

The 31 October library contains 44 real-person references, including Marc. Aaron Paul, Jacob Rodri, Lino Leighton, Henry Langmack and Lucas use the generic voice, as do the three synthetic expert personas. The new batch's source intervals, audio hashes, automated audio checks and test-cost ledger are in `docs/voice-library-checks.json`. These checks do not establish perfect voice similarity or human listening approval.

Users can also upload a short audio/video recording, select 10–30 seconds, preview the excerpt and use it as a voice. The browser extracts mono 16 kHz PCM. If no transcript is supplied, local Whisper supplies one. Uploaded references live only in tab memory and are excluded from persisted settings. They are sent to Fish with speech requests; Fish's processing/retention policies apply. They disappear on reload. No arbitrary URL fetching occurs in the voice API.

### Add another prepared founder voice

1. Find an original public video or podcast. Check the speaker, and select 10–30 seconds with complete words, one speaker, no competing music and little noise. Do not use another participant’s voice. Unavailable or unsuitable recordings use the labeled generic fallback, including synthetic expert personas.
2. With `yt-dlp` and `ffmpeg` installed, prepare a candidate locally:

   ```sh
   npm run voice:prepare -- --slug founder-slug --url 'https://www.youtube.com/watch?v=VIDEO_ID' --start 67.4 --duration 20 --transcript-file transcript.txt
   ```

3. Review the original interval and exported WAV, correct the transcript, and test a generated line for identity, intelligibility and pacing. The helper produces candidates under `output/voices/`; it does not publish or create Fish models.
4. Copy the reviewed WAV to `public/voices/founder-slug.wav` and add its attribution and transcript to `PREPARED_VOICES`. Run `node --conditions=react-server --import tsx --test tests/prepared-voices.test.ts tests/voice.test.ts`, the normal build and integration checks. The server's asset tracing includes these WAV files.
5. Keep a short record of source, interval and checks. Voices without a reviewed sample use the labeled generic fallback and can be overridden with an upload or Fish voice ID. Adding one reference does not require a change to the call engine.

## Costs and live checks

Official documentation checked October 31, 2026 lists S2.1 Pro Free at $0 per million UTF-8 bytes and paid S2.1 Pro at $15. The call UI's paid estimate counts submitted reply bytes and excludes the chat model. Provider billing is authoritative. Fish currently advertises the free window through November 30, 2026; it is not a promise of permanently free access. See [the current free-tier announcement](https://fish.audio/blog/s2-1-pro-free-api/). Local speech recognition has no API fee, but uses device CPU and model download bandwidth.

The initial test account returned a zero API balance and a 403 on persistent model creation (`0/0` slots). The documented direct-reference free-model request succeeded. This is why prepared references do not depend on creating a saved model. Website subscription slots and API model-creation limits are separate.

Browser validation used synthetic microphone audio with the real local recognizer and live Fish speech; chat-provider replies were mocked. English input, French input and a switch back to English were checked. A separate French Fish request succeeded with Marc's English reference clip. Recognition is not perfect, and neither automated transcription nor a successful synthesis request establishes voice-similarity quality. The local worker explicitly detects Whisper's language token on every turn because Transformers.js 4.3.2 otherwise defaults to English. The browser checks also verified interruption, mute/unmute, track cleanup, responsive layouts and memory-only credentials. Free-model tests left the observed API credit balance at zero; no paid fallback was used.

References: [Fish API pricing](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits), [TTS request schema](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech), [Voice cloning](https://docs.fish.audio/features/voice-cloning).

MCP and the portable skill continue serving the same canonical mentor context. They do not start microphone sessions, access browser settings or accept Fish keys. `get_capabilities` records this boundary.

## Call responsiveness

Voice requests allow up to 2,048 output tokens because provider reasoning also consumes that allowance. The spoken prompt still asks for at most 60 words. Cost estimates use the same allowance. Provider token-limit cutoffs produce an incomplete reply and an actionable error instead of a successful finish; reported usage is retained, partial trailing words are not flushed to speech, and no automatic paid retry is made. This applies to all five chat providers. MCP and the portable skill do not run browser voice sessions.

Calls use a dedicated short spoken delivery prompt without the written-response or visual-renderer style blocks. A short complete sentence can start synthesis while the model continues writing; at most one following phrase is prefetched. Interrupting or ending the call cancels both playback and pending speech requests. The local recognizer warms up and the selected app context is prepared before Listening, rather than waiting for the first spoken question. Whisper detects the language and transcribes in a single decoder run, avoiding a second full audio encoding on each turn. The prefix explicitly selects transcription, so French is not translated to English; language detection starts fresh for every turn/chunk.

The call distinguishes local transcription, AI response preparation and waiting for Fish Audio. A local timing disclosure measures end-of-utterance to first scheduled audio, split into recognition, AI-to-first-spoken-phrase (including any request preparation), and Fish synthesis. These timings are not sent to analytics and contain no credentials or transcript. They exclude the speech-end silence window and do not claim a latency guarantee for Fish’s free tier.

## Mode and voice speed during a call

The call bar has a Mode picker (the same modes as the chat, kept in sync with it) and a Voice speed picker (0.75× to 1.5×). Speed is saved in this browser's preferences and sent to Fish as `prosody.speed`, which changes pace without changing pitch; normal speed sends nothing. Both apply from the next reply: a reply already being written or spoken keeps its mode and pace, and the call says so. Captions learn a separate speaking rate for each speed. MCP and the portable skill do not run voice calls, so speed has no MCP equivalent.

## Group-call validation

Routing, sticky follow-ups, sequential voice selection, shared history, whole-team interruption and per-reply cost IDs are covered by the voice test suite. The group uses one ASR connection; each spoken reply owns its own TTS connection/reference. Setup estimates a single response and a whole-team round separately. Generated voice similarity is not guaranteed by these protocol tests.

The 31 October browser fixture exercised Marc → Julia → a whole-team round (Marc, Julia, David), retaining attributed history and selecting the matching reference for all five replies. It used a synthetic microphone, mocked chat replies and mocked streaming frames; the separate reference-library tests used real Fish synthesis. The group opened one transcription session and hang-up ended the microphone track. Desktop and 390px mobile layouts were checked. This fixture does not measure live network latency or real microphone recognition.
