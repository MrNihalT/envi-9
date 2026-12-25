# design-source

Original, full-size artwork kept out of the deployed site. Vite only publishes `public/envi9`, so nothing here is
shipped or served.

- Paths mirror where each file used to live: `design-source/arkham-gate-cinematic.png` was
  `public/envi9/arkham-gate-cinematic.png`; `design-source/src/...` came from `src/`.
- Files are either the uncompressed originals of the WebP images the site now serves (PNG, JPEG, AVIF and the
  organizer's SVG posters), or assets that nothing on the site uses.
- To update an image: edit the original here, export a WebP at the size the site uses, and replace the file in
  `public/envi9/images/...` (or `src/envi9/assets`).

Rights status for third-party art: `docs/envi9-image-sources.md`.

- `game/lockdown/busted-art-film-still.avif`: the film still the Lockdown "Joker busted" screen used before. Replaced on 2026-12-25 by `src/envi9/game/lockdown/busted-art.webp`, a render of the game's own 3D clown face. Kept for reference only; not deployed.
