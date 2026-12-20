import * as THREE from "three";
import { createGameAudio, type Cue } from "./audio";
import { BURST_WORDS, CAST, GAME_CONFIG as C, SHOTGUN, WAVES, streetZ, order, comboMultiplier, type Weapon } from "./config";
import { Arsenal } from "./arsenal";
import { detectQuality } from "./quality";
import { buildWorld, type EnemyRig } from "./world";

/**
 * "Joker's Last Laugh": one authoritative loop owns gameplay, animation and rendering. React only receives
 * HUD snapshots when a value changes, plus short-lived feedback events (bursts, popups, quips).
 *
 * Gameplay runs on `clock` (frozen while paused); visual animation runs on `vt`, which also stops while
 * paused, so nothing jumps on resume. Every blend is frame-rate independent (exponential damping by dt).
 */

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
  warning: string;
  banner: string;
  running: boolean;
};
export type Results = {
  score: number;
  bestCombo: number;
  hits: number;
  shots: number;
  accuracy: number;
  escaped: number;
  won: boolean;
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
  onHud(hud: Hud): void;
  onFeedback(event: FeedbackEvent): void;
  onResults(results: Results): void;
  /** Reticle position in CSS pixels, relative to the canvas; `spread` is the shotgun's radius there (0 for the pistol). */
  onReticle(x: number, y: number, onTarget: boolean, spread: number): void;
};

