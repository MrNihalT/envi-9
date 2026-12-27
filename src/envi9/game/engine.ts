import * as THREE from "three";
import { createGameAudio, type Cue } from "./audio";
import { createCombat } from "./combat";
import { CAPTAINS, cycleBeat, GAME_CONFIG as C, order, PEAK, SNIPER, streetZ, survivalWave, WAVES, type Weapon } from "./config";
import { createEffects } from "./effects";
import { createEnemies } from "./enemies";
import { createHud } from "./hud";
import { createInput, type Actions, type LogEntry } from "./input";
import { inspect } from "./inspect";
import { createJokerAnimator } from "./jokerAnimator";
import { createBlender, createLoop, STEP } from "./loop";
import { createPlayer } from "./player";
import { createProjectiles } from "./projectiles";
import { createResolutionGovernor, detectQuality } from "./quality";
import { results, scoreStreet } from "./score";
import { Game, pick, type GameCallbacks, type Phase } from "./state";
import { buildWorld } from "./world";

export type { FeedbackEvent, GameCallbacks, Hud, Phase, Results } from "./state";

const QUIPS = {
  lose: ["Tough crowd.", "Nobody laughs at MY jokes..."],
};

/**
 * "Joker's Last Laugh", put together: the renderer and street, the modules that share one `Game`, and the fixed step
 * that runs them in order. React only receives HUD snapshots when a value changes, plus short-lived feedback events.
 */
