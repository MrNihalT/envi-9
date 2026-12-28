import { WebGLRenderer, SRGBColorSpace, ACESFilmicToneMapping } from "three";
import { chargesLeft, clamp, command, cornerSide, equipNext, getScore, gadget, gadgetReady, interact, lineClear, makeRun, nextObjective, patrolSense, promptFor, REASONS, restartRun, route, step, targetAt, wrapAngle, type Contract, type Input, type Run } from "./model";
import { createWorld } from "./world";
import { CAPTURE_CELL_MS, CAPTURE_DURATION_MS, CAPTURE_TOTAL_MS } from "./captureTiming";
import { createCell } from "./cell";
import { createSound } from "./sound";
import { AMBIENCE, treadOn } from "./ambience";
import { LOOKS } from "./rooms";
import { regionOf } from "./views";
import { tileOf, type Point } from "./space";
import type { ReachKind } from "./viewModel";
import { doorAt } from "./doors";
import { createClock } from "./clock";
import { createPace } from "./pace";
import { DEFAULTS, type Settings } from "./settings";
import { LESSON_SECONDS, lessonFor, type Lesson } from "./lessons";
import { roomAt, tasksOf } from "./model";

/** Whoever is closest to raising trouble, for the suspicion meter. */
function keenest(run: Run) {
  let best = { who: "Batman", alert: run.alert, visible: run.visible };
  const others = [...run.staff.map(guard => ({ who: "An orderly", ...guard })), ...run.cams.map(camera => ({ who: "A camera", ...camera }))];
  for (const { who, alert, visible } of others) if (!best.visible && visible || visible === best.visible && alert > best.alert) best = { who, alert, visible };
  return best;
}
/** What the screen shows. Everything here is a plain value, so unchanged parts of the HUD are left alone. */
export function view(run: Run, torch = true, capturing = false, captureStage: "hall" | "cell" | null = null, lesson: Lesson | null = null) {
  const sense = patrolSense(run);
  const prompt = promptFor(run);
  const { total, time, stealth, cards, gadgets, base, grade } = getScore(run), watcher = keenest(run);
  return {
    phase: run.phase, contract: run.contract, time: Math.max(0, Math.ceil(run.limit - run.time)), elapsed: Math.floor(run.time), capturing, captureStage,
    alarm: Math.round(watcher.alert * 100), seen: watcher.visible, watcher: watcher.who, mood: run.mood, alarmed: run.alarmUntil > run.time,
    cue: run.cue.until > run.time ? run.cue.text : "", speaker: run.cue.who, waiting: run.waiting, power: run.power, key: run.key,
    rescued: run.rescued, cards: run.cards, charges: chargesLeft(run), torch, tricked: run.tricked,
    kit: run.kit, popCharges: run.charges, fogCharges: run.fogCharges, assisted: run.assisted,
    distraction: Math.max(0, Math.ceil(run.untilLured - run.time)),
    distractionProgress: Math.round(clamp((run.untilLured - run.time) / run.lureDuration, 0, 1) * 100) / 100,
    concealment: Math.max(0, Math.ceil(run.smokeUntil - run.time)),
    threat: sense.strength, direction: sense.direction, running: run.sprint && run.motion > 1.5, crouched: run.crouched,
    reason: run.reason && (watcher.visible || run.alert > 0 || run.heardUntil > run.time) ? REASONS[run.reason] : "", heard: !run.visible && run.reason === "noise" && run.heardUntil > run.time,
    peek: cornerSide(run),
    gadgetReady: gadgetReady(run),
    prompt, lesson, place: roomAt(run.level, run.player), current: nextObjective(run).kind, done: tasksOf(run).indexOf(nextObjective(run).kind),
    sealed: run.sealed.size,
    message: run.messageUntil > run.time ? run.message : "",
    score: total, timePoints: time, stealthPoints: stealth, cardPoints: cards, gadgetPoints: gadgets, basePoints: base, grade,
    spottings: run.spottings, exposed: Math.floor(run.exposed), room: nextObjective(run).room, task: nextObjective(run).task,
  };
}
export type Hud = ReturnType<typeof view>;
export type Setup = { contract: Contract; night: number; teach?: boolean; audio: AudioContext | null };
export type Hooks = { onHud(hud: Hud): void; onReady(): void; onLost(): void };
const freshSeed = () => Math.floor(Math.random() * 2 ** 31);
const idle: Input = { forward: 0, strafe: 0, sprint: false };

