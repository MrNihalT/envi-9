import { expect, test, type Page, type Route } from "@playwright/test";
import type { JokerGame } from "../src/envi9/game/engine";

declare global {
  interface Window {
    __jokerGame: JokerGame;
    __shared?: unknown[];
    __copied?: string[];
  }
}
test.describe.configure({ timeout: 120_000 });

/**
 * Certificate cards. Every scoreboard request is answered inside the browser (page.route): no score, session or card
 * lookup reaches the production API. The webServer turns VITE_ENABLE_CARDS on for these tests.
 */
const CARD_ID = "q7Xk2LmP9vRt4WcZ";
const CARD = {
  cardId: CARD_ID,
  styleSeed: CARD_ID,
  playerName: "Asha <b>Kumar</b>",
  college: "ABC College of Engineering, Kozhikode",
  score: 12450,
  issuedRank: 1,
  currentRank: 2,
  submittedAt: "2026-12-24T10:15:30.123Z",
  submittedAtIst: "24 Dec 2026, 3:45 pm",
};
type Reply = { status: number; body: unknown } | "offline";
const ok = (data: unknown, status = 200): Reply => ({ status, body: { success: true, data } });
const fail = (status: number, code: string, message: string): Reply => ({ status, body: { success: false, error: { code, message } } });

async function mockApi(page: Page, cards: Reply[] = [], leaderboard: unknown[] = []) {
  const state = { cardCalls: 0 };
  const fulfil = (route: Route, reply: Reply) =>
    reply === "offline"
      ? route.abort("internetdisconnected")
      : route.fulfill({ status: reply.status, contentType: "application/json", body: JSON.stringify(reply.body) });
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith("/api/cards/")) {
      state.cardCalls++;
      return fulfil(route, cards.shift() ?? ok(CARD));
    }
    if (url.pathname === "/api/leaderboard") return fulfil(route, ok({ limit: 3, leaderboard }));
    if (url.pathname === "/api/sessions") return fulfil(route, ok({ sessionToken: "v1.test.1", issuedAt: "", expiresAt: "" }, 201));
    if (url.pathname === "/api/scores")
      return fulfil(
        route,
        ok(
          {
            playerName: "Joker Fan",
            college: "Devagiri College",
            score: 0,
            submittedAt: "2026-12-24T10:15:30.123Z",
            isPersonalBest: true,
            inTopThree: true,
            leaderboardRank: 1,
            cardId: CARD_ID,
          },
          201,
        ),
      );
    return route.abort();
  });
  return state;
}

const stage = (page: Page) => page.locator(".ec-stage");

test("Verify page: a genuine card is redrawn from the records, the same way every time", async ({ page }) => {
  const api = await mockApi(page);
  await page.goto(`/card/${CARD_ID}`);
  await expect(page.getByRole("status").filter({ hasText: "Verified · matches ENVI records" })).toBeVisible();
  await expect(page.getByText("Current rank: #2. Score 12,450 confirmed.")).toBeVisible();
  await expect(page).toHaveTitle("Asha <b>Kumar</b> · ENVI 9 certificate");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Asha <b>Kumar</b> · ENVI 9 certificate");
  // Player text stays text: the name shows its angle brackets and makes no element.
  await expect(page.locator(".ec-name")).toHaveText("Asha <b>Kumar</b>");
  await expect(page.locator(".ec-name b, .cv-facts b")).toHaveCount(0);
  await expect(page.locator(".ec-ribbon")).toHaveText("Rank 1 · Top three");
  await expect(page.locator(".ec-code")).toHaveText("ENVI-Q7XK-2LMP");
  await expect(page.locator(".ec-url")).toHaveText(`envifest.in/card/${CARD_ID}`);
  // Seeded look from the brief: ♠, two front rings, four back rings, first front colour.
  await expect(page.locator(".ec-tl .ec-suit")).toHaveText("♠");
  await expect(page.locator(".ec-front .ec-ring")).toHaveCount(2);
  await expect(page.locator(".ec-back .ec-ring")).toHaveCount(4);
  await expect(page.locator(".ec-front .ec-ring").first().locator("path").first()).toHaveAttribute("stroke", "hsl(281 82% 32%)");
  await expect(page.locator(".ec-qr path")).toHaveAttribute("d", /^M\d+ \d+h1v1h-1z/);
  // Never a phone number anywhere on the page.
  expect(await page.locator("body").innerText()).not.toMatch(/\d{5}[\s-]?\d{5}/);

  const drawn = await page.locator(".ec-flip").innerHTML();
  await page.reload();
  await expect(page.locator(".ec-name")).toBeVisible();
  expect(await page.locator(".ec-flip").innerHTML()).toBe(drawn);
  expect(api.cardCalls).toBe(2);
});

