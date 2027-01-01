# Report: the Arkham loop rebuild

Result of carrying out `scrollPrompt.md` on branch `arkham-loop`, 2 January 2027. How it works now is in `scrollContext.md`.

- **Machine:** Windows 11 laptop, NVIDIA RTX 4050, 16 threads, Chromium. "Phone" means a 390×700 emulated screen on the same machine.
- **Before** is `origin/main` at `2b92f59`.

## 1. What changed

| Phase | Numbers | Result |
| --- | --- | --- |
| 1 Loop faults | R1–R16 | One director runs the walk; both doorways are true holes; one lens on both sides; the restart needs a second, deliberate push; the far door waits for a finished front |
| 2 Foundations | 15, 21, 22, 27, 28 | Shared tone curve, quality levels, room culling, merged scenery, edge smoothing, one lens pass |
| 3 Surfaces | 1–4, 6, 12, 18, 19 | Baked courtyard light, weathered stone, stains, storm sky, moon windows |
| 4 Weather and light | 5, 7–11, 13, 14, 20 | Fog, light shafts, rain with sound, ripples, water reflections, wind, flicker, translucency |
| 5 Lens | 16, 17, 23–26 | Eye adaptation, grading, courtyard halos, aberration, focus pull, film grain |

## 2. Tests

| Test | Limit | Result |
| --- | --- | --- |
| Doorway brightness step | 12 of 255 | 4.4 |
| Top and bottom strip step | 6 of 255 | 4.6 and 2.9 |
| Hole stays open at `exit` .6, .7, .8 | Alpha 0 | 0, with each of 26 switches turned off in turn, on desktop and phone |
| Hole without halos and light shafts | 0, 0, 0, 0 | 0, 0, 0, 0 |
| Hackathon poster's violet | Shift under 4 of 255 | 0.0 |
| Lens during the poster tour and at the front | Not drawn | Not drawn |
| Shared lens, no freeze, reverse, side rooms, front ready, lock, intent, later laps, header, interruptions, clean run | See prompt §9.1 | Pass |
| Recorded returns, 3 desktop and 3 phone | No flat or jumping frame | None |

- **Loop tests:** 18 of 18.
- **Other end-to-end tests:** 150 of 156. The same 6 fail on `origin/main`: `mad-shot-regressions:55` and `mad-shot:273` (Android); `lockdown:44`, `lockdown:269` twice and `mad-shot-waves:35` (iOS). Five others failed once while four ran at a time and pass with less load.
- **Lint and build:** clean, apart from the older warning about chunks over 500 kB.

## 3. Cost

Draw calls, and the 95th percentile of frame time.

| Place | Before | High | Balanced | Low | Phone before | Phone now |
| --- | --- | --- | --- | --- | --- | --- |
| Front | 772, 8.1 ms | 299, 7.9 ms | 299, 7.4 ms | 299, 7.1 ms | 589, 5.8 ms | 202, 6.2 ms |
| Inside the front door | 745, 5.3 ms | 393, 8.7 ms | 393, 7.7 ms | 393, 7.9 ms | 341, 4.2 ms | 253, 5.2 ms |
| End of the hall | 151, 10.4 ms | 137, 7.8 ms | 137, 7.8 ms | 137, 8.0 ms | 55, 4.9 ms | 61, 5.8 ms |
| Back door, `exit` .7 | 74, 4.7 ms | 82, 5.5 ms | 82, 5.8 ms | 81, 5.8 ms | 30, 2.3 ms | 38, 2.7 ms |
| Courtyard, 80% | 33, 4.0 ms | 90, 9.8 ms | 70, 9.1 ms | 41, 6.1 ms | 26, 2.8 ms | 31, 2.6 ms |
| Target | | 12 ms | 16 ms | 33 ms | | 33 ms |

- **Triangles at the front:** 216,500 before, 78,700 now. On phones 64,300 before, 53,700 now. In the courtyard they rise from 12,500 to 62,400 on High, 45,500 on Balanced and 23,200 on Low.
- **Without a graphics card**, the phone courtyard draws 16.5 frames per second; before it was 20. This is the one place that got slower, and the reason to try an older phone.
- **Start-up without a graphics card:** 4.8 s, before 4.4 s (one run each).

## 4. Where the prompt and the code differ

- AGENTS.md speaks of 11 preview events; there are 9.
- R12's sunset picture had already faded out at that point.
- Screen-space reflections were not needed: the mirror, the worked-out reflections and the metal's surroundings cover them.
- Surroundings for metal and the hall's ground fog are left out on phones, where they delayed the start.
- The moon stands ahead and to the right, so that its light falls through the right wall's windows.
- The hall's light from the back door is worked out from the door's angle, not baked twice.
- There were no cobwebs to move in the wind; four were added at the back door.
- No sunset shafts at the front and no lightning.
- Rain sound follows the existing sound button.

## 5. Not checked

Real iPhone and Android phones, a laptop with integrated graphics, Safari, Firefox, a 120 Hz screen, and how the rain sounds. Safari's engine was only covered by the emulated festival tests, and no one has judged the look on a real phone screen.