export function createJokerGame(canvas: HTMLCanvasElement, callbacks: GameCallbacks, options: { reducedMotion: boolean }) {
  const quality = detectQuality();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality.antialias, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let pixelRatio = Math.min(devicePixelRatio || 1, quality.maxPixelRatio);
  renderer.setPixelRatio(pixelRatio);

  const scene = new THREE.Scene();
  const buildStart = performance.now();
  const world = buildWorld(scene, renderer, quality);
  const buildMs = Math.round(performance.now() - buildStart);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 140);
  const audio = createGameAudio();
  const play = (cue: Cue, left?: number) => {
    if (!silent) audio.play(cue, left);
  };
  /** Development only: a replay or a bot's round makes no sound and tells React nothing. */
  let silent = false;
  const told: GameCallbacks = {
    onPhase: (next) => void (silent || callbacks.onPhase(next)),
    onHud: (state) => void (silent || callbacks.onHud(state)),
    onFeedback: (event) => void (silent || callbacks.onFeedback(event)),
    onResults: (final) => void (silent || callbacks.onResults(final)),
    onReticle: (...at) => void (silent || callbacks.onReticle(...at)),
  };

  const g = new Game({ scene, camera, world, callbacks: told, options, coarse: matchMedia("(pointer: coarse)").matches, play });
  const effects = createEffects(g, quality.muzzleLight);
  const projectiles = createProjectiles(g, effects);
  const enemies = createEnemies(g, projectiles);
  const combat = createCombat(g, effects, projectiles, enemies);
  const player = createPlayer(g);
  const joker = createJokerAnimator(g);
  const hud = createHud(g, projectiles.incoming);
  const setPhase = (next: Phase) => {
    g.phase = next;
    told.onPhase(next);
  };

  /* ---------------------------------------------------------------- input */
  const actions: Actions = {
    aim(x, y) {
      g.aim.x = x;
      g.aim.y = y;
    },
    press: combat.pressTrigger,
    release: combat.releaseTrigger,
    // With the Long Laugh a touch scopes, dragging steers, and lifting the finger fires.
    touch() {
      if (g.weapon === "sniper") combat.pressTrigger();
    },
    lift(tap) {
      if (g.scoped) combat.releaseTrigger();
      else if (tap) combat.shoot();
    },
    weapon: combat.setWeapon,
    nextWeapon: combat.toggleWeapon,
    reload: combat.reload,
    cover: player.cover,
    holdCover: player.holdCover,
    move: player.move,
    step: player.step,
    arrowUp: player.arrowUp,
    letGo: player.letGo,
    releasePeek: player.releasePeek,
    skip(ms) {
      g.focus = Math.max(0, g.focus - ms);
    },
  };
  /** The reticle's last "would hit" state, reused between frames so pointer moves don't flicker it off. */
  let onTarget = false;
  const reticle = () => told.onReticle(input.aim.x * g.size.w, input.aim.y * g.size.h, onTarget, combat.ringPixels());
  const input = createInput(g, canvas, actions, reticle, import.meta.env.DEV);

  /* ---------------------------------------------------------------- the round */
  function begin(n: number) {
    g.index = n;
    g.encounter = survivalWave(n);
    g.world.arrange(g.index);
    g.since = g.clock;
    g.nextSpawn = g.clock + C.opening * 0.65;
    g.toCome = [...g.encounter.roster];
    g.tokens = Array(g.encounter.attackers).fill(0);
    g.runAt = -1;
    g.down = g.spawned = g.lane = g.x = g.peek = g.duck = g.exposeUntil = 0;
    g.hiding = false;
    g.peekHeld = [];
    g.early = null;
    Object.assign(g.streetFrom, { lives: g.lives, pulls: g.pulls, pullsLanded: g.pullsLanded });
    g.z = streetZ(g.index);
    g.world.joker.root.position.set(g.x, 0, g.z);
    g.world.joker.root.rotation.y = 0;
    g.arsenal.supply(n);
    projectiles.clear();
    enemies.clear();
    if (n === 2) g.quip(g.coarse ? "Tap Cover to duck. Hold an arrow to peek." : "Space ducks. Hold A / D to peek.");
    if (n === WAVES.length - 1 || cycleBeat(n) === PEAK || cycleBeat(n) === CAPTAINS) g.play("siren");
  }
  function resetRound(seed: number) {
    g.reset(seed);
    joker.reset();
    effects.reset();
    input.reset();
    loop.resync();
    setPhase("playing");
    begin(0);
    combat.setWeapon("pistol");
    // Shots are aimed through this camera, so it must be in place before the first command.
    player.placeCamera(0);
    hud.emit();
  }
  const finish = () => {
    if (g.phase !== "playing") return;
    g.jokerAnim.final = true;
    g.endAt = g.clock;
    projectiles.clear();
    g.play("gameOver");
    g.quip(pick(QUIPS.lose));
    setPhase("ending");
  };
  function clearStreet() {
    projectiles.clear();
    g.clearLine = scoreStreet(g);
    g.runAt = g.jokerAnim.cheerT = g.clock;
    g.runX = g.x;
    g.hiding = false;
    g.peek = 0;
    g.arsenal.reloadAt = g.arsenal.queued = 0;
    play(g.index === 1 ? "siren" : "laugh");
  }
  const outOfAmmo = () =>
    !projectiles.grenadeLive() && order.every((key) => !g.arsenal.rack[key].loaded && !g.arsenal.rack[key].reserve);

  /** One step of play. Every early `active` check is there because the line before it can end the round or the street. */
  function playStep() {
    if (g.clock >= g.ambient) {
      g.ambient = g.clock + 2900;
      play("city");
    }
    for (const e of g.enemies) enemies.update(e, STEP);
    if (g.active) {
      enemies.enter();
      if (projectiles.stepBolts()) finish();
      if (g.active) projectiles.stepGrenades(combat.blowGrenade);
      if (g.active) {
        g.arsenal.step(g.clock, combat.fireRound);
        combat.stepEarly();
      }
      if (g.active && g.down === g.encounter.roster.length) clearStreet();
      else if (g.active && outOfAmmo()) {
        g.fate = "out of ammunition";
        finish();
      }
    }
    if (!g.active) g.scoped = false;
    else if (!g.scoped) g.focus = Math.min(SNIPER.hold, g.focus + STEP * SNIPER.refill);
  }
  /** Commands of a round being replayed, still to come. */
  let replay: LogEntry[] = [];
  function step() {
    blender.remember();
    input.flush();
    while (replay.length && replay[0][0] <= g.steps) {
      const [, ...command] = replay.shift()!;
      input.apply(command as Parameters<typeof input.apply>[0]);
    }
    if (g.scoped) {
      g.focus = Math.max(0, g.focus - loopCost());
      if (!g.focus) combat.releaseTrigger();
    }
    g.steps++;
    g.vt += STEP;
    if (g.phase === "playing" || g.phase === "ending") g.clock += STEP;
    const { pace, arrived } = player.movement(STEP);
    if (arrived) begin(g.index + 1);
    player.placeCamera(pace);
    const { kick } = g;
    const settling = Math.exp(-STEP / kick.settle);
    kick.tilt *= settling;
    kick.back *= settling;
    const still = options.reducedMotion;
    shake.position.set(0, still ? 0 : Math.sin(g.gait.phase * Math.PI * 4) * pace * 0.04, still ? 0 : kick.back);
    shake.rotation.x = still ? 0 : kick.tilt;
    if (g.phase === "playing") playStep();
    else if (g.phase === "ending" && g.clock - g.endAt > 1700) {
      if (!silent) told.onResults(results(g));
      setPhase("over");
    }
    combat.updateAimPoint();
    joker.animate(STEP, pace);
    world.update(g.vt, STEP, options.reducedMotion);
    settle();
    effects.update(STEP);
  }
  /** Shots are tested against these positions, so they are brought up to date after every step. */
  function settle() {
    camera.updateMatrixWorld();
    world.joker.root.updateMatrixWorld(true);
    for (const e of g.enemies) if (e.rig.root.visible) e.rig.root.updateMatrixWorld(true);
  }

  /* ---------------------------------------------------------------- drawing */
  const j = world.joker;
  /** Camera shake: added to the view only while a frame is drawn, so it never moves the aim. */
  const shake = new THREE.Object3D();
  const blender = createBlender([
    camera,
    shake,
    ...[j.root, j.torso, j.head, j.shoulder, j.leftArm, j.tails, j.gun, j.shotgun, j.burst, j.sniper, j.launcher, ...g.legs(j.root)],
    ...world.enemies.flatMap(({ root, body, spine, head, armL, armR }) =>
      [root, body, spine, head, armL, armR, ...g.legs(root)].filter((o): o is THREE.Object3D => !!o),
    ),
    ...projectiles.moving,
  ]);
  const render = (alpha: number) => {
    blender.show(alpha);
    camera.position.y += shake.position.y;
    camera.position.z += shake.position.z;
    camera.rotation.x += shake.rotation.x;
    renderer.render(scene, camera);
    if (blender.restore()) settle();
  };
  function resize() {
    g.size.w = Math.max(1, canvas.clientWidth);
    g.size.h = Math.max(1, canvas.clientHeight);
    renderer.setSize(g.size.w, g.size.h, false);
    camera.aspect = g.size.w / g.size.h;
    camera.fov = camera.aspect < 0.85 ? 57 : 47;
    camera.updateProjectionMatrix();
  }
  const govern = createResolutionGovernor(pixelRatio, Math.min(pixelRatio, quality.minPixelRatio), pixelRatio);
  /** Moves the pixel ratio with the frame rate, within the tier's limits; gameplay is untouched. */
  const adapt = (time: number, dt: number) => {
    const next = govern(time, dt);
    if (!next) return;
    pixelRatio = next;
    renderer.setPixelRatio(pixelRatio);
    resize();
  };
  const cost = { logic: 0, render: 0 };
  /** Slow motion: a step stands for more real time while the Long Laugh is up. */
  const loopCost = () => (g.scoped ? STEP / SNIPER.timeScale : STEP);
  let logicFrom = 0,
    lastAlpha = 1;
  const loop = createLoop({
    step,
    cost: loopCost,
    skipped(ms) {
      if (g.scoped) input.push("skip", ms);
    },
    idle() {
      logicFrom = performance.now();
      return g.phase === "paused" || g.phase === "over";
    },
    draw(alpha, time, dt) {
      hud.emit();
      if (g.phase === "playing") {
        onTarget = combat.onTarget();
        reticle();
      } else onTarget = false;
      const drawFrom = performance.now();
      render((lastAlpha = alpha));
      // Rolling CPU cost per frame (test hook only).
      cost.logic += (drawFrom - logicFrom - cost.logic) * 0.05;
      cost.render += (performance.now() - drawFrom - cost.render) * 0.05;
      adapt(time, dt);
    },
  });
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);
  resize();

  // Pause when the tab hides or the window loses focus; never resume without the player.
  const onVisibility = () => {
    if (document.hidden) {
      if (g.phase === "playing") api.pause();
      audio.suspend();
      loop.stop();
    } else loop.start();
  };
  const onBlur = () => {
    if (g.phase === "playing") api.pause();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);

  /** Development only: the part of a `debugAdvance` too short for a whole step, carried to the next one. */
  let owed = 0;
  let disposed = false;
  const api = {
    /** Starts (or restarts) a round. Call from a click so audio may unlock. The seed fixes everything chance decides. */
    startRound(seed = Math.floor(Math.random() * 2 ** 32)) {
      audio.unlock();
      play("button");
      resetRound(seed);
      play("laugh");
      g.quip("Showtime! HAHAHA!");
    },
    pause() {
      if (g.phase !== "playing") return;
      setPhase("paused");
      audio.suspend();
      input.clear();
      g.scoped = false;
      player.releasePeek();
      render(lastAlpha);
    },
    resume() {
      if (g.phase !== "paused") return;
      loop.resync();
      audio.resume();
      setPhase("playing");
    },
    /** Press and release at once (keyboard-free callers and tests); a Long Laugh fires without the slow motion. */
    fire() {
      input.push("press");
      input.push("release");
    },
    pressTrigger: () => input.push("press"),
    releaseTrigger: () => input.push("release"),
    arrowDown: (direction: number) => input.push("step", direction),
    arrowUp: (direction: number, quick: boolean) => input.push("arrowUp", direction, quick),
    setWeapon: (next: Weapon) => input.push("weapon", next),
    toggleWeapon: () => input.push("nextWeapon"),
    reload: () => input.push("reload"),
    cover: (value?: boolean) => input.push("cover", value),
    move: (direction: number, fast = false) => input.push("move", direction, fast),
    releasePeek: () => input.push("releasePeek"),
    /** Unmuting mid-round also wakes audio that a pause left suspended while muted. */
    setMuted(value: boolean) {
      audio.setMuted(value);
      if (!value && g.phase === "playing") audio.resume();
    },
    button() {
      play("button");
    },
    /** The quality tier in use (for the HUD and tests). */
    tier: quality.tier,
    dispose() {
      disposed = true;
      loop.stop();
      input.dispose();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      observer.disconnect();
      audio.dispose();
      projectiles.dispose();
      effects.dispose();
      world.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },

    /** The round as plain data. Input still waiting for the next step is applied first, exactly as that step would. */
    debug() {
      input.flush();
      return inspect(g, hud, combat);
    },
    stats() {
      return { buildMs, pixelRatio, ...cost, ...renderer.info.render };
    },
    aimAt: input.setAim,
    /** Development only: jumps to a wave with fresh lives and ammunition (the benchmark and tests start there). */
    debugWave(level: number, seed = 1) {
      if (!import.meta.env.DEV) return;
      resetRound(seed);
      begin(level - 1);
      player.placeCamera(0);
      hud.emit();
    },
    /** Development only: draws one frame now and reports what it cost and what it was made of. */
    debugFrame() {
      if (!import.meta.env.DEV) return null;
      const start = performance.now();
      renderer.render(scene, camera);
      const ms = performance.now() - start;
      const parts: Record<string, number> = {};
      for (const top of scene.children) {
        if (!top.visible) continue;
        const name = top.name || top.type;
        top.traverseVisible((o) => {
          if ((o as THREE.Mesh).isMesh || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine)
            parts[name] = (parts[name] ?? 0) + 1;
        });
      }
      const { calls, triangles } = renderer.info.render;
      return { calls, triangles, programs: renderer.info.programs?.length ?? 0, ms, parts };
    },
    /** Development only: plays `ms` of game time at once. */
    debugAdvance(ms: number) {
      if (!import.meta.env.DEV) return;
      for (owed += ms; owed > 1e-6 && (g.phase === "playing" || g.phase === "ending"); owed -= STEP) step();
      hud.emit();
    },
    /** Development only: every command of this round so far, with the step it was applied at. */
    debugLog: (): LogEntry[] => {
      input.flush();
      return [...input.log()];
    },
    /**
     * Development only: plays one round without drawing it, as fast as it will go. `think` gets the live game before
     * every step and answers with commands.
     */
    debugPlay(seed: number, think: (g: Game, push: typeof input.push) => void, maxSteps: number) {
      if (!import.meta.env.DEV) return null;
      silent = true;
      resetRound(seed);
      while (g.phase === "playing" && g.steps < maxSteps) {
        think(g, input.push);
        step();
      }
      silent = false;
      const { fate, score, shots, landed, clock, index, lives } = g;
      return { fate: g.phase === "playing" ? "" : fate, score, shots, landed, clock, wave: index + 1, lives, rack: g.arsenal.rack };
    },
    /**
     * Development only: plays a seed and a command log again, feeding the loop frames of 1000 / `fps` ms until `steps`
     * steps have run or the round is over.
     */
    debugReplay(o: { seed: number; log: LogEntry[]; fps: number; steps: number }) {
      if (!import.meta.env.DEV) return null;
      silent = true;
      resetRound(o.seed);
      replay = [...o.log];
      while (g.steps < o.steps && (g.phase === "playing" || g.phase === "ending")) {
        const alpha = loop.advance(1000 / o.fps);
        // Whatever drawing does to the scene, the next step must not notice.
        blender.show(alpha);
        scene.updateMatrixWorld(true);
        if (blender.restore()) settle();
      }
      replay = [];
      silent = false;
      return { phase: g.phase, steps: g.steps, score: g.score, wave: g.index + 1, lives: g.lives, shots: g.shots, hits: g.hits, x: g.x };
    },
  };
  // Everything is compiled and uploaded behind the title screen: once now, and again when the models have arrived.
  combat.updateAimPoint();
  world.warmUp(camera);
  void world.loaded.then(() => {
    if (disposed) return;
    world.warmUp(camera);
    callbacks.onReady?.();
  });
  setPhase("title");
  hud.emit();
  loop.start();
  return api;
}
export type JokerGame = ReturnType<typeof createJokerGame>;
