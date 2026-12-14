import * as T from "three";
import { available, clearLine, HALF_ANGLE, SIZE, sightRange, type Mission, type Run, type TargetKind } from "./caperModel";

const ink = 0x10191e;
const green = 0xc6f56c;
const lilac = 0xd0a2ff;
const gold = 0xffcc7a;
const aqua = 0x7deed0;
const targetColors: Record<TargetKind, number> = { pass: gold, prop: lilac, panel: lilac, card: gold, exit: aqua, lights: aqua };
const targetSymbols: Record<TargetKind, string> = { pass: "KEY", prop: "PROP", panel: "STAGE", card: "♠", exit: "EXIT", lights: "LIGHTS" };

type Part = [number, number, number, number, number, number, number];
export function caperWorld(renderer: T.WebGLRenderer, mission: Mission) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x10191f);
  const camera = new T.OrthographicCamera(-8, 8, 8, -8, .1, 100);
  camera.position.set(6, 21, 20);
  camera.lookAt(6, 0, 6);
  scene.add(new T.HemisphereLight(0xe4edff, 0x503649, 2.25));
  const key = new T.DirectionalLight(0xffdbad, 2.1);
  key.position.set(-8, 14, -4);
  scene.add(key);

  const geometry = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  const textures = new Set<T.Texture>();
  const geom = <G extends T.BufferGeometry>(value: G) => { geometry.add(value); return value; };
  const material = <M extends T.Material>(value: M) => { materials.add(value); return value; };
  const boxShape = geom(new T.BoxGeometry(1, 1, 1));
  const sphere = geom(new T.IcosahedronGeometry(1, 0));
  const ringShape = geom(new T.RingGeometry(.35, .41, 26).rotateX(-Math.PI / 2));
  const shadowShape = geom(new T.CircleGeometry(.42, 18).rotateX(-Math.PI / 2));
  const matrix = new T.Matrix4();
  const color = new T.Color();
  const staticParts: Part[] = [];
  const add = (...part: Part) => staticParts.push(part);
  const palette = mission.variant ? [0x344253, 0x47364f, 0x253446] : [0x434544, 0x4e4047, 0x353a3c];

  // A physical cutaway with beveled-looking trim, patterned tiles, carpet and fly-space walls.
  add(6, -.46, 6, 13.15, .56, 13.15, ink);
  add(6, -.67, 6, 13.28, .08, 13.28, 0x9d7752);
  add(6, -.78, 6, 13.45, .14, 13.45, 0x3e273e);
  for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
    const code = mission.grid[z][x];
    const floor = (x === 6 || z === 6) ? (x + z) % 2 ? 0x5e364f : 0x573046 : palette[(x * 3 + z * 7) % 3];
    add(x, -.075, z, .988, .15, .988, floor);
    if (code === "#") {
      const outer = x === 0 || z === 0 || x === SIZE - 1 || z === SIZE - 1;
      const h = z === SIZE - 1 ? .25 : outer ? .55 : .94;
      add(x, h / 2, z, .996, h, .996, outer ? 0x263e41 : 0x273a43);
      add(x, h + .025, z, 1.01, .07, 1.01, outer ? 0xa07c54 : 0x63807a);
      add(x, h * .21, z, 1.005, .055, 1.005, ink);
      if (!outer) {
        add(x, h * .66, z + .503, .66, .17, .02, (x + 2 * z) % 5 ? 0x43565a : 0xa4795c);
        add(x, h * .45, z + .51, .72, .025, .025, 0x111f25);
        add(x + .25, h * .47, z + .508, .027, .42, .02, 0x35454b);
        if ((x * 7 + z) % 4 === 0) {
          const trim = mission.variant ? 0x955dcc : 0x963e61;
          add(x, .57, z + .41, .66, .62, .19, trim);
          add(x, .67, z + .51, .48, .32, .025, ink);
          add(x, .67, z + .525, .32, .20, .018, mission.variant ? 0x65c4b1 : 0xca9869);
          add(x, .91, z + .46, .63, .045, .16, gold);
        }
      }
      if (z === 0 && x % 2 === 1) {
        add(x, .85, z, .62, .67, .54, mission.variant ? 0x453052 : 0x692e49);
        add(x, 1.21, z, .68, .06, .59, gold);
      }
    } else if ((x * 7 + z * 3) % 9 === 0) {
      add(x, .009, z, .36, .02, .033, 0x8a7a64);
      add(x, .009, z, .033, .02, .36, 0x8a7a64);
    }
  }
  const stage = mission.targets.find(target => target.kind === "panel")!;
  for (const x of [-.38, .38]) for (const z of [-.38, .38]) {
    add(stage.x + x, .045, stage.z + z, .09, .095, .09, gold);
    add(stage.x + x, .006, stage.z + z, .18, .018, .18, 0x694a33);
  }
  for (const x of [0, 12]) for (const z of [0, 4, 8, 12]) {
    add(x, .55, z, .46, 1.1, .46, 0x1c2832);
    add(x, 1.12, z, .36, .1, .36, gold);
  }
  // Art Deco skyline in miniature behind the set. All architecture is one draw.
  for (let i = 0; i < 15; i++) {
    const x = i * 1.13 - 2, z = -1.7 - i % 3 * .45, h = .9 + (i * 13 % 9) * .24;
    add(x, h / 2 - .65, z, .86, h, .73, 0x23333e);
    add(x, h - .64, z, .64, .11, .65, 0x415160);
    for (let j = 0; j < 3; j++) add(x - .24 + .23 * j, h - .88, z + .37, .075, .17, .016, i % 2 ? 0xbd896f : 0x618c92);
  }
  const architecture = new T.InstancedMesh(boxShape, material(new T.MeshLambertMaterial()), staticParts.length);
  staticParts.forEach(([x, y, z, w, h, d, tint], i) => {
    matrix.makeScale(w, h, d).setPosition(x, y, z);
    architecture.setMatrixAt(i, matrix);
    architecture.setColorAt(i, color.setHex(tint));
  });
  scene.add(architecture);

  const toon = new Map<number, T.Material>();
  function paint(tint: number) {
    if (!toon.has(tint)) toon.set(tint, material(new T.MeshToonMaterial({ color: tint })));
    return toon.get(tint)!;
  }
  function block(parent: T.Group, x: number, y: number, z: number, w: number, h: number, d: number, tint: number, shape: T.BufferGeometry = boxShape) {
    const mesh = new T.Mesh(shape, paint(tint));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  const shadow = material(new T.MeshBasicMaterial({ color: 0x060c12, transparent: true, opacity: .47, depthWrite: false }));
  function actor(joker: boolean) {
    const group = new T.Group(), rig = new T.Group();
    const main = joker ? 0x8a3ebd : 0x2e405e;
    const face = joker ? 0xffe8cb : 0xd6ab86;
    const boot = 0x141e2c;
    const circle = new T.Mesh(shadowShape, shadow);
    circle.position.y = .016;
    group.add(circle, rig);
    const legs = [-1, 1].map(side => {
      const leg = new T.Group();
      leg.position.set(side * .115, .38, 0);
      block(leg, 0, -.15, 0, .17, .32, .19, main);
      block(leg, 0, -.31, .045, .2, .09, .29, boot);
      rig.add(leg);
      return leg;
    });
    const arms = [-1, 1].map(side => {
      const arm = new T.Group();
      arm.position.set(side * .26, .78, 0);
      block(arm, 0, -.11, 0, .15, .33, .17, main);
      block(arm, 0, -.29, .015, .14, .11, .15, joker ? face : boot);
      rig.add(arm);
      return arm;
    });
    block(rig, 0, .62, 0, .46, .47, .31, main);
    block(rig, 0, .91, .022, .31, .31, .29, joker ? face : boot);
    block(rig, 0, .855, .164, .205, .10, .05, face);
    for (const x of [-.075, .075]) block(rig, x, .956, .176, .092, .028, .02, joker ? ink : 0xfff7dd);
    if (joker) {
      block(rig, 0, .82, .194, .19, .036, .017, 0xba2f56).rotation.z = -.08;
      block(rig, .017, .823, .205, .109, .012, .01, 0xfff0d2);
      for (let i = -2; i <= 2; i++) block(rig, i * .068, 1.08 + (2 - Math.abs(i)) * .028, -.026, .11, .105, .15, i % 2 ? 0x8ee861 : 0x56a740, sphere).rotation.z = -.3;
      block(rig, 0, .68, .163, .15, .26, .025, 0xc4e269);
      block(rig, .005, .75, .185, .07, .13, .02, 0xfa9266).rotation.z = -.18;
      block(rig, -.14, .74, .169, .065, .052, .03, 0xfcb4d0, sphere);
      block(rig, 0, .43, -.076, .48, .23, .18, 0x653990);
    } else {
      for (const x of [-.119, .119]) block(rig, x, 1.102, 0, .085, .14, .10, boot).rotation.z = x * -.75;
      block(rig, 0, .45, 0, .47, .061, .33, gold);
      block(rig, 0, .71, .166, .24, .065, .02, boot);
      block(rig, 0, .49, -.183, .48, .62, .088, 0x111b2d).rotation.x = -.22;
    }
    group.scale.setScalar(1.09);
    scene.add(group);
    return { group, rig, arms, legs };
  }
  const player = actor(true);
  const playerRing = new T.Mesh(ringShape, material(new T.MeshBasicMaterial({ color: green })));
  playerRing.position.y = .032;
  player.group.add(playerRing);
  const guards = mission.patrols.map(patrol => {
    if (!patrol.camera) return actor(false);
    const group = new T.Group(), rig = new T.Group();
    block(group, 0, .30, 0, .13, .6, .13, 0x32465d);
    block(rig, 0, .69, 0, .39, .21, .31, 0x6a7e91);
    block(rig, 0, .68, .18, .23, .11, .065, 0xff785b);
    group.add(rig); scene.add(group);
    return { group, rig, arms: [], legs: [] };
  });

  function note(label: string, tint: number) {
    const canvas = document.createElement("canvas");
    canvas.width = 128; canvas.height = 48;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#111a21"; ctx.fillRect(1, 1, 126, 46);
    ctx.strokeStyle = "#bcb394"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 124, 44);
    ctx.font = "32px Bangers, Impact, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#" + tint.toString(16).padStart(6, "0"); ctx.fillText(label, 64, 25, 112);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    textures.add(tex);
    const sprite = new T.Sprite(material(new T.SpriteMaterial({ map: tex, depthTest: false })));
    sprite.scale.set(1.19, .45, 1); sprite.position.y = .82;
    return sprite;
  }
  const playerTag = note("JOKER", green);
  playerTag.scale.set(.81, .30, 1);
  playerTag.position.y = 1.49;
  player.group.add(playerTag);
  const indicators = mission.targets.map(target => {
    const group = new T.Group();
    group.position.set(target.x, 0, target.z);
    const tint = targetColors[target.kind];
    const ring = new T.Mesh(ringShape, material(new T.MeshBasicMaterial({ color: tint })));
    ring.position.y = .021; group.add(ring);
    const prop = new T.Group();
    if (target.kind === "prop" || target.kind === "panel") {
      block(prop, 0, .25, 0, .46, .40, .40, 0x612684);
      block(prop, 0, .48, 0, .51, .085, .45, lilac);
      block(prop, 0, .28, .21, .08, .36, .015, gold);
      block(prop, 0, .55, 0, .21, .09, .16, green, sphere);
    } else if (target.kind === "exit") {
      block(prop, -.25, .30, 0, .11, .6, .22, aqua);
      block(prop, .25, .30, 0, .11, .6, .22, aqua);
      block(prop, 0, .64, 0, .6, .12, .22, aqua);
    } else {
      block(prop, 0, .30, 0, .26, .4, .085, tint).rotation.z = .26;
      block(prop, 0, .32, .052, .094, .094, .02, ink).rotation.z = .78;
    }
    const label = note(targetSymbols[target.kind], tint);
    label.position.y = target.kind === "card" ? .65 : 1.03;
    if (target.kind === "card") label.scale.multiplyScalar(.63);
    group.add(prop, label);
    scene.add(group);
    return { group, prop, label, target };
  });
  const CONE_RAYS = 20;
  const cones = guards.map(() => {
    const g = geom(new T.BufferGeometry());
    g.setAttribute("position", new T.BufferAttribute(new Float32Array((CONE_RAYS + 2) * 3), 3));
    g.setIndex(Array.from({ length: CONE_RAYS }, (_, i) => [0, i + 1, i + 2]).flat());
    const mesh = new T.Mesh(g, material(new T.MeshBasicMaterial({ color: gold, side: T.DoubleSide, transparent: true, opacity: .33, depthWrite: false })));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  const smokeGroup = new T.Group();
  const smokeMaterial = material(new T.MeshBasicMaterial({ color: lilac, transparent: true, opacity: .25, depthWrite: false }));
  for (let i = 0; i < 7; i++) {
    const puff = new T.Mesh(sphere, smokeMaterial);
    puff.position.set(Math.sin(i * 2) * .75, .34 + i % 3 * .19, Math.cos(i * 2) * .75);
    puff.scale.set(.62, .47, .62);
    smokeGroup.add(puff);
  }
  scene.add(smokeGroup);
  const finale = new T.InstancedMesh(boxShape, material(new T.MeshBasicMaterial()), 70);
  finale.visible = false; finale.frustumCulled = false;
  for (let i = 0; i < 70; i++) finale.setColorAt(i, color.setHex([lilac, green, gold, aqua][i % 4]));
  scene.add(finale);
  const confetti = new T.Object3D();
  const rayEnd = { x: 0, z: 0 };
  const playSpot = stage;

  return {
    resize(width: number, height: number) {
      const dpr = Math.min(devicePixelRatio || 1, width < 700 ? 1.25 : 1.65);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      const aspect = width / height;
      const view = Math.max(6.5, 6.8 / aspect);
      camera.left = -view * aspect; camera.right = view * aspect;
      camera.top = view; camera.bottom = -view;
      camera.updateProjectionMatrix();
    },
    render(run: Run, reduced: boolean) {
      player.group.position.set(run.player.x, 0, run.player.z);
      player.rig.rotation.y = run.facing;
      const stride = run.moving && !reduced ? Math.sin(run.time * 17) * .45 : 0;
      player.legs.forEach((leg, i) => { leg.rotation.x = i ? stride : -stride; });
      player.arms.forEach((arm, i) => { arm.rotation.x = i ? -stride : stride; });
      for (let i = 0; i < run.guards.length; i++) {
        const guard = run.guards[i], model = guards[i], cone = cones[i];
        model.group.position.set(guard.x, 0, guard.z);
        model.rig.rotation.y = guard.angle;
        const step = guard.wait <= 0 && !reduced ? Math.sin(run.time * 11) * .27 : 0;
        model.legs.forEach((leg, index) => { leg.rotation.x = index ? -step : step; });
        const positions = cone.geometry.getAttribute("position");
        positions.setXYZ(0, guard.x, .028, guard.z);
        const range = sightRange(run, guard);
        for (let j = 0; j <= CONE_RAYS; j++) {
          const angle = guard.angle - HALF_ANGLE + j / CONE_RAYS * (HALF_ANGLE * 2);
          const dx = Math.sin(angle), dz = Math.cos(angle);
          let reach = range;
          rayEnd.x = guard.x + dx * reach; rayEnd.z = guard.z + dz * reach;
          if (!clearLine(mission, guard, rayEnd)) {
            let lo = 0, hi = range;
            for (let n = 0; n < 5; n++) {
              const probe = (lo + hi) / 2;
              rayEnd.x = guard.x + dx * probe; rayEnd.z = guard.z + dz * probe;
              if (clearLine(mission, guard, rayEnd)) lo = probe; else hi = probe;
            }
            reach = lo;
          }
          positions.setXYZ(j + 1, guard.x + dx * reach, .028, guard.z + dz * reach);
        }
        positions.needsUpdate = true;
        cone.material.color.setHex(run.seen ? 0xff665b : gold);
      }
      for (const { group, prop, label, target } of indicators) {
        const planted = target.kind === "panel" && run.planted;
        group.visible = !run.used.has(target.id) || planted;
        label.visible = !planted;
        label.material.opacity = available(run, target) ? 1 : .54;
        prop.rotation.y = reduced ? 0 : Math.sin(run.time * 1.9 + target.x) * .37;
        prop.position.y = target.kind === "card" && !reduced ? Math.sin(run.time * 3 + target.z) * .08 : 0;
      }
      smokeGroup.visible = !!run.smoke;
      if (run.smoke) smokeGroup.position.set(run.smoke.at.x, 0, run.smoke.at.z);
      finale.visible = run.finale > 0 || run.phase === "won";
      if (finale.visible) {
        const t = reduced ? .64 : Math.min(1, 1.2 - run.finale);
        for (let i = 0; i < 70; i++) {
          const angle = i * 2.39996;
          const radius = (2.5 + (i % 9) * .21) * t;
          confetti.position.set(playSpot.x + Math.sin(angle) * radius, .2 + Math.sin(Math.PI * t * .72) * (.6 + i % 8 * .33), playSpot.z + Math.cos(angle) * radius);
          confetti.scale.set(.085, .16, .035);
          confetti.rotation.set(angle + t * 4, angle, t * 8 + i);
          confetti.updateMatrix(); finale.setMatrixAt(i, confetti.matrix);
        }
        finale.instanceMatrix.needsUpdate = true;
      }
      key.intensity = run.blackout > run.time ? .7 : 2.1;
      renderer.render(scene, camera);
    },
    dispose() {
      architecture.dispose(); finale.dispose();
      geometry.forEach(value => value.dispose());
      materials.forEach(value => value.dispose());
      textures.forEach(value => value.dispose());
      scene.clear();
    },
  };
}
