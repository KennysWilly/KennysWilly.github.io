# KennysWilly website

## Final direction — user request, November 26, 2026

Replace the original neo-brutalist and acid/Memphis treatments with **dark reflective iOS-style glass**: smoked translucent panels with reflective sheen, inset edge highlights, chromatic edges, metallic editorial type, restrained orange/blue/purple accents, and a sharper Kanye-adjacent music direction. Remove decorative background shapes. Make KennysWilly the focal brand name; Kenneth Williams is secondary attribution. Do not invent the origin of the username.

- [x] Brand introduction and revised design: responsive reflective iOS-style glass landing page with oversized music-editorial type, restrained neon accents, KennysWilly as the focal name, secondary Kenneth Williams attribution, and direct copy about Kanye/music, OKC Thunder, Shai Gilgeous-Alexander and Michael Jordan. Decorative background shapes removed; the username-origin line makes no unsupported claim.
- [x] Social destinations: clearly label and link Twitch https://twitch.tv/kennyswillyy, YouTube https://youtube.com/@kennyswillyy, Instagram https://instagram.com/kennyswilly, TikTok https://tiktok.com/@kennyswilly9, X https://x.com/kennyswilly9, and StreamElements tips https://streamelements.com/kennyswillyy/tip. Implemented in content.ts and AboutSocial.tsx.
- [x] Album wallpaper: album tiles change at varying intervals, support reduced motion and a pause control, and use a shuffled expanded set of real covers discovered from the supplied public Spotify profile and public playlists. Full saved-library live sync waits for owner Spotify authorization, never invented library data.
- [x] Spotify: rotate all four supplied playlist links with working click-through links; show the actual currently playing track when available, truthful paused/inactive/disconnected/error states, and never simulated listening activity. Keep credentials server-only. Public carousel and live endpoint implemented; live provider connection is pending secure credentials. Supplied second playlist 5QrHkxq29YrtjzgwQgSleC is publicly inaccessible and explicitly labeled.
- [x] Discord presence: use the supplied public Lanyard endpoint for user `1181246957390413827` through a server-side `/api/activity` proxy, show the exact currently playing Spotify song and matching album art as a spinning CD/vinyl when present, fall back to the current Rich Presence activity/status, poll every five seconds, whitelist safe image assets, and show honest no-activity/error states.
- [x] Clips: playable YouTube showcase uses verified public view counts and truthful channel/provider states. Twitch/provider-wide live rankings await credentials; no rankings, views or clips are invented.
- [x] Repository reference: supplied GitHub repo inspected and confirmed empty; no existing work overwritten. Safe integration setup documented in docs/INTEGRATIONS.md.
- [x] Delivery: working Preview, correct route manifest and SEO metadata, type/build checks, and a saved Manus checkpoint plus a source copy in the supplied GitHub repository. Publishing is separate and user-controlled.

## NBA-first dock update — user request, November 28, 2026

- [x] Music and authorization cleanup: Apple Music panel and authorization language removed; the site keeps truthful public Spotify/stats.fm and live-activity states, does not ask visitors to connect accounts, and renders Music above Beyond the Stream.
- [x] Beyond the Stream order and scope: the dock is NBA first, World and international news second, and stock information third; no unrelated news was added.
- [x] NBA tracker: source-linked weekly MVP Ladder and power-ranking snapshot, refreshing ESPN Thunder record/Shai season data/injuries, and clearly labeled dated fallbacks are implemented. Latest-game values remain explicitly linked to ESPN and are not presented as a fabricated live box score.
- [x] Visual direction: dark oxblood/charcoal anthropomorphic neo-brutalism, gradients, skeuomorphic controls, static-compatible client fetching, and a large decorative alligator placement are implemented.
