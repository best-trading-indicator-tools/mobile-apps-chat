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

## Jake Castillo and Alex Slater, 1 November 2026

Jake now has a dedicated reference from Starter Story Build `dqEmcgs1KkU`, 1:53.70–2:09.95, using his original English track. HTDemucs alone left a music-classification score as high as 0.149; adding DNS64 reduced the maximum to 0.012. Both English and French calls use this English reference, with the existing language behavior unchanged.

Alex's compressed call recording was replaced by the studio interview with Brett Malinowski `AY4R2p2i8nM`, 0:35.10–0:48.02. The excerpt uses HTDemucs followed by +4.375 dB linear gain to a 0.95 peak, without compression or timing changes. Automated NISQA estimated the studio reference at 3.84/5 versus 2.48/5 for the old recording. An intermediate remote-interview candidate did not improve that measure and was discarded. These estimates are not human quality ratings or proof of likeness.

The final references have falling measured endings and no clipped samples. English and French generated previews pass normalized transcription matching and music-score screening. Source context, cleanup hashes, pitch, NISQA, transcript checks and all synthesis attempts are recorded in `docs/jake-alex-voice-checks-2026-11-01.json`. No direct listening review was possible in this session; the generated previews are supplied for listening, and perceived likeness, accent and naturalness remain unverified. Reference ASR disagreements on Jake's final “inputs” and Alex's “scale” are retained in the audit; stored transcripts follow the longer original-context transcription.

This update used 11 Fish S2.1 Pro Free synthesis requests, including comparisons and discarded variants, totaling 1,795 UTF-8 bytes. Estimated API cost is $0 under the official free-model terms checked on 1 November; no paid fallback was used and no request-level invoice was available. This is separate from the October library-expansion total. Website call routing uses these references automatically; explicit user voice choices still take precedence. The MCP and portable skill's website-only call boundary is unchanged.

## Tibo Maker, 1 November 2026 — user-approved sample B

Replaced Tibo's 14.94-second Peter Yang reference with the original English track from Aakash Gupta's interview `o_KfvIHTsiA`, 1:22.65–1:46.65. The 24-second, single-speaker excerpt uses local HTDemucs cleanup and an exact matching transcript. The user listened to the generated comparison and selected sample B: “sample B is good.” The published reference is byte-for-byte the reference used for that sample; the preview received only a constant playback-level adjustment.

The comparison tested the old single reference, this new single reference and three new excerpts totaling 64.95 seconds on the same two English sentences. All six outputs passed local transcription, music-event and clipping checks. The selected pair matched both intended transcripts exactly under normalized comparison. NISQA estimates favored the new single reference on average, but these scores are not likeness judgments. No assistant direct-listening verdict is claimed. French synthesis from the replacement has not been checked.

The source metadata, cleanup hash, all six generated checks, preview processing and the user's selection are in `docs/tibo-voice-checks-2026-11-01.json`. All six Fish S2.1 Pro Free requests, including the unselected comparisons, total 858 UTF-8 bytes and an estimated $0 under the official free-model terms checked on 1 November; no paid fallback, billable retry or fal.ai request was used, and no request-level invoice was available. Publishing the selected reference generated no additional speech.

Only Tibo's default reference changes. Existing call routing, custom voice choices, MCP and portable skill behavior remain unchanged. No multiple-reference infrastructure is part of this release. Fish supports longer and multiple references, but this comparison does not justify a blanket replacement. Current user feedback is tracked separately in `docs/voice-listening-feedback.json`; later approvals for Alex and Jake are documented below. Other untested founders must not be assumed accepted.

## Jake reverb revision and user listening feedback, 1 November 2026

The user approved Alex's English preview as “perfect” and reported excessive reverb in Jake's original English preview. Alex's reference and approved preview are unchanged. This feedback supersedes any implication that Jake's earlier automated checks established acceptable sound.

Replaced Jake's Starter Story/DNS64 reference with his original English App Masters interview `_uEoWEQV5O0`, 2:27.56–2:44.70. Jake is labeled on screen and uses a microphone close to his mouth. The excerpt starts on “Let's test this out” and ends on “as high as we could,” before the host resumes at 2:45.10. It uses HTDemucs only, with a measured falling sentence ending. A Sub Club excerpt was also tested; its reference ending rose in pitch.

