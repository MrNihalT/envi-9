import * as THREE from "three";
import { AIM, BURST_WORDS, DECOR, GAME_CONFIG as C, GRENADE, INPUT, order, POSE, SHOTGUN, SHOULDER, WEAPONS, WOUND, type Weapon } from "./config";
import type { Effects } from "./effects";
import type { Enemies } from "./enemies";
import type { Projectiles } from "./projectiles";
import { addScore, scoreHit } from "./score";
import { pick, type Enemy, type Game, type Target } from "./state";
import type { Decor } from "./world";

/** Aiming, the five weapons, and what a hit does. */
export function createCombat(g: Game, effects: Effects, projectiles: Projectiles, enemies: Enemies) {
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tmp = new THREE.Vector3(),
    tmp2 = new THREE.Vector3(),
    tmp3 = new THREE.Vector3();

  /* ---------------------------------------------------------------- aiming */
  const rayAt = (x: number, y: number) => {
    ndc.set(x * 2 - 1, -(y * 2 - 1));
    raycaster.setFromCamera(ndc, g.camera);
  };
  /** Scenery in this street that can still be shot (banners, shutters, the neon). */
  const decorLeft = () => g.street.decor.filter((d) => d.hp > 0);
  const candidates: THREE.Object3D[] = [],
    touched: THREE.Intersection[] = [];
  /**
   * First thing a shot at (x, y) touches: an exposed enemy's hitbox, a car or cover (they block shots behind them),
   * or a piece of scenery.
   */
  const castAt = (x: number, y: number) => {
    rayAt(x, y);
    candidates.length = touched.length = 0;
    for (const solid of g.street.colliders) candidates.push(solid);
    for (const e of g.enemies) if (e.state !== "hidden" && e.state !== "hit") candidates.push(e.rig.hitbox, e.rig.legbox);
    for (const d of g.street.decor) {
      if (d.hp <= 0) continue;
      // These swing on hinges; don't rely on a drawn frame to have moved them.
      d.proxy.updateWorldMatrix(true, false);
      candidates.push(d.proxy);
    }
    const hit = raycaster.intersectObjects(candidates, false, touched)[0];
    const enemy = hit && g.enemies.find((e) => e.rig.hitbox === hit.object || e.rig.legbox === hit.object);
    const decor = hit && !enemy ? g.street.decor.find((d) => d.proxy === hit.object) : undefined;
    return { hit, enemy, decor };
  };
  /**
   * Touch reach: if a finger lands just outside an exposed goon (within AIM.touchReach pixels of its hitbox on
   * screen), the shot goes to the goon's centre instead, but only if that line of fire is not blocked by a car.
   */
  const reachFor = (x: number, y: number) => {
    let best: { enemy: Enemy; cx: number; cy: number; d: number } | null = null;
    for (const enemy of g.hittable()) {
      const { hitbox, box } = enemy.rig;
      hitbox.getWorldPosition(tmp3);
      const centre = g.toScreen(tmp3);
      const right = g.toScreen(tmp.copy(tmp3).add(tmp2.set(box.width / 2, 0, 0)));
      const top = g.toScreen(tmp.copy(tmp3).add(tmp2.set(0, box.height / 2, 0)));
      const hw = Math.abs(right.x - centre.x) + AIM.touchReach,
        hh = Math.abs(top.y - centre.y) + AIM.touchReach;
      const px = x * g.size.w,
        py = y * g.size.h;
      if (Math.abs(px - centre.x) > hw || Math.abs(py - centre.y) > hh) continue;
      const d = Math.hypot(px - centre.x, py - centre.y);
      if (!best || d < best.d) best = { enemy, cx: centre.x / g.size.w, cy: centre.y / g.size.h, d };
    }
    if (!best) return null;
    const shot = castAt(best.cx, best.cy);
    return shot.enemy === best.enemy ? shot : null;
  };
  const shotAt = (x: number, y: number, reach: boolean) => {
    const direct = castAt(x, y);
    if (direct.enemy || !reach || g.postAt(direct.hit?.object)) return direct;
    return reachFor(x, y) ?? direct;
  };
  const updateAimPoint = () => {
    rayAt(g.aim.x, g.aim.y);
    const ray = raycaster.ray;
    const t = ray.direction.z < -1e-4 ? (g.z - 8 - ray.origin.z) / ray.direction.z : 20;
    g.aimPoint.copy(ray.origin).addScaledVector(ray.direction, t);
  };
  const spreadPoint = new THREE.Vector3();
  /** A radius 8 units away, in CSS pixels. */
  function spreadPixels(radius = SHOTGUN.radius) {
    const middle = g.toScreen(spreadPoint.set(0, 2, g.z - 8)).y;
    return Math.abs(middle - g.toScreen(spreadPoint.set(0, 2 + radius, g.z - 8)).y);
  }
  /** The reticle's ring: the shotgun's spread, or the grenade's blast radius; 0 for single-shot guns. */
  const ringPixels = () => (g.weapon === "shotgun" ? spreadPixels() : g.weapon === "grenade" ? spreadPixels(GRENADE.radius) : 0);
  function blastTargets() {
    const center = { x: g.aim.x * g.size.w, y: g.aim.y * g.size.h },
      radius = spreadPixels();
    return g.hittable()
      .map((enemy) => {
        const point = enemy.rig.hitbox.getWorldPosition(new THREE.Vector3());
        const p = g.toScreen(point);
        return { enemy, point, d: Math.hypot(center.x - p.x, center.y - p.y) };
      })
      .filter((t) => t.d <= radius && t.point.distanceTo(g.world.joker.root.position) < SHOTGUN.range && !g.obstacle(g.camera.position, t.point))
      .sort((a, b) => a.d - b.d)
      .slice(0, SHOTGUN.maxKills);
  }

  /* ---------------------------------------------------------------- hits */
  /** Bullet holes, a jolt and a word for each hit on scenery; it breaks for a small bonus when its hits run out. */
  function hitDecor(d: Decor, point: THREE.Vector3, normal?: THREE.Vector3, blast = false) {
    if (d.hp <= 0) return;
    d.hp = blast ? 0 : d.hp - 1;
    if (normal && !blast) g.world.scar(d, point, normal);
    d.swingV += d.kind === "banner" ? 3.2 * (g.random() < 0.5 ? -1 : 1) : 2.4;
    const screen = g.toScreen(point);
    if (d.hp > 0) {
      g.callbacks.onFeedback({ type: "popup", ...screen, text: d.kind === "neon" ? "ZAP!" : d.kind === "banner" ? "RIP" : "CLANG" });
      g.play("block");
      return;
    }
    d.fallT = 0;
    addScore(g, DECOR.points);
    g.smashed++;
    g.callbacks.onFeedback({ type: "burst", ...screen, text: pick(DECOR.words[d.kind]), big: false });
    g.callbacks.onFeedback({ type: "popup", ...screen, text: "+" + DECOR.points });
    g.play(d.kind === "neon" ? "warning" : "block");
  }
  /** The first confirmed hit of each Jester burst can arc to two other visible targets, but never through cover. */
  function chain(targets: Target[]) {
    const first = targets.length;
    while (targets.length < 3) {
      const from = targets[targets.length - 1].point;
      const next = g
        .targetable()
        .filter((e) => !targets.some((t) => t.enemy === e))
        .map((enemy) => ({ enemy, point: enemy.rig.hitbox.getWorldPosition(new THREE.Vector3()) }))
        .filter((t) => !g.obstacle(from, t.point))
        .sort((a, b) => a.point.distanceToSquared(from) - b.point.distanceToSquared(from))[0];
      if (!next) break;
      targets.push(next);
    }
    if (targets.length === first) return;
    effects.drawArc(targets.slice(first - 1).map((t) => t.point));
    g.chains++;
    g.play("combo");
    g.quip("Wild Chain ×" + targets.length);
  }
  function damagePost(post: NonNullable<ReturnType<typeof g.postAt>>, point: THREE.Vector3) {
    post.hp = Math.max(0, post.hp - g.arsenal.spec.damage);
    g.street.syncCover();
    const screen = g.toScreen(point);
    if (post.hp) {
      g.play("block");
      g.callbacks.onFeedback({ type: "popup", ...screen, text: "COVER " + post.hp + "/" + post.capacity });
      return;
    }
    g.play("blast");
    g.callbacks.onFeedback({ type: "burst", ...screen, text: "SMASH!", big: true });
    for (const officer of g.hittable()) {
      if (officer.lane === post.lane && g.shoots(officer)) enemies.rotatePost(officer);
    }
  }
  /**
   * Lands hits on each target in order: damage, combo, score, popups and knock-downs. `pierce` (the Long Laugh and
   * grenade blasts) ignores a riot shield.
   */
  type Blow = { big?: boolean; aimed?: boolean; wild?: boolean; pierce?: boolean; struck?: Set<Enemy>; centre?: THREE.Vector3 };
  function strike(targets: Target[], damage: number, { big = false, aimed = false, wild = false, pierce = false, struck = g.struck, centre }: Blow = {}) {
    targets.forEach(({ enemy: e, point, real }, i) => {
      const local = e.rig.hitbox.worldToLocal(point.clone());
      const guarded = e.rig.kind === "shield" && local.y < 0.1 && e.state !== "warn" && !pierce;
      const again = struck.has(e);
      struck.add(e);
      // One bullseye for each enemy and trigger pull, and none for the middle of a riot shield.
      const precise =
        i === 0 && aimed && !guarded && !again && Math.abs(local.x) < C.precision && Math.abs(local.y) < C.precision;
      const health = e.hp;
      // A bullet that really landed on the legs (not a Jester arc or a blast centre).
      const leg = real && !(wild && i > 0) && e.rig.body.worldToLocal(point.clone()).y < 1.2;
      if (wild && (e.state === "warn" || e.state === "salvo")) {
        e.state = "track";
        e.rounds = 0;
        e.until = g.clock + C.chainInterrupt;
        e.rig.alert.visible = false;
        g.callbacks.onFeedback({ type: "popup", ...g.toScreen(point), text: "JAMMED!" });
      }
      const wound = leg && !guarded && !e.wounds.leg;
      if (wound) {
        // The first leg shot never drops them: down on one knee (any volley is spoiled), then a limp.
        e.wounds.leg = true;
        e.hp = Math.max(Math.min(1, e.hp), e.hp - damage);
        g.wounded++;
        e.stunUntil = g.clock + WOUND.stun;
        e.until = Math.max(e.until, g.clock) + WOUND.stun;
        if (e.state === "warn" || e.state === "salvo") {
          e.state = "track";
          e.rounds = 0;
        }
        // An officer already in position is ready to fight as soon as he is up and the attack queue lets him.
        if (e.state === "track" && g.shoots(e)) e.until = e.stunUntil;
        e.rig.alert.visible = false;
      } else e.hp -= (wild && i > 0 ? C.chainDamage : damage) * (guarded ? C.shieldScale : 1);
      const gain = scoreHit(g, { damage: health - Math.max(0, e.hp), bullseye: precise, extra: i > 0, again });
      e.flash = g.clock + 165;
      // Which side it caught them on: +1 is their left. A blast pushes from its centre.
      const push = centre && e.rig.root.worldToLocal(centre.clone());
      const side = Math.sign(push ? push.x : local.x) || 1;
      const force = Math.min(1, 0.45 + damage / 10) * POSE.shove;
      Object.assign(e.shove, { back: push && push.z < 0 ? -force : force, side: -side * force * 0.6 });
      const screen = g.toScreen(point);
      g.callbacks.onFeedback({ type: "popup", ...screen, text: (precise ? "Bullseye " : wound ? "Leg hit " : "") + "+" + gain });
      g.play(precise ? "perfect" : "hit");
      if (e.hp <= 0) {
        g.down++;
        e.state = "hit";
        e.until = g.clock + 360;
        const across = push && Math.abs(push.x) > Math.abs(push.z);
        const kind = push ? (across ? "spin" : push.z < 0 ? "fold" : "thrown") : leg ? "fold" : big ? "thrown" : "spin";
        Object.assign(e.fall, { kind, side });
        e.rig.alert.visible = false;
        g.callbacks.onFeedback({ type: "burst", ...screen, text: pick(BURST_WORDS), big });
      }
    });
  }
  /** Lobs a grenade from the launcher to the aimed spot on the ground (or the first prop in the way). */
  function launchGrenade(from: THREE.Vector3, barrel: THREE.Vector3) {
    const direct = shotAt(g.aim.x, g.aim.y, g.coarse);
    if (!direct.hit) updateAimPoint();
    const aimed = direct.hit?.point ?? g.aimPoint;
    const mark = g.obstacle(from, aimed)?.point ?? aimed;
    projectiles.lob(barrel, tmp.set(mark.x, 0.17, Math.min(mark.z, g.z - 1.5)));
  }
  /** Everyone in range, scenery included. A grenade that catches nobody breaks the streak. */
  function blowGrenade(centre: THREE.Vector3) {
    const targets = g.hittable()
      .map((enemy) => ({ enemy, point: enemy.rig.hitbox.getWorldPosition(new THREE.Vector3()) }))
      .map((t) => ({ ...t, d: Math.hypot(t.enemy.rig.root.position.x - centre.x, t.enemy.rig.root.position.z - centre.z) }))
      .filter((t) => t.d <= GRENADE.radius)
      .sort((a, b) => a.d - b.d)
      .slice(0, GRENADE.maxKills);
    const at = g.toScreen(new THREE.Vector3(centre.x, 1, centre.z));
    const edge = g.toScreen(new THREE.Vector3(centre.x + GRENADE.radius, 1, centre.z));
    g.callbacks.onFeedback({ type: "blast", ...at, r: Math.max(24, Math.abs(edge.x - at.x)) });
    g.callbacks.onFeedback({ type: "burst", ...at, text: "KA-BOOM!", big: true });
    g.play("blast");
    g.jolt(0.05, 0.07, 120);
    for (const d of decorLeft()) {
      const at = d.proxy.getWorldPosition(new THREE.Vector3());
      if (Math.hypot(at.x - centre.x, at.z - centre.z) <= GRENADE.radius + 1.2 && at.y < 4.5) hitDecor(d, at, undefined, true);
    }
    if (!targets.length) {
      g.combo = 0;
      return;
    }
    g.landed++;
    g.pullsLanded++;
    strike(targets, WEAPONS.grenade.damage, { big: true, pierce: true, struck: new Set(), centre });
  }

  /* ---------------------------------------------------------------- trigger, weapons, reloading */
  /** Counts the first round of a trigger pull that hits an enemy or a post. */
  const landed = () => {
    if (!g.pullLanded) g.pullsLanded++;
    g.pullLanded = g.volleyLanded = true;
  };
  function fireRound() {
    const shotgun = g.weapon === "shotgun",
      sniper = g.weapon === "sniper";
    const j = g.world.joker;
    const { kick, reach } = g.arsenal.spec;
    g.jokerAnim.gun = g.weapon;
    const muzzle =
      shotgun ? j.shotgunMuzzle : g.weapon === "burst" ? j.burstMuzzle : sniper ? j.sniperMuzzle : g.weapon === "grenade" ? j.launcherMuzzle : j.muzzle;
    g.jokerAnim.shootT = g.clock;
    const barrel = effects.fire(muzzle, shotgun || sniper ? 1.25 : 0.62);
    // Shots are judged from a fixed point at his shoulder, so no pose can change what they hit.
    const from = new THREE.Vector3(SHOULDER.x, SHOULDER.y - SHOULDER.duck * g.duck, SHOULDER.z).add(j.root.position);
    from.addScaledVector(tmp.subVectors(g.aimPoint, from).normalize(), reach);
    g.jolt(kick.camera, kick.jolt, kick.settle);
    if (g.weapon === "grenade") {
      launchGrenade(from, barrel);
      g.play("blast", 1);
      g.shots++;
      return;
    }
    const direct = shotAt(g.aim.x, g.aim.y, g.coarse);
    if (!direct.hit) updateAimPoint();
    // Resolve the muzzle path before removing cover. Even the last hit stops at the prop.
    const impact = g.obstacle(from, direct.hit?.point ?? g.aimPoint) ?? direct.hit;
    const post = g.postAt(impact?.object);
    const candidates: Target[] = shotgun
      ? blastTargets().map((t) => (t.enemy === direct.enemy && direct.hit ? { ...t, point: direct.hit.point, real: true } : t))
      : direct.enemy && direct.hit
        ? [{ enemy: direct.enemy, point: direct.hit.point, real: true }]
        : [];
    const targets = candidates.filter((t) => !g.obstacle(from, t.point));
    // arsenal.queued already counts this round off: +1 is the rounds left in the volley, this one included.
    g.play(shotgun ? "blast" : g.weapon === "burst" ? "burst" : "shoot", g.arsenal.queued + 1);
    g.shots++;
    const at = { x: g.aim.x * g.size.w, y: g.aim.y * g.size.h };
    if (shotgun) g.callbacks.onFeedback({ type: "blast", ...at, r: spreadPixels() });
    const ends = targets.map((t) => t.point);
    if (post || !ends.length) ends.push(impact?.point ?? g.aimPoint);
    effects.drawTracers(barrel, ends);
    if (post) {
      damagePost(post, impact.point);
      landed();
      if (!targets.length) {
        g.landed++;
        return;
      }
    }
    // Scenery takes the bullet when nothing closer did; it never breaks the combo.
    if (!targets.length && direct.decor && direct.hit && !g.obstacle(from, direct.hit.point)) {
      const normal = direct.hit.face ? direct.hit.face.normal.clone().transformDirection(direct.hit.object.matrixWorld) : undefined;
      hitDecor(direct.decor, direct.hit.point, normal);
      g.volleyLanded = true;
      return;
    }
    if (!targets.length) {
      for (const civilian of g.targetable()) {
        if (g.shoots(civilian)) continue;
        const point = g.toScreen(civilian.rig.root.position);
        if (Math.abs(point.x - at.x) < g.size.w * 0.14) civilian.cycle = 1;
      }
      // A volley is one shot: only its last round can break the streak, and only if none of them landed.
      if (!g.arsenal.queued && !g.volleyLanded) g.combo = 0;
      g.callbacks.onFeedback({ type: "miss", ...at });
      g.play("miss");
      return;
    }
    g.landed++;
    landed();
    const wild = g.weapon === "burst" && g.charged;
    if (wild) {
      g.charged = false;
      chain(targets);
    }
    strike(targets, g.arsenal.spec.damage, { big: shotgun || sniper, aimed: !shotgun, wild, pierce: sniper });
  }
  /** Remembers a press that can't be done yet; `stepEarly` tries it again for a moment. */
  const keep = (press: "fire" | "reload" | Weapon) => {
    g.early = { press, until: g.clock + INPUT.buffer, letGo: false };
  };
  const cooling = () => g.arsenal.queued > 0 || g.arsenal.reloadAt > 0 || g.clock < g.arsenal.ready;
  const shoot = () => {
    if (!g.active) return;
    const { ammo, reloadAt } = g.arsenal;
    if (!ammo.loaded && !(reloadAt && reloadAt - g.clock <= INPUT.buffer)) {
      g.play("empty");
      g.quip(ammo.reserve ? "Reload!" : "Switch weapons!");
      return;
    }
    if (cooling()) return keep("fire");
    if (g.arsenal.trigger(g.clock, g.duck > 0.1 ? 215 : 0)) {
      g.charged = g.weapon === "burst";
      g.volleyLanded = g.pullLanded = false;
      g.pulls++;
      g.struck.clear();
      if (g.hiding) g.exposeUntil = g.clock + C.peekDuration;
      if (g.duck > 0.1) g.jokerAnim.readyT = g.clock;
      g.arsenal.step(g.clock, fireRound);
    }
  };
  /** Trigger down. The Long Laugh scopes (slow motion) and waits for the release; every other gun fires now. */
  const pressTrigger = () => {
    if (g.weapon !== "sniper" || !g.arsenal.ammo.loaded || cooling()) return shoot();
    if (!g.active || g.scoped) return;
    g.scoped = true;
    g.play("step");
  };
  /** Trigger up: a scoped Long Laugh fires (an empty focus meter releases it too). */
  const releaseTrigger = () => {
    if (g.early) g.early.letGo = true;
    if (!g.scoped) return;
    g.scoped = false;
    shoot();
  };
  /** Does a remembered press as soon as nothing is in its way, or forgets it. */
  const stepEarly = () => {
    const { early } = g;
    if (!early) return;
    if (g.clock > early.until) {
      g.early = null;
      return;
    }
    if (early.press === "fire" ? cooling() : g.arsenal.queued) return;
    g.early = null;
    if (early.press === "fire") {
      pressTrigger();
      if (early.letGo) releaseTrigger();
    } else if (early.press === "reload") reload();
    else setWeapon(early.press);
  };
  const heldGun = () => {
    const j = g.world.joker;
    return { pistol: j.gun, shotgun: j.shotgun, burst: j.burst, sniper: j.sniper, grenade: j.launcher }[g.weapon];
  };
  /** Changing guns drops a reload in progress: no rounds are gained. */
  function setWeapon(next: Weapon) {
    if (!g.active) return;
    if (g.arsenal.queued) return keep(next);
    if (next !== g.weapon) g.arsenal.reloadAt = 0;
    g.arsenal.weapon = g.weapon = next;
    g.world.joker.gun.visible = next === "pistol";
    g.world.joker.shotgun.visible = next === "shotgun";
    g.world.joker.burst.visible = next === "burst";
    g.world.joker.sniper.visible = next === "sniper";
    g.world.joker.launcher.visible = next === "grenade";
    g.scoped = false;
    g.play("button");
  }
  const toggleWeapon = () => {
    const waiting = g.early && order.find((key) => key === g.early!.press);
    setWeapon(order[(order.indexOf(waiting || g.weapon) + 1) % order.length]);
  };
  const reload = () => {
    if (!g.active) return;
    if (g.arsenal.queued) keep("reload");
    else if (g.arsenal.reload(g.clock)) g.play("reload");
  };
  return {
    shotAt,
    updateAimPoint,
    ringPixels,
    /** The reticle's cue: a shot from here would hit an enemy or a police post. */
    onTarget() {
      const direct = shotAt(g.aim.x, g.aim.y, g.coarse);
      return !!g.postAt(direct.hit?.object) || (g.weapon === "shotgun" ? blastTargets().length > 0 : !!direct.enemy);
    },
    blowGrenade,
    fireRound,
    shoot,
    pressTrigger,
    releaseTrigger,
    heldGun,
    setWeapon,
    toggleWeapon,
    reload,
    stepEarly,
  };
}
export type Combat = ReturnType<typeof createCombat>;
