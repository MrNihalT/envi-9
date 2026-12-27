import * as THREE from "three";
import type { createCombat } from "./combat";
import type { createHud } from "./hud";
import type { Game } from "./state";

/** The state of the round as plain data, for the browser tests and the benchmark. Reading it changes nothing. */
export function inspect(g: Game, hud: ReturnType<typeof createHud>, combat: ReturnType<typeof createCombat>) {
  const share = (point: THREE.Vector3) => {
    const p = g.toScreen(point);
    return { x: p.x / g.size.w, y: p.y / g.size.h };
  };
  const centre = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  /** A point in an enemy's own space, on screen. */
  const spot = (body: THREE.Object3D, x: number, y: number) => {
    body.updateWorldMatrix(true, false);
    return share(body.localToWorld(new THREE.Vector3(x, y, 0.2)));
  };
  const { street, shelter } = g;
  return {
    ...hud.snapshot(),
    phase: g.phase,
    clock: g.clock,
    steps: g.steps,
    x: g.x,
    z: g.z,
    duck: g.duck,
    blocked: g.blocked,
    wearMaterial: shelter.wear.layer.visible ? shelter.wear.layer.material.id : null,
    posts: street.posts.map((post) => ({
      lane: post.lane,
      hp: post.hp,
      ...share(centre(post.solids[0])),
      damaged: post.wear.layer.visible,
      wreck: post.wreck.visible,
      solid: street.colliders.includes(post.solids[0]),
    })),
    chains: g.chains,
    /** How far the gun in hand has slid back, and how high the free arm is raised (negative is up). */
    recoil: combat.heldGun().position.z,
    leftArm: g.world.joker.leftArm.rotation.z,
    /** The Joker's turn, for checks that it does not depend on the frame rate. */
    turn: g.world.joker.root.rotation.y,
    /** Every enemy on the street that a shot could reach, exposed or on the move. */
    marks: g.hittable().map((e) => ({ kind: e.rig.kind, state: e.state, wounded: e.wounds.leg, leg: spot(e.rig.body, 0.12, 0.55) })),
    actors: g.enemies
      .filter((e) => e.state !== "hidden")
      .map((e) => ({
        state: e.state,
        id: e.rig.root.id,
        post: e.lane,
        kind: e.rig.kind,
        x: e.rig.root.position.x,
        depth: e.rig.root.position.z - g.z,
        scaleY: e.rig.body.scale.y,
        protected: !!g.obstacle(g.world.joker.root.position.clone().add(new THREE.Vector3(0, 1.9, 0)), centre(e.rig.hitbox)),
      })),
    ammo: g.arsenal.rack,
    shots: g.shots,
    hits: g.hits,
    targets: g.targetable().map((e) => ({
      kind: e.rig.kind,
      state: e.state,
      hp: e.hp,
      ...share(centre(e.rig.hitbox)),
      until: e.until - g.clock,
      wounds: { ...e.wounds },
      // Screen points for tests that aim at the head or the legs.
      zones: { head: spot(e.rig.body, 0, 2.1), leg: spot(e.rig.body, 0.12, 0.55) },
    })),
    wounded: g.wounded,
    smashed: g.smashed,
    decor: street.decor.map((d) => ({ kind: d.kind, hp: d.hp, broken: d.fallT >= 0, ...share(centre(d.proxy)) })),
  };
}
