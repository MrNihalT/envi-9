# TODO

## Future feature: online scoreboard for "Joker's Last Laugh"

**Status:** idea, not started. Nothing below exists yet. Needs organizer approval before any work begins (see "Before starting").

### Context

"Joker's Last Laugh" is the hidden Easter-egg shooting game in `src/envi9/game/`. Visitors open it by tapping the worn Joker card on the Archive room table three times. A round lasts 60 seconds (`roundDuration` in `src/envi9/game/config.ts`).

Today the game is fully static and keeps scores only on the visitor's device:

- At the end of a round, `engine.ts` keeps the personal best in `localStorage` (`BEST_KEY`) and reports it on the game-over screen.
- End-of-round data is already gathered in the `Results` type in `src/envi9/game/engine.ts`:
  `score`, `bestCombo`, `hits`, `shots`, `accuracy`, `escaped`, `won`, `best`, `newBest`.

The site itself is a static Vite build deployed on Vercel (`vercel.json`) with no backend. AGENTS.md records this as a deliberate choice ("There is no backend, database, account system…"). The game also promises to "keep scores only in the visitor's browser". An online scoreboard changes both statements, so it needs a decision first.

### Goal

A shared leaderboard so festival visitors can compare scores, ideally showing an "ENVI 9 top 10" on the game-over screen during the festival days. It stays optional: if the API is unreachable, the game behaves exactly as it does now.

### Proposed stack

- **Cloudflare Worker:** a small API, deployed separately from the Vercel site, for example `scores.<domain>` or a `workers.dev` URL.
- **Hono:** routing, validation and CORS inside the Worker.
- **Cloudflare D1 (SQLite):** stores the scores.
- **Wrangler:** for local development (`wrangler dev` with a local D1), migrations and deploys.

Keep the Worker in its own folder, such as `workers/scoreboard/`, with its own `package.json`. The site's Vite build then doesn't pick up Worker dependencies.

### Sketch

**Schema (D1 migration)**

```sql
CREATE TABLE scores (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname    TEXT    NOT NULL,          -- 2–16 chars, filtered
  score       INTEGER NOT NULL,
  best_combo  INTEGER NOT NULL,
  hits        INTEGER NOT NULL,
  shots       INTEGER NOT NULL,
  won         INTEGER NOT NULL,          -- 0/1
  game_version TEXT   NOT NULL,          -- reject submissions from old builds
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX scores_top ON scores (score DESC, created_at ASC);
```

**Endpoints (Hono)**

- `GET /scores?limit=10`: top scores (nickname, score, best combo, accuracy, date). Cache briefly at the edge, for 30–60 s.
- `POST /scores`: submit one finished round `{ nickname, score, bestCombo, hits, shots, won, gameVersion }`. It returns the entry's rank.
- `GET /health`: for monitoring.

**Client changes (in `src/envi9/game/`)**

- After a round, the game-over screen offers "Add to scoreboard", with a nickname field and a submit button. It never submits automatically.
- Show the top 10 on the game-over screen. Fetch lazily when the game opens or ends, never on page load.
- Put the API URL in a Vite env variable, such as `VITE_SCOREBOARD_URL`. If it's unset, all scoreboard UI is hidden, so local builds and the current site are unaffected.
- On any network error or timeout of about 3 s, show "Scoreboard unavailable" and keep the local best as today.

### Anti-cheat and abuse (it's a client-side game, so scores can be faked)

- **Server-side checks:** validate plausibility on the server.
  - `score` must fit the point values in `config.ts` and the 60 s round.
  - `hits` can't exceed `shots`.
  - `bestCombo` can't exceed `hits`.
  - Reject anything impossible.
- **Rate limits:** limit submissions per IP. Use a Cloudflare rate-limiting rule or a small KV/D1 counter, for example 10 per hour.
- **Bot check:** consider Cloudflare Turnstile on the submit button.
- **Nicknames:** apply a short length limit and an allowed-character set, plus a basic profanity filter. Give organizers a simple way to hide an entry, for example a `hidden` column and a protected admin route or manual D1 query.
- **Accepting cheats:** a determined cheater can still post a fake score. That's acceptable for an Easter egg. Don't attach prizes to it unless a stronger design (server-verified rounds) is built.

### Privacy

- **Data stored:** a nickname and game stats only. No email, phone, name, account or login.
- **No logged IPs:** don't keep IP addresses in D1. If rate limiting needs them, use Cloudflare's built-in rules or a short-lived hashed key.
- **Notice:** add a one-line note beside the submit button: "Your nickname and score are shown publicly on the ENVI 9 scoreboard."
- **Removal:** decide how long scores are kept, for example clearing the table after the festival, and how someone can ask for removal.

### Before starting

- [ ] Get organizer approval for adding a backend; it changes AGENTS.md's "no backend" scope and the game's "scores only in your browser" promise.
- [ ] Decide on Cloudflare account ownership, the domain or subdomain, and who maintains it after the festival.
- [ ] Update AGENTS.md ("Goal and scope" and the Easter-egg note) once approved.

### Implementation checklist

- [ ] `workers/scoreboard/`: Hono app, `wrangler.toml` with the D1 binding, first migration.
- [ ] `GET /scores` and `POST /scores` with input validation and plausibility checks.
- [ ] CORS limited to the production site origin, plus localhost for development.
- [ ] Rate limiting; optional Turnstile.
- [ ] Add a `version` export to the game config so submissions from older builds can be rejected.
- [ ] Game-over UI: nickname field, submit, top-10 list, unavailable and error states. Keyboard-accessible and fits a 320 px screen.
- [ ] `VITE_SCOREBOARD_URL` wiring; the feature is hidden when unset.
- [ ] Tests: Worker route tests, such as Vitest with `@cloudflare/vitest-pool-workers`, plus a manual check that the game still works offline or with the API down.
- [ ] Deploy the Worker, run the D1 migration in production, set the env variable on Vercel, and verify on a real phone.
- [ ] Post-festival: export or clear the scores, and decide whether to keep the Worker running.
