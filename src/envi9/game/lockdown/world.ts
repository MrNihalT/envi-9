import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CELL, PLAN, TASKS, distance, gateOpen, type Run } from "./model";

const PURPLE = 0xb364dc, GOLD = 0xecba73, CYAN = 0x8ce7d3;
const H = 3.65;
type Block = { x: number; y: number; z: number; w: number; h: number; d: number; color: number; rotation: number };
export function createWorld(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x10171e);
  scene.fog = new T.FogExp2(0x10171e, .038);
  const camera = new T.PerspectiveCamera(61, 1, .075, 58);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>(), textures = new Set<T.Texture>();
  const g = <G extends T.BufferGeometry>(value: G) => { geometries.add(value); return value; };
  const m = <M extends T.Material>(value: M) => { materials.add(value); return value; };
  const box = g(new T.BoxGeometry());
  const orb = g(new T.IcosahedronGeometry(1, 1));
  const lowOrb = g(new T.IcosahedronGeometry(1, 0));
  const tile = g(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const cylinder = g(new T.CylinderGeometry(1, 1, 1, 10));
  const ring = g(new T.TorusGeometry(1, .14, 5, 18));
  const rounded = g(new RoundedBoxGeometry(1, 1, 1, 2, .16));
  const black = 0x141823, brass = 0x9c744a, green = 0x39534e, wood = 0x664354;
  let seed = 82411;
  const rand = () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
  function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    paint(canvas.getContext("2d")!);
    const result = new T.CanvasTexture(canvas);
    result.colorSpace = T.SRGBColorSpace;
    result.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.add(result);
    return result;
  }
  function distressed(ctx: CanvasRenderingContext2D, size: number, amount: number) {
    const pixels = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const n = (rand() - .5) * amount;
      for (let j = 0; j < 3; j++) pixels.data[i + j] += n;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  const masonry = texture(256, 256, ctx => {
    ctx.fillStyle = "#302e31"; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) for (let col = -1; col < 4; col++) {
      const x = col * 85 + (y % 64 ? 42 : 0);
      const v = 108 + Math.floor(rand() * 39);
      ctx.fillStyle = `rgb(${v} ${v + 2} ${v - 4})`;
      ctx.fillRect(x + 1, y + 1, 83, 30);
      ctx.fillStyle = "#dfd6ba33"; ctx.fillRect(x + 2, y + 2, 81, 2);
      ctx.fillStyle = "#10101944"; ctx.fillRect(x + 1, y + 29, 83, 2);
    }
    for (let i = 0; i < 105; i++) {
      ctx.fillStyle = rand() < .5 ? "#1019212c" : "#b5b09821";
      ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 16, 1 + rand() * 5);
    }
    distressed(ctx, 256, 28);
  });
  const floorMap = texture(256, 256, ctx => {
    ctx.fillStyle = "#393e41"; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#9d9a89" : "#5d6266";
      ctx.fillRect(x * 64 + 1, y * 64 + 1, 62, 62);
      ctx.strokeStyle = (x + y) % 2 ? "#4e4f46" : "#777a6e";
      ctx.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54);
    }
    distressed(ctx, 256, 28);
    for (let i = 0; i < 68; i++) {
      ctx.strokeStyle = "#23283140"; ctx.lineWidth = .7 + rand();
      const x = rand() * 256, y = rand() * 256;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand() * 16, y + rand() * 16); ctx.stroke();
    }
  });
  const glowMap = texture(64, 64, ctx => {
    const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    gradient.addColorStop(0, "#ffffffbd");
    gradient.addColorStop(.37, "#ffffff71");
    gradient.addColorStop(1, "#ffffff00");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  });
  const stone = m(new T.MeshLambertMaterial({ map: masonry }));
  const flooring = m(new T.MeshLambertMaterial({ map: floorMap }));
  const metal = m(new T.MeshLambertMaterial());
  const lit = m(new T.MeshBasicMaterial());
  const batched = new Map<T.Material, Block[]>();
  function place(x: number, y: number, z: number, w: number, h: number, d: number, color: number, mat: T.Material = metal, rotation = 0) {
    const parts = batched.get(mat) ?? [];
    parts.push({ x, y, z, w, h, d, color, rotation });
    batched.set(mat, parts);
  }
  function dynamic(parent: T.Object3D, shape: T.BufferGeometry, color: number, at: number[], size: number[], emissive = false) {
    const key = (emissive ? "e" : "m") + color;
    let mat = objectMaterials.get(key);
    if (!mat) {
      mat = emissive ? m(new T.MeshBasicMaterial({ color })) : m(new T.MeshLambertMaterial({ color }));
      objectMaterials.set(key, mat);
    }
    const mesh = new T.Mesh(shape, mat);
    mesh.position.set(at[0], at[1], at[2]); mesh.scale.set(size[0], size[1], size[2]);
    parent.add(mesh);
    return mesh;
  }
  const objectMaterials = new Map<string, T.Material>();
  const pools: { x: number; z: number; color: number; size: number; y?: number }[] = [];
  const palette = [0x9cb9a8, 0xa19cb9, 0xb2a68c];
  for (let z = 0; z < PLAN.length; z++) for (let x = 0; x < PLAN[z].length; x++) {
    const wx = x * CELL, wz = z * CELL;
    const family = x >= 10 ? 1 : x <= 4 ? 2 : 0;
    if (PLAN[z][x] === "#") {
      place(wx, H / 2, wz, CELL, H, CELL, palette[family], stone);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!PLAN[z + dz]?.[x + dx] || PLAN[z + dz][x + dx] === "#") continue;
        const sx = wx + dx * (CELL / 2 + .015), sz = wz + dz * (CELL / 2 + .015);
        const w = dz ? CELL : .045, d = dx ? CELL : .045;
        place(sx, .48, sz, w, .89, d, family === 1 ? 0x463c52 : green);
        place(sx, .95, sz, w + .05, .065, d + .05, brass);
        place(sx, .145, sz, w + .055, .075, d + .055, black);
        place(sx, 3.39, sz, w + .08, .18, d + .08, green);
        if ((x + z * 7) % 4 === 0) {
          place(sx + dx * .12, 2.5, sz + dz * .12, dx ? .14 : .32, .42, dz ? .14 : .32, black);
          place(sx + dx * .19, 2.5, sz + dz * .19, dx ? .14 : .25, .30, dz ? .14 : .25, family === 1 ? PURPLE : GOLD, lit);
          pools.push({ x: sx + dx, z: sz + dz, color: family === 1 ? 0x652267 : 0x755022, size: 4 });
        }
      }
    } else {
      place(wx, -.07, wz, CELL, .13, CELL, palette[family], flooring);
      place(wx, H + .05, wz, CELL, .17, CELL, 0x515657, stone);
      if (x === 7 && z % 2 === 0 || z === 9 && x % 3 === 1) {
        place(wx, H - .11, wz, 1.26, .25, .49, black);
        place(wx, H - .258, wz, 1, .055, .25, x === 7 ? CYAN : PURPLE, lit);
        pools.push({ x: wx, z: wz, color: x === 7 ? 0x277060 : 0x663b73, size: 6 });
      }
      if (x === 7) {
        place(wx - .98, .006, wz, .032, .014, CELL, 0x6c9074);
        place(wx + .98, .006, wz, .032, .014, CELL, 0x6c9074);
      }
    }
  }

  // Portal lintels, repeating ribs, hazard trim and narrow floor lamps mark each wing.
  for (const [x, z, tint] of [[7, 6, CYAN], [7, 11, CYAN], [3, 6, GOLD], [3, 11, GOLD], [11, 6, PURPLE], [11, 11, PURPLE], [7, 3, PURPLE]]) {
    const wx = x * CELL, wz = z * CELL;
    for (const side of [-1, 1]) {
      place(wx + side * 1.25, 1.72, wz, .14, 3.44, .32, black);
      place(wx + side * 1.20, 1.70, wz + .18, .047, 3.30, .038, brass);
      place(wx + side * 1.16, .32, wz, .055, .18, .34, tint, lit);
    }
    place(wx, 3.25, wz, CELL, .22, .38, black);
    place(wx, 3.13, wz + .207, 2.27, .043, .028, tint, lit);
  }
  // Scene dressing hugs the walls, leaving the collision aisles clear.
  for (const [x, z, tint] of [[1, 8, 0x495650], [1, 7, 0x5e6551], [13, 3, 0x60495f], [13, 5, 0x53425b], [13, 9, 0x46565e], [5, 2, 0x394f57], [5, 3, 0x465568]]) {
    const wx = x * CELL, wz = z * CELL, side = x === 1 ? -1 : 1;
    place(wx + side * .92, 1.03, wz, .62, 2.06, 1.75, tint);
    place(wx + side * .61, 1.1, wz, .027, 1.81, 1.55, black);
    for (let slot = -2; slot <= 2; slot++) {
      place(wx + side * .584, .60 + slot * .19 + .6, wz, .027, .032, 1.38, tint);
      place(wx + side * .57, .66 + slot * .19 + .6, wz, .033, .039, .23, brass);
    }
  }
  for (const [x, z] of [[2, 9], [4, 8], [10, 2], [12, 5], [4, 13], [1, 12]]) {
    const wx = x * CELL, wz = z * CELL + .97;
    place(wx, .33, wz, 1.26, .66, .57, wood);
    place(wx, .67, wz, 1.34, .085, .64, brass);
    for (const dx of [-.49, .49]) place(wx + dx, .34, wz - .296, .09, .69, .035, black);
  }
  // Overhead ductwork leads to the holding wing.
  for (let z = 4; z <= 12; z++) {
    place(7 * CELL + .95, H - .38, z * CELL, .38, .36, CELL, 0x536061);
    place(7 * CELL + .95, H - .38, z * CELL + 1.12, .46, .43, .095, black);
  }

  const transform = new T.Object3D(), color = new T.Color();
  const instances: T.InstancedMesh[] = [];
  for (const [mat, parts] of batched) {
    const batch = new T.InstancedMesh(box, mat, parts.length);
    parts.forEach((part, i) => {
      transform.position.set(part.x, part.y, part.z);
      transform.rotation.set(0, part.rotation, 0);
      transform.scale.set(part.w, part.h, part.d);
      transform.updateMatrix();
      batch.setMatrixAt(i, transform.matrix);
      batch.setColorAt(i, color.setHex(part.color));
    });
    scene.add(batch); instances.push(batch);
  }
  const glow = m(new T.MeshBasicMaterial({ map: glowMap, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .72, polygonOffset: true, polygonOffsetFactor: -2 }));
  const floorPools = new T.InstancedMesh(tile, glow, pools.length);
  pools.forEach((pool, i) => {
    transform.position.set(pool.x, .012, pool.z);
    transform.rotation.set(0, 0, 0);
    transform.scale.set(pool.size, 1, pool.size);
    transform.updateMatrix();
    floorPools.setMatrixAt(i, transform.matrix);
    floorPools.setColorAt(i, color.setHex(pool.color));
  });
  instances.push(floorPools); scene.add(floorPools);
  const hemi = new T.HemisphereLight(0xbedcde, 0x936983, 1.42);
  const global = new T.DirectionalLight(0xffd0a6, 1.12); global.position.set(4, 7, 2);
  const torch = new T.SpotLight(0xf7eed1, 46, 13, .42, .8, 1.7);
  torch.position.set(.25, -.16, -.15);
  torch.target.position.set(0, -.05, -7);
  camera.add(torch, torch.target);
  scene.add(hemi, global);

  function sign(text: string, sub: string, accent: string, x: number, y: number, z: number, turn = 0, width = 2.1) {
    const map = texture(512, 160, ctx => {
      ctx.fillStyle = "#151d22"; ctx.fillRect(0, 0, 512, 160);
      ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.strokeRect(5, 5, 502, 150);
      ctx.fillStyle = "#eddcbd"; ctx.textAlign = "center"; ctx.font = "bold 57px Georgia, serif";
      ctx.fillText(text, 256, 78, 476);
      ctx.fillStyle = accent; ctx.font = "bold 24px monospace";
      ctx.fillText(sub, 256, 126, 470);
    });
    const mesh = new T.Mesh(g(new T.PlaneGeometry(width, width * .3125)), m(new T.MeshBasicMaterial({ map, side: T.DoubleSide })));
    mesh.position.set(x, y, z); mesh.rotation.y = turn;
    scene.add(mesh);
    return mesh;
  }
  sign("ARKHAM", "SECURITY WING  /  NORTH ↑",  "#9ceecc", 7 * CELL, 2.88, 11 * CELL + .23);
  sign("HOLDING", "CELL 09  /  RESTRICTED", "#ed96d9", 7 * CELL, 2.87, 3 * CELL + .23);
  sign("MAINTENANCE", "AUXILIARY POWER", "#eccc87", 3 * CELL, 2.88, 11 * CELL + .23);
  sign("RECORDS", "SECURITY ACCESS", "#e79cfa", 11 * CELL, 2.88, 6 * CELL + .23);
  sign("GARAGE", "EXIT  /  BOTH REQUIRED", "#89ebc4", CELL, 2.46, 13.49 * CELL);
  sign("MAINTENANCE", "←  POWER RELAY", "#eccc87", 7 * CELL, 2.8, 9 * CELL + .22);
  sign("HOLDING", "CELL 09  /  KEEP CLEAR", "#ed96d9", 7 * CELL, 2.87, 6 * CELL + .23);

  const gate = new T.Group(); gate.position.set(7 * CELL, 0, 3 * CELL);
  for (let i = -5; i <= 5; i++) dynamic(gate, box, 0x485461, [i * .219, 1.65, 0], [.07, 3.3, .11]);
  for (const y of [.23, 1.12, 2.6, 3.18]) dynamic(gate, box, brass, [0, y, .035], [2.58, .095, .145]);
  scene.add(gate);

  const items = TASKS.map(task => {
    const root = new T.Group(); root.position.set(task.x, 0, task.z);
    const body = new T.Group(); root.add(body);
    const color = task.kind === "F" ? GOLD : task.kind === "K" || task.kind === "c" ? PURPLE : CYAN;
    if (task.kind === "F") {
      dynamic(body, box, black, [0, .52, 0], [.84, 1.04, .77]);
      dynamic(body, box, 0x59766b, [0, .99, .05], [.83, .18, .70]).rotation.x = .23;
      dynamic(body, box, GOLD, [0, 1.1, .17], [.42, .08, .26], true);
      for (const x of [-.22, .22]) dynamic(body, cylinder, brass, [x, 1.16, -.14], [.07, .17, .07]);
    } else if (task.kind === "X") {
      for (const x of [-.84, .84]) dynamic(body, box, CYAN, [x, 1.27, .52], [.125, 2.54, .15], true);
      dynamic(body, box, CYAN, [0, 2.55, .52], [1.77, .14, .15], true);
      dynamic(body, box, 0x354d52, [0, 1.25, .63], [1.51, 2.49, .12]);
    } else if (task.kind !== "H") {
      dynamic(body, box, 0x232a33, [0, .43, 0], [.61, .85, .62]);
      dynamic(body, box, brass, [0, .86, 0], [.72, .075, .67]);
      const pickup = dynamic(body, box, task.kind === "K" ? GOLD : 0xf3c9ff, [0, 1.16, 0], [.29, .43, .067], true);
      pickup.rotation.z = -.21;
      dynamic(body, box, 0x5f3979, [0, 1.16, .043], [.13, .13, .02]).rotation.z = Math.PI / 4;
    }
    const beacon = new T.Sprite(m(new T.SpriteMaterial({ map: glowMap, color, transparent: true, depthWrite: false, opacity: .78, blending: T.AdditiveBlending })));
    beacon.position.y = task.kind === "H" ? 1.85 : 1.18; beacon.scale.set(1.0, 1.0, 1);
    root.add(beacon); scene.add(root);
    return { root, beacon, task };
  });

  function character(harley: boolean) {
    const root = new T.Group(), body = new T.Group();
    root.add(body); scene.add(root);
    const suit = harley ? 0x9e2444 : 0x353f59, dark = harley ? 0x252132 : 0x141e30;
    const flesh = harley ? 0xffe0cb : 0xbda593;
    const actor = (shape: T.BufferGeometry, tint: number, at: number[], dims: number[], emissive = false) => dynamic(body, shape, tint, at, dims, emissive);
    actor(box, suit, [0, 1.17, 0], [.66, .73, .38]);
    actor(box, dark, [0, .87, 0], [.61, .22, .39]);
    actor(orb, harley ? flesh : dark, [0, 1.76, 0], [.26, .30, .23]);
    actor(box, flesh, [0, 1.664, -.183], [.275, .14, .13]);
    for (const sign of [-1, 1]) {
      actor(box, harley ? black : 0xe2eef0, [sign * .097, 1.798, -.208], [.11, .033, .027], !harley);
      if (harley) {
        actor(orb, 0xefce94, [sign * .18, 1.94, 0], [.17, .16, .22]);
        actor(orb, sign > 0 ? 0x81c8e0 : 0xd76c9d, [sign * .295, 1.72, .087], [.11, .24, .11]);
      } else {
        actor(lowOrb, dark, [sign * .173, 2.02, .02], [.105, .22, .11]);
      }
    }
    actor(box, harley ? 0xb43559 : 0x745b3e, [0, 1.625, -.254], [.14, .025, .02]);
    if (!harley) {
      actor(box, brass, [0, .907, -.01], [.66, .079, .42]);
      actor(box, 0x101b27, [0, 1.28, -.205], [.36, .08, .025]);
      actor(box, dark, [0, .94, .244], [.72, 1.12, .14]).rotation.x = .18;
    }
    const legs: T.Group[] = [], arms: T.Group[] = [];
    for (const sign of [-1, 1]) {
      const leg = new T.Group(); leg.position.set(sign * .165, .83, 0); body.add(leg);
      dynamic(leg, box, sign > 0 ? suit : dark, [0, -.33, 0], [.22, .66, .22]);
      dynamic(leg, box, dark, [0, -.735, -.069], [.24, .19, .40]);
      legs.push(leg);
      const arm = new T.Group(); arm.position.set(sign * .40, 1.47, 0); body.add(arm);
      dynamic(arm, box, sign > 0 ? suit : dark, [0, -.254, 0], [.20, .64, .23]);
      dynamic(arm, orb, harley ? flesh : dark, [0, -.59, -.02], [.115, .13, .10]);
      arms.push(arm);
    }
    return { root, body, legs, arms };
  }
  const bat = character(false), harley = character(true);
  const eyeLamp = new T.SpotLight(0xbae5ff, 25, 9, .35, .48, 1.7);
  eyeLamp.position.set(.27, 1.12, -.4); eyeLamp.target.position.set(0, .65, -6);
  bat.root.add(eyeLamp, eyeLamp.target);

  // First-person prop is built in camera space with a purple sleeve, white glove and carnival bell.
  const prop = new T.Group();
  camera.add(prop);
  dynamic(prop, rounded, 0x692f87, [.065, -.037, .208], [.117, .12, .36]).rotation.x = .18;
  dynamic(prop, rounded, 0xcdbab3, [.059, .011, .068], [.104, .09, .133]).rotation.x = -.19;
  for (const y of [.012, .033, .054]) dynamic(prop, rounded, 0xd3bbae, [.09, y, .003], [.054, .016, .085]);
  dynamic(prop, rounded, 0x793b9d, [.024, .081, -.083], [.116, .106, .235]);
  dynamic(prop, rounded, 0x402658, [.024, .024, -.027], [.084, .13, .104]).rotation.x = -.36;
  dynamic(prop, rounded, 0x2f203b, [.024, .121, -.125], [.118, .032, .178]);
  dynamic(prop, box, 0xb47a4e, [.084, .086, -.124], [.008, .038, .129]);
  for (const z of [-.168, -.13, -.092]) dynamic(prop, lowOrb, 0x6b3e40, [.091, .087, z], [.012, .010, .010]);
  dynamic(prop, cylinder, brass, [.024, .078, -.239], [.071, .115, .071]).rotation.x = Math.PI / 2;
  dynamic(prop, ring, GOLD, [.024, .078, -.302], [.067, .067, .067]);
  dynamic(prop, cylinder, 0x162125, [.024, .078, -.301], [.047, .016, .047]).rotation.x = Math.PI / 2;
  dynamic(prop, rounded, 0xb3d467, [.024, .139, -.072], [.065, .017, .112], true);
  dynamic(prop, lowOrb, PURPLE, [.09, .097, -.066], [.035, .035, .035]);
  // A spring flag pops out briefly when the decoy is fired.
  const flag = new T.Group();
  prop.add(flag);
  dynamic(flag, box, brass, [.024, .078, -.40], [.012, .012, .235]);
  const flagMap = texture(128, 64, ctx => {
    ctx.fillStyle = "#d4f378"; ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = "#191525"; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 122, 58);
    ctx.fillStyle = "#301d42"; ctx.font = "bold 32px Georgia"; ctx.textAlign = "center"; ctx.fillText("POP!", 64, 42);
  });
  const paper = new T.Mesh(g(new T.PlaneGeometry(.18, .09)), m(new T.MeshBasicMaterial({ map: flagMap, side: T.DoubleSide })));
  paper.position.set(.099, .115, -.5); flag.add(paper);

  const cloud = new T.Group();
  const vapor = m(new T.MeshBasicMaterial({ map: glowMap, transparent: true, color: 0xdb9bff, opacity: .57, depthWrite: false, blending: T.AdditiveBlending }));
  for (let i = 0; i < 10; i++) {
    const puff = new T.Sprite(m(new T.SpriteMaterial({ map: glowMap, color: i % 2 ? PURPLE : CYAN, transparent: true, opacity: .31, depthWrite: false })));
    puff.position.set(Math.sin(i * 2.26) * 1.06, .3 + (i % 5) * .22, Math.cos(i * 2.26) * 1.06);
    puff.scale.setScalar(1.65); cloud.add(puff);
  }
  const puffFloor = new T.Mesh(tile, vapor); puffFloor.position.y = .025; puffFloor.scale.set(4, 1, 4);
  cloud.add(puffFloor); scene.add(cloud);

  const dustBuffer = new Float32Array(165 * 3);
  for (let i = 0; i < dustBuffer.length; i += 3) {
    dustBuffer[i] = rand() * 36;
    dustBuffer[i + 1] = .1 + rand() * 3.3;
    dustBuffer[i + 2] = rand() * 36;
  }
  const dust = new T.Points(g(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(dustBuffer, 3))), m(new T.PointsMaterial({ map: glowMap, color: 0xbcebd7, size: .075, opacity: .39, transparent: true, depthWrite: false })));
  scene.add(dust);
  let width = 0, height = 0, resolution = 1;
  function actorPose(model: ReturnType<typeof character>, actor: { x: number; z: number; yaw: number }, time: number, anim: boolean) {
    model.root.position.set(actor.x, 0, actor.z);
    model.root.rotation.y = actor.yaw;
    const stride = anim ? Math.sin(time * 8.4) * .32 : 0;
    model.legs.forEach((leg, i) => { leg.rotation.x = i ? stride : -stride; });
    model.arms.forEach((arm, i) => { arm.rotation.x = i ? -stride : stride; });
  }
  return {
    resize(w: number, h: number, quality: number) {
      if (width === w && height === h && resolution === quality) return;
      width = w; height = h; resolution = quality;
      renderer.setPixelRatio(quality);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < .82 ? 74 : 61;
      camera.updateProjectionMatrix();
    },
    draw(run: Run, reduced: boolean, dt: number, eye: boolean) {
      const bob = reduced ? 0 : Math.sin(run.time * (run.sprint ? 13 : 9)) * Math.min(.035, run.motion * .011);
      camera.position.set(run.player.x, 1.68 + bob, run.player.z);
      camera.rotation.set(run.pitch, run.yaw, 0);
      torch.intensity = eye ? 45 : 0;
      hemi.intensity = run.contract === "blackout" ? 1.01 : 1.42;
      const pulse = run.time - run.gadgetTime;
      const portrait = width / height < .8;
      prop.position.set(portrait ? .117 : .252, (portrait ? -.252 : -.228) - bob * .44, (portrait ? -.555 : -.485) + Math.max(0, .10 - pulse * .7));
      prop.rotation.set(.02 + Math.max(0, .14 - pulse), .09, -.065);
      flag.visible = pulse < .28;
      const gateHeight = gateOpen(run) ? 3.46 : 0;
      gate.position.y += (gateHeight - gate.position.y) * (reduced ? 1 : Math.min(1, dt * 8));
      actorPose(bat, run.bat, run.time, !!run.bat.path.length && !reduced);
      actorPose(harley, run.harley, run.time + 1, run.rescued && distance(run.harley, run.player) > 2 && !reduced);
      for (const { root, beacon, task } of items) {
        root.visible = !run.used.has(task.id) && (task.kind !== "H" || gateOpen(run));
        beacon.material.opacity = reduced ? .65 : .56 + Math.sin(run.time * 2.1 + task.id) * .15;
      }
      cloud.visible = !!run.puff && run.time < run.puffUntil;
      if (cloud.visible && run.puff) {
        cloud.position.set(run.puff.x, 0, run.puff.z);
        cloud.scale.setScalar(reduced ? 1 : Math.min(1.2, .45 + pulse * 2.7));
        cloud.rotation.y = reduced ? 0 : pulse * .38;
      }
      dust.position.y = reduced ? 0 : Math.sin(run.time * .34) * .22;
      renderer.render(scene, camera);
    },
    dispose() {
      instances.forEach(value => value.dispose());
      geometries.forEach(value => value.dispose()); materials.forEach(value => value.dispose()); textures.forEach(value => value.dispose());
      scene.clear();
    },
  };
}
