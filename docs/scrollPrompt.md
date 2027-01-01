# Arkham infinite loop: transitions and effects

**How to use this file (for you, not the assistant).** Put it in the repo root next to `scrollContext.md` and run one phase per session:

> Read `scrollPrompt.md` and `scrollContext.md`. Do Phase 1 only, then stop at its gate and show me the evidence.

Phase 1 makes the loop correct. Phases 2 to 5 add the effects. Don't start with the effects: several of them would hide the transition bugs or break the doorways.

Everything below this line is the prompt.

---

## 1. Your task

You are working on the ENVI 9 homepage, a React + Vite + three.js 0.187 site. It is one finite page that feels endless: a visitor walks from the Arkham front, through the poster hall, out of a back door into a night courtyard, through a far door, and arrives at the front again.

Make that loop seamless, then raise the visual quality with the 28 effects in section 7.

**Done means:**

1. No flash, pop, freeze, jump, blank frame or visible scroll reset at either door, in both scroll directions where scrolling back is possible, on the first lap and every later lap.
2. Both rooms look like one place seen through a real doorway: same lens, same eye height, matching light.
3. Every effect is switchable, has a phone version or is off on phones, and never closes, tints or outlines the transparent doorways.
4. The page stays readable, keyboard accessible and smooth. Event information always matters more than atmosphere.

**How to work**

- Read `scrollContext.md`, `AGENTS.md` and the files in section 2 before editing. If this prompt and the code disagree, trust the code and tell me what differs.
- Give me a short plan before each phase. Stop at each gate.
- One fix or one effect per commit, each effect behind its own flag in `src/envi9/scene/features.ts`.
- `AGENTS.md` discourages displacement, particle and liquid effects. This prompt is the owner's approval for the ones listed here, inside the 3D scenes only. Update `AGENTS.md` when a phase is accepted.
- Do not add Claude or any AI as a commit author or co-author.

---

## 2. What exists today

Checked against `main` at `2b92f59` (1 January 2027). Items marked **[seen]** were reproduced in a running page, in Chromium with software WebGL at 960×600 and 390×700. Items marked **[code]** come from reading the source. No physical phone, Safari or real graphics card was tested, so measure speed yourself.

### 2.1 Changes since `scrollContext.md` was written

That document describes `ab8316f4`. One later commit, `2b92f59` ("optimized for mobile"), changed this:

| Topic | `scrollContext.md` says | Now |
| --- | --- | --- |
| Phone hall height | `800svh` | `540svh` |
| Touch trigger for Transition 2 | Swipe up 40px at the bottom | Removed. Phones use the button only |
| Phone pixel ratio | Hall 1.2 to 1.6 | Hall up to 1.35 within an 850,000 pixel budget, courtyard 1 |
| Phone courtyard | 30 fps, 65 dust points | 24 fps, 24 dust points |

Scroll positions in screen heights (`vh`), on a 600px-high desktop view and a 700px-high phone view **[seen]**. The totals move with page content.

| Point | Desktop | Phone |
| --- | --- | --- |
| Hall starts | 3.00 | 2.15 |
| Exit walk starts (`exitProgress` 0) | 10.00 | 6.55 |
| Exit walk ends (`exitProgress` 1) | 11.05 | 7.60 |
| Bottom of page | about 22.5 | about 17.9 |

### 2.2 Files that matter

| File | Role |
| --- | --- |
| `src/envi9/components/AsylumScene.tsx` | Front, hall, side rooms, back door, hall camera, three scroll drivers |
| `src/envi9/components/EstateBackdrop.tsx` | Courtyard renderer, far door, timed walk |
| `src/envi9/components/EstateReturn.tsx` | Trigger for Transition 2 and the jump to the top |
| `src/envi9/components/SmoothScrollWrapper.tsx` | Lenis and the GSAP ticker |
| `src/envi9/components/SiteHeader.tsx` | Header links and active state |
| `src/envi9/styles/estate.css`, `arkham.css` | Stage sizes, canvas stacking, state attributes |
| `src/envi9/scene/features.ts` | Effect switches. `/?arkham=none,+bloom` works in dev |
| `src/envi9/scene/ambientClock.ts` | Shared slow clock for drifting effects |

### 2.3 Effects already in the code

Extend these. Do not build second versions.

| Already there | Module | Where it runs |
| --- | --- | --- |
| Raised stone and tiles (real geometry) | `hallRelief.ts` | Hall, desktop |
| Worn stone, iron, brass, wet slabs | `surfaceDetail.ts` | Front and hall |
| Baked ambient occlusion | `ambientOcclusion.ts` | Hall and wings |
| Fitted moon shadows, contact shadows | `softShadows.ts` | Front and hall |
| Ivy and mask cutouts | `cutouts.ts` | Front and hall |
| Light beams, lantern glow, doorway light | `lightBeams.ts` | Front, hall, wings |
| Window and lamp brightness levels | `emissiveLights.ts` | Front and hall |
| Selective bloom | `bloom.ts` | Front and hall, desktop |
| Flow-mapped ground mist | `groundMist.ts` | Front |
| Dust and embers | `particles.ts` | Hall and gate |
| Planar puddles | `puddles.ts` | Hall, desktop |

**The courtyard has almost none of this.** It is a separate renderer with plain materials, no ambient occlusion, no antialiasing, no bloom and a flat sky picture. Most new work belongs there, because the quality drop at the back door is itself a break in the illusion.

### 2.4 Baseline cost **[seen]**

One hall-renderer frame, including bloom and mirror passes:

| Stage | Draw calls | Triangles |
| --- | --- | --- |
| Front | 639 | 183,000 |
| Gates | 796 | 227,000 |
| Hall start | 80 | 132,000 |
| Hall end | 75 | 123,000 |
| Exit walk at .7 | 34 | 119,000 |

The front is the expensive part, and Transition 2 has to draw it while the courtyard is also drawing.

---

## 3. Order of work

| Phase | Contents | Gate |
| --- | --- | --- |
| **0. Baseline** | Dev hook, test file, before-captures. No visible change | I can see every fault in section 4 captured |
| **1. The loop** | Section 4, all root causes | Section 9.1 passes three laps in a row |
| **2. Foundations** | Quality tiers, prewarming, culling, instancing, shared tone mapping, antialiasing (effects 15, 21, 22, 27, 28) | No visual change except better edges. Front under 300 draw calls |
| **3. Courtyard surfaces and light** | Effects 1, 2, 3, 4, 6, 12, 18, 19 | Courtyard matches the hall's quality at the doorway |
| **4. Weather and life** | Effects 5, 7, 8, 9, 10, 11, 13, 14, 20 | One storm that reads as one story |
| **5. Lens** | Effects 16, 17, 23, 24, 25, 26 | Doorway alpha tests still pass |

If time runs short, ship Phase 1 alone. It is the only phase the loop cannot do without.

---

## 4. Phase 1: make the loop correct

### 4.1 Root causes to fix

