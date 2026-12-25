/* global Response, URL */
// Certificate card: the seeded pattern, the real QR code, link parsing and the card lookup. No network.
// Run: node --test tests/card.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { style, shortCode } from "../src/envi9/scoreboard/card/cardStyle.ts";
import { cardDisplayUrl, cardIdFromPath, cardQr, cardVerifyUrl, isCardId, qrPath, shareText } from "../src/envi9/scoreboard/card/links.ts";
import { createScoreboardClient } from "../src/envi9/scoreboard/client.ts";
import { describeCardError } from "../src/envi9/scoreboard/messages.ts";

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

test("style('q7Xk2LmP9vRt4WcZ') matches the brief", () => {
  const s = style("q7Xk2LmP9vRt4WcZ");
  assert.equal(s.suit, "♠");
  assert.equal(s.front.length, 2);
  assert.equal(s.back.length, 4);
  assert.equal(s.front[0].color, "hsl(281 82% 32%)");
});

test("the port draws exactly what the reference card.js draws, for any seed", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(new URL("../docs/envi9-card-reference/card/card.js", import.meta.url), "utf8"), sandbox);
  const reference = sandbox.window.EnviCard;
  const seeds = ["q7Xk2LmP9vRt4WcZ", "Hb3nV8sQe1JpK6yD", "tR5wZc9LmA2fX7gU", "Mk8pD4xYn0bS3eQv", "", "a", "opaque-seed-✓"];
  for (let i = 0; i < 60; i++) seeds.push(Math.random().toString(36).slice(2) + i);
  for (const seed of seeds) {
    // JSON round trip: the vm context's arrays have a different prototype.
    assert.deepEqual(style(seed), JSON.parse(JSON.stringify(reference.style(seed))), seed);
    assert.equal(shortCode(seed), reference.shortCode(seed));
  }
});

test("rings stay within the reference ranges", () => {
  for (const seed of ["q7Xk2LmP9vRt4WcZ", "Hb3nV8sQe1JpK6yD", "x", "y", "z"]) {
    const s = style(seed);
    assert.ok(s.front.length >= 1 && s.front.length <= 4);
    assert.ok(s.back.length >= 2 && s.back.length <= 5);
    for (const ring of [...s.front, ...s.back]) {
      assert.ok(ring.paths.length >= 6 && ring.paths.length <= 21);
      assert.ok(ring.duration >= 10 && ring.duration <= 32);
      assert.ok(ring.delay <= 0 && ring.delay >= -ring.duration);
    }
    for (const ring of s.front) assert.match(ring.color, /^hsl\(\d+ \d+% (3[2-9]|4[01])%\)$/);
    for (const ring of s.back) assert.match(ring.color, /^hsl\(\d+ \d+% (5[89]|6\d|7[01])%\)$/);
  }
});

test("same seed, same card; styleSeed differs from cardId only when the API sends one", () => {
  assert.deepEqual(style("Hb3nV8sQe1JpK6yD"), style("Hb3nV8sQe1JpK6yD"));
  assert.notDeepEqual(style("Hb3nV8sQe1JpK6yD"), style("Hb3nV8sQe1JpK6yE"));
  assert.equal(shortCode("q7Xk2LmP9vRt4WcZ"), "ENVI-Q7XK-2LMP");
});

test("the QR code is real: version 3, finder patterns in three corners, encodes the verify URL", () => {
  const qr = cardQr("q7Xk2LmP9vRt4WcZ");
  assert.equal(qr.size, 29);
  const finder = (ox, oy) => {
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 7; x++) {
        const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3));
        assert.equal(qr.dark(ox + x, oy + y), ring !== 2, `finder at ${ox},${oy}`);
      }
  };
  finder(0, 0);
  finder(22, 0);
  finder(0, 22);
  // Timing patterns: row 6 and column 6 alternate between the finders.
  for (let i = 8; i <= 20; i++) {
    assert.equal(qr.dark(i, 6), i % 2 === 0, `timing row at ${i}`);
    assert.equal(qr.dark(6, i), i % 2 === 0, `timing column at ${i}`);
  }
  assert.notDeepEqual(qrPath(cardQr("q7Xk2LmP9vRt4WcZ")), qrPath(cardQr("Hb3nV8sQe1JpK6yD")));
  assert.equal(cardVerifyUrl("q7Xk2LmP9vRt4WcZ"), "https://envifest.in/card/q7Xk2LmP9vRt4WcZ");
  assert.equal(cardDisplayUrl("q7Xk2LmP9vRt4WcZ"), "envifest.in/card/q7Xk2LmP9vRt4WcZ");
});

