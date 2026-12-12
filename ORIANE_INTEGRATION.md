# Oriane integration

## Public contract and authenticated checks

The [REST reference](https://connect.oriane.xyz/rest/docs) embeds its public OpenAPI 3.0.0 document in the Scalar `content` object. `docs/oriane.openapi.json` is that snapshot (API version 0.0.1); `npm run oriane:types` generates `lib/oriane/schema.ts`. Bare `/openapi.json` and `/docs` do not expose it. Authorization is `Authorization: Bearer <API key>`.

| Operation | Contract and live result |
| --- | --- |
| `GET /rest/workspace?projection=basic` | HTTP 200; `data.id`. |
| `GET /rest/wallet` | HTTP 200; IDs, allowance balance/capacity/renewal, and extra balance/capacity. |
| `GET /rest/wallet/pricing` | HTTP 200; `data[]` entries with `reason`, `unit`, `credits`. Content searches cost 2/24/48 credits per returned basic/default/full row; asset creation is 2 credits per call at verification. |
| `POST /rest/profiles/search?projection=basic&limit=1` | HTTP 206; `data.results[]` includes `id`, `platform`, `handle`, `displayName`, `followersCount`, `platformId`, `profilePictureUrl`. |
| `POST /rest/assets` | HTTP 201 with an asset ID for `{"type":"text","text":"…"}`. OpenAPI also supports `type:image` with an `image` JSON input or multipart `file`; image-asset submission not exercised. |
| `POST /rest/contents/search` | Live 200 and 206, both with `data.results[]`, `data.aggregations`, `metadata` including `requestId` and `creditsConsumed`. Tested basic phrase filtering, text-to-visual semantic retrieval, and full exact-ID evidence review. |

Content search query parameters are `projection`, `limit`, `offset`, `sort`, `aiSearchAnchor`. The JSON body is `{operator, name?, filters?, queries?}`, with `operator: and|or`. Exact caption phrases use `filters.caption.includesExactly.values`; format/platform use `filters.format.includes` and `filters.platform.includes`. By-platform IDs are objects in `filters.platformId.includes`, not bare strings. For text-to-visual, create a text asset, set `filters.visualSimilarity.includes.values: [{assetId}]`, and sort `visualSimilarity:desc`. A live four-row test succeeded after two earlier short-timeout attempts failed; visual similarity is candidate discovery, not proof. No anonymous API request is needed in gameplay. The public reference did not give a numeric request rate limit; the CLI bounds request count and does not retry a billable POST.

| Gameplay metadata | Oriane fields / observed availability |
| --- | --- |
| Oriane identifier | `id` (opaque `cnt_…`). |
| Social platform | `platform` is `instagram`, `tiktok` or `youtube` in the public spec; YouTube and TikTok rows live-verified. |
| Creator | `profileHandle`; also `profileDisplayName`, nullable `profileId`, and `profilePlatformId`. |
| Date and views | `publishedAt` (ISO timestamps observed) and nullable `viewsCount`. Null counts cannot enter a case; zero is valid. |
| Original and player URLs | No top-level original URL or direct video stream in content search. CASEFILE derives standard original and official player URLs from `platformId` (plus TikTok handle), and leaves Instagram unsupported by the compiler instead of guessing shortcodes. |
| Thumbnail and frames | Nullable `thumbnailMediaUrl` and `thumbnailMediaId`. Full projection also returns `media[].frames[].url` and `timestampSeconds`; curated Oriane frame links serve as the in-app evidence previews. |
| Transcript and on-screen text | Basic media only contains `type`, `duration`, `caption`. Default/full specify nullable `media[].transcript` and `media[].onScreenText`; full adds `transcriptLanguage`, timed `transcriptChunks` and `frames[].onScreenTextRegions`. Real text and OCR were observed in full projection, alongside null transcripts, empty frame arrays and empty OCR results. |

## Discovery and editorial review

The strict upper bound is 200 credits per CLI invocation; a call reserves the maximum from workspace pricing before submission. It uses basic for discovery and full only for a small set of shortlisted source IDs. Requests have bounded timeouts (35 s for visual search, 12 s otherwise); only transient, non-billable GETs retry, once. Total requests are capped at eight per invocation.

The five shipped cases are assembled from real responses; their fifteen selected frames were manually inspected. The compiler verifies three distinct posts with complete metadata, four distinct choices, two hints, one answer and source-derived previews. It checks briefing, hints, case labels, creator handles, embedded YouTube title and selected frame OCR for answer/alias leaks. For Internet Archaeology it rejects tied timestamps, invalid permutations and an answer that disagrees with the source timestamps. The earliest upload in an evidence set is not a claim of origin. External players can be blocked, unembedded or removed at any time. A curated still, observed clue, metadata and original link remain in the dossier; opening an original can reveal the answer.

Use the environment or untracked `.env.local` for the key:

```sh
npm run cases -- text discovery "landmark phrase" 12 24
npm run cases -- visual visual-discovery "a tall four-legged iron lattice in an urban skyline" 4 10
npm run cases -- ids reviewed-source 'ID1,ID2,ID3' 3 144
npm run cases -- publish reviewed-source data/cases/CASE.draft.json
```

Inspect `.oriane/reviewed-source.json` (untracked), open candidate videos, choose distinct sources and spoiler-safe preview timestamps, and ground each clue in a frame and each answer in an authoritative source. Write the draft using a shipped `*.draft.json` as a template. Never backfill unknown metadata. Publishing uses the local genuine snapshot, does not need network or an API key, and atomically replaces the committed `data/cases/index.json`. Review the diff before redeploying.

The additional mode discovery and review began with an allowance of 26,562 credits and used 352 reported credits, including verification of the timed transcript for the football community clip.

Shipped source request IDs (full projection):

- A Loop in Motion: `req_uvH8fKyGB1K1LuU1K9jJBIl6G5zs`, `req_svn0R2pvJC2M7GR4jXajekrbdvu7`.
- Three Views of the Thames: `req_yU0eTfGFKWizokwdA5nQ2NRG6OpM`, `req_PDSR9gZ68oy4upIURkuwDbNjj5sx`.

- The Blue Hour Crossing: `req_yU0eTfGFKWizokwdA5nQ2NRG6OpM`, `req_4Um5eroMphNkwNhcPb0LH9hKHIId`.
- A Light Above the Roofs: `req_1Kwc1iYzHbnVNLddiNOL3A5YyhkU`, `req_0DrrZu3lbtNweI1I1JmWSaw6qXZY`.
- Arches After Dark: `req_vZ8KLAzMI4NU67BOpaqxqxxbuC5u`, `req_pMVjsUuJv5GCcqT2VuUO3e1DWmSx`.

## V2 generation and persistence

The V2 library contains the five legacy reviews plus 12 individually reviewed cases. The [review log](data/cases/REVIEW.md) records the selected evidence and explains why weaker candidates were not published.

- **Discover:** `lib/pipeline/generate.ts` selects a curated topic from the requested interests and prioritizes popular videos for Curious or newer videos otherwise. It requests up to four basic rows, requiring independent caption and transcript search matches. It looks up up to four distinct, not-yet-used videos from different creators using full projection, leaving room for one spare if a clip fails review. No similarity score can qualify a source.
- **Ground:** keep a clip only when its title or caption introduction names the topic and a full-projection transcript chunk, OCR region, or unaligned transcript corroborates it. No missing date, handle, view count, or transcript is backfilled. Auto-generated exhibits use a scrubbed creator headline or a date window and never display an unreviewed frame. A distinct set of upload windows can become Time Warp; otherwise, compatible clues can become Connect the Dots. Reviewed seeds separately support Eagle Eye and Odd One Out.
- **Validate:** independently re-match excerpts and timestamps to source rows, require three distinct posts and four distinct choices, reject answer/alias leakage in player copy or selected frame OCR, and verify Time Warp against distinct upload dates. Visual observations are manually reviewed before publication. Incidental evidence is only allowed for an intentional Eagle Eye challenge with the actual frame. Time Warp asks about upload order, not the dates of the underlying events. Source links, handles, dates and answer-bearing excerpts are reveal-only in new entries.
- **Serve from cache:** `new BlobCaseStore()` merges validated Blob reads with `caseSeeds` from `data/cases/v2.ts`. The existing `v2Cases` export and legacy static store stay compatible. `recommendFromStore`/ `recommendFromCache` rank by player interests, difficulty and mechanics, exclude played cases and remove duplicates without accessing Oriane. They are server helpers: project a spoiler-safe payload before sending anything to the browser; `revealStage` is not a redactor.
- **Persist:** Blob documents are private and server-only. Atomic create/ETag writes deduplicate by case ID and evidence set, and store first attempts under hashed player IDs. Empty/unavailable Blob returns committed seeds for reads; writes and paid generation fail closed rather than pretending to persist. `BLOB_READ_WRITE_TOKEN` must point to the project's private store; quota scope is shared across any deployments using the same store.

### Controlled generation

`POST /api/admin/generate` requires `Authorization: Bearer $CASEFILE_ADMIN_TOKEN`, `ORIANE_API_KEY`, and private Blob credentials. Send `Content-Type: application/json` with a body such as `{"interests":["technology"],"difficulty":"curious"}`. There are no public generation triggers. The route returns a case ID only after storing the validated case; insufficient evidence or duplicates return `state: "unavailable"`. Use `Accept: application/x-ndjson` to receive `loading` and `validating` events when those stages execute, followed by a terminal result carrying its status (the response itself is HTTP 200 once streaming starts).

A request reserves at most **200 credits**. At the verified prices, four basic and four full rows cost 200 credits. If the first discovery page has too few eligible clips, the pipeline tries up to two more requested interests and reviews at most three clips (12 basic plus three full rows cost at most 168 credits). The private Blob ledger reserves 200 credits before each request's first paid search, up to **1,000 reserved credits per UTC day** (five requests). Reservations are deliberately not refunded after a failure, timeout, or early return; a timed-out POST may still have charged. The Oriane adapter checks live prices, never retries a paid POST, and returns reported credits, reserved search credits and request IDs to the admin.

To exercise the pipeline locally without storing or charging the deployed quota, run:

```sh
node --conditions=react-server --import tsx scripts/v2-generate.ts technology curious
```

This command defaults to replay, with no wallet charge and an explicit offline error when the exact request is missing. Its 200-credit cap still applies in explicit live mode; local record mode also has a smaller process cap. For offline reviewed-seed builds, use the full `.oriane/review-*.json` snapshots and run `node --import tsx scripts/v2-seeds.ts`.

### V2 credit ledger

| Workstream B usage | Credits |
| --- | ---: |
| Wallet at start, December 12, 2026 (allowance + no extras) | 26,210 |
| Caption discovery: 304 returned basic rows | 608 |
| Exact-ID review: 69 returned full rows | 3,312 |
| Six pipeline probes, 164 each: three rejected, three ready | 984 |
| Unattributed difference; consistent with one timed-out four-row full lookup | 192 |
| Wallet at end (allowance + no extras) | 21,114 |
| **Wallet delta** | **5,096** |

Live generation returned validated Connect the Dots cases for technology (`dispatch-a6e451719345fe1061`), sports (`dispatch-36dd6815a43b84ec5f`) and internet culture (`dispatch-ae1709cce1fc1f200c`). These local probes did not publish to Blob; private persistence and quota concurrency are covered using a fake document store.

## V3 Detective Lens

`POST /api/lens/search` takes `{missionId, actionId}` or `{missionId, query, mode}`. Actions are resolved on the server. Free input allows 3–120 characters (letters, marks, numbers, spaces and limited punctuation), normalized with NFKC, case folding and collapsed spaces. A successful response includes the actual query, `text` or `visual`, unique real cards, current-request credits charged and remaining spendable quota. `source: "cache"` includes `cachedAt` and always charges zero. Errors have a `kind` and `message`: `invalid` (400), `quota` (429), `upstream` (503), or `timeout` (504).

- **Retrieval:** exact caption phrase or verified text-to-visual similarity, restricted to YouTube videos. Search up to four basic rows and fetch at most one full row by exact Oriane ID for richer inspection; reviewed snapshots can include other independently reviewed full rows. Captions, timestamped OCR/transcript and available frames are excerpts of the actual response. Original and official embed URLs come from verified platform IDs. Missing views are `null`, never zero by inference. Similarity is not proof.
- **Spend:** the Oriane client checks workspace pricing before paid calls and never retries a billable POST. Reserve up to 58 credits (4 × 2 basic + 1 × 48 full + 2 for a visual text asset), with a 40-second Oriane deadline. Reservations aren't refunded; failures may still be charged. The UTC day limits are **232 credits per cookie and per IP**, **1,160 credits globally**. A visitor without a trusted Vercel IP shares an IP bucket. Limits are separate from admin generation. Reported charges come from Oriane's usage metadata; remaining quota reflects conservative reservations, not wallet balance.
- **Configuration:** set server-only `ORIANE_API_KEY` and `BLOB_READ_WRITE_TOKEN` for deployed live search. Preview additionally needs explicit live mode. `CASEFILE_LENS_LIVE=0` disables new paid searches while leaving any genuine cached results available. The shared private Blob store uses ETag-guarded quota and query leases, and stores normalized-mode/query cache entries with a seven-day freshness window in live mode. Missing Blob/failed reservations never permit deployed paid calls. Deployments using the same Blob store share the quota.
- **Flagship:** `the-miniature-alibi` begins with Screen Brief's Clayface suit (`cnt_d87d356ce5f0fdd034859e3a2e94`): it is a real practical effect but does not prove how a crew can simulate a full-size vehicle or environment. The verified answer is **filming physical scale models (miniature effects)**. ILM's [modelmaking retrospective](https://www.ilm.com/evolutions-digital-model-shop-modelmaking-legacy-future-vfx/) independently confirms the method and notes that physical work can be combined with CG.

| Action | Actual query and recorded request | Editorial review |
| --- | --- | --- |
| Search the effects credits | Text: `practical effects` (`req_uxDwx3CHY6MblHNOP9UJXTh2sG5p`) | **Supports:** MiniaturesFX Taxi remake (`cnt_7dca9c3f6e5e1bc64b9199aedf96`), caption gives 1/18 scale and the 21.44s frame shows people lifting bridge sections; Corridor Crew (`cnt_b06a367fb4499a7bdd82aa013d98`), 247.694s transcript describes scale details and the 249.05s frame shows kit parts. **Decoys:** legislation (`cnt_afacafa86319074bb6cc106938bd`) and a concert promo (`cnt_2eb0e7e622cf4b31a41f91955951`). |
| Trace what was built on set | Text: `miniature set` (`req_npxrEpyVKIGFwM8cVbwnepfnxaWo`) | **Supports:** Taxi remake. The second Taxi clip (`cnt_7aad3f3d92699319f1e40bcd6c27`) shows the same build and is not independent; Titanic (`cnt_2b47bab6293b2fff1e08fee30d12`) and metro (`cnt_15c9f8f555fb08c210139fc74789`) are uncorroborated claims in this dossier. |
| Compare models and workbenches | Visual: `small model cars and a miniature bridge on a filmmaking workbench` (`req_0DWDmya3yoD9lO27scygug5M3S98`) | **Supports:** Taxi remake and BBC Archive (`cnt_63c19bc7cb92bd4ecf4ae7774d45`): 297.24s and 317.293s transcript, spacecraft models at 298s and the Red Dwarf airlock at 317.4s. **Decoys:** theme-park design (`cnt_ea92f1d821257434a7fc55ffe46d`) and a Cars fan display (`cnt_875c1a7a6dd05d2cf31bd17c2029`). |

The commit contains the actual normalized queries, discovery timestamp, reviewed card projections and request IDs. Equipment, captions and images above were inspected; richer lookups were `req_uMTv9fzehrODvRDhnDnYtTEomnql` and `req_xFMYLMi29We2cf9WnhJSVVs0Ty7I`. Mission data and answer keys stay on the server. Use `getMissionBrief(id)` for the briefing and `validateDeduction(id, input)` on the server to verify exact Oriane IDs, independently reviewed attributes and a concrete observation. The UI owns retry, progression and award deduplication. `data/missions/academy.ts` maps lessons 1, 2 and 4 to existing reviewed cases; lesson 3 uses the same Lens endpoint.

### V3 credit ledger (December 12, 2026)

If usage metadata is missing, the Lens preserves the genuine live results and sends a conservative reservation estimate in `creditsCharged` with `creditsEstimated: true`. The hard daily ledger still retains the full per-request reservation.

| Operation | Credits |
| --- | ---: |
| Starting wallet allowance; no extra credits | 21,114 |
| Text probes (39 billed basic rows): Orion reentry 0, Orion heat shield 0, Orion splashdown 0, heat shield 2, atmospheric reentry 0, splashdown 8, artemis ii 8, ablative heat shield 0, practical effects 8, movie miniatures 0, stop motion 8, miniature set 8, behind the scenes 8, scale model 8, model maker 8, industrial light and magic 4, miniatures 8 | 78 |
| Visual workbench query: one text asset + four basic rows | 10 |
| Exact-ID review: four full rows (Taxi, Corridor Crew, Screen Brief, alternate Taxi) + one full BBC Archive row | 240 |
| Local live route verification for `miniatures`: four basic rows + one full row | 56 |
| Local uncached visual probe (`physical scale models built for television`): timed-out search, 2-credit wallet delta for its preceding text asset | 2 |
| Cache recheck, input validation, wallet and pricing GETs | 0 |
| **Wallet delta** | **386** |
| **Ending allowance; no extra credits** | **20,728** |

Live route transcript: `query="miniatures" source=live creditsCharged=56 remainingQuota=174` → `cnt_7dca9c3f6e5e1bc64b9199aedf96`, `cnt_8961581e373cce09a4572151097f`, `cnt_78705e34065042e92616ca245a57`, `cnt_92756fa8d3dd749e2315d9632377`. The same request as `" MINIATURES  "` returned the same IDs with `source=cache creditsCharged=0 cachedAt=2026-12-12T09:14:27.539Z`. The reviewed visual action returned its committed genuine cache separately.

### Step 8 integrated browser verification

Chromium sent exactly one new paid free query, `miniatures`, from the Academy against `next build` / `next start`. The route returned HTTP 200, `source: "live"`, one real card and **50 reported credits** (one basic row at 2, one enriched row at 48; not estimated). The returned Taxi clip was already on the board as the starting exhibit. The browser inspected it, repeated the query for a timestamped zero-credit cache hit, and discovered and inspected the independent BBC Archive clip via the reviewed visual action. This is separate from the PR's 386-credit ledger above.

The one-off Step 8 verification flag was retired in favor of record/replay. In Step 8, a separate process with `CASEFILE_LENS_LIVE=0` returned HTTP 503 for an uncached query and still served reviewed snapshots.

## Oriane record/replay

| `CASEFILE_ORIANE_MODE` | Behavior |
| --- | --- |
| `replay` | Default for development, tests, CI, local production builds and Vercel Preview. Lens reads reviewed snapshots, disk, then optional private Blob (including older snapshots). It never calls Oriane. A miss returns HTTP 404, `kind: "offline"`, and “Not cached — offline replay mode.” The admin route dry-runs without publishing or reserving Blob credits. |
| `record` | Local opt-in. Cache first; a miss requires `ORIANE_API_KEY`. A process reserves no more than 58 credits across the Oriane client, Lens, and scripts, in addition to existing request and applicable daily limits. Paid reservations are not refunded. Writes genuine responses atomically to local disk. |
| `live` | Default only on Vercel production; explicit elsewhere. Retains existing bounded live behavior and deployed Blob quotas. |

Run `npm run oriane:cache:list` to see replayable Lens and raw entries, and `npm run oriane:record -- "<query>"` to record one text Lens query when needed. The helper checks existing saved results first and uses one basic row plus at most one full row, with a 50-credit ceiling on a miss. To record a specific pipeline or visual request, run the applicable CLI or local dev server with `CASEFILE_ORIANE_MODE=record`. The central Oriane client replays exact paid HTTP requests (including body, projection, limit and sort), preserves original response metadata, and separately counts credits actually spent this run. Replay needs no pricing call or key.

The committed cache contains the three reviewed mission searches, the exact one-card Step 8 `miniatures` response (original timestamp and 50-credit charge), and the 16 historical discovery/review snapshots available in this checkout. Historic snapshots that did not retain the original request or per-response charge are kept as archived publishing input, not guessed into exact request recordings. Unknown original costs remain unknown. For private Lens Blob export, bind `BLOB_READ_WRITE_TOKEN` securely and set `CASEFILE_ORIANE_CACHE_DIR` to a private review directory outside the repository, then run `npm run oriane:cache:export-blob`. This reads only Lens cache documents and never calls Oriane. Review exported queries and payloads for private data before moving approved files into the repository. No Blob token was available for the initial local import.

**Step 9 spend: 0 Oriane credits.**
