import * as THREE from "three";
import { GAME_CONFIG as C, GRENADE, OFFICER_MUZZLE, POSE } from "./config";
import type { Effects } from "./effects";
import { STEP } from "./loop";
import { clamp01, isFlank, type Enemy, type Game } from "./state";

/** Things in flight: police bolts and Gag Grenades, both from small pools. */
export function createProjectiles(g: Game, effects: Effects) {
  const { scene } = g;
  const tmp = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const boltMaterial = new THREE.MeshBasicMaterial({ color: 0xffb34d, toneMapped: false });
  const boltShape = new THREE.CylinderGeometry(0.026, 0.048, 0.88, 5).rotateX(Math.PI / 2);
  const bolts = Array.from({ length: 8 }, () => {
    const mesh = new THREE.Mesh(boltShape, boltMaterial);
    const spark = new THREE.Sprite(effects.flashMaterial);
    mesh.visible = spark.visible = false;
    g.scene.add(mesh, spark);
    return { mesh, spark, start: new THREE.Vector3(), end: new THREE.Vector3(), at: 0, fade: 0, from: "" };
  });
  // Each grenade arcs to its mark, lands, blinks through its fuse and blows.
  // Gag Grenades: a small pool of lobbed shells. Each arcs to its mark, lands, blinks through its fuse and blows.
  const grenadeShape = new THREE.SphereGeometry(0.17, 12, 8);
  const grenadeMaterial = new THREE.MeshLambertMaterial({ color: 0x3d6b2a, emissive: 0x0c1a08 });
  const lampShape = new THREE.SphereGeometry(0.065, 8, 6);
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xff3a52, toneMapped: false });
  const grenades = Array.from({ length: 4 }, () => {
    const mesh = new THREE.Mesh(grenadeShape, grenadeMaterial);
    const lamp = new THREE.Mesh(lampShape, lampMaterial);
    lamp.position.y = 0.16;
    mesh.add(lamp);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, lamp, from: new THREE.Vector3(), to: new THREE.Vector3(), at: 0, blowAt: 0, live: false };
  });

  function launch(e: Enemy) {
    const b = bolts.find((b) => !b.mesh.visible);
    if (!b) return;
    // From where his gun is held up, whatever his arms and back are doing just now.
    b.start.set(OFFICER_MUZZLE.x, OFFICER_MUZZLE.y, OFFICER_MUZZLE.z).multiply(e.rig.root.scale);
    b.start.applyAxisAngle(UP, e.rig.root.rotation.y).add(e.rig.root.position);
    b.end.copy(g.world.joker.root.position);
    // Aim is committed at discharge. Low follow-up shots can strike the barricade.
    b.end.y = (e.state === "salvo" ? 1.04 : 1.72) - g.duck * 1.14;
    // Rear units suppress cover. A flanker aims at the crouched player; the
    // swept segment still has to pass the physical edge of the barricade.
    if (g.covered) {
      if (isFlank(e.lane)) {
        // Aim for the exposed shoulder if the low shot would strike another prop.
        b.end.y = 0.86;
        if (g.obstacle(b.start, b.end)) b.end.y = 1.13;
      } else b.end.set(g.lane * C.lane, 0.69, g.z - 1.55);
    }
    b.at = g.clock;
    b.from = e.rig.kind + (isFlank(e.lane) ? " on a flank" : " at the rear");
    b.mesh.position.copy(b.start);
    b.mesh.lookAt(b.end);
    b.mesh.visible = b.spark.visible = true;
    b.spark.position.copy(b.start);
    b.spark.scale.setScalar(0.65);
    b.fade = g.clock + 100;
    g.play("incoming");
  }
  /** Moves every police bolt; true if one of them took the last life. */
  function stepBolts() {
    for (const b of bolts) {
      b.spark.visible = g.clock < b.fade;
      if (!b.mesh.visible) continue;
      const progress = clamp01((g.clock - b.at) / C.projectile);
      const end = tmp.lerpVectors(b.start, b.end, progress);
      const wall = g.obstacle(b.mesh.position, end);
      b.mesh.position.copy(end);
      if (!wall && progress < 1) continue;
      b.mesh.visible = false;
      const player = g.world.joker.root.position;
      const connects = Math.abs(player.x - end.x) < 0.48 && end.y <= 2.37 - 1.18 * g.duck;
      if (wall) {
        g.blocked++;
        b.spark.position.copy(wall.point);
        b.fade = g.clock + 145;
        g.play("block");
        const prop = g.street.cover.find((c) => c.solids.some((s) => s === wall.object));
        if (prop) {
          prop.hp--;
          g.street.syncCover();
        }
        if (prop && !prop.hp) {
          if (prop === g.shelter) {
            g.hiding = false;
            g.peek = 0;
          }
          g.play("blast");
          g.quip("Cover gone! Move to another position.");
        }
        g.callbacks.onFeedback({
          type: "popup",
          ...g.toScreen(wall.point),
          text: prop ? (prop.hp ? "BLOCK · " + prop.hp + "/" + prop.capacity : "SMASH!") : "BLOCK!",
        });
      } else if (connects && g.clock >= g.immune) {
        g.lives--;
        g.fate = b.from;
        g.combo = 0;
        g.immune = g.clock + C.impactGrace;
        g.jokerAnim.sulkT = g.clock;
        // The bolt pushes him the way it was going.
        tmp.subVectors(b.end, b.start).setY(0).normalize();
        Object.assign(g.jokerAnim.shove, { back: tmp.z * POSE.shove, side: tmp.x * POSE.shove });
        g.play("lifeLost");
        g.callbacks.onFeedback({ type: "lifeLost" });
        if (!g.lives) return true;
      }
    }
    return false;
  }
  /** Sends a grenade towards a spot on the ground. */
  function lob(from: THREE.Vector3, to: THREE.Vector3) {
    const shell = grenades.find((item) => !item.live);
    if (!shell) return;
    shell.from.copy(from);
    shell.to.copy(to);
    shell.at = g.clock;
    shell.blowAt = 0;
    shell.live = shell.mesh.visible = shell.lamp.visible = true;
    shell.mesh.position.copy(from);
  }
  /** Flight and fuse for every live grenade. The lamp blinks faster as the fuse runs down. */
  function stepGrenades(blow: (at: THREE.Vector3) => void) {
    for (const shell of grenades) {
      if (!shell.live) continue;
      if (!shell.blowAt) {
        const t = clamp01((g.clock - shell.at) / GRENADE.flight);
        shell.mesh.position.lerpVectors(shell.from, shell.to, t);
        shell.mesh.position.y += Math.sin(t * Math.PI) * 1.4;
        shell.mesh.rotation.x -= (GRENADE.spin * STEP) / 1000;
        if (t >= 1) {
          shell.blowAt = g.clock + GRENADE.fuse;
          shell.mesh.position.copy(shell.to);
          g.play("block");
        }
        continue;
      }
      const left = shell.blowAt - g.clock;
      shell.lamp.visible = Math.floor(left / (left < 1000 ? 110 : 280)) % 2 === 0;
      if (left > 0) continue;
      shell.live = shell.mesh.visible = false;
      blow(shell.to);
    }
  }
  return {
    launch,
    stepBolts,
    lob,
    stepGrenades,
    incoming: () => bolts.some((b) => b.mesh.visible),
    grenadeLive: () => grenades.some((shell) => shell.live),
    clear() {
      for (const b of bolts) {
        b.mesh.visible = b.spark.visible = false;
        b.fade = 0;
      }
      for (const shell of grenades) shell.live = shell.mesh.visible = false;
    },
    moving: [...bolts.map((b) => b.mesh), ...grenades.map((shell) => shell.mesh)],
    dispose() {
      for (const item of [boltMaterial, boltShape, grenadeShape, grenadeMaterial, lampShape, lampMaterial]) item.dispose();
    },
  };
}
export type Projectiles = ReturnType<typeof createProjectiles>;
