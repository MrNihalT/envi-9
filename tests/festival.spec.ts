import { setTimeout as delay } from "node:timers/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";

test.describe.configure({ timeout: 75_000 });

async function openFestival(page: Page, path = "/") {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator("#event-files")).toBeAttached();
  // Headless WebGL can spend extra time compiling the first scene in software.
  await expect(page.locator(".intro-overlay")).toBeHidden({ timeout: 30_000 });
  await expect(page.locator(".envi9")).not.toHaveAttribute("inert", "");
}

test("Browse events and the mobile Events link open the event directory", async ({ page }) => {
  await openFestival(page);
  const eventFiles = page.locator("#event-files");

  await page.getByRole("link", { name: /quick register/i }).tap();
  await expect(page).toHaveURL(/#event-files$/);
  await expect(eventFiles.getByRole("heading")).toBeInViewport();
  await expect(eventFiles.getByRole("button", { name: /open the .* event file/i })).toHaveCount(10);

  await eventFiles.getByRole("button", { name: /open the Hackathon event file/i }).tap();
  const dialog = page.getByRole("dialog", { name: "Hackathon event card" });
  await expect(dialog).toBeVisible();
  const register = dialog.getByRole("link", { name: /register for hackathon/i });
  await expect(register).toHaveAttribute("href", /^https:\/\/airtable\.com\/.+\/form$/);
  await expect(register).toHaveAttribute("target", "_blank");
  await dialog.getByRole("button", { name: "Close event card" }).tap();
  await expect(dialog).toBeHidden();

  await openFestival(page);
  await page.getByRole("button", { name: "Open menu" }).tap();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Events", exact: true }).tap();
  await expect(page).toHaveURL(/#event-files$/);
  await expect(eventFiles.getByRole("heading")).toBeInViewport();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeHidden();
});

test("keyboard users can skip navigation, use schedule tabs, and close event details", async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openFestival(page);

  const skip = page.getByRole("link", { name: "Skip to content" });
  // WebKit's default tab policy can skip links. Activate the skip link with the keyboard in both engines.
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  const dayOne = page.getByRole("tab", { name: /school science fest/i });
  const dayTwo = page.getByRole("tab", { name: /envi events/i });
  await dayTwo.press("Home");
  await expect(dayOne).toBeFocused();
  await expect(dayOne).toHaveAttribute("aria-selected", "true");
  await dayOne.press("ArrowRight");
  await expect(dayTwo).toBeFocused();
  await expect(dayTwo).toHaveAttribute("aria-selected", "true");

  const eventCard = page.getByRole("button", { name: /open the Hackathon event file/i });
  await eventCard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Hackathon event card" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close event card" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(eventCard).toBeFocused();
});

test("reduced motion skips the intro and keeps the archive manually navigable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openFestival(page, "/#past-events");

  const archive = page.getByRole("region", { name: "Revisit a moment." });
  const stage = archive.getByRole("group", { name: "Archive cards" });
  await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(0);
  await expect(page.locator(".asylum-stage")).toHaveCSS("position", "relative");
  await expect(archive.getByRole("button", { name: /carousel/i })).toHaveCount(0);
  await expect(archive.getByRole("heading", { name: "On stage" })).toBeInViewport();
  await stage.press("ArrowRight");
  await expect(archive.getByRole("heading", { name: "Archive reel 01" })).toBeVisible();
  await expect(stage.locator(".archive-card:not([aria-hidden]) img")).toBeVisible();
  await expect(stage.locator("video")).toHaveCount(0);
});

type Point = { x: number; y: number };

async function swipe(page: Page, target: Locator, engine: string, direction: "left" | "right" | "up") {
  const bounds = await target.boundingBox();
  if (!bounds) throw new Error("The swipe target is outside the archive stage");

  const vertical = direction === "up";
  const from = {
    x: bounds.x + bounds.width * (direction === "left" ? 0.82 : vertical ? 0.5 : 0.18),
    y: bounds.y + bounds.height * (vertical ? 0.75 : 0.4),
  };
  const dx = vertical ? 1 : bounds.width * (direction === "left" ? -0.64 : 0.64);
  const dy = vertical ? -Math.min(105, bounds.height * 0.63) : -2;
  const points: Point[] = Array.from({ length: 7 }, (_, index) => ({
    x: Math.round(from.x + dx * index / 6),
    y: Math.round(from.y + dy * index / 6),
  }));

  if (engine === "chromium") {
    const session = await page.context().newCDPSession(page);
    try {
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [points[0]] });
      for (const point of points.slice(1)) {
        await delay(32);
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    } finally {
      await session.detach();
    }
    return;
  }

  // The Windows WebKit port cannot construct Touch objects. Exercise the app's touch-event handlers directly.
  const claimed = await target.evaluate(async (element, path) => {
    function dispatch(type: string, point: Point) {
      const touch = { identifier: 1, target: element, clientX: point.x, clientY: point.y };
      const touches = type === "touchend" ? [] : [touch];
      const event = new Event(type, { bubbles: true, cancelable: true, composed: true });
      Object.defineProperties(event, {
        touches: { value: touches },
        targetTouches: { value: touches },
        changedTouches: { value: [touch] },
      });
      element.dispatchEvent(event);
      return event.defaultPrevented;
    }

    dispatch("touchstart", path[0]);
    let canceled = false;
    for (const point of path.slice(1)) {
      await new Promise(resolve => setTimeout(resolve, 32));
      canceled = dispatch("touchmove", point) || canceled;
    }
    dispatch("touchend", path[path.length - 1]);
    return canceled;
  }, points);
  expect(claimed).toBe(!vertical);
}

test("touch swipes work across photos and films while vertical scrolling stays available", async ({ page, browserName }) => {
  await openFestival(page);
  const archive = page.getByRole("region", { name: "Revisit a moment." });
  const stage = archive.getByRole("group", { name: "Archive cards" });

  // Pause before scrolling to the archive, where autoplay would otherwise start.
  await archive.getByRole("button", { name: "Pause carousel" }).evaluate(button => (button as HTMLButtonElement).click());
  await expect(archive.getByRole("button", { name: "Resume carousel" })).toBeVisible();
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toBeInViewport({ ratio: 0.9 });
  await expect(archive.getByRole("heading", { name: "On stage" })).toBeVisible();

  const photo = stage.locator(".archive-card:not([aria-hidden]) .archive-card-media");
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await swipe(page, photo, browserName, "up");
  if (browserName === "chromium") {
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore);
  }
  await expect(archive.getByRole("heading", { name: "On stage" })).toBeVisible();

  await stage.scrollIntoViewIfNeeded();
  await swipe(page, photo, browserName, "left");
  await expect(archive.getByRole("heading", { name: "Archive reel 01" })).toBeVisible();
  const film = stage.locator(".archive-video-swipe");
  await expect(film).toBeVisible();
  await swipe(page, film, browserName, "right");
  await expect(archive.getByRole("heading", { name: "On stage" })).toBeVisible();
});
