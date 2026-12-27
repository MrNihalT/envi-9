import * as T from "three";
import { distance, eyeHeight, gateOpen, heading, nextObjective, passage, tasksOf, wrapAngle, type Mood, type Run } from "./model";
import { createBeam, rayLength } from "./beams";
import { CAMERA, ORDERLY } from "./guards";
import { createDoorways } from "./doorways";
import { wallBeside, type Level } from "./level";
import { headOf } from "./movement";
import { sightClear } from "./nav";
import { CELL } from "./space";
import { regionOf, visibleRegions } from "./views";
import { createViewModel, type ReachKind } from "./viewModel";
import { createFigure, shareStudio, type Role } from "./figures";
import { workshop, type Workshop } from "./meshWorkshop";
import { createRooms, GLOW } from "./rooms";
import { createCamera, createCard, createCellGate, createConsole, createExit, createIntercom, createKey, createRelay } from "./ward";

/** How each of Batman's moods stands. */
const POSTURE = { patrol: "calm", return: "calm", curious: "search", investigate: "alert", chase: "alert", search: "search" } as const satisfies Record<Mood, string>;
/** Past this distance a figure is drawn with its simpler model. The gap keeps it from flicking between the two. */
const FAR = { fine: 10.5, light: 6.5, gap: 1 };
type Figure = ReturnType<typeof createFigure>;

/** One character: a detailed model, and a plain one that takes over when it is far away. */
function createActor(near: Workshop, coarse: Workshop, scene: T.Object3D, role: Role, reach: number) {
  const root = new T.Group();
  scene.add(root);
  const models: Figure[] = [createFigure(near, root, role), createFigure(coarse, root, role)];
  let far = false;
  models[1].root.visible = false;
  return {
    root, models,
    lamp: models[0].lamp,
    get far() { return far; },
    /** Chooses the model and how strongly the room lights it. */
    show(visible: boolean, range: number, light: number) {
      root.visible = visible;
      if (!visible) return;
      far = range > (far ? reach - FAR.gap : reach);
      models[0].root.visible = !far; models[1].root.visible = far;
      models[far ? 1 : 0].paint.color.setScalar(light);
    },
    pose(pose: Parameters<Figure["pose"]>[0]) { models[far ? 1 : 0].pose(pose); },
  };
}

