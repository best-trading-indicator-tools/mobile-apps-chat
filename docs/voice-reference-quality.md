# Voice-reference quality

Every prepared reference must use the original speaker’s audio track, not an automatically dubbed translation. Select a single-speaker interval with complete words and accurate source timestamps. Reject overlap, another participant’s speech, clipped syllables or distorted recordings.

`npm run voice:prepare` now prefers the original audio track, accurately re-encodes the selected time range and runs local HTDemucs vocal separation. It requires `yt-dlp`, `ffmpeg` and `uv`; `uv` installs the pinned Demucs dependency in its own environment. It produces a candidate WAV, attribution and a processing record with input/output hashes. There are no provider calls or paid processing services in this preparation step.

Do not publish raw YouTube/podcast audio directly. Review the cleaned reference for remaining music, other voices and separation artifacts; vocal extraction cannot guarantee their absence. Check its exact transcript and a generated reply. Prefer another clean source, or the labeled generic fallback, if the result is unsuitable. Add the cleanup method/date to the catalog; the prepared-voice test requires them. Keep candidate downloads and API test outputs outside Git.

## Marc Lou, 31 October 2026

Replaced the music-backed `eqgUjOByexc` recording with the original English track from the 1of10 Podcast interview `m11x-jMoEnE`, 2:25.46–2:48.60. The source interval starts after the interviewer’s question and ends after Marc says “internet.” The published file is mono 16 kHz PCM, about 23.14 seconds, with local HTDemucs vocal extraction. Its transcript was rechecked with local Whisper after cleanup.

Live Fish S2.1 Pro Free tests produced English and French replies. Local transcription recovered the intended test sentences. An AudioSet AST classifier flagged music in the old reference (scores 0.546–0.568), compared with 0.003–0.006 in the replacement and 0.006–0.009 in generated test replies. These are automated comparison scores, not calibrated probabilities or proof of perfect audio. The French generated preview was supplied to the user for listening. No human listening approval is recorded here.

Two Marc synthesis requests used the explicitly selected free model (123 and 149 UTF-8 bytes). Estimated speech API cost: $0 under the dated free-tier terms; no paid fallback was used. Voice similarity is not established by transcription or an HTTP success response.
