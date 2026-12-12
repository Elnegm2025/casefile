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
