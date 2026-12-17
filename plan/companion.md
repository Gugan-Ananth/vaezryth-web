# Anime companion and voice

[Plan](README.md) · [Commands](api-stubs.md) · [Device tests](validation.md)

## First trial

Quiet opens without a mascot, media downloads or microphone prompts. Companion adds a looping anime study partner and brief text acknowledgments. Conversational also exposes **Talk** at task entry and after Stop. Spoken replies require a separate local opt-in, initially off. Changing mode preserves typed text, work and history.

| Trigger | Visual | Exit |
| --- | --- | --- |
| Home or task picker | Idle breathing and occasional blink | Start or Talk |
| Recording actually begins | Listening loop and visible **Stop recording** | Finish or Cancel |
| Recognition processing | Brief thinking pose | Editable review or fallback |
| Sitting starts | Studying loop, quiet movement | Stop |
| Note commits | Brief acknowledgment | Idle |
| Optional reply playing | Speaking loop driven by actual playback | End or interrupt |

The video never determines task or recording state. Keep status and controls usable without animation. A speaking loop indicates speech activity only. Precise lip sync would require timed mouth shapes or a separate rig.

## Playback budget

- Use one persistent muted, inline, looping video without an audio track. Match framing, light and first/last poses across clips. Start with 6–12 second H.264 MP4 loops at 24 fps, 540p or 720p on phones and up to 1080p for large displays.
- Load a small poster first. Choose a rendition near the rendered size. Use MediaCapabilities decoding hints when available and measure dropped frames on real devices. Prefer the smaller file when uncertain.
- Load the active clip and optionally cache the likely next clip. Avoid concurrently decoding hidden loops. Use a matching still while switching. A blocked play request or failed download leaves a poster and accessible play control.
- Pause when offscreen or the document is hidden. On return, derive the current pose from application state. Reduced motion, a manual pause or battery saver keeps a still. Never request a wake lock. Keep frame updates outside React.
- Keep the mascot visible beside Insights on desktop. On phones allow the dashboard to scroll it out of view. Pausing visual playback never changes the sitting.

## Two bounded voice exchanges

1. Feature-check **on-device** recognition for the chosen language. If local processing cannot be guaranteed, keep typing available and explain why Talk is unavailable. Never silently switch to cloud recognition.
2. On a deliberate Talk gesture, capture the target field, sitting ID if applicable and a fresh cancellation token. Keep typed input separate. Indicate recording only after permission and capture succeed.
3. Stop capture before review. Offer editable text drawn only from what was said. Fall back to the transcript when uncertain. Leave an unstated next step blank.
4. **Start working** timestamps confirmation. **Save & finish** targets the original ended sitting. Stop already committed before recording. Send only reviewed title or note through ordinary commands.
5. On cancel, Skip, background, mode change, denial or recognition error, invalidate the token, release media tracks, discard unconfirmed speech and retain the typed draft. Ignore stale callbacks. Never automatically read notes aloud.

## Live agent proposal

The current Nest API has no speech, room-token or chat route. A future online mode could use LiveKit WebRTC and a server-side agent. Before launch define who can issue short-lived room credentials, which audio provider processes speech, what is retained, and how users end a session. Keep provider secrets off the client. Obtain explicit consent before streaming. Keep offline dictation independent.

Example interaction: “How many times did I study this week?” Resolve the date range visibly. With permission, read the same [Insights result](dashboard.md) used by the screen and sum daily session counts. Return a typed range selection to the UI. Render only known chart components. Do not send private notes or full history to answer a count.

Allow the agent to propose a title or note. Show the exact target and text before confirmation. Route approved edits through existing commands. Never authorize a mutation from inferred intent alone. On interruption stop reply audio promptly. On disconnect release the microphone, keep the sitting unchanged and return to manual controls.