| # | Fault | Cause | Evidence |
| --- | --- | --- | --- |
| R1 | The back doorway is a white rectangle from about `exitProgress` .5 to .86, then cuts to the dark courtyard | The hall `opening` material has no colour, so it is white. It also has fog and tone mapping on. On a premultiplied canvas, white with alpha 0 is *added* to the page behind | **[seen]** Mean brightness in the doorway was 252 of 255 at .84 and 29 at .88. With the fix it was 28 |
| R2 | The open iron door vanishes in one step | `data-through-exit` hides the hall canvas at camera z -101.8, while the door leaf still covers part of the screen | **[seen]** Hidden by the glare until R1 is fixed |
| R3 | The bottom of the screen brightens in one step at the same moment | The same attribute removes `.asylum-world-vignette` instantly | **[seen]** Bottom strip 9.5 to 14.2 |
| R4 | The courtyard looks like a flat poster behind the door | Its camera stands still during the whole exit walk, with a 58° lens at eye height 3.7 looking up 8°. The hall camera is 39° (49° on phones), 2.65 high and level | **[seen]** |
| R5 | The walk freezes for one full screen after the door | Courtyard progress stays 0 until the directory reaches the top of the viewport | **[code]** |
| R6 | On the second lap the courtyard starts deep inside and slides backwards | `progress` only eases while drawing, and still holds last lap's value | **[seen]** |
| R7 | The far door opens onto a front that is not ready | The door runs on a fixed clock. The hall camera takes time to come home (`scrub: 1`): 1.2 s in `scrollContext.md`'s run, longer on slow machines | **[seen]** The front arrived when the walk was 63% done and the door nearly fully open |
| R8 | The page can still be scrolled during Transition 2 | Only wheel events are blocked | **[seen]** A scroll to 900px was accepted mid-walk |
| R9 | The loop restarts by accident | Any downward wheel event at the bottom starts it, including leftover trackpad momentum | **[code]** |
| R10 | Leaving from the Archive or Sponsors room goes through a wall | The camera moves in a straight line from the room to the back door | **[seen]** From the Archive it was at z -91.5 while still at x -10.7. The doorway ends at z -91.2 |
| R11 | The handoff between the two canvases can arrive late | It is decided inside the courtyard's own loop, capped at 30 fps (24 on phones), not in the frame that scrolled | **[code]** Did not show up under slow software rendering. Expect it on 60 and 120 Hz screens |
| R12 | The courtyard is called ready too early | `data-ready` is set after the first draw, before textures arrive. Unloaded maps draw black. With no courtyard, the open door shows `.asylum-world`'s sunset picture | **[code]** |
| R13 | The passage canvas can be the wrong size | `100vw` includes a classic scrollbar, and `100svh` is shorter than the screen when a phone's address bar is hidden | **[code]** |
| R14 | The header still highlights "Visit" at the front | The observer only ever sets a section, never clears it | **[seen]** |
| R15 | A hidden tab or lost graphics context can strand the walk | Elapsed time is wall-clock time, and nothing listens for context loss or restore | **[code]** |
| R16 | The courtyard sky is glued to the screen | `scene.background` is a flat texture, so it does not move when the camera turns. R4's fix makes this obvious | **[code]** Solved by effect 12. Until then, use a simple gradient dome |

### 4.2 One director owns the loop

Today three places decide what is happening: ScrollTriggers in the hall, a capped loop in the courtyard, and a promise in `EstateReturn`. Replace that with one module, `src/envi9/scene/loopDirector.ts`. It holds plain values, no React state.

```ts
export type LoopPhase = "front" | "hall" | "exit" | "courtyard" | "return";

export const loop = {
  phase: "front" as LoopPhase,
  exit: 0,        // 0..1, the back door walk (scroll-driven, reversible)
  settle: 0,      // 0..1, first screen after the back door
  courtyard: 0,   // 0..1, walk through the courtyard
  passage: 0,     // 0..1, the far door walk (time-driven, one way)
  backDoor: 0,    // opening angle as 0..1
  farDoor: 0,
  storm: 0,       // 0..1, weather strength (Phase 4)
  dt: 0,          // seconds, clamped to 0.05
};
```

Run everything from **one** prioritised `gsap.ticker` callback, always in this order:

1. `lenis.raf()`
2. `ScrollTrigger.update()`
3. Update `loop`
4. Move both cameras and both doors
5. Swap canvas parents and state attributes if the phase changed
6. Draw the hall if it changed and is visible
7. Draw the courtyard if it is visible and due

Steps 5 to 7 happen in the same task, so the browser can never show the swap without the matching picture. Keep drawing on demand. Atmosphere alone may run at 30 fps (24 on phones), but while `exit`, `settle` or `passage` is changing, both canvases draw on every tick.

Replace every "ease by a fixed fraction per frame" (`lerp(a, b, .08)`) with time-based damping: `THREE.MathUtils.damp(a, b, lambda, dt)`. A lambda of 2.5 matches today's feel on both desktop and phones.

Keep the two renderers and the transparent portal technique. Merging both worlds into one renderer would be cleaner in theory, but it rewrites the most fragile code on the site for no visible gain once R1 to R4 are fixed.

### 4.3 Transition 1: hall to courtyard

**Fix the portal material (R1).** Match the courtyard's own portal:

```ts
new THREE.MeshBasicMaterial({
  color: 0x000000, transparent: true, opacity: 0, premultipliedAlpha: true,
  fog: false, toneMapped: false, blending: THREE.NoBlending,
});
```

**Use one camera for both rooms (R4).** While the exit walk runs, the courtyard is seen by the hall's camera, moved by the offset between the two doorways. These numbers were prototyped and gave correct depth, with the door sliding out of frame naturally:

```ts
const HALL_DOOR = new THREE.Vector3(-5.85, 0.12, -101.7); // floor centre of the back door
const YARD_DOOR = new THREE.Vector3(0, 0, 7.7);           // the same point in the courtyard

yardCamera.position.copy(hallCamera.position).sub(HALL_DOOR).add(YARD_DOOR);
yardCamera.quaternion.copy(hallCamera.quaternion);
yardCamera.fov = hallCamera.fov;
```

At `exit` 1 this puts the courtyard camera at z 6, exactly where its own walk begins. Then, over the first screen after the door, blend to the courtyard's own view with `settle = smootherstep(1 - directoryTop / viewportHeight, 0, 1)`: field of view to 58°, eye height to 3.7, gaze to its normal upward tilt.

**Keep walking (R5).** Measure courtyard progress from the end of the exit walk, not from the directory reaching the top. `target = (viewportHeight - directoryTop) / directoryHeight`, clamped to 0..1. Give the end of the hall walk the same speed as the start of the courtyard walk, so there is no stop at the seam.

**Let the door leave by itself (R2, R3).** Hide the hall canvas only when the camera is past z -103.3. At that point the door is outside the view on every normal screen shape, so nothing visible disappears. Fade the vignette with `exit` instead of switching it, and give both rooms the same vignette (effect 24).

**Leave side rooms through their doorway (R10).** If a side room is open when `exit` leaves 0, build one path: back along `WING_ROUTES[room]` in reverse, into the hall at z -89, then to the back door. Sample it with `exit`, so scrolling up retraces it. Spend the first 35% of the range reaching the hall and keep the back door shut until then. Set the room selector back to "Event hall" once the camera is in the hall.

**Reset before it is seen (R6).** Whenever the courtyard is not visible, or Transition 2 finishes, set `courtyard` to its target directly, with no easing.

**Transition 1 timeline**

| `exit` | Camera | Door | Light, air and sound |
| --- | --- | --- | --- |
| 0 | Leaves the Hackathon poster | Shut | Courtyard already compiled and drawn once, hidden |
| 0 to .12 | Starts to turn | Shut | Hall controls fade out |
| .12 to .34 | Faces the door | Shut | Thin cold light under the door. Rain is faint |
| .34 | | Latch releases | A cold blade of light falls across the floor |
| .34 to .80 | Walks from .45 | Opens to 85° | Blade widens with the angle. Gust bends cobwebs, dust and flames. Nearby lanterns gutter |
| .80 to .95 | Crosses the threshold | Slides out of frame | Hall warmth falls behind, eyes adapt to the dark |
| 1 | Courtyard entrance | Out of view | Canvas changes parent in this same tick |
| +0 to +1 screen | Lens, height and gaze settle | | Event Files rises while the walk continues |

