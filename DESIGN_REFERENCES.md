# CASEFILE design references

## Primary direction: Partiful iOS

The six supplied Partiful iOS captures were retrieved via Mobbin MCP and inspected for this revision. The Golden Gate Walk Club poster and translucent editing views anchor the design. The captures are documentation only; no Partiful artwork ships in the app.

| Mobbin source | Observed pattern | CASEFILE adaptation |
| --- | --- | --- |
| [Mobbin screen](https://mobbin.com/screens/f8bbb776-23bc-4455-b98b-bfb0bf893887) · [local capture](docs/references/partiful-01.webp) | Emoji RSVP choices and compact add-on chips | Use labeled emoji choices with a visible selection state and an outlined hint chip. |
| [Mobbin screen](https://mobbin.com/screens/f67fc557-6c59-4816-8e64-0c6ad11342c7) · [local capture](docs/references/partiful-02.webp) | Translucent metadata rows and a magenta utility link | Use frosted mode rows and reserve magenta for utility links. |
| [Mobbin screen](https://mobbin.com/screens/eecf73e3-46eb-43d3-9c62-ce0259986514) · [local capture](docs/references/partiful-03.webp) | Thin icons, grouped rows and an isolated thumbnail | Lead archive rows with a spoiler-safe cover swatch, then the case title, mode, and edition date. |
| [Mobbin screen](https://mobbin.com/screens/eea0ff29-64e6-4f87-8008-95eb1f977cbe) · [local capture](docs/references/partiful-04.webp) | A textured theme behind translucent rows and black pill controls | Tint the page from the case's cover palette and use a black pill for the main step. |
| [Mobbin screen](https://mobbin.com/screens/ecefbd7f-5547-4d04-b60a-94bbef9f942d) · [local capture](docs/references/partiful-05.webp) | Frosted floating interaction surface with a high-contrast action | Keep play controls available without making the evidence panel sticky. |
| [Mobbin screen](https://mobbin.com/screens/e36a0c92-0b14-4e35-9296-0a7f2fcca50f) · [local capture](docs/references/partiful-06.webp) | Centered event title, large photo poster and floating RSVP capsule | Place the title above a large case cover and put Reveal hint / Make a guess in a floating frosted bar. |

The poster, page backdrop and archive swatches use only flat color samples from reviewed Oriane frames. This keeps each case's palette without showing any landmark, object, or text before the investigation. The full still appears only in the evidence viewer; the share card contains no footage or answer.

## V2 flow research

| Mobbin flow | CASEFILE V2 adaptation |
| --- | --- |
| [Onboarding](https://mobbin.com/flows/dc648fc2-71e4-44f0-a0fe-e6459884414c) and [alternative onboarding](https://mobbin.com/flows/53e5b088-33a3-4da1-a4c9-28182e340005) | One decision per step, guest bypass and a personal welcome that leads to a real first assignment. |
| [Profile](https://mobbin.com/flows/5f4cfb70-b48a-4849-8fb0-b38ed1f7fbaa) and [profile variant](https://mobbin.com/flows/6e01d9b8-9889-4566-8719-2ef7f65a18a1) | Avatar-led identity with an editable profile, real accomplishments and a history shelf. |
| [Organization profile](https://mobbin.com/flows/58f265bd-4c67-4578-9a66-d5fb1dc46566) and [profile photo](https://mobbin.com/flows/c7e08545-b7e6-4ece-aa3a-5e5daacc1b17) | Make the identity immediately previewable with a preset avatar picker instead of photo-upload friction. |
| [Registering to an event](https://mobbin.com/flows/92248b28-16b6-42b0-b240-8e9beccea570) and [accepting an invitation](https://mobbin.com/flows/0e11cb38-e5e5-48d1-9abc-b544d226d34c) | Tactile selection, a separate lock-in action and a distinct confirmation screen. |
| [Share an event](https://mobbin.com/flows/33bde017-d9a4-4f69-8ced-6e14b5d946cf) | Give the case report separate share, download and challenge-link actions; never include the deduction. |
| [Card information](https://mobbin.com/flows/14c3ec4a-a594-4a9b-89fe-83b416e37e9c) | Treat the downloadable result as a standalone artifact with its own type hierarchy and case label. |
| [Editing a theme](https://mobbin.com/flows/b02f5bdf-9e4c-4af0-9f8d-c52c85c122a0) and [editing an effect](https://mobbin.com/flows/8cc4bd8e-f1d5-44ea-9167-f731b8caa415) | Build original case posters with format-specific color and symbols; use a single restrained transition rather than overlays on the evidence. |

The home capture (screen `fdd31947` in the [Partiful iOS collection](https://mobbin.com/apps/partiful-ios-8d86fde9-d2bf-43ad-9a45-62818f75d1aa)) informed collectible poster rails and a compact floating navigation bar. CASEFILE uses Play, Explore and Profile. The local Impeccable and UI/UX Pro Max skills informed the hierarchy, responsive layouts, interaction states and reduced-motion treatment; CASEFILE does not use their generic marketing layout or Partiful artwork.

The second visual pass makes each case a different print edition, following the theme and effect flows rather than reusing one poster template. The RSVP confirmation now maps to a full-screen, two-outcome verdict with a player-controlled handoff to the report. The local Stitch Taste Design and Stitch Design MD skills informed the [design system](DESIGN.md); native buttons and a small React motion primitive keep the existing interaction semantics.

## V3 Academy flow research — Duolingo iOS

| Mobbin flow | CASEFILE adaptation |
| --- | --- |
| [Home and path](https://mobbin.com/flows/08dc9b37-c078-458f-98ae-9c71fe8fd85f) | An offset, connected path with an illustrated chapter masthead and explicit locked, next and completed states. |
| [Home, active lesson](https://mobbin.com/flows/e9d5c83f-4d26-4466-bb31-d38d39770933) | Raised circular stamps wind through a dotted trail. A current-node flag, compact field record and sticky registration banner keep the next action visible. |
| [Completing a lesson](https://mobbin.com/flows/40841c36-1296-4b96-95a1-1e1c60c64b83) | Separate checking an answer from claiming the moment: immediate explanation, a clearly named skill reward and one next action. |
| [Feedback sheet and reward](https://mobbin.com/flows/706ba483-579e-4628-9903-ba0809870d18) | A top progress line and a bottom check rail give way to a green or rose explanation, then a separate full-screen medal and skill award. |
| [Mistakes](https://mobbin.com/flows/59fc4768-ccbb-450f-a8b0-f660c9c6fcaf) and [Practice](https://mobbin.com/flows/b71fd80e-4317-4c42-9d38-e402183d77e2) | Give unfinished learning a named place in the field record and let the player reopen the matching lesson from its explanation. |

Partiful remains the primary art direction. The Academy uses original fingerprint print art and skill stamps; no reference artwork or characters are used in the product.
