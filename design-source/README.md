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

- `game/lockdown/busted-art-film-still.avif`: the film still the Lockdown "Joker busted" screen used before. Replaced on 2026-12-26 by `src/envi9/game/lockdown/busted-art.webp`, a Blender render (scene "ENVI9 Busted" in `3d/joker/joker-rig.blend`) of the supplied Joker model gripping the bars of an Arkham cell, with Lockdown's own Batman figure, exported from the game, standing outside. To change it, edit that scene and render 1280×720 to WebP. The same scene's "Cell Export" collection is exported (+Y up, apply modifiers) to `public/envi9/models/lockdown/cell.glb`, the set of the live capture shot in `src/envi9/game/lockdown/cell.ts`; the Joker and Batman positions there follow the scene (Blender Z rotation = three.js Y rotation; the imported Batman uses Euler rotation, not its default quaternion mode). Kept for reference only; not deployed.
- `3d/joker/`: the supplied Joker model (OBJ, diffuse and normal maps) and `joker-rig.blend`, the Blender scene "ENVI9 Joker" that prepares it for Mad Shot. The site loads one derived file, `public/envi9/models/joker/joker.glb`, exported from the "ENVI9 Joker Skinned" collection: the model scaled 1.25×, one skinned mesh (`JokerSkin`) on a seven-bone armature (`JokerRig`: Torso, Head, ArmR, ArmL, LegR, LegL, Tails) whose rest pose has the right arm forward and the left arm down. The bone heads must match the joint positions in `src/envi9/game/world.ts`, which attaches each bone to the matching rig joint. To change it, edit that collection and export it as GLB (+Y up, skins on, apply modifiers off, WebP images). The older "ENVI9 Joker Parts" collection (the model cut into rigid pieces) is kept but excluded. Publication rights are unconfirmed: see `docs/envi9-image-sources.md`.

## 3d/guns

The five Sketchfab gun models as downloaded (CC BY 4.0, the shotgun CC BY-NC 4.0; see `docs/envi9-image-sources.md`), and `guns.blend`, the Blender scene the game copies were made in. Each copy is turned muzzle-forward (+Y in Blender, -Z in glTF), scaled to its in-game length, decimated to about 4,000 triangles and given one 512 px colour map; its origin is at the grip and an empty `Muzzle_<key>` marks the barrel's end. Export each "Gun <key>" collection as GLB with WebP images to `public/envi9/models/guns/<key>.glb`. The grip's place in the Joker's hand is `GUN_GRIP` in `src/envi9/game/world.ts`.