test("Verify page: flip by click and keyboard; rings turn clockwise and stop under reduced motion", async ({ page }) => {
  await mockApi(page);
  await page.goto(`/card/${CARD_ID}`);
  await expect(stage(page)).toHaveAttribute("aria-pressed", "false");
  await stage(page).click();
  await expect(stage(page)).toHaveClass(/is-flipped/);
  await stage(page).press("Enter");
  await expect(stage(page)).not.toHaveClass(/is-flipped/);
  await stage(page).press("Space");
  await expect(stage(page)).toHaveAttribute("aria-pressed", "true");

  const ring = page.locator(".ec-front .ec-ring").first();
  expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toBe("ec-spin");
  const angle = () => ring.evaluate((el) => {
    const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform);
    if (!m) return 0;
    const [a, b] = m[1].split(",").map(Number);
    return Math.atan2(b, a);
  });
  const first = await angle();
  await page.waitForTimeout(400);
  const second = await angle();
  // Clockwise on screen is a growing angle (y points down); allow the wrap past ±π.
  const turned = ((second - first + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  expect(turned).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await ring.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  expect(await page.locator(".ec-flip").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
});

test("Verify page: a made-up ID is not found and draws no card", async ({ page }) => {
  await mockApi(page, [fail(404, "CARD_NOT_FOUND", "No card with this ID.")]);
  await page.goto("/card/ZZ9Q4KF1x0nope");
  await expect(page.getByRole("alert").filter({ hasText: "No card with this ID." })).toContainText("This certificate was not issued by ENVI 9.");
  await expect(page.locator(".ec-stage")).toHaveCount(0);
  await expect(page.locator(".ec-missing")).toContainText("NOT FOUND");
  await expect(page).toHaveTitle("ENVI 9 certificate check");
});

test("Verify page: an ID that can't exist is not found without asking the server", async ({ page }) => {
  const api = await mockApi(page);
  await page.goto("/card/%3Cscript%3E");
  await expect(page.getByRole("alert").filter({ hasText: "No card with this ID." })).toBeVisible();
  expect(api.cardCalls).toBe(0);
});

test("Verify page: offline, then Retry; a missing API route is an error, not 'not issued'", async ({ page }) => {
  const api = await mockApi(page, ["offline", fail(404, "NOT_FOUND", "Route not found."), ok(CARD)]);
  await page.goto(`/card/${CARD_ID}`);
  const problem = page.getByRole("alert").filter({ hasText: "Couldn't check this card." });
  await expect(problem).toContainText("Check your connection");
  await problem.getByRole("button", { name: "Retry" }).click();
  await expect(problem).toContainText("couldn't be checked right now");
  await expect(page.getByText("This certificate was not issued by ENVI 9.")).toHaveCount(0);
  await problem.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Verified · matches ENVI records" })).toBeVisible();
  expect(api.cardCalls).toBe(3);
});

test("Verify page: the card scales to a narrow phone and keeps its ratio", async ({ page }) => {
  await mockApi(page);
  await page.setViewportSize({ width: 340, height: 700 });
  await page.goto(`/card/${CARD_ID}`);
  await expect(page.locator(".ec-name")).toBeVisible();
  const box = (await page.locator(".ec-fit").boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(340);
  expect(box.width / box.height).toBeCloseTo(390 / 546, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(340);
});

test("Game over: View / share card, Download PNG and Share", async ({ page }) => {
  await page.addInitScript(() => {
    window.__shared = [];
    window.__copied = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: async (data: unknown) => void window.__shared!.push(data) });
  });
  const api = await mockApi(page);
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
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
  const scene = page.locator(".go");
  await expect(scene).toHaveAttribute("data-stage", "play");
  await page.locator(".go-hand-caption").click();
  const field = (name: string) => scene.getByRole("textbox", { name, exact: true });
  await field("Name").fill("Joker Fan");
  await page.locator(".go-primary").click();
  await field("WhatsApp / mobile").fill("9876543210");
  await page.locator(".go-primary").click();
  await field("College").fill("Devagiri College");
  await page.locator(".go-primary").click();
  await expect(page.locator(".go-primary")).toHaveText(/Throw the card/);
  await page.locator(".go-primary").click();
  await expect(scene).toHaveAttribute("data-finished", /.*/, { timeout: 15_000 });
  await page.getByRole("button", { name: "Close leaderboard" }).click();

  const view = scene.getByRole("button", { name: "View / share card" });
  await view.click();
  const dialog = page.getByRole("dialog", { name: "Your card" });
  await expect(dialog.locator(".ec-name")).toHaveText("Asha <b>Kumar</b>");
  await expect(dialog.getByRole("button", { name: "Close card" })).toBeFocused();
  expect(api.cardCalls).toBe(1);
  // The whole card fits the dialog.
  const sheet = (await dialog.boundingBox())!;
  const card = (await dialog.locator(".ec-fit").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(sheet.y);
  expect(card.y + card.height).toBeLessThanOrEqual(sheet.y + sheet.height);

  // Flip, then download: the image is the front, named after the card code.
  await dialog.locator(".ec-stage").click();
  await expect(dialog.locator(".ec-stage")).toHaveClass(/is-flipped/);
  const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("button", { name: "Download PNG" }).click()]);
  expect(download.suggestedFilename()).toBe("envi9-card-ENVI-Q7XK-2LMP.png");
  const chunks: Uint8Array[] = await (await download.createReadStream()).toArray();
  const png = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  chunks.reduce((at, c) => (png.set(c, at), at + c.length), 0);
  const header = new DataView(png.buffer);
  expect(String.fromCharCode(...png.subarray(1, 4))).toBe("PNG");
  expect(header.getUint32(16)).toBe(780); // 2× width
  expect(header.getUint32(20)).toBe(1092); // 2× height
  await expect(dialog.locator(".ec-stage")).toHaveClass(/is-flipped/); // the on-screen card stayed as it was

  await dialog.getByRole("button", { name: "Share" }).click();
  expect(await page.evaluate(() => window.__shared)).toEqual([
    { title: "ENVI 9 certificate", text: `My ENVI 9 score: 12,450. Verify: https://envifest.in/card/${CARD_ID}` },
  ]);

  // Escape closes the card, not the game, and focus returns to the button.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(scene).toBeVisible();
  await expect(view).toBeFocused();
});

test("Share falls back to copying the link when the Web Share API is missing", async ({ page }) => {
  await page.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void window.__copied!.push(text) },
    });
  });
  await mockApi(page);
  await page.goto(`/card/${CARD_ID}`);
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copied." })).toBeVisible();
  expect(await page.evaluate(() => window.__copied)).toEqual([`https://envifest.in/card/${CARD_ID}`]);
});

