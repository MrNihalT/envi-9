# Scroll context: the Arkham infinite loop

How the homepage's endless scroll works: what the visitor sees, which code drives it, and what must not be changed on its own.

- **Describes:** branch `arkham-loop` (2 January 2027), which carries out `scrollPrompt.md`. `main` at `ab8316f4` still behaves as listed in section 10.
- **Checked by:** reading the code, `tests/loop.spec.ts`, and captures in Chromium at 1280×720 and 390×700. Nothing was tested on a physical phone or in Safari or Firefox.
- **Units:** `vh` means one screen height. World coordinates are Three.js units (about 1 m); `-z` goes deeper into the building.

## 1. The loop in short

```text
 ┌─> 1 FRONT ──> 2 HALL ──> 3 BACK DOOR ══> 4 COURTYARD ──> 5 FAR DOOR ══╗
 │   dry sunset   shelter    TRANSITION 1    storm           TRANSITION 2 ║
 │   gates open   posters    scroll-driven   + page content  time-driven  ║
 └──────────────── scroll position jumps back to 0 <══════════════════════╝
```

| Name | What it is | Where it lives |
| --- | --- | --- |
| **Arkham front** | Sunset exterior, iron gates, clock tower, "Enter Arkham." | `AsylumScene`, scroll progress 0 to about 0.7 |
| **Arkham hall** | Poster corridor; Archive and Sponsors rooms branch off it | `AsylumScene`, `#hall` |
| **Back door** | Iron door in the hall's end wall, left of the Hackathon poster | `exitDoor` in `makeAsylum()` |
| **Courtyard** ("back room") | The arched night courtyard behind Event Files, Schedule and the rest. **Not** the Archive room | `EstateBackdrop` |
| **Far door** | Door in the facade at the far end of the courtyard | `hinge` in `EstateBackdrop` |

It is one normal, finite page with a disguised jump at the end. Nothing is duplicated, and **the loop runs forward only**.

| | Transition 1: hall → courtyard | Transition 2: courtyard → front |
| --- | --- | --- |
| Driven by | Scroll position | Time, after a deliberate push or the button |
| Reversible | Yes, everything plays backwards | No, it always finishes |
| Scroll position | Moves normally | Jumps from the bottom to 0, hidden under a canvas |
| How the next place shows | Hole in the hall canvas, courtyard canvas behind it | Hole in the courtyard canvas, live homepage behind it |

## 2. Files

| File | Role |
| --- | --- |
| `scene/loopDirector.ts` | **The one place that runs the loop.** Order of work per frame, all progress values, the return walk, the scroll lock, the vignettes |
| `components/AsylumScene.tsx` | 3D front, hall, side rooms, back door and its camera |
| `components/EstateBackdrop.tsx` | 3D courtyard, far door, and where its canvas lives |
| `components/EstateReturn.tsx` | The button, and the "deliberate push" at the bottom of the page |
| `components/SmoothScrollWrapper.tsx`, `SiteHeader.tsx`, `StorySound.tsx` | Lenis, header links, footsteps and rain |
| `scene/lensDirector.ts`, `lensPass.ts` | What the lens does on the way through each door |
| `scene/storm.ts`, `wind.ts`, `flicker.ts`, `airFog.ts` | The weather both worlds share |
| `scene/doorLight.ts`, `lightShafts.ts` | Light that follows a door's angle |
| `scene/estateGround.ts`, `estateSurface.ts`, `estateLayout.ts`, `rain.ts`, `yardMirror.ts`, `duskSky.ts` | The courtyard's look |
| `scene/quality.ts`, `features.ts` | One quality level for both worlds, and a switch per effect |
| `tests/loop.spec.ts` | The loop's own tests (desktop Chromium) |

All paths are under `src/envi9`, except the tests.

## 3. One clock, one order

`loopDirector.ts` adds **one** callback to `gsap.ticker`. Every tick runs these steps in this order, so a canvas is never moved, shown or hidden without its matching picture:

