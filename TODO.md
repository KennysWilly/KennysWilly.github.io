
## Hero stage, trailer controls, and visual copy cleanup — user request, November 30, 2026

Completed the top-stage redesign: the album-cover wallpaper now occupies the left half and the “WHERE THE MAGIC HAPPENS” Twitch dock occupies the right half, with a stacked responsive layout on smaller screens. The offline trailer no longer carries an in-video header, starts with a custom play affordance, and reveals native controls only after playback begins. Created `alligator-cropped.png` as a new derivative that removes the supplied image’s Bigstock footer and uses cover framing to avoid side bars. Rewrote rendered status copy so visitors do not see fallback, backend, or connection terminology, while preserving the live-first behavior and twice-daily-or-more GitHub Actions news refresh.