Scrolling up must play the same thing backwards, including light and sound levels.

### 4.4 Transition 2: courtyard to front

Turn the fixed clock into a small state machine. Each state starts only when the previous one is really finished.

| State | Starts when | Does | Ends when |
| --- | --- | --- | --- |
| **Idle** | | Watches for intent | Intent confirmed or button pressed |
| **Cover** | Intent confirmed | Locks scrolling. Moves the courtyard canvas above the page and fades it in over 360 ms | Canvas has been drawn at full opacity |
| **Jump** | Covered | Clears the hash, focuses `#main`, scrolls to 0 | Same tick |
| **Settle** | Jumped | Brings the front to its exact first frame (below). Far door stays shut. Camera starts a slow walk toward it | Front reports ready |
| **Open** | Front ready | Door and walk play over 1.9 s: door opens from 14% to 72% | Walk reaches the doorway |
| **Land** | Walk done | Portal fills the screen. Canvas returns to its stage, door closes, header and hero text fade in over 200 ms | One front frame drawn |
| **Release** | Landed | Unlocks scrolling with zero velocity. Resets courtyard progress | Back to Idle |

**What "front ready" means (R7).** Add a `settleFront()` function in `AsylumScene` that the director calls after the jump. It returns a promise that resolves when all of this is true:

- `ScrollTrigger.update()` has run, and the journey's scrub tween has been finished with `scrollTrigger.getTween()?.progress(1)`.
- `exitProgress`, `hallProgress`, side rooms, the spin and the poster camera are back at their start values, and the back door is shut.
- The exterior is visible again and its shadow map has been refreshed.
- One complete front frame has been drawn, followed by two animation frames.

The scene's `IntersectionObserver` normally allows drawing. It reports late after a jump, so `settleFront()` must allow drawing itself. If the front is not ready after 4 s, open the door anyway and log a dev warning. Never open it on a timer alone.

**Ask for intent before restarting (R9).** A visitor reading the footer must not be thrown to the top.

- The page must have rested at the bottom with no wheel event for 180 ms. That ends leftover momentum.
- A new downward gesture must then add up to at least 160px within 700 ms. Convert `deltaMode` lines and pages to pixels first.
- As intent builds, open the far door by up to 4° with a thin line of warm light. Let it close again if the visitor stops. This shows what is about to happen.
- Keep the button for mouse, touch and keyboard. Keep phones button-only unless I ask for a swipe.

**Lock the page properly (R8).** From Cover to Release: call `lenis.stop()`, block `wheel` and `touchmove` with non-passive listeners, and block Space, Page Up, Page Down, Home, End and the arrow keys. The jump still works with `lenis.scrollTo(0, { immediate: true, force: true })`. Always release in a `finally` block.

**Size the covering canvas (R13).** Use `width: 100%` instead of `100vw`. On phones use `100lvh` instead of `100svh`, and size the renderer to match while its opacity is still 0. Ignore height-only resizes under 120px until the walk ends, because the address bar may slide in after the jump.

**Fix the header (R14).** When the director reports `front`, clear the active link.

### 4.5 Readiness, pausing and failure (R12, R15)

- **Ready means ready.** Set `data-ready` only after the courtyard's textures are decoded and uploaded with `renderer.initTexture`, its shaders are compiled with `compileAsync`, and one full frame is drawn. Load it in idle time from the middle of the hall tour.
- **If it is late,** hold the back door at a 6° crack. Keep a dark still image behind it, never the sunset picture. Open it when ready.
- **Draw only what can be seen.** The courtyard draws once to prewarm, then sleeps until `exit` passes .1.
- **Hidden tab.** Advance the walk with accumulated `dt`, clamped to 50 ms per tick. It should pause and continue, not skip.
- **Context loss.** Listen for `webglcontextlost` and `webglcontextrestored` on both canvases. On loss during a walk, go straight to Land. Afterwards use the static fallbacks.
- **Reduced motion.** No 3D, no loop, no walk. The button jumps to the top. React if the setting changes while the page is open.

---

## 5. Phase 2: rules every effect must obey

### 5.1 The doorways are holes in the canvas

Both transitions work because some canvas pixels have **alpha 0**, and the other world shows through. Anything that writes alpha there closes the door. This was measured with a test scene on three.js 0.187:

| Route | Alpha in the doorway (must be 0) | Poster colour (must stay 128, 64, 192) |
| --- | --- | --- |
| Direct render, as now | 0 | 128, 64, 192 |
| `RenderPass` + `OutputPass` | 0 | **138, 55, 197** |
| `UnrealBloomPass` + `OutputPass` | **255** | **248, 231, 241** |
| `BokehPass` + `OutputPass` | **255** | **138, 55, 197** |
| Direct render, then the lens pass in 5.2 | 0 | 128, 64, 192 |
| Direct render with a custom tone-mapping grade | 0 | 128, 64, 192 |

So do not use `EffectComposer` for the main picture in either renderer. Stock bloom and depth of field seal the door shut, and `OutputPass` recolours posters marked `toneMapped: false`.

Two more rules follow:

- Additive effects near a doorway or the sky use the existing `addOverSky()` blending, which leaves alpha alone.
- Inside a doorway, alpha stays 0 and colour stays 0, except for light added on purpose with `addOverSky()` or `bloom.ts`. Any other colour there returns as glare, which is exactly fault R1.

### 5.2 The rendering pipeline

```text
scene ─> canvas (MSAA, tone mapping and base grade inside each material)
      ─> selective bloom added on top (bloom.ts, alpha untouched)
      ─> lens pass, only when needed:
           copy the finished canvas ─> one full-screen shader ─> canvas
           focus pull ─> chromatic aberration ─> place grade ─> vignette ─> grain
```

Put the lens pass in `src/envi9/scene/lensPass.ts` and create one per renderer. Copy with `renderer.copyFramebufferToTexture()` into a `THREE.FramebufferTexture` sized in real pixels. Draw one triangle with `blending: NoBlending`, `toneMapped: false` and no colour-space conversion, because the copy is already in display colours:

```glsl
vec4 base = texture2D(frame, vUv);
if (base.a == 0.0) { gl_FragColor = base; return; } // leave the doorway, and any halo over it, untouched
gl_FragColor = vec4(lens(vUv, base), base.a);       // colours are premultiplied; alpha is carried through
```

Skip the pass completely when every lens strength is 0, which includes the whole poster tour. Recreate the texture on resize and dispose of it with the scene.

### 5.3 Quality tiers

| | High | Balanced (start here) | Low | Still |
| --- | --- | --- | --- | --- |
| For | Strong desktops | Most laptops | Phones, weak GPUs, data saver | Reduced motion, no WebGL |
| Pixel ratio | Up to 1.5 | Up to 1.25 | As now (up to 1.35 hall, 1 courtyard) | |
| Antialiasing | MSAA | MSAA | None, or FXAA if needed | |
| Lens pass | Full | Vignette, grade | Off (CSS vignette) | |
| Mirrors | Hall and courtyard | Hall | None | |
| Rain streaks | 900 | 500 | 150 | |
| Target frame time (95th percentile) | 12 ms | 16 ms | 33 ms | |

- Start on Balanced. After the intro, measure 90 frames at the front. Use `EXT_disjoint_timer_query_webgl2` if available, otherwise frame intervals.
- Change tier only while both doors are shut, at most once per lap. Switching mid-doorway is a visible pop.
- Both renderers always use the same tier. A different pixel ratio on each side of a doorway shows as a blurry rectangle.
- Remember the tier in `sessionStorage`, inside `try/catch`.

### 5.4 Shared resources

