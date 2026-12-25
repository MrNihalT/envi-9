import { expect, test, type Page, type Route } from "@playwright/test";
import type { JokerGame } from "../src/envi9/game/engine";

declare global {
  interface Window {
    __jokerGame: JokerGame;
  }
}
test.describe.configure({ timeout: 120_000 });

/**
 * Every scoreboard request in these tests is answered by page.route inside the browser, so no session or score
 * ever reaches the production API. Only the first test reads the real leaderboard through the dev proxy, with
 * writes blocked. Both projects emulate phones, so the game-over card signs one field at a time.
 */
type Reply = { status: number; body: unknown; headers?: Record<string, string> } | "offline";
const ok = (data: unknown, status = 200): Reply => ({ status, body: { success: true, data } });
const fail = (status: number, code: string, message: string, details?: unknown, headers?: Record<string, string>): Reply => ({
  status,
  body: { success: false, error: { code, message, ...(details ? { details } : {}) } },
  headers,
});
const BOARD = [
  { rank: 1, playerName: "Asha <b>bold</b>", college: "ABC College", score: 1200, submittedAt: "2026-12-24T10:15:30.123Z", submittedAtIst: "24 Dec 2026, 3:45 pm" },
  { rank: 2, playerName: "Ravi", college: "St. Joseph's College, Devagiri", score: 900, submittedAt: "2026-12-24T10:16:30.123Z" },
];

async function mockApi(page: Page) {
  const state = {
    sessions: [] as Reply[],
    scores: [] as Reply[],
    boards: [] as Reply[],
    sessionCalls: 0,
    boardCalls: 0,
    submitted: [] as Record<string, unknown>[],
  };
  const fulfil = (route: Route, reply: Reply) =>
    reply === "offline"
      ? route.abort("internetdisconnected")
      : route.fulfill({ status: reply.status, contentType: "application/json", headers: reply.headers, body: JSON.stringify(reply.body) });
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/leaderboard") {
      state.boardCalls++;
      return fulfil(route, state.boards.shift() ?? ok({ limit: 3, leaderboard: BOARD }));
    }
    if (url.pathname === "/api/sessions") {
      state.sessionCalls++;
      return fulfil(route, state.sessions.shift() ?? ok({ sessionToken: `v1.test.${state.sessionCalls}`, issuedAt: "", expiresAt: "" }, 201));
    }
    if (url.pathname === "/api/scores") {
      state.submitted.push(JSON.parse(route.request().postData() ?? "{}"));
      return fulfil(route, state.scores.shift() ?? fail(500, "UNEXPECTED", "No mock queued"));
    }
    return route.abort();
  });
  return state;
}

/** Ends the current round by firing every weapon dry at the sky, using the dev-only engine hooks. */
async function emptyEveryWeapon(page: Page) {
  await page.evaluate(() => {
    const g = window.__jokerGame;
    g.setMuted(true);
    for (let i = 0; i < 3000 && g.debug().phase !== "over"; i++) {
      const { loaded, reserve } = g.debug();
      if (!loaded && !reserve) g.toggleWeapon();
      else if (!loaded) g.reload();
      g.aimAt(0.02, 0.03);
      g.fire();
      g.debugAdvance(250);
    }
  });
}
const scene = (page: Page) => page.locator(".go");
const primary = (page: Page) => page.locator(".go-primary");
const field = (page: Page, name: string) => scene(page).getByRole("textbox", { name, exact: true });

/** Plays a round to game over and waits for the impact beat to finish (it swallows the first tap). */
async function playToGameOver(page: Page, start?: () => Promise<unknown>) {
  if (start) await start();
  else await page.getByRole("button", { name: "Start game" }).click();
  await emptyEveryWeapon(page);
  await expect(scene(page).getByRole("heading", { name: "Run over" })).toBeVisible();
  await expect(scene(page)).toHaveAttribute("data-stage", "play");
}
/** Turns the card to the Sign side by tapping the board itself (here, the caption under the hand). */
async function turnToSign(page: Page) {
  await page.locator(".go-hand-caption").click();
  await expect(page.locator(".go-flip")).toHaveAttribute("data-side", "sign");
}
/** Signs the calling card one suit at a time and stops on the review step. */
async function signCard(page: Page) {
  await turnToSign(page);
  await field(page, "Name").fill("  Joker Fan  ");
  await primary(page).click();
  await field(page, "WhatsApp / mobile").fill("+91 98765-43210");
  await primary(page).click();
  await field(page, "College").fill("Devagiri College");
  await primary(page).click();
  await expect(primary(page)).toHaveText(/Throw the card/);
}

