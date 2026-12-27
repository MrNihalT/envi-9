/* global Response, DOMException, AbortController */
// Scoreboard client, validation and error copy. Every request goes to a mock fetch: nothing reaches the real API.
// Run: node --test tests/scoreboard.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, createScoreboardClient, REQUEST_TIMEOUT_MS } from "../src/envi9/scoreboard/client.ts";
import { describeSubmitError } from "../src/envi9/scoreboard/messages.ts";
import { fieldProblem, gameDuration, isValidScore, validatePlayer } from "../src/envi9/scoreboard/validation.ts";

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

function mockClient(respond) {
  const calls = [];
  const client = createScoreboardClient("https://scores.test", async (url, init) => {
    calls.push({ url, init });
    return respond(url, init);
  });
  return { client, calls };
}

test("getLeaderboard unwraps the data envelope", async () => {
  const { client, calls } = mockClient(() =>
    json(200, { success: true, data: { limit: 3, leaderboard: [{ rank: 1, playerName: "Asha", college: "ABC", score: 1200, submittedAt: "x" }] } }),
  );
  const data = await client.getLeaderboard();
  assert.equal(calls[0].url, "https://scores.test/api/leaderboard");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.body, undefined);
  assert.equal(data.leaderboard[0].playerName, "Asha");
});

test("startGameSession posts with no body", async () => {
  const { client, calls } = mockClient(() => json(201, { success: true, data: { sessionToken: "v1.a.b", issuedAt: "i", expiresAt: "e" } }));
  const session = await client.startGameSession();
  assert.equal(calls[0].url, "https://scores.test/api/sessions");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.body, undefined);
  assert.equal(session.sessionToken, "v1.a.b");
});

test("submitScore sends JSON with exactly the allowed keys", async () => {
  const { client, calls } = mockClient(() =>
    json(201, { success: true, data: { playerName: "A", college: "C", score: 5, submittedAt: "s", isPersonalBest: true, inTopThree: false, leaderboardRank: null } }),
  );
  await client.submitScore({ sessionToken: "t", playerName: "A", pin: "4826", college: "C", score: 5, gameDurationSeconds: 12, extra: "nope" });
  assert.equal(calls[0].init.headers["Content-Type"], "application/json");
  assert.deepEqual(Object.keys(JSON.parse(calls[0].init.body)).sort(), ["college", "gameDurationSeconds", "pin", "playerName", "score", "sessionToken"]);
  await client.submitScore({ sessionToken: "t", playerName: "A", pin: "4826", college: "C", score: 5 });
  assert.equal("gameDurationSeconds" in JSON.parse(calls[1].init.body), false);
});

test("error envelopes become ApiError with code, details and Retry-After", async () => {
  const { client } = mockClient(() =>
    json(429, { success: false, error: { code: "RATE_LIMITED", message: "Slow down", details: [{ field: "pin", message: "bad" }, { nope: 1 }] } }, { "Retry-After": "42" }),
  );
  await assert.rejects(client.getLeaderboard(), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 429);
    assert.equal(error.code, "RATE_LIMITED");
    assert.equal(error.message, "Slow down");
    assert.deepEqual(error.details, [{ field: "pin", message: "bad" }]);
    assert.equal(error.retryAfter, 42);
    return true;
  });
});

test("non-JSON, non-2xx and network failures are typed", async () => {
  const html = mockClient(() => new Response("<html>", { status: 502 }));
  await assert.rejects(html.client.getLeaderboard(), { code: "INVALID_RESPONSE", status: 502 });
  const bare = mockClient(() => json(500, { oops: true }));
  await assert.rejects(bare.client.getLeaderboard(), { code: "HTTP_500", status: 500 });
  const notSuccess = mockClient(() => json(200, { success: false }));
  await assert.rejects(notSuccess.client.getLeaderboard(), { code: "HTTP_200" });
  const offline = mockClient(() => Promise.reject(new TypeError("Failed to fetch")));
  await assert.rejects(offline.client.getLeaderboard(), { code: "NETWORK_ERROR", status: 0 });
});

test("requests time out after ten seconds and honour caller aborts", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const hang = (_url, init) =>
    new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError"))));
  const { client } = mockClient(hang);
  const pending = client.getLeaderboard();
  t.mock.timers.tick(REQUEST_TIMEOUT_MS);
  await assert.rejects(pending, { code: "TIMEOUT" });
  const controller = new AbortController();
  const cancelled = client.getLeaderboard(controller.signal);
  controller.abort();
  await assert.rejects(cancelled, { code: "ABORTED" });
});

test("PINs follow the server's rule: 4 digits, none of the obvious ones", () => {
  for (const ok of ["4826", "0912", "2468", "1212", "1235"]) assert.equal(fieldProblem("pin", ok), null, ok);
  for (const bad of ["", "482", "48261", "48a6", "٤٨٢٦", "0000", "7777", "1234", "6789", "4321"]) assert.ok(fieldProblem("pin", bad), bad);
});