- **One clock.** All drifting effects read `ambientClock.ts`. Do not start another loop.
- **One weather value.** `loop.storm` drives rain, ripples, wetness, gusts, gutters and cloud speed together.
- **One patch helper.** Several effects need `onBeforeCompile`, and `surfaceDetail.ts` already uses it. Assigning it again silently removes the earlier effect. Write a helper that chains patches and combines their `customProgramCacheKey` values.
- **Fixed light count.** Adding or removing a light recompiles every lit material. Create lights once and set intensity to 0 instead.
- **No sharing between renderers.** Textures, render targets and environment maps belong to one WebGL context. Build them once per renderer.

---

## 6. One storm, told around the loop

Twenty-eight separate effects would look like a demo reel. Use one idea: **a storm sits over the courtyard, and the visitor walks through it.** Each stage gets one lead effect, and everything else supports it.

| Stage | Mood | Lead effect | Support |
| --- | --- | --- | --- |
| Front | Dry sunset before the storm | Drifting clouds | Ground mist, swaying trees, warm windows |
| Hall | Sheltered, stale, amber | Poster light and dust | Puddles from a leaking roof, flickering lanterns |
| Back door | The outside forces its way in | Cold light blade | Gust, guttering flames, rain sound |
| Courtyard | Cold, wet, moonlit | Rain on stone | Ripples, wet reflections, height fog, moon shafts |
| Far door | Shelter and warmth ahead | Warm light through the crack | Rain thins out, clouds open toward sunset |
| Front again | The storm was behind you | The view itself | Nothing new. Everything settles |

`storm` by position: 0 at the front, .15 at the far end of the hall, rising to 1 through the back door, 1 for most of the courtyard, falling to 0 over its last 15%. The sky must match the front's sunset before the far door opens.

---

## 7. The effects

Each entry says what the effect is, its job in the loop, how to build it here, starting values, and what usually goes wrong. Values are starting points to tune by eye. **Status** tells you whether to extend something, add it, or use a better-suited equivalent.

### A. Surfaces

#### 1. Physically based rendering (PBR)

**Status:** partly there. Extend. **Tiers:** all. **Phase:** 3.

**What it is.** Materials described by real properties, mainly base colour, roughness and metalness, so they react correctly to any light. The same stone looks right at sunset and by moonlight without repainting it.

**In the loop.** The iron back door passes within a metre of the camera, lit warm from one side and cold from the other. That only convinces if its surface responds to both.

**Build.** The scenes use `MeshStandardMaterial`, but neither has an environment map, so iron and brass have nothing to reflect and look like dark plastic.

- Make one small procedural environment per place: a dark room with warm lantern shapes for the hall, a night gradient with a moon and amber lamps for the courtyard. Convert it with `PMREMGenerator.fromScene()` (its minimum size is 256) and set `scene.environment`.
- Give the courtyard the `surfaceDetail.ts` treatment the hall already has.
- Blend `environmentIntensity` with `loop.exit` and `loop.passage`, so reflections change gradually across a door.

**Start with.**

| Material | Roughness | Metalness |
| --- | --- | --- |
| Dry stone | .85 to .95 | 0 |
| Wet stone | .35 to .5 | 0 |
| Standing water | .05 | 0 |
| Iron | .45 to .6 | .8 |
| Brass | .35 | .9 |

Environment intensity .15 to .35.

**Watch for.** An environment map also adds ambient light. Lower the hemisphere light by the same amount, or the night turns grey. Metalness is either near 0 or near 1. Middle values look wrong except on rust edges.

#### 2. Vertex painting and material blending

**Status:** add. **Tiers:** all. **Phase:** 3.

**What it is.** Each point of a mesh stores weights, such as how wet, mossy or dirty it is. The shader uses them to blend materials, so one wall can change from dry to soaked without a visible texture border.

**In the loop.** It lets the storm leave a footprint. The hall floor is dry at the posters, damp near the back door and soaked outside. The last metres before the far door dry out again. The visitor feels the boundary before reaching it.

**Build.**

- Store weights in a vertex colour attribute: red = wet, green = moss, blue = soot.
- Paint them in code from position, distance to the door, corners and gutters, plus noise. No manual painting.
- Use height to shape the border, so water fills joints first and moss grows from cracks:

```glsl
float edge = wetWeight + (0.5 - height) * 0.5;
float wet  = smoothstep(0.4, 0.6, edge) * uWet;
```

**Start with.** Hall floor: wet 0 until z -90, rising to .6 at the back door. Courtyard: 1 for the first 40 m, falling to .2 at the far door.

**Watch for.** Courtyard boxes share one instanced unit cube, so vertex colours would repeat on every box. Build the floor and long walls as their own subdivided planes. For repeated pillars, use a per-instance attribute.

#### 3. Decals

**Status:** there in the hall, missing in the courtyard. Extend. **Tiers:** all, fewer on phones. **Phase:** 3.

**What it is.** Small transparent pictures laid on top of a surface: stains, cracks, leaks, scratches, paint.

**In the loop.** Decals break up repeated stone, and they can join the two rooms. One muddy trail that starts on the hall floor and continues on the courtyard stones tells the eye it is a single space.

**Build.**

- Use flat planes on flat surfaces. Use `DecalGeometry` only on curved ones such as arches and tower corners, built once at load.
- Put all courtyard decals in one atlas and one `InstancedMesh`, with a UV rectangle per instance.
- Choose about 20: gutter leaks, rust runs under hinges, moss at wall bases, a cracked arch, scratches near the back door, one faded card suit.
- Place the threshold trail with the same `HALL_DOOR` to `YARD_DOOR` offset as the camera, so both halves line up.

**Start with.** `depthWrite: false`, `polygonOffsetFactor: -2`, 5 to 10 mm above the surface, `renderOrder` between contact shadows (1) and floor masks (3).

**Watch for.** Decals on a door must be children of the door group, or they stay in the air when it opens. Keep them off text and poster frames.

#### 4. Parallax occlusion mapping (POM)

**Status:** add in the courtyard only. **Tiers:** High. Balanced and Low use a bump map. **Phase:** 3.

**What it is.** The shader steps along the view ray through a height map, so a flat surface shows real depth: stones hide the gaps behind them as you move. No extra geometry is needed.

**In the loop.** The courtyard cobbles are the first thing underfoot after the back door. Depth there makes the step outside feel physical.

**Build.**

- Use it on the courtyard floor and the far door's threshold. Not in the hall, which already has real raised stones from `hallRelief.ts`. Using both would double the relief.
- March 8 steps when looking straight down and up to 24 at grazing angles, then refine once between the last two steps.
- Fade the effect out between 8 and 12 m and switch to the bump map beyond that.
- Take texture derivatives before the loop and sample with `textureGrad`, or seams appear at tile edges.
- Fill height below the water level with a flat surface, so puddles stay level.

**Start with.** Depth .035 m, 2 m texture repeat.

**Watch for.** POM cannot change outlines, so keep it off edges seen from the side. Shadows and decals still sit on the flat plane. Keep depth under 5 cm or they appear to float.

#### 5. Subsurface scattering (SSS)

**Status:** add as a light-through-material approximation. **Tiers:** High and Balanced. **Phase:** 4.

**What it is.** Light enters a material such as wax, skin, leaves or paper, spreads inside and comes out elsewhere, so thin parts glow when lit from behind.

**In the loop.** Three things cross the light here: candle wax in the hall, ivy against the moon, and playing cards blowing through the courtyard. A card that glows amber as it passes a lantern and turns cold blue beyond it connects the two places.

**Build.** Full screen-space scattering is made for close-ups of skin, and there is none here. Use a cheap translucency term instead:

```glsl
vec3  bent = normalize(L + N * 0.35);
float back = pow(clamp(dot(V, -bent), 0.0, 1.0), 4.0) * thinness;
color += albedo * lightColor * back * strength;
```

Use a small thickness map, or vertex weights, so edges glow more than centres. Apply it to candles, lantern panes, ivy, tree leaves and the falling cards.

**Start with.** Strength .6 for wax, .35 for leaves, .25 for cards.

**Watch for.** Do not use `MeshPhysicalMaterial.transmission`. It makes three.js draw the scene an extra time.

#### 6. Ambient occlusion (SSAO, GTAO, baked AO)

**Status:** baked AO is there in the hall. Extend it to the courtyard. **Tiers:** all. **Phase:** 3.

**What it is.** Soft darkening where surfaces meet and ambient light cannot reach: corners, pillar bases, under ledges. SSAO and GTAO estimate it every frame from the depth image. Baked AO is calculated once and stored in a texture.

**In the loop.** The hall has it and the courtyard does not, so pillars seem to lose their weight the moment the visitor steps outside.

**Build.**

- Use baked AO. Nothing large moves, so a live version would cost more and look the same. `SSAOPass` and `GTAOPass` would also treat the ivy, decals and light beams as solid rectangles, and need the composer that section 5.1 rules out.
- Follow `ambientOcclusion.ts`: small grey canvases drawn from the same constants that place the geometry. In the courtyard, pillars stand at x ±9.1, every 7 m from z 9 to z -54.
- Put the map on a `uv1` attribute with `aoMap.channel = 1`, because the normal UVs repeat.
- Add one soft dark strip as a child of each door, so the gap under it closes correctly while it swings.

**Start with.** Darkest value .5, fading out over 1.2 m.

**Watch for.** AO dims ambient light only. If corners still look bright, a lamp is lighting them, and that is correct. Do not add contact shadows in the same spots.

### B. Air and sky

#### 7. Height fog and exponential fog

**Status:** exponential fog is there. Add height. **Tiers:** all. **Phase:** 4.

**What it is.** Exponential fog thickens with distance. Height fog is also denser near the ground, so it pools around feet and thins above head height.

**In the loop.** Fog is what hides the far end of the courtyard until the visitor earns it. It is also the largest mismatch at the back door: density jumps from .005 in the hall to .035 outside.

**Build.**

- Write one fog function and use it in both renderers. Density falls off with height: `density * exp(-falloff * (y - groundY))`, integrated along the view ray so it stays stable when the camera moves.
- Measure courtyard fog **from the door plane, not from the camera**, while `exit` runs. The matched camera stands up to 18 m behind the door, and counting that distance makes the courtyard nearly black. This was visible in the prototype.
- Blend colour and density with `settle`, never in one step.
- Let hall fog near the floor drift in from the back door as it opens.

**Start with.** Courtyard density .018 at the door, rising to .03 deeper in. Falloff .25 per metre. Colour `#101923` moving toward the front's sunset fog `#896e75` in the last 15%.

**Watch for.** Shader materials with their own fog (mist, puddles, particles) need the same function, or they glow through the haze. The far door must stay readable from 15 m away.

#### 8. God rays (crepuscular rays)

**Status:** beams are there indoors. Extend to the doors and the courtyard. **Tiers:** all, fewer on phones. **Phase:** 4.

**What it is.** Visible shafts of light in dusty or misty air.

**In the loop.** This is the lead effect of Transition 1. A cold blade of light appears under the back door, then widens across the hall floor as it opens. It tells the visitor where to go. The far door does the same in warm colours.

**Build.**

- Reuse the beam shader in `lightBeams.ts`. It already fades at edges, near the floor and close to the camera.
- **Door blade:** a wedge-shaped mesh from the gap between door and frame. Drive its width directly from the door angle. Add a matching lit patch on the floor.
- **Moon shafts:** 3 or 4 slanted beams between the courtyard arches, aligned with the moon direction.
- **Front:** at most two faint sunset shafts between the towers.

**Start with.** Opacity .04 to .10. Cold blade `#9fc3d8`, warm blade `#ffbe86`.

**Watch for.** Use `addOverSky()` blending. Screen-space god rays need a composer and only work while the light source is on screen.

#### 12. Skybox and procedural clouds

**Status:** replace the courtyard's flat picture. Add gentle drift at the front. **Tiers:** all. **Phase:** 3, because it also fixes R16.

**What it is.** A sky that surrounds the scene and moves correctly as the camera turns, with clouds generated from noise instead of a photo.

**In the loop.** The sky is the only thing visible from both sides of the far door, so it has to change from storm to sunset before that door opens.

**Build.**

- **Courtyard:** a large dome with a small shader. Vertical gradient, a soft moon disc, and two cloud layers from one tiling 256px noise texture, scrolling at different speeds. Turn off fog and depth writing, and draw it first.
- **Front:** keep the painted sunset plate behind the transparent canvas. Add one oversized, mostly transparent cloud layer that drifts with a CSS `transform`.
- Blend the dome's colours toward the front plate over the last 15% of the courtyard.

**Start with.** Cloud speeds .004 and .009 UV per second, multiplied by `1 + storm`. Clouds cover 60% of the sky at full storm.

**Watch for.** Stop cloud movement when the ambient clock rests. Add a little dither, because dark gradients show bands. Clouds should sometimes dim the moon, and then the moon shafts (8) and gobos (19) must dim with them.

#### 14. Particle system (rain and dust motes)

**Status:** dust and embers are there. Add rain. **Tiers:** all, scaled. **Phase:** 4.

**What it is.** Many tiny sprites or streaks moved by the graphics chip.

**In the loop.** Rain is the lead effect of the courtyard. It is first heard, then seen through the crack of the back door, then all around. It thins out before the far door, so arriving at the front feels like finding shelter.

**Build.**

- One `InstancedMesh` of thin stretched quads. Store only a start position and a seed, and calculate all movement in the vertex shader.
- Keep the rain in a box that follows the camera and wraps at its edges.
- Stop it at the door planes and under roofs. Rain belongs between courtyard z 7 and the far facade at z -57, never inside the passage.
- Let the gust (13) tilt it. Brighten streaks near lanterns.
- Move the courtyard's existing dust to the same shader approach. It is updated in JavaScript today.

**Start with.** Streaks .35 m long, 9 m per second, opacity .18, tilted 6°. Counts are in the tier table.

**Watch for.** Each renderer can only draw its own world, so a particle can't cross a doorway. End every particle a little before the door plane. Cap the on-screen size so no streak fills the view. Keep rain sparse behind text.

### C. Water

#### 9. Screen-space reflections (SSR)

**Status:** considered, and replaced by effects 1 and 10. **Phase:** 4, as a check only.

**What it is.** Reflections found by searching the picture already on screen. They work on any surface shape, but can only reflect what is currently visible.

**In the loop.** It is the wrong tool for these two doors. SSR would try to reflect the doorway, which is an empty hole in the canvas, so the brightest thing in view would be missing from the wet floor. Reflections would also vanish whenever their source left the screen, which happens constantly during a walk. `SSRPass` needs the composer too.

**Build instead.** Three parts give the same wet-floor look and stay stable:

1. Planar reflections for puddles near the camera (10).
2. The environment map for general sheen on wet stone (1).
3. Long vertical glints under each lantern on wet ground, calculated from the lamp positions.

**Check.** Compare a wet-floor capture with and without these three. If something is still missing, tell me what before trying SSR. Only reconsider it if both worlds are ever merged into one opaque renderer.

#### 10. Puddle reflections (Reflector and PMREM)

