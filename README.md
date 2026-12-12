# CASEFILE

**Real videos. Hidden clues. Infinite mysteries.** CASEFILE is a daily detective game built around real social video evidence. Solve a case and share a spoiler-free result. No account required.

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

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The production build prerenders all five playable cases. The eleven automated tests cover clue and chronology validation, sealed upload dates, scoring, hint limits, results persistence, and UTC streaks.

**Live production smoke test (Chromium):** All three mode links opened their briefings and evidence screens. Internet Archaeology showed the sealed-date notice. The archive listed five cases. With the YouTube embed deliberately blocked, **Return to still** restored the Oriane frame and the original-source link remained available. No uncaught browser errors were reported.

**Screenshots:** [Case desk](docs/screenshots/01-case-desk.png) · [Evidence](docs/screenshots/02-evidence.png) · [Case report](docs/screenshots/03-report.png) · [Mobile evidence](docs/screenshots/04-mobile-evidence.png) · [Downloadable card](docs/screenshots/05-shared-card.png) · [Sealed chronology choices](docs/screenshots/06-chronology.png) · [Archive](docs/screenshots/07-archive.png) · [Chronology reveal](docs/screenshots/08-chronology-reveal.png)

See [ORIANE_INTEGRATION.md](ORIANE_INTEGRATION.md) for verified API fields, discovery and publishing; [DESIGN_REFERENCES.md](DESIGN_REFERENCES.md) for design decisions; and [HACKATHON_DEMO.md](HACKATHON_DEMO.md) for the demo path.
