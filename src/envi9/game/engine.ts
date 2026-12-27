import * as THREE from "three";
import { createGameAudio, type Cue } from "./audio";
import { BURST_WORDS, CAST, GAME_CONFIG as C, GRENADE, WEAPONS, SHOTGUN, SNIPER, survivalWave, streetZ, order, comboMultiplier, type Weapon } from "./config";
import { Arsenal } from "./arsenal";
import { createResolutionGovernor, detectQuality } from "./quality";
import { buildWorld, type Decor, type EnemyRig } from "./world";

/**
 * "Joker's Last Laugh": one authoritative loop owns gameplay, animation and rendering. React only receives
 * HUD snapshots when a value changes, plus short-lived feedback events (bursts, popups, quips).
 *
 * Gameplay runs on `clock` (frozen while paused); visual animation runs on `vt`, which also stops while
 * paused, so nothing jumps on resume. Every blend is frame-rate independent (exponential damping by dt).
 */

/** The title-screen arm pose (shoulder joint, radians): the gun raised out to his side, clear of his face. */
const TITLE_ARM = { yaw: 1.3, pitch: 0.45, roll: -0.6 };

export type Phase = "title" | "playing" | "paused" | "ending" | "over";
export type Hud = {
  score: number;
  lives: number;
  combo: number;
  multiplier: number;
  level: number;
  down: number;
  total: number;
  weapon: Weapon;
  loaded: number;
  reserve: number;
  reload: number;
  cover: string;
  durability: number;
  capacity: number;
  street: string;
  warning: string;
  banner: string;
  running: boolean;
  /** The Long Laugh is scoped: time runs slow until the trigger is released (or the focus meter runs dry). */
  scope: boolean;
  /** Slow-motion focus left, 0-1 in steps of 1/60. */
  focus: number;
};
export type Results = {
  score: number;
  bestCombo: number;
  hits: number;
  shots: number;
  accuracy: number;
  escaped: number;
  /** Leg wounds dealt: shots to the legs that left a goon limping instead of dropping them. */
  wounded: number;
  wave: number;
  best: number;
  newBest: boolean;
};
export type FeedbackEvent =
  | { type: "burst"; x: number; y: number; text: string; big: boolean }
  | { type: "popup"; x: number; y: number; text: string }
  | { type: "miss"; x: number; y: number }
  /** Shotgun blast ring: centre and radius in CSS pixels. */
  | { type: "blast"; x: number; y: number; r: number }
  | { type: "quip"; text: string }
  | { type: "lifeLost" };

export type GameCallbacks = {
  onPhase(phase: Phase): void;
  /** Every model has arrived (or failed) and every shader is compiled. */
  onReady?(): void;
  onHud(hud: Hud): void;
  onFeedback(event: FeedbackEvent): void;
  onResults(results: Results): void;
  /** Reticle position in CSS pixels, relative to the canvas; `spread` is the shotgun's radius there (0 for the pistol). */
  onReticle(x: number, y: number, onTarget: boolean, spread: number): void;
};

