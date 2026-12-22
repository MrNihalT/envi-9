# Mad Shot ("Joker's Last Laugh")

## Endless survival

Open `/mad-shot` or `/mad-shot/`. Survive as many waves as possible with three lives. Losing all lives or exhausting all ammunition ends the run. The first six waves introduce the cast. Later waves mix police units, increase their numbers and shorten attack timings up to configurable limits. The six street models cycle while the wave counter continues.

Everyone enters through a side alley. Civilians who escape return without costing a life. Starting in wave three, officers rotate between three rear positions and two forward positions. They spread out to attack from different angles. Watch for a left or right flank warning and move if an officer can shoot past the edge of your cover.

Police keep firing at occupied cover. Each hit leaves visible splinters, chips or cracks and removes one segment from the Cover button. Crates absorb four hits, dumpsters five, barriers six and vehicles seven. When the last segment disappears, move to another position. Fresh cover appears on the next street.

Shoot the tall police cover to flush officers out. Each post has six durability points. Three revolver shots, two shotgun blasts or two full Jester bursts will break it. Officers abandon their attack and run to the next free post. If none is available, they fight in the open.

The Jester Burst's **Wild Chain** activates on the first hit of each burst. It interrupts an attack and arcs to up to two more exposed targets along clear lines of sight.

| Action | Keyboard or mouse | Touch |
| --- | --- | --- |
| Aim and fire | Mouse and click, or arrows and F | Tap, or drag then Fire |
| Move one position | A/D, or S/W | Left or right side of stick |
| Toggle cover | Space or E, hold Ctrl for temporary cover | Cover |
| Peek in cover | Hold A/D | Hold left or right |
| Sprint between positions | Shift + A/D | Upper corners of stick |
| Switch weapon | Q, right click or 1–3 | Weapon panel |
| Reload | R | Reload |
| Pause or resume | P or Escape | Pause or Resume |

Firing from cover exposes the player briefly. Each wave refills magazines and adds capped reserves. Every fifth consecutive hit earns reserve ammo when space is available. The shotgun earns shells every tenth hit. Best score and mute still use the existing local storage keys.

Survival tuning lives in `src/envi9/game/config.ts`. The rack and reload timing live in `arsenal.ts`. The engine advances one simulation clock, including enemy states, cover and swept projectile collisions. The street blocks in `world.ts` use separate collision meshes. React receives changed HUD snapshots.

Development builds expose `window.__jokerGame`. Use `debug()` for the current wave, ammo, target coordinates, hits and blocked shots. `debugAdvance(ms)` steps the simulation. `aimAt(x,y)` takes normalized coordinates. Use `stats()` for render counts and CPU timing. Run `npx playwright test tests/mad-shot.spec.ts` with WebGL available.

## Historical reference for the retired 60-second game

Everything below describes the earlier version, including its rules, hooks and limitations.