test("Verify page: the open challenge links to the game and shares a challenge", async ({ page }) => {
  await page.addInitScript(() => {
    window.__copied = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => void window.__copied!.push(text) },
    });
  });
  await mockApi(page);
  await page.goto(`/card/${CARD_ID}`);
  const panel = page.getByRole("region", { name: "Beat 12,450" });
  await expect(panel).toBeVisible();
  // The player's name stays text inside the challenge line too.
  await expect(panel.locator(".cvc-text b")).toHaveText("Asha <b>Kumar</b>");
  // Five different rogue cards from images/footer/cards, all of which load.
  const hand = panel.locator(".cvc-hand img");
  await expect(hand).toHaveCount(5);
  const sources = await hand.evaluateAll((images) => images.map((image) => (image as HTMLImageElement).getAttribute("src")));
  expect(new Set(sources).size).toBe(5);
  for (const src of sources) expect(src).toMatch(/^\/images\/footer\/cards\/[\w-]+\.webp$/);
  await expect(panel.getByRole("link", { name: "Take the shot" })).toHaveAttribute("href", "/mad-shot");
  await panel.getByRole("button", { name: "Challenge a friend" }).click();
  await expect(panel.getByRole("status")).toHaveText("Challenge copied. Paste it into any chat.");
  expect(await page.evaluate(() => window.__copied)).toEqual([
    `Asha <b>Kumar</b> scored 12,450 in Mad Shot at ENVI 9. Think you can beat it? Play: https://envifest.in/mad-shot · Verified card: https://envifest.in/card/${CARD_ID}`,
  ]);
  // Arkham evidence photos and the footer links.
  await expect(page.locator(".cv-pin img")).toHaveCount(3);
  await expect(page.getByRole("navigation", { name: "ENVI 9" }).getByRole("link", { name: "Play Mad Shot" })).toHaveAttribute("href", "/mad-shot");
  await page.getByRole("link", { name: "Take the shot" }).click();
  await expect(page).toHaveURL(/\/mad-shot$/);
});

