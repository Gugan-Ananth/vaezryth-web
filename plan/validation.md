# Release checks and personal trial

[Plan](README.md) · [Offline rules](offline.md) · [Voice](companion.md)

These are proposed acceptance tests. Record outcomes as the web app is built.

## Automated checks

Use deterministic clock and UUID fixtures for unit tests. Run browser flows against the production build in Chromium, WebKit and Firefox. Use a disposable verified test account for linked checks.

| Exercise | Expected result |
| --- | --- |
| Load once, disconnect, reload Home, Start in two tabs | Exactly one open sitting. Both tabs converge on its ID. |
| Start 19:00, checkpoint 19:15, Stop 19:20, close before note | Offline Log contains one 20-minute row. Saving at 19:23 adds no time. |
| Repeat but kill before Stop, recover next morning | Home offers recovery. Confirm saved end for 15 minutes. Merely reading Home adds nothing. |
| Save a note, Continue, Skip, edit the older note | Two sittings, one task. Home never revives the old note. |
| Correct 20 minutes to 18 and replay twice | One 18-minute row. Note version survives. Dashboard and Log agree. |
| Deny storage or simulate quota failure during Stop | No false success. Original Stop intent can be retried without extending time. |
| Cancel dictation, then deliver a late result | No mutation or draft overwrite. Tracks are released. |
| Inspect network in Quiet and local dictation modes | No mascot download in Quiet. No speech upload, voice metadata or unreviewed text in either mode. |
| Switch tabs, navigate to Log, enable reduced motion | Hidden video pauses. No duplicate player or clock. Reduced motion holds a still. |
| Later, expire a merge preview and retry a linked note | Guest data survives. Re-preview before import. Replayed note never replaces a newer version. |
| Later, change the dashboard range during a slow request | Only the latest range renders. Summed task time matches corrected rows across all pages. |

Check keyboard-only navigation, screen reader labels, 200% zoom, narrow screens, blocked autoplay and offline deep links. Confirm no title, note or credential appears in telemetry.

## Battery and responsiveness

On a mid-range Android phone, an iPhone and a laptop, compare a static poster, a visible study loop and a hidden tab. Run three 20-minute trials per condition on battery with matched brightness, network, temperature and task. Warm caches first. Measure voice separately with a repeated script.

Record device, browser, rendition, battery change, dropped/total frames, long tasks and Stop interaction latency. Compare medians. Repeat longer if battery readings are too coarse. Initial targets are under 1% dropped frames in steady playback, p95 Stop feedback under 200 ms over 30 interactions and no continuing video playback while hidden. Measure durable commit separately. Choose the smallest rendition that looks clear and meets the targets. Publish measured battery differences before promising a power budget.

## Two-week personal trial

Alternate Quiet, Companion and Conversational across backend work and a second activity. Include natural interruptions, skipped notes and a few returns using the usual editor or a sticky note. Keep a private short record of what helped on return, where dictation needed correction and whether the mascot distracted during work.

At review, identify examples where a note changed the first action. Keep the companion optional if preferences vary. If recording discourages starting, simplify entry before expanding analytics. Compare the findings with the sibling backend’s `plan/study-hall-fieldwork.md` and `plan/study-hall-validation.md`. Hours and opens alone cannot answer whether resuming was easier.
