# CASEFILE V2 workstreams

Develop on `v2` and verify a Vercel preview before promoting. Keep the playable `main` deployment as the fallback.

| Workstream | Owns |
| --- | --- |
| A — Product experience, onboarding and design; C — Gameplay, personalization and progression | `app/**` except `app/api/admin/**`, `components/**`, `lib/game/**`, `lib/player/**`, `lib/recommend/**` |
| B — Oriane engine and evidence validation (separate session) | `lib/oriane/**`, `lib/pipeline/**`, `scripts/**`, `data/cases/**`, `app/api/admin/**`, `lib/store/blob*` |
| D — Integration, browser testing and deployment | Integrates workstreams, coordinates changes at their boundaries, verifies the preview and owns the production handoff. |
| Lead | All shared contract changes in `lib/contracts/`; route proposed changes through the lead. |

The V1 contracts (`lib/contracts.ts`) and JSON publishing path remain available. Use `lib/contracts/index.ts` explicitly when importing V2 so TypeScript does not resolve the V1 file instead.

The V2 static store seeds from `data/cases/index.json` with reviewed annotations in `data/cases/v2.ts`. A legacy entry without a matching evidence review is not automatically promoted into V2. The static store's writes and played-case records are per instance and do not survive a restart; the Blob adapter is an explicit stub, not a persistence fallback.

Apply `revealStage` when projecting evidence to the client; it describes the first permitted UI stage, but does not redact payloads by itself. Keep case answers, answer order and explanations on the reveal side of the boundary. For Time Warp, `answerOrder` contains Oriane IDs from oldest to newest. The V1 routes still use the unchanged V1 data path.
