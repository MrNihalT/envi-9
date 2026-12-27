import * as THREE from "three";
import { CAST, FALLS, FLOOR, GAITS, GAME_CONFIG as C, OFFICER, POSE, ROLES, type EnemyKind } from "./config";
import { stepGait } from "./gait";
import type { Projectiles } from "./projectiles";
import { clamp01, damp, isFlank, type Enemy, type Game } from "./state";

/** Who walks on, where they stand, and when they shoot. */
export function createEnemies(g: Game, projectiles: Projectiles) {
  // Falling, a body twists about its own length first and then goes over.
  for (const e of g.enemies) e.rig.body.rotation.order = "ZXY";
  // All arrivals follow the same passable corridor from a side alley.
  function arrive(e: Enemy) {
    const side = e.lane || (e.cycle % 2 ? -1 : 1);
    e.state = "enter";
    e.born = g.clock;
    e.rig.root.position.set(side * (g.street.width + 3.85), 0, g.z + C.alleyZ);
    e.rig.root.rotation.y = (-side * Math.PI) / 2;
    e.rig.root.visible = true;
    e.rig.alert.visible = false;
    e.rig.body.rotation.set(0, 0, 0);
    e.rig.spine.rotation.x = 0;
    e.rig.flash[0].opacity = 0;
  }
  function enter() {
    const w = g.encounter;
    if (g.clock < g.nextSpawn || !g.toCome.length) return;
    const group = g.enemies.filter((e) => e.state !== "hidden");
    if (group.length >= w.active) return;
    const idle = (kind: EnemyKind) => g.enemies.find((enemy) => enemy.rig.kind === kind && enemy.state === "hidden");
    // If the next in line has no figure free, whoever is behind him goes first.
    const place = g.toCome.findIndex(idle);
    if (place < 0) return;
    const [kind] = g.toCome.splice(place, 1);
    const e = idle(kind)!;
    const slots = g.spawned % 2 ? [1, -1, 0, 2, -2] : [-1, 1, 0, -2, 2];
    const free = slots.filter((n) => !group.some((a) => a.lane === n));
    e.lane = free.find((n) => g.postIntact(n)) ?? free[0];
    e.previous = e.lane;
    e.path.length = 0;
    e.hp = CAST[kind].hp;
    e.wounds.leg = false;
    e.stunUntil = 0;
    e.rig.body.position.set(0, 0, 0);
    e.shove.back = e.shove.side = 0;
    e.rig.spine.rotation.set(0, 0, 0);
    e.rig.head.rotation.y = 0;
    for (const arm of [e.rig.armL, e.rig.armR]) if (arm) arm.rotation.x = arm.rotation.z = 0;
    e.flash = 0;
    e.cycle = e.stayed = 0;
    e.rounds = 0;
    e.until = 0;
    arrive(e);
    if (g.shoots(e)) {
      if (!g.postIntact(e.lane)) rotatePost(e);
      else {
        // Scouts, and anyone who finds the rear full, go straight to a flank by the usual route.
        const flank = isFlank(e.lane) ? e.lane : kind === "scout" ? [2, -2].find((n) => free.includes(n) && g.postIntact(n)) : 0;
        if (flank) {
          e.lane = Math.sign(flank);
          takePost(e, flank);
        }
      }
    }
    g.spawned++;
    g.nextSpawn = g.clock + w.spawn;
    g.play(kind === "elite" ? "siren" : "emerge");
    if (kind === "elite") g.quip("Captain on the street!");
  }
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
    const hideX = centre + (centre - g.world.joker.root.position.x) * (back / depth - 1);
    return { hideX, opening, back: g.z + back, front: g.z + front };
  }

  // Reserve a new post before moving. Prefer a clear angle across the player's
  // lane, separated from the other officers' fire. Avoid returning to the
  // last post unless the squad has left no alternative.
  function rotatePost(e: Enemy) {
    const role = ROLES[e.rig.kind];
    const squad = g.enemies.filter((a) => a !== e && a.state !== "hidden" && a.state !== "hit");
    const player = g.world.joker.root.position;
    const angle = (post: number, cycle: number) => {
      const p = postPosition(post, cycle);
      return Math.atan2(p.opening - player.x, g.z - p.front);
    };
    let best = -Infinity,
      destination = e.lane;
    for (const post of [-2, 2, -1, 1, 0]) {
      if (post === e.lane || !g.postIntact(post) || squad.some((a) => a.lane === post)) continue;
      const bearing = angle(post, e.cycle);
      const separation = squad.reduce((gap, a) => Math.min(gap, Math.abs(bearing - angle(a.lane, a.cycle))), Math.PI);
      const change = Math.abs(bearing - angle(e.lane, e.cycle - 1));
      const spot = postPosition(post, e.cycle);
      const sight = g.obstacle(new THREE.Vector3(spot.opening, 1.8, spot.front), new THREE.Vector3(player.x, 1.8, g.z));
      const taste =
        (isFlank(post) ? role.flank : 0) + (post === g.lane ? role.facing : 0) + (post === 0 ? role.centre : 0);
      const score = separation + change + taste - (sight ? 4 : 0) - (post === e.previous ? 1.2 : 0);
      if (score > best) {
        best = score;
        destination = post;
      }
    }
    takePost(e, destination);
  }
  /** Reserves a post and sets out for it along waypoints that keep clear of the others. */
  function takePost(e: Enemy, destination: number) {
    const old = e.lane;
    e.previous = old;
    e.lane = destination;
    e.rounds = e.stayed = 0;
    e.rig.alert.visible = false;
    e.path.length = 0;
    // A post can collapse mid-route. Rebuild from the officer's actual position.
    const p = e.rig.root.position;
    if (destination === old && g.postIntact(old)) {
      e.state = "recover";
      e.until = g.clock + g.encounter.recover;
      return;
    }
    // No free cover left. Finish the approach in the open and try again after firing.
    const exposed = destination === old;
    const alreadyThere = exposed && e.state !== "enter" && e.state !== "relocate";
    e.state = exposed ? "exposed" : "relocate";
    if (alreadyThere) return;
    if (p.z > g.z + C.alleyZ) {
      const gap = rearGap(p.x || old || 1);
      e.path.push([gap, p.z], [gap, g.z + C.alleyZ]);
    }
    if (isFlank(destination)) {
      e.path.push([rearGap(destination), g.z + C.alleyZ], [rearGap(destination), postPosition(destination, e.cycle).back]);
    } else if (exposed) {
      e.path.push([postPosition(destination, e.cycle).opening, g.z + C.alleyZ]);
    }
  }

  /** A captain sends one officer from the rear to a flank the Joker has left open. */
  function command(captain: Enemy) {
    const post = [2, -2]
      .sort((a, b) => Math.sign(b) * g.lane - Math.sign(a) * g.lane)
      .find((n) => g.postIntact(n) && !g.enemies.some((a) => a.lane === n && a.state !== "hidden" && a.state !== "hit"));
    const officer = g.enemies.find(
      (a) => a !== captain && g.shoots(a) && !isFlank(a.lane) && a.stunUntil <= g.clock && ["recover", "peek", "track"].includes(a.state),
    );
    if (!post || !officer) return;
    takePost(officer, post);
    g.nextOrder = g.clock + ROLES[captain.rig.kind].orders!;
    g.popup(captain.rig.head.getWorldPosition(new THREE.Vector3()), "FLANK HIM!");
    g.play("radio");
  }

  /** Raises "!" if an attack token is free and the last attack didn't start a moment ago. */
  function attack(e: Enemy) {
    const token = g.tokens.findIndex((freeAt) => g.clock >= freeAt);
    if (token < 0 || g.clock < g.lastAttack + C.attackSpacing) return;
    e.state = "warn";
    e.until = g.clock + (g.encounter.warn + (isFlank(e.lane) ? C.flankWarning : 0)) * OFFICER.reaction;
    e.rounds = CAST[e.rig.kind].shots;
    // The token comes back once his last shot is away and the gap has passed.
    g.tokens[token] = e.until + (e.rounds - 1) * C.burstGap + g.encounter.gap;
    g.lastAttack = g.clock;
    g.play("warning");
  }

  function updateEnemy(e: Enemy, dt: number) {
    if (e.state === "hidden") return;
    const r = e.rig,
      kind = r.kind,
      type = CAST[kind],
      role = ROLES[kind],
      w = g.encounter;
    const k = dt / 1000,
      s = (g.clock - e.born) * 0.001 * type.speed;
    const p = r.root.position;
    const { hideX, opening, back, front } = postPosition(e.lane, e.cycle);
    let walking = false,
      vx = 0,
      vz = 0;
    let heading = Math.atan2(g.x - p.x, g.z - p.z);
    // Axis-aligned waypoints keep the rig clear of the whole locker, even on long frames.
    const walkTo = (tx: number, tz: number, rate = 5) => {
      const dx = tx - p.x,
        dz = tz - p.z;
      const distance = Math.hypot(dx, dz);
      const step = k * rate * (0.6 + 0.4 * type.speed) * (e.wounds.leg ? 0.45 : 1);
      if (distance <= step) {
        vx = dx / k;
        vz = dz / k;
        p.x = tx;
        p.z = tz;
        return true;
      }
      walking = true;
      if (e.state !== "withdraw") heading = Math.atan2(dx, dz);
      vx = (dx * step) / distance / k;
      vz = (dz * step) / distance / k;
      p.x += vx * k;
      p.z += vz * k;
      return false;
    };
    /** How long this one stands in the open. */
    const exposed = (ms: number) => (ms / type.speed) * (type.shots ? OFFICER.reaction : 1);
    const withdraw = () => {
      if (type.shots && !g.postIntact(e.lane)) rotatePost(e);
      else e.state = "withdraw";
      e.rounds = 0;
      if (type.shots) g.play("radio");
    };
    // A fresh wound stuns them: no walking and no shooting until it wears off. Then they carry on along the same
    // route, limping, and officers take their usual turn in the attack queue.
    const stunned = e.stunUntil > g.clock && e.state !== "hit";
    if (!stunned) switch (e.state) {
      case "enter":
        if (walkTo(hideX, back, 6.8)) {
          e.state = "recover";
          e.until = g.clock + (type.shots ? 340 : 95);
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
            e.until = g.clock + exposed(w.exposure);
          }
        } else if (walkTo(hideX, back, C.rotationSpeed)) {
          e.state = "recover";
          e.until = g.clock + w.recover * 0.55;
        }
        break;
      }
      case "recover":
        walkTo(hideX, back, 3);
        if (g.clock >= e.until) e.state = "peek";
        break;
      case "peek":
        if (p.x !== opening) walkTo(opening, back);
        else if (walkTo(opening, front)) {
          e.state = "track";
          e.until = g.clock + exposed(w.exposure);
        }
        break;
      case "track":
        if (role.orders && g.clock >= g.nextOrder) command(e);
        // Nobody hides from a heavy for long: he opens up early on a Joker behind cover, but never below the floor.
        if (g.clock >= e.until - (role.suppresses && g.covered ? exposed(Math.max(0, w.exposure - FLOOR.exposure)) : 0)) {
          if (!type.shots) withdraw();
          else attack(e);
        }
        break;
      case "warn":
      case "salvo":
        if (g.clock >= e.until) {
          projectiles.launch(e);
          if (--e.rounds) {
            e.state = "salvo";
            e.until = g.clock + C.burstGap;
          } else if (e.stayed < role.stays && g.postIntact(e.lane)) {
            // Heavies and shields hold their ground for another attack.
            e.stayed++;
            e.state = "track";
            e.until = g.clock + exposed(w.exposure);
          } else withdraw();
        }
        break;
      case "withdraw":
        if (p.z !== back) walkTo(opening, back, 6);
        else if (walkTo(hideX, back, 6)) {
          e.cycle++;
          if (type.shots) rotatePost(e);
          else if (e.cycle % 2 === 0) {
            g.escaped++;
            g.combo = 0;
            e.state = "flee";
          } else {
            e.state = "recover";
            e.until = g.clock + w.recover;
          }
        }
        break;
      case "flee":
        if (walkTo((e.lane || 1) * (g.street.width + 3.85), back, 7)) arrive(e);
        break;
      case "hit":
        if (g.clock >= e.until) {
          r.root.visible = false;
          e.state = "hidden";
          return;
        }
        break;
    }
    const warning = e.state === "warn" || e.state === "salvo";
    r.alert.visible = warning;
    r.alert.scale.setScalar(g.options.reducedMotion ? 0.65 : 0.64 + Math.sin(g.clock * 0.022) * 0.085);
    const retreat = e.state === "recover" || e.state === "withdraw";
    const height = kind === "elite" ? 1.16 : kind === "sneaky" ? 0.91 : kind === "heavy" ? 1.06 : 1;
    r.root.scale.setScalar(height);
    r.root.rotation.y = damp(r.root.rotation.y, heading, 13, k);
    if (e.state === "hit") {
      const { tilt, back: over, twist, slide } = FALLS[e.fall.kind];
      r.body.rotation.set(
        damp(r.body.rotation.x, over, 12, k),
        damp(r.body.rotation.y, twist * e.fall.side, 12, k),
        damp(r.body.rotation.z, tilt * e.fall.side, 12, k),
      );
      r.body.position.z = damp(r.body.position.z, -slide, 12, k);
    }
    const kneeling = stunned && e.wounds.leg;
    // Legs: a kneel while the leg wound stuns them, otherwise a stride that follows the ground they cover.
    const still = g.options.reducedMotion;
    const hips = g.legs(r.root);
    const limping = e.wounds.leg && walking;
    let dip = 0;
    if (kneeling) {
      hips[0].rotation.set(0.95, 0, 0);
      hips[1].rotation.set(-0.95, 0, 0);
      e.gait.weight = hips[0].userData.lift = hips[1].userData.lift = 0;
    } else {
      const sin = Math.sin(r.root.rotation.y),
        cos = Math.cos(r.root.rotation.y);
      const landed = stepGait(e.gait, hips, e.wounds.leg ? GAITS.limp : GAITS.officer, vx * sin + vz * cos, vx * cos - vz * sin, height, k);
      if (landed) g.play("patter");
      // The hips sink as the legs spread, and further each time weight lands on the wounded leg.
      if (!still) dip = e.gait.dip + (limping ? Math.max(0, e.gait.swing) * 0.15 : 0);
    }
    if (e.wounds.leg) dip += 0.05;
    for (const hip of hips) hip.position.y = hip.userData.y + hip.userData.lift - dip;
    r.spine.position.y = 1 - dip;
    // Down on one knee the whole body drops, and what can be hit drops with it.
    r.body.position.y = damp(r.body.position.y, kneeling ? -0.44 : e.state === "hit" ? 0.16 : 0, kneeling ? 14 : 9, k);
    // A hit knocks the upper body away from the shot; it springs back. Walking leans them into the way they go.
    e.shove.back = damp(e.shove.back, 0, POSE.shoveRate, k);
    e.shove.side = damp(e.shove.side, 0, POSE.shoveRate, k);
    const ahead = still ? 0 : (vx * Math.sin(r.root.rotation.y) + vz * Math.cos(r.root.rotation.y)) * 0.022;
    r.spine.rotation.x = damp(r.spine.rotation.x, kneeling ? 0.38 : (still ? 0 : -e.shove.back) + ahead, 16, k);
    // A leg wound leans them over the bad leg.
    const limp = e.wounds.leg ? 0.18 + (limping && !still ? Math.max(0, e.gait.swing) * 0.16 : 0) : 0;
    r.spine.rotation.z = damp(r.spine.rotation.z, limp - (still ? 0 : e.shove.side), 14, k);
    r.head.rotation.y = warning || stunned ? 0 : Math.sin(s * 3) * 0.32;
    r.face.brows.rotation.z = warning ? 0.14 : 0;
    r.flash[0].opacity = clamp01((e.flash - g.clock) / 165) * 0.62;
    r.glow.visible = e.flash > g.clock;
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
  return {
    enter,
    rotatePost,
    update: updateEnemy,
    clear() {
      for (const e of g.enemies) {
        e.rig.root.visible = false;
        e.state = "hidden";
      }
    },
  };
}
export type Enemies = ReturnType<typeof createEnemies>;
