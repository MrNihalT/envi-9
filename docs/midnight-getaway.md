# Joker's Last Laugh: Midnight Getaway

This documents the previous rooftop runner. The archive now opens **The Backstage Job**, a 3D stealth game with two maps and a daily challenge. Its gameplay lives in `caperModel.ts`, `caperEngine.ts`, and `caperWorld.ts`. Run `node --experimental-strip-types --test tests/caper-model.test.mjs` to check the mission rules and maps.

Hidden ENVI archive mini-game. Keep the existing three-tap Joker-card entrance;
there is no new public route, navigation item, or eager game preload.

## Play

Play as Joker in a 60-second rooftop escape. Collect calling cards for 100 points,
jump vents and roof gaps, change lanes around tall signs, and use a cardboard
decoy to gain distance. Batman catches the player when the pursuit meter reaches
zero. Surviving the route earns a 500-point escape bonus. Three chapters increase
obstacle frequency and change the city palette. High scores stay in localStorage.

- Desktop: Left/Right or A/D to move, Up/W/Space to jump, X for a decoy.
- Phone: one sideways swipe changes one lane; swipe up jumps. All actions also
  have visible buttons below the scene. Downward swipes do nothing.
- Escape or P pauses; Escape resumes from the pause menu. Browser Back or Exit
  returns to the archive. Switching tabs or windows pauses the run.
- Sound is off by default and synthesized locally after opting in.

## Design references

- [DC's Joker profile](https://www.dc.com/characters/the-joker): theatrical
  showmanship, purple/green identity, tricks, and rivalry with Batman.
- [LEGO DC Super-Villains manual](https://www.feralinteractive.com/en/manuals/legodcsupervillains/latest/steam/):
  playful villain abilities, collectible goals, and accessible arcade interaction.

The cover, characters, city and props are original Canvas vector drawings; no art,
audio, code or levels were copied from those games. The game identifies itself as
an unofficial fan mini-game. Existing third-party website assets are unchanged.

## Runtime ownership

- `JokerGameHost.tsx`: lazy import, scroll lock, page inertness, Back navigation,
  return focus, loading exit, and load-error boundary.
- `chaseModel.ts`: deterministic seeded generation and pure fixed-step simulation.
  Every row leaves a clear lane; tall signs cannot be jumped.
- `chaseEngine.ts`: one requestAnimationFrame loop, pointer gestures, resize,
  visibility pause and audio cleanup. Physics advances at 60 Hz, HUD at most 10 Hz.
- `chaseArt.ts`: vector art; city plates cached per resize/chapter. DPR capped at
  1.5 on touch devices / 2 on desktop; drawing falls to 30 Hz under sustained load.
- `JokerGame.tsx` and `game.css`: comic menus, HUD, controls and keyboard focus.

No added packages, images, videos or audio files. The old shooting-gallery files
are retained in source for reference but are no longer imported by the game.
The existing asylum loop and cinema pause while the game is open. The game loop
stops on title, pause and result screens; all listeners and audio nodes are
released on exit. Reduced motion removes decorative running, cape and floor
motion while retaining the essential obstacle/jump movement needed to play.

## Checks

`node --experimental-strip-types --test tests/chase-model.test.mjs`

Tests cover 60 seeded completable routes, bounded obstacles, capture, scoring,
pause, lane boundaries, jump collisions, and decoy recharge. Also run lint and
production build. Browser checks should cover the real hidden-card entrance,
keyboard and swipe controls, phone portrait/landscape, pause/restart/exit,
focus trapping, and blocked storage/audio. Responsive browser testing is not a
substitute for a physical iOS/Android device test.
