# CASEFILE

**Real videos. Hidden clues.** CASEFILE is a detective game built around real social video evidence. Solve a case and share a spoiler-free result. No account required.

[Play CASEFILE](https://casefile-liart.vercel.app) · [GitHub repository](https://github.com/Elnegm2025/casefile)

## Run locally

Node.js 22+ and npm. Gameplay needs no API key or database.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Play the latest case, pick a mode, or open the archive to browse all five cases. Points start at 1,000, each revealed hint costs 200 points, and an incorrect guess earns zero. A streak counts consecutive UTC days with a finished case. Results are stored in this browser.

## Architecture

1. **Discovery:** the server-only Oriane CLI verifies workspace pricing, bounds search spend, and saves genuine candidate rows to an untracked snapshot.
2. **Review:** inspect footage/frames, write grounded clues and four plausible options, and cite an authoritative landmark source. The case compiler rejects missing metadata, duplicate posts and common spoiler paths before publishing.
3. **Gameplay:** Next.js renders the home page and case routes from the committed JSON cache. Visits never call Oriane. Supported platform players are loaded on demand; curated previews and textual observations keep the investigation useful even if a third-party video fails. Scoring and optional browser persistence run locally.
4. **Publication:** add dated editions to the cache and rebuild. The homepage leads with the latest committed edition; no automatic publishing job or global leaderboard runs.

- **Where in the World?** Identify the public landmark shown in three videos. Three cases.
- **The Common Thread.** Find the activity, object, or theme that connects three seemingly unrelated clips. One case.
- **Internet Archaeology.** Deduce the order of three posts from clues. Exact UTC upload dates, playback, and original links unlock after the guess is submitted. First in this evidence set does not mean first on the internet. One case.

### V3 Academy and Detective Lens

On the [V3 preview](https://casefile-git-v2-elnegm2025s-projects.vercel.app/play), Field Training opens with reviewed Oriane case evidence, teaches investigative search with **A Match Is Not Proof**, and culminates in **The Miniature Alibi**. Academy progress, badges, and mastery persist in the browser. The Lens API returns genuine Oriane cards from bounded live or explicitly marked cached search. The server checks the theory, cited verified sources and observation; the Academy applies eligible awards without paying again for replays. See the [V3 screenshots](docs/screenshots/v3/README.md).

The linked production game is the fallback; the V3 preview requires Vercel access and defaults to replay. For deployed live search, configure server-only `ORIANE_API_KEY` and private `BLOB_READ_WRITE_TOKEN`; Preview also requires explicit `CASEFILE_ORIANE_MODE=live`. Set `CASEFILE_LENS_LIVE=0` to disable paid Lens calls. See the [Lens integration](ORIANE_INTEGRATION.md#v3-detective-lens) for quota details and the [demo runbook](HACKATHON_DEMO.md#v3-academy-and-lens-preview-checklist) for the judge journey.

### Develop without spending Oriane credits

Run `npm run dev` without an Oriane key and open `/play`. All five Academy lessons, the curated Lens actions, and the free query `miniatures` work from genuine saved responses. A **Replay** result shows its original cache time and charges zero credits. A missing query says it isn't cached; it never falls back to a live call.

```sh
npm run oriane:cache:list
npm run oriane:record -- "miniatures"  # already saved: 0 credits
```

Only use `oriane:record` to add a needed query. A miss requires a server-side key and the helper can reserve up to 50 credits. It writes under `data/oriane-cache/`; review new recordings before committing. See [Oriane record/replay](ORIANE_INTEGRATION.md#oriane-recordreplay) for modes, pipeline behavior, and the Blob export workflow.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The checks include clue validation, case scoring and persistence, Lens quota and cache behavior, and evidence-based deduction outcomes.

**Live production smoke test (Chromium):** All three mode links opened their briefings and evidence screens. Internet Archaeology showed the sealed-date notice. The archive listed five cases. With the YouTube embed deliberately blocked, **Return to still** restored the Oriane frame and the original-source link remained available. No uncaught browser errors were reported.

**Screenshots:** [Case desk](docs/screenshots/01-case-desk.png) · [Evidence](docs/screenshots/02-evidence.png) · [Case report](docs/screenshots/03-report.png) · [Mobile evidence](docs/screenshots/04-mobile-evidence.png) · [Downloadable card](docs/screenshots/05-shared-card.png) · [Sealed chronology choices](docs/screenshots/06-chronology.png) · [Archive](docs/screenshots/07-archive.png) · [Chronology reveal](docs/screenshots/08-chronology-reveal.png)

See [ORIANE_INTEGRATION.md](ORIANE_INTEGRATION.md) for verified API fields, discovery and publishing; [DESIGN_REFERENCES.md](DESIGN_REFERENCES.md) for design decisions; and [HACKATHON_DEMO.md](HACKATHON_DEMO.md) for the demo path.
