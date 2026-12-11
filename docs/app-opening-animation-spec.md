# Hon Mascot Opening Animation

## Purpose

Give the Home page a brief, warm welcome using the supplied bear-and-book illustration. The bear is lifted by a breeze, sways gently as it rises, and fades out to reveal the reader's library.

## Experience requirements

- **Trigger:** Play once after a new app document opens when its initial route is Home (`/`). Do not play for direct links to other routes or again after client-side navigation.
- **Length:** About 1.8 seconds, within the requested 1–2 second range.
- **Movement:** Keep the real Home page visible from the start. Lift the character from below the viewport, sway it subtly from side to side, then move it above the viewport while fading it out completely. Add a few fine upward wind trails and let the ground shadow soften and disappear.
- **Interaction:** The overlay must not block reading, keyboard focus, navigation, or search. Provide a visible, keyboard-accessible “スキップ” button; do not steal focus, and return focus to the main content if the focused skip button is removed when the animation ends.
- **Sound:** Silent. The supplied request describes a visual animation and does not require audio.
- **Reduced motion:** Remove the character's spatial travel and sway, hide the wind and shadow, and use only a brief fade.
- **Asset:** Use the supplied character-and-book image as a transparent cutout. Preserve its proportions and illustration; do not generate text, additional characters, or book details.
- **Performance:** Use a lightweight local image and CSS transforms/opacity. No video, WebGL, continuous animation, or opaque splash screen.

## Storyboard

| Beat | Approx. time | Action |
|---|---:|---|
| 1 — The breeze arrives | 0.00–0.22 s | A few fine green wind trails rise from the lower edge. The library remains visible and usable underneath. |
| 2 — Lift-off | 0.22–0.70 s | The bear and book float up from below the viewport, emerging gently into view. The separate ground shadow begins to soften. |
| 3 — A gentle sway | 0.70–1.35 s | The illustration rises through the center, drifting a few pixels left and right with a restrained tilt. |
| 4 — Into the air | 1.35–1.80 s | The character continues upward, fades completely, and leaves the Home page ready for reading. |

## Nano Banana prompt

```text
Create a polished 16:9 landscape storyboard with four equal panels arranged left to right, showing one continuous 1.8-second opening animation for Hon, a Japanese personal reading-library web app.

Use the supplied bear carrying a large open ornate book as the exact visual reference. Preserve the character, book, proportions, linework, and warm paper colors. Do not redesign the character or add any text, other characters, books, or interface details.

Show the character being lifted upward by a soft breeze from below. In panel 1, the real app's quiet reading-library home is already present in the background and a few fine, restrained wind lines begin at the bottom. In panel 2, the bear and book rise gently into view from below. In panel 3, they float upward through the center, swaying only slightly from side to side with a small, soft tilt; the ground shadow fades as the character gains height. In panel 4, the character has drifted above the top edge and completely faded away, leaving the calm, usable home screen visible.

Keep the animation warm, light, and graceful, with Hon's deep green, ivory paper, muted ochre, and pale mint palette. Use subtle depth, natural soft light, and spacious composition. The character is one transparent cutout, not a new scene or a realistic 3D render. Movement should feel like a gentle rising draft, not a fast launch, spin, shake, or dramatic flight.

The app remains visible and usable throughout; this is a transparent overlay, not an opaque splash screen. No sound, no audio controls, no dramatic camera movement, no flashing, no exaggerated motion, no generated labels or logos, no neon gradients, no glitter, and no new book content.
```

## Verification

Check desktop and mobile layouts, confirm the home stays interactive during the animation, verify direct links and client-side navigation do not replay it, and test the reduced-motion version.