`scroll` → `state` → `hallPose` → `yardPose` → `swap` → `hallDraw` → `yardDraw`

Components join a step with `onTick(step, job)`. They read these values from `loop` and never work them out again:

| Value | Meaning |
| --- | --- |
| `phase` | `front`, `hall`, `exit`, `courtyard` or `return` |
| `exit` | 0..1, the back door walk |
| `settle` | 0..1, the first screen after the door: the lens, eye height and gaze become the courtyard's own |
| `courtyard` | 0..1, the walk through the courtyard |
| `passage`, `stride` | 0..1, the far door walk: time, and distance covered |
| `backDoor`, `farDoor` | 0..1, how far each door is open |
| `intent` | 0..1, how much of a deliberate push has been made |

`dt` is never more than 50 ms, so a stall or a hidden tab pauses a walk instead of skipping it.

## 4. Page structure

```text
main#main
├─ .asylum-journey                     grid: stage and steps share one cell
│  ├─ .asylum-stage                    sticky, 100svh
│  │  └─ .asylum-world
│  │     ├─ .asylum-exterior-plate     sunset picture and drifting clouds
│  │     ├─ canvas.courtyard-through-door   ← courtyard canvas while exit < 1
│  │     ├─ canvas.asylum-canvas       front + hall renderer
│  │     └─ .asylum-world-vignette, .loop-vignette
│  └─ .asylum-steps                    supplies the scroll distance
│     └─ … #hall, .hall-exit-walk      Transition 1 happens in the last one
└─ .estate-directory
   ├─ .estate-world                    absolute, starts 200svh ABOVE the directory
   │  └─ .estate-world-stage           sticky, home of the courtyard canvas
   └─ Event Files … footer, .estate-return
```

There are two independent WebGL renderers. The courtyard canvas is one element with three homes: behind the hall canvas, in `.estate-world-stage`, and directly in `body` during Transition 2.

## 5. Transition 1: the back door

`App.tsx` mounts the courtyard in idle time from the middle of the hall tour. It counts as **ready** only when its pictures are uploaded, its shaders compiled and one frame drawn. Until then the back door stands a hand's width open.

| `exit` | Camera | Door | Light, air, sound |
| --- | --- | --- | --- |
| 0 → .34 | Turns from the Hackathon poster to the door | Shut | A thin cold line under the door, faint rain behind it |
| .34 → .80 | Starts walking at .45 | Opens to 85° | Cold wedge as wide as the gap, one gust (cobwebs, dust, flames), the hall goes soft |
| .74 → 1 | Through the doorway | Slides out of view | Short colour jolt, eyes adapt to the dark |
| 1 | Courtyard z 6 | | The canvas changes parent in this tick |
| +1 screen | Lens 39° → 58°, eyes up to 3.7 | | Event Files rises while the walk goes on |

- **The hole.** An invisible plane behind the door writes alpha 0 **and colour 0** (`NoBlending`, black). Any other colour there is added to the courtyard as glare.
- **One lens.** While `settle` is below 1, the courtyard camera is the hall camera moved by the step between the two doorways (`HALL_DOOR`, `YARD_DOOR`). Both rooms therefore line up at every screen shape.
- **Side rooms.** Scrolling on from the Archive or Sponsors room leaves through that room's own doorway.
- **The hall canvas** is hidden only past z -103.3, when nothing of the door is left in view.

## 6. Transition 2: the far door

**What starts it**

| Input | Result |
| --- | --- |
| Button, by mouse, touch, Enter or Space | Starts at once |
| Wheel or trackpad | The page must rest at the bottom for 180 ms; then a **new** push of 160 px within 700 ms. The far door opens up to 4° as the push builds, and closes again if it stops |
| Swipe on a phone | Nothing; phones use the button |

**States.** Each one starts only when the previous one is really finished.