**Status:** there in the hall. Extend to the courtyard. **Tiers:** mirror on High, environment map on Balanced and Low. **Phase:** 4.

**What it is.** Still water acting as a mirror. `Reflector` draws the scene a second time from below for an exact image. An environment map from `PMREMGenerator` gives a cheaper, approximate one.

**In the loop.** Puddles in the hall hint that the storm is getting in. In the courtyard they double the lanterns and make the long walk feel deeper.

**Build.**

- Reuse `puddles.ts`: seeded mask, Fresnel, separate reflection layer, redraw only when the camera moves.
- In the courtyard, reflect lanterns, arches, the facade, the far door and the sky. Leave out rain, dust, cards and bats.
- Assign layers **after** batching, because batching creates new objects that start on the default layer. Lights need the layer too.
- On Balanced and Low, use the environment map plus the lantern glints from effect 9.

**Start with.** 512px target, no multisampling, 35% coverage, puddles mostly along the centre.

**Watch for.** Keep mirrors at least 1.5 m away from both door planes. Each renderer can only reflect its own world, so a puddle on the threshold would show the wrong room. Budget for the extra scene draw before enabling it.

#### 11. Rain ripples and wetness shader

**Status:** add. **Tiers:** ripples on High and Balanced, wetness on all. **Phase:** 4.

**What it is.** Wetness darkens porous stone and makes it smoother and shinier. Ripples are small expanding rings where drops land.

**In the loop.** Wetness is the state that carries across the back door, while ripples are the proof that it is raining now. They fade out near the far door even though the stone is still wet.

**Build.**

- **Wetness**, in the shared material patch: darken the base colour, lower the roughness, and flatten the normals where water stands. Combine the painted weight (2) with `loop.storm`.
- **Ripples:** divide the ground into cells. In each cell, one drop lands at a random place and time, and its ring grows and fades. Add two layers at different scales. Use the result to bend the puddle normals and the reflection lookup.
- Add slow vertical trickles on walls under the gutters.

**Start with.** Base colour × .65 when fully wet, roughness .35. Cells .5 m wide, ring life .8 s, ring strength .25.

**Watch for.** Tie ripple strength to `storm` and to open sky. Rings under a roof look like a mistake. Fade ripples out beyond 12 m, where they only shimmer.

### D. Life

#### 13. Foliage and wind vertex shader

**Status:** add movement to existing ivy and trees. **Tiers:** all. **Phase:** 4.

**What it is.** The vertex shader bends leaves and branches, so the graphics chip does the work.

**In the loop.** Wind is how the outside announces itself. When the back door opens, one gust travels into the hall and moves cobwebs, dust, ivy and flames in order of distance.

**Build.**

- Weight the movement by height on trees, and by distance from the wall on ivy. Roots and attachment points never move.
- Combine a slow sway with a faster flutter, and give each instance its own phase from its position.
- Add a gust value from the director: `gust = pulse(exit, .34, .8)`. Delay it by distance from the door at about 6 m per second.
- Chain the patch with the cutout and detail shaders using the helper from 5.4.

**Start with.** Sway 4 cm at .25 Hz, flutter 1 cm at 1.6 Hz, gust up to 12 cm indoors on cobwebs only.

**Watch for.** Shadows are drawn on request, not every frame. Keep movement small enough that a still shadow does not give it away. The gust is driven by scroll, so scrolling back must reverse it without a snap.

#### 20. Flickering lights

**Status:** there in the wings. Extend to the hall end and the courtyard. **Tiers:** all. **Phase:** 4.

**What it is.** Small, irregular changes in brightness, as in a real flame or a failing lamp.

**In the loop.** The two lanterns nearest the back door gutter when the gust arrives, then recover. It is a small cause and effect that makes the door feel heavy and the air cold.

**Build.**

- One function returns brightness from time and a seed. Use layered noise, not random values per frame.
- That one number drives the light, its emissive surface, its bloom and its reflection together. If only one of them flickers, the lamp looks broken.
- Keep the number of lights constant. Change intensity, never add or remove.

**Start with.** Calm flame 6% variation. Gust dip 35% for .4 s. One failing lamp in the courtyard with a rare dropout.

**Watch for.** Photosensitivity: nothing may flash more than three times per second. If you add distant lightning, make it a soft glow behind clouds, at most one every 8 seconds, never full screen.

### E. Light

#### 15. HDR and tone mapping

**Status:** there, but the two renderers disagree. Unify. **Tiers:** all. **Phase:** 2.

**What it is.** Lighting is calculated in a high dynamic range, where a lamp can be many times brighter than a wall. Tone mapping then compresses it to what a screen can show without harsh clipping.

**In the loop.** Both rooms use ACES, but with exposure 1.42 in the hall (1.72 on phones) and 1.18 in the courtyard. The same lantern would change brightness in the doorway.

**Build.**

- Use one shared curve in both renderers: `renderer.toneMapping = THREE.CustomToneMapping`. Before any material compiles, replace the `CustomToneMapping` function in `THREE.ShaderChunk.tonemapping_pars_fragment` with ACES plus a mild base grade. This was tested: it keeps the doorway clear, and posters marked `toneMapped: false` keep their colours.
- Set both renderers to the same exposure at the doorway. Adjust light intensities, not exposure, to get each room's look back.
- Keep half-float targets for bloom and mirrors.

**Start with.** Exposure 1.3 in both at the door. Move to each room's own value with `settle`.

**Watch for.** Changing the curve changes everything at once. Compare five fixed views before and after. Don't switch the site to AgX or Neutral now, because every light was tuned for ACES. The shader chunk is global, so check that Lockdown and Mad Shot still look right.

#### 16. Eye adaptation (auto-exposure)

**Status:** add as a scripted curve. **Tiers:** High and Balanced. **Phase:** 5.

**What it is.** The picture slowly brightens in dark places and darkens in bright ones, as eyes do.

**In the loop.** Stepping from amber lamplight into a night courtyard, the visitor should see little at first, and then the arches should appear. It also covers the change in brightness between the rooms.

**Build.**

- Calculate the target from the visitor's position, not from the picture. Reading pixels back from the graphics chip stalls it, and a position-based curve is the same on every device and reversible.
- Ease toward the target over time, so a fast scroll still takes a moment to adapt.
- For the far door, use the courtyard renderer only: a soft warm haze around the opening that thins as the visitor walks through. The front's sky is a page image that exposure cannot change, so adapting the front canvas would separate the building from its sky.

**Start with.** Courtyard exposure × .8 at the threshold, × 1.2 after about 1.2 s, × 1 by the end of the first screen. Limits .75 to 1.35.

**Watch for.** Never adapt while someone is reading a poster or an event card. It must not slow down access to content.

#### 18. Global illumination (GI) and baked lightmaps

**Status:** add baked light to the courtyard. **Tiers:** all. **Phase:** 3.

**What it is.** Light bouncing between surfaces, which fills shadows with soft colour. Real-time GI is too heavy for this page. A lightmap stores the result in a texture.

**In the loop.** The courtyard shows 20 lanterns along the walk, but only two real lights stand in for them, and those **move along with the visitor**. Pools of light slide across the stone. Once the walk is smooth, that will be the next thing people notice.

**Build.**

- Write `scripts/bake-estate-light.mjs`. For each floor and wall point, add up the light from every fixed lantern and the moon, with distance, angle and simple blocking by pillars, plus one soft bounce. Save small WebP files.
- Load them as `lightMap` on a `uv1` channel. Tint instanced pillars through instance colour.
- Then remove the two travelling lights. Keep one real light at each door, where things move.
- Bake the hall's end wall and nearby floor twice, door shut and door open, and blend them with `loop.backDoor`. Cold light then really spreads into the hall as the door opens.

