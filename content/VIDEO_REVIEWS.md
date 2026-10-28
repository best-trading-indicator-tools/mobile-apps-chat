# Video review provenance

The user requested reusing their earlier UGC review artifact. On 2026-10-28 we found **UGC Cut Notes** in the user's Claude desktop app (artifact `a7173b3e-913e-49fb-aeed-688d08a4fe1d`) and read the preserved source at `/Users/dave/ugc-cut-notes-spec/reference/cut-notes-original.html`, particularly `buildPrompt`.

`src/lib/visual-review.ts` adapts its useful review dimensions: scroll-stop, opening promise, story, pacing, ad-like presentation, meaningful app demonstration, ending, on-screen text, logic, lighting/framing, what to keep, prioritized practical changes. Per the user’s clarification, Sauce gives feedback only (what to keep/change and why), not generated edits, scripts, hook variants or production plans unless explicitly requested. It does not copy private example videos, app details, reference assets or any credentials.

The original prompt is an editorial framework, not measured platform guidance or the featured founders' own words. We softened universal rules about cutting every 2–3 seconds, app timing, always provocative hooks and fixed platform overlays. We did not carry forward unverified platform-policy claims. Sauce must not predict actual performance from a video or invent observed motion/audio quality.

Each persona's own knowledge pack and selected mode remain active. App onboarding uses a distinct rubric. Adapty retains its existing skill and evidence requirements. The asset's review focus can be selected explicitly.

## Processing and limits

- Timestamped sampling across the clip, with denser opening samples, max 36 timeline samples and two opening close-ups. Timestamp strips are outside the source frame.
- Up to six samples per contact sheet; eight JPEG inputs maximum per video, each bounded to 160 KB. No continuous motion or audio is passed to the provider.
- Optional local speech transcription using the pinned `@huggingface/transformers` package and `onnx-community/whisper-tiny`. [Model documentation](https://huggingface.co/onnx-community/whisper-tiny). A transcript is script evidence, not audio-quality evidence. User correction is supported.
- Existing server request-size limits remain; all media is sanitized and counted, including earlier turns. Unknown fields, local blob URLs and File objects are not forwarded or persisted.
