import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import "@fontsource/permanent-marker/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import type { Results } from "../../game/engine";
import type { ScoreResult } from "../api";
import type { GameSessionState } from "../useGameSession";
import { LIMITS, type FieldName } from "../validation";
import { Burst } from "./Burst";
import { CallingCard } from "./CallingCard";
import { pickCallingCardArt, pickSeal } from "./mugshots";
import { useFx, useMediaQuery, useSettled, useViewportFit } from "./hooks";
import { Jester, type Mood } from "./Jester";
import { haptic, closeSfx, sfx } from "./sfx";
import { SlotScore } from "./SlotScore";
import { StatHand } from "./StatHand";
import { FIELDS, useScoreEntry } from "./useScoreEntry";
import { CARDS_ENABLED } from "../features";
import { LeaderboardModal, type BoardPin } from "./MostWanted";
import "./scene.css";

// The certificate card (QR, seeded rings, PNG export) loads only when a player opens it.
const CardModal = lazy(() => import("../card/CardModal").then((module) => ({ default: module.CardModal })));

/** Phones and short windows sign one field at a time; everything else shows the whole form. */
const DECK_QUERY = "(max-width: 699px), (max-height: 559px)";
const IMPACT_MS = 1800;
const PRIVACY = "No phone number needed. To claim a prize, show your college ID and tell us this PIN.";
/** The two faces of the game-over card. */
const FACES = [
  { key: "score", suit: "♠", label: "Score", red: false },
  { key: "sign", suit: "♥", label: "Sign", red: true },
] as const;
const STEPS = [
  { field: "playerName", suit: "♠", label: "Name", red: false, hint: "As on your college ID. It signs the card." },
  { field: "pin", suit: "♥", label: "Secret PIN", red: true, hint: "Make up 4 digits. Not your bank PIN." },
  { field: "college", suit: "♣", label: "College", red: false, hint: "Stamped onto your card." },
  { field: null, suit: "♦", label: "Throw", red: true, hint: "" },
] as const;
const DONE_WORD = ["signed", "sealed", "stamped"];
const format = (value: number) => value.toLocaleString("en-IN");
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

type Stage = "impact" | "play" | "throw" | "done";
type FxBurst = { id: number; word: string; x: number; y: number; tone: "yellow" | "red" | "green" };
type Primary = { label: ReactNode; tone: "go" | "next" | "ghost" | "locked"; type: "button" | "submit"; onClick?: () => void; disabled?: boolean; ariaDisabled?: boolean };

type Props = {
  results: Results;
  /** "Out of lives" or "Out of ammunition". */
  outOf: string;
  session: GameSessionState;
  muted: boolean;
  onToggleMute: () => void;
  reducedMotion: boolean;
  onPlayAgain: () => void;
  onExit: () => void;
};

/**
 * "Seal the calling card": the Mad Shot game-over scene. An impact beat, a hand of stat cards, a calling card the
 * player signs suit by suit, and a throw onto the Most Wanted board once the scoreboard confirms the save.
 */
