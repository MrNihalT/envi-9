import * as THREE from "three";
import { createGameAudio, type Cue } from "./audio";
import { BURST_WORDS, ENEMY_TYPES, GAME_CONFIG as C, SHOTGUN, comboMultiplier, maxActiveEnemies, type EnemyKind, type Weapon } from "./config";
import { detectQuality } from "./quality";
import { buildWorld, type EnemyRig, type SpawnPoint } from "./world";

/**
 * "Joker's Last Laugh": one authoritative loop owns gameplay, animation and rendering. React only receives
 * HUD snapshots when a value changes, plus short-lived feedback events (bursts, popups, quips).
 *
 * Gameplay runs on `clock` (frozen while paused); visual animation runs on `vt`, which also stops while
 * paused, so nothing jumps on resume. Every blend is frame-rate independent (exponential damping by dt).
 */

export type Phase = "title" | "playing" | "paused" | "ending" | "over";
/** `refill`: whole seconds until the next shotgun shell (0 when the gun is full). */
export type Hud = { score: number; seconds: number; lives: number; combo: number; multiplier: number; level: number; warning: boolean; weapon: Weapon; shells: number; refill: number };
export type Results = { score: number; bestCombo: number; hits: number; shots: number; accuracy: number; escaped: number; won: boolean; best: number; newBest: boolean };
export type FeedbackEvent =
  | { type: "burst"; x: number; y: number; text: string; big: boolean }
  | { type: "popup"; x: number; y: number; text: string }
  | { type: "miss"; x: number; y: number }
  /** Shotgun blast ring: centre and radius in CSS pixels. */
  | { type: "blast"; x: number; y: number; r: number }
  | { type: "tooSlow"; x: number; y: number }
  | { type: "quip"; text: string }
  | { type: "lifeLost" };

export type GameCallbacks = {
  onPhase(phase: Phase): void;
  onHud(hud: Hud): void;
  onFeedback(event: FeedbackEvent): void;
  onResults(results: Results): void;
  /** Exposed goons beyond the left/right edge. */
  onOffscreen(left: boolean, right: boolean): void;
  /** Reticle position in CSS pixels, relative to the canvas; `spread` is the shotgun's radius there (0 for the pistol). */
  onReticle(x: number, y: number, onTarget: boolean, spread: number): void;
};

type EnemyState = "hidden" | "emerging" | "exposed" | "hit" | "retreating" | "cooldown";
type Enemy = { rig: EnemyRig; kind: EnemyKind; state: EnemyState; spawn: SpawnPoint | null; t: number; exposure: number; hops: number; wobble: number; look: number; lookTarget: number; lookAt: number };

const BEST_KEY = "envi9-joker-best";
const QUIPS = {
  streak: ["Now THAT'S comedy!", "Encore! Encore!", "They never learn!", "Peekaboo, I see you!"],
  misses: ["Butterfingers...", "The car insurance won't cover that.", "Aim for the funny bone!"],
  life: ["Hey! Get back here!", "Rude. Very rude.", "One got away..."],
  win: ["HAHAHA! What a night!", "Gotham, you've been a lovely audience."],
  lose: ["Tough crowd.", "Nobody laughs at MY jokes..."],
};
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInCubic = (t: number) => t * t * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Overshoots slightly past 1 and settles: a lively "pop" without a bounce loop. */
const easeOutBack = (t: number, s = 1.5) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const damp = THREE.MathUtils.damp;

/**
 * Camera framing per screen shape. Portrait uses the two-row street so every car fits without panning;
 * short landscape screens (phones on their side) come closer so goons stay a usable size. `joker` places
 * the Joker relative to the camera, either by where his feet meet the ground or by where his head sits on
 * screen at a given distance (feet then fall below the frame); without it he stands at his desktop spot.
 */
type JokerPlacement = { feet: [number, number] } | { head: [number, number]; distance: number };
type Frame = { fov: number; target: THREE.Vector3; direction: THREE.Vector3; halfWidth: number; minDistance: number; pan: number; aimPlane: number; joker?: JokerPlacement };
const FRAMES: Record<"landscape" | "compact" | "portrait", Frame> = {
  landscape: { fov: 46, target: new THREE.Vector3(.4, 1.7, -10), direction: new THREE.Vector3(1.2, 2.5, 17.2).normalize(), halfWidth: 10.6, minDistance: 17.3, pan: .6, aimPlane: -10 },
  compact: { fov: 44, target: new THREE.Vector3(.2, 1.55, -10.2), direction: new THREE.Vector3(1, 2.6, 17.2).normalize(), halfWidth: 9.9, minDistance: 11, pan: .45, aimPlane: -10, joker: { head: [-.76, -.42], distance: 7.2 } },
  portrait: { fov: 60, target: new THREE.Vector3(-.45, 1.5, -10.2), direction: new THREE.Vector3(.25, 9.2, 15.5).normalize(), halfWidth: 5.95, minDistance: 15.5, pan: .18, aimPlane: -10.4, joker: { feet: [-.36, -1.12] } },
};
/** Extra screen-space reach (CSS px) for touch shots: forgiving for fingers, still blocked by cover. */
const TOUCH_REACH = 16;
/** Where the reticle may go (normalised): keeps it out of the HUD strip and the screen edges. */
const AIM_BOUNDS = { x: [.03, .97], y: [.1, .93] } as const;

