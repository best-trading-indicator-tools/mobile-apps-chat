# Voice-reference quality

Every prepared reference must use the original speaker’s audio track, not an automatically dubbed translation. Select a single-speaker interval with complete words and accurate source timestamps. Reject overlap, another participant’s speech, clipped syllables or distorted recordings.

`npm run voice:prepare` now prefers the original audio track, accurately re-encodes the selected time range and runs local HTDemucs vocal separation. It requires `yt-dlp`, `ffmpeg` and `uv`; `uv` installs the pinned Demucs dependency in its own environment. It produces a candidate WAV, attribution and a processing record with input/output hashes. There are no provider calls or paid processing services in this preparation step.

Do not publish raw YouTube/podcast audio directly. Review the cleaned reference for remaining music, other voices and separation artifacts; vocal extraction cannot guarantee their absence. Check its exact transcript and a generated reply. Prefer another clean source, or the labeled generic fallback, if the result is unsuitable. Add the cleanup method/date to the catalog; the prepared-voice test requires them. Keep candidate downloads and API test outputs outside Git.

For residual background sound, `--speech-denoise` applies local DNS64 speech enhancement after HTDemucs. It is optional because stronger cleanup can damage speech. Recheck the result and replace the source if cleanup remains unsuitable. Direct podcast downloads can be converted to a selected mono PCM excerpt with `ffmpeg` and passed through the same `scripts/clean-voice-reference.py` helper. Never substitute a different speaker or an automatically dubbed track.

## Library expansion, 31 October 2026

Added 43 references: 41 YouTube excerpts and two original podcast excerpts, making 44 with Marc. All new references use HTDemucs; nine also use DNS64. Source changes were needed for Jack Friks, Hunter Isaacson, Nevo David and David Im. Host interjections and incomplete endings were removed from selected excerpts. The catalog records source intervals and the SHA-256 of each final WAV; tests reject unreviewed asset replacements.

All 43 new references were checked with local transcription and an AudioSet AST classifier, then used for live Fish S2.1 Pro Free synthesis in English and French. Final reference and generated-speech music scores were below 0.05. Known-language retranscription resolved several automatic language-detection errors. Two French requests were regenerated after weak transcription matches. The 86 final replies matched the intended test sentences with normalized text similarity of at least 0.92. These thresholds are automated screening signals, not proof of music-free sound, natural accent or correct voice identity. No human listening approval is recorded.

The credential-free record is `docs/voice-library-checks.json`. It includes all 88 synthesis requests in this expansion, including two discarded French attempts: 11,994 UTF-8 bytes on the explicitly free model, estimated $0 under the checked terms. No paid fallback was used. Marc and generic-reference generation from earlier work are excluded from this incremental total. The five founders without an attributable usable recording retain the labeled generic fallback.

## Marc Lou, 31 October 2026

Replaced the music-backed `eqgUjOByexc` recording with the original English track from the 1of10 Podcast interview `m11x-jMoEnE`, 2:25.46–2:48.60. The source interval starts after the interviewer’s question and ends after Marc says “internet.” The published file is mono 16 kHz PCM, about 23.14 seconds, with local HTDemucs vocal extraction. Its transcript was rechecked with local Whisper after cleanup.

Live Fish S2.1 Pro Free tests produced English and French replies. Local transcription recovered the intended test sentences. An AudioSet AST classifier flagged music in the old reference (scores 0.546–0.568), compared with 0.003–0.006 in the replacement and 0.006–0.009 in generated test replies. These are automated comparison scores, not calibrated probabilities or proof of perfect audio. The French generated preview was supplied to the user for listening. No human listening approval is recorded here.

Two Marc synthesis requests used the explicitly selected free model (123 and 149 UTF-8 bytes). Estimated speech API cost: $0 under the dated free-tier terms; no paid fallback was used. Voice similarity is not established by transcription or an HTTP success response.

## Marc Lou in French, 31 October 2026

Marc keeps his English reference by default. When the latest user message in a call reads as French (`isFrenchText`), his reply uses a French reference instead (`callVoiceFor`, `voice.language = 'fr'`). Other mentors and voices the user picked are unchanged. The server accepts only `fr` and falls back to the usual reference when a mentor has no French recording.

The French reference is the original French track of Sans Permission `-AeFu1XBvwM`, 6:20.45–6:39.20 (Marc answering about his first project, not the hosts). It was later extended to 6:44.25 (see “Falling sentence endings” below). It was cut from the original-language audio, converted to mono 16 kHz PCM, about 18.75 seconds, and cleaned with local HTDemucs vocal extraction. Local Whisper large-v3 confirmed the transcript and the clean start and end: it begins on “Ça donne rien du tout” and ends after “c’est même pas utilisable”, with no host speech. No Fish synthesis was run for this check, and no human listening approval is recorded here.

## Falling sentence endings, 31 October 2026

Fish continues straight on from the reference audio, which made some mentors sound unfinished at the end of their sentences. Many excerpts were cut while the speaker was still mid-thought, so the last sentence ends on a rising pitch while the transcript puts a full stop there. Each reference should now end on a sentence whose last word falls in pitch, with the transcript ending at that word.

Measurement: local Whisper word timings aligned to the stored transcript, Praat (parselmouth) pitch in semitones relative to the speaker’s median, and the last 400 ms of voicing before the cut. A falling end means at least 1.5 semitones below the median, without rising over that stretch. These are automated pitch measurements, not human listening approval.

- Trimmed to an earlier falling sentence end inside the existing clip: Alex Slater, Hunter Isaacson, Ilias Ism, Tibo Maker.
- Extended from the same source and start to the speaker’s next falling sentence end (same HTDemucs cleanup, plus DNS64 for Matt Gittleson as before; host speech excluded): Anada Lakra, David Im, Jake Motyl, Josh Mohrer, Marc Lou (French), Matt Epstein, Matt Gittleson, Shamus Madan, Vahe Baghdasaryan. Matt Gittleson now ends flat to slightly falling rather than rising.
- Unchanged: Guillem Ros, Jay Raavi, Nicole, Patrick Stuart-Constant and Yves Benchimol end almost every sentence high in their sources, so no falling end exists within 30 seconds of their excerpts. Alex Vech’s transcript has no full stops.

Every other reference already ends falling. `docs/voice-library-checks.json` records each re-cut (`endingRecut`, previous hash and duration). Its `generated` synthesis scores were measured on the previous cuts. No Fish synthesis was run for this change.
