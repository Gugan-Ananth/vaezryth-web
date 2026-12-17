# Vaezryth Web | Study Hall

Help someone return to unfinished work. A task can span many visits. Each visit is a **sitting** with its own recorded time and optional note. The first useful test is whether yesterday’s note helps someone make the first move today.

This is a proposed web implementation. The sibling repo `vaezryth-backend` already has a NestJS API for linked devices. Follow its current `plan/study-hall-idea.md`, `study-hall-experience.md`, `database-schema.md` and `api-stubs.md`. Ignore superseded files in `plan/archive/`. Check payloads against `src/study-hall/http/schemas/` when either repo changes.

## Build order

| Step | Deliverable | Ready when |
| --- | --- | --- |
| 1 | [Quiet experience](experience.md) and [local storage](offline.md) | Start, Stop, leave a note and Continue survive a closed tab and an offline reload. |
| 2 | [Log and recovery](experience.md#log-and-recovery) | A forgotten Stop can be resolved and corrected without losing the note. |
| 3 | [Anime companion and dictation](companion.md) | All three modes pass the [personal trial checklist](validation.md). |
| 4 | [Insights dashboard](dashboard.md) | A user can trace each figure to corrected Log rows. This can ship locally. |
| 5 | [Linked devices](api-stubs.md) | A verified session, reviewed import and interrupted sync work end to end. |
| 6 | [Live agent](companion.md#live-agent-proposal) | A separately approved voice service can discuss a selected range and propose actions under user control. |

Steps 4–6 are expansion proposals. Decide priorities after the trial. Keep Quiet as the default. In animated modes the mascot loops while visible, including alongside an open dashboard. Live conversation needs a new service agreement.

## Web architecture

Use Next.js App Router with TypeScript. Keep a persistent client shell in the root layout for the active sitting, companion and audio controls. Use server rendering for the public shell. Read private guest data after local initialization. Show a neutral loading state until Home is known to avoid briefly offering a second Start.

| Proposed location | Responsibility |
| --- | --- |
| `app/` | Home, Log, sitting detail, Settings and later Insights routes. Keep work and note review reachable from Home. |
| `src/study/` | Pure command validation, event replay, Home selection and range totals. Inject clock and UUID generation for tests. |
| `src/storage/` | IndexedDB transactions, schema migrations, cross-tab refresh and later sync queue. |
| `src/companion/` | Persistent video player, speech capability checks and cancellable recording. |
| `src/api/` | Strict request builders and linked HTTP transport. Nest owns linked data and authorization. |
| `src/insights/` | Lazy-loaded charts and accessible table using one range result. |

Use Tailwind for layout and accessible controls for dialogs and navigation. Keep transient UI state in React. Read committed records through the repository. Avoid a second copy of the clock in UI state. Run web development on port 3001 to leave the backend default of 3000 available.
