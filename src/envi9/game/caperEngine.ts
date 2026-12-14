import { WebGLRenderer } from "three";
import { available, interact, makeRun, nearby, score, smoke, stepRun, TARGET_LABEL, type Mission, type Point, type Run } from "./caperModel";
import { caperWorld } from "./caperWorld";

export function snapshot(run: Run) {
  const target = nearby(run);
  let action = "Move to a marked prop";
  if (target) {
    action = TARGET_LABEL[target.kind];
    if (!available(run, target)) action = target.kind === "exit" ? "Plant the prop first" : "Bring the pass and prop";
  }
  if (run.action) action = TARGET_LABEL[run.action.kind] + "…";
  if (run.seen) action = "Spotted! Get behind cover.";
  if (run.finale) action = "POW! That's show business.";
  return {
    phase: run.phase,
    time: Math.max(0, Math.ceil(run.mission.limit - run.time)),
    elapsed: run.time,
    alert: Math.round(run.alert * 100),
    seen: run.seen,
    pass: run.pass,
    prop: run.prop,
    planted: run.planted,
    cards: run.cards,
    charges: run.charges,
    smoke: !!run.smoke,
    lights: Math.max(0, Math.ceil(run.blackout - run.time)),
    action,
    canAct: !!target && available(run, target) && !run.seen && !run.action && !run.finale,
    progress: run.action ? run.progress : 0,
    result: run.phase === "won" ? score(run) : null,
  };
}
export type Hud = ReturnType<typeof snapshot>;

export function createCaper(canvas: HTMLCanvasElement, initialMission: Mission, onHud: (hud: Hud) => void, onError: () => void) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: "low-power", antialias: canvas.clientWidth > 700 });
  let run = makeRun(initialMission);
  let world: ReturnType<typeof caperWorld> | undefined;
  let frame = 0, last = 0, debt = 0, painted = 0, published = 0;
  let input: Point = { x: 0, z: 0 };
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const emit = () => onHud(snapshot(run));
  const draw = () => world?.render(run, media.matches);
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0; last = 0; debt = 0;
    input = { x: 0, z: 0 };
  };
  function loop(now: number) {
    if (run.phase !== "playing") return;
    debt += last ? Math.min(.1, (now - last) / 1000) : 0;
    last = now;
    while (debt >= 1 / 60) {
      stepRun(run, input, 1 / 60);
      debt -= 1 / 60;
    }
    const finished = run.phase !== "playing";
    if (now - painted >= 30 || finished) { draw(); painted = now; }
    if (now - published >= 85 || finished) { emit(); published = now; }
    if (finished) stop(); else frame = requestAnimationFrame(loop);
  }
  function resize() {
    if (canvas.clientWidth && canvas.clientHeight) {
      world?.resize(canvas.clientWidth, canvas.clientHeight);
      draw();
    }
  }
  function pause() {
    if (run.phase !== "playing") return;
    stop(); run.phase = "paused"; run.moving = false; emit(); draw();
  }
  function hide() { if (document.hidden) pause(); }
  function contextLost(event: Event) { event.preventDefault(); stop(); run.phase = "title"; onError(); }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("blur", pause);
  canvas.addEventListener("webglcontextlost", contextLost);
  return {
    start(mission: Mission) {
      stop();
      if (!world || run.mission.key !== mission.key) {
        world?.dispose();
        world = undefined;
        world = caperWorld(renderer, mission);
      }
      run = makeRun(mission);
      run.phase = "playing";
      resize(); emit(); frame = requestAnimationFrame(loop);
    },
    pause,
    resume() {
      if (run.phase !== "paused") return;
      run.phase = "playing"; emit(); frame = requestAnimationFrame(loop);
    },
    setMove(next: Point) { input = next; },
    interact() { interact(run); emit(); },
    smoke() { smoke(run); emit(); },
    dispose() {
      stop(); observer.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", pause);
      world?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
