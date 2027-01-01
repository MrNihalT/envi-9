import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FEATURES } from "./features";
import { addSway } from "./wind";

/** A small Victorian district surrounding the original asylum, built from original geometry. */
export function makeExteriorNeighborhood(scene: THREE.Scene, mobile: boolean, masonry: THREE.Material, roof: THREE.Material) {
  const root = new THREE.Group();
  root.name = "Arkham district exterior";
  scene.add(root);
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const staticMeshes: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  /** Seconds, for the trees */
  const wind = { value: 0 };

  const material = (color: number, options: THREE.MeshStandardMaterialParameters = {}) => {
    const result = new THREE.MeshStandardMaterial({ color, roughness: .94, ...options });
    materials.push(result);
    return result;
  };
  const stone = material(0x756f67);
  const dark = material(0x20252a);
  const litGlass = material(0xa8957b, { emissive: 0xf0a25e, emissiveIntensity: .48 });
  const darkGlass = material(0x34434b);
  const road = material(0x393c3b);
  const earth = material(0x41483c);
  const curb = material(0x72716a);
  const trunk = material(0x332f2a);
  const lamp = material(0xbfa88a, { emissive: 0xffb667, emissiveIntensity: 1.25 });

  const put = (geometry: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    geometry.computeBoundingSphere();
    parent.add(mesh);
    staticMeshes.push(mesh);
    return mesh;
  };
  const box = (parent: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) =>
    put(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z);
  const pole = (parent: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, radius: number, height: number) =>
    put(new THREE.CylinderGeometry(radius, radius, height, 8), mat, parent, x, y, z);

  // Keep the terrain below the original courtyard; the side road and pavements
  // sit at grade and connect the buildings to the same world.
  box(root, earth, 0, -.55, -28, 182, .99, 190);
  for (const side of [-1, 1]) {
    box(root, road, side * 33, .025, -8, 7, .045, 109);
    for (const edge of [-1, 1]) {
      box(root, curb, side * 33 + edge * 4.15, .13, -8, 1.3, .22, 109);
    }
  }

  // Reuse the entrance masonry and slate so the outbuildings belong to the same estate.
  const pointedWindow = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, glowing: boolean) => {
    const lancet = (width: number, height: number, mat: THREE.Material, depth: number) => {
      const half = width / 2;
      const spring = height - width * .77;
      const outline = new THREE.Shape();
      outline.moveTo(-half, 0);
      outline.lineTo(-half, spring);
      outline.quadraticCurveTo(-half, height - width * .39, 0, height);
      outline.quadraticCurveTo(half, height - width * .39, half, spring);
      outline.lineTo(half, 0);
      outline.closePath();
      put(new THREE.ShapeGeometry(outline, 5), mat, parent, x, y, z + depth);
    };
    lancet(w + .42, h + .31, stone, .04);
    lancet(w + .15, h + .1, dark, .065);
    lancet(w, h, glowing ? litGlass : darkGlass, .09);
    box(parent, dark, x, y + h * .48, z + .11, .1, h * .96, .08);
    box(parent, dark, x, y + h * .52, z + .11, w, .1, .08);
    for (const side of [-1, 1]) {
      const bar = box(parent, dark, x + side * .19 * w, y + h - .57 * w, z + .12, .08, .58 * w, .07);
      bar.rotation.z = -side * .68;
    }
    box(parent, stone, x, y - .1, z + .03, w + .62, .2, .55);
  };

  // A hipped roof with a long ridge catches sunset on two different pitches.
  const hipRoof = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, rise: number) => {
    const geometry = new THREE.CylinderGeometry(1, 1, rise, 4, 1, false, Math.PI / 4).toNonIndexed();
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const top = positions.getY(i) > 0;
      positions.setXYZ(i, positions.getX(i) * (top ? Math.max(.16, w - d) : w) / Math.SQRT2,
        positions.getY(i) + rise / 2, positions.getZ(i) * (top ? .13 : d) / Math.SQRT2);
    }
    geometry.computeVertexNormals();
    put(geometry, roof, parent, x, y, z);
    box(parent, stone, x, y, z, w, .25, d);
  };

  const turret = (group: THREE.Object3D, x: number, z: number, radius: number, height: number) => {
    const drum = (r: number, y: number, h: number, mat: THREE.Material) =>
      put(new THREE.CylinderGeometry(r, r, h, 8), mat, group, x, y, z);
    drum(radius, height / 2, height, masonry);
    drum(radius * 1.09, height - 1, .26, stone);
    drum(radius * 1.13, height, .42, stone);
    pointedWindow(group, x, height - 3.4, z + radius, radius * .54, 2.1, true);
    const rise = radius * 2.1;
    put(new THREE.ConeGeometry(radius * 1.25, rise, 8), roof, group, x, height + rise / 2 + .15, z);
    pole(group, dark, x, height + rise + .62, z, .055, 1.2);
  };

  const gallery = (x: number, z: number, bays: number, h: number, yaw: number, pavilion: boolean) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = yaw;
    root.add(group);
    const width = bays * 3.85;
    const depth = 8.6;
    const front = depth / 2;
    box(group, masonry, 0, h / 2, 0, width, h, depth);
    hipRoof(group, 0, h, 0, width + .8, depth + .8, pavilion ? 4.8 : 3.6);
    for (const level of [1, h * .49, h - .45]) {
      box(group, stone, 0, level, 0, width + .27, .21, depth + .27);
    }
    for (let i = 0; i <= bays; i++) {
      const pier = -width / 2 + i * 3.85;
      box(group, masonry, pier, h * .44, front + .28, .66, h * .88, 1);
      box(group, stone, pier, h * .88, front + .3, .86, .26, 1.13);
      box(group, stone, pier, h * .22, front + .52, .92, h * .44, .91);
      if (i === bays) break;
      const bay = pier + 1.925;
      pointedWindow(group, bay, h * .56, front, 1.55, h * .33, (i + bays) % 3 === 0);
      pointedWindow(group, bay, h * .16, front, 1.2, h * .25, i % 3 === 0);
      if (i % 2 === 0) {
        box(group, masonry, bay, h + .94, front - 1.15, 1.92, 1.95, 2.1);
        hipRoof(group, bay, h + 1.92, front - 1.15, 2.42, 2.45, 1.65);
        pointedWindow(group, bay, h + .38, front - .07, .7, 1.26, i === 2);
      }
    }
    if (pavilion) {
      turret(group, -width / 2, front - .1, 1.83, h + 2.1);
      turret(group, width / 2, front - .1, 1.64, h + 1.2);
    } else {
      for (const offset of [-.32, .21]) {
        box(group, masonry, width * offset, h + 3.25, -1, 1.56, 4.2, 1.15);
        box(group, stone, width * offset, h + 5.39, -1, 1.84, .32, 1.43);
        for (const shift of [-.38, .38]) pole(group, dark, width * offset + shift, h + 5.96, -1, .21, .91);
      }
    }
  };

  gallery(-39, -35, 6, 13.6, .17, false);
  gallery(42, -39, 6, 14.4, -.21, true);
  gallery(-61, -59, 5, 17, -.13, true);
  gallery(65, -65, 6, 18, .12, false);
  gallery(-25, -87, 5, 18.8, .1, true);
  gallery(27, -91, 6, 20, -.13, false);

  // Each bough is a cutout of branching twigs and individual leaves. Arrange them
  // in depth around tapered limbs so the crown has gaps and changes with parallax.
  const randomStream = (seed: number) => () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const paintBough = (seed: number) => {
    const random = randomStream(seed);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const colors = ["#394138", "#4e5340", "#615e41", "#72704d", "#81815c"];
    const twig = (x: number, y: number, angle: number, length: number, level: number) => {
      const endX = x + Math.sin(angle) * length;
      const endY = y - Math.cos(angle) * length;
      ctx.lineWidth = .8 + level * .65;
      ctx.strokeStyle = "#514a40";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.sin(angle - .19) * length * .6, y - Math.cos(angle) * length * .57, endX, endY);
      ctx.stroke();
      if (level <= 2) {
        for (let i = 0; i < 12; i++) {
          const t = random();
          const px = x + (endX - x) * t + (random() - .5) * 23;
          const py = y + (endY - y) * t + (random() - .5) * 18;
          ctx.fillStyle = colors[Math.floor(random() * colors.length)];
          ctx.beginPath();
          ctx.ellipse(px, py, 2.4 + random() * 2.3, 1.4 + random(), angle + random() * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (level === 0) return;
      for (const turn of [-1, 0, 1]) {
        twig(endX, endY, angle + turn * (.42 + random() * .55) + (random() - .5) * .3,
          length * (.61 + random() * .19), level - 1);
      }
    };
    twig(128, 249, .03, 74, 4);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.push(texture);
    const leafMaterial = new THREE.MeshBasicMaterial({ map: texture, color: seed === 27 ? 0xbcb4a9 : 0x939e96, toneMapped: false, alphaTest: .38, side: THREE.DoubleSide });
    materials.push(leafMaterial);
    if (FEATURES.wind) addSway(leafMaterial, wind, .14);
    return leafMaterial;
  };
  const boughs = [paintBough(27), paintBough(93)];
  const tree = (x: number, z: number, height: number, variant: number) => {
    const random = randomStream(Math.round((x + 90) * 711 + (z + 80) * 31));
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(height);
    root.add(group);
    const limb = (a: THREE.Vector3, b: THREE.Vector3, base: number, tip: number) => {
      const offset = b.clone().sub(a);
      const mid = a.clone().lerp(b, .5);
      const mesh = put(new THREE.CylinderGeometry(tip, base, offset.length(), 6), trunk, group, mid.x, mid.y, mid.z);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), offset.normalize());
    };
    const fork = new THREE.Vector3((random() - .5) * .05, .34, .02);
    limb(new THREE.Vector3(), fork, .037, .023);
    const leader = fork.clone().add(new THREE.Vector3(.035, .27, -.02));
    limb(fork, leader, .023, .01);
    for (let i = 0; i < 9; i++) {
      const azimuth = i * 2.4 + random() * .45;
      const reach = .14 + random() * .12;
      const top = new THREE.Vector3(Math.cos(azimuth) * reach, .49 + i * .035, Math.sin(azimuth) * reach);
      const origin = fork.clone().lerp(leader, i / 9);
      const elbow = origin.clone().lerp(top, .55);
      elbow.x += .035 * Math.cos(azimuth + .7);
      limb(origin, elbow, .017, .011);
      limb(elbow, top, .011, .004);
      for (const spread of [-1, 1]) {
        const size = .35 + random() * .14;
        const geometry = new THREE.PlaneGeometry(size, size).translate(0, size / 2, 0);
        const spray = put(geometry, boughs[(i + variant) % 2], group, top.x, top.y - .04, top.z);
        spray.rotation.order = "YXZ";
        spray.rotation.set(.13 + random() * .4, azimuth + spread * .45, spread * (.22 + random() * .59));
      }
    }
  };
  const streetLamp = (x: number, z: number) => {
    pole(root, dark, x, 2.5, z, .085, 5);
    pole(root, dark, x, .33, z, .19, .66);
    box(root, dark, x, 4.88, z, .65, .12, .65);
    box(root, lamp, x, 5.18, z, .43, .53, .43);
    box(root, dark, x, 5.49, z, .65, .12, .65);
    put(new THREE.ConeGeometry(.48, .3, 4), dark, root, x, 5.68, z).rotation.y = Math.PI / 4;
  };
  for (const side of [-1, 1]) {
    tree(side * 26.5, 6, 8.3, 1);
    tree(side * 27.5, -12, 10, 0);
    tree(side * 34, -14, 10.6, 0);
    tree(side * 49, -27, 12.3, 1);
    tree(side * 22, -58, 13.5, 1);
    tree(side * 44, -19, 7.4, 1);
    tree(side * 19.5, 24, 5.5, 0);
    streetLamp(side * 28.7, 13);
    streetLamp(side * 28.7, -11);
    streetLamp(side * 11.5, 23);
  }

  tree(-16.5, -74, 17.1, 0);
  tree(17, -78, 16.7, 1);

  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 224;
  const signCtx = signCanvas.getContext("2d")!;
  signCtx.fillStyle = "#253c3c";
  signCtx.fillRect(0, 0, 512, 224);
  signCtx.strokeStyle = "#ccb892";
  signCtx.lineWidth = 7;
  signCtx.strokeRect(12, 12, 488, 200);
  signCtx.textAlign = "center";
  signCtx.fillStyle = "#decba7";
  signCtx.font = "bold 43px Georgia, serif";
  signCtx.fillText("ARKHAM DISTRICT", 256, 72);
  signCtx.font = "28px Georgia, serif";
  signCtx.fillText("GOTHAM CITY  ↗", 256, 153);
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  textures.push(signTexture);
  const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture, toneMapped: false });
  materials.push(signMaterial);
  pole(root, dark, -16.7, 1.7, 19, .07, 3.4);
  put(new THREE.PlaneGeometry(2.9, 1.27), signMaterial, root, -16.7, 3.25, 19.08);

  // Merge static shapes by material and district side for a low draw-call cost.
  root.updateMatrixWorld(true);
  const batches = new Map<string, { material: THREE.Material; parts: THREE.BufferGeometry[] }>();
  for (const mesh of staticMeshes) {
    const mat = mesh.material as THREE.Material;
    const position = mesh.getWorldPosition(new THREE.Vector3());
    const key = mat.id + ":" + Math.sign(position.x);
    const batch = batches.get(key) ?? { material: mat, parts: [] };
    const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    part.applyMatrix4(mesh.matrixWorld);
    batch.parts.push(part);
    batches.set(key, batch);
    mesh.geometry.dispose();
  }
  root.clear();
  for (const { material: mat, parts } of batches.values()) {
    const geometry = mergeGeometries(parts);
    parts.forEach(part => part.dispose());
    if (!geometry) continue;
    geometries.push(geometry);
    root.add(new THREE.Mesh(geometry, mat));
  }

  // Original bat silhouettes, each with articulated wings. Isolated from the
  // building and batched environment so only a handful of objects move.
  const swarm = new THREE.Group();
  swarm.name = "Dusk bats";
  scene.add(swarm);
  const batInk = new THREE.MeshBasicMaterial({ color: 0x191820, side: THREE.DoubleSide, toneMapped: false });
  materials.push(batInk);
  const wing = new THREE.Shape();
  wing.moveTo(0, 0);
  wing.quadraticCurveTo(.4, .36, .65, .25);
  wing.quadraticCurveTo(1.15, .34, 1.4, -.13);
  wing.quadraticCurveTo(1.02, .02, .94, -.38);
  wing.quadraticCurveTo(.67, -.12, .48, -.42);
  wing.quadraticCurveTo(.29, -.18, 0, -.18);
  wing.closePath();
  const wingGeometry = new THREE.ShapeGeometry(wing, 10);
  const bodyGeometry = new THREE.SphereGeometry(.105, 8, 6);
  const earGeometry = new THREE.ConeGeometry(.055, .18, 4);
  geometries.push(wingGeometry, bodyGeometry, earGeometry);
  // Every wing is drawn in one call, every body in another. The groups below only work out where they are.
  const batCount = mobile ? 4 : 6;
  const wingBatch = new THREE.InstancedMesh(wingGeometry, batInk, batCount * 2), bodyBatch = new THREE.InstancedMesh(bodyGeometry, batInk, batCount), earBatch = new THREE.InstancedMesh(earGeometry, batInk, batCount * 2);
  for (const batch of [wingBatch, bodyBatch, earBatch]) { batch.frustumCulled = false; batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  swarm.add(wingBatch, bodyBatch, earBatch);
  const bats = Array.from({ length: batCount }, (_, index) => {
    const bat = new THREE.Group();
    const wings = [-1, 1].map(side => {
      const pivot = new THREE.Group();
      const mesh = new THREE.Mesh(wingGeometry, batInk);
      mesh.scale.x = side;
      pivot.add(mesh);
      bat.add(pivot);
      return pivot;
    });
    const body = new THREE.Mesh(bodyGeometry, batInk);
    body.scale.set(.9, 1.65, .6);
    bat.add(body);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeometry, batInk);
      ear.position.set(side * .067, .16, 0);
      bat.add(ear);
    }
    bat.scale.setScalar(.56 + (index % 3) * .15);
    const [left, right] = wings.map(pivot => pivot.children[0]), [, , , earLeft, earRight] = bat.children;
    return { bat, wings, parts: [[wingBatch, index * 2, left], [wingBatch, index * 2 + 1, right], [bodyBatch, index, body], [earBatch, index * 2, earLeft], [earBatch, index * 2 + 1, earRight]] as [THREE.InstancedMesh, number, THREE.Object3D][] };
  });

  const animate = (time: number) => {
    wind.value = time;
    bats.forEach(({ bat, wings, parts }, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const phase = time * .55 + index * 1.4;
      bat.position.set(side * (12 + (index % 3) * 4) + Math.sin(phase) * 4.3,
        21 + (index % 3) * 2 + Math.sin(phase * 1.4 + index) * .8,
        -12 - (index % 3) * 5 + Math.cos(phase) * 2);
      bat.rotation.z = Math.sin(phase) * .18;
      bat.rotation.y = Math.cos(phase) * .26;
      const flap = Math.sin(time * (8 + index * .3) + index) * .62;
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;
      bat.updateMatrixWorld(true);
      parts.forEach(([batch, slot, part]) => batch.setMatrixAt(slot, part.matrixWorld));
    });
    for (const batch of [wingBatch, bodyBatch, earBatch]) batch.instanceMatrix.needsUpdate = true;
  };
  animate(0);
  return {
    root,
    animate,
    setExteriorVisible(visible: boolean) { root.visible = visible; swarm.visible = visible; },
    dispose() {
      scene.remove(root, swarm);
      for (const batch of [wingBatch, bodyBatch, earBatch]) batch.dispose();
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(mat => mat.dispose());
      textures.forEach(texture => texture.dispose());
    },
  };
}