test("card IDs, paths and the share text", () => {
  assert.ok(isCardId("q7Xk2LmP9vRt4WcZ"));
  for (const bad of ["", "short", "has space x", "<script>x</script>", "a".repeat(65), "../../etc"]) assert.ok(!isCardId(bad), bad);
  assert.equal(cardIdFromPath("/card/q7Xk2LmP9vRt4WcZ"), "q7Xk2LmP9vRt4WcZ");
  assert.equal(cardIdFromPath("/card/q7Xk2LmP9vRt4WcZ/"), "q7Xk2LmP9vRt4WcZ");
  assert.equal(cardIdFromPath("/card/"), null);
  assert.equal(cardIdFromPath("/cards/abc"), null);
  assert.equal(shareText(12450, "q7Xk2LmP9vRt4WcZ"), "My ENVI 9 score: 12,450. Verify: https://envifest.in/card/q7Xk2LmP9vRt4WcZ");
});

test("getCard reads the card and maps CARD_NOT_FOUND apart from other failures", async () => {
  const card = {
    cardId: "q7Xk2LmP9vRt4WcZ",
    styleSeed: "seed",
    playerName: "Asha Kumar",
    college: "ABC College",
    score: 12450,
    issuedRank: 1,
    currentRank: 2,
    submittedAt: "2026-12-24T10:15:30.123Z",
    submittedAtIst: "24 Dec 2026, 3:45 pm",
  };
  const urls = [];
  const client = createScoreboardClient("https://scores.test", async (url) => {
    urls.push(url);
    if (url.endsWith("/q7Xk2LmP9vRt4WcZ")) return json(200, { success: true, data: card });
    if (url.endsWith("/missing1234")) return json(404, { success: false, error: { code: "CARD_NOT_FOUND", message: "No such card." } });
    return json(404, { success: false, error: { code: "NOT_FOUND", message: "Route not found." } });
  });
  assert.deepEqual(await client.getCard("q7Xk2LmP9vRt4WcZ"), card);
  assert.equal(urls[0], "https://scores.test/api/cards/q7Xk2LmP9vRt4WcZ");
  await client.getCard("missing1234").then(
    () => assert.fail("should reject"),
    (error) => assert.deepEqual(describeCardError(error), { kind: "notfound" }),
  );
  // A missing route (the backend not deployed yet) is an error to retry, never "not issued by ENVI 9".
  await client.getCard("anything12").then(
    () => assert.fail("should reject"),
    (error) => assert.equal(describeCardError(error).kind, "error"),
  );
});