- **Route:** `/mad-shot` (also `/mad-shot/`). It has no link or navigation entry on the festival site.
- **Browser tab title:** "Mad Shot · ENVI 9" (restored when the page unmounts).
- **In-game title:** "Joker's Last Laugh".
- **Code:** `src/envi9/game/` (listed in [Files](#files)).

---

## Contents

1. [How it loads](#how-it-loads)
2. [Rules of a round](#rules-of-a-round)
3. [Goons](#goons)
4. [Spawning and difficulty](#spawning-and-difficulty)
5. [Weapons and shooting](#weapons-and-shooting)
6. [Scoring](#scoring)
7. [Controls](#controls)
8. [Screens and HUD](#screens-and-hud)
9. [Feedback effects and quips](#feedback-effects-and-quips)
10. [Sound](#sound)
11. [Camera and screen shapes](#camera-and-screen-shapes)
12. [The street](#the-street)
13. [The characters](#the-characters)
14. [Animation](#animation)
15. [Rendering and performance](#rendering-and-performance)
16. [Accessibility and reduced motion](#accessibility-and-reduced-motion)
17. [Pausing, focus and leaving](#pausing-focus-and-leaving)
18. [Stored data](#stored-data)
19. [Developer test hooks](#developer-test-hooks)
20. [Files](#files)
21. [Known gaps](#known-gaps)

---

## How it loads

1. `src/App.tsx` matches `location.pathname` against `/^\/mad-shot\/?$/`. On a match it renders only the game,
   wrapped in Motion's `MotionConfig reducedMotion="user"`. While the route chunk loads, a plain
   full-height `#150c22` block is shown.
2. `MadShotPage.tsx` lazy-loads `MadShotGame`. Before resolving, it waits for the three fonts used to paint
   the 3D signs (`48px Bangers`, `700 16px 'Comic Neue'`, `700 16px 'Space Mono'`), capped at 1.5 s. While
   waiting it shows a full-screen card reading **"Shuffling the deck…"** (ink `#151515` background, paper
   `#F7F4ED` text, italic 800 Barlow, uppercase).
3. While mounted, `MadShotPage` sets `overflow: hidden` and `overscroll-behavior: none` on `<html>` (no
   pull-to-refresh or scroll chaining while aiming) and restores both on unmount.
4. `MadShotGame` imports its fonts from `@fontsource` (Bangers 400, Comic Neue 400 and 700, Space Mono 700)
   and its stylesheet `mad-shot.css`, then creates the engine with `createJokerGame()`.
5. If WebGL cannot start (disabled, blocked or unsupported), the engine throws and the game shows the
   **"No stage tonight."** card instead (see [Screens](#screens-and-hud)).
6. Hosting: `vercel.json` rewrites every unmatched path to `/index.html`, so `/mad-shot` loads the festival
   bundle, which then routes to the game. Three.js and the game code are only downloaded on this route.

---

## Rules of a round

All values come from `GAME_CONFIG` in `config.ts`.

| Rule | Value |
| --- | --- |
| Round length | 60 s (`roundDuration: 60_000`) |
| Lives | 3 (`startingLives`) |
| First goon | 0.9 s after Start |
| Difficulty steps | every 10 s (`difficultyIncreaseInterval`); levels 0–5, shown as **Wave 1–6** |
| Timer warning | last 10 s (`timerWarning`) |

- **Losing a life:** only when a goon finishes ducking away without being hit ("escapes"). Missed shots
  never cost lives.
- **Lose:** lives reach 0 → kicker "Out of lives", heading "Tough crowd.".
- **Win:** the timer reaches 0 with lives left → kicker "Curtain call", heading "HAHAHA!".
- **End of round ("ending" phase):** every goon still emerging or exposed is sent into its retreat with no
  more hops. Goons ducking away after the final bell are **not** penalised. After 1.7 s the results screen
  appears.
- **Start quip:** "Showtime! HAHAHA!".

### Game phases

`title` → `playing` ⇄ `paused` → `ending` → `over` (then Play again returns to `playing`).

- Gameplay time (`clock`) runs only in `playing` and `ending`.
- Visual time (`vt`) runs in every phase except `paused`, so nothing jumps on resume.

---

## Goons

Three kinds, defined in `ENEMY_TYPES`:

| Kind | Label | Points | Exposure × | Spawn weight | Appears from | Hops |
| --- | --- | --- | --- | --- | --- | --- |
| `lookout` | Lookout | 100 | 1.00 | 6 | level 0 (Wave 1) | 0 |
| `sneaky` | Sneaky One | 200 | 0.62 | 3 | level 1 (Wave 2) | 1 |
| `showoff` | Show-off | 300 | 1.25 | 1.4 | level 2 (Wave 3) | 0 |

- **Hops:** the Sneaky One, instead of escaping, ducks and reappears once at a different free spawn point.
  If no other point is free at that moment, it escapes and costs a life.
- **Pool:** 9 goon rigs are built up front (3 of each kind) and reused.
- **Choosing a goon:** a kind is chosen by weight among unlocked kinds, then a hidden rig of that kind is
  used. If none of that kind is hidden, any hidden rig is used, so the goon that appears can be a different
  kind from the one rolled.

### Life cycle of a goon

| State | Duration | What happens |
| --- | --- | --- |
| `hidden` | until spawned | Not in the scene |
| `emerging` | 220 ms (`emergeDuration`) | Rises or slides out of cover; plays "emerge" |
| `exposed` | its exposure time (see below) | Shootable. A red **!** badge appears in the last third |
| `retreating` | 200 ms (`retreatDuration`) | Ducks away; plays "retreat". At the end: hop, or escape |
| `hit` | 420 ms | Knocked down after a hit |
| `cooldown` | 500 ms | Then back to `hidden` |

**Hitbox:** only the visible head and upper torso. It is an invisible box 0.82 wide × 1.08 tall × 0.7 deep,
centred 2.04 units up the body. It is raycast but never drawn.

### Exposure time

```
base     = max(650, 1700 − level × 170)            // ms
jitter   = level ≥ 2 ? random 0.8–1.2 : 1
exposure = max(650 × (sneaky ? 0.9 : 1), base × kind multiplier × jitter)
```

| Level (Wave) | Base | Lookout | Sneaky One | Show-off |
| --- | --- | --- | --- | --- |
| 0 (1) | 1700 | 1700 | 1054 | 2125 |
| 1 (2) | 1530 | 1530 | 949 | 1913 |
| 2 (3) | 1360 | 1360 ±20 % | 843 ±20 % | 1700 ±20 % |
| 3 (4) | 1190 | 1190 ±20 % | 738 ±20 % | 1488 ±20 % |
| 4 (5) | 1020 | 1020 ±20 % | 632 ±20 % | 1275 ±20 % |
| 5 (6) | 850 | 850 ±20 % | 585 min | 1063 ±20 % |

The per-kind values are the base before jitter. Floors are 650 ms, or 585 ms for the Sneaky One.

---

## Spawning and difficulty

### Spawn timing

- After each attempt, the next attempt is scheduled `random(850–1650 ms) × (1 − level × 0.09)` later. At
  level 5 that is about 467–907 ms.
- An attempt does nothing if the active-goon limit is reached or no spawn point is free; the next attempt
  is still scheduled.

**Active-goon limit** (goons not hidden and not in cooldown):

| Level | Max at once |
| --- | --- |
| 0–1 | 1 |
| 2–3 | 2 |
| 4–5 | 3 |

### Spawn points

Data-driven in `SPAWNS`; harder levels unlock more. Each is tied to a car and an entry mode:

| Spawn | Car | Mode | Unlocks at level |
| --- | --- | --- | --- |
| `car_01_roof` | 1 (sedan) | rise | 0 |
| `car_02_roof` | 2 (coupe) | rise | 0 |
| `car_03_roof` | 3 (hatch) | rise | 0 |
| `car_04_roof` | 4 (van) | rise | 1 |
| `car_01_right` | 1 | right side peek | 1 |
| `car_02_left` | 2 | left side peek | 2 |
| `car_03_left` | 3 | left side peek | 2 |
| `car_04_left` | 4 | left side peek | 3 |
| `car_02_right` | 2 | right side peek | 3 |

- **Rise:** the goon starts fully below the roofline (1.35 units below) and rises to 0.42 above, 1.35
  behind the car. The `along` value places it along the roof.
- **Side peeks:** the goon starts behind the car's end and leans out 0.6 past it, tilted 0.32 rad away
  from the car.

**Fairness rules** when picking a point:

- **Unlocked and free:** the point must be unlocked, not in use, and not resting. Each point rests 700 ms
  after use (`spawnCooldown`).
- **Not the same point:** a hopping Sneaky One never reuses the point it just left.
- **One per car:** two goons are never on the same car at once, unless every free point is on an occupied
  car.
- **Always hittable:** on every resize, each point is checked from the current camera. If both the exposed
  chest and a point 0.3 higher would be hidden behind another car, the point is disabled for that screen
  shape, so no screen shape can produce unhittable goons. In development, disabled points are logged.

---

## Weapons and shooting

The Joker has two guns.

### Pistol (toy revolver)

- **Fire rate:** at most one shot every 140 ms; there's no ammunition.
- **Hit test:** a ray from the camera through the reticle. The first thing it touches counts: a car body,
  a car cabin, or an exposed goon's hitbox. Cars block shots at goons behind them.
- **Perfect shot:** the hit lands inside the inner 34 % of the hitbox on both axes (`perfectZone`).
- **Flag:** a toy "BANG!" flag pops out of the barrel on every pistol shot (420 ms).

### Shotgun

From `SHOTGUN` in `config.ts`:

| Property | Value |
| --- | --- |
| Shells | 6 per round |
| Refill | 1 shell every 30 s of play while below 6 |
| Pump time | 650 ms between blasts |
| Spread | goons whose centre is within 3 world units of the aim line |
| Max kills per blast | 3, nearest the aim line first |
| Multi-kill bonus | +150 for each goon after the first in one blast |

- **Visibility:** a goon in the spread is hit only if its chest or head is visible, meaning a shot aimed
  there would reach it rather than a car.
- **Refill timer:** it starts when the first shell is spent, and gives a "reload" sound and the quip
  "Fresh shell! N in the shotgun." at each refill.
- **Empty gun:** when the last shell is fired, the Joker switches back to the pistol with the quip "Out of
  shells! Back to the classics.". Trying to select or fire an empty shotgun plays the "empty" click.
- **Switching:** plays "reload" during play and swaps which gun model is shown.
- **Perfect shots:** don't apply to the shotgun.

### Touch reach

On touch screens, a tap that lands within 16 px of an exposed goon's hitbox (on screen) is redirected to
that goon's centre, but only if that line of fire isn't blocked by a car. The FIRE button uses the same
reach.

### Reticle "on target"

Every frame during play, the reticle lights only if a shot from there would really hit:

- **Pistol:** the same test as a real shot, including touch reach on touch screens.
- **Shotgun:** at least one goon would be taken down.

The last value is reused between frames, so pointer moves don't flicker it.

### Effects of a shot

- **Muzzle flash:** a comic starburst sprite shown for 55 ms. Its size is 0.7, or 1.25 for the shotgun.
- **Muzzle light:** a warm point light on high and medium quality, intensity 22 (pistol) or 40 (shotgun),
  fading over about 30 ms.
- **Tracers:** green tracer lines from the muzzle, lasting 90 ms. The pistol draws one; a blast draws the
  aim line plus one per goon hit (up to 4 segments).
- **Recoil:** camera shake and a recoil kick that lifts the camera slightly.

---

## Scoring

For every goon taken down:

```
combo += 1
multiplier = combo ≥ 8 ? 4 : combo ≥ 5 ? 3 : combo ≥ 3 ? 2 : 1
gained = points(kind) × multiplier
       + multi-kill bonus (150, shotgun goons after the first)
       + 50 if combo ≥ 2          (comboBonus)
       + 100 if a perfect shot     (perfectBonus, pistol only)
```

- **Combo:** each goon in a shotgun blast adds 1 to the combo.
- **Combo reset:** a shot that hits nothing, or a goon escaping, resets the combo to 0.
- **Combo sound:** the "combo" jingle plays when the multiplier steps up (at 3, 5 and 8).
- **Results statistics:** best combo, targets hit (goons taken down), accuracy, got away (escapes), and
  the stored best score.
- **Accuracy:** landed shots ÷ shots fired. A shotgun blast that takes down several goons counts as one
  landed shot.
- **Number format:** scores are shown with `toLocaleString("en-IN")`.

---

## Controls

### Mouse and keyboard

| Action | Input |
| --- | --- |
| Aim | Move the mouse over the street |
| Fire the selected gun | Left click, **Space** or **F** (holding a key doesn't repeat) |
| Fire the shotgun directly | Right click (the context menu is suppressed) |
| Nudge the aim | Arrow keys: 3.5 % of the screen per press, 1 % with Shift |
| Pistol / shotgun | **1** / **2**; **Q** toggles |
| Pause / resume | **P**, or **Escape** while playing; Escape on the pause card resumes |
| Leave | **Escape** on the title or results screen; the ✕ button; Exit buttons |
| Mute | **M**, or the speaker button |

- **Buttons take priority:** gameplay keys are ignored while a button has focus, so Space activates the
  button instead.
- **Aim limits:** the aim stays within 3–97 % across and 10–93 % down the screen, so it never sits under
  the HUD strip or at the very edge.

### Touch

- **Tap:** a tap that is shorter than 300 ms and moves less than 10 px aims there and fires, with touch
  reach.
- **Drag:** dragging more than 10 px moves the reticle relative to where it was, like a trackpad, at 1.15×
  the finger's movement, so the finger never covers the target. The round **FIRE** button (bottom right)
  then shoots at the reticle; it reads **BLAST** with the shotgun.
- **One finger at a time:** a second finger on the street is ignored.
- **Shotgun button:** the shotgun card above the FIRE button switches guns.
- **Browser gestures:** the canvas has `touch-action: none` and the page has `overscroll-behavior: none`,
  so the browser doesn't scroll or zoom.

---

## Screens and HUD

React owns every screen; the engine only reports state. The root is a `role="dialog"`, `aria-modal="true"`
element labelled "Joker's Last Laugh, a hidden arcade game". It opens with a circular clip-path reveal
(0.5 s).

### Title

- **Kicker:** "A secret from the ENVI archive".
- **Heading:** "**Joker's Last Laugh**", tilted, with a printed bullseye mark.
- **Strap:** "Gotham is having a bad day."
- **Speech:** "HAHAHAHA! Let's see who's brave enough to show their face!"
- **How to play:**
  - Aiming and shooting: desktop text "Move to aim, click to shoot. Keyboard: arrows + Space."; touch text
    "Tap a goon to shoot, or drag to aim and hit FIRE.".
  - "Hit goons before they duck behind the cars. A ! means they're about to run."
  - "Every one that gets away costs a ♥. Streaks multiply your score."
  - Shotgun: Q or right-click on desktop, or the shotgun button on touch; 6 shells, up to 3 goons per
    blast, one shell back every 30 s.
- **Phone tip:** in portrait on a touch screen it adds "Built for portrait. Turn your phone sideways for a
  wider street."
- **Buttons:** **Start game** (focused), sound toggle, **Exit**.
- **Placement:** on screens 960 px or wider, the card sits to the right like a playbill beside the street.
  On short landscape screens it becomes a two-column layout without the speech line.
- **The Joker:** on the title screen he turns round to face the camera, waving.

### HUD (during play, pause and ending)

| Item | Position | Details |
| --- | --- | --- |
| Score | Top left | "Score", the number in Bangers, "Wave N" below |
| Timer | Top centre | Seconds left, rounded up, and "sec". In the last 10 s it turns red, blinks once a second and beeps |
| Lives | Top right | Three hearts; lost ones become outlines |
| Sound | Top right | Speaker icon, `aria-pressed` |
| Pause | Top right | ❚❚ / ▶; disabled outside play and pause |
| Exit | Top right | Red ✕; hidden (but keeps its space) on the pause card, which has its own Exit |
| Shotgun card | Bottom right; above FIRE on touch | "Shotgun" with a **Q** key hint on desktop, 6 shell pips (spent ones dashed), "+1 in Ns" or "Full". Shown pressed and gold while the shotgun is in hand. Disabled when empty and the pistol is in hand |
| Combo badge | Bottom centre | From a combo of 2: "N HIT COMBO" and "×M" (green ×2, gold ×3, red ×4). Pops in when the multiplier changes |
| Edge arrows | Left or right, mid-height | "◀ !" / "! ▶" when an emerging or exposed goon is outside 2–98 % of the screen width |
| FIRE | Bottom right, touch only | 5.6 rem red circle; BLAST (orange) with the shotgun; presses in when held |

- **Phones (620 px wide or less):** the HUD uses two compact rows. Lives sit under the buttons, the timer
  moves down a row, quips move to the top centre, and the FIRE button is smaller.
- **Landscape phones (480 px tall or less):** a slimmer top bar.

### Pause

- **Heading:** "Paused", with "The goons are holding their breath."
- **Buttons:** **Resume** (focused), **Restart**, **Exit**.
- **Screen:** the street is dimmed behind the card.

### Results

- **Heading:** "Curtain call" / "HAHAHA!" for a win, or "Out of lives" / "Tough crowd." for a loss.
- **Score:** the final score, with a red "New best!" tag when it beats the stored best.
- **Statistics:** Best combo, Targets hit, Accuracy, Got away, Your best.
- **Buttons:** **Play again** (focused) and **Exit to ENVI**.

### No WebGL

- **Text:** kicker "Lights out", heading "No stage tonight.", then "This browser can't draw the 3D street
  (WebGL is turned off or unavailable). Try another browser or turn on hardware acceleration."
- **Leaving:** one button, **Exit to ENVI**, which gets focus. Escape also leaves.

### Overlay finish

- **Printed texture:** a Ben-Day dot pattern and vignette sit over the scene (overlay blend, 32 % opacity).
- **Losing a life:** the screen edges flash red for 0.6 s.

---

## Feedback effects and quips

The engine emits short-lived events; React draws them over the canvas. At most 11 effects are on screen,
and each is removed after 750 ms.

| Event | Look |
| --- | --- |
| `burst` | A comic word on an ink starburst: random from BANG!, POW!, HA!, WHAM!, BOOM!, ZAP!, or **BULLSEYE!** for a perfect shot. Larger with a green star for perfect shots, combos of 5+ and multi-kill blasts |
| `popup` | "+points" rising above the goon, with " PERFECT" for a perfect shot |
| `miss` | A white ring expanding where the shot landed (on the car, or at the reticle) |
| `tooSlow` | Red "TOO SLOW!" when a miss comes within 160 ms of a goon starting to duck and within 60 px of it (`closeCallWindow`) |
| `blast` | A gold ring expanding to the shotgun's spread radius |
| `lifeLost` | The red edge flash |
| `quip` | A speech bubble (lower left; top centre on phones) for 1.8 s |

**Quips:**

| When | Lines (one at random) |
| --- | --- |
| Round starts | "Showtime! HAHAHA!" |
| Every 5th consecutive hit | "Now THAT'S comedy!", "Encore! Encore!", "They never learn!", "Peekaboo, I see you!" |
| 4 misses in a row | "Butterfingers...", "The car insurance won't cover that.", "Aim for the funny bone!" |
| A goon escapes | "Hey! Get back here!", "Rude. Very rude.", "One got away..." |
| Two goons in one blast | "Two for the price of one!" |
| Three goons in one blast | "TRIPLE TROUBLE! HAHAHA!" |
| Shell refilled | "Fresh shell! N in the shotgun." |
| Shotgun runs dry | "Out of shells! Back to the classics." |
| Round won | "HAHAHA! What a night!", "Gotham, you've been a lovely audience." |
| Round lost | "Tough crowd.", "Nobody laughs at MY jokes..." |

---

## Sound

All sound is made in `audio.ts` with the Web Audio API. The audio context is created only from a user
gesture (Start), so browsers allow it.

- **Recorded samples:** `gun_shot.mp3` (pistol, about 7.9 KB), `shot_gun.mp3` (shotgun, about 10.4 KB),
  `jesterGun.mp3` (Jester Burst, about 119 KB) and `jokerLaugh.mp3` (the Joker's laugh, about 55 KB, 2.8 s).
  - All four are downloaded as soon as the game opens, while the title screen shows, and decoded once the
    audio context exists, so on Start only the quick decode is left.
  - Each gunshot play varies the pitch (0.94–1.06×) and level (0.85–1.0) so rapid fire doesn't sound looped.
    The laugh plays as recorded.
  - Until a gunshot has decoded, or if it fails, that shot is synthesized instead.
  - A laugh asked for before its recording is ready waits up to 2.5 s for it, then plays. This covers the
    round's opening laugh, which is requested on the Start click. If the recording fails to load, the
    synthesized laugh plays instead.
- **Jester Burst cuts:** `jesterGun.mp3` is 7.6 s of automatic fire (bursts of 14, 6 and 3 shots). The game
  uses only its last three shots and their echo, at 4.10, 4.19 and 4.29 s. Each round of a volley plays one
  of them, chosen by how many rounds the volley has left: the first of three plays the 4.10 s shot (90 ms),
  the second the 4.19 s shot (95 ms), and the last round always plays the 4.29 s shot with its echo (0.55 s).
  A volley cut short by an empty magazine therefore still ends on the echo. Each cut fades its end so it
  never clicks.
- **Synthesized cues:** everything else, built from oscillators and a 0.5 s white-noise buffer.
- **Master volume:** 0.55. Muting ramps it to 0 over about 20 ms.
- **Rate limits:** repeats of the same cue are skipped within: shoot 60 ms, blast 300 ms, empty 200 ms,
  emerge 120 ms, retreat 120 ms, miss 80 ms, warning 400 ms, laugh 2600 ms (so the 2.8 s laugh never
  overlaps itself).

| Cue | When | Sound |
| --- | --- | --- |
| `shoot` | Pistol shot | Sample, or a noise crack plus a falling square tone |
| `incoming` | A police officer fires | The `gun_shot.mp3` sample at 0.82× pitch and 62 % level (enemy fire from up the street) with a soft incoming whoosh; before the sample decodes, a noise whoosh plus a falling sawtooth |
| `blast` | Shotgun shot | Sample, or a longer, lower noise boom |
| `burst` | Jester Burst round | One cut from `jesterGun.mp3` (see above), or a short noise crack plus a falling sawtooth |
| `reload` | Gun switch or shell refill | Two short clicks |
| `empty` | Empty shotgun | One high click |
| `hit` | A goon hit | Rising triangle chirp plus noise |
| `perfect` | Perfect shot or multi-kill | Two rising chimes |
| `miss` | Shot that hit nothing | Low falling thud |
| `emerge` | Goon appears | Rising whoosh |
| `retreat` | Goon ducks | Falling whoosh |
| `combo` | Multiplier steps up | Three-note major arpeggio from 440 Hz |
| `warning` | Each second of the last 10 | 880 Hz beep |
| `lifeLost` | A goon escapes | Falling sawtooth |
| `laugh` | Round start ("Showtime! HAHAHA!") and each street cleared after the first | The `jokerLaugh.mp3` recording; if it fails to load, five synthesized "ha" syllables (sawtooth through two vowel formants, 800 and 1200 Hz), falling in pitch |
| `gameOver` | Round lost | Three descending notes |
| `button` | Start, Exit | Short rising blip |

- **Remembered mute:** the mute choice is stored (see [Stored data](#stored-data)) and applied when the
  game opens.
- **Pausing:** pausing suspends the audio context.
- **Unmuting:** unmuting during play wakes audio that a pause left suspended. This was a fixed bug: before,
  the sound stayed off for the rest of the round.

---

## Camera and screen shapes

The camera is picked per screen shape on every resize (`FRAMES` in `engine.ts`):

| Shape | When | Field of view | Notes |
| --- | --- | --- | --- |
| Landscape | Aspect ≥ 1 and height ≥ 520 px | 46° | Cars in one row. The Joker stands in the street beside the camera at (−1.7, 0, 1.9) |
| Compact | Aspect ≥ 1 and height < 520 px (landscape phones) | 44° | Closer camera so goons stay a usable size. The Joker's head is fixed on screen at (−0.76, −0.42) in normalised coordinates, 7.2 units from the camera, with his feet below the frame |
| Portrait | Aspect < 1 | 60° | Higher camera. Cars in two staggered rows so all four fit without panning. The Joker's feet are placed just below the bottom-left of the screen, so his shoulders and gun arm fill the corner |

- **Distance:** the camera is far enough back to fit each shape's half-width of street (10.6, 9.9 or 5.95
  units), never closer than that shape's minimum distance.
- **Pan:** the camera pans sideways towards the aim point (up to 0.6, 0.45 or 0.18 units), eased.
- **Idle drift:** the camera drifts up and down slightly (±0.04) and lifts with recoil.
- **Shake:** shots shake the camera; shake fades with a 150 ms time constant and recoil kick with 70 ms.

---

## The street

Built once in `world.ts` from procedural geometry and canvas-painted textures (`textures.ts`). A seeded
random generator (seed 7) makes it look the same on every visit.

### Sky, fog and light

- **Sky:** a violet horizon fading to ink.
- **Distant skyline:** silhouettes with lit windows; ignores fog.
- **Moon:** a glowing disc with a large soft halo.
- **Fog:** colour `#1d1030`, from 17 to 50 units.
- **Reflections:** a tiny baked "neon night" environment map (violet sky, a green sign, a purple sign, a
  warm lamp, a pale moon) lights the reflections on cars, glass and puddles.

**Lights:**

| Light | Colour | Strength | Notes |
| --- | --- | --- | --- |
| Hemisphere | Violet / near-black | 0.95 | Flashes with lightning |
| Moonlight | Lavender | 1.7 | Directional; casts shadows on high quality only |
| Backlight | Purple | 1.3 | Directional, from the far side; rims goons and car roofs |
| Neon | Green | 16 | At the HA·HA·HA sign |
| Street lamp | Warm | 34 | Point light |
| Rim on the Joker | Purple | 16 | So he reads against the dark street |

### Ground

- **Asphalt:** a 60 × 60 plane of wet asphalt, with colour and roughness maps tiled 6 × 6 (aggregate,
  repair patches, cracks, oil).
- **Puddles:** four glossy, highly reflective puddles.
- **Markings:** worn dashed lane markings.
- **Pavements:** concrete slabs on both sides, with kerbs.
- **Fittings:** a cast-iron manhole cover and a drain grate.

### Buildings (far side)

- **Facades:** six buildings using three styles: red-brown brick lit amber and violet, grey-violet brick
  lit green and amber, and concrete panels lit purple, white and amber. Each covers 6 × 12 units with four
  columns of windows on six floors, sills, lintels and grime streaks. A separate glow map lights only the
  lit windows.
- **Roofs:** a cornice and parapet on every building. Every second building also has a rooftop water
  tank.
- **Street level:** four riveted steel doors with rust runs and a spray-painted grin, each with an awning,
  and one corrugated shop shutter.
- **Alley:** a dark alley with a distant toxic-green glow.
- **Fire escapes:** at three positions (3, 4 and 2 levels), with platforms, rails, posts and ladders.
- **Pipes and cable:** three drainpipes and a sagging overhead cable.

### Neon signs

- **"HA·HA·HA":** green, upper left.
- **"OPEN 24H":** lavender, over the shutter.
- **Construction:** each is a glowing tube face on an iron backing board, with an additive halo and a
  smeared reflection streak on the wet road.
- **Flicker:** the HA·HA·HA sign flickers now and then.

### Street lamps

- **Two gooseneck lamps:** each has a bulb, a warm glow pool on the pavement, a reflection streak on the
  road and, except on low quality, a faint light cone.
- **The failing lamp:** the lamp at x 4.2 flickers every 4–11 s for 0.16–0.54 s. The other lamp stays
  steady.

### Props on the far pavement

- **Dumpster:** green, with a lid.
- **Rubbish:** four glossy black bin bags.
- **Fire hydrant:** red.
- **Crates:** two stacked.
- **Oil drum:** glowing embers and a fire glow, without a real light.

### The four cars

Each car is real cover with its own spawn points. Each has a side profile with wheel arches extruded
across its width, a glass cabin, a roof panel and pillars, tyres with five-spoke hubcaps, dark wheel
wells, bumpers (chrome on some), head, tail and amber lights, a mirror and a soft contact shadow.

The paint is painted per car: sheen, grain, door seams and handles, scratches (more with wear), rust
around the arches and low on the body (more with rust), and road grime. The roughness map matches.

| Car | Style | Length | Colour | Finish | Extras | Landscape position | Portrait position |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Sedan | 3.9 | Olive green `#3c5a33` | Gloss .55, wear .5, rust .15 | Chrome bumpers | (−8.4, −10.2), turned 0.08 | (−3.4, −7.7) |
| 2 | Coupe | 4.2 | Purple `#4b1a7a` | Gloss .8, wear .25, no rust | Chrome; green "HA HA" graffiti and neon stripe | (−2.8, −10.8), −0.04 | (−3, −12.6) |
| 3 | Hatch | 3.8 | Red `#8a2a28` | Gloss .3, wear .75, rust .45 | Plastic bumpers | (2.8, −10.3), 0.06 | (3.25, −12.3) |
| 4 | Van | 4.1 | Grey `#5e6168` | Gloss .12, wear .6, rust .7 | Plastic bumpers; grey primer door; extra pillar | (8.4, −10.9), −0.08 | (3.45, −7.9) |

**Cover for shots:** for hit tests, each car also has two invisible, simplified colliders (body and
cabin, without bevels or fine curves), so the per-frame aim checks stay cheap.

### Ambient life

Ambient animation stops under reduced motion.

- **Sign flicker:** the HA·HA·HA sign dims briefly and its halo dims with it.
- **Failing lamp:** the street lamp flickers, dimming its light, bulb and glow pool.
- **Lightning:** first at 9 s, then every 14–30 s. It strobes the hemisphere light and the skyline.
- **Dust:** 160, 70 or 24 particles (by quality) slowly turn and bob.

---

## The characters

The characters are sculpted and hand-painted (`characters.ts` and `painterly/`). They replaced the
original primitive figures at the same heights and on the same rig, so hitboxes, spawns and aiming are
unchanged.

### Painted look (`painterly/`)

- **Painted textures** (`brush.ts`): drawn once with seeded randomness, so they're the same on every visit.
  - Cloth: colour-blocked base, a loosely brushed pattern (pinstripe, checker, herringbone, knit or
    diamond), folds with lit ridges, seams, grime and paper tooth.
  - Skin: warm and cool mottling, blush, cool eye sockets, a shaded jaw, and optional stubble or clown
    paint.
  - Hair: long strokes from dark roots to lit tips.
- **Material** (`material.ts`): extends `MeshToonMaterial` with a soft 5-step ramp and three additions in
  the same shader:
  - **Brush-mark shadow edges:** a brush texture breaks the light/shadow edge into brush marks.
  - **Tinted shadows:** shadows drift towards a violet tint (`#c4b4ff`) instead of grey.
  - **Neon rim:** a soft lavender rim (`#c99cff`, strength 0.3; 0.22 on low quality), broken by bristle
    streaks.

  All painted materials share one compiled program (`envi9-painterly-1`).
- **Ink outline:** each part's own geometry, pushed out along its normals and drawn back-faced.
  - The push varies with a cheap positional noise, so the line swells and thins like a brush pen.
  - Width is 0.028, or 0.034 on low quality.
  - A finer line (0.42× the width) is used for lids, brows, lips and small details.
  - Shared program `envi9-ink-1`.
- **Shared paint for small parts:** shoes, buttons, eyes and gun parts carry their colour in the geometry
  and share one vertex-coloured material, so a whole joint draws in one call.
- **Sculpting** (`sculpt.ts`): heads with jaw, chin, cheekbones, brow ridge and eye sockets; bodies lofted
  through cross-section rings (chests, shoulder blades, knees, elbows); hands with curled two-jointed
  fingers and a thumb; pointed shoes; noses; ears; locks of hair; cut cloth panels.
- **Texture sizes:** 512 px (256 on low quality).
- **Shared with Lockdown:** the same painterly kit is used by the Lockdown game.

### Goons

**All three kinds share:**

- **Face:** set eyes (white, iris, pupil and a catch-light), upper lids that squint and blink, brows, a
  nose, ears and a mouth.
- **Body:** sculpted legs and shoes, a neck, and hanging arms with bent forearms and relaxed hands. The
  Show-off's arms are different.

| Kind | Look |
| --- | --- |
| Lookout | Belted herringbone trench coat with collar up, lapels, buttons, shirt and dark red tie, brass buckle; binoculars on a strap; stubbled skin; tweed flat cap pulled low, sideburns, short hair; hooked nose; small frown |
| Sneaky One | Charcoal knit hoodie with the hood up, kangaroo pocket and drawstrings; red diamond-pattern bandana over the lower face (no nose or mouth shown); a fringe of hair under the hood; green eyes |
| Show-off | Loud gold-and-purple checked jacket, open over a white shirt; red bow tie and pocket square; black top hat with a red band; moustache; big toothy grin; blue eyes; both white-gloved arms raised to wave |

- **Head shapes:** each kind has a slightly different jaw, chin, cheek and width, plus a small random
  left/right difference.
- **Hit flash:** an unlit white shell flashes for a few frames when struck.
- **Warning badge:** a white circle with a red **!** floats above the head in the last third of the
  exposure window, so the warning never relies on colour alone.

### The Joker

- **Build:** tall and gaunt, seen from behind over the shoulder, at 0.92 scale.
- **Suit:**
  - A deep plum pinstriped tailcoat with satin lapels, padded shoulders and a turned-up collar.
  - Coat tails hinged at the waist.
  - A green knit waistcoat with gold buttons, a lilac shirt and collar, and a gold tie with a knot.
  - A green buttonhole flower that glows faintly.
- **Hands and feet:** white gloves, pointed green shoes and lilac spats.
- **Head:**
  - Clown-white skin with smudged eye make-up and a painted scar grin.
  - A long jaw, pointed chin, hooked nose, big toothy grin and green eyes.
  - Hair: a dark green cap with 38 swept locks (26 on low quality) in bright and dark green, pushed back
    towards the camera and down to the nape. There are no locks across the face.
- **Pistol:** a chunky purple toy revolver with a blue barrel, lilac top rail, muzzle ring and toxic-green
  grip.
- **Shotgun:** a purple body, twin grey barrels, a toxic-green pump and a dark stock. It's hidden until
  selected.
- **Arms:** the gun arm is one rigid sleeve ending in a gloved fist on the grip. The left arm is free.

---

## Animation

All motion is frame-rate independent: blends use exponential damping by frame time. Poses are worked out
from state and time every frame, so nothing accumulates or drifts.

### Goons

- **Rising:**
  - A quick pop that overshoots slightly and settles.
  - The lean follows the body.
  - Side peeks follow an arc rather than a straight line.
  - The head tips back on the overshoot and catches up.
  - The spine starts bent, the shoulders follow the head, and the lids are lowered.
- **Exposed:**
  - Breathing and a nervous bob.
  - Glances in new directions every 0.38–0.9 s; the Sneaky One looks around wider.
  - The Lookout scans slowly from side to side.
  - Blinks now and then.
  - In the last third of the window: a crouch, a look towards the side it will leave by, lowered brows,
    widening lids and a slightly open mouth.
  - Show-off only: bounces, twists, waves both arms and grins with the mouth opening.
- **Ducking:** a small flinch up, then an accelerating drop; the spine crouches forward.
- **Hit:**
  - The body squashes and tips over (to a side chosen per goon), whips back at the spine and drops.
  - The head shakes.
  - Eyes go wide and the mouth opens.
  - The white flash fades over the first third.

### The Joker

- **Aiming:**
  - The upper body turns about a third of the way towards the aim point (up to ±0.55 rad).
  - The gun arm takes the rest of the turn and the pitch, quickly.
  - The left arm reaches slightly forward.
- **Recoil:**
  - A sharp 25 ms kick, then an exponential settle (75 ms), layered on top of the aim.
  - The gun slides back and tips up.
  - The shotgun kicks 1.7× harder.
- **Toy flag:** the "BANG!" flag pops out of the pistol barrel for 420 ms on every pistol shot.
- **Idle:**
  - Breathing and a slow shift of weight from leg to leg.
  - A gentle head turn and tilt.
  - Coat tails swing gently and kick back towards the camera on each shot (harder with the shotgun).
- **Cheer:** after each hit, his left arm rises for 520 ms. Every 5th consecutive hit also brings a quip.
- **Sulk:** for 700 ms when a goon escapes or after 4 misses in a row. His head drops and he leans.
- **Title screen:** he turns round to face the camera and waves.
- **End of round:**
  - Win: he turns round to face the camera, raises his arm waving, and bounces.
  - Loss: head down, leaning, arm lowered.

---

## Rendering and performance

- **Renderer:**
  - Three.js `WebGLRenderer` asking for the high-performance GPU.
  - sRGB output, ACES Filmic tone mapping at exposure 1.12.
  - PCF shadows when enabled.
- **One loop:** a single `requestAnimationFrame` loop owns gameplay, animation and rendering.
  - React only gets a HUD update when a value changes (compared as JSON), plus short feedback events.
  - Frame time is capped at 50 ms, so a long stall can't make goons skip states.
- **Static batching:** after building, static parts are merged into one mesh per material (with their
  ink hulls). The street costs a few dozen draw calls, and each character joint costs a handful.
  - Hitboxes, colliders and the flag are kept separate.
  - The rigs' moving joints are merged separately, so they still move.
- **Pooling:** effects are pooled: one muzzle flash sprite, one light and one tracer line set.

### Quality tiers (`quality.ts`)

Tiers change only how the street is drawn, never the gameplay: timing, exposure and hitboxes are the same.

| | High | Medium | Low |
| --- | --- | --- | --- |
| Starting device | Desktop (unless ≤ 2 cores or ≤ 2 GB memory) | Weak desktop; phones and tablets | Phones with ≤ 4 cores or ≤ 3 GB memory |
| Pixel ratio (max → min) | 2 → 1 | 1.5 → 0.85 | 1.15 → 0.7 |
| Antialiasing | Yes | No | No |
| Shadows | Moonlight, 1024 map | No | No |
| Street texture size | 1024 | 512 | 256 |
| Character texture size | 512 | 512 | 256 |
| Dust particles | 160 | 70 | 24 |
| Muzzle light | Yes | Yes | No |
| Mesh detail (segments) | 20 | 14 | 10 |
| Lamp light cones | Yes | Yes | No |
| Texture filtering | Anisotropy 8 | Anisotropy 4 | Anisotropy 4 |

- **Touch detection:** a device counts as touch if `(pointer: coarse)` matches or the window is narrower
  than 760 px.
- **Adaptive resolution:** after 90 frames, every 2.5 s, if the average frame takes more than 22 ms, the
  pixel ratio drops by 0.2, down to the tier's minimum. It never steps back up within a session.
- **Forcing a tier:** in development only, `?jgq=high|medium|low` forces a tier.
- **Measured cost** at high quality with all 9 goons on screen: 572 draw calls and about 350k triangles.
  At low quality: 368 draw calls and 152k triangles. Real play shows at most 3 goons at once.

---

## Accessibility and reduced motion

- **Dialog:** the game is a labelled modal dialog.
- **Focus:**
  - Each screen moves focus to its main button (Start, Resume, Play again); during play, to the canvas.
  - Tab and Shift+Tab are kept inside the game.
- **Canvas label:** the canvas is focusable, with "Gotham backstreet. Aim with the mouse, touch or arrow
  keys; shoot with a click, a tap or Space.". It shows a green inset ring when focused from the keyboard.
- **Screen reader:** a polite live region announces "Score N. N lives. Pistol/Shotgun in hand, N shells."
  during play. Quips are status messages. The lives row and shotgun card have full spoken labels,
  including the refill countdown.
- **Not colour alone:**
  - The **!** badge marks goons about to run.
  - The reticle changes shape (tightens and turns 45°) as well as colour when on target.
  - Lost hearts become outlines.
- **Reduced motion** (`prefers-reduced-motion: reduce`, read once when the game opens):
  - No camera shake, drift or recoil lift.
  - No idle breathing or glances; no blinking, crouching or expression changes.
  - The rise uses a plain ease without the overshoot; ducking has no flinch.
  - No ambient sign flicker, lamp flicker, lightning or dust drift.
  - CSS animations and transitions in the overlay are reduced to instant states, and feedback pops are
    shown without animation.
  - Gameplay timing is unchanged.

---

## Pausing, focus and leaving

- **Automatic pause:** the game pauses when the tab is hidden or the window loses focus. It never resumes
  without the player.
  - While the tab is hidden, the render loop stops and audio is suspended.
  - When the tab returns, the loop restarts but the game stays paused.
- **On pause:** audio is suspended, any touch in progress is cancelled, and one frame is drawn so the
  paused scene is current.
- **Leaving** (✕, Exit, Exit to ENVI, Escape on the title or results screen) plays the button sound, then:
  - if the visitor came from the site (same-origin referrer and history to go back to), it goes back;
  - otherwise it goes to the homepage `/`.
- **Clean-up on unmount:** the engine is disposed. All listeners are removed, and audio, geometry,
  materials, textures and the WebGL context are released.

---

## Stored data

Saved with `localStorage`. If storage is blocked, the game still works.

| Key | Value |
| --- | --- |
| `envi9-joker-best` | Best score |
| `envi9-joker-muted` | `"1"` when sound is off, `"0"` when on |

---

## Developer test hooks

- **In development:** the engine is exposed as `window.__jokerGame`, which is removed on unmount.
- **In the API:** the hooks are part of the engine object in every build.

| Hook | Purpose |
| --- | --- |
| `debug()` | Snapshot: phase, score, lives, combo, time left, level, shots, hits, landed, weapon, shells, refill time, clock, aim, tier, and every active goon with its screen position |
| `probe(x, y)` | What a shot at a normalised screen point would touch, in order (`car@d` / `enemy@d`) |
| `aimAt(x, y)` | Aim at a normalised screen point |
| `layoutReport()` | Each spawn's on-screen position, goon width in pixels, and whether it's disabled for this screen |
| `stats()` | Tier, build time, CPU cost per frame (logic and render), draw calls, triangles, geometries, textures, meshes, pixel ratio and frame-time percentiles |
| `debugFinish()` | End the round now |
| `debugExpose(ids)` | Hold goons exposed at the given spawn points (other spawns paused), for testing the shotgun |
| `blastPreview()` | Each exposed goon's distance from the aim line and whether a blast would choose it |
| `spawnPoints()` | Each enabled spawn's exposed chest position in world and screen space |
| `debugAdvance(ms)` | Jump the gameplay clock (to test shell refills) |
| `tier` | The quality tier in use |

The public controls are `startRound`, `pause`, `resume`, `fire`, `setWeapon`, `toggleWeapon`, `setMuted`,
`button` and `dispose`.

---

## Files

| File | Lines | Role |
| --- | --- | --- |
| `MadShotPage.tsx` | 36 | Route page: font wait, loading card, page title, scroll lock, exit behaviour |
| `MadShotGame.tsx` | 258 | React screens, HUD, reticle, feedback, keyboard, focus, mute and the WebGL fallback |
| `mad-shot.css` | 280 | Comic overlay styles (ink outlines, offset shadows, halftone), responsive rules, reduced motion |
| `engine.ts` | 999 | Game loop, rules, spawning, shooting, scoring, animation, camera, input, pause, test hooks |
| `world.ts` | 667 | Street, buildings, signs, lamps, props, cars, spawn points, lights, batching, ambient animation |
| `config.ts` | 117 | Tunable rules, shotgun, goon types, cars, spawn points, burst words, palette |
| `quality.ts` | 44 | Quality tiers and device detection |
| `textures.ts` | 369 | Canvas painters for asphalt, concrete, facades, doors, shutter, car paint, hubcap, sky, skyline, neon, labels, manhole, glows |
| `audio.ts` | 141 | Web Audio cues and the two gunshot samples |
| `characters.ts` | 371 | Sculpted, painted goons and the Joker |
| `painterly/kit.ts` | 122 | Shared painted textures, materials and ink for one scene |
| `painterly/material.ts` | 116 | Painterly toon shader and brush-pen ink outline |
| `painterly/brush.ts` | 302 | Brush strokes, cloth, skin, hair and the brush field |
| `painterly/sculpt.ts` | 296 | Head, body, hand, shoe, nose, ear, lock and panel builders |
| `gun_shot.mp3`, `shot_gun.mp3`, `jesterGun.mp3` | | Pistol, shotgun and Jester Burst samples |
| `jokerLaugh.mp3` | | The Joker's laugh |

**Palette** (`PALETTE`):

| Name | Colour |
| --- | --- |
| Deep purple | `#4b1a7a` |
| Purple | `#ab5dee` |
| Light purple | `#be80ff` |
| Toxic | `#1da11f` |
| Neon | `#1ddd33` |
| Red | `#e3102b` |
| White | `#f5f5f5` |
| Ink | `#0d0d0d` |

The overlay CSS uses the site's ink `#151515`, paper `#f7f4ed` and red `#ad1029`, plus gold `#ffda84` and
neon green `#96ff69`.

**Fonts:**

| Use | Font |
| --- | --- |
| Display | Bangers |
| Body | Comic Neue |
| Labels | Space Mono |

---

## Known gaps

- **Unused painter:** `textures.ts` still exports `fabric()` (old character swatches); nothing uses it
  since the painterly characters replaced them.
- **No automated tests:** none cover `/mad-shot`; `tests/festival.spec.ts` doesn't visit it. The test
  hooks above exist for that purpose.
- **Not tested on a real phone:** the painterly characters' performance has been measured in desktop
  Chrome only.
- **Character rights:** the goons and this Joker are original designs. The Joker is still a DC character,
  so AGENTS.md's permission check on character imagery applies before the page is promoted anywhere.
- **Naming:** the game is called "Mad Shot" in the route and tab title, "Joker's Last Laugh" inside the
  game, and AGENTS.md calls it "the earlier arcade shooter".
