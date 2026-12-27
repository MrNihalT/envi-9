import * as T from "three";
import { CELL, PLAN, TASKS, distance, gateOpen, heading, nextObjective, wrapAngle, type Run } from "./model";
import { createViewModel } from "./viewModel";
import { createFigure } from "./figures";
import { workshop } from "./meshWorkshop";
import { createCellGate, createIntercom, createKey, dressWard } from "./ward";

const PURPLE = 0xb364dc, GOLD = 0xecba73, CYAN = 0x8ce7d3;
const H = 3.65;
type Block = { x: number; y: number; z: number; w: number; h: number; d: number; color: number; rotation: number };
export function createWorld(renderer: T.WebGLRenderer) {
  const viewModel = createViewModel(renderer);
  const shop = workshop();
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
  const tile = g(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const cylinder = g(new T.CylinderGeometry(1, 1, 1, 10));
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
    for (let i = 0; i < 32; i++) {
      const x = rand() * 256, y = rand() * 256;
      const stain = ctx.createLinearGradient(x, y, x + 5, y + 40);
      stain.addColorStop(0, "#36302c50"); stain.addColorStop(1, "#2b383500");
      ctx.fillStyle = stain; ctx.fillRect(x, y, 1 + rand() * 5, 23 + rand() * 38);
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
  const pools: { x: number; z: number; color: number; size: number }[] = [];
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
        if ((x + z) % 3 === 0) {
          place(sx + dx * .02, .51, sz + dz * .02, dz ? 1.04 : .06, .45, dx ? 1.04 : .06, 0x233b38);
          place(sx + dx * .052, .72, sz + dz * .052, dz ? 1.02 : .036, .031, dx ? 1.02 : .036, 0x71857c);
          place(sx + dx * .051, .3, sz + dz * .051, dz ? 1.02 : .038, .026, dx ? 1.02 : .038, 0x182623);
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
  for (const [x, z, tint] of [[1, 8, 0x495650], [13, 9, 0x46565e], [5, 2, 0x394f57], [5, 3, 0x465568]]) {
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

  // Records: numbered bays, file spines, and the illuminated evidence counter.
  const fileWall = 13.5 * CELL;
  const binderColors = [0x74646e, 0x5a686d, 0x9a786d, 0x817d65, 0x665878];
  for (const row of [2, 3, 4, 5]) {
    const z = row * CELL;
    place(fileWall - .11, 1.31, z, .20, 2.54, 2.20, 0x292633);
    for (const side of [-1, 1]) place(fileWall - .29, 1.28, z + side * 1.06, .46, 2.52, .08, 0x5e4d63);
    for (const shelf of [.32, .91, 1.50, 2.09]) {
      place(fileWall - .27, shelf, z, .48, .07, 2.11, 0x665569);
      place(fileWall - .515, shelf, z, .028, .028, 2.02, brass);
      for (let file = 0; file < 7; file++) {
        if ((row + file + Math.round(shelf * 10)) % 6 === 0) continue;
        const spine = file % 3 === 0 ? .35 : .44;
        const dz = (file - 3) * .26;
        place(fileWall - .34, shelf + .04 + spine / 2, z + dz, .26, spine, .215, binderColors[(row + file) % binderColors.length]);
        place(fileWall - .479, shelf + .16, z + dz, .022, .105, .135, 0xb2a68e);
      }
    }
    place(fileWall - .25, 2.57, z, .49, .13, 2.24, 0x4a3a56);
    place(fileWall - .502, 2.57, z, .02, .034, .5, 0x9b748e);
  }
  const evidenceX = 12 * CELL, evidenceZ = 4 * CELL - .55;
  place(evidenceX, .47, evidenceZ, 1.46, .94, .54, 0x382e3b);
  place(evidenceX, .96, evidenceZ, 1.57, .09, .62, 0x8b6c60);
  for (const x of [-.55, .55]) {
    place(evidenceX + x, .49, evidenceZ + .28, .10, .81, .035, brass);
    place(evidenceX + x, 1.23, evidenceZ - .15, .05, .49, .05, 0x4e4555);
  }
  place(evidenceX, 1.48, evidenceZ - .15, 1.22, .13, .24, black);
  place(evidenceX, 1.405, evidenceZ - .095, .99, .025, .11, 0xffc1df, lit);
  pools.push({ x: evidenceX, z: 4 * CELL, color: 0x95466a, size: 3.5 });

  // Maintenance: amber breaker lights, exposed conduits and steel vent covers.
  const utilityWall = .5 * CELL;
  for (const row of [7, 8, 9, 10]) {
    const z = row * CELL;
    for (const y of [2.14, 2.39, 2.64]) {
      place(utilityWall + .13, y, z, .17, .11, CELL, y === 2.64 ? 0x867459 : 0x535a50);
      place(utilityWall + .14, y, z + .88, .22, .19, .13, 0x302f2b);
    }
    place(utilityWall + .09, 1.30, z, .17, 1.15, 1.74, 0x393a30);
    place(utilityWall + .19, 1.30, z, .09, .97, 1.53, 0x5a6051);
    if (row % 2 === 0) {
      for (let bar = 0; bar < 6; bar++) {
        place(utilityWall + .245, .99 + bar * .125, z, .035, .05, 1.25, black);
      }
    } else {
      for (const dz of [-.49, 0, .49]) {
        place(utilityWall + .256, 1.30, z + dz, .05, .45, .29, 0x272d29);
        place(utilityWall + .29, 1.38, z + dz, .055, .12, .16, brass);
        place(utilityWall + .291, 1.57, z + dz, .025, .047, .099, GOLD, lit);
      }
    }
  }
  for (const [x, z] of [[2, 3], [10, 3], [4, 8], [12, 8]]) {
    const wx = x * CELL, wz = (z + .5) * CELL;
    place(wx, 1.62, wz + .027, CELL * .77, 3.24, .055, 0x465553);
    place(wx, 2.12, wz + .06, CELL * .73, .06, .024, brass);
    for (const side of [-1, 1]) place(wx + side * 1.04, 1.57, wz + .056, .10, 3.14, .075, 0x222c2e);
  }
  // Overhead ductwork leads to the holding wing.
  for (let z = 4; z <= 12; z++) {
    place(7 * CELL + .95, H - .38, z * CELL, .38, .36, CELL, 0x536061);
    place(7 * CELL + .95, H - .38, z * CELL + 1.12, .46, .43, .095, black);
  }
  // The dashed stripes continue around walkable corners between each wing and the junction.
  for (let i = 0; i < 25; i++) {
    const x = 3 * CELL + i * .42;
    place(x, .013, 9 * CELL + .90, .24, .021, .07, 0xb48b53);
  }
  for (let i = 0; i < 26; i++) {
    place(7 * CELL + i * .42, .013, 9 * CELL - .84, .24, .021, .08, 0xb68cbb);
  }
  for (let i = 0; i < 32; i++) {
    place(11 * CELL + .34, .013, 9 * CELL - .84 - i * .4, .08, .021, .23, 0xb68cbb);
  }
  for (const z of [4, 6, 9, 11]) {
    const wz = z * CELL;
    for (let i = 0; i < 6; i++) {
      place(7 * CELL + (i - 2.5) * .22, .017, wz + .44, .14, .022, .22, i % 2 ? 0x956546 : 0x203d39, metal, -.44);
    }
  }

  dressWard(place, (x, z, color, size) => pools.push({ x, z, color, size }));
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
      ctx.strokeStyle = "#ae967363"; ctx.lineWidth = 1; ctx.strokeRect(10, 10, 492, 140);
      for (const x of [21, 491]) for (const y of [21, 139]) {
        ctx.fillStyle = "#a49066"; ctx.fillRect(x - 3, y - 3, 6, 6);
        ctx.fillStyle = "#28201b"; ctx.fillRect(x - 2, y, 4, 1);
      }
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
  sign("RECORDS", "EVIDENCE / CELL KEY", "#e79cfa", 11 * CELL, 2.88, 6 * CELL + .23);
  sign("EVIDENCE", "CELL 09 KEY", "#f9c4d9", fileWall - .53, 2.57, 4 * CELL, -Math.PI / 2, 1.78);
  sign("INTERCOM", "WEST WARD CALL LINE", "#b3e3bf", 9 * CELL, 2.37, 4 * CELL - .78, 0, 1.65);
  sign("WEST WARD", "SECURITY RESPONSE", "#e8a49a", 3 * CELL, 2.75, 5 * CELL + .32, 0, 1.63);
  sign("GARAGE", "EXIT  /  BOTH REQUIRED", "#89ebc4", CELL, 2.46, 13.49 * CELL);
  sign("MAINTENANCE", "←  POWER RELAY", "#eccc87", 7 * CELL - .64, 2.74, 9 * CELL + .22, 0, 1.19);
  sign("RECORDS", "CELL KEY  →", "#e79cfa", 7 * CELL + .64, 2.74, 9 * CELL + .22, 0, 1.19);
  sign("HOLDING", "CELL 09  /  KEEP CLEAR", "#ed96d9", 7 * CELL, 2.87, 6 * CELL + .23);

  function wallPrint(left: boolean, hallway: number, variant: "wanted" | "cell") {
    const x = (left ? 6.5 : 7.5) * CELL + (left ? .028 : -.028);
    const y = 1.85, z = hallway * CELL;
    const frame = dynamic(scene, box, 0x594536, [x, y, z], [.065, 1.18, .87]);
    frame.position.x += left ? -.025 : .025;
    const paper = texture(256, 352, ctx => {
      ctx.fillStyle = variant === "wanted" ? "#b1a383" : "#8d7789"; ctx.fillRect(0, 0, 256, 352);
      ctx.strokeStyle = "#332c32"; ctx.lineWidth = 4; ctx.strokeRect(10, 10, 236, 332);
      ctx.strokeStyle = "#423b3b8a"; ctx.lineWidth = 1; ctx.strokeRect(17, 17, 222, 318);
      ctx.fillStyle = "#292330"; ctx.font = "bold 29px Georgia"; ctx.textAlign = "center";
      ctx.fillText(variant === "wanted" ? "GOTHAM PD" : "PATIENT FILE", 128, 61, 212);
      ctx.fillStyle = "#312832"; ctx.fillRect(32, 85, 192, 158);
      ctx.fillStyle = variant === "wanted" ? "#b1a86b" : "#d2a5a3";
      ctx.font = "bold 148px Georgia";
      ctx.fillText(variant === "wanted" ? "♠" : "♦", 128, 219, 170);
      ctx.fillStyle = "#292330"; ctx.font = "bold 23px Georgia";
      ctx.fillText(variant === "wanted" ? "THE JOKER" : "HARLEY QUINN", 128, 277, 216);
      ctx.font = "bold 15px monospace";
      ctx.fillText(variant === "wanted" ? "DETAIN ON SIGHT" : "CELL 09", 128, 305, 213);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 ? "#25282a25" : "#ede0c632";
        ctx.fillRect(rand() * 256, rand() * 352, 1 + rand() * 13, 1 + rand() * 4);
      }
    });
    const panel = new T.Mesh(g(new T.PlaneGeometry(.79, 1.1)), m(new T.MeshLambertMaterial({ map: paper })));
    panel.position.set(x + (left ? .011 : -.011), y, z);
    panel.rotation.y = left ? Math.PI / 2 : -Math.PI / 2;
    scene.add(panel);
  }
  wallPrint(true, 10, "wanted");
  wallPrint(false, 8, "cell");

  const gate = createCellGate(shop, scene);

  const items = TASKS.map(task => {
    const root = new T.Group(); root.position.set(task.x, 0, task.z);
    const body = new T.Group(); root.add(body);
    const color = task.kind === "F" || task.kind === "K" ? GOLD : task.kind === "c" ? PURPLE : CYAN;
    const evidence = task.kind === "K" ? createKey(shop, body) : null;
    const intercom = task.kind === "L" ? createIntercom(shop, body) : null;
    if (task.kind === "F") {
      dynamic(body, box, black, [0, .52, 0], [.84, 1.04, .77]);
      dynamic(body, box, 0x59766b, [0, .99, .05], [.83, .18, .70]).rotation.x = .23;
      dynamic(body, box, GOLD, [0, 1.1, .17], [.42, .08, .26], true);
      for (const x of [-.22, .22]) dynamic(body, cylinder, brass, [x, 1.16, -.14], [.07, .17, .07]);
    } else if (task.kind === "X") {
      for (const x of [-.84, .84]) dynamic(body, box, CYAN, [x, 1.27, .52], [.125, 2.54, .15], true);
      dynamic(body, box, CYAN, [0, 2.55, .52], [1.77, .14, .15], true);
      dynamic(body, box, 0x354d52, [0, 1.25, .63], [1.51, 2.49, .12]);
    } else if (task.kind === "c") {
      dynamic(body, box, 0x232a33, [0, .43, 0], [.61, .85, .62]);
      dynamic(body, box, brass, [0, .86, 0], [.72, .075, .67]);
      const pickup = dynamic(body, box, 0xf3c9ff, [0, 1.16, 0], [.29, .43, .067], true);
      pickup.rotation.z = -.21;
      dynamic(body, box, 0x5f3979, [0, 1.16, .043], [.13, .13, .02]).rotation.z = Math.PI / 4;
    }
    const beacon = new T.Sprite(m(new T.SpriteMaterial({ map: glowMap, color, transparent: true, depthWrite: false, opacity: .78, blending: T.AdditiveBlending })));
    if (task.kind === "G") beacon.position.set(.68, 1.22, -1.12);
    else beacon.position.y = 1.18;
    beacon.scale.set(1, 1, 1);
    root.add(beacon); scene.add(root);
    return { root, beacon, task, evidence, intercom };
  });

  const bat = createFigure(shop, scene, "batman");
  const harley = createFigure(shop, scene, "harley");
  const eyeLamp = new T.SpotLight(0xbae5ff, 25, 9, .35, .48, 1.7);
  eyeLamp.position.set(.27, 1.12, -.4); eyeLamp.target.position.set(0, .65, -6);
  bat.root.add(eyeLamp, eyeLamp.target);

  const cloud = new T.Group();
  const vapor = m(new T.MeshBasicMaterial({ map: glowMap, transparent: true, color: 0xdb9bff, opacity: .57, depthWrite: false, blending: T.AdditiveBlending }));
  for (let i = 0; i < 10; i++) {
    const puff = new T.Sprite(m(new T.SpriteMaterial({ map: glowMap, color: i % 2 ? PURPLE : CYAN, transparent: true, opacity: .31, depthWrite: false })));
    puff.position.set(Math.sin(i * 2.26) * 1.06, .3 + (i % 5) * .22, Math.cos(i * 2.26) * 1.06);
    puff.scale.setScalar(1.65); cloud.add(puff);
  }
  const puffFloor = new T.Mesh(tile, vapor); puffFloor.position.y = .025; puffFloor.scale.set(4, 1, 4);
  cloud.add(puffFloor); scene.add(cloud);
  const fog = new T.Group();
  const fogFrame = m(new T.SpriteMaterial({ map: glowMap, color: 0xb1d6c6, transparent: true, opacity: .27, depthWrite: false }));
  for (let i = 0; i < 11; i++) {
    const mist = new T.Sprite(fogFrame);
    mist.position.set(Math.sin(i * 2.399) * (1.15 + i * .13), .46 + (i % 4) * .22, Math.cos(i * 2.399) * (1.15 + i * .13));
    mist.scale.set(2.42, 1.68, 1);
    fog.add(mist);
  }
  scene.add(fog);

  const dustBuffer = new Float32Array(165 * 3);
  for (let i = 0; i < dustBuffer.length; i += 3) {
    dustBuffer[i] = rand() * 36;
    dustBuffer[i + 1] = .1 + rand() * 3.3;
    dustBuffer[i + 2] = rand() * 36;
  }
  const dust = new T.Points(g(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(dustBuffer, 3))), m(new T.PointsMaterial({ map: glowMap, color: 0xbcebd7, size: .075, opacity: .39, transparent: true, depthWrite: false })));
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
    bat.root.position.set(run.player.x - Math.sin(facing) * near, 0, run.player.z - Math.cos(facing) * near);
    bat.root.rotation.y = run.bat.yaw + wrapAngle(facing + Math.PI - run.bat.yaw) * turn;
    bat.pose({
      mode: time < .4 ? "pursue" : "capture",
      time: run.time + time * 1.46, stride: run.batTravel * Math.PI / .86 + approach * range * 3.4,
      intensity: reach, reduced: false,
    });
    eyeLamp.intensity = 8;
    torch.intensity *= 1 - fall * .81;
  }

  return {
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
    draw(run: Run, reduced: boolean, bobbing: boolean, dt: number, eye: boolean, capture?: number) {
      const bob = reduced || !bobbing ? 0 : Math.sin(run.time * (run.sprint ? 13 : 9)) * Math.min(.035, run.motion * .011);
      camera.position.set(run.player.x, 1.68 + bob, run.player.z);
      camera.rotation.set(run.pitch, run.yaw, 0);
      torch.intensity = eye ? 45 : 0;
      hemi.intensity = run.contract === "blackout" ? 1.01 : 1.42;
      const pulse = run.time - run.gadgetTime;
      const unlocked = gateOpen(run);
      gate.draw(unlocked, dt, reduced);
      const distracted = run.untilLured > run.time;
      const batWalking = run.bat.path.length > 0;
      bat.root.position.set(run.bat.x, 0, run.bat.z);
      bat.root.rotation.y = run.bat.yaw;
      bat.pose({
        mode: run.visible ? "pursue" : batWalking ? "walk" : distracted ? "search" : "idle",
        time: run.time, stride: run.batTravel * Math.PI / .86, reduced,
      });
      eyeLamp.intensity = run.visible ? 38 : distracted ? 12 : 24;
      if (capture !== undefined) poseCapture(run, capture);
      harley.root.position.set(run.harley.x, 0, run.harley.z);
      harley.root.rotation.y = run.harley.yaw;
      harley.pose({
        mode: run.rescued && distance(run.harley, run.player) > 1.55 ? "follow" : "idle",
        time: run.time, stride: run.escort * Math.PI / .68, reduced,
      });
      const objective = nextObjective(run).kind;
      for (const { root, beacon, task, evidence, intercom } of items) {
        const collected = run.used.has(task.id);
        root.visible = (!collected || task.kind === "K") && (task.kind !== "F" || run.contract === "blackout");
        beacon.visible = !collected;
        beacon.material.opacity = objective === task.kind ? (reduced ? .82 : .66 + Math.sin(run.time * 2.1 + task.id) * .17) : .21;
        evidence?.draw(run.time, reduced, collected);
        intercom?.draw(run);
      }
      cloud.visible = !!run.puff && run.time < run.puffUntil;
      if (cloud.visible && run.puff) {
        cloud.position.set(run.puff.x, 0, run.puff.z);
        const age = 3.5 - (run.puffUntil - run.time);
        cloud.scale.setScalar(reduced ? 1 : Math.min(1.2, .45 + age * 2.7));
        cloud.rotation.y = reduced ? 0 : age * .38;
      }
      fog.visible = !!run.smoke && run.time < run.smokeUntil;
      if (fog.visible && run.smoke) {
        const remaining = run.smokeUntil - run.time;
        const age = (run.contract === "story" ? 7 : 5.8) - remaining;
        fog.position.set(run.smoke.x, 0, run.smoke.z);
        fog.scale.setScalar(reduced ? 1 : Math.min(1.28, .32 + age * 1.7));
        fog.rotation.y = reduced ? 0 : age * .16;
        fogFrame.opacity = .29 * Math.min(1, remaining * .6);
      }
      dust.position.y = reduced ? 0 : Math.sin(run.time * .34) * .22;
      renderer.render(scene, camera);
      if (capture === undefined || capture < .33) viewModel.draw({
        time: run.time, motion: run.motion, sprint: run.sprint, sinceFire: pulse,
        sinceSwap: run.time - run.equippedAt, kit: run.kit, lastGadget: run.lastGadget, reduced, bobbing,
      });
    },
    dispose() {
      viewModel.dispose();
      shop.dispose();
      instances.forEach(value => value.dispose());
      geometries.forEach(value => value.dispose()); materials.forEach(value => value.dispose()); textures.forEach(value => value.dispose());
      scene.clear();
    },
  };
}