export function launch(canvas: HTMLCanvasElement, { contract, night, teach, audio }: Setup, hooks: Hooks) {
  const phone = matchMedia("(pointer: coarse)").matches || innerWidth < 720;
  let settings: Settings = DEFAULTS;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new WebGLRenderer({ canvas, antialias: !phone, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  let run = makeRun(contract, night, freshSeed()), input = idle, torch = true;
  let world: ReturnType<typeof createWorld> | null = null;
  let cell: ReturnType<typeof createCell> | null = null;
  let captureStart = 0, captureElapsed = 0, captureFrame = -1, capturing = false;
  let frame = 0, last = 0, lastDraw = 0, lastHud = 0, disposed = false, ready = false;
  let lookX = 0, lookY = 0;
  let lastBoot = 0, lastCue = 0, lastSpotted = 0, lastPace = 0, pulseAt = 0;
  let touchYaw = 0, touchPitch = 0;
  let reach: { at: number; kind: ReachKind } = { at: -9, kind: "take" }, doorsOpen = run.doors.map(door => door.open), handled = -1;
  const taught = new Set<Lesson>();
  let lesson: Lesson | null = null, lessonUntil = 0;
  const pace = createPace(), clock = createClock();
  const nextInput = () => ({ ...input, light: torch });
  const sound = createSound(audio);
  const { tone } = sound;
  const redraw = (dt: number) => {
    if (!world || run.phase === "caught" && !capturing) return;
    if (capturing && cellShot()) {
      cell!.draw((captureElapsed - CAPTURE_DURATION_MS) / CAPTURE_CELL_MS, Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight)));
      return;
    }
    world.draw(clock.view(run), reduced.matches, settings.bob, dt, torch, { since: run.time - reach.at, kind: reach.kind }, capturing ? Math.min(1, captureElapsed / CAPTURE_DURATION_MS) : undefined);
  };
  const cellShot = () => cell !== null && captureElapsed >= CAPTURE_DURATION_MS;
  const emit = () => hooks.onHud(view(run, torch, capturing, capturing ? (cellShot() ? "cell" : "hall") : null, lesson));
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !world) return;
    const cap = settings.quality === "low" ? .85 : settings.quality === "high" ? 2 : phone ? 1.25 : 1.65;
    const dpr = Math.min(devicePixelRatio || 1, cap) * (settings.quality === "auto" ? pace.scale : 1);
    world.resize(w, h, Math.min(dpr, Math.sqrt((settings.quality === "high" ? 2_800_000 : 1_700_000) / (w * h))), settings.fov);
    if (ready) redraw(0);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0; input = idle; lookX = 0; lookY = 0; touchYaw = 0; touchPitch = 0;
  }
  function start() {
    if (ready && !frame && run.phase === "playing") frame = requestAnimationFrame(loop);
  }
  const floorAt = (p: Point) => {
    const vent = run.level.plan[tileOf(p.z)]?.[tileOf(p.x)] === "v", region = run.level.regions[regionOf(run.level, p)];
    return treadOn(vent ? "grate" : LOOKS[region?.style ?? "gallery"].floor);
  };
  /** Room tone, echo and the doors that moved since the last frame. */
  function listen() {
    const { level, player } = run, region = level.regions[regionOf(level, player)];
    if (region) {
      const vent = level.plan[tileOf(player.z)][tileOf(player.x)] === "v";
      sound.room(region.name, reduced.matches ? null : AMBIENCE[region.style], vent ? 4 : region.tiles.length, run.time, vent);
    }
    run.doors.forEach((door, i) => {
      if (door.open === doorsOpen[i]) return;
      doorsOpen[i] = door.open;
      const spot = level.doors[i], range = Math.hypot(spot.x - player.x, spot.z - player.z);
      sound.door(door.open, door.quiet, range, i === handled || lineClear(player, { x: spot.x + (player.x - spot.x) * .2, z: spot.z + (player.z - spot.z) * .2 }, true, level), run.yaw - Math.atan2(player.x - spot.x, player.z - spot.z));
      if (range < 1.4 && run.motion > .4) reach = { at: run.time, kind: "push" };
    });
    handled = -1;
  }
  function finishCapture() {
    if (!capturing) return;
    stop();
    capturing = false;
    sound.silence();
    emit();
  }
  function playCapture(now: number) {
    if (!capturing) return;
    const previous = captureElapsed;
    captureElapsed = now - captureStart;
    if (reduced.matches || captureElapsed >= (cell ? CAPTURE_TOTAL_MS : CAPTURE_DURATION_MS)) { finishCapture(); return; }
    if (previous < CAPTURE_DURATION_MS && captureElapsed >= CAPTURE_DURATION_MS) emit();
    if (previous < 480 && captureElapsed >= 480) tone(81, 39, .075, .19, "triangle");
    if (previous < 950 && captureElapsed >= 950) {
      tone(120, 31, .12, .22);
      tone(186, 64, .055, .30, "triangle");
    }
    if (now - captureFrame >= (phone ? 30 : 12)) {
      redraw(0);
      captureFrame = now;
    }
    frame = requestAnimationFrame(playCapture);
  }
  function finishRun() {
    stop();
    sound.silence();
    if (run.phase === "caught" && !reduced.matches) {
      captureStart = performance.now();
      captureFrame = captureStart;
      captureElapsed = 0;
      capturing = true;
      tone(145, 66, .075, .28);
      frame = requestAnimationFrame(playCapture);
    }
    redraw(0);
    emit();
  }
  function loop(now: number) {
    frame = 0;
    if (run.phase !== "playing") return;
    const raw = last ? now - last : 0;
    const dt = Math.min(.1, raw / 1000);
    if (settings.quality === "auto" && pace.frame(raw)) resize();
    last = now;
    const settle = 1 - Math.exp(-44 * dt);
    const yawStep = touchYaw * settle, pitchStep = touchPitch * settle;
    touchYaw -= yawStep; touchPitch -= pitchStep;
    run.yaw = wrapAngle(run.yaw + lookX * dt + yawStep);
    run.pitch = clamp(run.pitch + lookY * dt + pitchStep, -1.15, 1.15);
    clock.advance(run, dt, nextInput);
    if (run.phase !== "playing") { finishRun(); return; }
    listen();
    const { spottings } = run;
    if (spottings > lastSpotted) tone(135, 58, .11, .32);
    lastSpotted = spottings;
    if (run.cue.id !== lastCue) {
      lastCue = run.cue.id;
      if (run.cue.until > run.time) sound.voice(run.cue.who, run.mood);
    }
    const boot = Math.floor(run.bat.paces);
    if (boot !== lastBoot) {
      lastBoot = boot;
      const { range, open, bearing } = patrolSense(run);
      sound.bootStep(range, open, bearing, boot, floorAt(run.bat));
    }
    const paces = Math.floor(run.paces);
    if (paces !== lastPace) {
      lastPace = paces;
      if (run.motion > .4) sound.footstep(floorAt(run.player), run.crouched ? .007 : run.sprint ? .06 : .032, paces);
    }
    // Thirty frames a second is the floor for slow devices; everything else draws as often as its screen refreshes.
    if (now - lastDraw >= (settings.quality === "low" || settings.quality === "auto" && phone && pace.lowest ? 30 : 0)) {
      redraw(lastDraw ? Math.min(.1, (now - lastDraw) / 1000) : dt);
      lastDraw = now;
    }
    if (now - lastHud > 83) {
      if (teach) {
        if (run.time > lessonUntil) lesson = null;
        const due = lessonFor(run, taught);
        if (due && !lesson) { lesson = due; taught.add(due); lessonUntil = run.time + LESSON_SECONDS; }
      }
      const hud = view(run, torch, false, null, lesson);
      if (!hud.distraction && hud.threat && run.time >= pulseAt) {
        sound.heartbeat(hud.threat === 2);
        pulseAt = run.time + (hud.threat === 2 ? .72 : 1.23);
      }
      hooks.onHud(hud);
      lastHud = now;
    }
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (run.phase !== "playing") return;
    stop(); sound.silence(); run.motion = 0; run.phase = "paused"; emit();
  }
  function visibility() {
    if (!document.hidden) return;
    if (capturing) finishCapture();
    else pause();
  }
  function lost(event: Event) { event.preventDefault(); stop(); sound.silence(); hooks.onLost(); }

  /**
   * Everything heavy happens here, before the clock starts and in separate tasks: the building, the figures, the
   * capture scene and every shader. Nothing is left to build while the player is sneaking.
   */
  async function prepare() {
    const breath = () => new Promise(resolve => setTimeout(resolve));
    await breath();
    if (disposed) return;
    world = createWorld(renderer, run.level, phone);
    await breath();
    if (disposed) return;
    cell = createCell(renderer);
    resize();
    world.warm(run);
    await breath();
    // The capture's models come over the network. Play does not wait long for them.
    await Promise.race([cell.loaded, new Promise(resolve => setTimeout(resolve, 2500))]);
    if (disposed) return;
    cell.warm();
    await breath();
    if (disposed) return;
    ready = true;
    redraw(0); emit(); hooks.onReady(); start();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", lost);
  emit();
  void prepare().catch(() => { if (!disposed) hooks.onLost(); });
  // Development only: browser tests and the benchmark arrange and measure the run through this.
  if (import.meta.env.DEV) Object.assign(window, { __lockdown: {
    run: () => run, settings: () => settings, hold: stop,
    /** Shows the free hand part-way through a reach. */
    reach(kind: ReachKind, since: number) { reach = { at: run.time - since, kind }; },
    /** One simulation step in which nobody can be caught and the clock stands still. */
    step() { step(run, idle, 1 / 60); run.alert = 0; run.time = Math.min(run.time, 60); run.phase = "playing"; },
    open: (a: Run["player"], b: Run["player"]) => lineClear(a, b, true, run.level),
    tour() {
      let from = run.player;
      return ["K", "F", "S", "G", "X"].flatMap(kind => run.level.stops.filter(stop => stop.kind === kind)).map(to => {
        const path = route(from, to, false, run.level);
        from = to;
        return path;
      });
    },
    measure() {
      renderer.info.autoReset = false;
      renderer.info.reset();
      const began = performance.now();
      redraw(1 / 60);
      renderer.getContext().finish();
      const { calls, triangles } = renderer.info.render;
      return { calls, triangles, programs: renderer.info.programs?.length ?? 0, ms: performance.now() - began };
    },
  } });
  return {
    /** Where the player is right now, for the map and the direction arrow. */
    live: () => run,
    configure(next: Settings) { settings = next; resize(); },
    move(next: Input) { input = next; },
    aim(dx: number, dy: number, touch = false) {
      if (run.phase !== "playing") return;
      const tilt = settings.invert ? -1 : 1;
      if (touch) {
        const gain = 2.35 * settings.touch / Math.max(308, Math.min(canvas.clientWidth, canvas.clientHeight));
        touchYaw = clamp(touchYaw - dx * gain, -.36, .36);
        touchPitch = clamp(touchPitch - dy * gain * .76 * tilt, -.26, .26);
        return;
      }
      run.yaw = wrapAngle(run.yaw - dx * .0031 * settings.mouse); run.pitch = clamp(run.pitch - dy * .0031 * settings.mouse * tilt, -1.15, 1.15);
    },
    turn(x: number, y: number) { lookX = x; lookY = y; },
    use() {
      const before = run.used.size;
      const alreadyFreed = run.rescued;
      const lureBefore = run.untilLured, target = targetAt(run), door = target ? -1 : doorAt(run);
      interact(run);
      if (target || door >= 0) reach = { at: run.time, kind: door >= 0 ? "push" : target!.kind === "F" || target!.kind === "S" || target!.kind === "L" ? "switch" : "take" };
      handled = door;
      if (run.rescued && !alreadyFreed) {
        tone(207, 432, .075, .14);
        tone(102, 55, .059, .3, "triangle", .10);
      } else if (run.used.size > before) tone(480, 860, .068, .22, "sine");
      if (run.untilLured !== lureBefore) {
        tone(580, 880, .08, .18, "sine");
        tone(420, 300, .075, .3, "triangle", .20);
      }
      if (run.phase === "won") { stop(); sound.silence(); tone(220, 500, .085, .6); redraw(0); }
      emit();
    },
    fire() {
      if (gadget(run)) {
        if (run.kit === "pop") tone(350, 54, .14, .18);
        else tone(590, 52, .08, .42, "triangle");
      }
      emit();
    },
    swap() {
      equipNext(run);
      tone(135, 230, .053, .09, "sine");
      emit();
    },
    command() {
      if (command(run)) sound.voice("Harley", run.mood);
      lastCue = run.cue.id;
      emit();
    },
    flashlight() { torch = !torch; redraw(0); emit(); },
    sound: sound.setEnabled,
    pause,
    skipCapture: finishCapture,
    resume() {
      if (run.phase !== "paused") return;
      run.phase = "playing"; emit(); start();
    },
    restart(fresh = false) {
      stop(); run = restartRun(run, fresh); clock.reset();
      reach.at = -9; doorsOpen = run.doors.map(door => door.open);
      capturing = false;
      lesson = null; lessonUntil = 0;
      lastBoot = 0; lastCue = 0; lastSpotted = 0; lastPace = 0; pulseAt = 0;
      sound.silence();
      redraw(1); emit(); start();
    },
    dispose() {
      disposed = true;
      stop(); ro.disconnect();
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      sound.dispose();
      cell?.dispose();
      world?.dispose(); renderer.dispose();
    },
  };
}
export type Game = ReturnType<typeof launch>;
