# ENVI 9 — UX, performance and accessibility audit (December 2026)

All numbers were measured with headless Chromium (Playwright, software WebGL) against `vite preview`.
Lighthouse and Core Web Vitals: **not tested**. Physical devices: **not tested**. Real-user testing: **none has taken place**.
The mobile tests used emulated viewports only.

## A. Summary
The site kept its comic-book / Arkham identity. The main risks were sample data presented as real (poster fee, date, phone numbers, QR), invented sponsors, a "Quick register" label with no registration behind it, a long mobile scroll before the events, and heavy images. All five are fixed or gated. What still blocks publication is information only the organizers can supply (section I).

## B. Critical: misleading content (fixed)
- Every poster's lower band printed a sample fee, date, venue, two phone numbers and a "scan to register & pay" QR. `posterDetailsConfirmed = false` in `src/envi9/data/eventMeta.ts` now shows only the title crop (`posters/web/*-top.webp`) in the hall, the event dialog and the comic case page, with a "pending confirmation" note. The full-poster view and "Open original" are hidden while the flag is false.
- Fake sponsor partners were replaced by the 13 real sponsors from `sponsors.json`.
- "Quick register" was renamed "Browse events"; it links to the directory and says registration opens once details are confirmed.

## C. Navigation and first-time flow
- The intro is shorter: minimum 1.4 s and maximum 2.6 s (was 2.5 s and 3.6 s). A visible, auto-focused "Skip intro" button (152×48 px) appears about 0.4–0.5 s after navigation. It works with tap, click and Enter, and focus moves to `main`. Reduced motion skips the intro entirely (about 0.4 s to content).
- On phones the header and its "Browse events" link stay visible during the 3D journey.

| Viewport | Scroll to events, before | After |
|---|---|---|
| 375×667 | 6,036 px (9.0 screens) | 4,636 px (7.0) |
| 390×844 | 7,452 px (8.8) | 5,680 px (6.7) |
| 360×800 | 7,144 px (8.9) | 5,464 px (6.8) |
| 1440×900 | 10,656 px (11.8) | unchanged |
| Reduced motion | 3.1–3.3 screens | unchanged |

## D. Performance (measured transfer, 390×844)
| Route | Before scrolling | Full scroll |
|---|---|---|
| `/` before | 5,178 KB | 27,338 KB |
| `/` after | 2,469 KB | 8,464 KB |
| `/comic` before | 12,055 KB | 42,363 KB |
| `/comic` after | 3,769 KB | 13,516 KB |

- Changes: WebP copies of the heavy PNG and JPG artwork (originals kept); the `index.html` preload now points at the WebP sky; poster crops of 44–58 KB.
- JS bundles are unchanged: index about 506 kB, AsylumScene about 634 kB, uncompressed.
- `concrete-boots.mp3` (707 KB) is still preloaded on purpose so footsteps play on the first scroll.

## E. Accessibility
- The skip button is keyboard reachable and focused first. The decorative logo button was removed from the tab order.
- Sponsor links say "(opens … website in a new tab)" to screen readers and use `rel="noopener noreferrer"`.
- The sponsors section no longer animates: 0 animated elements, with or without reduced motion.
- The `.sr-only` utility was not generated, because this build has no PostCSS/Tailwind step. As a result, hidden labels were visible. It is now defined in `src/index.css`.

## F. Mobile layout
- No horizontal overflow on `/`, `/comic` or `/comic/events/hackathon` at 375×667, 390×844, 430×932, 360×800, 412×915, 844×390 or 1440×900.
- The Coordinators section and the sponsor grid (2 columns on phones) were checked with screenshots.

## G. Events
- Event data paths in `events.js` are unchanged.
- Every date, time, venue, fee, deadline, organizer and contact field shows "Pending". Registration reads "not open yet".
- No payment or registration success state exists.

## H. Verification run
- `npm run build`: passes.
- ESLint on touched files: clean.
- Strict `tsc` on the entry graph: no errors in touched files.
- `npm run test:e2e`: 8/8 passed (Android Chromium and iOS WebKit emulation).
- Console errors and failed requests: none.

## I. Needed from the organizers
- Whether there are 7 or 8 events (the data has 8, including Quiz).
- For each event:
  - final rules
  - dates and times
  - venue
  - fees
  - prizes
  - team size
  - registration deadline and link
  - organizer and contact details
  - payment QR, UPI ID and payee name
- Poster lower bands with real details. Then set `posterDetailsConfirmed = true`.
- Real Coordinators names. The current names are placeholders.
- Any further sponsors and tiers, added to `public/envi9/sponsors/sponsors.json`.

## J. Verdict
Ready for organizer review, not for publication until section I is complete and real QR codes have been checked on a phone.
