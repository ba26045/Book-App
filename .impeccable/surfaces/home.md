---
version: 1
slug: "home"
primary_target: "home"
related_targets: ["src/app/page.tsx","src/components/AppShell.tsx","src/app/globals.css"]
---

# Home surface

Visitor mode: Operate

## Audience and task

General readers use Hon to find books, keep a personal collection, continue reading, and revisit their own notes. The home balances quick search with the current reading record. Preserve every existing route, interaction, and browser-stored record.

## Direction contract

THESIS: Treat each book record like a folded J-card: its title, status, and progress stay legible on the spine; opening it reveals the actual record. Do not invent audio, A/B sides, or listening time.

OWN-WORLD: White ruled insert stock, ballpoint-blue rules, and the user's leaf-green brand stripe; amber and coral mark meaningful states. Use a self-hosted hand-lettered accent only for short labels; all Japanese copy and controls remain in a highly legible sans. Square paper edges and ruled lines replace soft dashboard cards.

STORY: The reader can search immediately, see the current reading record, open its detail flap for metadata and tags, then continue to recent books or consent-based recommendations.

FIRST VIEWPORT: Keep the standard desktop side navigation. Lead with a saturated leaf-green masthead and the search form. Below, show the current book as an expandable J-card beside real monthly and wishlist counts; when empty, show a clear first-book action. Follow with compact expandable recent records and the recommendation panel. On mobile, stack these regions, keep the book spine/title/status visible, let opened details flow vertically, and retain the bottom navigation.

FORM: Mixtape J-card, user-adopted catalog challenger `vernacular-ephemera-cassette-j-card`; not in the seven grounded directions. The original assignment was candidate 3. seed:50a511ec5227e854.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Scope notes

- Name: Hon
- Keep the search, ISBN scanner, bookshelf, reading records, statistics, and AI recommendation workflow intact.
- Search and reading continuity have equal priority on the home.
- Do not expose private notes or transmit additional fields to the recommendation API.
- No new sample books, progress values, or reader claims in the shipped interface.
