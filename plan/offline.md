# Offline operation and timekeeping

[Plan](README.md) · [Command reference](api-stubs.md)

## Boot and storage

After the first online load, cache a versioned application shell, route fallbacks and the assets needed for Quiet mode. Test direct offline reloads of Home and Log. Serve private data from IndexedDB. Exclude authenticated responses, session tokens and recordings from the service worker cache. Cache selected mascot assets separately and fall back to a still when unavailable. Activate updates without interrupting a sitting or editing a draft.

Create one guest UUID, IANA zone and defaults atomically on first use. Keep these logical stores scoped to the owner:

| Store | Key and purpose |
| --- | --- |
| tasks | Task ID, trimmed title, creation time and latest start for the picker |
| sittings | Sitting ID, task ID, captured zone, state, times, durations, end reason, note and independent clock and note versions |
| events | Unique sitting ID plus sequence, unique event ID, action, occurrence and correction values |
| ownerState | One open sitting pointer per owner, preferences and version |
| localUI | Dismissed sitting ID, last encouragement, mode, motion, replies and typed drafts keyed by context or sitting |
| receipts | Operation ID, canonical payload identity and applied result/version for safe retries |
| linkedQueue | Only after linking, immutable requests in order and acknowledged pull revision per account |

Run migrations inside version upgrades. Ask other tabs to close stale database connections. If storage is unavailable or full, explain which action failed, preserve the current input and offer retry. Never report a durable save before transaction completion.

## One command, one transaction

1. Capture the ID and instant once per intent. Check its receipt before checking versions. A replay with identical input returns the original acknowledgment. Reject changed input with the same ID.
2. In one read/write transaction read the owner pointer and current record. Reject a competing Start and restore the existing sitting. Check expected version or next sequence. Ignore late checkpoints after Stop.
3. Apply the event, update records and indexes, save the receipt and append any linked request together. Roll back all changes on failure.
4. After commit notify other tabs via BroadcastChannel. Re-read on focus as a fallback. Use one checkpoint writer across tabs, with transaction checks even if two tabs race. Re-read before acting on stale screens.

## Hidden clock

Use UTC instants to calculate intervals. Never count timer ticks. Save sparse checkpoints while running, with a best-effort flush on hide. Do not depend on unload. Suspension creates no automatic break. A normal Stop includes elapsed background time. A cold restart with uncertain continuity follows [recovery](experience.md#log-and-recovery).

Replay clock events in sequence. Reconcile uses the last saved instant or start, even when recovery happens next morning. Close an open break at that boundary. Corrections replace the interval and break total. Reject inverted times, future corrected ends, negative or excessive breaks and overlaps. Flag backward device clock changes for review.

For ended rows compute `recordedMs = endedAt - startedAt - breakMs` in milliseconds. Derive `localDate` from the corrected start in the sitting’s original IANA zone. Exclude open rows. A note edit changes only the note and its version. Rebuild affected Home, Log and Insights projections after corrections.