type Enemy = {
  rig: EnemyRig;
  state: "hidden" | "enter" | "track" | "warn" | "salvo" | "recover" | "hit" | "flee";
  lane: number;
  hp: number;
  until: number;
  rounds: number;
  cycle: number;
  flash: number;
  born: number;
};
const BEST_KEY = "envi9-joker-best";
const QUIPS = {
  win: ["HAHAHA! What a night!", "Gotham, you've been a lovely audience."],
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
  if (muzzleLight) world.joker.muzzle.add(muzzleLight);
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
    escaped = 0;
  let weapon: Weapon = "pistol";
  let lastHud = "";
  let kick = 0;
  /** The reticle's last "would hit" state, reused between frames so pointer moves don't flicker it off. */
  let onTarget = false;
  const aim = { x: 0.5, y: 0.45 };

  const jokerAnim = { shootT: -1e9, cheerT: -1e9, sulkT: -1e9, heavy: false, final: "" as "" | "win" | "lose" };
  const play = (cue: Cue) => audio.play(cue);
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
  const size = { w: 1, h: 1 };
  const wave = () => WAVES[index];
  const solids = () => world.blocks[index].colliders;
  const enemies: Enemy[] = world.enemies.map((rig) => ({
    rig,
    state: "hidden",
    lane: 0,
    hp: 0,
    until: 0,
    rounds: 0,
    cycle: 0,
    flash: 0,
    born: 0,
  }));
  const targetable = () => enemies.filter((e) => e.state === "track" || e.state === "warn" || e.state === "salvo");
  const covered = () => duck > 0.78 && Math.abs(x - lane * C.lane) < 0.45;
  const held = () => hiding && !peek && clock >= exposeUntil;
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
    j.scale.y = 0.92 * (1 - duck * 0.12);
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
    const distance = title ? 3.35 : Math.max(3.45, 7.85 / Math.max(0.32, camera.aspect) - 7.6);
    const pulse = options.reducedMotion ? 0 : Math.sin(clock * 0.032) * stride * 0.045 + kick * 0.06;
    camera.position.set(
      THREE.MathUtils.clamp(j.x + offset, -5.55, 5.55),
      (title ? 2.68 : narrow ? 4.5 : 3.75) - duck * 0.35 + pulse,
      z + distance + stride * 1.3,
    );
    camera.lookAt(title ? offset * 0.8 : 0, title ? 2.45 : 1.92, z - 8);
    camera.updateMatrixWorld();
    world.follow(z, index + (runAt >= 0 && clock - runAt > C.run * 0.35 ? 1 : 0), vt, options.reducedMotion);
  }

  // Sweep each travelled segment so thin cover still works on a long frame.
  const collision = new THREE.Raycaster();
  function obstacle(a: THREE.Vector3, b: THREE.Vector3) {
    collision.set(a, tmp3.subVectors(b, a).normalize());
    collision.far = a.distanceTo(b);
    return collision.intersectObjects(solids(), false)[0];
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
    b.start.set(0.37, -1, 0.1);
    e.rig.armR!.localToWorld(b.start);
    b.end.copy(world.joker.root.position);
    // Aim is committed at discharge. Low follow-up shots can strike the barricade.
    b.end.y = (e.state === "salvo" ? 1.04 : 1.72) - duck * 1.14;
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
        callbacks.onFeedback({ type: "popup", ...toScreen(wall.point), text: "BLOCK!" });
      } else if (connects && clock >= immune) {
        lives--;
        combo = 0;
        immune = clock + C.impactGrace;
        jokerAnim.sulkT = clock;
        play("lifeLost");
        callbacks.onFeedback({ type: "lifeLost" });
        if (!lives) {
          finish(false);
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
  }
  function enter() {
    const w = wave(),
      group = enemies.filter((e) => e.state !== "hidden");
    if (clock < nextSpawn || spawned >= w.roster.length || group.length >= w.active) return;
    const kind = w.roster[spawned];
    const e = enemies.find((e) => e.rig.kind === kind && e.state === "hidden");
    if (!e) return;
    const slot = [-1, 1, 0]
      .slice(spawned % 2)
      .concat([-1, 1, 0])
      .find((n) => !group.some((a) => a.lane === n))!;
    Object.assign(e, { lane: slot, hp: CAST[kind].hp, state: "enter", born: clock, until: clock + 490, cycle: 0, flash: 0 });
    e.rig.root.visible = true;
    e.rig.root.position.set(slot * 3.4, 0, z - 9.1);
    e.rig.body.rotation.set(0, 0, 0);
    e.rig.body.scale.setScalar(1);
    spawned++;
    nextSpawn = clock + w.spawn;
    play(kind === "elite" ? "siren" : "emerge");
    if (kind === "elite") quip("Captain on the street!");
  }
  function updateEnemy(e: Enemy, dt: number) {
    if (e.state === "hidden") return;
    const r = e.rig,
      kind = r.kind,
      type = CAST[kind],
      w = wave();
    const k = dt / 1000,
      s = (clock - e.born) * 0.001 * type.speed;
    const track = () => {
      e.state = "track";
      e.until = clock + w.exposure / type.speed;
    };
    if (clock >= e.until) {
      switch (e.state) {
        case "enter":
          track();
          break;
        case "track":
          if (!type.shots) {
            if (e.cycle++) {
              e.state = "flee";
              e.until = clock + 760;
              escaped++;
              combo = 0;
            } else {
              e.state = "recover";
              e.until = clock + w.recover;
            }
          } else if (clock >= nextAttack && !covered()) {
            e.state = "warn";
            e.until = clock + w.warn;
            e.rounds = type.shots;
            nextAttack = e.until + C.attackGap;
            play("warning");
          }
          break;
        case "warn":
        case "salvo":
          if (!covered()) launch(e);
          if (--e.rounds && !covered()) {
            e.state = "salvo";
            e.until = clock + C.burstGap;
          } else {
            e.state = "recover";
            e.until = clock + w.recover;
            e.cycle++;
            play("radio");
            if (index >= 3) {
              const free = [-1, 0, 1].filter((n) => !enemies.some((a) => a.state !== "hidden" && a.lane === n));
              if (free.length) e.lane = free[0];
            }
          }
          break;
        case "recover":
          track();
          break;
        case "hit":
        case "flee":
          r.root.visible = false;
          if (e.state === "flee") {
            // Return this same objective after a short detour, without costing a life.
            e.cycle = 0;
            e.state = "enter";
            e.until = clock + 490;
            e.born = clock;
            r.root.visible = true;
          } else e.state = "hidden";
          break;
      }
    }
    const warning = e.state === "warn" || e.state === "salvo";
    r.alert.visible = warning;
    r.alert.scale.setScalar(options.reducedMotion ? 0.65 : 0.64 + Math.sin(clock * 0.022) * 0.085);
    const retreat = e.state === "recover",
      falling = e.state === "hit",
      flee = e.state === "flee";
    const sway = Math.sin(s * 1.65 + e.cycle * 2.4) * w.travel;
    const travel = type.shots ? (warning ? 0 : 0.69) : 1;
    const side = e.cycle % 2 && type.shots && index >= 3 ? -1 : 1;
    const shift = e.lane * (retreat ? 3.3 : 2.45) + sway * travel * side;
    const target = flee ? (e.lane || 1) * 7 : shift;
    const px = r.root.position.x;
    r.root.position.x = damp(px, target, flee ? 3 : 5, k);
    r.root.position.z = damp(r.root.position.z, z - (retreat ? 9.6 : 8.2) + Math.sin(s) * 0.4, 4, k);
    const speed = Math.min(1, Math.abs(px - r.root.position.x) / Math.max(0.001, k * 2));
    const height = kind === "elite" ? 1.16 : kind === "sneaky" ? 0.91 : kind === "heavy" ? 1.06 : 1;
    r.root.scale.setScalar(height);
    r.root.rotation.y = damp(
      r.root.rotation.y,
      type.shots ? Math.atan2(x - r.root.position.x, 8) : Math.sign(target - px) * speed * 1.1,
      8,
      k,
    );
    r.body.scale.y = damp(r.body.scale.y, falling ? 0.05 : retreat ? 0.68 : 1, 10, k);
    r.body.rotation.z = damp(r.body.rotation.z, falling ? 1.5 : retreat ? e.lane * 0.28 : 0, 10, k);
    walk(r.root, Math.sin(s * 11) * speed * 0.56);
    r.spine.rotation.x = damp(r.spine.rotation.x, falling ? 1.2 : retreat ? 0.5 : e.flash > clock ? -0.23 : 0.08 * speed, 10, k);
    r.head.rotation.y = warning ? 0 : Math.sin(s * 3) * 0.32;
    r.face.brows.rotation.z = warning ? 0.14 : 0;
    r.flash[0].opacity = clamp01((e.flash - clock) / 165) * 0.62;
    if (type.shots && r.armR && r.armL) {
      r.armR.rotation.x = damp(r.armR.rotation.x, warning ? -1.56 : retreat ? -0.25 : -1, 11, k);
      r.armL.rotation.x = damp(r.armL.rotation.x, warning ? -1.48 : -0.8, 9, k);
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

  /** First thing a shot at (x, y) touches: an exposed enemy's hitbox or a car (cars block shots behind them). */
  const castAt = (x: number, y: number) => {
    rayAt(x, y);
    const candidates: THREE.Object3D[] = [...solids(), ...targetable().map((e) => e.rig.hitbox)];
    const hit = raycaster.intersectObjects(candidates, false)[0];
    const enemy = hit ? enemies.find((e) => e.rig.hitbox === hit.object) : undefined;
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
    if (direct.enemy || !reach) return direct;
    return reachFor(x, y) ?? castAt(x, y);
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
      muzzle.add(muzzleLight);
      muzzleLight.intensity = size > 1 ? 40 : 22;
    }
    return tmp.clone();
  };

  function spreadPixels() {
    const a = toScreen(new THREE.Vector3(0, 2, z - 8));
    const b = toScreen(new THREE.Vector3(0, 2 + SHOTGUN.radius, z - 8));
    return { r: Math.abs(a.y - b.y) };
  }
  function blastTargets() {
    const center = { x: aim.x * size.w, y: aim.y * size.h },
      radius = spreadPixels().r;
    return targetable()
      .map((enemy) => {
        const point = enemy.rig.hitbox.getWorldPosition(new THREE.Vector3());
        const p = toScreen(point);
        return { enemy, point, d: Math.hypot(center.x - p.x, center.y - p.y) };
      })
      .filter((t) => t.d <= radius && t.point.distanceTo(world.joker.root.position) < SHOTGUN.range && !obstacle(camera.position, t.point))
      .sort((a, b) => a.d - b.d)
      .slice(0, SHOTGUN.maxKills);
  }
  function fireRound() {
    const shotgun = weapon === "shotgun";
    const j = world.joker;
    jokerAnim.heavy = shotgun;
    const from = fireEffects(shotgun ? j.shotgunMuzzle : weapon === "burst" ? j.burstMuzzle : j.muzzle, shotgun ? 1.25 : 0.62);
    const direct = shotAt(aim.x, aim.y, coarse);
    const candidates = shotgun ? blastTargets() : direct.enemy && direct.hit ? [{ enemy: direct.enemy, point: direct.hit.point }] : [];
    const targets = candidates.filter((t) => !obstacle(from, t.point));
    play(shotgun ? "blast" : weapon === "burst" ? "burst" : "shoot");
    kick = shotgun ? 1 : 0.38;
    shots++;
    const at = { x: aim.x * size.w, y: aim.y * size.h };
    if (shotgun) callbacks.onFeedback({ type: "blast", ...at, r: spreadPixels().r });
    drawTracers(from, targets.length ? targets.map((t) => t.point) : [direct.hit?.point ?? aimPoint]);
    if (!targets.length) {
      for (const civilian of targetable()) {
        if (CAST[civilian.rig.kind].shots) continue;
        const point = toScreen(civilian.rig.root.position);
        if (Math.abs(point.x - at.x) < size.w * 0.14) civilian.cycle = 1;
      }
      combo = 0;
      callbacks.onFeedback({ type: "miss", ...at });
      play("miss");
      return;
    }
    landed++;
    targets.forEach(({ enemy: e, point }, i) => {
      const local = e.rig.hitbox.worldToLocal(point.clone());
      const precise = !shotgun && Math.abs(local.x) < C.precision && Math.abs(local.y) < C.precision;
      const guarded = e.rig.kind === "shield" && local.y < 0.1 && e.state !== "warn";
      e.hp -= arsenal.spec.damage * (guarded ? C.shieldScale : 1);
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
      callbacks.onFeedback({ type: "popup", ...screen, text: (precise ? "Bullseye " : "") + "+" + gain });
      play(precise ? "perfect" : "hit");
      if (e.hp <= 0) {
        down++;
        e.state = "hit";
        e.until = clock + 360;
        e.rig.alert.visible = false;
        callbacks.onFeedback({ type: "burst", ...screen, text: pick(BURST_WORDS), big: shotgun });
      }
    });
  }
  const shoot = () => {
    if (!active()) return;
    if (!arsenal.ammo.loaded) {
      play("empty");
      quip(arsenal.ammo.reserve ? "Reload!" : "Switch weapons!");
      return;
    }
    if (arsenal.trigger(clock, duck > 0.1 ? 215 : 0)) {
      if (hiding) exposeUntil = clock + C.peekDuration;
      arsenal.step(clock, fireRound);
    }
  };
  function setWeapon(next: Weapon) {
    if (!active() || arsenal.queued || arsenal.reloadAt) return;
    arsenal.weapon = weapon = next;
    world.joker.gun.visible = next === "pistol";
    world.joker.shotgun.visible = next === "shotgun";
    world.joker.burst.visible = next === "burst";
    play("button");
  }
  const toggleWeapon = () => setWeapon(order[(order.indexOf(weapon) + 1) % order.length]);
  const reload = () => {
    if (active() && arsenal.reload(clock)) play("reload");
  };
  function cover(value = !hiding) {
    if (!active()) return;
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
    const turn =
      jokerAnim.final === "win"
        ? 2.6
        : jokerAnim.final === "lose"
          ? 0.9
          : titleTurn
            ? 3.42
            : THREE.MathUtils.clamp(yawTarget * 0.35, -0.55, 0.55);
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
    j.shoulder.rotation.y = damp(j.shoulder.rotation.y, resting ? 0.2 : yaw, resting ? 5 : 22, k);
    const loading = arsenal.reloadAt ? Math.sin((Math.PI * (arsenal.reloadAt - clock)) / arsenal.spec.reload) : 0;
    const restPitch = jokerAnim.final === "win" ? 1.2 : arsenal.reloadAt ? -0.2 + loading * (weapon === "shotgun" ? -0.7 : 0.98) : -1.1;
    j.shoulder.rotation.z = loading * (weapon === "burst" ? 1.1 : -0.5);
    j.shoulder.rotation.x = damp(j.shoulder.rotation.x, resting ? restPitch : pitch, resting ? 5 : 22, k);
    // Recoil is layered on top of the aim so it never fights the damping.
    const heavy = jokerAnim.heavy ? 1.7 : 1;
    for (const held of [j.gun, j.shotgun, j.burst]) {
      held.position.z = 0.09 * r * heavy;
      held.rotation.x = 0.38 * r * heavy;
    }
    // Toy flag pops out of the barrel on every shot.
    const flagT = clamp01(since / 420);
    j.flag.scale.setScalar(
      phase === "playing" && !jokerAnim.heavy && since < 420 ? Math.max(0.001, Math.sin(flagT * Math.PI) * 1.1) : 0.001,
    );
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
    if (jokerAnim.final === "win") {
      leftArm = -2.6 + (still ? 0 : Math.sin(s * 14) * 0.3);
      bob = still ? 0 : Math.abs(Math.sin(s * 9)) * 0.12;
      headTilt = -0.35;
    } else if (jokerAnim.final === "lose") {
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
    const tailTarget = still
      ? 0
      : stride * 0.6 - 0.14 * r * heavy + Math.sin(s * 1.7) * 0.03 - (jokerAnim.final === "win" ? Math.abs(Math.sin(s * 9)) * 0.15 : 0);
    j.tails.rotation.x = damp(j.tails.rotation.x, tailTarget, 12, k);
  };

  function snapshot(): Hud {
    const warning = enemies.find((e) => e.state === "warn" || e.state === "salvo");
    const banner =
      runAt >= 0
        ? index === 1
          ? "Police inbound!"
          : "Street clear  +" + C.clearBonus
        : clock - since < C.opening
          ? "Wave 0" + (index + 1) + " · " + wave().title
          : "";
    return {
      score,
      lives,
      combo,
      multiplier: comboMultiplier(combo),
      level: index + 1,
      down,
      total: wave().roster.length,
      weapon,
      ...arsenal.ammo,
      reload: Math.max(0, Math.ceil((arsenal.reloadAt - clock) / 100)),
      cover: covered() ? world.blocks[index].cover[lane + 1] : hiding ? "Exposed" : "Open",
      warning: warning
        ? ["Left", "Centre", "Right"][warning.lane + 1] + " · Take cover!"
        : bolts.some((b) => b.mesh.visible)
          ? "Incoming!"
          : "",
      banner,
      running: runAt >= 0,
    };
  }
  function emitHud() {
    const hud = snapshot(),
      key = JSON.stringify(hud);
    if (key !== lastHud) {
      lastHud = key;
      callbacks.onHud(hud);
    }
  }
  // The last bystanders run out through the side streets as the barricades come into view.
  function disperse() {
    const t = clamp01((clock - runAt - 390) / 2080);
    if (t <= 0) return;
    enemies
      .filter((e) => !CAST[e.rig.kind].shots)
      .slice(0, 3)
      .forEach(({ rig }, i) => {
        const side = i === 1 ? -1 : 1;
        rig.root.visible = t < 1;
        rig.root.position.set(side * (1.4 + i * 0.75 + t * 6.8), 0, streetZ(1) - 9 - i * 2.6 - t * 3);
        rig.root.rotation.y = side * 1.96;
        rig.body.scale.y = 1;
        rig.body.rotation.z = 0;
        rig.spine.rotation.x = 0.21;
        rig.flash[0].opacity = 0;
        walk(rig.root, Math.sin(clock * 0.017 + i) * 0.62);
      });
  }

  function begin(n: number) {
    index = n;
    since = clock;
    nextSpawn = clock + C.opening * 0.65;
    runAt = -1;
    down = spawned = lane = x = peek = duck = exposeUntil = 0;
    hiding = false;
    z = streetZ(index);
    world.joker.root.position.set(x, 0, z);
    world.joker.root.rotation.y = 0;
    arsenal.supply(n);
    clearShots();
    for (const e of enemies) {
      e.rig.root.visible = false;
      e.state = "hidden";
    }
    if (n === 2) quip(coarse ? "Tap Cover to duck. Fire to peek." : "Space ducks. Hold A / D to peek.");
    if (n === 5) play("siren");
  }
  function resetRound() {
    clock = score = combo = bestCombo = hits = shots = landed = escaped = immune = blocked = nextAttack = nextStep = ambient = 0;
    lives = C.startingLives;
    arsenal = new Arsenal();
    jokerAnim.final = "";
    jokerAnim.shootT = jokerAnim.sulkT = jokerAnim.cheerT = -1e9;
    aim.x = 0.5;
    aim.y = 0.45;
    flashUntil = tracerUntil = kick = 0;
    setPhase("playing");
    begin(0);
    setWeapon("pistol");
    emitHud();
  }
  const finish = (survived: boolean) => {
    if (phase !== "playing") return;
    jokerAnim.final = survived ? "win" : "lose";
    endAt = clock;
    clearShots();
    play(survived ? "laugh" : "gameOver");
    callbacks.onFeedback({ type: "quip", text: pick(survived ? QUIPS.win : QUIPS.lose) });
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
      won: jokerAnim.final === "win",
      best,
      newBest,
    });
    setPhase("over");
  };

  /* ---------------------------------------------------------------- loop */
  let raf = 0,
    last = 0,
    running = false;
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
      pixelRatio = Math.max(quality.minPixelRatio, pixelRatio - 0.2);
      renderer.setPixelRatio(pixelRatio);
      size.w = size.h = 0;
      resize();
      frameTimes.length = 0;
    }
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
      if (index === 1 && runAt >= 0) disperse();
      if (active()) {
        enter();
        projectiles();
        if (active()) arsenal.step(clock, fireRound);
        if (active() && down === wave().roster.length) {
          clearShots();
          score += C.clearBonus;
          if (index === WAVES.length - 1) finish(true);
          else {
            runAt = clock;
            runX = x;
            hiding = false;
            peek = 0;
            arsenal.reloadAt = arsenal.queued = 0;
            play(index === 1 ? "siren" : "laugh");
          }
        } else if (active() && order.every((key) => !arsenal.rack[key].loaded && !arsenal.rack[key].reserve)) {
          finish(false);
        }
      }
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
    simulate(dt);
    // Keep the reticle's "on target" cue honest: it lights only when a shot from here would hit.
    if (phase === "playing") {
      const shotgun = weapon === "shotgun";
      onTarget = shotgun ? blastTargets().length > 0 : !!shotAt(aim.x, aim.y, coarse).enemy;
      callbacks.onReticle(aim.x * size.w, aim.y * size.h, onTarget, shotgun ? spreadPixels().r : 0);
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
    callbacks.onReticle(aim.x * size.w, aim.y * size.h, onTarget, weapon === "shotgun" ? spreadPixels().r : 0);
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
      return;
    }
    if (event.button !== 0 && event.button !== 2) return;
    const p = fromEvent(event);
    setAim(p.x, p.y);
    if (event.button === 2) toggleWeapon();
    else shoot();
  };
  const endTouch = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || event.pointerId !== touch.id) return;
    if (event.type === "pointerup" && !touch.moved && performance.now() - touch.at < 300 && phase === "playing") {
      const p = fromEvent(event);
      setAim(p.x, p.y);
      shoot();
    }
    touch.id = -1;
  };

  const release = (event: KeyboardEvent) => {
    if (["a", "d"].includes(event.key.toLowerCase())) peek = 0;
    if (event.key === "Control") cover(false);
  };
  window.addEventListener("keyup", release);
  const onKey = (event: KeyboardEvent) => {
    if (!active() || (event.target instanceof HTMLElement && event.target.closest("button") && [" ", "Enter"].includes(event.key))) return;
    const key = event.key.toLowerCase();
    if (event.repeat && !key.startsWith("arrow")) return;
    const step = event.shiftKey ? 0.01 : 0.035;
    if (key === "arrowleft") setAim(aim.x - step, aim.y);
    else if (key === "arrowright") setAim(aim.x + step, aim.y);
    else if (key === "arrowup") setAim(aim.x, aim.y - step);
    else if (key === "arrowdown") setAim(aim.x, aim.y + step);
    else if (key === "f" || key === "enter") shoot();
    else if (key === " " || key === "e") cover();
    else if (key === "control") cover(true);
    else if (key === "q") toggleWeapon();
    else if (key === "r") reload();
    else if (key === "a" || key === "d") move(key === "a" ? -1 : 1, event.shiftKey);
    else if (key === "w" || key === "s") move(key === "w" ? 1 : -1, true);
    else if (["1", "2", "3"].includes(key)) setWeapon(order[Number(key) - 1]);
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
      callbacks.onFeedback({ type: "quip", text: "Showtime! HAHAHA!" });
    },
    pause() {
      if (phase !== "playing") return;
      setPhase("paused");
      audio.suspend();
      touch.id = -1;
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
    fire: shoot,
    setWeapon,
    toggleWeapon,
    reload,
    cover,
    move,
    releasePeek() {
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
      stop();
      boltMaterial.dispose();
      boltShape.dispose();
      window.removeEventListener("keyup", release);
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
      flashTexture.dispose();
      flashMaterial.dispose();
      tracerGeometry.dispose();
      tracerMaterial.dispose();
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
        ammo: arsenal.rack,
        shots,
        hits,
        targets: targetable().map((e) => {
          const p = toScreen(e.rig.hitbox.getWorldPosition(new THREE.Vector3()));
          return { kind: e.rig.kind, state: e.state, hp: e.hp, x: p.x / size.w, y: p.y / size.h, until: e.until - clock };
        }),
      };
    },
    stats() {
      return { buildMs, pixelRatio, ...cost, ...renderer.info.render };
    },
    aimAt(x: number, y: number) {
      setAim(x, y);
    },
    debugAdvance(ms: number) {
      if (!import.meta.env.DEV) return;
      for (let left = ms; left > 0 && (phase === "playing" || phase === "ending"); left -= 25) simulate(Math.min(left, 25));
    },
  };
  setPhase("title");
  emitHud();
  start();
  return api;
}
export type JokerGame = ReturnType<typeof createJokerGame>;