export function createWorld(renderer: T.WebGLRenderer, level: Level, phone = false) {
  const viewModel = createViewModel(renderer, phone);
  const shop = workshop(phone ? "light" : "fine"), plainShop = workshop("coarse");
  shareStudio(shop, plainShop);
  const scene = new T.Scene();
  scene.background = new T.Color(0x10171e);
  scene.fog = new T.FogExp2(0x10171e, .038);
  const camera = new T.PerspectiveCamera(61, 1, .075, 58);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  const rooms = createRooms(level, renderer, phone);
  scene.add(rooms.group);

  const glowMap = shop.texture(64, 64, ctx => {
    const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    gradient.addColorStop(0, "#ffffffbd"); gradient.addColorStop(.37, "#ffffff71"); gradient.addColorStop(1, "#ffffff00");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  });
  glowMap.colorSpace = T.SRGBColorSpace;
  const hemi = new T.HemisphereLight(0xbedcde, 0x936983, 1.3);
  const global = new T.DirectionalLight(0xffd0a6, .62); global.position.set(4, 7, 2);
  const torch = new T.SpotLight(0xf7eed1, 46, 13, .42, .8, 1.7);
  torch.position.set(.25, -.16, -.15);
  torch.target.position.set(0, -.05, -7);
  camera.add(torch, torch.target);
  scene.add(hemi, global);

  const gate = createCellGate(shop, scene, level);
  const doorways = createDoorways(shop, scene, level);
  const items = level.stops.map(task => {
    const root = new T.Group(); root.position.set(task.x, 0, task.z);
    const { kind } = task;
    const item = kind === "K" ? createKey(shop, root) : kind === "c" ? createCard(shop, root) : null;
    const relay = kind === "F" ? createRelay(shop, root) : kind === "S" ? createConsole(shop, root) : null;
    const intercom = kind === "L" ? createIntercom(shop, root) : null;
    if (kind === "X") createExit(shop, root, wallBeside(level, task));
    const color = kind === "F" || kind === "K" ? GLOW.gold : kind === "c" ? GLOW.purple : GLOW.cyan;
    const beacon = new T.Sprite(shop.material(new T.SpriteMaterial({ map: glowMap, color, transparent: true, depthWrite: false, opacity: .78, blending: T.AdditiveBlending })));
    if (kind === "G") beacon.position.set(.68, 1.22, -.42 * CELL); else beacon.position.y = 1.18;
    root.add(beacon); scene.add(root);
    return { root, beacon, task, item, relay, intercom, region: regionOf(level, task) };
  });

  const reach = phone ? FAR.light : FAR.fine;
  const batman = createActor(shop, plainShop, scene, "batman", reach);
  const harley = createActor(shop, plainShop, scene, "harley", reach);
  const staff = (level.orderlies ?? []).map(() => ({ actor: createActor(shop, plainShop, scene, "orderly", phone ? 4 : reach), beam: createBeam(shop, scene) }));
  const cameras = level.cameraSpots.map(spot => {
    const model = createCamera(shop, scene);
    model.root.position.set(spot.x, 2.75, spot.z); model.root.rotation.y = spot.base;
    return { model, beam: createBeam(shop, scene), region: regionOf(level, spot) };
  });
  const eyeLamp = new T.SpotLight(0xbae5ff, 25, 9, .35, .48, 1.7);
  eyeLamp.position.set(.27, 1.12, -.4); eyeLamp.target.position.set(0, .65, -6);
  // The lamp stays in the scene when Batman is hidden: changing the number of lights would rebuild every shader.
  const lampRig = new T.Group();
  lampRig.add(eyeLamp, eyeLamp.target); scene.add(lampRig);

  // A soft dark patch under everyone, so they stand on the floor instead of floating over it.
  const blob = new T.InstancedMesh(shop.geometry(new T.PlaneGeometry(1.15, .95).rotateX(-Math.PI / 2)), shop.material(new T.MeshBasicMaterial({ map: glowMap, color: 0x05070a, transparent: true, opacity: .8, depthWrite: false })), 2 + staff.length);
  blob.frustumCulled = false; blob.renderOrder = -1; scene.add(blob);
  const spot = new T.Matrix4();

  // A burst of coloured smoke for the decoy, and a cloud of fog: one instanced sheet each, turned to the camera.
  function puffs(count: number, color: (i: number) => number, opacity: number, place: (i: number) => [number, number, number], width: number, height: number) {
    const material = shop.material(new T.MeshBasicMaterial({ map: glowMap, transparent: true, opacity, depthWrite: false }));
    const mesh = new T.InstancedMesh(shop.geometry(new T.PlaneGeometry(1, 1)), material, count);
    const holder = new T.Object3D(), group = new T.Group();
    const spots = Array.from({ length: count }, (_, i) => new T.Vector3(...place(i)));
    spots.forEach((_, i) => mesh.setColorAt(i, new T.Color(color(i))));
    mesh.frustumCulled = false;
    group.add(mesh); scene.add(group);
    return {
      group, material,
      face(turn: number) {
        spots.forEach((spot, i) => {
          holder.position.copy(spot); holder.rotation.set(0, turn - group.rotation.y, 0); holder.scale.set(width, height, 1);
          holder.updateMatrix(); mesh.setMatrixAt(i, holder.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      },
      dispose() { mesh.dispose(); },
    };
  }
  const cloud = puffs(10, i => i % 2 ? GLOW.purple : GLOW.cyan, .4, i => [Math.sin(i * 2.26) * 1.06, .3 + (i % 5) * .22, Math.cos(i * 2.26) * 1.06], 1.65, 1.65);
  const fog = puffs(13, () => 0xb1d6c6, .3, i => [Math.sin(i * 2.399) * (1.15 + i * .13), .5 + (i % 4) * .26, Math.cos(i * 2.399) * (1.15 + i * .13)], 2.6, 1.85);

  // Dust drifts in a box that follows the camera; the shader wraps each mote back into it.
  const DUST = 22;
  const motes = new Float32Array(150 * 3);
  for (let i = 0; i < motes.length; i += 3) { motes[i] = (i * .618) % 1 * DUST; motes[i + 1] = .1 + (i * .377) % 1 * 3.3; motes[i + 2] = (i * .1423) % 1 * DUST; }
  const dustMaterial = shop.material(new T.PointsMaterial({ map: glowMap, color: 0xbcebd7, size: .075, opacity: .39, transparent: true, depthWrite: false }));
  const dustEye = { value: new T.Vector3() };
  dustMaterial.onBeforeCompile = shader => {
    shader.uniforms.dustEye = dustEye;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 dustEye;")
      .replace("#include <begin_vertex>", `vec3 transformed = position;\ntransformed.xz = mod( position.xz - dustEye.xz, ${DUST}.0 ) + dustEye.xz - ${DUST / 2}.0;\ntransformed.y += dustEye.y;`);
  };
  const dust = new T.Points(shop.geometry(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(motes, 3))), dustMaterial);
  dust.frustumCulled = false;
  scene.add(dust);
  let width = 0, height = 0, resolution = 1, view = 0;

  function poseCapture(run: Run, time: number) {
    const blend = T.MathUtils.smoothstep;
    const range = distance(run.player, run.bat);
    const facing = range > .05 ? heading(run.player, run.bat) : run.yaw;
    const turn = blend(time, 0, .42);
    const approach = blend(time, .06, .62);
    const fall = blend(time, .66, .95);
    const impact = blend(time, .59, .67) * (1 - blend(time, .68, .89));
    const reach = blend(time, .38, .63) * (1 - blend(time, .68, .88));
    const near = T.MathUtils.lerp(Math.max(.48, range), Math.min(Math.max(.48, range), .96), approach);
    camera.position.y = 1.68 - fall * .56 + impact * .055;
    camera.rotation.set(
      T.MathUtils.lerp(run.pitch, .075, turn) + impact * .16 - fall * .23,
      run.yaw + wrapAngle(facing - run.yaw) * turn - impact * .11,
      impact * .14 - fall * .23,
    );
    batman.root.position.set(run.player.x - Math.sin(facing) * near, 0, run.player.z - Math.cos(facing) * near);
    batman.root.rotation.y = run.bat.yaw + wrapAngle(facing + Math.PI - run.bat.yaw) * turn;
    batman.pose({
      mode: time < .4 ? "alert" : "capture",
      time: run.time + time * 1.46, paces: run.bat.paces + approach * range * 1.1, speed: time < .62 ? 2.4 : 0,
      intensity: reach, reduced: false,
    });
    eyeLamp.intensity = 8;
    torch.intensity *= 1 - fall * .81;
  }

  /** Whether any part of a body can be seen from the camera, not just whether its room is drawn. */
  function inSight(visible: ReadonlySet<number>, x: number, z: number, shut: ReadonlySet<number>) {
    if (!visible.has(regionOf(level, { x, z }))) return false;
    const eye = { x: camera.position.x, z: camera.position.z }, d = Math.hypot(x - eye.x, z - eye.z);
    if (d < 2) return true;
    const sx = (z - eye.z) / d * .75, sz = -(x - eye.x) / d * .75;
    const way = { gate: true, vents: true, shut };
    return [[0, 0], [sx, sz], [-sx, -sz]].some(([ox, oz]) => sightClear(level, eye, { x: x + ox, z: z + oz }, way) || sightClear(level, { x: eye.x + ox * .2, z: eye.z + oz * .2 }, { x: x + ox * .5, z: z + oz * .5 }, way));
  }
  const roomLight = (run: Run, room: number) => {
    const blackout = run.contract === "blackout";
    const dark = level.regions[room].dark && !run.power;
    return { power: (dark ? .08 : 1) * (blackout ? .72 : 1), ambient: (dark ? .3 : 1) * (blackout ? .7 : 1) };
  };
  const lightAt = (run: Run, p: { x: number; z: number }) => {
    const region = regionOf(level, p);
    return region < 0 ? 1 : .45 + .55 * roomLight(run, rooms.batchOf[region]).ambient;
  };

  return {
    scene, camera,
    resize(w: number, h: number, quality: number, fov = 61) {
      if (width === w && height === h && resolution === quality && view === fov) return;
      view = fov;
      width = w; height = h; resolution = quality;
      renderer.setPixelRatio(quality);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Upright screens need a taller view to keep the walls beside the player visible.
      camera.fov = camera.aspect < .82 ? Math.min(98, fov * 74 / 61) : fov;
      camera.updateProjectionMatrix();
      viewModel.resize(camera.aspect);
    },
    /** Draws everything once with nothing hidden, so every shader and texture is ready before play starts. */
    warm(run: Run) {
      const shown: T.Object3D[] = [];
      scene.traverse(node => { if (!node.visible) { node.visible = true; shown.push(node); } });
      const culled: T.Object3D[] = [];
      scene.traverse(node => { if (node.frustumCulled) { node.frustumCulled = false; culled.push(node); } });
      camera.position.set(run.player.x, 1.68, run.player.z);
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      viewModel.warm();
      shown.forEach(node => { node.visible = false; });
      culled.forEach(node => { node.frustumCulled = true; });
    },
    draw(run: Run, reduced: boolean, bobbing: boolean, dt: number, eye: boolean, reach: { since: number; kind: ReachKind }, capture?: number) {
      // The head dips once per step, on the same count of paces that moves the hands and sounds the footsteps.
      const bob = reduced || !bobbing ? 0 : (Math.abs(Math.cos(run.paces * Math.PI)) - .64) * Math.min(.05, run.motion * .014);
      const head = headOf(run);
      camera.position.set(head.x, eyeHeight(run) + bob, head.z);
      camera.rotation.set(run.pitch, run.yaw, reduced ? 0 : -run.lean * .16);
      // Close to a wall the beam would burn it white, so it dims as an eye would adapt.
      const facing = [run.bat, run.harley, ...run.staff].map(p => ({ d: distance(p, head), off: Math.abs(wrapAngle(heading(head, p) - run.yaw)) })).filter(p => p.off < .5).map(p => p.d);
      const ahead = eye ? Math.min(1, rayLength(level, head.x, head.z, run.yaw, 6, passage(run)) / 4, ...facing.map(d => d / 3.4)) : 0;
      torch.intensity = 45 * Math.max(.07, ahead * ahead) * Number(eye);
      hemi.intensity = 1.3;
      const pulse = run.time - run.gadgetTime;
      const unlocked = gateOpen(run);
      gate.draw(unlocked, dt, reduced);
      const distracted = run.untilLured > run.time;
      batman.root.position.set(run.bat.x, 0, run.bat.z);
      batman.root.rotation.y = run.bat.yaw;
      eyeLamp.intensity = run.mood === "chase" ? 40 : run.visible ? 34 : distracted ? 14 : 24;
      if (capture !== undefined) poseCapture(run, capture);

      const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.max(1, camera.aspect)) + Math.abs(camera.rotation.x) * .8 + .06;
      const visible = visibleRegions(level, camera.position, camera.rotation.y, half, run.shut);
      rooms.draw(visible, run.time, reduced, room => roomLight(run, room));
      doorways.draw(run, visible, dt, reduced);
      const batRange = distance(run.player, run.bat);
      batman.show(capture !== undefined || inSight(visible, run.bat.x, run.bat.z, run.shut), batRange, lightAt(run, run.bat));
      if (batman.root.visible && capture === undefined) batman.pose({
        mode: POSTURE[run.mood], time: run.time, paces: run.bat.paces, speed: run.bat.speed, look: run.bat.look, reduced,
      });
      harley.root.position.set(run.harley.x, 0, run.harley.z);
      harley.root.rotation.y = run.harley.yaw;
      const escortRange = distance(run.harley, run.player);
      harley.show(inSight(visible, run.harley.x, run.harley.z, run.shut), escortRange, lightAt(run, run.harley));
      if (harley.root.visible) harley.pose({
        mode: "calm", time: run.time, paces: run.harley.paces, speed: run.harley.speed, look: run.harley.look, crouch: Number(run.low), reduced,
      });
      const way = passage(run);
      staff.forEach(({ actor, beam }, i) => {
        const guard = run.staff[i], range = distance(run.player, guard);
        actor.root.position.set(guard.x, 0, guard.z); actor.root.rotation.y = guard.yaw;
        const near = visible.has(regionOf(level, guard));
        actor.show(inSight(visible, guard.x, guard.z, run.shut), range, lightAt(run, guard));
        if (actor.root.visible) actor.pose({ mode: guard.state === "patrol" ? "calm" : "alert", time: run.time + i * 3, paces: guard.paces, speed: guard.speed, look: guard.look, reduced });
        beam.mesh.visible = near && range < 26;
        const yaw = guard.yaw + guard.look, eyes = ORDERLY[run.contract];
        if (beam.mesh.visible) beam.draw(level, way, { x: guard.x - Math.sin(yaw) * .35 + Math.cos(yaw) * .25, y: 1.2, z: guard.z - Math.cos(yaw) * .35 - Math.sin(yaw) * .25, yaw }, eyes.half * .8, eyes.range, guard.state === "patrol" ? 0xffe2a0 : 0xffa070, .3);
      });
      cameras.forEach(({ model, beam, region }, i) => {
        const camera = run.cams[i], eyes = CAMERA[run.contract];
        model.root.visible = visible.has(region);
        const seen = camera.alert > .02;
        if (model.root.visible) model.draw(camera.yaw - camera.base, run.camerasOff ? "off" : seen ? "seen" : "calm");
        beam.mesh.visible = model.root.visible && !run.camerasOff;
        if (beam.mesh.visible) beam.draw(level, way, { x: camera.x, y: 2.72, z: camera.z, yaw: camera.yaw }, eyes.half, eyes.range, seen ? 0xff5a48 : 0x64bfff, .34);
      });
      lampRig.position.copy(batman.root.position); lampRig.rotation.y = batman.root.rotation.y + (capture === undefined ? run.bat.look : 0);
      if (!batman.root.visible && !visible.has(regionOf(level, run.bat))) eyeLamp.intensity = 0;
      [batman, harley, ...staff.map(guard => guard.actor)].forEach(({ root }, i) => {
        blob.setMatrixAt(i, root.visible ? spot.makeTranslation(root.position.x, .021, root.position.z) : spot.makeScale(0, 0, 0));
      });
      blob.instanceMatrix.needsUpdate = true;
      const objective = nextObjective(run).kind, tasks = tasksOf(run);
      gate.root.visible = level.stops.some(stop => stop.kind === "G" && visible.has(regionOf(level, stop)));
      for (const { root, beacon, task, item, relay, intercom, region } of items) {
        const collected = run.used.has(task.id);
        const needed = task.kind !== "F" || tasks.includes("F");
        root.visible = visible.has(region);
        if (!root.visible) continue;
        beacon.visible = !collected && needed;
        beacon.material.opacity = objective === task.kind ? (reduced ? .82 : .66 + Math.sin(run.time * 2.1 + task.id) * .17) : .21;
        item?.draw(run.time, reduced, collected);
        relay?.draw(collected);
        intercom?.draw(run);
      }
      cloud.group.visible = !!run.puff && run.time < run.puffUntil;
      if (cloud.group.visible && run.puff) {
        const age = 3.5 - (run.puffUntil - run.time);
        cloud.group.position.set(run.puff.x, 0, run.puff.z);
        cloud.group.scale.setScalar(reduced ? 1 : Math.min(1.2, .45 + age * 2.7));
        cloud.group.rotation.y = reduced ? 0 : age * .38;
        cloud.material.opacity = .42 * Math.min(1, (3.5 - age) * 1.6);
        cloud.face(run.yaw);
      }
      fog.group.visible = !!run.smoke && run.time < run.smokeUntil;
      if (fog.group.visible && run.smoke) {
        const remaining = run.smokeUntil - run.time;
        const age = (run.contract === "story" ? 7 : 5.8) - remaining;
        fog.group.position.set(run.smoke.x, 0, run.smoke.z);
        fog.group.scale.setScalar(reduced ? 1 : Math.min(1.28, .32 + age * 1.7));
        fog.group.rotation.y = reduced ? 0 : age * .16;
        fog.material.opacity = .34 * Math.min(1, remaining * .6);
        fog.face(run.yaw);
      }
      dustEye.value.set(camera.position.x, reduced ? 0 : Math.sin(run.time * .34) * .22, camera.position.z);
      renderer.render(scene, camera);
      if (capture === undefined || capture < .33) viewModel.draw({
        reach,
        motion: run.motion, paces: run.paces, stance: run.stance, sinceFire: pulse,
        sinceSwap: run.time - run.equippedAt, kit: run.kit, lastGadget: run.lastGadget, reduced, bobbing,
      });
    },
    dispose() {
      viewModel.dispose();
      cloud.dispose(); fog.dispose(); blob.dispose();
      rooms.dispose();
      shop.dispose(); plainShop.dispose();
      scene.clear();
    },
  };
}