test("my cards: remembered per device, matched to leaderboard places, never more than 12", async () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
  };
  const { rememberCard, loadMyCards, findMyCard } = await import("../src/envi9/scoreboard/card/myCards.ts");
  const result = (cardId, score) => ({ playerName: "Joker  Fan", college: "Devagiri College", score, submittedAt: "", isPersonalBest: true, inTopThree: true, leaderboardRank: 1, cardId });

  rememberCard(result("q7Xk2LmP9vRt4WcZ", 83000));
  rememberCard(result("q7Xk2LmP9vRt4WcZ", 83000)); // the same card twice is stored once
  rememberCard(result("bad-id", 10)); // not a card ID: ignored
  rememberCard({ ...result(undefined, 5) }); // no card issued: ignored
  assert.deepEqual(loadMyCards(), [{ cardId: "q7Xk2LmP9vRt4WcZ", playerName: "Joker  Fan", college: "Devagiri College", score: 83000 }]);
  assert.ok(!store.get("envi9-mad-shot-cards").includes("phone"));

  const cards = loadMyCards();
  assert.equal(findMyCard({ playerName: "joker fan", college: " Devagiri College", score: 83000 }, cards), "q7Xk2LmP9vRt4WcZ");
  assert.equal(findMyCard({ playerName: "Joker Fan", college: "Devagiri College", score: 82999 }, cards), null);
  assert.equal(findMyCard({ playerName: "Someone Else", college: "Devagiri College", score: 83000 }, cards), null);

  for (let i = 0; i < 20; i++) rememberCard(result(`card${String(i).padStart(6, "0")}`, i));
  const kept = loadMyCards();
  assert.equal(kept.length, 12);
  assert.equal(kept[0].cardId, "card000019"); // newest first

  store.set("envi9-mad-shot-cards", "{not json");
  assert.deepEqual(loadMyCards(), []);
  store.set("envi9-mad-shot-cards", JSON.stringify([{ cardId: "<script>", playerName: "x", college: "y", score: 1 }, { cardId: "abcdefgh12" }]));
  assert.deepEqual(loadMyCards(), []);
  delete globalThis.localStorage;
});

// Phone deck: random layouts on an even grid.
import { ALL_LAYOUTS, AREA, DECK_ART, areasOf, artFor, dealDeck, shapesOf } from "../src/envi9/scoreboard/card/factDeck.ts";

test("every deck layout tiles its grid exactly, with all seven facts in rectangles", () => {
  const facts = Object.values(AREA).sort().join("");
  for (const [cols, layouts] of [[4, ALL_LAYOUTS.four], [3, ALL_LAYOUTS.three]]) {
    for (const layout of layouts) {
      const rows = layout.map((row) => row.split(" "));
      // Every row fills every column: no holes, no ragged rows.
      for (const row of rows) assert.equal(row.length, cols, layout.join(" / "));
      assert.equal([...new Set(rows.flat())].sort().join(""), facts, layout.join(" / "));
      // Each fact covers a full rectangle (what grid-template-areas requires).
      for (const name of new Set(rows.flat())) {
        const cells = rows.flatMap((row, y) => row.map((cell, x) => (cell === name ? [x, y] : null)).filter(Boolean));
        const xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y);
        const width = Math.max(...xs) - Math.min(...xs) + 1, height = Math.max(...ys) - Math.min(...ys) + 1;
        assert.equal(cells.length, width * height, `${name} in ${layout.join(" / ")}`);
      }
      // The college always gets room: never a single card.
      assert.notEqual(shapesOf(layout).c, "single", layout.join(" / "));
    }
  }
});

test("deck art suits each card's shape, never repeats, and never uses the football poster", () => {
  assert.ok(DECK_ART.every((src) => src.startsWith("/images/characters/web/") && src.endsWith(".webp")));
  assert.ok(!DECK_ART.some((src) => /messi|efootball/i.test(src)));
  for (let seed = 1; seed <= 60; seed++) {
    let state = seed;
    const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
    const deal = dealDeck(random);
    for (const layout of [deal.layout4, deal.layout3]) {
      const { shapes, art } = artFor(layout, deal);
      const images = Object.values(art);
      assert.equal(new Set(images).size, images.length, "no image twice in one deal");
      for (const [name, shape] of Object.entries(shapes)) {
        if (shape === "full") assert.match(art[name], /107eb52684123b00ac25fffc4f03d779/);
        else if (shape === "wide") assert.ok(!/(harley|riddler|penguin|joker-dc|quinn|constantine)/.test(art[name]), `${name} wide got a portrait`);
      }
    }
  }
  // A missing fact leaves its cell empty instead of breaking the grid.
  assert.equal(areasOf(["p c c s", "n r d k"], new Set(["p", "c", "s", "n", "r", "k"])), '"p c c s" "n r . k"');
});