export function createJokerGame(canvas: HTMLCanvasElement, callbacks: GameCallbacks, options: { reducedMotion: boolean }) {
  const quality = detectQuality();
  const coarse = matchMedia("(pointer: coarse)").matches;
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
  const camera = new THREE.PerspectiveCamera(46, 1, .1, 140);
  const audio = createGameAudio();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();

  /* ---------------------------------------------------------------- effects (pooled) */
  const flashTexture = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!;
    g.translate(64, 64);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    glow.addColorStop(0, "rgba(255,240,170,1)"); glow.addColorStop(.35, "rgba(255,200,80,.8)"); glow.addColorStop(1, "rgba(255,120,0,0)");
    g.fillStyle = glow; g.fillRect(-64, -64, 128, 128);
    g.fillStyle = "#fff6c8"; g.strokeStyle = "#0d0d0d"; g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 16; i++) { const r = i % 2 ? 20 : 48, a = (i / 16) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill(); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const flashMaterial = new THREE.SpriteMaterial({ map: flashTexture, transparent: true, depthWrite: false, toneMapped: false });
  const muzzleFlash = new THREE.Sprite(flashMaterial);
  muzzleFlash.scale.setScalar(.7); muzzleFlash.visible = false; scene.add(muzzleFlash);
  const muzzleLight = quality.muzzleLight ? new THREE.PointLight(0xffc860, 0, 7, 2) : null;
  if (muzzleLight) world.joker.muzzle.add(muzzleLight);
  const tracerGeometry = new THREE.BufferGeometry();
  // One segment per line of fire: the pistol uses one, a shotgun blast one per goon it hits (plus the aim line).
  const TRACERS = SHOTGUN.maxKills + 1;
  tracerGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRACERS * 6), 3));
  const tracerMaterial = new THREE.LineBasicMaterial({ color: 0x1ddd33, transparent: true, toneMapped: false });
  const tracer = new THREE.LineSegments(tracerGeometry, tracerMaterial);
  tracer.frustumCulled = false; tracer.visible = false; scene.add(tracer);
  let flashUntil = 0, tracerUntil = 0, flashSize = .7;

  /* ---------------------------------------------------------------- state */
  let phase: Phase = "title";
  let clock = 0;          // gameplay milliseconds, frozen while paused
  let vt = 0;             // visual milliseconds, frozen while paused
  let remaining: number = C.roundDuration;
  let lives: number = C.startingLives;
  let score = 0, combo = 0, bestCombo = 0, hits = 0, shots = 0, landed = 0, escaped = 0, missStreak = 0;
  let weapon: Weapon = "pistol";
  let shells: number = SHOTGUN.shells;
  let refillAt = -1;      // gameplay time of the next shell, or -1 while the shotgun is full
  let nextSpawn = 0, lastShot = -1e9, endAt = 0;
  let lastHud = "";
  let shake = 0, kick = 0;
  const aim = { x: .5, y: .45 };
  const pan = { x: 0 };
  const jokerAnim = { shootT: -1e9, cheerT: -1e9, sulkT: -1e9, heavy: false, final: "" as "" | "win" | "lose" };

  const enemies: Enemy[] = world.enemies.map(rig => ({ rig, kind: rig.kind, state: "hidden", spawn: null, t: 0, exposure: 0, hops: 0, wobble: Math.random() * 10, look: 0, lookTarget: 0, lookAt: 0 }));
  const busy = new Set<string>();
  const restUntil = new Map<string, number>();

  const level = () => Math.min(C.maxLevel, Math.floor((C.roundDuration - remaining) / C.difficultyIncreaseInterval));

  const emitHud = () => {
    const hud: Hud = { score, seconds: Math.ceil(remaining / 1000), lives, combo, multiplier: comboMultiplier(combo), level: level() + 1, warning: remaining <= C.timerWarning,
      weapon, shells, refill: refillAt < 0 ? 0 : Math.ceil((refillAt - clock) / 1000) };
    const key = JSON.stringify(hud);
    if (key !== lastHud) { lastHud = key; callbacks.onHud(hud); }
  };
  const play = (cue: Cue) => audio.play(cue);
  const setPhase = (next: Phase) => { phase = next; callbacks.onPhase(next); };

  /* ---------------------------------------------------------------- layout */
  const size = { w: 0, h: 0 };
  let frame = FRAMES.landscape;
  let distance = 17.3;
  let layoutReady = false;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    if (w === size.w && h === size.h) return;
    size.w = w; size.h = h;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const portrait = aspect < 1;
    frame = portrait ? FRAMES.portrait : h < 520 ? FRAMES.compact : FRAMES.landscape;
    if (world.portrait !== portrait || !layoutReady) world.setLayout(portrait);
    layoutReady = true;
    camera.fov = frame.fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    distance = Math.max(frame.minDistance, frame.halfWidth / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect));
    placeCamera(0, 0);
    placeJoker();
    validateSpawns();
  };
  /** Desktop: the Joker stands in the street beside the camera. Phones: close over the shoulder, low on screen. */
  const placeJoker = () => {
    const j = world.joker.root;
    const placement = frame.joker;
    if (!placement) { j.position.set(-1.7, 0, 1.9); j.rotation.y = 0; return; }
    camera.updateMatrixWorld();
    if ("feet" in placement) {
      // Feet on the ground just below the bottom-left of the screen, so his shoulders and gun arm fill the corner.
      raycaster.setFromCamera(ndc.set(placement.feet[0], placement.feet[1]), camera);
      const ray = raycaster.ray;
      ray.at((0 - ray.origin.y) / ray.direction.y, tmp);
      j.position.set(tmp.x, tmp.z > 3.05 ? .18 : 0, tmp.z);
    } else {
      // Head at a fixed spot on screen and distance from the camera; his feet are below the frame.
      raycaster.setFromCamera(ndc.set(placement.head[0], placement.head[1]), camera);
      raycaster.ray.at(placement.distance, tmp);
      j.position.set(tmp.x, tmp.y - 2.55 * j.scale.y, tmp.z);
    }
    j.rotation.y = Math.atan2(-(frame.target.x - tmp.x), -(frame.target.z - tmp.z)) * .5;
  };
  const placeCamera = (wobble: number, lift: number) => {
    const still = options.reducedMotion;
    const sx = still ? 0 : shake * (Math.sin(vt * .047) + Math.sin(vt * .113) * .5) * .5;
    const sy = still ? 0 : shake * (Math.sin(vt * .061 + 1.3) + Math.sin(vt * .097) * .5) * .5;
    camera.position.copy(frame.target).addScaledVector(frame.direction, distance);
    camera.position.x += pan.x + sx;
    camera.position.y += wobble + sy;
    tmp.copy(frame.target); tmp.x += pan.x * .85; tmp.y += lift;
    camera.lookAt(tmp);
    camera.updateMatrixWorld();
  };

  /* ---------------------------------------------------------------- enemies */
  const free = (enemy: Enemy) => {
    if (enemy.spawn) { busy.delete(enemy.spawn.id); restUntil.set(enemy.spawn.id, clock + C.spawnCooldown); }
    enemy.rig.root.removeFromParent();
    enemy.rig.root.visible = false;
    enemy.rig.alert.visible = false;
    enemy.spawn = null;
  };
  const place = (enemy: Enemy, spawn: SpawnPoint) => {
    enemy.spawn = spawn;
    busy.add(spawn.id);
    world.cars[spawn.car].group.add(enemy.rig.root);
    enemy.rig.root.position.set(0, 0, 0);
    enemy.rig.root.rotation.set(0, 0, 0);
    enemy.rig.body.position.copy(spawn.hidden.position);
    enemy.rig.body.rotation.set(0, 0, spawn.hidden.tilt);
    enemy.rig.body.scale.setScalar(1);
    enemy.rig.head.rotation.set(0, 0, 0);
    enemy.look = enemy.lookTarget = 0; enemy.lookAt = 0;
    enemy.rig.flash.forEach(m => { m.opacity = 0; });
    enemy.rig.root.visible = true;
  };
  /**
   * A spawn is fair only if its exposed head and chest are not hidden behind another car from this camera.
   * Rechecked on every resize, so no screen shape can produce unhittable goons.
   */
  const blocked = new Set<string>();
  const probeBox = new THREE.Vector3();
  function validateSpawns() {
    blocked.clear();
    for (const spawn of world.spawns) {
      const car = world.cars[spawn.car].group;
      car.updateWorldMatrix(true, false);
      const box = world.enemies[0].box;
      const samples = [0, .3].map(dy => car.localToWorld(probeBox.set(spawn.exposed.position.x, spawn.exposed.position.y + box.centerY + dy, spawn.exposed.position.z)).clone());
      const hidden = samples.every(point => {
        const direction = point.clone().sub(camera.position);
        const length = direction.length();
        raycaster.set(camera.position, direction.normalize());
        const hit = raycaster.intersectObjects(world.carSolids, false)[0];
        return !!hit && hit.distance < length - .05;
      });
      if (hidden) blocked.add(spawn.id);
    }
    if (import.meta.env.DEV && blocked.size) console.info("[joker game] spawns hidden by cars on this screen:", [...blocked].join(", "));
  }
  const freeSpawns = (lvl: number, exclude?: string) => {
    const unlocked = world.spawns.filter(s => s.unlockLevel <= lvl && !busy.has(s.id) && !blocked.has(s.id) && s.id !== exclude && (restUntil.get(s.id) ?? 0) <= clock);
    // Never two enemies on the same car at once: it keeps targets readable.
    const cars = new Set(enemies.filter(e => e.spawn).map(e => e.spawn!.car));
    const spread = unlocked.filter(s => !cars.has(s.car));
    return spread.length ? spread : unlocked;
  };
  const exposureFor = (kind: EnemyKind, lvl: number) => {
    const base = Math.max(C.minimumExposureDuration, C.baseExposureDuration - lvl * 170);
    const jitter = lvl >= 2 ? .8 + Math.random() * .4 : 1;
    return Math.max(C.minimumExposureDuration * (kind === "sneaky" ? .9 : 1), base * ENEMY_TYPES[kind].exposure * jitter);
  };
  const emerge = (enemy: Enemy, spawn: SpawnPoint, lvl: number) => {
    place(enemy, spawn);
    enemy.state = "emerging"; enemy.t = 0;
    enemy.exposure = exposureFor(enemy.kind, lvl);
    play("emerge");
  };
  const spawnEnemy = () => {
    const lvl = level();
    const active = enemies.filter(e => e.state !== "hidden" && e.state !== "cooldown").length;
    if (active >= maxActiveEnemies(lvl)) return;
    const kinds = (Object.values(ENEMY_TYPES)).filter(t => t.unlockLevel <= lvl);
    let roll = Math.random() * kinds.reduce((sum, t) => sum + t.weight, 0);
    const type = kinds.find(t => (roll -= t.weight) < 0) ?? kinds[0];
    const enemy = enemies.find(e => e.kind === type.kind && e.state === "hidden") ?? enemies.find(e => e.state === "hidden");
    const spots = freeSpawns(lvl);
    if (!enemy || !spots.length) return;
    enemy.hops = ENEMY_TYPES[enemy.kind].hops;
    emerge(enemy, pick(spots), lvl);
  };
  const scheduleSpawn = () => {
    const lvl = level();
    const tighten = 1 - lvl * .09;
    nextSpawn = clock + (C.spawnIntervalMin + Math.random() * (C.spawnIntervalMax - C.spawnIntervalMin)) * tighten;
  };

  /**
   * Visual pose of a goon, derived from its state and state time every frame (no accumulation, no drift).
   * Rise: a quick pop that overshoots a little and settles, the lean following the body. Exposed: breathing,
   * a nervous bob and glances; a crouch before ducking. Retreat: a small flinch up, then an accelerating drop.
   */
  const poseEnemy = (enemy: Enemy, dt: number) => {
    const spawn = enemy.spawn; if (!spawn) return;
    const { body, head } = enemy.rig;
    const still = options.reducedMotion;
    let rise = 0, lean = 0, along = 0;
    if (enemy.state === "emerging") {
      const t = clamp01(enemy.t / C.emergeDuration);
      rise = still ? easeOutCubic(t) : easeOutBack(t);
      along = easeOutCubic(t);
      lean = smooth(clamp01((t - .2) / .8));
    } else if (enemy.state === "exposed" || enemy.state === "hit") {
      rise = along = lean = 1;
    } else if (enemy.state === "retreating") {
      const t = clamp01(enemy.t / C.retreatDuration);
      rise = still ? 1 - easeInCubic(t) : t < .2 ? 1 + .06 * Math.sin((t / .2) * Math.PI) : 1 - easeInCubic((t - .2) / .8);
      along = 1 - smooth(clamp01((t - .15) / .85));
      lean = 1 - smooth(clamp01(t / .6));
    }
    // Horizontal and vertical progress use different curves, so side peeks follow an arc, not a straight line.
    body.position.set(
      THREE.MathUtils.lerp(spawn.hidden.position.x, spawn.exposed.position.x, along),
      THREE.MathUtils.lerp(spawn.hidden.position.y, spawn.exposed.position.y, rise),
      THREE.MathUtils.lerp(spawn.hidden.position.z, spawn.exposed.position.z, along),
    );
    body.rotation.set(0, 0, THREE.MathUtils.lerp(spawn.hidden.tilt, spawn.exposed.tilt, lean));
    body.scale.set(1, 1, 1);
    // The head stays more upright than the leaning body.
    let headRoll = -body.rotation.z * .45, headPitch = 0;
    const s = vt / 1000 + enemy.wobble;
    if (enemy.state === "exposed" && !still) {
      const alert = clamp01((enemy.t - enemy.exposure * .66) / (enemy.exposure * .34));
      body.scale.y = 1 + Math.sin(s * 2.6) * .014;
      body.position.y += Math.sin(s * 5.2) * .022 - smooth(alert) * .07;
      // Glances: a new look direction now and then, eased towards.
      if (enemy.t > enemy.lookAt) { enemy.lookTarget = (Math.random() - .5) * (enemy.kind === "sneaky" ? 1.2 : .7); enemy.lookAt = enemy.t + 380 + Math.random() * 520; }
      if (alert > .1) enemy.lookTarget = (spawn.mode === "left" ? -.6 : spawn.mode === "right" ? .6 : enemy.lookTarget);
      if (enemy.kind === "lookout") enemy.lookTarget = Math.sin(s * 1.1) * .5;
      if (enemy.kind === "showoff") {
        body.position.y += Math.abs(Math.sin(s * 6)) * .1;
        body.rotation.y = Math.sin(s * 3) * .22;
        headPitch = Math.sin(s * 6) * .08;
        if (enemy.rig.armL) enemy.rig.armL.rotation.z = .6 + Math.sin(s * 11) * .45;
        if (enemy.rig.armR) enemy.rig.armR.rotation.z = -.6 - Math.sin(s * 11 + 1) * .45;
      }
    } else if (enemy.state === "emerging") {
      // Follow-through: the head tips back on the overshoot and catches up.
      headPitch = -Math.sin(clamp01(enemy.t / C.emergeDuration) * Math.PI) * .18;
      enemy.lookTarget = 0;
    } else if (enemy.state === "retreating") {
      headPitch = .25 * clamp01(enemy.t / C.retreatDuration);
    }
    enemy.look = still ? 0 : damp(enemy.look, enemy.lookTarget, 9, dt / 1000);
    head.rotation.set(headPitch, enemy.look, headRoll);
    if (enemy.state === "hit") {
      const t = clamp01(enemy.t / 420);
      const dir = enemy.wobble > 5 ? 1 : -1;
      body.scale.set(1 + Math.sin(t * Math.PI) * .22, 1 - t * .45, 1);
      body.rotation.z = spawn.exposed.tilt + easeOutCubic(t) * 1.2 * dir;
      body.rotation.x = -easeOutCubic(t) * .5;
      body.position.y -= easeInCubic(t) * 1.4;
      headRoll = Math.sin(t * 18) * .3 * (1 - t);
      head.rotation.set(-.3 * (1 - t), 0, headRoll);
      enemy.rig.flash.forEach(m => { m.opacity = Math.max(0, .85 - t * 3); });
    }
    // A warning badge appears in the last third of the window, so state never relies on colour alone.
    enemy.rig.alert.visible = enemy.state === "exposed" && enemy.t > enemy.exposure * .66;
  };

  const updateEnemies = (dt: number) => {
    const lvl = level();
    for (const enemy of enemies) {
      enemy.t += dt;
      switch (enemy.state) {
        case "emerging": if (enemy.t >= C.emergeDuration) { enemy.state = "exposed"; enemy.t = 0; } break;
        case "exposed": if (enemy.t >= enemy.exposure) { enemy.state = "retreating"; enemy.t = 0; play("retreat"); } break;
        case "retreating":
          if (enemy.t >= C.retreatDuration) {
            if (enemy.hops > 0) {
              // The Sneaky One relocates instead of escaping.
              enemy.hops--;
              const from = enemy.spawn?.id;
              free(enemy);
              const spots = freeSpawns(lvl, from);
              if (spots.length) { emerge(enemy, pick(spots), lvl); break; }
            } else free(enemy);
            enemy.state = "cooldown"; enemy.t = 0;
            // Enemies ducking away after the final bell are not penalised.
            if (phase !== "playing") break;
            escaped++; combo = 0; lives--;
            play("lifeLost"); callbacks.onFeedback({ type: "lifeLost" });
            jokerAnim.sulkT = clock;
            callbacks.onFeedback({ type: "quip", text: pick(QUIPS.life) });
            if (lives <= 0) finish(false);
          }
          break;
        case "hit": if (enemy.t >= 420) { free(enemy); enemy.state = "cooldown"; enemy.t = 0; } break;
        case "cooldown": if (enemy.t >= 500) { enemy.state = "hidden"; enemy.t = 0; } break;
      }
    }
  };

  /* ---------------------------------------------------------------- shooting */
  const toScreen = (point: THREE.Vector3) => {
    tmp2.copy(point).project(camera);
    return { x: (tmp2.x * .5 + .5) * size.w, y: (-tmp2.y * .5 + .5) * size.h };
  };
  const rayAt = (x: number, y: number) => { ndc.set(x * 2 - 1, -(y * 2 - 1)); raycaster.setFromCamera(ndc, camera); };
  const targetable = () => enemies.filter(e => e.state === "exposed" && e.spawn);
  /** First thing a shot at (x, y) touches: an exposed enemy's hitbox or a car (cars block shots behind them). */
  const castAt = (x: number, y: number) => {
    rayAt(x, y);
    const candidates: THREE.Object3D[] = [...world.carSolids, ...targetable().map(e => e.rig.hitbox)];
    const hit = raycaster.intersectObjects(candidates, false)[0];
    const enemy = hit ? enemies.find(e => e.rig.hitbox === hit.object) : undefined;
    return { hit, enemy };
  };
  /**
   * Touch reach: if a finger lands just outside an exposed goon (within TOUCH_REACH pixels of its hitbox on
   * screen), the shot goes to the goon's centre instead, but only if that line of fire is not blocked by a car.
   */
  const reachFor = (x: number, y: number) => {
    let best: { enemy: Enemy; cx: number; cy: number; d: number } | null = null;
    for (const enemy of targetable()) {
      const { hitbox, box } = enemy.rig;
      hitbox.getWorldPosition(tmp3);
      const centre = toScreen(tmp3);
      const right = toScreen(tmp.copy(tmp3).add(tmp2.set(box.width / 2, 0, 0)));
      const top = toScreen(tmp.copy(tmp3).add(tmp2.set(0, box.height / 2, 0)));
      const hw = Math.abs(right.x - centre.x) + TOUCH_REACH, hh = Math.abs(top.y - centre.y) + TOUCH_REACH;
      const px = x * size.w, py = y * size.h;
      if (Math.abs(px - centre.x) > hw || Math.abs(py - centre.y) > hh) continue;
      const d = Math.hypot(px - centre.x, py - centre.y);
      if (!best || d < best.d) best = { enemy, cx: centre.x / size.w, cy: centre.y / size.h, d };
    }
    if (!best) return null;
    const shot = castAt(best.cx, best.cy);
    return shot.enemy === best.enemy ? shot : null;
  };
  const shotAt = (x: number, y: number, reach: boolean) => {
    const direct = castAt(x, y);
    if (direct.enemy || !reach) return direct;
    return reachFor(x, y) ?? castAt(x, y);
  };
  const aimPoint = new THREE.Vector3();
  const updateAimPoint = () => {
    rayAt(aim.x, aim.y);
    const ray = raycaster.ray;
    const t = ray.direction.z < -1e-4 ? (frame.aimPlane - ray.origin.z) / ray.direction.z : 20;
    aimPoint.copy(ray.origin).addScaledVector(ray.direction, t);
  };

  /** Draws one tracer segment per line of fire from the muzzle; unused segments collapse to a point. */
  const drawTracers = (from: THREE.Vector3, ends: THREE.Vector3[]) => {
    const positions = tracerGeometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < TRACERS; i++) {
      const end = ends[i] ?? from;
      positions.setXYZ(i * 2, from.x, from.y, from.z); positions.setXYZ(i * 2 + 1, end.x, end.y, end.z);
    }
    positions.needsUpdate = true;
    tracer.visible = true; tracerMaterial.opacity = 1; tracerUntil = clock + 90;
  };
  const fireEffects = (muzzle: THREE.Object3D, size: number) => {
    jokerAnim.shootT = clock;
    muzzle.getWorldPosition(tmp);
    flashSize = size;
    muzzleFlash.position.copy(tmp); muzzleFlash.material.rotation = Math.random() * Math.PI; muzzleFlash.visible = true; flashUntil = clock + 55;
    if (muzzleLight) { muzzle.add(muzzleLight); muzzleLight.intensity = size > 1 ? 40 : 22; }
    return tmp.clone();
  };
  /** Scores one goon taken down; `perfect` only applies to aimed pistol shots. */
  const takeDown = (enemy: Enemy, perfect: boolean, bonus: number) => {
    combo++; hits++; missStreak = 0;
    bestCombo = Math.max(bestCombo, combo);
    const multiplier = comboMultiplier(combo);
    let gained = ENEMY_TYPES[enemy.kind].points * multiplier + bonus;
    if (combo >= 2) gained += C.comboBonus;
    if (perfect) gained += C.perfectBonus;
    score += gained;
    enemy.state = "hit"; enemy.t = 0; enemy.rig.alert.visible = false;
    if (multiplier > comboMultiplier(combo - 1)) play("combo");
    enemy.rig.hitbox.getWorldPosition(tmp3);
    const at = toScreen(tmp3);
    return { at, gained, multiplier };
  };
  const cheer = () => {
    if (combo > 0 && combo % 5 === 0) { jokerAnim.cheerT = clock; callbacks.onFeedback({ type: "quip", text: pick(QUIPS.streak) }); }
    else jokerAnim.cheerT = clock;
  };
  const missed = (hit: THREE.Intersection | undefined) => {
    combo = 0; missStreak++;
    play("miss");
    // A shot that lands just as an enemy ducks away.
    const closeCall = enemies.some(e => e.state === "retreating" && e.t < C.closeCallWindow && e.spawn && (() => {
      e.rig.hitbox.getWorldPosition(tmp3); const s = toScreen(tmp3);
      return Math.hypot(s.x - aim.x * size.w, s.y - aim.y * size.h) < 60;
    })());
    const at = hit ? toScreen(hit.point) : { x: aim.x * size.w, y: aim.y * size.h };
    callbacks.onFeedback(closeCall ? { type: "tooSlow", x: aim.x * size.w, y: aim.y * size.h } : { type: "miss", ...at });
    if (missStreak === 4) { jokerAnim.sulkT = clock; callbacks.onFeedback({ type: "quip", text: pick(QUIPS.misses) }); }
  };

  const shootPistol = (reach: boolean) => {
    if (clock - lastShot < 140) return;
    lastShot = clock;
    shots++;
    play("shoot");
    jokerAnim.heavy = false;
    kick = 1;
    const from = fireEffects(world.joker.muzzle, .7);
    const { hit, enemy } = shotAt(aim.x, aim.y, reach);
    drawTracers(from, [hit ? hit.point : raycaster.ray.at(40, new THREE.Vector3())]);
    if (enemy && hit) {
      landed++;
      const local = enemy.rig.hitbox.worldToLocal(hit.point.clone());
      const perfect = Math.abs(local.x) < C.perfectZone / 2 && Math.abs(local.y) < C.perfectZone / 2;
      const { at, gained } = takeDown(enemy, perfect, 0);
      shake = Math.max(shake, perfect ? .16 : .1);
      play(perfect ? "perfect" : "hit");
      callbacks.onFeedback({ type: "burst", x: at.x, y: at.y, text: perfect ? "BULLSEYE!" : pick(BURST_WORDS), big: perfect || combo >= 5 });
      callbacks.onFeedback({ type: "popup", x: at.x, y: at.y - 40, text: `+${gained}${perfect ? " PERFECT" : ""}` });
      cheer();
    } else missed(hit);
  };

  /** Screen radius (CSS px) of the shotgun's world-space spread around the current aim point. */
  const spreadPixels = () => {
    const centre = toScreen(aimPoint);
    tmp3.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(SHOTGUN.radius).add(aimPoint);
    const edge = toScreen(tmp3);
    return { x: centre.x, y: centre.y, r: Math.hypot(edge.x - centre.x, edge.y - centre.y) };
  };
  /**
   * Goons a blast would take down: exposed, centre within SHOTGUN.radius of the aim line, and visible (a car
   * isn't in front of both its chest and its head). Nearest the aim line first, at most SHOTGUN.maxKills.
   */
  const blastTargets = () => {
    rayAt(aim.x, aim.y);
    const line = raycaster.ray.clone();
    const found: { enemy: Enemy; d: number; point: THREE.Vector3 }[] = [];
    for (const enemy of targetable()) {
      const centre = enemy.rig.hitbox.getWorldPosition(new THREE.Vector3());
      const d = line.distanceToPoint(centre);
      if (d > SHOTGUN.radius) continue;
      const head = centre.clone().add(tmp2.set(0, enemy.rig.box.height * .35, 0));
      const visible = [centre, head].find(point => { const s = toScreen(point); return castAt(s.x / size.w, s.y / size.h).enemy === enemy; });
      if (visible) found.push({ enemy, d, point: visible });
    }
    rayAt(aim.x, aim.y);
    return found.sort((a, b) => a.d - b.d).slice(0, SHOTGUN.maxKills);
  };
  const shootShotgun = () => {
    if (shells <= 0) { play("empty"); return; }
    if (clock - lastShot < SHOTGUN.cooldown) return;
    lastShot = clock;
    shots++; shells--;
    if (refillAt < 0) refillAt = clock + SHOTGUN.refillEvery;
    play("blast");
    jokerAnim.heavy = true;
    kick = 1.8;
    shake = Math.max(shake, .14);
    const from = fireEffects(world.joker.shotgunMuzzle, 1.25);
    const ring = spreadPixels();
    callbacks.onFeedback({ type: "blast", ...ring });
    const targets = blastTargets();
    const aimHit = castAt(aim.x, aim.y).hit;
    drawTracers(from, [aimHit ? aimHit.point : raycaster.ray.at(40, new THREE.Vector3()), ...targets.map(t => t.point)]);
    if (targets.length) {
      landed++;
      targets.forEach((target, i) => {
        const bonus = i > 0 ? SHOTGUN.multiKillBonus : 0;
        const { at, gained } = takeDown(target.enemy, false, bonus);
        callbacks.onFeedback({ type: "burst", x: at.x, y: at.y, text: pick(BURST_WORDS), big: targets.length > 1 });
        callbacks.onFeedback({ type: "popup", x: at.x, y: at.y - 40, text: `+${gained}` });
      });
      play(targets.length > 1 ? "perfect" : "hit");
      shake = Math.max(shake, .14 + targets.length * .04);
      if (targets.length > 1) callbacks.onFeedback({ type: "quip", text: targets.length === 3 ? "TRIPLE TROUBLE! HAHAHA!" : "Two for the price of one!" });
      cheer();
    } else missed(aimHit);
    if (shells === 0) { setWeapon("pistol"); callbacks.onFeedback({ type: "quip", text: "Out of shells! Back to the classics." }); }
  };

  const shoot = (reach: boolean, use: Weapon = weapon) => {
    if (phase !== "playing") return;
    if (use === "shotgun") shootShotgun(); else shootPistol(reach);
    emitHud();
  };
  const setWeapon = (next: Weapon) => {
    if (next === weapon || (next === "shotgun" && shells <= 0)) { if (next === "shotgun" && shells <= 0) play("empty"); return; }
    weapon = next;
    world.joker.gun.visible = next === "pistol";
    world.joker.shotgun.visible = next === "shotgun";
    if (phase === "playing") play("reload");
    emitHud();
  };

  /* ---------------------------------------------------------------- joker */
  /** Recoil envelope: a sharp 25 ms kick, then an exponential settle (no delay on the next shot). */
  const recoil = (since: number) => (since < 0 ? 0 : since < 25 ? since / 25 : Math.exp(-(since - 25) / 75));
  const animateJoker = (dt: number) => {
    const j = world.joker;
    const s = vt / 1000;
    const still = options.reducedMotion;
    const k = dt / 1000;
    // The upper body takes about a third of the turn towards the aim point; the arm takes the rest.
    j.root.updateWorldMatrix(true, false);
    const local = j.root.worldToLocal(tmp.copy(aimPoint)).sub(j.torso.position);
    const yawTarget = Math.atan2(-local.x, -local.z);
    const titleTurn = phase === "title";
    const turn = jokerAnim.final === "win" ? 2.6 : jokerAnim.final === "lose" ? .9 : titleTurn ? 2.2 : THREE.MathUtils.clamp(yawTarget * .35, -.55, .55);
    j.torso.rotation.y = damp(j.torso.rotation.y, turn, jokerAnim.final || titleTurn ? 3.2 : 9, k);
    j.shoulder.rotation.order = "YXZ";
    j.shoulder.updateWorldMatrix(true, false);
    const arm = j.torso.worldToLocal(tmp.copy(aimPoint)).sub(j.shoulder.position);
    const yaw = Math.atan2(-arm.x, -arm.z);
    const pitch = Math.atan2(arm.y, Math.hypot(arm.x, arm.z));
    const since = clock - jokerAnim.shootT;
    const r = phase === "playing" ? recoil(since) : 0;
    const aiming = phase === "playing" || phase === "paused";
    const resting = !aiming || !!jokerAnim.final;
    j.shoulder.rotation.y = damp(j.shoulder.rotation.y, resting ? .2 : yaw, resting ? 5 : 22, k);
    const restPitch = jokerAnim.final === "win" ? 1.2 : -1.1;
    j.shoulder.rotation.x = damp(j.shoulder.rotation.x, resting ? restPitch : pitch, resting ? 5 : 22, k);
    // Recoil is layered on top of the aim so it never fights the damping.
    const heavy = jokerAnim.heavy ? 1.7 : 1;
    for (const held of [j.gun, j.shotgun]) { held.position.z = .09 * r * heavy; held.rotation.x = .38 * r * heavy; }
    // Toy flag pops out of the barrel on every shot.
    const flagT = clamp01(since / 420);
    j.flag.scale.setScalar(phase === "playing" && !jokerAnim.heavy && since < 420 ? Math.max(.001, Math.sin(flagT * Math.PI) * 1.1) : .001);
    const sinceCheer = clock - jokerAnim.cheerT, sinceSulk = clock - jokerAnim.sulkT;
    let leftArm = -.15, leftReach = 0, headTilt = 0, headTurn = 0, lean = 0, bob = 0;
    if (!still) { bob = Math.sin(s * 2.1) * .018; headTurn = Math.sin(s * .41) * .07; }
    if (jokerAnim.final === "win") { leftArm = -2.6 + (still ? 0 : Math.sin(s * 14) * .3); bob = still ? 0 : Math.abs(Math.sin(s * 9)) * .12; headTilt = -.35; }
    else if (jokerAnim.final === "lose") { leftArm = .1; headTilt = .45; lean = .25; }
    else if (sinceCheer < 520) { const c = Math.sin((sinceCheer / 520) * Math.PI); leftArm = -2.1 * c; headTilt = -.2 * c; }
    else if (sinceSulk < 700) { const c = Math.sin((sinceSulk / 700) * Math.PI); headTilt = .3 * c; lean = .12 * c; }
    else if (titleTurn) { leftArm = -.6 + (still ? 0 : Math.sin(s * 1.5) * .25); headTilt = still ? 0 : Math.sin(s * .9) * .15; }
    else if (aiming) leftReach = .25;
    j.leftArm.rotation.z = damp(j.leftArm.rotation.z, leftArm, 10, k);
    j.leftArm.rotation.x = damp(j.leftArm.rotation.x, leftReach, 8, k);
    j.head.rotation.x = damp(j.head.rotation.x, headTilt - .05 * r, 10, k);
    j.head.rotation.y = damp(j.head.rotation.y, headTurn, 4, k);
    j.head.rotation.z = still ? 0 : Math.sin(s * 1.3) * .05;
    // Breathing and a slow shift of weight from one leg to the other.
    j.torso.position.set(still ? 0 : Math.sin(s * .55) * .03, 1.1 + bob, .03 * r);
    j.torso.scale.set(1, still ? 1 : 1 + Math.sin(s * 2.1) * .01, 1);
    j.torso.rotation.z = still ? 0 : Math.sin(s * .55) * -.025;
    j.torso.rotation.x = damp(j.torso.rotation.x, lean + .045 * r, 12, k);
  };

  /* ---------------------------------------------------------------- round control */
  const resetRound = () => {
    enemies.forEach(e => { free(e); e.state = "hidden"; e.t = 0; });
    busy.clear(); restUntil.clear();
    clock = 0; remaining = C.roundDuration; lives = C.startingLives;
    score = combo = bestCombo = hits = shots = landed = escaped = missStreak = 0;
    shells = SHOTGUN.shells; refillAt = -1; jokerAnim.heavy = false;
    weapon = "pistol"; world.joker.gun.visible = true; world.joker.shotgun.visible = false;
    lastShot = -1e9; jokerAnim.final = ""; jokerAnim.cheerT = jokerAnim.sulkT = jokerAnim.shootT = -1e9;
    nextSpawn = 900; lastHud = "";
    emitHud();
  };
  const finish = (survived: boolean) => {
    if (phase !== "playing") return;
    jokerAnim.final = survived ? "win" : "lose";
    endAt = clock;
    enemies.forEach(e => { if (e.state === "emerging" || e.state === "exposed") { e.state = "retreating"; e.t = 0; e.hops = 0; } });
    play(survived ? "laugh" : "gameOver");
    callbacks.onFeedback({ type: "quip", text: pick(survived ? QUIPS.win : QUIPS.lose) });
    setPhase("ending");
  };
  const publishResults = () => {
    let best = 0;
    try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { /* storage may be blocked */ }
    const newBest = score > best;
    if (newBest) { best = score; try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* ignore */ } }
    callbacks.onResults({ score, bestCombo, hits, shots, accuracy: shots ? Math.round((landed / shots) * 100) : 0, escaped, won: jokerAnim.final === "win", best, newBest });
    setPhase("over");
  };

  /* ---------------------------------------------------------------- loop */
  let raf = 0, last = 0, running = false;
  const offscreen = { left: false, right: false };
  const frameTimes: number[] = [];
  let qualityCheckAt = 0;
  /** Steps the pixel ratio down (never below the tier floor) when frames run long; gameplay is untouched. */
  const adapt = (time: number, dt: number) => {
    frameTimes.push(dt);
    if (frameTimes.length > 90) frameTimes.shift();
    if (time < qualityCheckAt || frameTimes.length < 90) return;
    qualityCheckAt = time + 2500;
    const average = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
    if (average > 22 && pixelRatio > quality.minPixelRatio) {
      pixelRatio = Math.max(quality.minPixelRatio, pixelRatio - .2);
      renderer.setPixelRatio(pixelRatio);
      size.w = size.h = 0; resize();
      frameTimes.length = 0;
    }
  };
  const cost = { logic: 0, render: 0 };
  const tick = (time: number) => {
    raf = requestAnimationFrame(tick);
    const t0 = performance.now();
    const dt = Math.min(50, last ? time - last : 16);
    last = time;
    if (phase === "paused") return;
    vt += dt;
    const gameDt = phase === "playing" || phase === "ending" ? dt : 0;
    clock += gameDt;
    if (phase === "playing") {
      remaining = Math.max(0, remaining - dt);
      const before = Math.ceil((remaining + dt) / 1000);
      if (remaining <= C.timerWarning && Math.ceil(remaining / 1000) !== before) play("warning");
      if (clock >= nextSpawn) { spawnEnemy(); scheduleSpawn(); }
      // One shotgun shell back every SHOTGUN.refillEvery of play while below full.
      if (refillAt >= 0 && clock >= refillAt) {
        shells = Math.min(SHOTGUN.shells, shells + 1);
        refillAt = shells < SHOTGUN.shells ? clock + SHOTGUN.refillEvery : -1;
        play("reload");
        callbacks.onFeedback({ type: "quip", text: `Fresh shell! ${shells} in the shotgun.` });
      }
      updateEnemies(dt);
      if (remaining <= 0) finish(lives > 0);
      emitHud();
    } else if (phase === "ending") {
      updateEnemies(dt);
      if (clock - endAt > 1700) publishResults();
    }
    enemies.forEach(e => poseEnemy(e, dt));
    // Ease the camera pan towards the aim; shake and recoil kick decay exponentially.
    pan.x = damp(pan.x, (aim.x - .5) * 2 * frame.pan, 6, dt / 1000);
    shake *= Math.exp(-dt / 150);
    kick *= Math.exp(-dt / 70);
    placeCamera(options.reducedMotion ? 0 : Math.sin(vt / 1900) * .04, options.reducedMotion ? 0 : kick * .12);
    updateAimPoint();
    animateJoker(dt);
    world.update(vt, dt, options.reducedMotion);
    muzzleFlash.visible = clock < flashUntil;
    if (muzzleFlash.visible) muzzleFlash.scale.setScalar((.55 + (flashUntil - clock) / 55 * .3) * flashSize / .7);
    if (muzzleLight) muzzleLight.intensity *= Math.exp(-dt / 30);
    if (tracer.visible) { tracerMaterial.opacity = clamp01((tracerUntil - clock) / 90); tracer.visible = clock < tracerUntil; }
    // Edge arrows for goons outside the view.
    let left = false, right = false;
    if (phase === "playing") for (const e of enemies) {
      if ((e.state !== "exposed" && e.state !== "emerging") || !e.spawn) continue;
      e.rig.hitbox.getWorldPosition(tmp);
      const x = toScreen(tmp).x / size.w;
      if (x < .02) left = true; else if (x > .98) right = true;
    }
    if (left !== offscreen.left || right !== offscreen.right) { offscreen.left = left; offscreen.right = right; callbacks.onOffscreen(left, right); }
    // Keep the reticle's "on target" cue honest: it lights only when a shot from here would hit.
    if (phase === "playing") {
      const shotgun = weapon === "shotgun";
      callbacks.onReticle(aim.x * size.w, aim.y * size.h, shotgun ? blastTargets().length > 0 : !!shotAt(aim.x, aim.y, coarse).enemy, shotgun ? spreadPixels().r : 0);
    }
    const t1 = performance.now();
    renderer.render(scene, camera);
    // Rolling CPU cost per frame (test hook only; two clock reads a frame).
    cost.logic += (t1 - t0 - cost.logic) * .05;
    cost.render += (performance.now() - t1 - cost.render) * .05;
    adapt(time, dt);
  };
  const start = () => { if (running) return; running = true; last = 0; raf = requestAnimationFrame(tick); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  /* ---------------------------------------------------------------- input */
  const setAim = (x: number, y: number) => {
    aim.x = THREE.MathUtils.clamp(x, AIM_BOUNDS.x[0], AIM_BOUNDS.x[1]);
    aim.y = THREE.MathUtils.clamp(y, AIM_BOUNDS.y[0], AIM_BOUNDS.y[1]);
    callbacks.onReticle(aim.x * size.w, aim.y * size.h, false, weapon === "shotgun" ? spreadPixels().r : 0);
  };
  const fromEvent = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  };
  /**
   * Touch: a tap aims and fires at that spot (with a little reach). A drag moves the reticle relative to where
   * it was, like a trackpad, so the finger never hides the target; then the FIRE button shoots.
   */
  const touch = { id: -1, x: 0, y: 0, at: 0, moved: false, aimX: 0, aimY: 0 };
  const DRAG_GAIN = 1.15;
  const onPointerMove = (event: PointerEvent) => {
    if (phase !== "playing") return;
    if (event.pointerType === "touch") {
      if (event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
      if (!touch.moved && Math.hypot(dx, dy) > 10) touch.moved = true;
      if (touch.moved) setAim(touch.aimX + (dx / size.w) * DRAG_GAIN, touch.aimY + (dy / size.h) * DRAG_GAIN);
      return;
    }
    const p = fromEvent(event);
    setAim(p.x, p.y);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (phase !== "playing") return;
    if (event.pointerType === "touch") {
      event.preventDefault();
      if (touch.id !== -1) return; // ignore a second finger on the street
      try { canvas.setPointerCapture(event.pointerId); } catch { /* not capturable */ }
      Object.assign(touch, { id: event.pointerId, x: event.clientX, y: event.clientY, at: performance.now(), moved: false, aimX: aim.x, aimY: aim.y });
      return;
    }
    if (event.button !== 0 && event.button !== 2) return;
    const p = fromEvent(event);
    setAim(p.x, p.y);
    shoot(false, event.button === 2 ? "shotgun" : weapon);
  };
  const endTouch = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || event.pointerId !== touch.id) return;
    if (event.type === "pointerup" && !touch.moved && performance.now() - touch.at < 300 && phase === "playing") {
      const p = fromEvent(event);
      setAim(p.x, p.y);
      shoot(true);
    }
    touch.id = -1;
  };
  const onKey = (event: KeyboardEvent) => {
    if (phase !== "playing" || (event.target instanceof HTMLElement && event.target.closest("button"))) return;
    const step = event.shiftKey ? .01 : .035;
    if (event.key === "ArrowLeft") setAim(aim.x - step, aim.y);
    else if (event.key === "ArrowRight") setAim(aim.x + step, aim.y);
    else if (event.key === "ArrowUp") setAim(aim.x, aim.y - step);
    else if (event.key === "ArrowDown") setAim(aim.x, aim.y + step);
    else if (event.key === " " || event.key === "f" || event.key === "F") { if (!event.repeat) shoot(false); }
    else if (event.key === "1") setWeapon("pistol");
    else if (event.key === "2") setWeapon("shotgun");
    else if (event.key === "q" || event.key === "Q") setWeapon(weapon === "pistol" ? "shotgun" : "pistol");
    else return;
    event.preventDefault();
  };
  const onContextMenu = (event: Event) => event.preventDefault();
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("contextmenu", onContextMenu);
  canvas.addEventListener("pointerup", endTouch);
  canvas.addEventListener("pointercancel", endTouch);
  canvas.addEventListener("lostpointercapture", endTouch);
  window.addEventListener("keydown", onKey);
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);
  resize();

  // Pause when the tab hides or the window loses focus; never resume without the player.
  const onVisibility = () => {
    if (document.hidden) { if (phase === "playing") api.pause(); audio.suspend(); stop(); }
    else start();
  };
  const onBlur = () => { if (phase === "playing") api.pause(); };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);

  const api = {
    /** Starts (or restarts) a round. Call from a click so audio may unlock. */
    startRound() { audio.unlock(); play("button"); resetRound(); setPhase("playing"); callbacks.onFeedback({ type: "quip", text: "Showtime! HAHAHA!" }); },
    pause() { if (phase !== "playing") return; setPhase("paused"); audio.suspend(); touch.id = -1; renderer.render(scene, camera); },
    resume() { if (phase !== "paused") return; last = 0; audio.resume(); setPhase("playing"); },
    /** Fires at the reticle (used by the on-screen FIRE button). */
    fire() { shoot(coarse); },
    /** Switches guns (the shotgun only while it has shells). */
    setWeapon(next: Weapon) { if (phase === "playing" || phase === "paused") setWeapon(next); },
    toggleWeapon() { if (phase === "playing" || phase === "paused") setWeapon(weapon === "pistol" ? "shotgun" : "pistol"); },
    setMuted(value: boolean) { audio.setMuted(value); },
    button() { play("button"); },
    /** The quality tier in use (for the HUD and tests). */
    tier: quality.tier,
    dispose() {
      stop();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("pointerup", endTouch);
      canvas.removeEventListener("pointercancel", endTouch);
      canvas.removeEventListener("lostpointercapture", endTouch);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      observer.disconnect();
      audio.dispose();
      world.dispose();
      flashTexture.dispose(); flashMaterial.dispose(); tracerGeometry.dispose(); tracerMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    /** Test hook: current gameplay snapshot (no side effects). */
    debug() {
      return {
        phase, score, lives, combo, remaining, level: level(), shots, hits, landed, weapon, shells, refillAt, clock, aim: { x: aim.x, y: aim.y }, tier: quality.tier,
        enemies: enemies.filter(e => e.spawn).map(e => {
          e.rig.hitbox.getWorldPosition(tmp);
          const at = toScreen(tmp);
          return { kind: e.kind, state: e.state, spawn: e.spawn!.id, x: at.x / size.w, y: at.y / size.h };
        }),
      };
    },
    /** Test hook: what a shot at a normalized screen point would touch first. */
    probe(x: number, y: number) {
      rayAt(x, y);
      const candidates: THREE.Object3D[] = [...world.carSolids, ...targetable().map(e => e.rig.hitbox)];
      return raycaster.intersectObjects(candidates, false).map(h => (world.carSolids.includes(h.object as THREE.Mesh) ? "car" : "enemy") + "@" + h.distance.toFixed(2));
    },
    /** Test hook: aim at a normalized screen point. */
    aimAt(x: number, y: number) { setAim(x, y); },
    /** Test hook: where every spawn's exposed head and chest land on screen, and how big a goon is there. */
    layoutReport() {
      return world.spawns.map(spawn => {
        const car = world.cars[spawn.car].group;
        const box = world.enemies[0].box;
        const centre = car.localToWorld(tmp3.set(spawn.exposed.position.x, spawn.exposed.position.y + box.centerY, spawn.exposed.position.z));
        const c = toScreen(centre);
        const edge = toScreen(tmp.copy(centre).add(tmp2.set(box.width / 2, 0, 0)));
        return { id: spawn.id, x: Math.round(c.x), y: Math.round(c.y), width: Math.round(Math.abs(edge.x - c.x) * 2), blocked: blocked.has(spawn.id) };
      });
    },
    /** Test hook: renderer cost and recent frame times. */
    stats() {
      const sorted = [...frameTimes].sort((a, b) => a - b);
      const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;
      return { tier: quality.tier, buildMs, logicMs: +cost.logic.toFixed(2), renderMs: +cost.render.toFixed(2), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, meshes: world.meshCount(), pixelRatio, frames: sorted.length, avg: sorted.reduce((a, b) => a + b, 0) / (sorted.length || 1), p50: at(.5), p95: at(.95), max: at(1) };
    },
    /** Test hook: end the round now (used to reach the results screen quickly). */
    debugFinish() { if (phase === "playing") remaining = 0; },
    /** Test hook: hold goons exposed at the given spawn points (other spawns paused) to test the shotgun. */
    debugExpose(ids: string[]) {
      if (phase !== "playing") return;
      nextSpawn = clock + 60_000;
      for (const id of ids) {
        const spawn = world.spawns.find(s => s.id === id), enemy = enemies.find(e => e.state === "hidden");
        if (!spawn || !enemy || busy.has(id)) continue;
        place(enemy, spawn);
        enemy.state = "exposed"; enemy.t = 0; enemy.exposure = 60_000;
      }
    },
    /** Test hook: every exposed goon's distance from the aim line and whether a blast could see it. */
    blastPreview() {
      rayAt(aim.x, aim.y);
      const line = raycaster.ray.clone();
      const chosen = blastTargets().map(t => t.enemy);
      return targetable().map(enemy => {
        const centre = enemy.rig.hitbox.getWorldPosition(new THREE.Vector3());
        return { spawn: enemy.spawn!.id, distance: +line.distanceToPoint(centre).toFixed(2), chosen: chosen.includes(enemy) };
      });
    },
    /** Test hook: each spawn's exposed chest point in world space. */
    spawnPoints() {
      const box = world.enemies[0].box;
      return world.spawns.filter(s => !blocked.has(s.id)).map(spawn => {
        const p = world.cars[spawn.car].group.localToWorld(new THREE.Vector3(spawn.exposed.position.x, spawn.exposed.position.y + box.centerY, spawn.exposed.position.z));
        const sc = toScreen(p);
        return { id: spawn.id, car: spawn.car, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), sx: sc.x / size.w, sy: sc.y / size.h };
      });
    },
    /** Test hook: jump the gameplay clock (to check shell refills without waiting 30 s). */
    debugAdvance(ms: number) { if (phase === "playing") { clock += ms; remaining = Math.max(1, remaining - ms); nextSpawn = clock + 400; } },
  };
  setPhase("title");
  emitHud();
  start();
  return api;
}

export type JokerGame = ReturnType<typeof createJokerGame>;