**Start with.** Floor 512×1024, walls 1024×256, under 250 KB in total.

**Watch for.** Use the geometry constants from one shared file, so the bake can't drift away from the scene. Don't count the same lamp twice, once baked and once live.

#### 19. Light cookies (gobos)

**Status:** add. **Tiers:** High and Balanced, one on phones. **Phase:** 3.

**What it is.** A pattern placed in front of a light, so it throws a shaped shadow: window tracery, bars, leaves.

**In the loop.** Moonlight through gothic tracery on wet stone says "Arkham" faster than any sign. On the hall side, the shadow of the door's frame sweeps across the floor as it opens.

**Build.**

- Project the pattern as a soft additive plane on the floor, distorted to match the light's direction. That costs one draw call and no new light.
- Multiply it by the cloud value from effect 12, so patches fade as clouds cover the moon.
- For the door, draw the moving edge from the door angle in the same shader as the light blade (8).

**Start with.** Three moon patches between arches, opacity .18, edges softening with distance.

**Watch for.** `SpotLight.map` can do this, but adding a spot light recompiles every lit material in the scene. Keep patches off text areas.

### F. Lens

#### 17. Colour grading and LUTs

**Status:** add. **Tiers:** base grade on all, place grade on High and Balanced. **Phase:** 5.

**What it is.** A final colour decision for the whole picture. A lookup table (LUT) maps every colour to a new one, like a film stock.

**In the loop.** Each place gets its own look, and the change happens in the doorway, in step with the walk.

**Build in two layers.**

- **Base grade**, everywhere: part of the shared tone mapping (15). Slight contrast and slightly cool shadows, identical in both renderers.
- **Place grade**, in the lens pass: three small 16³ LUTs, blended by the director.

| Place | Look |
| --- | --- |
| Front | Warm highlights, violet shadows |
| Hall | Amber light, slightly green shadows |
| Courtyard | Cold blue, with lamp amber left intact |

**Start with.** Place grade at 35% strength.

**Watch for.** The lens pass also touches posters. Fade the place grade to 0 during the poster tour and check that the Hackathon poster's purple shifts by less than 4 of 255. During the exit, both sides of the doorway must use the **same** blended grade, or the opening looks like a coloured pane.

#### 23. Bloom (`UnrealBloomPass`)

**Status:** there as a custom version. Extend to the courtyard. Do not swap in `UnrealBloomPass`. **Tiers:** High, lower strength on Balanced. Phones use glow sprites. **Phase:** 5.

**What it is.** Bright things spill a soft halo, as they do in a camera or a tired eye.

**In the loop.** A lantern's halo that spills over the door frame sells the depth between the two rooms. The first crack of the far door should glow.

**Build.**

- `UnrealBloomPass` filled the doorway completely in testing (alpha 0 became 255). `bloom.ts` already solves this by adding colour and never touching alpha.
- Create a second instance for the courtyard: lanterns, lit windows, the moon and the light around the far door.
- Raise strength briefly with the door crack.

**Start with.** Courtyard strength .35, next to the hall's .42. Door pulse × 1.25.

**Watch for.** Rain, wet highlights and poster whites must not bloom. Turn off the matching glow sprites while bloom is on, or halos double.

#### 24. Chromatic aberration and vignette

**Status:** the vignette is there and causes R3. Rebuild it. Add aberration. **Tiers:** vignette on all, aberration on High. **Phase:** vignette in 1, aberration in 5.

**What it is.** Chromatic aberration separates red and blue slightly toward the edges, like a cheap lens. A vignette darkens the corners and pulls the eye to the centre.

**In the loop.** Aberration is a brief jolt as the visitor crosses a threshold. The vignette tightens around the door to guide the eye, then opens up outside.

**Build.**

- One vignette, controlled by the director, across every phase. Use a CSS layer on Low and the lens pass elsewhere. Remove the separate hall and courtyard gradients, or match them exactly.
- Aberration: shift red and blue along the direction from the centre, growing with the square of the distance. Strength follows a smooth pulse around the crossing.

**Start with.** Vignette .35 in rest, .5 at the door. Aberration 0 in rest, peaking at 2 CSS pixels in the corners between `exit` .8 and .95.

**Watch for.** At the edge of a doorway, shifted samples could pull colour into the hole. The early return in 5.2 prevents it. No aberration at any time a poster can be read.

#### 25. Depth of field (`BokehPass`)

**Status:** add as a focus pull. Do not use `BokehPass`. **Tiers:** High. **Phase:** 5.

**What it is.** Only one distance is sharp, and the rest softens, as with a wide camera lens.

**In the loop.** As the back door opens, the hall around it softens and the courtyard stays sharp. Attention goes through the doorway without any text or arrow.

**Build.**

- `BokehPass` writes alpha 1 everywhere, which turned the doorway black in testing. It also needs the composer.
- In the lens pass, project the door frame to the screen and blur by distance from that rectangle. That needs no depth image, and the doorway itself is the other canvas, so it stays sharp automatically.
- Use 13 samples in a disc.

**Start with.** Blur 0 before `exit` .2, up to 5 CSS pixels at .7, back to 0 at .9. Mirror it for the far door.

**Watch for.** The door frame and the leaf next to the opening stay sharp. No blur during the poster tour, and never on page text.

#### 26. Film grain

**Status:** add. **Tiers:** High and Balanced. **Phase:** 5.

**What it is.** Fine noise over the picture. It adds texture and hides banding in dark gradients.

**In the loop.** The night sky, fog and vignette are all slow, dark gradients, which is where banding shows. The same grain on both canvases also makes them feel like one shot.

**Build.**

- The last step of the lens pass, in display colours, slightly stronger in shadows.
- Size it in CSS pixels and use the **same seed and scale** in both renderers.
- Change the pattern at 12 times per second, and only on frames that are drawn anyway.

**Start with.** 1.5% strength.

**Watch for.** Skip pixels with alpha 0. If the grain differs between the canvases, the doorway gets a visible outline. Grain must never cause redraws by itself.

#### 27. Anti-aliasing (TAA, FXAA, MSAA)

**Status:** MSAA is on in the hall on desktop and off in the courtyard. Match them. **Tiers:** see table. **Phase:** 2.

**What it is.** Smoothing jagged edges. MSAA samples geometry edges several times. FXAA blurs edges in the finished picture. TAA combines several frames.

**In the loop.** Through the back door, smooth hall edges meet jagged courtyard edges. Thin iron bars and arches flicker while walking.

**Build.**

| Tier | Method |
| --- | --- |
| High, Balanced | MSAA: `antialias: true` in **both** renderers |
| Low | None at the current pixel ratio. Try FXAA only if a lens pass is ever added there |

- Use `alphaToCoverage` for cutouts only in contexts with MSAA. Check that leaf edges don't let the page background through.
- Don't use TAA. It blends old frames, so a moving camera leaves ghosts, most visibly at the doorway edge. `TAARenderPass` only accumulates while the camera is still, and it needs the composer.

**Watch for.** `antialias` is fixed when a context is created, so decide it from the starting tier. Bloom and mirror targets need their own sample setting.

#### 28. Post-processing pipeline (`EffectComposer` and `OutputPass`)

**Status:** replaced by the pipeline in 5.2. **Tiers:** all. **Phase:** 2 for the structure, 5 for its contents.

**What it is.** The chain of full-screen steps after the scene is drawn. In three.js that is normally `EffectComposer` with `RenderPass`, effect passes and `OutputPass`.

**In the loop.** The order of these steps decides whether the doorways survive. Section 5.1 shows that the standard chain breaks them or changes poster colours.