export function GameOverScene({ results, outOf, session, muted, onToggleMute, reducedMotion, onPlayAgain, onExit }: Props) {
  const ids = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const faceRefs = useRef<(HTMLElement | null)[]>([]);
  const boardButtonRef = useRef<HTMLButtonElement>(null);
  const boardCloseRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLSpanElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const confettiRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const swallowClick = useRef(false);
  const swipe = useRef<{ id: number; x: number; y: number; dx: number; active: boolean } | null>(null);
  const moodTimer = useRef(0);
  const parallax = useRef({ frame: 0, x: 0, y: 0 });

  const mode = useMediaQuery(DECK_QUERY) ? "deck" : "page";
  const fit = useViewportFit(rootRef);
  const fx = useFx();
  const entry = useScoreEntry({ score: results.score, session });
  const [stage, setStage] = useState<Stage>(reducedMotion ? "play" : "impact");
  const [side, setSide] = useState(0);
  const [boardOpen, setBoardOpen] = useState(false);
  /** The certificate on show: this run's, or one of this device's from the leaderboard. */
  const [shownCard, setShownCard] = useState<string | null>(null);
  const cardOpen = shownCard !== null;
  const cardOpenerRef = useRef<HTMLElement | null>(null);
  const cardCloseRef = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  /** A new rogue on the calling card for every run. */
  const [cardArt] = useState(() => pickCallingCardArt());
  const [cardSeal] = useState(() => pickSeal());
  const [boardVersion, setBoardVersion] = useState(0);
  const [pin, setPin] = useState<BoardPin | null>(null);
  const [flying, setFlying] = useState(false);
  const [bursts, setBursts] = useState<FxBurst[]>([]);
  const [flash, setFlash] = useState<Mood | null>(null);
  const [focused, setFocused] = useState<FieldName | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [reveal, setReveal] = useState<string>();

  const { values, valid, shown, problems, status } = entry;
  const signed = useSettled(valid.playerName, 550);
  const sealed = valid.pin;
  const stamped = useSettled(valid.college, 550);
  const ready = signed && sealed && stamped;
  const stamps = [signed, sealed, stamped];
  const suitsLeft = stamps.filter((on) => !on).length;
  const submitting = status.kind === "submitting";
  const finished = stage === "done";
  const blocked = entry.locked && !finished;
  const savedResult = status.kind === "saved" ? status.result : null;
  const rank = savedResult?.inTopThree ? savedResult.leaderboardRank : null;
  const cardId = CARDS_ENABLED && savedResult?.cardId ? savedResult.cardId : null;

  const flashMood = useCallback((next: Mood, ms: number) => {
    setFlash(next);
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setFlash(null), ms);
  }, []);
  const mood: Mood =
    flash ?? (finished ? "grin" : focused === "pin" ? "shy" : focused === "playerName" ? "look-l" : focused === "college" ? "look-d" : "idle");

  useEffect(
    () => () => {
      window.clearTimeout(moodTimer.current);
      cancelAnimationFrame(parallax.current.frame);
      closeSfx();
    },
    [],
  );

  // Impact beat: at most 1.8 s, skipped by any tap or key.
  const { later } = fx;
  useEffect(() => {
    if (stage !== "impact") return;
    const timer = later(() => setStage((current) => (current === "impact" ? "play" : current)), IMPACT_MS);
    return () => window.clearTimeout(timer);
  }, [stage, later]);

  // A suit landing or popping off.
  const stageNow = useRef(stage);
  stageNow.current = stage;
  const before = useRef(stamps);
  const stampKey = stamps.join();
  useEffect(() => {
    const now = stampKey.split(",").map((value) => value === "true");
    const was = before.current;
    before.current = now;
    if (stageNow.current === "impact") return;
    if (now.some((on, i) => on && !was[i])) {
      sfx.stamp(muted);
      haptic(14, muted);
      flashMood("grin", 900);
    } else if (now.some((on, i) => !on && was[i])) sfx.pop(muted);
  }, [stampKey, muted, flashMood]);

  // Only the face turned towards the player is reachable; the open leaderboard takes over the whole scene.
  useEffect(() => {
    faceRefs.current.forEach((face, i) => {
      if (face) face.inert = i !== side;
    });
  }, [side]);
  useEffect(() => {
    if (mainRef.current) mainRef.current.inert = boardOpen || cardOpen;
  }, [boardOpen, cardOpen]);
  useEffect(() => {
    if (boardOpen) boardCloseRef.current?.focus({ preventScroll: true });
  }, [boardOpen]);
  const openCard = (id: string, opener: HTMLElement) => {
    cardOpenerRef.current = opener;
    setShownCard(id);
    sfx.flick(muted);
    // The dialog's chunk may still be loading; focus its close button once it is there.
    const focusClose = (tries: number) => {
      if (cardCloseRef.current) cardCloseRef.current.focus({ preventScroll: true });
      else if (tries > 0) fx.later(() => focusClose(tries - 1), 60);
    };
    fx.later(() => focusClose(40), 0);
  };
  const closeCard = () => {
    setShownCard(null);
    fx.later(() => cardOpenerRef.current?.focus({ preventScroll: true }), 30);
  };

  const flipTo = (index: number) => {
    if (index === side) return;
    setSide(index);
    sfx.flick(muted);
    haptic(8, muted);
  };
  const openBoard = () => {
    setBoardOpen(true);
    sfx.flick(muted);
  };
  const closeBoard = () => {
    if (stage === "throw") return;
    setBoardOpen(false);
    fx.later(() => boardButtonRef.current?.focus({ preventScroll: true }), 30);
  };
  const focusField = (field: FieldName) => fx.later(() => inputs.current[field]?.focus({ preventScroll: true }), 40);
  const goStep = (index: number, focus = true) => {
    setStep(index);
    setSide(1);
    const field = STEPS[index].field;
    if (!focus) return;
    if (field) focusField(field);
    else fx.later(() => primaryRef.current?.focus({ preventScroll: true }), 40);
  };

  const jolt = () => {
    const card = cardRef.current;
    if (!card) return;
    fx.track(
      card.animate(
        reducedMotion
          ? [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }]
          : [
              { transform: "translateX(0)" },
              { transform: "translateX(-9px) rotate(-2deg)" },
              { transform: "translateX(7px) rotate(1.5deg)" },
              { transform: "translateX(-3px)" },
              { transform: "translateX(0)" },
            ],
        { duration: 380, easing: "ease-out" },
      ),
    );
  };
  const bounceBack = () => {
    const card = cardRef.current;
    if (!card) return;
    fx.track(
      card.animate(
        reducedMotion
          ? [{ opacity: 0.4 }, { opacity: 1 }]
          : [
              { transform: "translateY(-34px) rotate(-7deg) scale(1.04)" },
              { transform: "translateY(6px) rotate(2deg)", offset: 0.6 },
              { transform: "translateY(0) rotate(0)" },
            ],
        { duration: 560, easing: "cubic-bezier(.2,.8,.3,1)" },
      ),
    );
  };
  const reject = (field: FieldName, message = problems[field]) => {
    entry.finish(field);
    jolt();
    flashMood("wince", 1000);
    haptic(30, muted);
    if (message) setAnnouncement(message);
    setSide(1);
    if (mode === "deck") setStep(FIELDS.indexOf(field));
    focusField(field);
  };

  const addBurst = (word: string, x: number, y: number, tone: FxBurst["tone"]) => {
    const id = Date.now() + Math.random();
    setBursts((list) => [...list, { id, word, x, y, tone }]);
    fx.later(() => setBursts((list) => list.filter((item) => item.id !== id)), 900);
  };
  const confetti = (width: number, height: number) => {
    const layer = confettiRef.current;
    if (!layer) return;
    const count = mode === "deck" ? 22 : 34;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "go-confetti";
      piece.textContent = "♠♥♣♦"[i % 4];
      if (i % 2) piece.dataset.red = "";
      piece.style.left = `${Math.random() * width}px`;
      piece.style.fontSize = `${14 + Math.random() * 14}px`;
      layer.appendChild(piece);
      const animation = fx.track(
        piece.animate(
          [
            { transform: "translate3d(0,-30px,0) rotate(0deg)", opacity: 1 },
            { transform: `translate3d(${(Math.random() - 0.5) * 140}px,${height * (0.7 + Math.random() * 0.3)}px,0) rotate(${(Math.random() - 0.5) * 760}deg)`, opacity: 0 },
          ],
          { duration: 1300 + Math.random() * 700, delay: Math.random() * 260, easing: "cubic-bezier(.25,.4,.5,1)", fill: "forwards" },
        ),
      );
      animation.finished.then(
        () => piece.remove(),
        () => piece.remove(),
      );
    }
  };

  /** The hero moment. Runs only after the scoreboard has confirmed the save. */
  async function throwCard(result: ScoreResult) {
    const place = result.inTopThree ? result.leaderboardRank : null;
    const message = place ? `You're #${place} on the leaderboard!` : "Score saved!";
    setBoardVersion((version) => version + 1);
    setStage("throw");
    setPin({ rank: place, landed: false });
    flashMood("laugh", 1700);
    sfx.throw(muted);
    haptic([12, 40, 12], muted);
    const land = () => {
      setPin({ rank: place, landed: true });
      setReveal(place ? `You're #${place}!` : "Filed. Not in the top 3 yet.");
      setAnnouncement(`${message}${result.isPersonalBest ? " A new personal best." : ""}`);
    };
    const root = rootRef.current;
    const card = cardRef.current;
    const fly = flyRef.current;
    if (reducedMotion || !root || !card || !fly) {
      setBoardOpen(true);
      land();
      fx.later(() => setStage("done"), 450);
      return;
    }
    const box = root.getBoundingClientRect();
    const from = card.getBoundingClientRect();
    Object.assign(fly.style, { left: `${from.left - box.left}px`, top: `${from.top - box.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    setFlying(true);
    setBoardOpen(true);
    await nextFrame();
    await nextFrame();
    const cx = from.left + from.width / 2;
    const cy = from.top + from.height / 2;
    const lift = { x: box.left + box.width / 2 - cx, y: box.top + box.height * 0.28 - cy, s: mode === "deck" ? 0.82 : 0.95 };
    const lifted = `translate(${lift.x}px, ${lift.y}px) rotate(400deg) scale(${lift.s})`;
    const up = fx.track(
      fly.animate(
        [
          { transform: "translate(0px, 0px) rotate(0deg) scale(1)" },
          { transform: `translate(${lift.x * 0.35}px, ${lift.y * 0.6 - 30}px) rotate(150deg) scale(1.1)`, offset: 0.45 },
          { transform: lifted },
        ],
        { duration: 480, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" },
      ),
    );
    if (!(await fx.done(up))) return;
    const target = pinRef.current;
    if (!target) {
      setFlying(false);
      land();
      fx.later(() => setStage("done"), 600);
      return;
    }
    const to = target.getBoundingClientRect();
    const scale = target.offsetWidth / from.width;
    const tx = to.left + to.width / 2 - cx;
    const ty = to.top + to.height / 2 - cy;
    const hit = fx.track(
      fly.animate(
        [
          { transform: lifted, easing: "cubic-bezier(.55,0,.85,.35)" },
          { transform: `translate(${tx}px, ${ty}px) rotate(700deg) scale(${scale * 1.3})`, offset: 0.78, easing: "cubic-bezier(.2,.9,.3,1.4)" },
          { transform: `translate(${tx}px, ${ty}px) rotate(712deg) scale(${scale})` },
        ],
        { duration: 470, fill: "forwards" },
      ),
    );
    if (!(await fx.done(hit))) return;
    land();
    setFlying(false);
    up.cancel();
    hit.cancel();
    sfx.land(muted);
    haptic(45, muted);
    addBurst(place ? "THWACK!" : "SNAP!", to.left + to.width / 2 - box.left, to.top + to.height / 2 - box.top, "yellow");
    const boardElement = boardRef.current;
    if (boardElement)
      fx.track(
        boardElement.animate(
          [{ transform: "translate(0,0)" }, { transform: "translate(4px,-3px)" }, { transform: "translate(-3px,2px)" }, { transform: "translate(0,0)" }],
          { duration: 260, easing: "ease-out" },
        ),
      );
    confetti(box.width, box.height);
    fx.later(() => setStage("done"), 1300);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage === "throw" || finished || submitting) return;
    if (mode === "deck" && step < 3) {
      const field = STEPS[step].field!;
      entry.finish(field);
      if (problems[field]) reject(field);
      else goStep(step + 1);
      return;
    }
    const missing = FIELDS.find((field) => problems[field]);
    if (missing) {
      FIELDS.forEach(entry.finish);
      reject(missing);
      return;
    }
    if (entry.locked || entry.waiting || !session.token) return;
    sfx.flick(muted);
    const outcome = await entry.submit();
    if (!fx.alive.current) return;
    if (outcome.outcome === "saved") void throwCard(outcome.result);
    else if (outcome.outcome === "failed") {
      bounceBack();
      flashMood("wince", 1100);
      haptic([30, 60, 30], muted);
      if (outcome.field) reject(outcome.field, undefined);
    } else if (outcome.outcome === "invalid" && outcome.field) reject(outcome.field);
  }

  // ----- Swipe to turn the card over (the tabs and arrow keys do the same). -----
  function onStagePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (mode !== "deck" || stage === "throw" || reducedMotion || (event.target as Element).closest("input, label, textarea")) return;
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, active: false };
  }
  function onStagePointerMove(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    gesture.dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.active && Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(dy) * 1.2) {
      gesture.active = true;
      stageRef.current?.setAttribute("data-dragging", "");
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* not capturable */
      }
    }
    if (gesture.active) {
      const atEdge = (side === 0 && gesture.dx > 0) || (side === 1 && gesture.dx < 0);
      const turn = Math.max(-70, Math.min(70, gesture.dx * (atEdge ? 0.08 : 0.35)));
      stageRef.current?.style.setProperty("--drag-turn", `${turn}deg`);
    }
  }
  function onStagePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    swipe.current = null;
    stageRef.current?.removeAttribute("data-dragging");
    stageRef.current?.style.removeProperty("--drag-turn");
    if (!gesture.active) return;
    swallowClick.current = true;
    if (gesture.dx < -48 && side === 0) flipTo(1);
    else if (gesture.dx > 48 && side === 1) flipTo(0);
  }
  /** A tap anywhere on the board turns it over, except on the things that do their own job when tapped. */
  function onBoardClick(event: MouseEvent<HTMLDivElement>) {
    if (stage === "throw" || boardOpen || cardOpen) return;
    const target = event.target as Element;
    if (target.closest("button, a, input, label, textarea, select, .go-form, .go-done, .cc-motion, .go-hand-slot")) return;
    flipTo(1 - side);
  }
  function onRootPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (mode !== "page" || reducedMotion || event.pointerType !== "mouse") return;
    const state = parallax.current;
    state.x = event.clientX;
    state.y = event.clientY;
    if (state.frame) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = 0;
      const root = rootRef.current;
      if (!root) return;
      root.style.setProperty("--px", ((state.x / window.innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--py", ((state.y / window.innerHeight) * 2 - 1).toFixed(3));
    });
  }

  // ----- Copy -----
  const gap = results.best - results.score;
  const bestNote = results.newBest
    ? null
    : results.best <= 0
      ? "Your best starts here."
      : gap > 0
        ? `${format(gap)} short of your best`
        : "Matched your best";
  const stats = [
    { key: "combo", label: "Best combo", value: results.bestCombo, display: format(results.bestCombo), suit: "♠", red: false },
    { key: "hits", label: "Hits", value: results.hits, display: format(results.hits), suit: "♥", red: true },
    { key: "accuracy", label: "Accuracy", value: results.accuracy, display: `${results.accuracy}%`, suit: "♣", red: false },
    { key: "wounded", label: "Wounds", value: results.wounded, display: format(results.wounded), suit: "♥", red: true },
    { key: "escaped", label: "Got away", value: results.escaped, display: format(results.escaped), suit: "♦", red: true },
    { key: "best", label: "Your best", value: results.best, display: format(results.best), suit: "♠", red: false },
  ] as const;

  const throwButton = (): Primary => {
    if (submitting) return { label: "Throwing…", tone: "locked", type: "button", disabled: true };
    if (session.status === "pending" || session.status === "idle") return { label: "Connecting…", tone: "locked", type: "submit", ariaDisabled: true };
    if (entry.waiting) return { label: `Retry in ${entry.secondsLeft}s`, tone: "locked", type: "button", disabled: true };
    if (suitsLeft > 0) return { label: `${suitsLeft} suit${suitsLeft > 1 ? "s" : ""} left`, tone: "locked", type: "submit", ariaDisabled: true };
    return { label: status.kind === "error" ? "Throw again" : "Throw the card", tone: "go", type: "submit" };
  };
  const playAgain: Primary = { label: "Play again", tone: "go", type: "button", onClick: onPlayAgain };
  const primary: Primary =
    stage === "throw"
      ? { label: "Throwing…", tone: "locked", type: "button", disabled: true }
      : finished || blocked
        ? playAgain
        : side !== 1
          ? {
              label: <>Sign the card <span aria-hidden="true">♥</span></>,
              tone: "next",
              type: "button",
              onClick: () => {
                flipTo(1);
                fx.later(() => primaryRef.current?.focus({ preventScroll: true }), 40);
              },
            }
          : step < 3
            ? { label: <>Next <span aria-hidden="true">{STEPS[step + 1].suit}</span></>, tone: "next", type: "submit" }
            : throwButton();
  const pageThrow = throwButton();
  const formId = `${ids}-form`;
  const titleId = `${ids}-title`;
  const lockedHint = `${ids}-locked`;

  // Keyed by type: a button that turns into the form's submit button mid-click would submit the empty form.
  const button = (spec: Primary, className: string, ref?: typeof primaryRef) => (
    <button
      key={`${className}-${spec.type}`}
      ref={ref}
      className={`go-btn ${className}`}
      data-tone={spec.tone}
      type={spec.type}
      form={spec.type === "submit" ? formId : undefined}
      onClick={spec.onClick}
      disabled={spec.disabled}
      aria-disabled={spec.ariaDisabled || undefined}
      aria-describedby={spec.ariaDisabled && suitsLeft > 0 ? lockedHint : undefined}
    >
      {spec.tone === "go" && <span className="go-btn-play" aria-hidden="true" />}
      <span>{spec.label}</span>
    </button>
  );

  const stillCard = (
    <CallingCard art={cardArt} seal={cardSeal} name={values.playerName} college={values.college} signed sealed stamped ready state="sealed" still />
  );

  // ----- Panels -----
  const scorePanel = (
    <div className="go-panel-body go-score-body">
      <header className="go-panel-head">
        <h3 className="go-cap" id={`${ids}-h-score`}>
          The hand
        </h3>
        <p className="go-panel-note">Tap a card for a remark</p>
      </header>
      <StatHand
        stats={[...stats]}
        onFlip={() => {
          sfx.flick(muted);
          haptic(8, muted);
        }}
      />
    </div>
  );

  const alert =
    session.status === "failed" ? (
      <p className="go-alert" data-tone="locked" role="alert">
        <b>Score can't be submitted.</b> The scoreboard didn't answer when this run started. Play again to try.
      </p>
    ) : status.kind === "error" || status.kind === "locked" ? (
      <p className="go-alert" data-tone={status.kind === "locked" ? "locked" : "error"} role="alert">
        <b>{status.kind === "locked" ? "Card can't be thrown." : "The card bounced back."}</b> {status.message}
      </p>
    ) : null;

  const signPanel = (
    <div className="go-panel-body go-sign-body">
      <header className="go-panel-head">
        <h3 className="go-cap" id={`${ids}-h-sign`}>
          {finished ? "Card thrown" : "Seal the calling card"}
        </h3>
      </header>
      <div className="go-sign">
        <div className="go-sign-grid" data-step={step} data-finished={finished || undefined}>
          <div className="go-card-slot">
            <CallingCard
              ref={cardRef}
              art={cardArt}
              seal={cardSeal}
              name={values.playerName}
              college={values.college}
              signed={signed}
              sealed={sealed}
              stamped={stamped}
              ready={ready}
              state={submitting ? "submitting" : finished ? "sealed" : "idle"}
              onSlot={finished || stage === "throw" || blocked ? undefined : (index) => goStep(index)}
            />
          </div>
          {finished && savedResult ? (
            <div className="go-done" role="status">
              <p className="go-done-title">
                <Burst word={rank ? `#${rank}` : "FILED"} tone={rank ? "green" : "yellow"} className="go-done-burst" />
                <span>{rank ? `You're #${rank} on the leaderboard!` : "Score saved!"}</span>
              </p>
              <p className="go-done-who">
                {savedResult.isPersonalBest && <b className="go-done-best">Personal best · </b>}
                Filed for <b>{savedResult.playerName}</b> · {savedResult.college}
              </p>
              {rank && <p className="go-done-who">Remember your PIN. You'll need it, and your college ID, to claim a prize.</p>}
              {cardId && (
                <button
                  type="button"
                  className="go-btn go-btn-small go-card-btn"
                  data-tone="next"
                  onClick={(event) => openCard(cardId, event.currentTarget)}
                >
                  <span>
                    View / share card <span aria-hidden="true">♠</span>
                  </span>
                </button>
              )}
              <button type="button" className="go-link" onClick={openBoard}>
                See the leaderboard <span aria-hidden="true">♣</span>
              </button>
            </div>
          ) : (
            <form id={formId} className="go-form" data-step={step} noValidate onSubmit={onSubmit} aria-labelledby={`${ids}-h-sign`}>
              {mode === "deck" && (
                <nav className="go-steps" aria-label="Calling card steps">
                  <ol>
                    {STEPS.map((meta, i) => {
                      const done = i < 3 ? stamps[i] : ready;
                      return (
                        <li key={meta.label} data-on={done || undefined}>
                          <button
                            type="button"
                            className="go-step"
                            data-current={step === i || undefined}
                            data-on={done || undefined}
                            data-red={meta.red || undefined}
                            aria-current={step === i ? "step" : undefined}
                            aria-label={`${meta.label}${i < 3 ? (done ? `, ${DONE_WORD[i]}` : ", not done") : ""}`}
                            disabled={entry.locked || submitting || stage === "throw"}
                            onClick={() => goStep(i)}
                          >
                            {meta.suit}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  <p className="go-steps-count" aria-hidden="true">
                    <b>{step + 1}</b>/4<span> · {STEPS[step].field ? STEPS[step].label.replace("Secret ", "") : "Throw"}</span>
                  </p>
                </nav>
              )}
              <fieldset disabled={entry.locked || submitting || stage === "throw"}>
                <legend className="go-sr">Your details</legend>
                {FIELDS.map((field, i) => {
                  const meta = STEPS[i];
                  const id = `${ids}-${field}`;
                  const pin = field === "pin";
                  return (
                    <div
                      key={field}
                      className="go-field"
                      data-field={field}
                      data-current={step === i || undefined}
                      data-invalid={shown[field] ? "" : undefined}
                      data-on={stamps[i] || undefined}
                    >
                      <label htmlFor={id}>
                        <span className="go-suit" data-red={meta.red || undefined} aria-hidden="true">
                          {meta.suit}
                        </span>
                        {meta.label}
                      </label>
                      <div className="go-input">
                        {pin && (
                          <span className="go-prefix" aria-hidden="true">
                            No.
                          </span>
                        )}
                        <input
                          ref={(element) => {
                            inputs.current[field] = element;
                          }}
                          id={id}
                          name={field}
                          type="text"
                          inputMode={pin ? "numeric" : "text"}
                          autoComplete={pin ? "off" : field === "playerName" ? "name" : "organization"}
                          autoCapitalize={pin ? "off" : "words"}
                          enterKeyHint={mode === "deck" && i < 2 ? "next" : "go"}
                          spellCheck={false}
                          maxLength={pin ? LIMITS.pin : field === "playerName" ? LIMITS.playerName : LIMITS.college}
                          placeholder={pin ? "Make up 4 digits" : field === "playerName" ? "Your name" : "Your college"}
                          value={values[field]}
                          onChange={(event) => entry.setValue(field, pin ? event.target.value.replace(/\D/g, "") : event.target.value)}
                          onFocus={() => {
                            setFocused(field);
                            if (mode === "deck" && step !== i) setStep(i);
                          }}
                          onBlur={() => {
                            setFocused((current) => (current === field ? null : current));
                            entry.finish(field);
                            if (values[field].trim() && problems[field]) {
                              jolt();
                              flashMood("wince", 900);
                            }
                          }}
                          aria-invalid={!!shown[field]}
                          aria-describedby={`${id}-msg${pin ? ` ${ids}-privacy` : ""}`}
                          required
                        />
                        <span className="go-input-suit" data-red={meta.red || undefined} aria-hidden="true">
                          {meta.suit}
                        </span>
                      </div>
                      <p className="go-msg" id={`${id}-msg`} data-error={shown[field] ? "" : undefined}>
                        {shown[field] ? (
                          <>
                            <b aria-hidden="true">!</b> {shown[field]}
                          </>
                        ) : (
                          meta.hint
                        )}
                      </p>
                    </div>
                  );
                })}
                <div className="go-review" data-current={step === 3 || undefined}>
                  <p className="go-review-title" id={lockedHint}>
                    {suitsLeft ? `${suitsLeft} suit${suitsLeft > 1 ? "s" : ""} left. Tap a suit above to fix it.` : "All suits stamped. Throw it!"}
                  </p>
                  <ul className="go-summary">
                    {FIELDS.map((field, i) => (
                      <li key={field} data-on={stamps[i] || undefined}>
                        <span className="go-suit" data-red={STEPS[i].red || undefined} aria-hidden="true">
                          {STEPS[i].suit}
                        </span>
                        <span className="go-summary-text">
                          {field === "pin"
                            ? sealed
                              ? "PIN sealed"
                              : "PIN missing"
                            : values[field].trim() || (field === "playerName" ? "No name yet" : "No college yet")}
                        </span>
                        <em>{stamps[i] ? "✓" : "!"}</em>
                      </li>
                    ))}
                  </ul>
                </div>
              </fieldset>
              <p className="go-privacy" id={`${ids}-privacy`}>
                <span aria-hidden="true">♦</span>
                {PRIVACY}
              </p>
              {alert}
              {mode === "page" && !blocked && button(pageThrow, "go-throw")}
            </form>
          )}
        </div>
      </div>
    </div>
  );

  const bodies = { score: scorePanel, sign: signPanel };

  return (
    <div
      ref={rootRef}
      className="go"
      data-mode={mode}
      data-fit={fit}
      data-stage={stage}
      data-reduced={reducedMotion || undefined}
      data-hidden={fx.hidden || undefined}
      data-finished={finished || undefined}
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-autofocus
      onKeyDownCapture={(event) => {
        if (stage !== "impact") return;
        event.preventDefault();
        event.stopPropagation();
        setStage("play");
      }}
      onPointerDownCapture={() => {
        swallowClick.current = stage === "impact";
        if (stage === "impact") setStage("play");
      }}
      onClickCapture={(event) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
      onPointerMove={onRootPointerMove}
    >
      <span className="go-backdrop" aria-hidden="true" />
      <span className="go-halftone" aria-hidden="true" />

      <div className="go-main" ref={mainRef}>
        <header className="go-strip go-anim">
          <div className="go-head">
            <div className="go-title">
              <Burst tone="yellow" className="go-title-burst go-anim" />
              <h2 id={titleId} className="go-anim">
                Run over
              </h2>
            </div>
            <p className="go-wave">
              Wave {results.wave} · {outOf}
            </p>
          </div>
          <div className="go-final">
            <span className="go-label">Final score</span>
            <SlotScore value={results.score} />
            <p className="go-best">
              {results.newBest ? (
                <span className="go-newbest go-anim">
                  <Burst tone="red" />
                  <b>New best!</b>
                </span>
              ) : (
                bestNote
              )}
            </p>
          </div>
          <button type="button" className="go-sound" aria-pressed={!muted} onClick={onToggleMute} aria-label={muted ? "Turn sound on" : "Turn sound off"}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              {muted ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />}
            </svg>
          </button>
        </header>

        <div className="go-tabs-row">
          <button type="button" className="go-turn" onClick={() => flipTo(1 - side)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12a8 8 0 0 1 13.7-5.6L20 9" />
              <path d="M20 4v5h-5" />
              <path d="M20 12a8 8 0 0 1-13.7 5.6L4 15" />
              <path d="M4 20v-5h5" />
            </svg>
            <span>{side ? "Tap card to flip back" : "Tap card to sign"}</span>
            <span className="go-turn-suit" data-red={side ? undefined : ""} aria-hidden="true">
              {side ? "♠" : "♥"}
            </span>
          </button>
          <button ref={boardButtonRef} type="button" className="go-board-btn" onClick={openBoard} aria-haspopup="dialog">
            <span className="go-tab-suit" aria-hidden="true">
              ♣
            </span>
            <span>Leaderboard</span>
          </button>
        </div>

        <div
          className="go-stage go-anim"
          ref={stageRef}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerEnd}
          onPointerCancel={onStagePointerEnd}
        >
          <div className="go-flip" data-side={FACES[side].key} onClick={onBoardClick}>
            {FACES.map((face, i) => (
              <section
                key={face.key}
                ref={(element) => {
                  faceRefs.current[i] = element;
                }}
                id={`${ids}-face-${face.key}`}
                className="go-face"
                data-face={face.key}
                data-shown={side === i || undefined}
                aria-label={face.key === "score" ? "Your hand" : "Sign the calling card"}
              >
                <span className="go-face-art" aria-hidden="true" />
                {face.key === "sign" && (
                  <div className="go-face-jester">
                    <Jester mood={mood} />
                  </div>
                )}
                {bodies[face.key]}
              </section>
            ))}
          </div>
        </div>

        <footer className="go-bar">
          {mode === "deck" ? (
            <>
              {button(primary, "go-primary", primaryRef)}
              {primary !== playAgain && (
                <button type="button" className="go-mini" onClick={onPlayAgain}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 12a7 7 0 1 1-2.1-5" />
                    <path d="M19 4v4h-4" />
                  </svg>
                  <span>Play again</span>
                </button>
              )}
              <button type="button" className="go-mini" onClick={onExit} aria-label="Exit to ENVI">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
                <span>Exit</span>
              </button>
            </>
          ) : (
            <>
              {side === 0 && !finished && !blocked ? (
                button({ label: <>Sign the card <span aria-hidden="true">♥</span></>, tone: "next", type: "button", onClick: () => flipTo(1) }, "go-turn")
              ) : (
                <p className="go-bar-note">{finished ? "Your card is on the board." : "Seal all four suits to throw your card."}</p>
              )}
              {button({ ...playAgain, tone: finished || blocked ? "go" : "ghost" }, "go-again")}
              <button type="button" className="go-btn go-exit" data-tone="ghost" onClick={onExit}>
                <span>Exit to ENVI</span>
              </button>
            </>
          )}
        </footer>
      </div>

      {boardOpen && (
        <LeaderboardModal
          boardRef={boardRef}
          closeRef={boardCloseRef}
          onClose={closeBoard}
          closeDisabled={stage === "throw"}
          refreshKey={boardVersion}
          pin={pin}
          pinRef={pinRef}
          pinCard={stillCard}
          reveal={reveal}
          onOpenCard={CARDS_ENABLED ? openCard : undefined}
          covered={cardOpen}
        />
      )}

      {shownCard && (
        <Suspense fallback={null}>
          <CardModal cardId={shownCard} onClose={closeCard} closeRef={cardCloseRef} />
        </Suspense>
      )}

      <div className="go-fx" aria-hidden="true">
        <div className="go-fly" ref={flyRef} data-on={flying || undefined}>
          {flying && stillCard}
        </div>
        {bursts.map((item) => (
          <Burst key={item.id} word={item.word} tone={item.tone} className="go-fx-burst" style={{ left: item.x, top: item.y }} />
        ))}
        <div className="go-confetti-layer" ref={confettiRef} />
      </div>
      <p className="go-sr" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