The user listened to the new App Masters-based English preview and judged it “much better.” That approval applies to the exact English test audio, SHA-256 `565f5f76b51d1dba570053896f951521c4cc0c8f59db3d0365ed588d7dc099cd`; it is not a claim that every future response or the French preview was listened to. English and French automated transcript, music and clipping checks are recorded in `docs/jake-voice-reverb-checks-2026-11-01.json`. Overall NISQA improved from 3.50 to 4.72 for the identical English sentence. SRMR did not agree with the user's original listening preference and was not used as an acceptance criterion. Neither metric proves absence of reverb or correct likeness.

This revision used three synthesis requests (two English candidates and one French check), 483 UTF-8 bytes, estimated $0 on Fish S2.1 Pro Free. No paid fallback was used; no request-level invoice was available. This is incremental to the 11 earlier requests, not a replacement for their ledger. The website uses the new Jake reference automatically; user-selected overrides and the MCP/skill call boundary are unchanged.

## Robby Frank, 1 November 2026

Added an English reference from Robby’s own tutorial `SzQsgm9lOaw`, 6:54.12–7:11.79, using the original English audio track. The 17.67-second mono PCM excerpt uses local HTDemucs vocal separation. Source-context and cleaned-reference transcription were checked, with complete sentence boundaries retained. The stored transcript preserves a repeated “the” from the source-context transcription.

The English Fish S2.1 Pro Free preview exactly matched the intended text under normalized transcription comparison. Reference and preview had no clipped samples and maximum music-classifier scores below 0.002. These are automated checks; no direct listening approval or subjective likeness verdict is recorded. The pitch tracker’s last-word octave ambiguity is retained in the audit rather than described as a confirmed falling ending. The preview is supplied for listening.

`docs/robby-frank-voice-checks-2026-11-01.json` records the source, cleanup, hashes, checks and both synthesis requests, totaling 302 UTF-8 bytes. The user clarified English only after the English and French requests had already been submitted. Only English was evaluated and delivered; there is no French reference or language-specific override. Estimated incremental speech API cost is $0 under the official free-model terms checked November 1, with no paid fallback and no request-level invoice available. No fal.ai requests were used.

The canonical persona and research also serve MCP and the portable skill; calls remain website-only. Explicit user-selected voice overrides still take precedence.

## Dawson Gibbs, 2 November 2026

Dawson’s English call reference comes from the original track of his Superwall interview, 12:40.95–12:56.73. Local vocal extraction and DNS64 cleanup preserved a complete guest turn ending before Joseph Choi resumes. The generated English test reply matched the intended words after normalization. The [voice check record](dawson-gibbs-voice-checks-2026-11-02.json) includes the reference hash, measured ending, music screening and Fish Audio request estimate.

## Mauro Botanes, 2 November 2026

The English reference comes from Mauro’s answer on Tap & Swipe about Symmetry’s early creator strategy, 2:33.005–2:55.190 on the original English track. Local HTDemucs extraction isolated the speech. The [voice check record](mauro-botanes-voice-checks-2026-11-02.json) includes the source boundaries, audio hash, transcription differences and one English reply generated through the app with Fish Audio.

## Jon Yongfook, 3 November 2026

Jon’s call voice uses the original English audio from his Ahrefs Podcast interview. In the selected passage, 18:25.65–18:38.72 of the publisher’s audio edition, he explains why a solo founder needs time for marketing. The [voice check record](jon-yongfook-voice-checks-2026-11-03.json) includes the source, measured audio checks, generated English reply and synthesis attempts.

## Eight founder mentors, 4 November 2026

Added original English references for Tyler Denk, Luis von Ahn, Rahul Vohra, Brian Chesky, Jason Fried, Dharmesh Shah, Guillermo Rauch and Tobi Lütke. Each 10–30-second single-speaker excerpt was selected against the interview context and captions, prepared with `voice:prepare` / HTDemucs and transcribed locally after cleanup. Published WAV hashes, source intervals and transcripts are recorded in `docs/eight-founder-voice-checks-2026-11-04.json`. Existing custom voice choices still win; both languages use the new English reference.

All eight references and 16 live Fish replies (English and French per mentor) passed automated music-event screening below 0.05 and clipping checks. Generated replies reached normalized transcription similarity of at least 0.983. Minor French transcription disagreements are retained in the audit. These are screening results, not human listening approval or proof of perceived likeness, accent or naturalness. No live microphone round-trip or generated-answer quality evaluation is claimed.