test("Leaderboard renders through the dev proxy (reads only)", async ({ page }) => {
  await page.route("**/api/sessions", (route) => route.abort());
  await page.route("**/api/scores", (route) => route.abort());
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Leaderboard" }).click();
  const board = page.locator(".mw");
  await expect(board.locator(".mw-card")).toHaveCount(3);
  // Real data or face-down cards, whichever the live board holds.
  await expect(board.locator(".mw-name").first()).toBeVisible({ timeout: 15_000 });
  await expect(board.locator(".mw-cards")).not.toHaveAttribute("data-state", /loading|failed/, { timeout: 15_000 });
});

test("Sign the card: validation, every recoverable error, then a top-three throw", async ({ page }) => {
  const api = await mockApi(page);
  await page.goto("/mad-shot?jgq=low");
  await playToGameOver(page);
  expect(api.sessionCalls).toBe(1);

  // The leaderboard opens from its button; names render as text, never as markup; Escape closes it, not the game.
  await scene(page).getByRole("button", { name: "Leaderboard", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Leaderboard" });
  await expect(sheet.getByText("Asha <b>bold</b>")).toBeVisible();
  await expect(page.locator(".mw-name b")).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: "Close leaderboard" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(scene(page)).toBeVisible();

  // An empty name cannot advance: inline error, linked and focused.
  await turnToSign(page);
  await field(page, "Name").fill("");
  await primary(page).click();
  await expect(field(page, "Name")).toHaveAttribute("aria-invalid", "true");
  await expect(field(page, "Name")).toBeFocused();
  await expect(scene(page).locator(".go-msg[data-error]")).toHaveText(/Sign your name first\./);

  // A bad phone gets a specific message and stays on its step.
  await field(page, "Name").fill("  Joker Fan  ");
  await primary(page).click();
  await field(page, "WhatsApp / mobile").fill("98765432");
  await primary(page).click();
  await expect(scene(page).locator(".go-msg[data-error]")).toHaveText(/Need 10 digits, you have 8\./);
  await field(page, "WhatsApp / mobile").fill("5123456789");
  await primary(page).click();
  await expect(scene(page).locator(".go-msg[data-error]")).toHaveText(/Indian mobiles start with 6, 7, 8 or 9\./);

  // Typing game shortcut keys into the form neither mutes nor exits.
  await field(page, "WhatsApp / mobile").press("m");
  await field(page, "WhatsApp / mobile").press("Escape");
  await expect(scene(page)).toBeVisible();

  await field(page, "WhatsApp / mobile").fill("+91 98765-43210");
  await primary(page).click();
  await field(page, "College").fill("Devagiri College");
  await primary(page).click();
  await expect(primary(page)).toHaveText(/Throw the card/);
  expect(api.submitted).toHaveLength(0);

  // Server VALIDATION_ERROR sends the player back to the field with the server's message.
  api.scores.push(fail(400, "VALIDATION_ERROR", "Invalid", [{ field: "phone", message: "Server says this phone is invalid" }]));
  await primary(page).click();
  await expect(scene(page).locator(".go-field[data-invalid]")).toContainText("Server says this phone is invalid");
  const body = api.submitted[0];
  expect(Object.keys(body).sort()).toEqual(["college", "gameDurationSeconds", "phone", "playerName", "score", "sessionToken"]);
  expect(body).toMatchObject({ playerName: "Joker Fan", phone: "9876543210", college: "Devagiri College", sessionToken: "v1.test.1" });
  expect(Number.isInteger(body.gameDurationSeconds) && (body.gameDurationSeconds as number) >= 1).toBe(true);
  expect(Number.isInteger(body.score)).toBe(true);

  // The suit track over the slip jumps straight to the throw step (the card slots do the same when the card has room).
  await scene(page).getByRole("navigation", { name: "Calling card steps" }).getByRole("button", { name: "Throw" }).click();

  // Rate limit: countdown from Retry-After, button disabled, values kept.
  api.scores.push(fail(429, "RATE_LIMITED", "Slow down", undefined, { "Retry-After": "2" }));
  await primary(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Too many attempts, wait a minute and try again." })).toBeVisible();
  await expect(primary(page)).toHaveText(/Retry in \ds/);
  await expect(primary(page)).toBeDisabled();
  await expect(primary(page)).toHaveText(/Throw again/, { timeout: 6000 });

  // Submissions unavailable.
  api.scores.push(fail(503, "SUBMISSIONS_UNAVAILABLE", "Down"));
  await primary(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Score submission is temporarily unavailable." })).toBeVisible();

  // Network failure: the card bounces back with everything still filled in.
  api.scores.push("offline");
  await primary(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Couldn't reach the scoreboard" })).toBeVisible();
  await expect(scene(page).locator("input[autocomplete=organization]")).toHaveValue("Devagiri College");

  // Success: the card flies to the board, the rank is revealed, and the sealed card replaces the form.
  const boardCallsBefore = api.boardCalls;
  api.scores.push(ok({ playerName: "Joker Fan", college: "Devagiri College", score: 0, submittedAt: "", isPersonalBest: true, inTopThree: true, leaderboardRank: 2 }, 201));
  await primary(page).click();
  await expect(scene(page)).toHaveAttribute("data-finished", /.*/, { timeout: 10_000 });
  await expect(page.getByRole("dialog", { name: "Leaderboard" }).locator(".mw-sub")).toHaveText("You're #2!");
  await page.getByRole("button", { name: "Close leaderboard" }).click();
  await expect(scene(page).locator("form")).toHaveCount(0);
  await expect(primary(page)).toHaveText(/Play again/);
  await expect.poll(() => api.boardCalls).toBeGreaterThan(boardCallsBefore);
  // The submitted number is never echoed on screen.
  await expect(page.getByText("9876543210")).toHaveCount(0);

  // Name and college are remembered; the phone number is not.
  const saved = await page.evaluate(() => localStorage.getItem("envi9-scoreboard-player"));
  expect(JSON.parse(saved!)).toEqual({ playerName: "Joker Fan", college: "Devagiri College" });
});

test("Session-ending errors lock the card; each new game gets a new token", async ({ page }) => {
  const api = await mockApi(page);
  await page.goto("/mad-shot?jgq=low");
  const cases: [string, string, number][] = [
    ["GAME_TOO_SHORT", "That game was too short to count.", 400],
    ["INVALID_SESSION", "Please play a new game to submit a score.", 401],
    ["SESSION_ALREADY_USED", "This game's score has already been submitted.", 409],
  ];
  for (const [index, [code, message, status]] of cases.entries()) {
    await playToGameOver(page, index ? () => primary(page).click() : undefined);
    expect(api.sessionCalls).toBe(index + 1);
    await signCard(page);
    api.scores.push(fail(status, code, "server text"));
    await primary(page).click();
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(primary(page)).toHaveText(/Play again/);
    await expect(scene(page).locator("input[autocomplete=organization]")).toBeDisabled();
    expect(api.submitted.at(-1)!.sessionToken).toBe(`v1.test.${index + 1}`);
  }
});

test("A failed session (after one retry) explains that the score can't be submitted", async ({ page }) => {
  const api = await mockApi(page);
  api.sessions.push(fail(500, "INTERNAL", "Boom"), "offline");
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
  // The emulated page is slow; the retry follows the first failure by about 1.5 s of page time.
  await expect.poll(() => api.sessionCalls, { timeout: 30_000 }).toBe(2);
  await playToGameOver(page, async () => {});
  // The hint above the card is also a keyboard-reachable button that turns it over.
  await page.getByRole("button", { name: "Tap card to sign" }).click();
  await expect(page.locator(".go-flip")).toHaveAttribute("data-side", "sign");
  await expect(page.getByText("Score can't be submitted.")).toBeVisible();
  await expect(primary(page)).toHaveText(/Play again/);
});

test("Most Wanted board shows failure with retry, then face-down cards", async ({ page }) => {
  const api = await mockApi(page);
  api.boards.push(fail(500, "INTERNAL", "Database asleep"), ok({ limit: 3, leaderboard: [] }));
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Leaderboard" }).click();
  const board = page.locator(".mw");
  await expect(board.getByRole("alert")).toContainText("Board's offline.");
  await board.getByRole("button", { name: "Retry" }).click();
  await expect(board.getByText("Your name here")).toBeVisible();
  await expect(board.getByText("Unclaimed", { exact: true })).toHaveCount(2);
  expect(api.boardCalls).toBe(2);
});

test("Leaderboard portraits come from the mugshots and reshuffle each time the board opens", async ({ page }) => {
  await mockApi(page);
  await page.goto("/mad-shot?jgq=low");
  const portraits = () =>
    page.locator(".mw-card").evaluateAll((cards) => cards.map((card) => (card as HTMLElement).style.getPropertyValue("--art")));
  const sets: string[] = [];
  for (let open = 0; open < 4; open++) {
    await page.getByRole("button", { name: "Leaderboard" }).click();
    await expect(page.locator(".mw-card")).toHaveCount(3);
    const art = await portraits();
    expect(new Set(art).size).toBe(3);
    for (const url of art) expect(url).toMatch(/^url\("\/images\/characters\/web\/[\w-]+\.webp"\)$/);
    const image = await page.request.get(art[0].slice(5, -2));
    expect(image.headers()["content-type"]).toContain("image/webp");
    sets.push(art.join("|"));
    await page.getByRole("button", { name: "Back" }).click();
  }
  expect(new Set(sets).size).toBeGreaterThan(1);
});

test("Title-screen board deals the top three as an endless carousel", async ({ page }) => {
  await mockApi(page);
  await page.clock.install();
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Leaderboard" }).click();
  const cards = page.locator(".sb-board-panel .mw-cards");
  await expect(cards).toHaveAttribute("data-arrange", "carousel");
  const front = () => page.locator('.sb-board-panel .mw-card[data-offset="0"]').getAttribute("data-place");
  await expect.poll(front).toBe("1");
  // The panel never scrolls: the board grows with the screen.
  const panel = page.locator(".sb-board-panel");
  expect(await panel.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);

  // Neighbours are hidden from assistive technology; only the front card's content is read.
  await expect(page.locator('.sb-board-panel .mw-card[data-offset="1"]')).toHaveAttribute("aria-hidden", "true");

  // It loops both ways: 1 → 3 going back, 3 → 1 going forward.
  await page.getByRole("button", { name: "Previous card" }).click();
  await expect.poll(front).toBe("3");
  await expect(page.getByRole("button", { name: "Show rank 3" })).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Next card" }).click();
  await expect.poll(front).toBe("1");
  await page.getByRole("button", { name: "Show rank 2" }).click();
  await expect.poll(front).toBe("2");
  // Using the controls stops the automatic turn and announces the front card.
  await expect(page.getByRole("button", { name: "Play the carousel" })).toBeVisible();
  await expect(page.locator(".sb-board-panel .mw-nav [aria-live]")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator(".sb-board-panel .mw-nav [aria-live]")).toHaveText("Rank 2 of 3: Ravi, St. Joseph's College, Devagiri, 900");

  // Arrow keys work while focus is in the board (Safari doesn't focus a clicked button, so focus it as a keyboard user would).
  await page.getByRole("button", { name: "Show rank 2" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(front).toBe("3");
  await page.keyboard.press("ArrowRight");
  await expect.poll(front).toBe("1");

  // Clicking a side card brings it to the front.
  // (On the part that peeks out from behind the front card.)
  const side = page.locator('.sb-board-panel .mw-card[data-offset="1"]');
  const sideBox = (await side.boundingBox())!;
  await side.click({ force: true, position: { x: sideBox.width * 0.88, y: sideBox.height / 2 } });
  await expect.poll(front).toBe("2");

  // Swipe left moves forward.
  const box = (await cards.boundingBox())!;
  const y = box.y + box.height / 2;
  await cards.dispatchEvent("pointerdown", { pointerId: 7, clientX: box.x + box.width * 0.7, clientY: y, pointerType: "touch", isPrimary: true });
  await cards.dispatchEvent("pointerup", { pointerId: 7, clientX: box.x + box.width * 0.3, clientY: y, pointerType: "touch", isPrimary: true });
  await expect.poll(front).toBe("3");

  // Resumed, it turns on its own, and loops past the last card.
  await page.getByRole("button", { name: "Play the carousel" }).click();
  await page.mouse.move(1, 1);
  await page.locator("body").evaluate((el) => (document.activeElement as HTMLElement | null)?.blur?.() ?? el);
  await page.clock.runFor(4500);
  await expect.poll(front).toBe("1");
});
