import * as THREE from "three";
import { POSE, WEAPONS } from "./config";
import { clamp01, damp, type Game } from "./state";
import { GUN_GRIP } from "./world";

/**
 * "Joker's Last Laugh": one authoritative loop owns gameplay, animation and rendering. React only receives
 * HUD snapshots when a value changes, plus short-lived feedback events (bursts, popups, quips).
 *
 * Gameplay runs on `clock` (frozen while paused); visual animation runs on `vt`, which also stops while
 * paused, so nothing jumps on resume. Every blend is frame-rate independent (exponential damping by dt).
 */

/** The title-screen arm pose (shoulder joint, radians): the gun raised out to his side, clear of his face. */
const TITLE_ARM = { yaw: 1.3, pitch: 0.45, roll: -0.6 };
/** Which way his chest faces there. */
const TITLE_TURN = 3.42;

/** How far behind his mark he still is while he slides into cover. */
export const slideBack = (g: Game) => {
  const t = clamp01((g.clock - g.jokerAnim.coverT) / POSE.slide.time);
  return POSE.slide.back * (1 - t) * (1 - t);
};

/** Poses the Joker's seven joints from the state of the round. */
export function createJokerAnimator(g: Game) {
  const tmp = new THREE.Vector3();
  /** Where his chest faces, before it makes up for his hips turning. */
  let chest = 0;
  /** How high he holds his gun arm, before recoil. */
  let armPitch = TITLE_ARM.pitch;
  /** Recoil envelope: a sharp 25 ms kick, then an exponential settle as long as the gun's (no delay on the next shot). */
  const recoil = (since: number, time: number) => (since < 0 ? 0 : since < 25 ? since / 25 : Math.exp(-(since - 25) / time));
  const animateJoker = (dt: number, pace: number) => {
    const j = g.world.joker;
    // Ambient sway runs on the round's own clock in play, so every round sways alike.
    const s = (g.phase === "title" ? g.vt : g.clock) / 1000;
    const still = g.options.reducedMotion;
    const k = dt / 1000;
    // The upper body takes about a third of the turn towards the aim point; the arm takes the rest.
    j.root.updateWorldMatrix(true, false);
    const local = j.root.worldToLocal(tmp.copy(g.aimPoint)).sub(j.torso.position);
    const yawTarget = Math.atan2(-local.x, -local.z) + g.twist;
    const titleTurn = g.phase === "title";
    const turn = g.jokerAnim.final ? 0.9 : titleTurn ? TITLE_TURN : THREE.MathUtils.clamp(yawTarget * 0.35, -0.55, 0.55);
    chest = titleTurn && still ? turn : damp(chest, turn, g.jokerAnim.final || titleTurn ? 3.2 : 9, k);
    // His hips turn into a run; his chest stays on the target.
    j.torso.rotation.y = chest - g.twist;
    j.shoulder.rotation.order = "YXZ";
    j.shoulder.updateWorldMatrix(true, false);
    const arm = j.torso.worldToLocal(tmp.copy(g.aimPoint)).sub(j.shoulder.position);
    const yaw = Math.atan2(-arm.x, -arm.z);
    const pitch = Math.atan2(arm.y, Math.hypot(arm.x, arm.z));
    const since = g.clock - g.jokerAnim.shootT;
    const { kick } = WEAPONS[g.jokerAnim.gun];
    const r = g.phase === "playing" ? recoil(since, kick.time) : 0;
    const aiming = g.phase === "playing" || g.phase === "paused";
    const resting = !aiming || !!g.jokerAnim.final || g.runAt >= 0 || g.duck > 0.45 || !!g.arsenal.reloadAt;
    // On the title screen he shows the gun off instead of letting the arm hang behind the crate.
    const show = titleTurn && !g.jokerAnim.final;
    j.shoulder.rotation.y = damp(j.shoulder.rotation.y, show ? TITLE_ARM.yaw : resting ? 0.2 : yaw, resting ? 5 : 22, k);
    const loading = g.arsenal.reloadAt ? Math.sin((Math.PI * (g.arsenal.reloadAt - g.clock)) / g.arsenal.spec.reload) : 0;
    const restPitch = g.arsenal.reloadAt ? -0.2 + loading * (g.weapon === "shotgun" ? -0.7 : 0.98) : -1.1;
    j.shoulder.rotation.z = show ? TITLE_ARM.roll : loading * (g.weapon === "burst" ? 1.1 : -0.5);
    armPitch = damp(armPitch, show ? TITLE_ARM.pitch : resting ? restPitch : pitch, resting ? 5 : 22, k);
    j.shoulder.rotation.x = armPitch + kick.flip * 0.35 * r;
    // Recoil is layered on top of the aim so it never fights the damping.
    for (const held of [j.gun, j.shotgun, j.burst, j.sniper, j.launcher]) {
      // The gun tips up about the grip, so it stays in his hand.
      const flip = kick.flip * r;
      const { y, z } = GUN_GRIP;
      held.position.y = y - (y * Math.cos(flip) - z * Math.sin(flip));
      held.position.z = z - (y * Math.sin(flip) + z * Math.cos(flip)) + kick.slide * r;
      held.rotation.x = flip;
    }
    // Toy flag pops out of the barrel on every shot.
    j.flag.visible = g.phase === "playing" && g.weapon === "pistol" && g.jokerAnim.gun === "pistol" && since > 0 && since < 420;
    if (j.flag.visible) j.flag.scale.setScalar(Math.max(0.001, Math.sin(clamp01(since / 420) * Math.PI) * 1.1));
    const sinceCheer = g.clock - g.jokerAnim.cheerT,
      sinceSulk = g.clock - g.jokerAnim.sulkT;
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
    if (g.jokerAnim.final) {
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
    j.leftArm.rotation.x = damp(j.leftArm.rotation.x, leftReach + pace * g.gait.swing * 0.7, 8, k);
    j.head.rotation.x = damp(j.head.rotation.x, headTilt - 0.05 * r, 10, k);
    j.head.rotation.y = damp(j.head.rotation.y, headTurn, 4, k);
    j.head.rotation.z = still ? 0 : Math.sin(s * 1.3) * 0.05;
    const { shove } = g.jokerAnim;
    shove.back = damp(shove.back, 0, POSE.shoveRate, k);
    shove.side = damp(shove.side, 0, POSE.shoveRate, k);
    // He leans into a start and back out of a stop: towards the speed he has just gained.
    const sin = Math.sin(j.root.rotation.y),
      cos = Math.cos(j.root.rotation.y);
    const gainX = still ? 0 : (g.vx - g.drift) * POSE.lean + shove.side,
      gainZ = still ? 0 : (g.vz - g.driftZ) * POSE.lean + shove.back;
    const leanAcross = gainX * cos - gainZ * sin,
      leanAlong = gainX * sin + gainZ * cos;
    const slide = still ? 0 : slideBack(g);
    const ready = still ? 0 : Math.sin(clamp01((g.clock - g.jokerAnim.readyT) / POSE.ready.time) * Math.PI) * POSE.ready.dip;
    const peek = g.hiding && aiming ? g.peek * POSE.peekLean : 0;
    // Breathing and a slow shift of weight from one leg to the other.
    j.torso.position.set(still ? 0 : Math.sin(s * 0.55) * 0.03, 1.1 + bob - g.duck * 0.9 - ready - (still ? 0 : g.gait.dip), kick.body * r + slide);
    j.torso.scale.set(1, still ? 1 : 1 + Math.sin(s * 2.1) * 0.01, 1);
    j.torso.rotation.z = damp(j.torso.rotation.z, (still ? 0 : Math.sin(s * 0.55) * -0.025) - leanAcross - peek, 14, k);
    j.torso.rotation.x = damp(j.torso.rotation.x, lean - (still ? 0 : pace * 0.16) - g.duck * 0.62 + leanAlong - ready + (slide / POSE.slide.back) * POSE.slide.lean + kick.body * 1.3 * r, 14, k);
    // Coat tails swing gently and kick back towards the camera on each shot (harder for the shotgun).
    const tailTarget = still ? 0 : pace * 0.6 - 2.4 * kick.body * r + Math.sin(s * 1.7) * 0.03;
    j.tails.rotation.x = damp(j.tails.rotation.x, tailTarget, 12, k);
  };
  /** Every round starts from the title pose, so the swing into play (and where the first shots leave from) is the same. */
  const reset = () => {
    const j = g.world.joker;
    for (const joint of [j.torso, j.head, j.shoulder, j.leftArm, j.tails]) joint.rotation.set(0, 0, 0);
    armPitch = TITLE_ARM.pitch;
    j.shoulder.rotation.set(TITLE_ARM.pitch, TITLE_ARM.yaw, TITLE_ARM.roll, "YXZ");
    chest = j.torso.rotation.y = TITLE_TURN;
    // Leans and tilts are measured against his hips, however far his chest has turned.
    j.torso.rotation.order = "ZXY";
    j.torso.position.set(0, 1.1, 0);
  };
  return { animate: animateJoker, reset };
}