The incremental run made 16 Fish S2.1 Pro Free requests, totaling 2,384 UTF-8 bytes, with no retries or discarded outputs. Estimated speech API cost: $0 under the official free terms checked on 4 November; request-level billing was unavailable. No paid fallback or fal.ai processing was used. Website, group-chat and voice routing use the canonical roster; MCP and the portable skill discover the same research while keeping their existing website-only voice boundary. The credential used for checks is not in the repository.

## Max Crakanthorp, 4 November 2026

Added Max’s original English reference from his Google Ads tutorial, 14:44.52–15:10.72. Original metadata links his @lifemaximised account; the selected speaker frame, nearby captions and local context transcription were inspected. The 26.20-second excerpt uses local HTDemucs cleanup and ends at a complete sentence with a measured falling pitch. The public WAV hash and transcript are in `docs/max-crakanthorp-voice-checks-2026-11-04.json`. Both call languages use this English reference; custom choices still take precedence.

The reference and selected English/French previews passed automated clipping and music screening below 0.05. English transcription matches exactly; final French transcription differs at the homophone construit/construis. Two earlier French comparisons had other word disagreements and were discarded. These measurements are not direct listening, proof of likeness or human approval. No live browser microphone round-trip was performed.

The credential-free audit includes all four Fish S2.1 Pro Free requests, including both discarded comparisons, totaling 610 UTF-8 bytes. Estimated incremental speech API cost: $0 under official free-model terms checked November 4. Request-level invoice unavailable; no paid fallback or fal.ai processing used. This total is separate from the earlier eight-founder expansion.


## Andrew Gazdecki, 6 November 2026

Added Andrew’s original English reference from his SaaS Club interview, 1:12.20–1:37.10. The 24.90-second single-speaker excerpt uses local HTDemucs cleanup and ends on a measured falling sentence. Original captions, nearby local transcription and a selected speaker frame support the attribution. The stored transcript corrects ASR disagreements in the quoted questions using the source captions; the raw transcription remains in the [voice check record](andrew-gazdecki-voice-checks-2026-11-06.json).

English and French generated previews passed automated transcription matching, clipping and music-event checks. English matched exactly; the French ASR differed at “des paiements” / “de paiement”. These are screening checks, not direct listening, human approval or proof of perceived likeness. Both call languages use this English reference; custom voice choices still take precedence. No live microphone round-trip was performed. MCP and the portable skill use the same persona and research, with calls remaining website-only.

Four Fish S2.1 Pro Free requests, including two discarded previews from the first reference, totaled 700 UTF-8 bytes. Estimated incremental speech API cost: $0 under the official free-model terms checked November 6; request-level billing was unavailable. No paid fallback or fal.ai processing was used.

## Sean Cannell, November 7, 2026