**Build.** Implement 5.2 exactly: direct render, added bloom, optional lens pass. One combined shader instead of six passes also means one copy and one draw.

**Start with.** An empty lens pass that returns the input unchanged. Prove it is pixel-identical before adding anything to it.

**Watch for.** Save and restore `autoClear`, the render target and the viewport. Bloom must finish before the copy. Recreate the copy texture on resize and context restore.

### G. Speed

#### 21. Distance-based LOD and occlusion culling

**Status:** partly there (the exterior is hidden past `progress` .73). Extend. **Tiers:** all. **Phase:** 2.

**What it is.** Level of detail swaps far objects for simpler ones. Occlusion culling skips what is hidden behind something else.

**In the loop.** During Transition 2 both worlds draw at once. The front takes 639 to 796 draw calls, and that is the moment a stutter is most visible.

**Build.**

- **Cull by room, not by query.** The building is a chain of closed rooms, so the director already knows what can be seen. Keep a visible set for front, hall, each wing and courtyard.
- During the exit walk, hide the exterior, both wings and the front half of the hall.
- **LOD for the exterior:** full trees and houses within 45 m, merged simple versions beyond that, flat cutouts beyond 90 m. Use the `hysteresis` argument of `LOD.addLevel`, so objects don't flip back and forth.
- During the passage, draw the front once while settling, then only when something in the visible opening moves.

**Start with.** Front under 300 draw calls and 150,000 triangles.

**Watch for.** Change detail levels only while a door is shut or the object is off screen. Hidden objects must still be hidden from the shadow and mirror passes.

#### 22. Instancing (`InstancedMesh`)

**Status:** there in the hall and courtyard. Extend to the exterior. **Tiers:** all. **Phase:** 2.

**What it is.** Drawing many copies of one mesh in a single call.

**In the loop.** It pays for everything else. Each new effect needs room in the frame, and the exterior is where that room is.

**Build.**

- Count draw calls by material at the front and start with the largest groups: windows, fences, house parts, tree limbs.
- Use `InstancedMesh` for equal shapes. Consider `BatchedMesh` for different shapes that share a material.
- Group by area. One batch for the whole site can never be culled.

**Watch for.** Batching creates new objects, so layers, `renderOrder` and shadow flags must be set again afterwards. Call `computeBoundingSphere()` or batches disappear at the screen edge. Anything that moves, such as doors, gates and clock hands, stays out of batches.

---

## 8. Effects on the transition timelines

Use this as the single reference when tuning. All curves are smooth and have no steps.

**Transition 1, driven by `exit` and reversible**

| Effect | 0 | .34 | .6 | .8 | .95 | 1, then +1 screen |
| --- | --- | --- | --- | --- | --- | --- |
| Back door | Shut | Latch | Half open | Fully open | Out of frame | |
| Cold light blade | 0 | Thin line | Half width | Full | Behind you | |
| Gust and lantern gutter | 0 | Starts | Peak | Fading | 0 | |
| Focus pull | 0 | 1 px | 5 px | 3 px | 0 | 0 |
| Aberration | 0 | 0 | 0 | Rising | Peak, falling | 0 |
| Vignette | .35 | .4 | .5 | .5 | .42 | .35 |
| Grade | Hall | Hall | 25% courtyard | 60% | 90% | Courtyard |
| Exposure factor | 1 | 1 | .95 | .85 | .8 | 1.2, then 1 |
| Rain seen | 0 | Through the crack | Through the door | Close | Around you | Full |
| Courtyard fog | From the door plane | | | | | Blends to full |

**Transition 2, driven by `passage` once the front is ready**

| Effect | Cover and settle | 0 to .14 | .14 to .72 | .72 to 1 |
| --- | --- | --- | --- | --- |
| Far door | Shut | Crack of light | Opens | Open |
| Storm | Falls to 0 | 0 | 0 | 0 |
| Warm blade and haze | 0 | Thin line | Widens | Thins to 0 |
| Courtyard sky | Already sunset | Sunset | Sunset | Out of view |
| Focus pull | 0 | 2 px | 4 px | 0 |
| Aberration | 0 | 0 | 0 | Small peak at .85, then 0 |
| Grade | Courtyard | Courtyard | Blends to front | Front |

At the last frame every lens value is 0. The front must look exactly as it does on a first visit.

---

## 9. Proof

### 9.1 Loop tests

Add `tests/loop.spec.ts` and a desktop Chromium project, because the current Playwright config only has phones. Expose a dev-only `window.__loop` with the director's values and both cameras.

| Test | Passes when |
| --- | --- |
| Doorway brightness | Stepping `exit` by .01, the mean brightness of the centre never changes by more than 12 of 255 between steps |
| Edge brightness | Same test on the top and bottom strips, limit 6 of 255 |
| Hole stays open | On the hall canvas at `exit` .6, .7 and .8, the centre of the doorway has alpha 0 with all effects on, and reads 0, 0, 0, 0 with bloom and light blades off |
| Shared lens | At `exit` .5, .8 and 1, both cameras have the same field of view and the same offset from their door |
| No freeze | The courtyard camera moves on every scroll step from `exit` 1 to one screen later |
| Reverse | Scrolling back from `exit` 1 to 0 gives the same camera positions within 2 cm |
| Side rooms | Leaving from the Archive and from Sponsors, the camera never crosses a wall |
| Front ready | The far door angle is 0 until `settleFront()` has resolved, with the processor slowed 6 times |
| Lock | Wheel, touch and keys cannot move the page between Cover and Release |
| Intent | A single long trackpad gesture into the bottom does not start Transition 2. A second, separate gesture does |
| Second lap | On laps 2 and 3, the courtyard starts at its entrance |
| Header | No link is active at the front after a lap |
| Interruptions | Resizing, hiding the tab and losing the WebGL context during each transition all end in a usable page |
| Clean run | Three laps without console errors, and with no growth in textures, geometries or programs after lap 1 |

### 9.2 Effect tests

- Compare five fixed views per stage, each effect on and off, on desktop and phone sizes.
- Re-run "Hole stays open" and the poster colour check after every effect.
- Record draw calls, triangles and frame time per tier. Report the numbers, including bad ones.

### 9.3 By hand

Real iPhone and Android phone, a laptop with integrated graphics, Safari, Firefox and a 120 Hz screen. Scroll slowly, quickly and back. Use the keyboard only. Turn on reduced motion. I will do these. List exactly what you could not check.

### 9.4 Every phase

Run `npm run lint`, `npm run build` and `npm run test:e2e`. Report failures honestly, including ones that existed before you started.

---

## 10. Do not

- Use `EffectComposer`, `OutputPass`, `UnrealBloomPass`, `BokehPass`, `SSRPass`, `GTAOPass` or `TAARenderPass` on the main picture.
- Start a second Lenis instance, animation loop or independent timer.
- Open a door because time has passed. Open it because the other side is ready.
- Change `.hall-exit-walk` height, `.estate-world { top: -200svh }` or the parent-swap rule separately. They are one mechanism.
- Hide a canvas, vignette or light in one step while it is visible.
- Blur, tint or cover event text, posters, buttons or the schedule.
- Add real-time lights, or change the number of lights while running.
- Add dependencies, or download textures or models. Generate them, or use files already in the repo.
- Make the loop run backwards from the top. Scrolling up at the front stays normal, because phones use that gesture to refresh.

## 11. Report after each phase

1. What changed, by fault or effect number.
2. Before and after captures, including a short recording of each transition.
3. The test table with results.
4. Draw calls, triangles and frame times per tier, and the machine used.
5. What you could not verify, and anything in this prompt that turned out to be wrong.