test("player validation trims and enforces length limits", () => {
  const { errors, clean } = validatePlayer({ playerName: "  Asha ", pin: " 4826 ", college: " ABC College " });
  assert.deepEqual(errors, {});
  assert.deepEqual(clean, { playerName: "Asha", pin: "4826", college: "ABC College" });
  const bad = validatePlayer({ playerName: "   ", pin: "123", college: "x".repeat(121) });
  assert.deepEqual(Object.keys(bad.errors).sort(), ["college", "pin", "playerName"]);
  assert.ok(validatePlayer({ playerName: "x".repeat(51), pin: "4826", college: "C" }).errors.playerName);
});

test("score and duration limits", () => {
  assert.ok(isValidScore(0) && isValidScore(1_000_000));
  assert.ok(!isValidScore(-1) && !isValidScore(1_000_001) && !isValidScore(1.5));
  assert.equal(gameDuration(0, 200), 1);
  assert.equal(gameDuration(1000, 181_400), 180);
  assert.equal(gameDuration(0, 5_000_000), 3600);
});

test("each server error maps to the right player-facing state", () => {
  const e = (code, extra = {}) => new ApiError(extra.status ?? 400, code, "server text", extra.details, extra.retryAfter ?? null);
  const validation = describeSubmitError(e("VALIDATION_ERROR", { details: [{ field: "pin", message: "Bad PIN" }, { field: "score", message: "Bad score" }] }));
  assert.deepEqual(validation.fieldErrors, { pin: "Bad PIN" });
  assert.match(validation.message, /Bad score/);
  assert.equal(validation.lock, false);
  assert.deepEqual(describeSubmitError(e("GAME_TOO_SHORT")), { message: "That game was too short to count.", fieldErrors: {}, lock: true, retry: false, waitSeconds: 0 });
  assert.equal(describeSubmitError(e("INVALID_SESSION")).message, "Please play a new game to submit a score.");
  assert.equal(describeSubmitError(e("SESSION_ALREADY_USED")).lock, true);
  assert.equal(describeSubmitError(e("RATE_LIMITED", { retryAfter: 17 })).waitSeconds, 17);
  assert.equal(describeSubmitError(e("TOO_MANY_SUBMISSIONS")).waitSeconds, 60);
  assert.equal(describeSubmitError(e("SUBMISSIONS_UNAVAILABLE")).message, "Score submission is temporarily unavailable.");
  assert.equal(describeSubmitError(e("NETWORK_ERROR")).retry, true);
  assert.equal(describeSubmitError(e("INVALID_DURATION")).lock, false);
  assert.equal(describeSubmitError(new Error("x")).retry, false);
});

test("leaderboard portraits: three different mugshots per board, every listed file exists", async () => {
  const { existsSync } = await import("node:fs");
  const { MUGSHOTS, pickMugshots } = await import("../src/envi9/scoreboard/scene/mugshots.ts");
  assert.ok(MUGSHOTS.length >= 3);
  for (const name of MUGSHOTS) assert.ok(existsSync(`public/envi9${name}`), name);
  for (let round = 0; round < 50; round++) {
    const picked = pickMugshots(3);
    assert.equal(picked.length, 3);
    assert.equal(new Set(picked).size, 3);
    for (const url of picked) assert.match(url, /^\/images\/characters\/web\/[\w-]+\.webp$/);
  }
  let seed = 7;
  const seeded = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const first = pickMugshots(3, seeded);
  seed = 7;
  assert.deepEqual(pickMugshots(3, seeded), first);
  const seen = new Set(Array.from({ length: 200 }, () => pickMugshots(3)).flat());
  assert.equal(seen.size, MUGSHOTS.length); // every portrait gets its turn
});

test("calling card portraits and seals: from their lists, never the same one twice in a row", async () => {
  const { MUGSHOTS, SEALS, pickCallingCardArt, pickSeal, portraitFocus } = await import("../src/envi9/scoreboard/scene/mugshots.ts");
  const store = new Map();
  const before = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
  });
  try {
    for (const [list, pick] of [[MUGSHOTS, pickCallingCardArt], [SEALS, pickSeal]]) {
      let last = null;
      const seen = new Set();
      for (let i = 0; i < 400; i++) {
        const item = pick();
        assert.ok(list.includes(item));
        assert.notEqual(item, last);
        seen.add(item);
        last = item;
      }
      assert.equal(seen.size, list.length);
    }
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: before });
  }
  for (const art of MUGSHOTS) {
    const { x, y, zoom } = portraitFocus(art);
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100 && zoom >= 1, art);
  }
});
