# Web commands and linked API

[Plan](README.md) · [Local transaction rules](offline.md)

Implement the same commands locally first. Guests make zero API calls for study data. The table maps all 24 operations in the sibling backend’s `src/study-hall/http/{work,account,sync}.controller.ts`. Prefix linked paths with `/api/v1`. Use JSON and a verified device bearer session over TLS. Never send an owner ID as authority.

## Payload conventions

- **Clock** means `eventId`, `sequence`, `occurredAt`. Generate UUIDs once. Use UTC ISO timestamps with milliseconds. Start at sequence 1, then use clockVersion + 1.
- **Edit** means `mutationId` and `expectedVersion` for the specific resource. Track note and preference versions independently. A new note starts from version 0.
- Trim titles to 1–200 and notes to 1–2,000 Unicode code points. Count after trimming. Reject unexpected fields. Build explicit objects from reviewed inputs. Never serialize component state.
- Page with opaque `cursor` and `limit` (default 20, range 1–100). Stop at null nextCursor. Restart when filters change.

## First web release

| Linked equivalent | Local behavior and result |
| --- | --- |
| GET /home | Select empty, active or returning. A read never closes work. |
| GET /tasks | Distinct recent tasks by latest start then ID descending. |
| POST /tasks/start | Clock + taskId, title, sittingId, timezone. Create both records and return active, 201. |
| POST /tasks/:taskId/start | Clock + new sittingId and timezone. Preserve task, return active, 201. |
| POST /sittings/:id/checkpoint | Clock. Advance lastSeenAt and clockVersion. |
| POST /sittings/:id/stop | Clock only. Return ended sitting before the note prompt. |
| POST /sittings/:id/reconcile | Clock at recovery. End at last checkpoint with endReason closed. |
| GET /sittings/:id | Active or ended detail. |
| PUT /sittings/:id/note | Edit + note on ended sitting. Explicit clear uses null. Return noteVersion. |
| POST /sittings/:id/corrections | Clock + startedAt, endedAt and breakMs. Return corrected ended sitting. |
| GET /logs | Inclusive from/to local dates and optional taskId. Page ended rows by start then ID descending. |
| GET /preferences | Defaults below. |
| PATCH /preferences | Edit + changed settings only. Return full versioned settings. |

```json
{
  "version": 0,
  "encouragement": true,
  "notePreviews": true,
  "insights": false,
  "compliments": "show",
  "zenSoundKey": null
}
```

Expose encouragement and note previews first. Mode and speech settings remain local. Successful operations other than the two creates return 200.

## Later web features

| Linked equivalent | Client behavior |
| --- | --- |
| GET /me | Verify destination user, device, email and zone before linking. |
| POST /merges/preview | Submit guest snapshot for review. Show counts, conflicts and expiry. |
| POST /merges/:previewId/confirm | Same snapshot + mutationId and resolutions after confirmation. Store committed revision separately from pull progress. |
| GET /sync | Pull after last applied revision, initially 0. Continue while hasMore. |
| POST /sittings/:id/takeover | Explicit Clock action transfers control without restarting. |
| POST /sittings/:id/pause | Clock opens a break on running work. |
| POST /sittings/:id/resume | Clock closes the active break. |
| GET /zen/sounds | Bundled sound keys and names. Local playback starts off and ends at Stop. |
| GET /insights | Read a selected date range only on request. See [dashboard](dashboard.md). |
| GET /compliments | Page earned cards newest first. Respect show, silent and off. |
| PUT /compliments/:id/seen | mutationId only. Preserve first seen time. |

## Linking and retries

Sign-in and issuing a device session are external dependencies described in the backend README. No login route is assumed. An empty guest can pull directly. Otherwise freeze a snapshot of sourceId, tasks, sittings, events, preferences and compliments per `merge.schema.ts`. Exclude drafts, voice data, local UI and credentials. Show allowed resolutions. Resolve overlaps or competing open work locally and preview again. Re-preview after a changed snapshot, destination revision or 30-minute expiry. Keep the guest copy until successful import and verified pull.

Push linked edits in order with original IDs, timestamps and bodies. Apply pull changes by resource ID and persist nextRevision in the same transaction. Preserve pending work and ignore older versions. Only the controlling device checkpoints or changes breaks. Either verified device can explicitly Stop at the current version.

| Failure | UI and retry |
| --- | --- |
| Offline or 503 | Keep changes pending. Retry unchanged with backoff on reconnect. |
| 400 | Show field or time errors. Reset invalid pagination cursors. |
| 401 or 404 | Suspend sync for reauthentication on 401. Treat 404 as unavailable. Preserve local edits. |
| 409 OPEN_SITTING, INVALID_STATE or NOT_CONTROLLER | Refresh Home and offer valid actions. Never force takeover. |
| 409 VERSION_CONFLICT, SEQUENCE_CONFLICT or ID_REUSED | Retain input, compare current record and require a decision before issuing a replacement. |
| 409 OVERLAP, MERGE_CONFLICT or PREVIEW_STALE | Resolve competing work or refresh the preview before confirming. |

Redact tokens, titles, notes, audio and request/response bodies from diagnostics.