test("Verify page: a laptop screen holds the whole page; a phone shows the facts as small playing cards", async ({ page }) => {
  await mockApi(page);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(`/card/${CARD_ID}`);
  await expect(page.locator(".ec-name")).toBeVisible();
  const laptop = await page.evaluate(() => {
    const main = document.querySelector(".cv-main")!.getBoundingClientRect();
    const parts = [...document.querySelectorAll(".cv-info > *, .cv-card-col > *, .cv-close > *")].map((part) => part.getBoundingClientRect());
    // No photo may sit on the text beside it (WebKit once sized the polaroid column from the photos' pixel width).
    const help = document.querySelector(".cv-help")!.getBoundingClientRect();
    const covered = [...document.querySelectorAll(".cv-pin")].some((pin) => {
      const box = pin.getBoundingClientRect();
      return box.width > 0 && box.left < help.right && help.left < box.right && box.top < help.bottom && help.top < box.bottom;
    });
    return {
      covered,
      helpWidth: help.width > 200,
      scroll: document.documentElement.scrollHeight - innerHeight,
      spill: parts.filter((part) => part.height && part.bottom > main.bottom + 2).length,
      footer: document.querySelector(".cv-foot")!.getBoundingClientRect().bottom <= innerHeight,
    };
  });
  expect(laptop).toEqual({ covered: false, helpWidth: true, scroll: 0, spill: 0, footer: true });

  await page.setViewportSize({ width: 390, height: 844 });
  const facts = page.locator(".cv-fact");
  await expect(facts).toHaveCount(7);
  const deck = await page.locator(".cv-facts").evaluate((list) => {
    const cards = [...list.querySelectorAll<HTMLElement>(".cv-fact")].map((card) => ({ box: card.getBoundingClientRect(), card }));
    const gaps = new Set<number>();
    for (const a of cards) for (const b of cards) {
      if (a === b) continue;
      const sideBySide = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > 2 && b.box.left >= a.box.right - 1;
      const stacked = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left) > 2 && b.box.top >= a.box.bottom - 1;
      if (sideBySide && b.box.left - a.box.right < 20) gaps.add(Math.round(b.box.left - a.box.right));
      if (stacked && b.box.top - a.box.bottom < 20) gaps.add(Math.round(b.box.top - a.box.bottom));
    }
    const box = list.getBoundingClientRect();
    return {
      gaps: [...gaps],
      // The cards reach the deck's right and bottom edges: no holes left by the layout.
      filled: Math.abs(Math.max(...cards.map((c) => c.box.right)) - box.right) < 1 && Math.abs(Math.max(...cards.map((c) => c.box.bottom)) - box.bottom) < 1,
      art: cards.map(({ card }) => getComputedStyle(card).backgroundImage),
      shapes: cards.map(({ card }) => card.dataset.shape),
    };
  });
  // One gutter, the same across and down, whichever layout this visit dealt.
  expect(deck.gaps).toEqual([8]);
  expect(deck.filled).toBe(true);
  for (const art of deck.art) expect(art).toMatch(/\/images\/characters\/web\/[\w-]+\.webp/);
  expect(new Set(deck.art).size).toBe(7);
  expect(deck.shapes.every(Boolean)).toBe(true);
});

test("Verify page: the top bar leads back to the festival with a highlighted Explore link", async ({ page }) => {
  await mockApi(page);
  await page.goto(`/card/${CARD_ID}`);
  const explore = page.getByRole("banner").getByRole("link", { name: "Explore ENVI 9 Fest" });
  await expect(explore).toBeVisible();
  await expect(explore).toHaveAttribute("href", "/");
  await explore.click();
  await expect(page).toHaveURL(/\/$/);
});

test("Verify page: a made-up card still offers the game, with no challenge to share", async ({ page }) => {
  await mockApi(page, [fail(404, "CARD_NOT_FOUND", "No card with this ID.")]);
  await page.goto("/card/ZZ9Q4KF1x0nope");
  const panel = page.getByRole("region", { name: "Earn your own" });
  await expect(panel.getByRole("link", { name: "Play Mad Shot" })).toHaveAttribute("href", "/mad-shot");
  await expect(panel.getByRole("button", { name: "Challenge a friend" })).toHaveCount(0);
});

