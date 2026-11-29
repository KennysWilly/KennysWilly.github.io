# KennysWilly NBA-first dock update

## Design

Possible directions: smoked broadcast console (0.07); dark editorial sports tabloid (0.06); neon arena control room (0.05). Chosen: **dark editorial sports tabloid**.

- **Design Movement:** Anthropomorphic neo-brutalism with controlled maximalism, using the existing oxblood/charcoal skeuomorphic system and a strange alligator mascot as the visual interrupt.
- **Core Principles:** Live data must be source-linked and honestly labeled; primary actions feel tactile and pressed; the dock reads like one physical console with three distinct channels; decoration supports hierarchy rather than obscuring stats.
- **Color Philosophy:** Charcoal is the chassis, oxblood is the signal, bone is the readable type, and small ice-blue accents reference Thunder energy without turning the site into team-merch styling.
- **Layout Paradigm:** A single Beyond the Stream console with an NBA-first channel switcher, followed by world news and markets; the music section moves above the console so the visitor meets the active listening identity before the outside-world rail.
- **Signature Elements:** A three-tab metal-plaque dock, compact stat modules with source stamps, and a large transparent alligator cutout that breaches the NBA panel without becoming interactive.
- **Interaction Philosophy:** Tabs feel like physical toggles; source links remain visible; loading and unavailable states occupy the same designed surfaces as live data so the layout does not jump.
- **Animation:** Keep existing scroll-rise, hover lift, and deep gradients. Let the alligator drift subtly on desktop and stop under reduced motion. Do not animate numeric values as if they are live when the provider is unavailable.
- **Typography System:** Anton for compressed display headlines, Space Grotesk for readable copy, and Space Mono for labels, timestamps, source notes, and provider status.
- **Brand Essence:** KennysWilly is a loud personal broadcast surface where music, hoops, and the stream meet the world outside. Personality: direct, obsessive, tactile.
- **Brand Voice:** “NBA FIRST. THE REST OF THE TAPE AFTER.” and “SOURCE-LINKED, NO FAKE BOX SCORES.”
- **Wordmark & Logo:** Preserve the existing KW-like shard mark and use the alligator as a section mascot rather than a new logo.
- **Signature Brand Color:** Deep oxblood `#6b2331`, lifted by bone highlights and small Thunder-blue data accents.

## Implementation

- Remove Apple Music provider and authorization copy from `MusicSection.tsx`; keep only verified Spotify/stats.fm language and the existing live activity player.
- Move `MusicSection` before `MarketsSection` in `Home.tsx`.
- Add `NBAResponse` types and a client-side `useNBA()` hook that fetches CORS-enabled ESPN team, athlete, and injury endpoints with a verified static fallback snapshot for GitHub Pages outages.
- Add an NBA panel inside `MarketsSection.tsx`, with MVP Ladder and power rankings as dated official NBA.com snapshots, plus live Thunder record, Shai season/previous-game stats, and an ESPN injury list. Keep the existing World News and Markets views as tabs two and three.
- Add `client/public/alligator.png` as a transparent decorative asset, place it inside the NBA panel, and style it responsively without blocking controls.
- Append final NBA dock, alligator, fallback, and responsive rules to `glass.css` while preserving the existing palette and static compatibility.
- Update `TODO.md` with the accepted outcomes and leave the source research notes in `news-stats-sources.md`.
