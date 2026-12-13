import { cityPlate, drawChase } from "./chaseArt";
import { decoy, jump, makeChase, move, stepChase, type Chase, type ChasePhase } from "./chaseModel";

export type ChaseHud = Pick<Chase, "phase" | "cards" | "score" | "gap" | "cooldown" | "message" | "hits"> & { seconds: number; act: number };
export type ChaseAction = "left" | "right" | "jump" | "decoy";
export function snapshot(s: Chase): ChaseHud {
  return { phase: s.phase, cards: s.cards, score: s.score, gap: Math.round(s.gap), cooldown: Math.ceil(s.cooldown), message: s.messageTime > 0 ? s.message : "", hits: s.hits, seconds: Math.max(0, Math.ceil(60 - s.time)), act: Math.min(2, Math.floor(s.time / 20)) };
}

/** One disposable loop. Fixed-step physics keeps gameplay independent of device speed. */
export function createChaseEngine(canvas: HTMLCanvasElement, onHud: (hud: ChaseHud) => void, reducedMotion: boolean) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas is unavailable in this browser.");
  let state = makeChase();
  let frame = 0, last = 0, accumulated = 0, hudAt = 0, drawnAt = 0;
  let width = 420, height = 620, plate = cityPlate(width, height), plateAct = 0;
  let disposed = false, reduced = reducedMotion, muted = true;
  let slowFrames = 0, renderInterval = 0;
  let audio: AudioContext | null = null;
  const oscillators = new Set<OscillatorNode>();
  const draw = () => drawChase(context, width, height, state, plate, reduced);
  const emit = () => onHud(snapshot(state));
  const stopLoop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; accumulated = 0; };
  function tone(kind: "card" | "hit" | "decoy" | "jump") {
    if (muted || !audio || audio.state !== "running") return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    oscillators.add(oscillator); oscillator.type = kind === "hit" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(kind === "card" ? 660 : kind === "hit" ? 140 : 320, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "hit" ? 55 : kind === "decoy" ? 90 : 880, now + .14);
    gain.gain.setValueAtTime(.035, now); gain.gain.exponentialRampToValueAtTime(.001, now + .18);
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(now + .19);
    oscillator.onended = () => { oscillators.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  }
  function loop(now: number) {
    if (disposed || state.phase !== "playing") return;
    const elapsed = last ? Math.min((now - last) / 1000, .1) : 0;
    if (elapsed > .025) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 40) renderInterval = 1000 / 30;
    last = now; accumulated += elapsed;
    const cards = state.cards, hits = state.hits, phase = state.phase;
    while (accumulated >= 1 / 60) { stepChase(state, 1 / 60); accumulated -= 1 / 60; }
    const act = Math.min(2, Math.floor(state.time / 20));
    if (act !== plateAct) { plateAct = act; plate = cityPlate(Math.ceil(width), Math.ceil(height), act); }
    if (state.hits > hits) tone("hit"); else if (state.cards > cards) tone("card");
    if (now - drawnAt >= renderInterval || state.phase !== phase) { draw(); drawnAt = now; }
    if (now - hudAt > 100 || state.phase !== phase) { emit(); hudAt = now; }
    if (state.phase === "playing") frame = requestAnimationFrame(loop); else stopLoop();
  }
  function setPhase(phase: ChasePhase) {
    stopLoop(); state.phase = phase; emit(); draw();
    if (phase === "playing") frame = requestAnimationFrame(loop);
  }
  function pause() { if (state.phase === "playing") setPhase("paused"); }
  function action(action: ChaseAction) {
    if (state.phase !== "playing") return;
    if (action === "left") move(state, -1);
    if (action === "right") move(state, 1);
    if (action === "jump") { const wasJumping = state.jump > 0; jump(state); if (!wasJumping) tone("jump"); }
    if (action === "decoy" && decoy(state)) tone("decoy");
    emit();
  }
  function resize() {
    const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return;
    const dpr = Math.min(devicePixelRatio || 1, matchMedia("(pointer: coarse)").matches ? 1.5 : 2);
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    width = 420; height = 420 * rect.height / rect.width;
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    plate = cityPlate(Math.ceil(width), Math.ceil(height), plateAct); draw();
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
  let pointer: { id: number; x: number; y: number; consumed: boolean } | null = null;
  function down(e: PointerEvent) {
    if (state.phase !== "playing" || pointer || e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, consumed: false }; canvas.setPointerCapture(e.pointerId);
  }
  function drag(e: PointerEvent) {
    if (!pointer || pointer.id !== e.pointerId || pointer.consumed) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    if (Math.abs(dx) > Math.abs(dy)) action(dx < 0 ? "left" : "right"); else if (dy < 0) action("jump");
    // One gesture means one action, so a long swipe never skips the middle lane.
    pointer.consumed = true;
  }
  function release(e: PointerEvent) { if (pointer?.id === e.pointerId) pointer = null; }
  const visibility = () => { if (document.hidden) pause(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release); canvas.addEventListener("lostpointercapture", release);
  document.addEventListener("visibilitychange", visibility); window.addEventListener("blur", pause);
  emit();
  return {
    action, pause,
    start() { state = makeChase((Date.now() ^ Math.floor(performance.now())) >>> 0); plateAct = 0; plate = cityPlate(Math.ceil(width), Math.ceil(height)); setPhase("playing"); },
    resume() { if (state.phase === "paused") setPhase("playing"); },
    setReduced(value: boolean) { reduced = value; draw(); },
    setMuted(value: boolean) {
      muted = value;
      if (!value) { try { audio ??= new AudioContext(); void audio.resume().catch(() => undefined); } catch { /* Silent play still works. */ } }
      else if (audio) void audio.suspend().catch(() => undefined);
    },
    dispose() {
      disposed = true; stopLoop(); observer.disconnect(); pointer = null;
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", release); canvas.removeEventListener("pointercancel", release); canvas.removeEventListener("lostpointercapture", release);
      document.removeEventListener("visibilitychange", visibility); window.removeEventListener("blur", pause);
      oscillators.forEach(oscillator => { try { oscillator.stop(); } catch { /* Already stopped. */ } });
      if (audio) void audio.close().catch(() => undefined);
      plate.width = plate.height = 1;
    },
  };
}
export type ChaseEngine = ReturnType<typeof createChaseEngine>;
