# Hon Design System

## Direction

Hon is a personal reading archive with the character of a carefully kept paper catalog. The home treats each book record like a folded J-card: its cover, title, status, and progress stay visible; opening it reveals the record beneath.

The J-card is a paper-layout reference only. Do not introduce cassette playback, A/B sides, listening time, or other audio concepts. Preserve real book data, existing workflows, and the reader's saved records.

## Visual language

- **Material:** warm ruled-paper surfaces, fine blue-gray rules, restrained borders, and a deep-green masthead/nav. Keep edges mostly square; avoid generic rounded dashboard cards.
- **Hierarchy:** search and reading continuity share the lead. Follow with current counts, recent records, and consent-based recommendations.
- **Accent:** use hand-lettered Kalam only for brief Latin labels such as “TODAY” and “NOW READING.” Japanese interface copy and controls remain in a highly legible sans serif.
- **Imagery:** book covers are the primary visual objects. Keep the existing fallback treatment when a remote cover is unavailable.
- **Data truth:** show values from the reader's library only. Empty states should invite a real next action; never add sample books, progress, counts, or recommendations.

## Color

The semantic tokens in `src/app/globals.css` are the source of truth.

| Role | Token | Value |
|---|---|---|
| Page | `--page` | `#edf1e9` |
| Paper surface | `--surface` | `#f8faf4` |
| Raised surface | `--surface-raised` | `#ffffff` |
| Main text | `--ink` | `#1d2b22` |
| Muted text | `--muted` | `#526258` |
| Border | `--border` | `#cbd6c7` |
| Brand green | `--green` | `#245c3b` |
| Deep green | `--green-dark` | `#173f2b` |
| Green highlight | `--green-pale` | `#d8edb7` |
| Green wash | `--green-wash` | `#e8f0df` |
| Information blue | `--blue` | `#294f85` |
| Blue wash | `--blue-wash` | `#e5ecf8` |
| Discovery amber | `--amber` | `#705114` |
| Amber wash | `--amber-wash` | `#f9f0d2` |
| Stop/destructive coral | `--coral` | `#914738` |
| Coral wash | `--coral-wash` | `#f7e5df` |

The home masthead uses `#276344` with a narrow ochre rule. Keep green for brand and primary actions, blue for links and informational detail, amber for discovery, and coral for stopped or destructive states. Pair status colors with readable labels; never communicate status by color alone.

## Typography and shape

- Body and Japanese UI: `"Noto Sans JP", "Yu Gothic", Meiryo, sans-serif`.
- Accent: self-hosted Kalam, Latin characters only, for short labels rather than paragraphs or controls.
- Use clear heading steps, compact labels, and tabular numerals for counts and progress.
- The base radius is `3px`. Prefer paper-like square corners and thin borders for records, tags, and navigation; use rounder shapes only where an existing control requires them.

## Layout and responsive behavior

- **Desktop:** persistent 248px left navigation; constrain and center the main content. Start the home with its green masthead and search, then place the current reading record beside real monthly-finished and wishlist counts.
- **Mobile (880px and below):** replace the sidebar with a compact top header and fixed bottom navigation. Stack home regions, keep the search action usable without wrapping, and let expanded book details flow vertically.
- **Small screens:** support widths down to 320px. Preserve readable titles, visible actions, and horizontal containment; do not hide essential book status or navigation.
- Use the actual library state for loading, populated, and empty views. Keep empty states actionable and explain what the reader can do next.

## Components and behavior

- **Book record / J-card:** use the native disclosure pattern. The closed record keeps cover, title, author, status, and progress visible; its expanded flap shows only available bibliographic facts, rating, tags, record counts, and a link to the full record.
- **Search:** accept title, author, and ISBN; keep its primary action visually obvious and keyboard focus visible.
- **Status and tags:** retain their text labels, consistent spacing, and distinct semantic color families across home, search, bookshelf, and details.
- **Recommendations:** require explicit consent. Use only the documented bibliographic fields, ratings, and tags; never send private notes, quotes, or profile data. Explain the empty state and verify suggestions against book sources.
- **Privacy:** library records stay in the current browser. Do not imply account sync or remote storage.

## Motion and accessibility

- Quick feedback uses `150ms`; standard transitions use `260ms`. The J-card opens with a restrained 320ms unfold; the barcode scan line runs only while scanning is active.
- Respect `prefers-reduced-motion`, including disclosure transitions and the scanner animation.
- Keep a visible keyboard focus indicator, a working “本文へスキップ” link, and a focusable main landmark. Use native buttons, links, and disclosure semantics; give icon-only controls accessible names.
- Maintain readable contrast and touch-friendly targets at mobile sizes. Motion and visual styling must not be required to understand an action or state.
- The planned app-opening sequence and Nano Banana storyboard prompt are documented in [docs/app-opening-animation-spec.md](./docs/app-opening-animation-spec.md). Keep it non-blocking, opt-in for sound, and reduced-motion aware.