Sean’s default call voice uses 09:00.93–09:23.82 of the [original solo Think Media lesson](https://www.youtube.com/watch?v=pKT5p7RnMbY&t=540). Sean is visible as the presenter in this interval. The 22.89-second English reference was prepared with local HTDemucs. Whisper recovered the full first and last sentences, and the cleaned file contains no clipped samples. The English and French replies were synthesized through the call speech handler using Sean’s default reference on Fish S2.1 Pro Free. Two requests submitted 276 UTF-8 text bytes in total. The English retranscription matched the sample script. The French retranscription matched the spoken wording, with a homophonic singular/plural difference. The highest AudioSet music scores were 0.0029 for the source and below 0.0028 in the replies. These are automated checks. Human listening approval and independent voice-similarity ratings were not obtained.

## Connor Burd, 8 November 2026

Connor’s default call reference is the original English audio of [his Superwall interview](https://www.youtube.com/watch?v=zpTXi8WxeM0&t=1702), 28:22.68–28:34.60. He answers a question about creator fees. The excerpt starts after the host finishes asking the question and ends before the host’s follow-up. Word alignment was checked on the source and after cleanup. The published reference is 11.92 seconds of 16 kHz mono PCM, processed with HTDemucs vocal separation and DNS64 denoising. The highest AudioSet music score across the opening and closing ten seconds was 0.001 after enhancement. This is a screening score. It does not measure voice similarity. A live Sauce call on the saved DeepSeek and Fish connections generated an original English sentence using this reference before release.

## Mubbu, 15 November 2026

Mubbu’s default call reference is the original English audio of [his solo content-system video](https://www.youtube.com/watch?v=Q4PqbEVGoAw&t=338), 5:38.58–5:51.83, where he explains his three content objectives. It is his own channel and he is the only speaker. The 13.25-second mono 16 kHz reference was prepared with `voice:prepare` (HTDemucs vocals, no DNS64). Local Whisper large-v3 recovered the full first and last sentences, there are no clipped samples, and the AudioSet music score is 0.005 or lower. An earlier cut ended on a rising word and was trimmed to a falling sentence end. No generated reply was synthesized for this check because no Fish credential was available locally, and no human listening approval is recorded. Both call languages use this English reference. The [voice check record](mubbu-voice-checks-2026-11-15.json) has the source, hash and measurements.

## Antoine Bouganne, 16 November 2026

Antoine’s call reference is the original French audio of [his solo video on Claude and TikTok pay](https://www.youtube.com/watch?v=tkXY7ViENBc&t=244), 4:04.41–4:23.10, where he explains how his filming lights raised his RPM. It is his own channel and he is the only speaker. The 18.69-second mono 16 kHz reference was prepared with `voice:prepare` (HTDemucs vocals, no DNS64). It starts and ends on pauses between his sentences. Local Whisper large-v3 recovered the full first and last sentences. There are no clipped samples, the AudioSet music score is below 0.004, and the last word falls about 4.3 semitones below his median pitch. Two Fish S2.1 Pro Free replies, one French and one English, were generated with the saved Fish key and retranscribed exactly after normalization (408 UTF-8 bytes, estimated $0). Both call languages use this French reference, so English replies keep his French accent. No human listening approval is recorded yet. The [voice check record](antoine-bouganne-voice-checks-2026-11-16.json) has the source, hashes and measurements.

## Rob Hoffman, 17 November 2026

Rob’s call reference is the original English audio of [his solo AI search video](https://www.youtube.com/watch?v=5-gShkE0hlY&t=35), 0:35.05–1:02.40, where he explains how AI search crawlers decide which pages to rank. It is his own channel and he is the only speaker. His videos have a music bed under the voice throughout (AudioSet music 0.15–0.42 on the raw track), and HTDemucs alone left about 0.13, so the 27.35-second mono 16 kHz reference was prepared with `voice:prepare --speech-denoise` (HTDemucs plus DNS64), which brought the music score below 0.005. Local Whisper large-v3 recovered the full first and last sentences exactly, there are no clipped samples, and the last 400 ms sit about 2.6 semitones below his median pitch. One English and one French Fish S2.1 Pro Free reply were generated with the Fish key David supplied and retranscribed (411 UTF-8 bytes, estimated $0); English matched exactly and French differed only at the homophone alternative/alternatives. Both call languages use this English reference. No human listening approval is recorded yet. The [voice check record](rob-hoffman-voice-checks-2026-11-17.json) has the source, hashes and measurements.

## Adam Mosseri, 18 November 2026

Adam’s call reference is the original English audio of [Colin and Samir’s clip of their October 2026 interview](https://www.threads.com/@colinandsamir/post/De90Pbuk52l), which Mosseri reposted on Threads, 0:34.97–1:03.62 of the clip, where he explains long videos that can also appear as short ones. The clip has two speakers; the interval is Mosseri alone, cut at the pauses after the host’s line and before his next sentence. YouTube refused downloads in this environment and his own Reels need login, so the publisher’s MP4 from the public Threads page was cut with ffmpeg and cleaned with the same `scripts/clean-voice-reference.py` helper (HTDemucs vocals, no DNS64). The 28.65-second mono 16 kHz reference has no clipped samples and an AudioSet music score below 0.001. Local faster-whisper small recovered the full first and last sentences. One English and one French Fish S2.1 Pro Free reply were generated (342 UTF-8 bytes, estimated $0); English matched apart from a hyphen, French had small-model misreadings of an English-accented reply. Both call languages use this English reference. No human listening approval is recorded yet. The [voice check record](adam-mosseri-voice-checks-2026-11-18.json) has the source, hashes and measurements.

## James Smith, 19 November 2026

James’s call reference is the original English audio of [his solo video on why businesses need a personal brand](https://www.youtube.com/watch?v=Iy3ftQ_MuAM&t=7), 0:07.55–0:33.53, where he explains that social media was built for people, not shops. It is his own business channel and he is the only speaker. The raw track has no music bed (AudioSet music 0.0012–0.0013), and the 25.98-second mono 16 kHz reference was prepared with `voice:prepare` (HTDemucs vocals, no DNS64; music 0.0013–0.0048 afterwards). A first cut from the start of the video ended on a flat “Tesco” that Whisper misheard after cleanup, so the interval was moved to start after “limited.” and end on “following him.”, which falls about 2.4 semitones below his median over the last 400 ms. Local Whisper large-v3 recovered every sentence of the cleaned reference (“tyres” heard as “ties”), and there are no clipped samples. One English Fish S2.1 Pro Free reply, generated with the Fish key David supplied, was retranscribed exactly after normalization (141 UTF-8 bytes, music 0.0019, no clipped samples, estimated $0). He is English-speaking, so no French check applies; French references are only for French mentors. Calls use this English reference. No human listening approval is recorded yet. The [voice check record](james-smith-voice-checks-2026-11-19.json) has the source, hashes and measurements.

## Reddit App Marketer, 19 November 2026

The Reddit App Marketer is a source-built expert, not a real person, so it has no prepared reference: calls use the clearly labelled generic AI voice (`GENERIC_VOICE`, "Generic AI voice"). Matt Neves's voice from the reel was deliberately not cloned: the persona is not Matt and must not sound like Matt. `tests/prepared-voices.test.ts` checks the generic fallback.

## Sam Gaudet, 22 November 2026

Sam's default call reference is the original English audio of [his solo video on getting more followers](https://www.youtube.com/watch?v=9aHU9JjttGg&t=374), 6:14.60–6:37.25, where he explains why complex language loses viewers. It is his own channel and he is the only speaker. The video has a light music bed: HTDemucs alone left AudioSet music scores of 0.35, so the published 22.65-second mono 16 kHz reference adds DNS64 (scores 0.008 and 0.006). Whisper large-v3 recovered the full first and last sentences, there are no clipped samples, and the ending is slightly falling. One English Fish S2.1 Pro Free reply retranscribed exactly (147 bytes, music 0.003, no clipping, $0); a second reply from the rejected HTDemucs-only cut was discarded. Both call languages use this English reference. The [voice check record](sam-gaudet-voice-checks-2026-11-22.json) has the source, hashes and measurements. These are automated checks, not human listening approval.

## Alex Becker, 25 November 2026

Alex's default call reference is the original English audio of [his solo video on making ads pay](https://www.youtube.com/watch?v=8kGZa25RVV0&t=1022), 17:02.48–17:25.38, where he explains that most people buy after searching for a brand they saw in ads, not on the first click. It is his own channel (Alex Becker Business) and he is the only speaker. The 22.90-second mono 16 kHz reference was prepared with `voice:prepare` (HTDemucs vocals, no DNS64); AudioSet music scores are 0.0045 and 0.0014 and there are no clipped samples. He speaks fast, so two earlier cuts were rejected for starting or ending inside a sentence; the published cut starts on “How many times” and ends on “and whatnot.”, about 1.8 semitones below his median pitch over the last 400 ms. Local Whisper large-v3 recovered every sentence (it dropped one “It's” on the final cut). One English Fish S2.1 Pro Free reply retranscribed exactly (140 bytes, music 0.004, no clipping, $0). Both call languages use this English reference. His videos are full of swearing; the persona's writing rules, not the voice, keep replies clean. The [voice check record](alex-becker-voice-checks-2026-11-25.json) has the source, hashes and measurements. David listened to the English test reply the same day and approved it (“Voice is good”); that approval covers that exact clip, not every future reply.

## Arnaud Labossière, 27 November 2026

Arnaud's call reference is the original French audio of [his solo lesson on structuring a business](https://www.youtube.com/watch?v=SFk1O-HiFx4&t=193), 3:13.66–3:35.95, where he explains that reaching 200K a month is easier than staying there and that continuity of service comes first. It is his own channel (@ArnaudLabossiere) and he is the only speaker. The 22.29-second mono 16 kHz reference was prepared with `voice:prepare` (HTDemucs vocals, no DNS64); AudioSet music scores are 0.0027 and 0.0006 and there are no clipped samples. It starts on “Vous savez” and ends on “la non-interruption de service.”, about 2.12 semitones below his median pitch over the last 400 ms. Local Whisper large-v3 recovered every sentence (it heard “ces chiffres” for “six chiffres” on the final cut). Two Fish S2.1 Pro Free replies, one French and one English, retranscribed exactly after normalising “200K” (384 UTF-8 bytes, music below 0.002, no clipping, $0). Both call languages use this French reference, so English replies keep his French accent. No human listening approval is recorded yet. The [voice check record](arnaud-labossiere-voice-checks-2026-11-27.json) has the source, hashes and measurements.
