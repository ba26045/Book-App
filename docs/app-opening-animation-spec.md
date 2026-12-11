# Hon App-Opening Animation Specification

## Status and purpose

This is a visual-reference brief for generating a four-panel storyboard with Nano Banana. It is not the implementation. The animation should give the reader a brief sense of opening a personal reading record, then hand control to the real app without delaying it.

## Motion thesis

Use one authored moment: the camera glides horizontally across a folded paper J-card, then pans upward as its flap opens. The fold connects the existing paper-catalog visual language to the reader's actual home screen. Keep the movement smooth and restrained; it is a pan, not a shake.

## Decisions

- **Trigger:** when the app is opened as a new browser document, including a new tab/window or full reload. Do not replay on client-side route changes. Play only when the initial destination is Home; direct links to a task page should remain uninterrupted.
- **Length:** target 1.6 seconds, within the requested 1–2 second range. Finish sooner if the user chooses to skip.
- **Interaction:** render the real page immediately beneath the animation. Do not block reading, keyboard focus, navigation, or search while the visual finishes.
- **Palette:** modernize Hon's existing deep green, warm ivory paper, mint, and subdued ochre. Use the existing CSS tokens where possible: `#276344`, `#edf1e9`, `#f8faf4`, `#d8edb7`, `#e2b94f`, and ballpoint blue `#294f85`. Avoid sepia-heavy nostalgia.
- **Sound:** start muted on each app opening. Offer a visible sound control; play one short, quiet page-turn sound only after the user explicitly enables sound and browser policy permits it. If playback is blocked, remain silent and continue. Use an original or properly licensed effect; no music or cassette sounds.
- **Reduced motion:** when `prefers-reduced-motion` is enabled, skip the camera pan and flap movement and show the settled page with a brief opacity transition or no animation.
- **Performance:** treat the generated image as a storyboard reference, not an image/video overlay in production. Prefer lightweight CSS transforms and existing assets; avoid WebGL, large video, continuous loops, and layout-blocking effects.
- **Content truth:** never invent a book, cover, title, author, progress value, reading count, or recommendation. Use a blank/abstract card in the storyboard and let the actual app data supply content.

## Four-panel storyboard

| Frame | Time | Camera and card action |
|---|---:|---|
| 1 — The closed record | 0.00–0.25 s | A folded, unprinted reading card rests at the center on warm ruled paper. The green brand edge and pale mint tab establish Hon's palette. |
| 2 — Across the paper | 0.25–0.65 s | The camera makes one smooth left-to-right horizontal pan across the card, with only slight parallax in the paper edges. The card stays centered and does not wobble. |
| 3 — Follow the fold | 0.65–1.15 s | The camera pans upward as the card's upper flap opens. A small sound-control icon is visible in its muted state. The page-turn sound belongs at the fold, but only when enabled by the user. |
| 4 — Into Hon | 1.15–1.60 s | The camera settles. The card's green edge aligns with the real Home masthead/search region; the actual reading content is already visible and usable underneath. |

## Nano Banana prompt

```text
Create a polished 16:9 landscape storyboard with four equal panels arranged left to right, showing one continuous 1.6-second app-opening sequence for Hon, a Japanese personal reading-library web app.

Keep the same folded, unprinted reading J-card centered and visually consistent in every panel. The design is modern, quiet, tactile, and editorial: deep leaf green (#276344), warm ivory paper (#f8faf4), pale mint (#d8edb7), a restrained ochre edge (#e2b94f), and fine ballpoint-blue rules (#294f85). Use crisp paper edges, generous negative space, soft natural shadows, and subtle depth; do not make it sepia or distressed.

Panel 1: the closed paper reading card rests on a warm, lightly ruled surface.
Panel 2: show a smooth camera pan from left to right across the card, with very subtle parallax in the paper edges; the card itself remains steady.
Panel 3: the camera pans upward as the card's upper paper flap unfolds. This is a paper page-turn, not a cassette mechanism.
Panel 4: the camera settles on a clean, abstract home-screen composition. The green edge of the card visually leads into a search/header area; the real app content will be rendered separately.

Use simple directional arrows between panels to clarify horizontal pan, then upward pan. Keep camera movement gentle, no shake, no fast zoom, and no strong perspective distortion. Leave all text areas blank; do not invent Japanese or English words, book titles, authors, numbers, book covers, user data, or recommendations. A small muted-speaker control may appear in a corner. The image is a storyboard reference only, not a finished website screenshot.

Avoid: cassette tapes, tape reels, playback controls, A/B sides, audio timelines, music, fictional book details, legible generated UI copy, logos rendered as text, neon gradients, glassmorphism, heavy grain, 3D spectacle, and extra decorative motion.
```

## Handoff notes

- Add the actual Hon wordmark and Japanese UI labels in the app after the storyboard is approved; do not rely on generated lettering.
- Keep any sound toggle keyboard-accessible and ensure a muted state is visually clear.
- Verify the final implementation on desktop and mobile, with normal motion and reduced motion. Check that the animation never delays interaction or repeats during in-app navigation.