const BOARD = [
  { rank: 1, playerName: "Joker Fan", college: "Devagiri College", score: 83000, submittedAt: "", submittedAtIst: "" },
  { rank: 2, playerName: "Asha", college: "MES College", score: 41250, submittedAt: "", submittedAtIst: "" },
];

test("Leaderboard: only this device's own place offers its card; Escape closes the card, then the board", async ({ page }) => {
  await page.addInitScript((id) => {
    // A card this device was issued earlier, saved the way a successful submit saves it.
    localStorage.setItem("envi9-mad-shot-cards", JSON.stringify([{ cardId: id, playerName: "joker  fan", college: "Devagiri College ", score: 83000 }]));
  }, CARD_ID);
  const api = await mockApi(page, [], BOARD);
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Leaderboard" }).click();
  const board = page.locator(".mw");
  await expect(board.locator(".mw-card[data-place='2'] .mw-name")).toContainText("Asha");
  const mine = board.getByRole("button", { name: "Your card: view or download your certificate" });
  await expect(mine).toHaveCount(1);
  await expect(board.locator(".mw-card[data-place='1'][data-mine]")).toHaveCount(1);
  expect(api.cardCalls).toBe(0); // nothing is fetched until the player asks

  await mine.click();
  const dialog = page.getByRole("dialog", { name: "Your card" });
  await expect(dialog.locator(".ec-name")).toHaveText("Asha <b>Kumar</b>");
  await expect(dialog.getByRole("button", { name: "Close card" })).toBeFocused();
  expect(api.cardCalls).toBe(1);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(board).toBeVisible(); // the board stays; the game did not exit
  await expect(mine).toBeFocused();
});

test("Leaderboard: a stored card for a different score or player shows no button", async ({ page }) => {
  await page.addInitScript((id) => {
    localStorage.setItem("envi9-mad-shot-cards", JSON.stringify([{ cardId: id, playerName: "Joker Fan", college: "Devagiri College", score: 82999 }, { cardId: "notAValid-id", playerName: "Asha", college: "MES College", score: 41250 }]));
  }, CARD_ID);
  await mockApi(page, [], BOARD);
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Leaderboard" }).click();
  await expect(page.locator(".mw-card[data-place='2'] .mw-name")).toContainText("Asha");
  await expect(page.locator(".mw-mine")).toHaveCount(0);
});

test("Game over: a submitted card is remembered (never the phone) and reopens from the board", async ({ page }) => {
  await mockApi(page, [], [{ ...BOARD[0], score: 0 }]);
  await page.goto("/mad-shot?jgq=low");
  await page.getByRole("button", { name: "Start game" }).click();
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
  const scene = page.locator(".go");
  await expect(scene).toHaveAttribute("data-stage", "play");
  await page.locator(".go-hand-caption").click();
  const field = (name: string) => scene.getByRole("textbox", { name, exact: true });
  await field("Name").fill("Joker Fan");
  await page.locator(".go-primary").click();
  await field("WhatsApp / mobile").fill("9876543210");
  await page.locator(".go-primary").click();
  await field("College").fill("Devagiri College");
  await page.locator(".go-primary").click();
  await page.locator(".go-primary").click();
  await expect(scene).toHaveAttribute("data-finished", /.*/, { timeout: 15_000 });

  const stored = await page.evaluate(() => Object.values(localStorage).join("\n"));
  expect(stored).toContain(CARD_ID);
  expect(stored).not.toMatch(/9876543210|98765/);

  const sheet = page.getByRole("dialog", { name: "Leaderboard" });
  const mine = sheet.getByRole("button", { name: "Your card: view or download your certificate" });
  await expect(mine).toBeVisible();
  await mine.click();
  await expect(page.getByRole("dialog", { name: "Your card" }).locator(".ec-name")).toBeVisible();
  // Under the card the board is out of reach until the card closes.
  expect(await page.locator(".mw-modal").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
  await page.getByRole("button", { name: "Close card" }).click();
  await expect(sheet).toBeVisible();
  expect(await page.locator(".mw-modal").evaluate((el) => (el as HTMLElement).inert)).toBe(false);
});
