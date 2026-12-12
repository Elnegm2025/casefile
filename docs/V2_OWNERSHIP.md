# CASEFILE V2 workstreams

Develop on `v2` and verify a Vercel preview before promoting. Keep the playable `main` deployment as the fallback.

| Workstream | Owns |
| --- | --- |
| A — Product experience, onboarding and design; C — Gameplay, personalization and progression | `app/**` except `app/api/admin/**`, `components/**`, `lib/game/**`, `lib/player/**`, `lib/recommend/**` |
| B — Oriane engine and evidence validation (separate session) | `lib/oriane/**`, `lib/pipeline/**`, `scripts/**`, `data/cases/**`, `app/api/admin/**`, `lib/store/blob*` |
| D — Integration, browser testing and deployment | Integrates workstreams, coordinates changes at their boundaries, verifies the preview and owns the production handoff. |
| Lead | All shared contract changes in `lib/contracts/`; route proposed changes through the lead. |

The V1 contracts (`lib/contracts.ts`) and JSON publishing path remain available. Use `lib/contracts/index.ts` explicitly when importing V2 so TypeScript does not resolve the V1 file instead.

The player-facing V2 store reads private Blob when configured and falls back to the 17 committed reviewed seeds on missing or failed Blob reads. The desk and case pages resolve their data at request time. A legacy entry without a matching evidence review is not automatically promoted into V2. Generation requires a working Blob store; browser player progress remains local.

Apply `revealStage` when projecting evidence to the client; it describes the first permitted UI stage, but does not redact payloads by itself. Keep case answers, answer order and explanations on the reveal side of the boundary. For Time Warp, `answerOrder` contains Oriane IDs from oldest to newest. The V1 routes still use the unchanged V1 data path.

## V3 workstreams

| Workstream | Owns |
| --- | --- |
| Lens and mission engine (parallel session) | `lib/oriane/**`, `lib/lens/**`, `app/api/lens/**`, `lib/missions/**` (mission data and deduction validator), `data/missions/**`, Lens quota storage |
| Academy and product integration | `app/**` except `app/api/lens/**` and `app/api/admin/**`, `components/**`, `lib/academy/**`, `lib/mastery/**`, `lib/player/**` |
| Lead | Coordinates additive shared contracts in `lib/contracts/`. |

- `academy.ts` and `mastery.ts` cover lesson sequencing, mastery and the award ledger. Use `lesson:<lessonId>:<attempt>` or `case:<caseId>:<attempt>` for award keys. Deduplicate each attempt and check the source's completion before granting replay awards; a new attempt number alone does not make a completed challenge eligible again.
- `lens.ts` defines the request and response boundary. Resolve action IDs server-side, enforce bounds on free queries, and use only verified search modes. Report the actual executed query (including on cache hits), with credits charged and remaining quota in Oriane credits. Empty excerpt arrays and null media values mean those fields were unavailable, not inferred.
- `mission.ts` separates the client briefing from the server mission definition. Explicitly project a `MissionBrief` rather than passing a `Mission`; omit accepted answers, supporting attributes, decoy notes and action query definitions. Submission evidence IDs are Oriane IDs; the validator checks server-owned evidence and its verified attributes, not client claims.
