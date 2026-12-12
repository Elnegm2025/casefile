# Design System: CASEFILE — The field edition

## 1. Visual theme & atmosphere

CASEFILE is a social-video puzzle club. Starting a case should feel like picking up a small-run poster at a party: bold up close, unmistakable across the room, and a little different every time. Take the poster-first hierarchy of Partiful's home, the authored color and effects of its theme editor, and the abrupt change of scene in its RSVP confirmation. See [the original flows and adaptations](DESIGN_REFERENCES.md). Do not reproduce the app's artwork, icons, screens, or language.

Use strong visual variance in the case art, medium density in the desk, and quiet framing around evidence. The image and question lead the investigation. Achievement and feedback do not compete with them.

## 2. Color palette & roles

| Token | Color | Purpose |
| --- | --- | --- |
| Ink | `#211c28` | Text, primary action fills, and artwork registration marks. Never pure black. |
| Chalk | `#fff9f0` | Neutral reading surface and ink-button text. |
| Faded Ink | `#584d5c` | Supporting copy; legible on chalk and case-lit surfaces. |
| Cherry | `#ad2855` | The sole interface accent: progress, focus, and selection edges. |
| Registration Line | `#d4c5cf` | Fine dividers and quiet control boundaries. |

Case colors are art direction, not competing button accents. Blue Hour uses periwinkle and cobalt halftone; Light Above the Roofs uses butter and apricot cut paper; Arches uses oxblood and cream block print; Loop uses guava, blush and electric-blue overprint; Thames uses spearmint, acid citron and ink registration lines. Let a pale version light up the investigation canvas. Only the verdict uses a full-viewport gradient: citron into teal for a correct deduction, frost into slate blue for an incorrect one. Never use purple/lime neon gradients, decorative glows, or answer imagery.

## 3. Typography

Bricolage Grotesque, self-hosted, carries expressive, compact headlines (700–800, tracking around −0.04em). Make the daily case and verdict larger than ordinary section titles; use system sans for readable 16px body and 14px controls. Keep explanation lines within 65 characters where possible. Bodoni Moda is a print-art voice, not a UI font. Each poster uses its own hierarchy—oversized stacked sans, slender serif, narrow marquee, slanted overprint, or tabular registration. Long actual titles sit outside the art in normal text.

## 4. Components and states

- **Posters:** Treat each seed case as a separate composition with a specific silhouette, type scale, texture and palette. Art is decorative and absent from the accessible name. For expanding inventory, use a mechanically appropriate graphic with the case palette and case-edition mark. Never fetch a raw evidence image into a poster.
- **Controls:** Make actions ink pills and secondary actions chalk. Show selection with a contrast change plus a visible check where appropriate, and press in before springing back. A floating rail earns translucent material by moving over real content. Keep tap targets at least 44px, keyboard focus visible, and native form semantics.
- **Cards and fields:** Lift the featured poster; keep secondary rails and evidence notes quieter. Use one outlined input with a persistent label, inline errors, and a useful empty or unavailable state.
- **Verdict:** Lock-in opens a full-screen result. Reserve the sparkle, sweep and spring for a correct deduction. Use a cross and a short fade for an incorrect deduction, and label its XP as earned for the attempt, not the solve. Let the player open the report; never dismiss the verdict on a timer.

## 5. Layout and motion

Use an asymmetric editorial split on desktop, with a wide art column and a substantial media stage. Scale the recommendation rail instead of cloning three equal utility tiles. On phones, stack reading regions, condense the art, and preserve bottom clearance from the action rail. Avoid horizontal document scroll. Use a damped spring for press and release; reserve the widest transformation for the verdict. Keep moving effects finite, compositor-friendly and nonessential. Reduced motion removes transforms and artwork drift rather than merely speeding them up. The screen must still communicate selection, outcome, and focus without movement.

No interchangeable gradient-icon covers, dashboard metric hero, decorative glass everywhere, fabricated activity, stock detective props, illustrated globe, or evidence frame outside an investigation.

## 6. Detective Academy

Make Play a route, not a catalog. The Field Training cover is a pink registration print with an original spiraling thumbprint, not a mascot. Follow with five offset, tactile lesson stamps connected by a dashed route. The current stamp has a finite cherry pulse, completed stamps have a check and a muted leaf-colored seal, and locked stamps name the prerequisite in the lesson sheet. Each state must read without color or animation. Desktop places the field record beside the route; mobile keeps it below the route.

Put one objective and one main action on each lesson screen. Explain the answer immediately: a warm reward surface for completion, a cooler reading surface for mistakes, and a direct retry or **Next mission** action. Preserve the Partiful ink pill and frosted navigation. Keep the detective Lens literal: the search status describes the real request, the source badge names live or cache, and inspected evidence is quieter than the case question. Duolingo informs the sequencing and feedback, never the art, mascots, or wording.
