import { WebGLRenderer, SRGBColorSpace, ACESFilmicToneMapping } from "three";
import { chargesLeft, clamp, equipNext, getScore, gadget, gadgetReady, interact, makeRun, patrolSense, restartRun, step, targetAt, wrapAngle, type Contract, type Input, type Run } from "./model";
import { createWorld } from "./world";
import { CAPTURE_CELL_MS, CAPTURE_DURATION_MS, CAPTURE_TOTAL_MS } from "./captureTiming";
import { createCell } from "./cell";
import { createSound } from "./sound";
import { DEFAULTS, type Settings } from "./settings";

export function view(run: Run, torch = true, capturing = false, captureStage: "hall" | "cell" | null = null) {
  const sense = patrolSense(run);
  const target = targetAt(run);
  const prompt = target?.kind === "G" && (!run.key || run.contract === "blackout" && !run.power) ? "Inspect Cell 09" :
    target?.kind === "F" && !run.key ? "Inspect the locked relay" : target?.name ?? "";
  return {
    phase: run.phase, contract: run.contract, time: Math.max(0, Math.ceil(run.limit - run.time)), elapsed: run.time, capturing, captureStage,
    alarm: Math.round(run.alert * 100), seen: run.visible, power: run.power, key: run.key,
    rescued: run.rescued, cards: run.cards, charges: chargesLeft(run), torch, tricked: run.tricked,
    kit: run.kit, popCharges: run.charges, fogCharges: run.fogCharges, assisted: run.assisted,
    distraction: Math.max(0, Math.ceil(run.untilLured - run.time)),
    distractionProgress: clamp((run.untilLured - run.time) / run.lureDuration, 0, 1),
    concealment: Math.max(0, Math.ceil(run.smokeUntil - run.time)),
    threat: sense.strength, direction: sense.direction, running: run.sprint && run.motion > 1.5,
    gadgetReady: gadgetReady(run),
    prompt,
    message: run.messageUntil > run.time ? run.message : "",
    score: getScore(run), player: { ...run.player }, yaw: run.yaw,
  };
}
export type Hud = ReturnType<typeof view>;
const idle: Input = { forward: 0, strafe: 0, sprint: false };

export function launch(canvas: HTMLCanvasElement, contract: Contract, onHud: (hud: Hud) => void, onLost: () => void, audio: AudioContext | null) {
  const phone = matchMedia("(pointer: coarse)").matches || innerWidth < 720;
  let settings: Settings = DEFAULTS;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new WebGLRenderer({ canvas, antialias: !phone, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  const world = createWorld(renderer);
  // The cell shot loads its models a few seconds into the run, so they are ready for the first capture.
  let cell: ReturnType<typeof createCell> | null = null;
  const warmCell = setTimeout(() => { cell ??= createCell(renderer); }, 4000);
  let captureStart = 0, captureElapsed = 0, captureFrame = -1, capturing = false;
  let run = makeRun(contract), input = idle, torch = true;
  let frame = 0, last = 0, debt = 0, lastDraw = 0, lastHud = 0, slow = 0, dynScale = 1;
  let lookX = 0, lookY = 0, nextStep = 0;
  let lastBoot = 0, pulseAt = 0;
  let touchYaw = 0, touchPitch = 0;
  const sound = createSound(audio);
  const { tone } = sound;
  const redraw = (dt: number) => {
    if (run.phase === "caught" && !capturing) return;
    if (capturing && cellShot()) {
      cell!.draw((captureElapsed - CAPTURE_DURATION_MS) / CAPTURE_CELL_MS, Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight)));
      return;
    }
    world.draw(run, reduced.matches, settings.bob, dt, torch, capturing ? Math.min(1, captureElapsed / CAPTURE_DURATION_MS) : undefined);
  };
  const cellShot = () => cell !== null && captureElapsed >= CAPTURE_DURATION_MS;
  const emit = () => onHud(view(run, torch, capturing, capturing ? (cellShot() ? "cell" : "hall") : null));
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const cap = settings.quality === "low" ? .85 : settings.quality === "high" ? 2 : phone ? 1.25 : 1.65;
    const dpr = Math.min(devicePixelRatio || 1, cap) * (settings.quality === "auto" ? dynScale : 1);
    world.resize(w, h, Math.min(dpr, Math.sqrt((settings.quality === "high" ? 2_800_000 : 1_700_000) / (w * h))), settings.fov);
    redraw(0);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0; debt = 0; input = idle; lookX = 0; lookY = 0; touchYaw = 0; touchPitch = 0;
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
      cell ??= createCell(renderer);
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
    if (run.phase !== "playing") return;
    const raw = last ? (now - last) / 1000 : 0;
    const dt = Math.min(.1, raw);
    if (raw > .035) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 42 && dynScale > .7) { dynScale = Math.max(.7, dynScale - .12); slow = 0; resize(); }
    last = now; debt += dt;
    const settle = 1 - Math.exp(-44 * dt);
    const yawStep = touchYaw * settle, pitchStep = touchPitch * settle;
    touchYaw -= yawStep; touchPitch -= pitchStep;
    run.yaw = wrapAngle(run.yaw + lookX * dt + yawStep);
    run.pitch = clamp(run.pitch + lookY * dt + pitchStep, -1.15, 1.15);
    const wasSeen = run.visible;
    while (debt >= 1 / 60) {
      step(run, input, 1 / 60);
      debt -= 1 / 60;
    }
    if (run.phase !== "playing") { finishRun(); return; }
    if (!wasSeen && run.visible) tone(135, 58, .11, .32);
    const boot = Math.floor(run.batTravel / .86);
    if (boot !== lastBoot) {
      lastBoot = boot;
      const { range, open, bearing } = patrolSense(run);
      sound.bootStep(range, open, bearing, boot);
    }
    if (run.motion > .4 && run.time >= nextStep) {
      tone(76, 30, run.sprint ? .069 : .036, .09);
      nextStep = run.time + (run.sprint ? .29 : .43);
    }
    if (now - lastDraw >= (phone || dynScale < .8 ? 30 : 12)) {
      redraw(lastDraw ? Math.min(.1, (now - lastDraw) / 1000) : dt);
      lastDraw = now;
    }
    if (now - lastHud > 83) {
      const hud = view(run, torch);
      if (!hud.distraction && hud.threat && run.time >= pulseAt) {
        sound.heartbeat(hud.threat === 2);
        pulseAt = run.time + (hud.threat === 2 ? .72 : 1.23);
      }
      onHud(hud);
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
  function lost(event: Event) { event.preventDefault(); stop(); sound.silence(); onLost(); }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", lost);
  resize(); emit();
  frame = requestAnimationFrame(loop);
  // Development only: browser tests read and arrange the run through this.
  if (import.meta.env.DEV) Object.assign(window, { __lockdown: { run: () => run, settings: () => settings } });
  return {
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
      const lureBefore = run.untilLured;
      interact(run);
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
    flashlight() { torch = !torch; redraw(0); emit(); },
    sound: sound.setEnabled,
    pause,
    skipCapture: finishCapture,
    resume() {
      if (run.phase !== "paused") return;
      run.phase = "playing"; emit(); frame = requestAnimationFrame(loop);
    },
    restart(fresh = false) {
      stop(); run = restartRun(run, fresh); nextStep = 0;
      capturing = false;
      lastBoot = 0; pulseAt = 0;
      sound.silence();
      redraw(1); emit(); frame = requestAnimationFrame(loop);
    },
    dispose() {
      stop(); ro.disconnect();
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      sound.dispose();
      clearTimeout(warmCell);
      cell?.dispose();
      world.dispose(); renderer.dispose();
    },
  };
}