type Enemy = {
  rig: EnemyRig;
  state: "hidden" | "enter" | "peek" | "withdraw" | "relocate" | "exposed" | "track" | "warn" | "salvo" | "recover" | "hit" | "flee";
  // ±1 and 0 are rear posts. ±2 are forward flank positions.
  lane: number;
  previous: number;
  path: [number, number][];
  hp: number;
  until: number;
  rounds: number;
  cycle: number;
  flash: number;
  born: number;
  /** A first shot to the legs doesn't drop them: they go down on one knee, then limp for the rest of their life. */
  wounds: { leg: boolean };
  /** The leg wound stuns them until this clock time; officers then fight back. */
  stunUntil: number;
};
/** Police take this much longer to react: the wait before they decide to shoot and their "!" warning both stretch. */
const OFFICER_REACTION = 1.4;
/** How long a leg wound keeps a goon down on one knee (ms) before they get up, limping, and fight on. */
const LEG_STUN_MS = 1500;
/** Score and popup words for shooting scenery to pieces. */
const DECOR_WORDS = { banner: ["RIP!", "SHRED!"], shutter: ["CLANG!", "CRASH!"], neon: ["ZZT!", "FIZZ!"] } as const;
const DECOR_POINTS = 50;
const BEST_KEY = "envi9-joker-best";
const QUIPS = {
  lose: ["Tough crowd.", "Nobody laughs at MY jokes..."],
};
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const damp = THREE.MathUtils.damp;
/** Extra screen-space reach (CSS px) for touch shots: forgiving for fingers, still blocked by cover. */
const TOUCH_REACH = 16;
/** Where the reticle may go (normalised): keeps it out of the HUD strip and the screen edges. */
const AIM_BOUNDS = { x: [0.03, 0.97], y: [0.1, 0.93] } as const;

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
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 140);
  const audio = createGameAudio();
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tmp = new THREE.Vector3(),
    tmp2 = new THREE.Vector3(),
    tmp3 = new THREE.Vector3();

  /* ---------------------------------------------------------------- effects (pooled) */
  const flashTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    g.translate(64, 64);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    glow.addColorStop(0, "rgba(255,240,170,1)");
    glow.addColorStop(0.35, "rgba(255,200,80,.8)");
    glow.addColorStop(1, "rgba(255,120,0,0)");
    g.fillStyle = glow;
    g.fillRect(-64, -64, 128, 128);
    g.fillStyle = "#fff6c8";
    g.strokeStyle = "#0d0d0d";
    g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 20 : 48,
        a = (i / 16) * Math.PI * 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const flashMaterial = new THREE.SpriteMaterial({ map: flashTexture, transparent: true, depthWrite: false, toneMapped: false });
  const muzzleFlash = new THREE.Sprite(flashMaterial);
  muzzleFlash.scale.setScalar(0.7);
  muzzleFlash.visible = false;
  scene.add(muzzleFlash);
  const muzzleLight = quality.muzzleLight ? new THREE.PointLight(0xffc860, 0, 7, 2) : null;
  // Always in the scene, whatever gun is out: a light joining or leaving would recompile every material.
  if (muzzleLight) scene.add(muzzleLight);
  const tracerGeometry = new THREE.BufferGeometry();
  // One segment per line of fire: the pistol uses one, a shotgun blast one per goon it hits (plus the aim line).
  const TRACERS = SHOTGUN.maxKills + 1;
  tracerGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRACERS * 6), 3));
  const tracerMaterial = new THREE.LineBasicMaterial({ color: 0x1ddd33, transparent: true, toneMapped: false });
  const tracer = new THREE.LineSegments(tracerGeometry, tracerMaterial);
  tracer.frustumCulled = false;
  tracer.visible = false;
  scene.add(tracer);
  let flashUntil = 0,
    tracerUntil = 0,
    flashSize = 0.7;
  // Gag Grenades: a small pool of lobbed shells. Each arcs to its mark, lands, blinks through its fuse and blows.
  const grenadeShape = new THREE.SphereGeometry(0.17, 12, 8);
  const grenadeMaterial = new THREE.MeshLambertMaterial({ color: 0x3d6b2a, emissive: 0x0c1a08 });
  const lampShape = new THREE.SphereGeometry(0.065, 8, 6);
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xff3a52, toneMapped: false });
  type Grenade = { mesh: THREE.Mesh; lamp: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; at: number; blowAt: number; live: boolean };
  const grenades: Grenade[] = Array.from({ length: 4 }, () => {
    const mesh = new THREE.Mesh(grenadeShape, grenadeMaterial);
    const lamp = new THREE.Mesh(lampShape, lampMaterial);
    lamp.position.y = 0.16;
    mesh.add(lamp);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, lamp, from: new THREE.Vector3(), to: new THREE.Vector3(), at: 0, blowAt: 0, live: false };
  });

  /* ---------------------------------------------------------------- state */
  let phase: Phase = "title";
  let clock = 0; // gameplay milliseconds, frozen while paused
  let vt = 0; // visual milliseconds, frozen while paused
  let lives: number = C.startingLives;
  let score = 0,
    combo = 0,
    bestCombo = 0,
    hits = 0,
    shots = 0,
    landed = 0,
    escaped = 0,
    wounded = 0,
    smashed = 0;
  let weapon: Weapon = "pistol";
  let kick = 0;
  /** The reticle's last "would hit" state, reused between frames so pointer moves don't flicker it off. */
  let onTarget = false;
  const aim = { x: 0.5, y: 0.45 };

  const jokerAnim = { shootT: -1e9, cheerT: -1e9, sulkT: -1e9, heavy: false, final: false };
  const play = (cue: Cue, left?: number) => audio.play(cue, left);
  const setPhase = (next: Phase) => {
    phase = next;
    callbacks.onPhase(next);
  };
  const quip = (text: string) => callbacks.onFeedback({ type: "quip", text });
  let arsenal = new Arsenal();
  let index = 0,
    down = 0,
    spawned = 0,
    nextSpawn = 0,
    nextAttack = 0,
    endAt = 0;
  let since = 0,
    runAt = -1,
    runX = 0,
    immune = 0,
    nextStep = 0,
    ambient = 0;
  let lane = 0,
    x = 0,
    z = streetZ(0),
    duck = 0,
    hiding = false,
    peek = 0,
    exposeUntil = 0;
  let sprint = false,
    blocked = 0;
  /** performance.now() when the Long Laugh was scoped (real time, so slow motion can't stretch the 3 s limit); 0 = not scoped. */
  let scopeAt = 0;
  /** Slow-motion focus (real ms) banked when the scope last closed; scoping spends it, playing refills it. */
  let focus: number = SNIPER.hold;
  const focusLeft = () => (scopeAt ? Math.max(0, focus - (performance.now() - scopeAt)) : focus);
  const closeScope = () => {
    focus = focusLeft();
    scopeAt = 0;
  };
  /** Peek directions held down (keys or touch arrows), latest last, so letting go of one falls back to the other. */
  let peekHeld: number[] = [];
  /** C is held: letting go stands the Joker up again. */
  let coverHeld = false;
  const size = { w: 1, h: 1 };
  let encounter = survivalWave(0);
  const wave = () => encounter;
  const street = () => world.blocks[index % world.blocks.length];
  const solids = () => street().colliders;
  const postIntact = (lane: number) => street().posts.some((post) => post.lane === lane && post.hp > 0);
  const postAt = (object?: THREE.Object3D) => object && street().posts.find((post) => post.solids[0] === object);
  const shelter = () => street().cover[lane + 1];
  const enemies: Enemy[] = world.enemies.map((rig) => ({
    rig,
    state: "hidden",
    lane: 0,
    previous: 0,
    path: [],
    hp: 0,
    until: 0,
    rounds: 0,
    cycle: 0,
    flash: 0,
    born: 0,
    wounds: { leg: false },
    stunUntil: 0,
  }));
  const targetable = () => enemies.filter((e) => e.state === "track" || e.state === "warn" || e.state === "salvo");
  const hittable = () => enemies.filter((e) => e.state !== "hidden" && e.state !== "hit");
  const covered = () => shelter().hp > 0 && duck > 0.78 && Math.abs(x - lane * C.lane) < 0.45;
  const held = () => shelter().hp > 0 && hiding && !peek && clock >= exposeUntil;
  const active = () => phase === "playing" && runAt < 0;
  const hips = (root: THREE.Group) => [root.getObjectByName("leftHip")!, root.getObjectByName("rightHip")!];
  const strides = new Map([world.joker.root, ...enemies.map((e) => e.rig.root)].map((root) => [root, hips(root)]));
  function walk(root: THREE.Group, swing: number) {
    const [a, b] = strides.get(root)!;
    a.rotation.x = swing;
    b.rotation.x = -swing;
  }

  function resize() {
    size.w = Math.max(1, canvas.clientWidth);
    size.h = Math.max(1, canvas.clientHeight);
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.fov = camera.aspect < 0.85 ? 57 : 47;
    camera.updateProjectionMatrix();
  }
  function movement(dt: number) {
    const k = dt / 1000,
      j = world.joker.root;
    const before = x;
    let stride = 0;
    if (runAt >= 0) {
      const t = clamp01((clock - runAt) / C.run);
      const path = runX < 0 ? -1.92 : 1.92;
      x = THREE.MathUtils.lerp(runX, path, smooth(clamp01(t * 5))) * (1 - smooth(clamp01((t - 0.76) / 0.24)));
      z = streetZ(index) - C.spacing * smooth(clamp01((t - 0.16) / 0.84));
      stride = Math.sin(t * Math.PI);
      if (t === 1) begin(index + 1);
    } else {
      const step = k * (sprint ? C.sprintSpeed : C.moveSpeed);
      x += THREE.MathUtils.clamp(lane * C.lane - x, -step, step);
      stride = Math.min(1, Math.abs(x - before) / Math.max(0.001, step));
    }
    duck = damp(duck, held() && Math.abs(lane * C.lane - x) < 0.45 ? 1 : 0, C.crouchSpeed, k);
    const side = hiding ? peek * 0.81 : 0;
    j.position.set(damp(j.position.x, x + side, 24, k), 0, z);
    j.rotation.y = damp(j.rotation.y, phase === "title" ? 0.43 : THREE.MathUtils.clamp(x / 8 - (x - before) * 2, -0.7, 0.7), 8, k);

    walk(j, Math.sin(clock * 0.016) * 0.73 * stride);
    for (const hip of strides.get(j)!) {
      hip.rotation.x -= duck * 1.38;
      hip.position.y = 1.1 - 0.9 * duck;
    }
    if (stride > 0.1 && clock >= nextStep) {
      play("step");
      nextStep = clock + 190;
    }
    return stride;
  }

  function placeCamera(stride: number) {
    const j = world.joker.root.position;
    const narrow = camera.aspect < 0.85;
    const title = phase === "title";
    const offset = title ? (narrow ? 0.58 : 1.85) : Math.min(1.82, 1.2 * camera.aspect);
    // Frame both rows without panning each time an officer changes posts.
    const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = title ? 3.35 : Math.max(3.45, 4.05 / (halfFov * Math.max(0.32, camera.aspect)) + C.flankZ + C.flankAdvance);
    const pulse = options.reducedMotion ? 0 : Math.sin(clock * 0.032) * stride * 0.045 + kick * 0.06;
    camera.position.set(
      THREE.MathUtils.clamp(j.x + offset, -5.55, 5.55),
      (title ? 2.68 : narrow ? 4.5 : 3.75) - duck * 0.35 + pulse,
      z + distance + stride * 1.3,
    );
    camera.lookAt(title ? offset * 0.8 : 0, title ? 2.45 : 1.92, z - (title ? 8 : 5.55));
    camera.updateMatrixWorld();
    world.follow(z, index + (runAt >= 0 && clock - runAt > C.run * 0.35 ? 1 : 0), vt, options.reducedMotion);
  }

  // Sweep each travelled segment so thin cover still works on a long frame.
  const collision = new THREE.Raycaster();
  const walls: THREE.Intersection[] = [];
  function obstacle(a: THREE.Vector3, b: THREE.Vector3) {
    collision.set(a, tmp3.subVectors(b, a).normalize());
    collision.far = a.distanceTo(b);
    walls.length = 0;
    return collision.intersectObjects(solids(), false, walls)[0];
  }
  const boltMaterial = new THREE.MeshBasicMaterial({ color: 0xffb34d, toneMapped: false });
  const boltShape = new THREE.CylinderGeometry(0.026, 0.048, 0.88, 5).rotateX(Math.PI / 2);
  const bolts = Array.from({ length: 8 }, () => {
    const mesh = new THREE.Mesh(boltShape, boltMaterial);
    const spark = new THREE.Sprite(flashMaterial);
    mesh.visible = spark.visible = false;
    scene.add(mesh, spark);
    return { mesh, spark, start: new THREE.Vector3(), end: new THREE.Vector3(), at: 0, fade: 0 };
  });
  function launch(e: Enemy) {
    const b = bolts.find((b) => !b.mesh.visible);
    if (!b) return;
    b.start.set(0, -1, 0.1);
    e.rig.armR!.localToWorld(b.start);
    b.end.copy(world.joker.root.position);
    // Aim is committed at discharge. Low follow-up shots can strike the barricade.
    b.end.y = (e.state === "salvo" ? 1.04 : 1.72) - duck * 1.14;
    // Rear units suppress cover. A flanker aims at the crouched player; the
    // swept segment still has to pass the physical edge of the barricade.
    if (covered()) {
      if (isFlank(e.lane)) {
        // Aim for the exposed shoulder if the low shot would strike another prop.
        b.end.y = 0.86;
        if (obstacle(b.start, b.end)) b.end.y = 1.13;
      } else b.end.set(lane * C.lane, 0.69, z - 1.55);
    }
    b.at = clock;
    b.mesh.position.copy(b.start);
    b.mesh.lookAt(b.end);
    b.mesh.visible = b.spark.visible = true;
    b.spark.position.copy(b.start);
    b.spark.scale.setScalar(0.65);
    b.fade = clock + 100;
    play("incoming");
  }
  function projectiles() {
    for (const b of bolts) {
      b.spark.visible = clock < b.fade;
      if (!b.mesh.visible) continue;
      const progress = clamp01((clock - b.at) / C.projectile);
      const end = tmp.lerpVectors(b.start, b.end, progress);
      const wall = obstacle(b.mesh.position, end);
      b.mesh.position.copy(end);
      if (!wall && progress < 1) continue;
      b.mesh.visible = false;
      const player = world.joker.root.position;
      const connects = Math.abs(player.x - end.x) < 0.48 && end.y <= 2.37 - 1.18 * duck;
      if (wall) {
        blocked++;
        b.spark.position.copy(wall.point);
        b.fade = clock + 145;
        play("block");
        const prop = street().cover.find((c) => c.solids.some((s) => s === wall.object));
        if (prop) {
          prop.hp--;
          street().syncCover();
        }
        if (prop && !prop.hp) {
          if (prop === shelter()) {
            hiding = false;
            peek = 0;
          }
          play("blast");
          quip("Cover gone! Move to another position.");
        }
        callbacks.onFeedback({
          type: "popup",
          ...toScreen(wall.point),
          text: prop ? (prop.hp ? "BLOCK · " + prop.hp + "/" + prop.capacity : "SMASH!") : "BLOCK!",
        });
      } else if (connects && clock >= immune) {
        lives--;
        combo = 0;
        immune = clock + C.impactGrace;
        jokerAnim.sulkT = clock;
        play("lifeLost");
        callbacks.onFeedback({ type: "lifeLost" });
        if (!lives) {
          finish();
          return;
        }
      }
    }
  }
  function clearShots() {
    for (const b of bolts) {
      b.mesh.visible = b.spark.visible = false;
      b.fade = 0;
    }
    for (const g of grenades) g.live = g.mesh.visible = false;
  }
  // All arrivals follow the same passable corridor from a side alley.
  function arrive(e: Enemy) {
    const side = e.lane || (e.cycle % 2 ? -1 : 1);
    e.state = "enter";
    e.born = clock;
    e.rig.root.position.set(side * (street().width + 3.85), 0, z + C.alleyZ);
    e.rig.root.rotation.y = (-side * Math.PI) / 2;
    e.rig.root.visible = true;
    e.rig.alert.visible = false;
    e.rig.body.rotation.set(0, 0, 0);
    e.rig.spine.rotation.x = 0;
    e.rig.flash[0].opacity = 0;
  }
  function enter() {
    const w = wave();
    if (clock < nextSpawn || spawned >= w.roster.length) return;
    const group = enemies.filter((e) => e.state !== "hidden");
    if (group.length >= w.active) return;
    const kind = w.roster[spawned];
    const e = enemies.find((enemy) => enemy.rig.kind === kind && enemy.state === "hidden");
    if (!e) return;
    const slots = spawned % 2 ? [1, -1, 0] : [-1, 1, 0];
    const free = slots.filter((n) => !group.some((a) => a.lane === n));
    e.lane = free.find(postIntact) ?? free[0];
    e.previous = e.lane;
    e.path.length = 0;
    e.hp = CAST[kind].hp;
    e.wounds.leg = false;
    e.stunUntil = 0;
    e.rig.body.position.y = 0;
    e.rig.spine.rotation.y = 0;
    e.flash = 0;
    e.cycle = 0;
    e.rounds = 0;
    e.until = 0;
    arrive(e);
    if (CAST[kind].shots && !postIntact(e.lane)) rotatePost(e);
    spawned++;
    nextSpawn = clock + w.spawn;
    play(kind === "elite" ? "siren" : "emerge");
    if (kind === "elite") quip("Captain on the street!");
  }
  const isFlank = (post: number) => Math.abs(post) === 2;
  const rearGap = (side: number) => Math.sign(side) * (C.postX - C.peekX);
  function postPosition(post: number, cycle: number) {
    const forward = isFlank(post);
    const centre = forward ? Math.sign(post) * C.flankX : post * C.postX;
    const depth = forward ? C.flankZ : C.postZ;
    const back = forward ? depth - 1.16 : C.alleyZ;
    const front = depth + (forward ? C.flankAdvance : 0.88);
    const side = post ? -Math.sign(post) : cycle % 2 ? -1 : 1;
    const opening = centre + side * C.peekX;
    // Stay on the extension of the player's sightline through the prop.
    const hideX = centre + (centre - world.joker.root.position.x) * (back / depth - 1);
    return { hideX, opening, back: z + back, front: z + front };
  }

  // Reserve a new post before moving. Prefer a clear angle across the player's
  // lane, separated from the other officers' fire. Avoid returning to the
  // last post unless the squad has left no alternative.
  function rotatePost(e: Enemy) {
    const squad = enemies.filter((a) => a !== e && a.state !== "hidden" && a.state !== "hit");
    const player = world.joker.root.position;
    const angle = (post: number, cycle: number) => {
      const p = postPosition(post, cycle);
      return Math.atan2(p.opening - player.x, z - p.front);
    };
    let best = -Infinity,
      destination = e.lane;
    for (const post of [-2, 2, -1, 1, 0]) {
      if (post === e.lane || !postIntact(post) || squad.some((a) => a.lane === post)) continue;
      const bearing = angle(post, e.cycle);
      const separation = squad.reduce((gap, a) => Math.min(gap, Math.abs(bearing - angle(a.lane, a.cycle))), Math.PI);
      const change = Math.abs(bearing - angle(e.lane, e.cycle - 1));
      const spot = postPosition(post, e.cycle);
      const sight = obstacle(new THREE.Vector3(spot.opening, 1.8, spot.front), new THREE.Vector3(player.x, 1.8, z));
      const flankBonus = isFlank(post) ? (e.rig.kind === "scout" ? 1.45 : 0.85) : 0;
      const score = separation + change + flankBonus - (sight ? 4 : 0) - (post === e.previous ? 1.2 : 0);
      if (score > best) {
        best = score;
        destination = post;
      }
    }
    const old = e.lane;
    e.previous = old;
    e.lane = destination;
    e.rounds = 0;
    e.rig.alert.visible = false;
    e.path.length = 0;
    // A post can collapse mid-route. Rebuild from the officer's actual position.
    const p = e.rig.root.position;
    if (destination === old && postIntact(old)) {
      e.state = "recover";
      e.until = clock + wave().recover;
      return;
    }
    // No free cover left. Finish the approach in the open and try again after firing.
    const exposed = destination === old;
    const alreadyThere = exposed && e.state !== "enter" && e.state !== "relocate";
    e.state = exposed ? "exposed" : "relocate";
    if (alreadyThere) return;
    if (p.z > z + C.alleyZ) {
      const gap = rearGap(p.x || old || 1);
      e.path.push([gap, p.z], [gap, z + C.alleyZ]);
    }
    if (isFlank(destination)) {
      e.path.push([rearGap(destination), z + C.alleyZ], [rearGap(destination), postPosition(destination, e.cycle).back]);
    } else if (exposed) {
      e.path.push([postPosition(destination, e.cycle).opening, z + C.alleyZ]);
    }
  }

  function updateEnemy(e: Enemy, dt: number) {
    if (e.state === "hidden") return;
    const r = e.rig,
      kind = r.kind,
      type = CAST[kind],
      w = wave();
    const k = dt / 1000,
      s = (clock - e.born) * 0.001 * type.speed;
    const p = r.root.position;
    const { hideX, opening, back, front } = postPosition(e.lane, e.cycle);
    let walking = false;
    let heading = Math.atan2(x - p.x, z - p.z);
    // Axis-aligned waypoints keep the rig clear of the whole locker, even on long frames.
    const walkTo = (tx: number, tz: number, rate = 5) => {
      const dx = tx - p.x,
        dz = tz - p.z;
      const distance = Math.hypot(dx, dz);
      const step = k * rate * (0.6 + 0.4 * type.speed) * (e.wounds.leg ? 0.45 : 1);
      if (distance <= step) {
        p.x = tx;
        p.z = tz;
        return true;
      }
      walking = true;
      if (e.state !== "withdraw") heading = Math.atan2(dx, dz);
      p.x += (dx * step) / distance;
      p.z += (dz * step) / distance;
      return false;
    };
    const withdraw = () => {
      if (type.shots && !postIntact(e.lane)) rotatePost(e);
      else e.state = "withdraw";
      e.rounds = 0;
      if (type.shots) play("radio");
    };
    // A fresh wound stuns them: no walking and no shooting until it wears off. Then they carry on along the same
    // route, limping, and officers take their usual turn in the attack queue.
    const stunned = e.stunUntil > clock && e.state !== "hit";
    if (!stunned) switch (e.state) {
      case "enter":
        if (walkTo(hideX, back, 6.8)) {
          e.state = "recover";
          e.until = clock + (type.shots ? 340 : 95);
        }
        break;
      case "exposed":
      case "relocate": {
        const step = e.path[0];
        if (step) {
          if (walkTo(step[0], step[1], C.rotationSpeed)) e.path.shift();
        } else if (e.state === "exposed") {
          if (walkTo(opening, front, C.rotationSpeed)) {
            e.state = "track";
            e.until = clock + (w.exposure / type.speed) * (type.shots ? OFFICER_REACTION : 1);
          }
        } else if (walkTo(hideX, back, C.rotationSpeed)) {
          e.state = "recover";
          e.until = clock + w.recover * 0.55;
        }
        break;
      }
      case "recover":
        walkTo(hideX, back, 3);
        if (clock >= e.until) e.state = "peek";
        break;
      case "peek":
        if (p.x !== opening) walkTo(opening, back);
        else if (walkTo(opening, front)) {
          e.state = "track";
          e.until = clock + (w.exposure / type.speed) * (type.shots ? OFFICER_REACTION : 1);
        }
        break;
      case "track":
        if (clock >= e.until) {
          // Keep one officer on overwatch while their partner crosses the street.
          if (!type.shots) withdraw();
          else if (clock >= nextAttack) {
            e.state = "warn";
            e.until = clock + (w.warn + (isFlank(e.lane) ? C.flankWarning : 0)) * OFFICER_REACTION;
            e.rounds = type.shots;
            nextAttack = e.until + C.attackGap;
            play("warning");
          }
        }
        break;
      case "warn":
      case "salvo":
        if (clock >= e.until) {
          launch(e);
          if (--e.rounds) {
            e.state = "salvo";
            e.until = clock + C.burstGap;
          } else withdraw();
        }
        break;
      case "withdraw":
        if (p.z !== back) walkTo(opening, back, 6);
        else if (walkTo(hideX, back, 6)) {
          e.cycle++;
          if (type.shots) rotatePost(e);
          else if (e.cycle % 2 === 0) {
            escaped++;
            combo = 0;
            e.state = "flee";
          } else {
            e.state = "recover";
            e.until = clock + w.recover;
          }
        }
        break;
      case "flee":
        if (walkTo((e.lane || 1) * (street().width + 3.85), back, 7)) arrive(e);
        break;
      case "hit":
        if (clock >= e.until) {
          r.root.visible = false;
          e.state = "hidden";
          return;
        }
        break;
    }
    const warning = e.state === "warn" || e.state === "salvo";
    r.alert.visible = warning;
    r.alert.scale.setScalar(options.reducedMotion ? 0.65 : 0.64 + Math.sin(clock * 0.022) * 0.085);
    const retreat = e.state === "recover" || e.state === "withdraw";
    const height = kind === "elite" ? 1.16 : kind === "sneaky" ? 0.91 : kind === "heavy" ? 1.06 : 1;
    r.root.scale.setScalar(height);
    r.root.rotation.y = damp(r.root.rotation.y, heading, 13, k);
    r.body.rotation.z = damp(r.body.rotation.z, e.state === "hit" ? 1.5 : 0, 10, k);
    const kneeling = stunned && e.wounds.leg;
    // Legs: a kneel while the leg wound stuns them, then a short, uneven stride on the bad leg.
    const stride = Math.sin(s * 13);
    walk(r.root, kneeling ? 0.95 : walking ? stride * (e.wounds.leg ? (stride > 0 ? 0.62 : 0.22) : 0.56) : 0);
    // Body height: down on one knee, or a dip each time weight lands on the wounded leg.
    const dip = kneeling ? -0.44 : e.wounds.leg ? (walking ? -Math.max(0, stride) * 0.17 : -0.05) : 0;
    r.body.position.y = damp(r.body.position.y, dip, kneeling ? 14 : 9, k);
    r.spine.rotation.x = damp(r.spine.rotation.x, e.flash > clock ? -0.17 : kneeling ? 0.38 : 0, 10, k);
    // A leg wound leans them over the bad leg.
    r.spine.rotation.z = damp(r.spine.rotation.z, e.wounds.leg ? 0.18 + (walking ? Math.max(0, stride) * 0.16 : 0) : 0, 10, k);
    r.head.rotation.y = warning || stunned ? 0 : Math.sin(s * 3) * 0.32;
    r.face.brows.rotation.z = warning ? 0.14 : 0;
    r.flash[0].opacity = clamp01((e.flash - clock) / 165) * 0.62;
    r.glow.visible = e.flash > clock;
    if (kneeling && r.armR && r.armL) {
      // Down on one knee, a hand clamped to the wound.
      r.armL.rotation.x = damp(r.armL.rotation.x, -0.55, 12, k);
      r.armL.rotation.z = damp(r.armL.rotation.z, -0.1, 12, k);
      r.armR.rotation.x = damp(r.armR.rotation.x, -0.35, 12, k);
    } else if (type.shots && r.armR && r.armL) {
      r.armR.rotation.x = damp(r.armR.rotation.x, warning ? -1.56 : retreat ? -0.25 : -1, 11, k);
      r.armL.rotation.x = damp(r.armL.rotation.x, warning ? -1.48 : -0.8, 9, k);
      r.armL.rotation.z = damp(r.armL.rotation.z, 0, 12, k);
    } else if (r.armL && r.armR) {
      r.armL.rotation.z = -0.45 + Math.sin(s * 7) * 0.4;
      r.armR.rotation.z = -r.armL.rotation.z;
    }
  }
  /* ---------------------------------------------------------------- shooting */
  const toScreen = (point: THREE.Vector3) => {
    tmp2.copy(point).project(camera);
    return { x: (tmp2.x * 0.5 + 0.5) * size.w, y: (-tmp2.y * 0.5 + 0.5) * size.h };
  };
  const rayAt = (x: number, y: number) => {
    ndc.set(x * 2 - 1, -(y * 2 - 1));
    raycaster.setFromCamera(ndc, camera);
  };

  /** Scenery in this street that can still be shot (banners, shutters, the neon). */
  const decorLeft = () => street().decor.filter((d) => d.hp > 0);
  const candidates: THREE.Object3D[] = [],
    touched: THREE.Intersection[] = [];
  /**
   * First thing a shot at (x, y) touches: an exposed enemy's hitbox, a car or cover (they block shots behind them),
   * or a piece of scenery.
   */
  const castAt = (x: number, y: number) => {
    rayAt(x, y);
    candidates.length = touched.length = 0;
    for (const solid of solids()) candidates.push(solid);
    for (const e of enemies) if (e.state !== "hidden" && e.state !== "hit") candidates.push(e.rig.hitbox, e.rig.legbox);
    for (const d of street().decor) if (d.hp > 0) candidates.push(d.proxy);
    const hit = raycaster.intersectObjects(candidates, false, touched)[0];
    const enemy = hit && enemies.find((e) => e.rig.hitbox === hit.object || e.rig.legbox === hit.object);
    const decor = hit && !enemy ? street().decor.find((d) => d.proxy === hit.object) : undefined;
    return { hit, enemy, decor };
  };
  /** Bullet holes, a jolt and a word for each hit on scenery; it breaks for a small bonus when its hits run out. */
  function hitDecor(d: Decor, point: THREE.Vector3, normal?: THREE.Vector3, blast = false) {
    if (d.hp <= 0) return;
    d.hp = blast ? 0 : d.hp - 1;
    if (normal && !blast) world.scar(d, point, normal);
    d.swingV += d.kind === "banner" ? 3.2 * (Math.random() < 0.5 ? -1 : 1) : 2.4;
    const screen = toScreen(point);
    if (d.hp > 0) {
      callbacks.onFeedback({ type: "popup", ...screen, text: d.kind === "neon" ? "ZAP!" : d.kind === "banner" ? "RIP" : "CLANG" });
      play("block");
      return;
    }
    d.fallT = 0;
    score += DECOR_POINTS;
    smashed++;
    callbacks.onFeedback({ type: "burst", ...screen, text: pick(DECOR_WORDS[d.kind]), big: false });
    callbacks.onFeedback({ type: "popup", ...screen, text: "+" + DECOR_POINTS });
    play(d.kind === "neon" ? "warning" : "block");
  }
  /**
   * Touch reach: if a finger lands just outside an exposed goon (within TOUCH_REACH pixels of its hitbox on
   * screen), the shot goes to the goon's centre instead, but only if that line of fire is not blocked by a car.
   */
  const reachFor = (x: number, y: number) => {
    let best: { enemy: Enemy; cx: number; cy: number; d: number } | null = null;
    for (const enemy of hittable()) {
      const { hitbox, box } = enemy.rig;
      hitbox.getWorldPosition(tmp3);
      const centre = toScreen(tmp3);
      const right = toScreen(tmp.copy(tmp3).add(tmp2.set(box.width / 2, 0, 0)));
      const top = toScreen(tmp.copy(tmp3).add(tmp2.set(0, box.height / 2, 0)));
      const hw = Math.abs(right.x - centre.x) + TOUCH_REACH,
        hh = Math.abs(top.y - centre.y) + TOUCH_REACH;
      const px = x * size.w,
        py = y * size.h;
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
    if (direct.enemy || !reach || postAt(direct.hit?.object)) return direct;
    return reachFor(x, y) ?? direct;
  };
  const aimPoint = new THREE.Vector3();
  const updateAimPoint = () => {
    rayAt(aim.x, aim.y);
    const ray = raycaster.ray;
    const t = ray.direction.z < -1e-4 ? (z - 8 - ray.origin.z) / ray.direction.z : 20;
    aimPoint.copy(ray.origin).addScaledVector(ray.direction, t);
  };

  /** Draws one tracer segment per line of fire from the muzzle; unused segments collapse to a point. */
  const drawTracers = (from: THREE.Vector3, ends: THREE.Vector3[]) => {
    const positions = tracerGeometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < TRACERS; i++) {
      const end = ends[i] ?? from;
      positions.setXYZ(i * 2, from.x, from.y, from.z);
      positions.setXYZ(i * 2 + 1, end.x, end.y, end.z);
    }
    positions.needsUpdate = true;
    tracer.visible = true;
    tracerMaterial.opacity = 1;
    tracerUntil = clock + 90;
  };
  const fireEffects = (muzzle: THREE.Object3D, size: number) => {
    jokerAnim.shootT = clock;
    muzzle.getWorldPosition(tmp);
    flashSize = size;
    muzzleFlash.position.copy(tmp);
    muzzleFlash.material.rotation = Math.random() * Math.PI;
    muzzleFlash.visible = true;
    flashUntil = clock + 55;
    if (muzzleLight) {
      muzzleLight.position.copy(tmp);
      muzzleLight.intensity = size > 1 ? 40 : 22;
    }
    return tmp.clone();
  };

  /** A radius 8 units away, in CSS pixels. */
  function spreadPixels(radius = SHOTGUN.radius) {
    const middle = toScreen(spreadPoint.set(0, 2, z - 8)).y;
    return Math.abs(middle - toScreen(spreadPoint.set(0, 2 + radius, z - 8)).y);
  }
  const spreadPoint = new THREE.Vector3();
  /** The reticle's ring: the shotgun's spread, or the grenade's blast radius; 0 for single-shot guns. */
  const ringPixels = () => (weapon === "shotgun" ? spreadPixels() : weapon === "grenade" ? spreadPixels(GRENADE.radius) : 0);
  function blastTargets() {
    const center = { x: aim.x * size.w, y: aim.y * size.h },
      radius = spreadPixels();
    return hittable()
      .map((enemy) => {
        const point = enemy.rig.hitbox.getWorldPosition(new THREE.Vector3());
        const p = toScreen(point);
        return { enemy, point, d: Math.hypot(center.x - p.x, center.y - p.y) };
      })
      .filter((t) => t.d <= radius && t.point.distanceTo(world.joker.root.position) < SHOTGUN.range && !obstacle(camera.position, t.point))
      .sort((a, b) => a.d - b.d)
      .slice(0, SHOTGUN.maxKills);
  }
  // First confirmed hit of each Jester burst can arc to two other visible targets.
  // The arc is tested segment by segment, so it cannot travel through a locker.
  const arcShape = new THREE.BufferGeometry();
  const arcPoints = new THREE.BufferAttribute(new Float32Array(12 * 6 * 3), 3);
  arcShape.setAttribute("position", arcPoints);
  const arcMaterial = new THREE.MeshBasicMaterial({
    color: 0xb9ff54,
    toneMapped: false,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const arc = new THREE.Mesh(arcShape, arcMaterial);
  arc.visible = false;
  arc.frustumCulled = false;
  scene.add(arc);
  /** The current trigger pull has hit something that protects a combo (an enemy, a police post or scenery). */
  let volleyLanded = false;
  let charged = false,
    arcUntil = 0,
    chains = 0;
  function chain(targets: { enemy: Enemy; point: THREE.Vector3 }[]) {
    let count = 0;
    while (targets.length < 3) {
      const from = targets[targets.length - 1].point;
      const next = targetable()
        .filter((e) => !targets.some((t) => t.enemy === e))
        .map((enemy) => ({ enemy, point: enemy.rig.hitbox.getWorldPosition(new THREE.Vector3()) }))
        .filter((t) => !obstacle(from, t.point))
        .sort((a, b) => a.point.distanceToSquared(from) - b.point.distanceToSquared(from))[0];
      if (!next) break;
      targets.push(next);
      let last = from;
      for (let i = 1; i <= 6; i++) {
        const end = from.clone().lerp(next.point, i / 6);
        if (i !== 6) end.y += i % 2 ? 0.2 : -0.15;
        // Draw a narrow ribbon. WebGL lines are limited to one pixel on most phones.
        for (const [p, dy] of [
          [last, -1],
          [last, 1],
          [end, -1],
          [end, -1],
          [last, 1],
          [end, 1],
        ] as const) {
          arcPoints.setXYZ(count++, p.x, p.y + dy * 0.035, p.z);
        }
        last = end;
      }
    }
    if (count) {
      chains++;
      arcShape.setDrawRange(0, count);
      arcPoints.needsUpdate = true;
      arcUntil = clock + 320;
      play("combo");
      quip("Wild Chain ×" + targets.length);
    }
  }
  function damagePost(post: NonNullable<ReturnType<typeof postAt>>, point: THREE.Vector3) {
    post.hp = Math.max(0, post.hp - arsenal.spec.damage);
    street().syncCover();
    const screen = toScreen(point);
    if (post.hp) {
      play("block");
      callbacks.onFeedback({ type: "popup", ...screen, text: "COVER " + post.hp + "/" + post.capacity });
      return;
    }
    play("blast");
    callbacks.onFeedback({ type: "burst", ...screen, text: "SMASH!", big: true });
    for (const officer of hittable()) {
      if (officer.lane === post.lane && CAST[officer.rig.kind].shots) rotatePost(officer);
    }
  }
  /**
   * Lands hits on each target in order: damage, combo, score, popups and knock-downs. `pierce` (the Long Laugh and
   * grenade blasts) ignores a riot shield.
   */
  function strike(
    targets: { enemy: Enemy; point: THREE.Vector3; real?: boolean }[],
    damage: number,
    { big = false, aimed = false, wild = false, pierce = false } = {},
  ) {
    targets.forEach(({ enemy: e, point, real }, i) => {
      const local = e.rig.hitbox.worldToLocal(point.clone());
      const precise = i === 0 && aimed && Math.abs(local.x) < C.precision && Math.abs(local.y) < C.precision;
      const guarded = e.rig.kind === "shield" && local.y < 0.1 && e.state !== "warn" && !pierce;
      // A bullet that really landed on the legs (not a Jester arc or a blast centre).
      const leg = real && !(wild && i > 0) && e.rig.body.worldToLocal(point.clone()).y < 1.2;
      if (wild && (e.state === "warn" || e.state === "salvo")) {
        e.state = "track";
        e.rounds = 0;
        e.until = clock + C.chainInterrupt;
        e.rig.alert.visible = false;
        callbacks.onFeedback({ type: "popup", ...toScreen(point), text: "JAMMED!" });
      }
      const wound = leg && !guarded && !e.wounds.leg;
      if (wound) {
        // The first leg shot never drops them: down on one knee (any volley is spoiled), then a limp.
        e.wounds.leg = true;
        e.hp = Math.max(1, e.hp - damage);
        wounded++;
        e.stunUntil = clock + LEG_STUN_MS;
        e.until = Math.max(e.until, clock) + LEG_STUN_MS;
        if (e.state === "warn" || e.state === "salvo") {
          e.state = "track";
          e.rounds = 0;
        }
        // An officer already in position is ready to fight as soon as he is up and the attack queue lets him.
        if (e.state === "track" && CAST[e.rig.kind].shots) e.until = e.stunUntil;
        e.rig.alert.visible = false;
      } else e.hp -= (wild && i > 0 ? C.chainDamage : damage) * (guarded ? C.shieldScale : 1);
      hits++;
      combo++;
      bestCombo = Math.max(bestCombo, combo);
      const reward = arsenal.reward(combo);
      if (reward) {
        play("combo");
        quip(reward);
      }
      const gain = C.hitPoints * comboMultiplier(combo) + (precise ? C.perfectBonus : 0) + (i ? C.multiBonus : 0);
      score += gain;
      e.flash = clock + 165;
      const screen = toScreen(point);
      callbacks.onFeedback({ type: "popup", ...screen, text: (precise ? "Bullseye " : wound ? "Leg hit " : "") + "+" + gain });
      play(precise ? "perfect" : "hit");
      if (e.hp <= 0) {
        down++;
        e.state = "hit";
        e.until = clock + 360;
        e.rig.alert.visible = false;
        callbacks.onFeedback({ type: "burst", ...screen, text: pick(BURST_WORDS), big });
      }
    });
  }
  /** Lobs a grenade from the launcher to the aimed spot on the ground (or the first prop in the way). */
  function launchGrenade(from: THREE.Vector3) {
    const g = grenades.find((item) => !item.live);
    if (!g) return;
    const direct = shotAt(aim.x, aim.y, coarse);
    if (!direct.hit) updateAimPoint();
    const mark = obstacle(from, direct.hit?.point ?? aimPoint)?.point ?? direct.hit?.point ?? aimPoint;
    g.from.copy(from);
    g.to.set(mark.x, 0.17, Math.min(mark.z, z - 1.5));
    g.at = clock;
    g.blowAt = 0;
    g.live = g.mesh.visible = g.lamp.visible = true;
    g.mesh.position.copy(from);
  }
  function blowGrenade(g: Grenade) {
    g.live = g.mesh.visible = false;
    const centre = g.to;
    const targets = hittable()
      .map((enemy) => ({ enemy, point: enemy.rig.hitbox.getWorldPosition(new THREE.Vector3()) }))
      .map((t) => ({ ...t, d: Math.hypot(t.enemy.rig.root.position.x - centre.x, t.enemy.rig.root.position.z - centre.z) }))
      .filter((t) => t.d <= GRENADE.radius)
      .sort((a, b) => a.d - b.d)
      .slice(0, GRENADE.maxKills);
    const at = toScreen(new THREE.Vector3(centre.x, 1, centre.z));
    const edge = toScreen(new THREE.Vector3(centre.x + GRENADE.radius, 1, centre.z));
    callbacks.onFeedback({ type: "blast", ...at, r: Math.max(24, Math.abs(edge.x - at.x)) });
    callbacks.onFeedback({ type: "burst", ...at, text: "KA-BOOM!", big: true });
    play("blast");
    kick = 1;
    for (const d of decorLeft()) {
      const at = d.proxy.getWorldPosition(new THREE.Vector3());
      if (Math.hypot(at.x - centre.x, at.z - centre.z) <= GRENADE.radius + 1.2 && at.y < 4.5) hitDecor(d, at, undefined, true);
    }
    if (!targets.length) {
      combo = 0;
      return;
    }
    landed++;
    strike(targets, WEAPONS.grenade.damage, { big: true, pierce: true });
  }
  /** Flight, fuse and blast for every live grenade. The lamp blinks faster as the fuse runs down. */
  function grenadeStep() {
    for (const g of grenades) {
      if (!g.live) continue;
      if (!g.blowAt) {
        const t = clamp01((clock - g.at) / GRENADE.flight);
        g.mesh.position.lerpVectors(g.from, g.to, t);
        g.mesh.position.y += Math.sin(t * Math.PI) * 1.4;
        g.mesh.rotation.x -= 0.25;
        if (t >= 1) {
          g.blowAt = clock + GRENADE.fuse;
          g.mesh.position.copy(g.to);
          play("block");
        }
        continue;
      }
      const left = g.blowAt - clock;
      g.lamp.visible = Math.floor(left / (left < 1000 ? 110 : 280)) % 2 === 0;
      if (left <= 0) blowGrenade(g);
    }
  }
  function fireRound() {
    const shotgun = weapon === "shotgun",
      sniper = weapon === "sniper";
    const j = world.joker;
    jokerAnim.heavy = shotgun || sniper || weapon === "grenade";
    const muzzle =
      shotgun ? j.shotgunMuzzle : weapon === "burst" ? j.burstMuzzle : sniper ? j.sniperMuzzle : weapon === "grenade" ? j.launcherMuzzle : j.muzzle;
    const from = fireEffects(muzzle, shotgun || sniper ? 1.25 : 0.62);
    if (weapon === "grenade") {
      launchGrenade(from);
      play("blast", 1);
      kick = 0.8;
      shots++;
      return;
    }
    const direct = shotAt(aim.x, aim.y, coarse);
    if (!direct.hit) updateAimPoint();
    // Resolve the muzzle path before removing cover. Even the last hit stops at the prop.
    const impact = obstacle(from, direct.hit?.point ?? aimPoint) ?? direct.hit;
    const post = postAt(impact?.object);
    const candidates: { enemy: Enemy; point: THREE.Vector3; real?: boolean }[] = shotgun
      ? blastTargets().map((t) => (t.enemy === direct.enemy && direct.hit ? { ...t, point: direct.hit.point, real: true } : t))
      : direct.enemy && direct.hit
        ? [{ enemy: direct.enemy, point: direct.hit.point, real: true }]
        : [];
    const targets = candidates.filter((t) => !obstacle(from, t.point));
    // arsenal.queued already counts this round off: +1 is the rounds left in the volley, this one included.
    play(shotgun ? "blast" : weapon === "burst" ? "burst" : "shoot", arsenal.queued + 1);
    kick = shotgun ? 1 : sniper ? 0.85 : 0.38;
    shots++;
    const at = { x: aim.x * size.w, y: aim.y * size.h };
    if (shotgun) callbacks.onFeedback({ type: "blast", ...at, r: spreadPixels() });
    const ends = targets.map((t) => t.point);
    if (post || !ends.length) ends.push(impact?.point ?? aimPoint);
    drawTracers(from, ends);
    if (post) {
      damagePost(post, impact.point);
      volleyLanded = true;
      if (!targets.length) {
        landed++;
        return;
      }
    }
    // Scenery takes the bullet when nothing closer did; it never breaks the combo.
    if (!targets.length && direct.decor && direct.hit && !obstacle(from, direct.hit.point)) {
      const normal = direct.hit.face ? direct.hit.face.normal.clone().transformDirection(direct.hit.object.matrixWorld) : undefined;
      hitDecor(direct.decor, direct.hit.point, normal);
      volleyLanded = true;
      return;
    }
    if (!targets.length) {
      for (const civilian of targetable()) {
        if (CAST[civilian.rig.kind].shots) continue;
        const point = toScreen(civilian.rig.root.position);
        if (Math.abs(point.x - at.x) < size.w * 0.14) civilian.cycle = 1;
      }
      // A volley is one shot: only its last round can break the streak, and only if none of them landed.
      if (!arsenal.queued && !volleyLanded) combo = 0;
      callbacks.onFeedback({ type: "miss", ...at });
      play("miss");
      return;
    }
    landed++;
    volleyLanded = true;
    const wild = weapon === "burst" && charged;
    if (wild) {
      charged = false;
      chain(targets);
    }
    strike(targets, arsenal.spec.damage, { big: shotgun || sniper, aimed: !shotgun, wild, pierce: sniper });
  }
  const shoot = () => {
    if (!active()) return;
    if (!arsenal.ammo.loaded) {
      play("empty");
      quip(arsenal.ammo.reserve ? "Reload!" : "Switch weapons!");
      return;
    }
    if (arsenal.trigger(clock, duck > 0.1 ? 215 : 0)) {
      charged = weapon === "burst";
      volleyLanded = false;
      if (hiding) exposeUntil = clock + C.peekDuration;
      arsenal.step(clock, fireRound);
    }
  };
  /** Trigger down. The Long Laugh scopes (slow motion) and waits for the release; every other gun fires now. */
  const pressTrigger = () => {
    if (weapon !== "sniper" || !arsenal.ammo.loaded) return shoot();
    if (!active() || scopeAt || arsenal.queued || arsenal.reloadAt || clock < arsenal.ready) return;
    scopeAt = performance.now();
    play("step");
  };
  /** Trigger up: a scoped Long Laugh fires (an empty focus meter releases it too). */
  const releaseTrigger = () => {
    if (!scopeAt) return;
    closeScope();
    shoot();
  };
  const heldGun = () => {
    const j = world.joker;
    return { pistol: j.gun, shotgun: j.shotgun, burst: j.burst, sniper: j.sniper, grenade: j.launcher }[weapon];
  };
  function setWeapon(next: Weapon) {
    if (!active() || arsenal.queued || arsenal.reloadAt) return;
    arsenal.weapon = weapon = next;
    world.joker.gun.visible = next === "pistol";
    world.joker.shotgun.visible = next === "shotgun";
    world.joker.burst.visible = next === "burst";
    world.joker.sniper.visible = next === "sniper";
    world.joker.launcher.visible = next === "grenade";
    closeScope();
    play("button");
  }
  const toggleWeapon = () => setWeapon(order[(order.indexOf(weapon) + 1) % order.length]);
  const reload = () => {
    if (active() && arsenal.reload(clock)) play("reload");
  };
  function cover(value = !hiding) {
    if (!active()) return;
    if (value && !shelter().hp) {
      quip("No cover here. Move left or right.");
      return;
    }
    hiding = value;
    peek = 0;
    if (!arsenal.queued) exposeUntil = 0;
    play("step");
  }
  function move(direction: number, fast = false) {
    if (!active()) return;
    sprint = fast;
    if (hiding && !fast) {
      peek = direction;
      return;
    }
    peek = 0;
    lane = THREE.MathUtils.clamp(lane + direction, -1, 1);
    if (!shelter().hp) hiding = false;
  }
  /** Recoil envelope: a sharp 25 ms kick, then an exponential settle (no delay on the next shot). */
  const recoil = (since: number) => (since < 0 ? 0 : since < 25 ? since / 25 : Math.exp(-(since - 25) / 75));
  const animateJoker = (dt: number, stride: number) => {
    const j = world.joker;
    const s = vt / 1000;
    const still = options.reducedMotion;
    const k = dt / 1000;
    // The upper body takes about a third of the turn towards the aim point; the arm takes the rest.
    j.root.updateWorldMatrix(true, false);
    const local = j.root.worldToLocal(tmp.copy(aimPoint)).sub(j.torso.position);
    const yawTarget = Math.atan2(-local.x, -local.z);
    const titleTurn = phase === "title";
    const turn = jokerAnim.final ? 0.9 : titleTurn ? 3.42 : THREE.MathUtils.clamp(yawTarget * 0.35, -0.55, 0.55);
    j.torso.rotation.y = titleTurn && still ? turn : damp(j.torso.rotation.y, turn, jokerAnim.final || titleTurn ? 3.2 : 9, k);
    j.shoulder.rotation.order = "YXZ";
    j.shoulder.updateWorldMatrix(true, false);
    const arm = j.torso.worldToLocal(tmp.copy(aimPoint)).sub(j.shoulder.position);
    const yaw = Math.atan2(-arm.x, -arm.z);
    const pitch = Math.atan2(arm.y, Math.hypot(arm.x, arm.z));
    const since = clock - jokerAnim.shootT;
    const r = phase === "playing" ? recoil(since) : 0;
    const aiming = phase === "playing" || phase === "paused";
    const resting = !aiming || !!jokerAnim.final || runAt >= 0 || duck > 0.45 || !!arsenal.reloadAt;
    // On the title screen he shows the gun off instead of letting the arm hang behind the crate.
    const show = titleTurn && !jokerAnim.final;
    j.shoulder.rotation.y = damp(j.shoulder.rotation.y, show ? TITLE_ARM.yaw : resting ? 0.2 : yaw, resting ? 5 : 22, k);
    const loading = arsenal.reloadAt ? Math.sin((Math.PI * (arsenal.reloadAt - clock)) / arsenal.spec.reload) : 0;
    const restPitch = arsenal.reloadAt ? -0.2 + loading * (weapon === "shotgun" ? -0.7 : 0.98) : -1.1;
    j.shoulder.rotation.z = show ? TITLE_ARM.roll : loading * (weapon === "burst" ? 1.1 : -0.5);
    j.shoulder.rotation.x = damp(j.shoulder.rotation.x, show ? TITLE_ARM.pitch : resting ? restPitch : pitch, resting ? 5 : 22, k);
    // Recoil is layered on top of the aim so it never fights the damping.
    const heavy = jokerAnim.heavy ? 1.7 : 1;
    for (const held of [j.gun, j.shotgun, j.burst, j.sniper, j.launcher]) {
      held.position.z = 0.09 * r * heavy;
      held.rotation.x = 0.38 * r * heavy;
    }
    // Toy flag pops out of the barrel on every shot.
    j.flag.visible = phase === "playing" && weapon === "pistol" && !jokerAnim.heavy && since > 0 && since < 420;
    if (j.flag.visible) j.flag.scale.setScalar(Math.max(0.001, Math.sin(clamp01(since / 420) * Math.PI) * 1.1));
    const sinceCheer = clock - jokerAnim.cheerT,
      sinceSulk = clock - jokerAnim.sulkT;
    let leftArm = -0.15,
      leftReach = 0,
      headTilt = 0,
      headTurn = 0,
      lean = 0,
      bob = 0;
    if (!still) {
      bob = Math.sin(s * 2.1) * 0.018;
      headTurn = Math.sin(s * 0.41) * 0.07;
    }
    if (jokerAnim.final) {
      leftArm = 0.1;
      headTilt = 0.45;
      lean = 0.25;
    } else if (sinceCheer < 520) {
      const c = Math.sin((sinceCheer / 520) * Math.PI);
      leftArm = -2.1 * c;
      headTilt = -0.2 * c;
    } else if (sinceSulk < 700) {
      const c = Math.sin((sinceSulk / 700) * Math.PI);
      headTilt = 0.3 * c;
      lean = 0.12 * c;
    } else if (titleTurn) {
      leftArm = -0.6 + (still ? 0 : Math.sin(s * 1.5) * 0.25);
      headTilt = still ? 0 : Math.sin(s * 0.9) * 0.15;
    } else if (aiming) leftReach = 0.25;
    j.leftArm.rotation.z = damp(j.leftArm.rotation.z, leftArm, 10, k);
    j.leftArm.rotation.x = damp(j.leftArm.rotation.x, leftReach + stride * Math.sin(clock * 0.016) * 0.85, 8, k);
    j.head.rotation.x = damp(j.head.rotation.x, headTilt - 0.05 * r, 10, k);
    j.head.rotation.y = damp(j.head.rotation.y, headTurn, 4, k);
    j.head.rotation.z = still ? 0 : Math.sin(s * 1.3) * 0.05;
    // Breathing and a slow shift of weight from one leg to the other.
    j.torso.position.set(still ? 0 : Math.sin(s * 0.55) * 0.03, 1.1 + bob - duck * 0.9, 0.03 * r);
    j.torso.scale.set(1, still ? 1 : 1 + Math.sin(s * 2.1) * 0.01, 1);
    j.torso.rotation.z = still ? 0 : Math.sin(s * 0.55) * -0.025;
    j.torso.rotation.x = damp(j.torso.rotation.x, lean - stride * 0.32 - duck * 0.62 + 0.045 * r, 12, k);
    // Coat tails swing gently and kick back towards the camera on each shot (harder for the shotgun).
    const tailTarget = still ? 0 : stride * 0.6 - 0.14 * r * heavy + Math.sin(s * 1.7) * 0.03;
    j.tails.rotation.x = damp(j.tails.rotation.x, tailTarget, 12, k);
  };

  /** The HUD's current values, written into `hud` (reused between frames; React is only given copies). */
  function snapshot(hud = {} as Hud): Hud {
    const warning = enemies.find((e) => e.state === "warn" || e.state === "salvo");
    const banner =
      runAt >= 0
        ? index === 1
          ? "Police inbound!"
          : "Street clear  +" + C.clearBonus
        : clock - since < C.opening
          ? "Wave " + String(index + 1).padStart(2, "0") + " · " + wave().title
          : "";
    const cover = shelter();
    hud.score = score;
    hud.lives = lives;
    hud.combo = combo;
    hud.multiplier = comboMultiplier(combo);
    hud.level = index + 1;
    hud.down = down;
    hud.total = wave().roster.length;
    hud.weapon = weapon;
    hud.loaded = arsenal.ammo.loaded;
    hud.reserve = arsenal.ammo.reserve;
    hud.reload = Math.max(0, Math.ceil((arsenal.reloadAt - clock) / 100));
    hud.street = wave().title;
    hud.durability = cover.hp;
    hud.capacity = cover.capacity;
    hud.cover = covered() ? cover.name : hiding ? "Exposed" : "Open";
    hud.warning = warning
      ? isFlank(warning.lane)
        ? (warning.lane < 0 ? "Left flank" : "Right flank") + " · Move!"
        : ["Left", "Centre", "Right"][warning.lane + 1] + (covered() ? " · Cover under fire!" : cover.hp ? " · Take cover!" : " · Move!")
      : bolts.some((b) => b.mesh.visible)
        ? "Incoming!"
        : "";
    hud.banner = banner;
    hud.running = runAt >= 0;
    hud.scope = scopeAt > 0;
    hud.focus = Math.ceil((focusLeft() / SNIPER.hold) * 60) / 60;
    return hud;
  }
  const nextHud = {} as Hud,
    lastHud = {} as Hud;
  function emitHud() {
    snapshot(nextHud);
    let changed = false;
    for (const key in nextHud) if (nextHud[key as keyof Hud] !== lastHud[key as keyof Hud]) changed = true;
    if (!changed) return;
    Object.assign(lastHud, nextHud);
    callbacks.onHud({ ...nextHud });
  }
  function begin(n: number) {
    index = n;
    encounter = survivalWave(n);
    world.arrange(index);
    since = clock;
    nextSpawn = clock + C.opening * 0.65;
    runAt = -1;
    down = spawned = lane = x = peek = duck = exposeUntil = 0;
    hiding = false;
    peekHeld = [];
    z = streetZ(index);
    world.joker.root.position.set(x, 0, z);
    world.joker.root.rotation.y = 0;
    arsenal.supply(n);
    clearShots();
    for (const e of enemies) {
      e.rig.root.visible = false;
      e.state = "hidden";
    }
    if (n === 2) quip(coarse ? "Tap Cover to duck. Hold an arrow to peek." : "Space ducks. Hold A / D to peek.");
    if (n >= 5 && n % 3 === 2) play("siren");
  }
  function resetRound() {
    clock = score = combo = bestCombo = hits = shots = landed = escaped = immune = blocked = nextAttack = nextStep = ambient = 0;
    wounded = smashed = 0;
    lives = C.startingLives;
    scopeAt = 0;
    focus = SNIPER.hold;
    coverHeld = false;
    arsenal = new Arsenal();
    jokerAnim.final = false;
    jokerAnim.shootT = jokerAnim.sulkT = jokerAnim.cheerT = -1e9;
    aim.x = 0.5;
    aim.y = 0.45;
    chains = arcUntil = flashUntil = tracerUntil = kick = 0;
    setPhase("playing");
    begin(0);
    setWeapon("pistol");
    emitHud();
  }
  const finish = () => {
    if (phase !== "playing") return;
    jokerAnim.final = true;
    endAt = clock;
    clearShots();
    play("gameOver");
    callbacks.onFeedback({ type: "quip", text: pick(QUIPS.lose) });
    setPhase("ending");
  };
  const publishResults = () => {
    let best = 0;
    try {
      best = Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      /* storage may be blocked */
    }
    const newBest = score > best;
    if (newBest) {
      best = score;
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch {
        /* ignore */
      }
    }
    callbacks.onResults({
      score,
      bestCombo,
      hits,
      shots,
      accuracy: shots ? Math.round((landed / shots) * 100) : 0,
      escaped,
      wounded,
      wave: index + 1,
      best,
      newBest,
    });
    setPhase("over");
  };

  /* ---------------------------------------------------------------- loop */
  let disposed = false;
  let raf = 0,
    last = 0,
    running = false;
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

  function simulate(dt: number) {
    vt += dt;
    if (phase === "playing" || phase === "ending") clock += dt;
    const stride = movement(dt);
    placeCamera(stride);
    kick *= Math.exp(-dt / 70);
    if (phase === "playing") {
      if (clock >= ambient) {
        ambient = clock + 2900;
        play("city");
      }
      for (const e of enemies) updateEnemy(e, dt);

      if (active()) {
        enter();
        projectiles();
        if (active()) grenadeStep();
        if (active()) arsenal.step(clock, fireRound);
        if (active() && down === wave().roster.length) {
          clearShots();
          score += C.clearBonus;

          runAt = jokerAnim.cheerT = clock;
          runX = x;
          hiding = false;
          peek = 0;
          arsenal.reloadAt = arsenal.queued = 0;
          play(index === 1 ? "siren" : "laugh");
        } else if (
          active() &&
          !grenades.some((g) => g.live) &&
          order.every((key) => !arsenal.rack[key].loaded && !arsenal.rack[key].reserve)
        ) {
          finish();
        }
      }
      if (!active()) closeScope();
      else if (!scopeAt) focus = Math.min(SNIPER.hold, focus + dt * SNIPER.refill);
      emitHud();
    } else if (phase === "ending" && clock - endAt > 1700) publishResults();
    updateAimPoint();
    animateJoker(dt, stride);
    world.update(vt, dt, options.reducedMotion);
    world.joker.root.updateMatrixWorld(true);
    for (const e of enemies) if (e.rig.root.visible) e.rig.root.updateMatrixWorld(true);
    muzzleFlash.visible = clock < flashUntil;
    if (muzzleFlash.visible) muzzleFlash.scale.setScalar(((0.55 + ((flashUntil - clock) / 55) * 0.3) * flashSize) / 0.7);
    if (muzzleLight) muzzleLight.intensity *= Math.exp(-dt / 30);
    arc.visible = clock < arcUntil;
    if (arc.visible) arcMaterial.opacity = clamp01((arcUntil - clock) / 240);
    if (tracer.visible) {
      tracerMaterial.opacity = clamp01((tracerUntil - clock) / 90);
      tracer.visible = clock < tracerUntil;
    }
  }
  const tick = (time: number) => {
    raf = requestAnimationFrame(tick);
    if (phase === "paused" || phase === "over") return;
    const t0 = performance.now();
    const dt = Math.min(100, last ? time - last : 16);
    last = time;
    if (scopeAt && !focusLeft()) releaseTrigger();
    simulate(scopeAt ? dt * SNIPER.timeScale : dt);
    // Keep the reticle's "on target" cue honest: it lights only when a shot from here would hit.
    if (phase === "playing") {
      const shotgun = weapon === "shotgun";
      const direct = shotAt(aim.x, aim.y, coarse);
      onTarget = !!postAt(direct.hit?.object) || (shotgun ? blastTargets().length > 0 : !!direct.enemy);
      callbacks.onReticle(aim.x * size.w, aim.y * size.h, onTarget, ringPixels());
    } else onTarget = false;
    const t1 = performance.now();
    renderer.render(scene, camera);
    // Rolling CPU cost per frame (test hook only; two clock reads a frame).
    cost.logic += (t1 - t0 - cost.logic) * 0.05;
    cost.render += (performance.now() - t1 - cost.render) * 0.05;
    adapt(time, dt);
  };
  const start = () => {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  /* ---------------------------------------------------------------- input */
  const setAim = (x: number, y: number) => {
    aim.x = THREE.MathUtils.clamp(x, AIM_BOUNDS.x[0], AIM_BOUNDS.x[1]);
    aim.y = THREE.MathUtils.clamp(y, AIM_BOUNDS.y[0], AIM_BOUNDS.y[1]);
    callbacks.onReticle(aim.x * size.w, aim.y * size.h, onTarget, ringPixels());
  };
  const fromEvent = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  };
  /**
   * Touch: a tap aims and fires at that spot (with a little reach). A drag moves the reticle relative to where
   * it was, like a trackpad, so the finger never hides the target. With the Long Laugh, touching the street scopes
   * (slow motion); dragging steers the scope, and lifting the finger fires.
   */
  const touch = { id: -1, x: 0, y: 0, at: 0, moved: false, aimX: 0, aimY: 0 };
  const DRAG_GAIN = 1.15;
  const onPointerMove = (event: PointerEvent) => {
    if (phase !== "playing") return;
    if (event.pointerType === "touch") {
      if (event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x,
        dy = event.clientY - touch.y;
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
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* not capturable */
      }
      Object.assign(touch, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        at: performance.now(),
        moved: false,
        aimX: aim.x,
        aimY: aim.y,
      });
      if (weapon === "sniper") pressTrigger();
      return;
    }
    if (event.button !== 0 && event.button !== 2) return;
    const p = fromEvent(event);
    setAim(p.x, p.y);
    if (event.button === 2) toggleWeapon();
    else pressTrigger();
  };
  /** A mouse release anywhere (even over the HUD) lets a scoped shot go. */
  const onMouseUp = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && event.button === 0) releaseTrigger();
  };
  const endTouch = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || event.pointerId !== touch.id) return;
    const tap = event.type === "pointerup" && !touch.moved && performance.now() - touch.at < 300 && phase === "playing";
    if (tap) {
      const p = fromEvent(event);
      setAim(p.x, p.y);
    }
    if (scopeAt) releaseTrigger();
    else if (tap) shoot();
    touch.id = -1;
  };

  /** Peeks towards the latest direction still held, or back into cover when none is. */
  const syncPeek = () => {
    peek = hiding && runAt < 0 ? (peekHeld[peekHeld.length - 1] ?? 0) : 0;
  };
  const letGo = (direction: number) => {
    peekHeld = peekHeld.filter((held) => held !== direction);
    syncPeek();
  };
  const direction = (key: string) => (key === "a" ? -1 : key === "d" ? 1 : 0);
  const release = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (direction(key)) letGo(direction(key));
    if (key === "c" && coverHeld) {
      coverHeld = false;
      if (active()) cover(false);
      else hiding = false;
    }
    if (key === "f" || key === "enter") releaseTrigger();
  };
  window.addEventListener("keyup", release);
  const GAME_KEY = /^(arrow(left|right|up|down)|enter|[ acdefqrsw1-5])$/;
  const onKey = (event: KeyboardEvent) => {
    // Ctrl, Alt and Meta combinations are the browser's (close tab, reload, switch tab).
    if (phase !== "playing" || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && event.target.closest("button") && [" ", "Enter"].includes(event.key)) return;
    const key = event.key.toLowerCase();
    if (!GAME_KEY.test(key)) return;
    // Kept from the browser during the run between streets too, when they do nothing.
    event.preventDefault();
    if (!active() || (event.repeat && !key.startsWith("arrow"))) return;
    const step = event.shiftKey ? 0.01 : 0.035;
    if (key === "arrowleft") setAim(aim.x - step, aim.y);
    else if (key === "arrowright") setAim(aim.x + step, aim.y);
    else if (key === "arrowup") setAim(aim.x, aim.y - step);
    else if (key === "arrowdown") setAim(aim.x, aim.y + step);
    else if (key === "f" || key === "enter") pressTrigger();
    else if (key === " " || key === "e") cover();
    else if (key === "c") {
      coverHeld = true;
      cover(true);
    } else if (key === "q") toggleWeapon();
    else if (key === "r") reload();
    else if (direction(key)) {
      if (!event.shiftKey) peekHeld.push(direction(key));
      move(direction(key), event.shiftKey);
    } else if (key === "w" || key === "s") move(key === "w" ? 1 : -1, true);
    else setWeapon(order[Number(key) - 1]);
  };
  const onContextMenu = (event: Event) => event.preventDefault();
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("contextmenu", onContextMenu);
  canvas.addEventListener("pointerup", endTouch);
  window.addEventListener("pointerup", onMouseUp);
  canvas.addEventListener("pointercancel", endTouch);
  canvas.addEventListener("lostpointercapture", endTouch);
  window.addEventListener("keydown", onKey);
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);
  resize();

  // Pause when the tab hides or the window loses focus; never resume without the player.
  const onVisibility = () => {
    if (document.hidden) {
      if (phase === "playing") api.pause();
      audio.suspend();
      stop();
    } else start();
  };
  const onBlur = () => {
    if (phase === "playing") api.pause();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);

  const api = {
    /** Starts (or restarts) a round. Call from a click so audio may unlock. */
    startRound() {
      audio.unlock();
      play("button");
      resetRound();
      play("laugh");
      callbacks.onFeedback({ type: "quip", text: "Showtime! HAHAHA!" });
    },
    pause() {
      if (phase !== "playing") return;
      setPhase("paused");
      audio.suspend();
      touch.id = -1;
      closeScope();
      peekHeld = [];
      peek = 0;
      renderer.render(scene, camera);
    },
    resume() {
      if (phase === "paused") {
        last = 0;
        audio.resume();
        setPhase("playing");
      }
    },
    /** Press and release at once (keyboard-free callers and tests); a Long Laugh fires without the slow motion. */
    fire() {
      pressTrigger();
      releaseTrigger();
    },
    pressTrigger,
    releaseTrigger,
    /**
     * Touch arrows. Out of cover a press moves one position. In cover a press peeks for as long as it is held, and a
     * quick tap instead dashes to the next cover.
     */
    arrowDown(direction: number) {
      if (!active()) return;
      peekHeld.push(direction);
      if (hiding) peek = direction;
      else move(direction);
    },
    arrowUp(direction: number, quick: boolean) {
      if (!peekHeld.includes(direction)) return;
      if (active() && hiding && quick) move(direction, true);
      letGo(direction);
    },
    setWeapon,
    toggleWeapon,
    reload,
    cover,
    move,
    releasePeek() {
      peekHeld = [];
      peek = 0;
    },
    /** Unmuting mid-round also wakes audio that a pause left suspended while muted. */
    setMuted(value: boolean) {
      audio.setMuted(value);
      if (!value && phase === "playing") audio.resume();
    },
    button() {
      play("button");
    },
    /** The quality tier in use (for the HUD and tests). */
    tier: quality.tier,
    dispose() {
      disposed = true;
      stop();
      boltMaterial.dispose();
      boltShape.dispose();
      window.removeEventListener("keyup", release);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("contextmenu", onContextMenu);
      canvas.removeEventListener("pointerup", endTouch);
      window.removeEventListener("pointerup", onMouseUp);
      canvas.removeEventListener("pointercancel", endTouch);
      canvas.removeEventListener("lostpointercapture", endTouch);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      observer.disconnect();
      audio.dispose();
      world.dispose();
      flashTexture.dispose();
      flashMaterial.dispose();
      arcShape.dispose();
      arcMaterial.dispose();
      tracerGeometry.dispose();
      tracerMaterial.dispose();
      grenadeShape.dispose();
      grenadeMaterial.dispose();
      lampShape.dispose();
      lampMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },

    debug() {
      return {
        ...snapshot(),
        phase,
        clock,
        x,
        z,
        duck,
        blocked,
        wearMaterial: shelter().wear.layer.visible ? shelter().wear.layer.material.id : null,
        posts: street().posts.map((post) => {
          const p = toScreen(post.solids[0].getWorldPosition(new THREE.Vector3()));
          return {
            lane: post.lane,
            hp: post.hp,
            x: p.x / size.w,
            y: p.y / size.h,
            damaged: post.wear.layer.visible,
            wreck: post.wreck.visible,
            solid: solids().includes(post.solids[0]),
          };
        }),
        chains,
        /** How far the gun in hand has slid back, and how high the free arm is raised (negative is up). */
        recoil: heldGun().position.z,
        leftArm: world.joker.leftArm.rotation.z,
        /** Every enemy on the street that a shot could reach, exposed or on the move. */
        marks: hittable().map((e) => {
          e.rig.body.updateWorldMatrix(true, false);
          const q = toScreen(e.rig.body.localToWorld(new THREE.Vector3(0.12, 0.55, 0.2)));
          return { kind: e.rig.kind, state: e.state, wounded: e.wounds.leg, leg: { x: q.x / size.w, y: q.y / size.h } };
        }),
        actors: enemies
          .filter((e) => e.state !== "hidden")
          .map((e) => ({
            state: e.state,
            id: e.rig.root.id,
            post: e.lane,
            kind: e.rig.kind,
            x: e.rig.root.position.x,
            depth: e.rig.root.position.z - z,
            scaleY: e.rig.body.scale.y,
            protected: !!obstacle(
              world.joker.root.position.clone().add(new THREE.Vector3(0, 1.9, 0)),
              e.rig.hitbox.getWorldPosition(new THREE.Vector3()),
            ),
          })),
        ammo: arsenal.rack,
        shots,
        hits,
        targets: targetable().map((e) => {
          const p = toScreen(e.rig.hitbox.getWorldPosition(new THREE.Vector3()));
          // Screen points for tests that aim at the head or the legs.
          e.rig.body.updateWorldMatrix(true, false);
          const at = (bx: number, by: number) => {
            const q = toScreen(e.rig.body.localToWorld(new THREE.Vector3(bx, by, 0.2)));
            return { x: q.x / size.w, y: q.y / size.h };
          };
          const zones = { head: at(0, 2.1), leg: at(0.12, 0.55) };
          return { kind: e.rig.kind, state: e.state, hp: e.hp, x: p.x / size.w, y: p.y / size.h, until: e.until - clock, wounds: { ...e.wounds }, zones };
        }),
        wounded,
        smashed,
        decor: street().decor.map((d) => {
          const q = toScreen(d.proxy.getWorldPosition(new THREE.Vector3()));
          return { kind: d.kind, hp: d.hp, broken: d.fallT >= 0, x: q.x / size.w, y: q.y / size.h };
        }),
      };
    },
    stats() {
      return { buildMs, pixelRatio, ...cost, ...renderer.info.render };
    },
    aimAt(x: number, y: number) {
      setAim(x, y);
    },
    /** Development only: jumps to a wave with fresh lives and ammunition (the benchmark and tests start there). */
    debugWave(level: number) {
      if (!import.meta.env.DEV) return;
      resetRound();
      begin(level - 1);
      emitHud();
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
    debugAdvance(ms: number) {
      if (!import.meta.env.DEV) return;
      for (let left = ms; left > 0 && (phase === "playing" || phase === "ending"); left -= 25) simulate(Math.min(left, 25));
    },
  };
  // Everything is compiled and uploaded behind the title screen: once now, and again when the models have arrived.
  updateAimPoint();
  world.warmUp(camera);
  void world.loaded.then(() => {
    if (disposed) return;
    world.warmUp(camera);
    callbacks.onReady?.();
  });
  setPhase("title");
  emitHud();
  start();
  return api;
}
export type JokerGame = ReturnType<typeof createJokerGame>;