| State | What happens | Ends when |
| --- | --- | --- |
| Cover | Scroll is locked. The courtyard canvas moves above the page and fades in over 360 ms; a still of it stays behind the footer | It was drawn at full strength |
| Settle | The page jumps to 0. `settleFront()` brings the front to its exact first frame. The camera strolls, the door stays shut | The front has been drawn (or 4 s have passed) |
| Open | 1.9 s: the door opens and the camera walks through | The walk reaches the doorway |
| Land | The canvas goes back to its stage; header and hero text fade in over 200 ms | One front frame is drawn |

From Cover to Land the page is held: wheel, touch and the scrolling keys do nothing.

## 7. One storm around the loop

`air.storm` is 0 at the front, .15 at the end of the hall, 1 through the back door, and 0 again over the last 15% of the courtyard. Rain, ripples, trickles, clouds and the sky's colours all follow it. `air.moon` falls when a cloud covers the moon, and with it the floor, the window shafts and the light through the door.

| Lens value | Poster tour | Back door | Courtyard | Far door | Front |
| --- | --- | --- | --- | --- | --- |
| Focus pull | 0 | Peak 5 px | 0 | Peak 4 px | 0 |
| Aberration | 0 | Peak 2 px at .9 | 0 | Peak .9 px at .85 | 0 |
| Place grade | 0 | Hall → courtyard | 35% courtyard | → front, fading | 0 |
| Grain | 0 | Fades in | 1.5% | Fades out | 0 |

At 0 the lens pass is skipped completely. During Transition 2 it never touches the front's canvas, because the front's sky is a page picture that the pass can't reach.

## 8. Quality levels and switches

- **Levels:** `high`, `balanced`, `low`. Phones and data saver always get `low`. Other machines start on `balanced`; 90 frames at the front decide whether they move up or down. Both worlds use the same level.
- **Only on `high`:** courtyard mirror, cobble depth, focus pull, aberration. The other levels work out what standing water reflects for each pixel, without a second drawing. **Not on phones:** surroundings for metal, fine grain on courtyard stone, ripples, halos, grade, film grain, eye adaptation, hall ground fog.
- **In the dev server:** `/?quality=high` fixes the level, `/?arkham=-rain,-yardBloom` switches effects off (names in `features.ts`), and `window.__loop` shows all values, both cameras and a log of the return walk.
- **The courtyard's baked light** comes from `node scripts/bake-estate-light.mjs`. Run it again after changing `estateLayout.ts`.

## 9. Fallbacks

| Situation | Result |
| --- | --- |
| Reduced motion | No 3D and no loop. The button jumps to the top |
| No WebGL | Static pictures, and the hall shows an event card |
| Courtyard failed or lost its graphics context | Static section backgrounds; Transition 2 becomes an instant jump |
| Context lost during the walk | The walk ends at once at the front |

## 10. What was wrong before

On `main` at `ab8316f4`: white glare in the back doorway, camera through the wall when leaving a side room, a restart from leftover scroll momentum, a full screen without movement after the door, different lenses on the two sides of the door, "Visit" still lit at the front, and touch not blocked during the walk. Each has a test in `tests/loop.spec.ts`. A real phone's address bar and swipe momentum still need a device.

## 11. Rules for changing it

- **Change together:** the height of `.hall-exit-walk`, `.estate-world { top: -200svh }` and the parent swap in `settleCanvas()`.
- **Keep both holes at alpha 0 and colour 0.** Light that must cross one uses `addOverSky()`.
- **No `EffectComposer`**, `OutputPass` or stock bloom/blur on the main picture: they fill the doorways or recolour the posters.
- **No second loop or timer.** Join a step with `onTick`.
- **No door opens because time has passed.** It waits for the room behind it.
- **Shader changes go through `patchMaterial()`.** Setting `onBeforeCompile` directly drops the earlier ones.
- **Keep the number of lights fixed.** Courtyard lanterns are worked out in the materials; change their strength, not their number.
- **The lens is 0 whenever a poster can be read.** A test checks this.

After any change run `npx playwright test tests/loop.spec.ts`, then try a real phone. Results and measurements of the rebuild are in `scrollReport.md`.
