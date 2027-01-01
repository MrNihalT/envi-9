import * as THREE from "three";
import { seeded } from "./asylumTextures";
import { patchMaterial } from "./materialPatch";

/** One sheet of stains, four across and two down, shared by every decal of a room. */
const SHEET = ["leak", "rust", "moss", "crack", "scratch", "suit", "steps", "mud"] as const;
export type DecalKind = (typeof SHEET)[number];
export type Decal = {
  kind: DecalKind; x: number; y: number; z: number; width: number; height: number;
  /** What it lies on: the floor, or an upright face looking along an axis */
  on: "floor" | "+x" | "-x" | "+z" | "-z";
  turn?: number; strength?: number;
};

function decalSheet(cell: number) {
  const canvas = document.createElement("canvas");
  canvas.width = cell * 4; canvas.height = cell * 2;
  const ctx = canvas.getContext("2d")!, random = seeded(907), unit = cell / 256;
  const draw: Record<DecalKind, () => void> = {
    // Water marks that widen and fade on the way down.
    leak() {
      for (let i = 0; i < 26; i++) {
        const x = 50 + random() * 156, length = 90 + random() * 150, width = 2 + random() * 11, fade = ctx.createLinearGradient(0, 4, 0, 4 + length), pale = i % 3 ? "8,11,10" : "138,146,138";
        fade.addColorStop(0, `rgba(${pale},${.2 + random() * .3})`); fade.addColorStop(1, `rgba(${pale},0)`);
        ctx.fillStyle = fade; ctx.beginPath(); ctx.moveTo(x - width * .3, 4); ctx.lineTo(x + width * .3, 4); ctx.lineTo(x + width, 4 + length); ctx.lineTo(x - width, 4 + length); ctx.fill();
      }
    },
    rust() {
      for (let i = 0; i < 20; i++) {
        const x = 78 + random() * 100, length = 60 + random() * 180, width = 2 + random() * 8, fade = ctx.createLinearGradient(0, 4, 0, 4 + length);
        fade.addColorStop(0, `rgba(132,58,22,${.35 + random() * .35})`); fade.addColorStop(1, "rgba(78,34,14,0)");
        ctx.fillStyle = fade; ctx.fillRect(x - width / 2, 4, width, length);
      }
    },
    moss() {
      for (let i = 0; i < 260; i++) {
        const angle = random() * 6.28, reach = random() ** .7 * 112, x = 128 + Math.cos(angle) * reach, y = 148 + Math.sin(angle) * reach * .8;
        ctx.fillStyle = `rgba(${30 + random() * 26},${44 + random() * 34},${18 + random() * 12},${.5 * (1 - reach / 120)})`;
        ctx.beginPath(); ctx.ellipse(x, y, 3 + random() * 9, 2 + random() * 6, random() * 3, 0, 6.29); ctx.fill();
      }
    },
    crack() {
      for (let branch = 0; branch < 4; branch++) {
        let x = 128, y = 128, angle = branch * 1.7 + random();
        ctx.strokeStyle = "rgba(6,9,9,.85)";
        for (let k = 0; k < 9; k++) {
          ctx.lineWidth = Math.max(.6, 3.6 - k * .4); ctx.beginPath(); ctx.moveTo(x, y);
          angle += (random() - .5) * 1.1; x += Math.cos(angle) * 13; y += Math.sin(angle) * 13; ctx.lineTo(x, y); ctx.stroke();
          if (k % 3 === 1) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (random() - .5) * 46, y + (random() - .5) * 46); ctx.stroke(); }
        }
      }
    },
    scratch() {
      for (let i = 0; i < 9; i++) {
        const x = 52 + i * 17 + random() * 10, y = 40 + random() * 40, bend = (random() - .5) * 30;
        ctx.strokeStyle = `rgba(${150 + random() * 40},${150 + random() * 30},140,${.25 + random() * .3})`; ctx.lineWidth = 1 + random() * 1.8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + bend, y + 70, x + bend * .4 - 14, y + 110 + random() * 50); ctx.stroke();
      }
    },
    suit() {
      ctx.fillStyle = "rgba(168,160,140,.62)"; ctx.font = "210px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("♠", 128, 138);
      // Worn off by weather.
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 240; i++) { ctx.globalAlpha = random() * .8; ctx.beginPath(); ctx.arc(random() * 256, random() * 256, random() * 9, 0, 6.29); ctx.fill(); }
    },
    steps() {
      // A left and a right boot, heading up the sheet.
      for (const [x, y, lean] of [[92, 182, -.1], [164, 82, .1]]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.fillStyle = "rgba(92,74,54,.8)";
        ctx.beginPath(); ctx.ellipse(0, -18, 15, 30, 0, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 32, 12, 15, 0, 0, 6.29); ctx.fill();
        ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.5)";
        for (let k = -3; k < 3; k++) ctx.fillRect(-15, k * 9 - 12, 30, 2.5);
        ctx.restore();
      }
      for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(92,74,54,${random() * .5})`; ctx.beginPath(); ctx.arc(60 + random() * 136, 30 + random() * 196, random() * 4, 0, 6.29); ctx.fill(); }
    },
    mud() {
      for (let i = 0; i < 210; i++) {
        const angle = random() * 6.28, reach = random() ** .6 * 108;
        ctx.fillStyle = `rgba(${80 + random() * 24},${64 + random() * 18},46,${.2 * (1 - reach / 116)})`;
        ctx.beginPath(); ctx.ellipse(128 + Math.cos(angle) * reach, 128 + Math.sin(angle) * reach, 5 + random() * 18, 3 + random() * 10, random() * 3, 0, 6.29); ctx.fill();
      }
    },
  };
  SHEET.forEach((kind, i) => {
    ctx.save(); ctx.beginPath(); ctx.rect(i % 4 * cell, Math.floor(i / 4) * cell, cell, cell); ctx.clip();
    ctx.translate(i % 4 * cell, Math.floor(i / 4) * cell); ctx.scale(unit, unit);
    draw[kind](); ctx.restore();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const FACE: Record<Decal["on"], [number, number, number]> = { floor: [-Math.PI / 2, 0, 0], "+x": [0, Math.PI / 2, 0], "-x": [0, -Math.PI / 2, 0], "+z": [0, 0, 0], "-z": [0, Math.PI, 0] };

/** All stains of one room in one call. Above the contact shadows (1), below the dropped masks (3). */
export function createDecals(list: Decal[], phone: boolean) {
  const geometry = new THREE.PlaneGeometry(1, 1), sheet = decalSheet(phone ? 128 : 256), cells = new Float32Array(list.length * 3);
  const material = new THREE.MeshStandardMaterial({ map: sheet, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: .85 });
  const mesh = new THREE.InstancedMesh(geometry, material, list.length), at = new THREE.Object3D(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  list.forEach((decal, i) => {
    const index = SHEET.indexOf(decal.kind);
    cells.set([index % 4, 1 - Math.floor(index / 4), decal.strength ?? 1], i * 3);
    at.position.set(decal.x, decal.y, decal.z);
    at.rotation.set(...FACE[decal.on]);
    at.quaternion.multiply(turn.setFromAxisAngle(up, decal.turn ?? 0));
    at.scale.set(decal.width, decal.height, 1);
    at.updateMatrix();
    mesh.setMatrixAt(i, at.matrix);
  });
  geometry.setAttribute("cell", new THREE.InstancedBufferAttribute(cells, 3));
  patchMaterial(material, "decals", shader => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 cell;\nvarying float vStrength;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = ( cell.xy + uv * 0.98 + 0.01 ) * vec2( 0.25, 0.5 );\nvStrength = cell.z;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vStrength;")
      .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.a *= vStrength;");
  });
  mesh.renderOrder = 2;
  mesh.computeBoundingSphere();
  return { mesh, material, dispose() { mesh.dispose(); geometry.dispose(); material.dispose(); sheet.dispose(); } };
}

/** Muddy steps from the hall out into the yard. Depth is counted from the door between them, so both halves line up. */
export function muddyTrail(door: { x: number; y: number; z: number }, inside: boolean): Decal[] {
  const steps = inside ? [[1.1, .95], [2.9, .8], [4.8, .6], [6.8, .42], [8.9, .25]] : [[-.9, .9], [-2.7, .7], [-4.6, .48], [-6.6, .28]];
  const trail: Decal[] = steps.map(([from, strength], i) => ({ kind: "steps", on: "floor", x: door.x + Math.sin(from * 1.3) * .22, y: door.y + .008, z: door.z + from, width: 1.5, height: 1.75, turn: Math.sin(from * 2.1 + i) * .12, strength }));
  trail.push({ kind: "mud", on: "floor", x: door.x + (inside ? .2 : -.1), y: door.y + .006, z: door.z + (inside ? .7 : -.6), width: 2.6, height: 1.7, strength: .85 });
  return trail;
}

/** The dark line under a door. It hangs on the door, so it swings with it and the gap closes properly. */
export function createDoorShade(width: number, lift: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 4; canvas.height = 32;
  const ctx = canvas.getContext("2d")!, fade = ctx.createLinearGradient(0, 0, 0, 32);
  [[0, 0], [.3, .32], [.5, .75], [.7, .32], [1, 0]].forEach(([at, dark]) => fade.addColorStop(at, `rgba(0,0,0,${dark})`));
  ctx.fillStyle = fade; ctx.fillRect(0, 0, 4, 32);
  const map = new THREE.CanvasTexture(canvas), geometry = new THREE.PlaneGeometry(width, .9).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(width / 2, lift, 0);
  mesh.renderOrder = 1;
  return { mesh, dispose() { map.dispose(); geometry.dispose(); material.dispose(); } };
}
