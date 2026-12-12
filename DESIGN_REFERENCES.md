# CASEFILE design research

## Primary direction: Partiful iOS

The supplied [Partiful iOS collection](https://mobbin.com/apps/partiful-ios-8d86fde9-d2bf-43ad-9a45-62818f75d1aa) supersedes the original ink-and-amber direction. The references below were visually inspected from Mobbin's public capture images. The authenticated Mobbin MCP tools were not exposed in the implementation session; the linked source captures were available without them. No reference art ships in the app.

| Selected Partiful capture | Observed pattern | CASEFILE adaptation |
| --- | --- | --- |
| [Event detail flow](https://mobbin.com/explore/flows/eec6cdc4-0b7c-4d8c-92c7-825a2121599d), home and first two event details | Home uses a deep background with an aurora at the top and poster-first cards. Opening a card switches the entire surface to the event's luminous theme. Large type and a single dominant image establish the hierarchy before utility metadata. | Dark lilac case desk with a colorful original cover; opening the case switches to a light pink/lilac/lime investigation theme. Each evidence view reserves the primary card for the still or player rather than for chrome. |
| [Event detail flow](https://mobbin.com/explore/flows/eec6cdc4-0b7c-4d8c-92c7-825a2121599d), invite and RSVP screens | Capsule controls and grouped, high-contrast actions sit over the thematic canvas. Sharing is a natural continuation of the event, not a disconnected settings screen. | Pill-shaped progress and action controls. After the reveal, put a playful challenge card, native share and image download together as part of the primary flow. |
| [Switching to list view](https://mobbin.com/explore/flows/33876a8f-23bc-4dba-be26-245021ae7877), grid and list captures | Compact thumbnail-led rows keep the identifying label and date together for browsing away from the hero cards. | Archive entries use colorful mini covers with a title and UTC edition date, independent of the daily case action. |
| [Questionnaire](https://mobbin.com/explore/screens/ee351497-4aef-4dc3-a4a2-38a24bd0cf2e) and [Chip In](https://mobbin.com/explore/screens/145b2343-1917-4910-b0cc-8c36267722c2) | Even in a playful app, answer and selection surfaces are clean, high-contrast, and use tight borders and restrained grouping. | Keep the native answer controls readable over the tinted background. The game uses our own clues, symbols, type, and cover art rather than copying event language or brand artwork. |

## Secondary interaction references

GeoGuessr remains a gameplay reference, but no GeoGuessr screen was located in the verified Mobbin catalog results.

| Pattern | Selected Mobbin screen or flow | CASEFILE adaptation |
| --- | --- | --- |
| Daily puzzle and mode discovery | [NYT Games list](https://mobbin.com/explore/screens/f3b04954-d3af-414c-84a3-eedc70047c70), [dark-mode Play section](https://mobbin.com/explore/screens/ca72d573-80b4-4f2e-890c-ff841cf63a54) | One clearly dated lead case; separate archive below. Modes without a playable case are not actionable. |
| Video inspection | [Netflix Browse & Discover](https://mobbin.com/explore/screens/0ace80fe-8932-41d0-b86e-7ceec8b910da), [Program Trailer](https://mobbin.com/explore/screens/a1c2d502-a195-48a6-88bd-2f5240712d6a) | One large evidence frame with a deliberate play affordance and an indexed rail of evidence. Keep controls and source attribution outside the video. |
| Multiple-choice guessing | [Duolingo Answer Selection](https://mobbin.com/explore/screens/84aed4c1-a915-4481-9117-73b56db91ad6) | Selection and submission are separate. Add a native radio group with a visible selected state and a single commit action. |
| Progressive help and post-game review | [Duolingo Completing the First Lesson](https://mobbin.com/explore/flows/3a5e8505-eadc-40a8-87d3-0590af6a1c54) | Keep hints opt-in and disclose the cost before each reveal. Preserve clues during guessing, then explain why each clip mattered after submission. |
| Results and streaks | [Duolingo Streak](https://mobbin.com/explore/screens/17b4db07-1d25-4ca1-b64b-8730dc080cbb), [NYT Game Rankings](https://mobbin.com/explore/flows/a9310c76-42f1-4a04-a142-a8985907b816) | Score and streak have distinct labels, based on completed cases rather than account or leaderboard rank. |
| Shareable achievements | [Spotify Wrapped Summary](https://mobbin.com/explore/screens/c218792f-a755-44ca-8715-236896073e42) | A small standalone, spoiler-free case report with a case identifier and score, plus native share, copy, or image download. |

## Original visual system

- **Color:** the case desk uses plum `#15121c`, lavender-pink light and lime `#e3ff8b` on its primary action. The investigation uses light blush `#fff3f8`, a pastel aurora and deep plum text `#23192b`. Gradients act as cover/thematic surfaces, not text backgrounds everywhere.
- **Type:** bold, tightly tracked system display type and dense but readable supporting labels. Creator metadata remains plain and clearly attributed.
- **Layout:** an original globe poster, a large evidence frame, rounded media cards and a compact thumbnail-led archive. The layout becomes a single evidence-first stack on narrow screens.
- **Motion:** quick state changes and a longer reveal, with a reduced-motion path. Text, focus and icons communicate state independently of color or motion.
- **Originality:** the interface keeps CASEFILE's investigative prompts, sources and spoiler-safe results. It does not reproduce Partiful's brand artwork or party imagery.
