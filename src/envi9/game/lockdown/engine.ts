import { WebGLRenderer, SRGBColorSpace, ACESFilmicToneMapping } from "three";
import { clamp, distance, getScore, gadget, interact, makeRun, step, stepPractice, targetAt, wrapAngle, type Contract, type Input, type Run } from "./model";
import { createWorld } from "./world";
import { createCapture } from "./capture";

export type Lesson = "move" | "look" | "decoy" | "ready" | null;
export function view(run: Run, torch = true, lesson: Lesson = null, capturing = false) {
  return {
    phase: run.phase, time: lesson ? run.limit : Math.max(0, Math.ceil(run.limit - run.time)), elapsed: run.time, lesson, capturing,
    alarm: Math.round(run.alert * 100), seen: run.visible, power: run.power, key: run.key,
    rescued: run.rescued, cards: run.cards, charges: run.charges, torch,
    decoyReady: run.charges > 0 && run.time - run.gadgetTime >= 1.2,
    prompt: lesson ? "" : targetAt(run)?.name || "", message: !lesson && run.messageUntil > run.time ? run.message : "",
    score: getScore(run), player: { ...run.player }, yaw: run.yaw,
  };
}
export type Hud = ReturnType<typeof view>;
const idle: Input = { forward: 0, strafe: 0, sprint: false };

export function launch(canvas: HTMLCanvasElement, contract: Contract, onHud: (hud: Hud) => void, onLost: () => void, practice = false) {
  const phone = matchMedia("(pointer: coarse)").matches || innerWidth < 720;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new WebGLRenderer({ canvas, antialias: !phone, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  const world = createWorld(renderer);
  let bookingRoom: ReturnType<typeof createCapture> | null = null;
  let captureStart = 0, captureProgress = 0, captureFrame = -1, capturing = false;
  let run = makeRun(contract), input = idle, torch = true;
  let lesson: Lesson = practice ? "move" : null;
  let startPosition = { ...run.player }, lookStart = { yaw: 0, pitch: 0 };
  let frame = 0, last = 0, debt = 0, lastDraw = 0, lastHud = 0, slow = 0, dynScale = 1;
  let lookX = 0, lookY = 0, nextStep = 0;
  let touchYaw = 0, touchPitch = 0;
  let audio: AudioContext | null = null;
  let audible = false;
  const redraw = (dt: number) => {
    if (run.phase === "caught" && bookingRoom) {
      bookingRoom.draw(captureProgress, Math.max(.1, canvas.clientWidth / Math.max(1, canvas.clientHeight)), reduced.matches);
    } else {
      world.draw(run, reduced.matches, dt, torch);
    }
  };
  const emit = () => onHud(view(run, torch, lesson, capturing));
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 1.25 : 1.65) * dynScale;
    world.resize(w, h, Math.min(dpr, Math.sqrt(1_700_000 / (w * h))));
    redraw(0);
  }
  function tone(from: number, to: number, volume: number, length: number, type: OscillatorType = "triangle") {
    if (!audible || !audio || audio.state !== "running") return;
    const now = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(from, now); osc.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0002, now + length);
    osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(now + length);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0; last = 0; debt = 0; input = idle; lookX = 0; lookY = 0; touchYaw = 0; touchPitch = 0;
  }
  function finishCapture() {
    if (!capturing) return;
    stop();
    capturing = false;
    captureProgress = 1;
    redraw(0);
    emit();
  }
  function playCapture(now: number) {
    if (!capturing) return;
    const duration = reduced.matches ? 1800 : 4200;
    captureProgress = clamp((now - captureStart) / duration, 0, 1);
    if (captureProgress >= 1) { finishCapture(); return; }
    if (!reduced.matches && now - captureFrame >= (phone ? 30 : 12)) {
      redraw(0);
      captureFrame = now;
    }
    frame = requestAnimationFrame(playCapture);
  }
  function finishRun(now: number) {
    stop();
    if (run.phase === "caught") {
      try { bookingRoom ??= createCapture(renderer); }
      catch { emit(); return; }
      captureStart = now;
      captureFrame = now;
      captureProgress = 0;
      capturing = true;
      tone(170, 45, .10, .4);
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
      if (lesson) stepPractice(run, input, 1 / 60);
      else step(run, input, 1 / 60);
      debt -= 1 / 60;
    }
    if (run.phase !== "playing") { finishRun(now); return; }
    if (lesson === "move" && distance(startPosition, run.player) > .6) {
      lookStart = { yaw: run.yaw, pitch: run.pitch };
      lesson = "look"; emit();
    } else if (lesson === "look" && Math.hypot(wrapAngle(run.yaw - lookStart.yaw), run.pitch - lookStart.pitch) > .24) {
      lesson = "decoy"; emit();
    }
    if (!wasSeen && run.visible) tone(135, 58, .11, .32);
    if (run.motion > .4 && run.time >= nextStep) {
      tone(76, 30, run.sprint ? .069 : .036, .09);
      nextStep = run.time + (run.sprint ? .29 : .43);
    }
    if (now - lastDraw >= (phone || dynScale < .8 ? 30 : 12)) {
      redraw(lastDraw ? Math.min(.1, (now - lastDraw) / 1000) : dt);
      lastDraw = now;
    }
    if (now - lastHud > 83) { emit(); lastHud = now; }
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (run.phase !== "playing") return;
    stop(); run.motion = 0; run.phase = "paused"; emit();
  }
  function visibility() {
    if (!document.hidden) return;
    if (capturing) finishCapture();
    else pause();
  }
  function lost(event: Event) { event.preventDefault(); stop(); onLost(); }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", lost);
  resize(); emit();
  frame = requestAnimationFrame(loop);
  return {
    move(next: Input) { input = next; },
    aim(dx: number, dy: number, touch = false) {
      if (run.phase !== "playing") return;
      if (touch) {
        const gain = 2.35 / Math.max(308, Math.min(canvas.clientWidth, canvas.clientHeight));
        touchYaw = clamp(touchYaw - dx * gain, -.36, .36);
        touchPitch = clamp(touchPitch - dy * gain * .76, -.26, .26);
        return;
      }
      run.yaw = wrapAngle(run.yaw - dx * .0031); run.pitch = clamp(run.pitch - dy * .0031, -1.15, 1.15);
    },
    turn(x: number, y: number) { lookX = x; lookY = y; },
    use() {
      if (lesson) return;
      const before = run.used.size;
      interact(run);
      if (run.used.size > before) tone(480, 860, .068, .22, "sine");
      if (run.phase === "won") { stop(); tone(220, 500, .085, .6); redraw(0); }
      emit();
    },
    fire() {
      if (lesson && lesson !== "decoy") return;
      const before = run.charges;
      gadget(run);
      if (run.charges < before) {
        tone(350, 54, .14, .18);
        if (lesson === "decoy") lesson = "ready";
      }
      emit();
    },
    flashlight() { torch = !torch; redraw(0); emit(); },
    sound(enabled: boolean) {
      audible = enabled;
      if (!enabled) return;
      try { audio ??= new AudioContext(); void audio.resume().catch(() => undefined); } catch { /* Sound is optional. */ }
    },
    pause,
    skipCapture: finishCapture,
    resume() {
      if (run.phase !== "paused") return;
      run.phase = "playing"; emit(); frame = requestAnimationFrame(loop);
    },
    restart(train = false) {
      stop(); run = makeRun(contract); nextStep = 0;
      capturing = false;
      lesson = train ? "move" : null;
      startPosition = { ...run.player };
      redraw(1); emit(); frame = requestAnimationFrame(loop);
    },
    dispose() {
      stop(); ro.disconnect();
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", lost);
      if (audio) void audio.close().catch(() => undefined);
      bookingRoom?.dispose(); world.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
