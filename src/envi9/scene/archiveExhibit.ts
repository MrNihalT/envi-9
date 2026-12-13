import * as THREE from "three";
import { createArchiveScreening } from "./archiveScreening";

/** A private picture house, assembled only on first entry. */
export function buildArchiveExhibit(scene: THREE.Scene, mobile: boolean) {
  const group = new THREE.Group();
  group.name = "ENVI midnight picture house";
  scene.add(group);
  const screenScale = mobile ? .62 : 1;
  const screening = createArchiveScreening(mobile, 10.764 * screenScale, 5.9202 * screenScale);
  const display = screening.group;
  display.position.set(-33.8, 5.2, -89);
  display.rotation.y = Math.PI / 2;
  group.add(display);
  const beamGeometry = new THREE.CylinderGeometry(3.8 * screenScale, .06, 8.65, 4, 1, true);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xbbd5a1, transparent: true, opacity: .025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  const beamStart = new THREE.Vector3(-25.7, 2.12, -89);
  const beamEnd = new THREE.Vector3(-33.8, 5.2, -89);
  beam.position.copy(beamStart).add(beamEnd).multiplyScalar(.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), beamEnd.clone().sub(beamStart).normalize());
  group.add(beam);
  // Original painted grin in the shadows. This tiny procedural backdrop needs no image download.
  const backdrop = document.createElement("canvas");
  backdrop.width = 1024; backdrop.height = 512;
  const ink = backdrop.getContext("2d")!;
  ink.fillStyle = "#0a2017"; ink.fillRect(0, 0, 1024, 512);
  for (const x of [72, 952]) {
    ink.save(); ink.translate(x, 260); ink.rotate(x < 500 ? -.12 : .12);
    ink.strokeStyle = "#4d665044"; ink.lineWidth = 5;
    ink.beginPath(); ink.moveTo(-42, -70); ink.lineTo(-12, -48); ink.lineTo(-27, -79);
    ink.moveTo(42, -70); ink.lineTo(12, -48); ink.lineTo(27, -79); ink.stroke();
    ink.beginPath(); ink.ellipse(0, -15, 51, 54, 0, .1, Math.PI - .1); ink.stroke();
    ink.beginPath(); ink.ellipse(0, -7, 44, 33, 0, .1, Math.PI - .1); ink.stroke();
    for (let tooth = -3; tooth <= 3; tooth++) { ink.beginPath(); ink.moveTo(tooth * 10, 22); ink.lineTo(tooth * 10, 35); ink.stroke(); }
    ink.fillStyle = "#82937577"; ink.font = "italic 14px Georgia"; ink.textAlign = "center";
    ink.fillText("THE LAST LAUGH", 0, 82); ink.restore();
  }
  const backdropMap = new THREE.CanvasTexture(backdrop); backdropMap.colorSpace = THREE.SRGBColorSpace;
  const backdropMaterial = new THREE.MeshBasicMaterial({ map: backdropMap, toneMapped: false });
  const backdropGeometry = new THREE.PlaneGeometry(22, 10);
  const backWall = new THREE.Mesh(backdropGeometry, backdropMaterial);
  backWall.rotation.y = Math.PI / 2; backWall.position.set(-35.8, 5, -89); group.add(backWall);
  const darkMaterial = new THREE.MeshBasicMaterial({ color: 0x0a2017 });
  const sideGeometry = new THREE.PlaneGeometry(21.8, 9.8);
  const floorGeometry = new THREE.PlaneGeometry(21.8, 21.8);
  const floor = new THREE.Mesh(floorGeometry, darkMaterial);
  floor.rotation.x = -Math.PI / 2; floor.position.set(-25, .132, -89); group.add(floor);
  for (const [z, angle] of [[-99.9, 0], [-78.1, Math.PI]]) {
    const side = new THREE.Mesh(sideGeometry, darkMaterial);
    side.position.set(-25, 5, z); side.rotation.y = angle; group.add(side);
  }
  // Shared solid geometry keeps the added props to two draw calls.
  const props: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  const reels: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  const part = (list: typeof props, position: [number, number, number], size: [number, number, number], color: number, rotation = new THREE.Euler()) => {
    list.push({ matrix: new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(rotation), new THREE.Vector3(...size)), color: new THREE.Color(color) });
  };
  // Walnut surround, brass corners and a long exhibition ledge.
  // Pleated green velvet, proscenium and brass footlights frame the old screen.
  // Each pleat is a rounded fold; alternating depth and shade read as heavy velvet under the stage light.
  for (const side of [-1, 1]) {
    for (let fold = 0; fold < 11; fold++) {
      const depth = fold % 2 ? .14 : 0;
      part(reels, [-33.5 + depth, 5.1, -89 + side * (5.7 * screenScale + fold * .22)], [.17, 8.1 - Math.sin(fold * .5) * .15, .13 + (fold % 3) * .015], fold % 2 ? 0x0b2a1e : 0x15402f);
    }
    part(props, [-33.3, 8.4, -89 + side * 5], [.6, .5, 10], 0x0a2319);
  }
  // Brass footlight trough centred under the screen; the bulbs are a separate glowing batch below.
  const footlightSpan = 10.2 * screenScale;
  part(props, [-32.95, 1.27, -89], [.32, .1, footlightSpan + .5], 0x84794d);
  const bulbs: THREE.Matrix4[] = [];
  const bulbCount = mobile ? 11 : 17;
  for (let bulb = 0; bulb < bulbCount; bulb++) {
    const z = -89 - footlightSpan / 2 + footlightSpan * bulb / (bulbCount - 1);
    part(props, [-32.95, 1.36, z], [.2, .07, .16], 0x9d8b57);
    bulbs.push(new THREE.Matrix4().compose(new THREE.Vector3(-32.98, 1.43, z), new THREE.Quaternion(), new THREE.Vector3(.07, .05, .07)));
  }
  // A classic vented metal body, switch, leather handle, and a stepped lens barrel.
  for (let vent = 0; vent < 7; vent++) part(props, [-24.414, 1.87 + vent * .055, -89], [.016, .02, .5], 0x0a1510);
  part(props, [-24.4, 2.29, -88.8], [.04, .06, .09], 0xc0a76d);
  part(props, [-25, 2.52, -89], [.65, .08, .1], 0x352b20);
  for (const x of [-25.28, -24.72]) part(props, [x, 2.46, -89], [.06, .16, .1], 0x9b8858);
  for (const [x, size] of [[-25.75, .36], [-25.98, .29], [-26.14, .24]]) {
    part(reels, [x, 2.12, -89], [size, .22, size], 0xa69764, new THREE.Euler(0, 0, Math.PI / 2));
  }
  for (const dz of [-5.48, 5.48]) part(props, [-33.9, 5.2, -89 + dz * screenScale], [.25, 6.1 * screenScale, .18], 0x382b20);
  for (const y of [-3.04, 3.04]) part(props, [-33.9, 5.2 + y * screenScale, -89], [.25, .18, 11.14 * screenScale], 0x382b20);
  part(props, [-33.3, 1.12, -89], [1.1, .18, 14.6], 0x443526);
  // An inlaid aisle leads the eye toward the photographs, leaving the room open.
  part(props, [-25.6, .135, -89], [15.2, .018, 3.5], 0x263b31);
  for (const z of [-90.76, -87.24]) part(props, [-25.6, .15, z], [15.2, .012, .045], 0xa39465);
  for (const x of [-31.5, -29.5, -27.5, -23.5, -21.5, -19.5]) {
    part(props, [x, .16, -89], [.18, .015, .18], 0xb4a071, new THREE.Euler(0, Math.PI / 4, 0));
  }
  // A few drawers left pulled open, folders standing inside. Cabinet fronts face the room at z -81.35 and -96.65.
  for (const [x, y, front, dir, out] of [[-32.43, 1.35, -81.35, -1, .34], [-28.47, 3.15, -81.35, -1, .4], [-20.83, 2.25, -96.65, 1, .38], [-17.53, .9, -96.65, 1, .3]] as const) {
    part(props, [x, y, front + dir * out / 2], [1.06, .5, out], 0x2a332d);
    part(props, [x, y + .03, front + dir * out / 2], [.98, .46, out - .04], 0x161d19);
    part(props, [x, y + .1, front + dir * (out + .02)], [.3, .05, .04], 0xa48f5c);
    for (let sheet = 0; sheet < 5; sheet++) {
      part(props, [x - .36 + sheet * .17, y + .2, front + dir * out * .5], [.025, .36 + (sheet % 3) * .04, out * .7], sheet % 2 ? 0xc9b98f : 0xb9a57a, new THREE.Euler(0, 0, (sheet - 2) * .06));
    }
  }
  // Small projector with two metal reels and a brass lens, facing the memory wall.
  // Rear access plate, edge mouldings, rubber feet, and an engraved maker's badge.
  part(props, [-24.405, 2.08, -89], [.025, .63, .61], 0x475348);
  part(props, [-24.38, 2.27, -89], [.025, .12, .28], 0xb19c69);
  for (const y of [1.81, 2.34]) for (const z of [-89.25, -88.75]) {
    part(reels, [-24.36, y, z], [.025, .025, .025], 0xbab091, new THREE.Euler(0, 0, Math.PI / 2));
  }
  for (const x of [-25.55, -24.45]) for (const z of [-89.34, -88.66]) {
    part(props, [x, 1.63, z], [.22, .12, .18], 0x111c16);
  }
  // Film guides and a rewind handle, kept behind the beam and below the screen.
  for (const z of [-89.36, -88.64]) {
    part(props, [-24.94, 2.47, z], [.06, .3, .035], 0x17241c, new THREE.Euler(.18, 0, 0));
  }
  part(props, [-24.32, 1.98, -88.85], [.07, .22, .055], 0xa48f5c);
  part(props, [-24.26, 1.89, -88.85], [.18, .055, .055], 0xa48f5c);
  part(reels, [-24.15, 1.89, -88.85], [.065, .1, .065], 0x18251d, new THREE.Euler(0, 0, Math.PI / 2));
  part(props, [-25, 2.07, -89], [1.15, .8, .7], 0x25332d);
  part(props, [-25, 1.7, -89], [1.5, .1, .95], 0x161c18);
  part(props, [-25.7, 2.12, -89], [.3, .34, .34], 0xb5a171);
  const reelStart = reels.length;
  for (const dx of [-.42, .42]) {
    part(reels, [-24.9, 2.7, -89 + dx], [.32, .12, .32], 0xa89b7d, new THREE.Euler(0, 0, Math.PI / 2));
    part(reels, [-24.82, 2.7, -89 + dx], [.065, .025, .065], 0x28392f, new THREE.Euler(0, 0, Math.PI / 2));
    for (let hole = 0; hole < 5; hole++) {
      const angle = hole / 5 * Math.PI * 2;
      part(reels, [-24.825, 2.7 + Math.sin(angle) * .19, -89 + dx + Math.cos(angle) * .19], [.065, .012, .065], 0x26332d, new THREE.Euler(0, 0, Math.PI / 2));
    }
  }
  // Two keepsake plinths with film tins, ticket stacks, and brass display edges.
  for (const z of [-93.6, -84.4]) {
    part(props, [-30.8, .65, z], [1.7, 1.1, 1.25], 0x25332c);
    part(props, [-30.8, 1.26, z], [1.9, .12, 1.45], 0xb4a071);
    part(props, [-30.8, 1.36, z], [1.65, .08, 1.2], 0x45372a);
    part(reels, [-30.8, 1.5, z], [.46, .12, .46], 0x8f927e);
    part(reels, [-30.8, 1.57, z], [.12, .02, .12], 0x354439);
    part(props, [-30.3, 1.55, z + .3], [.35, .06, .6], 0xd2bd90, new THREE.Euler(0, .25, 0));
  }
  // A small trophy silhouette and a stack of film tins make the ledge a keepsake display.
  part(props, [-32.9, 1.38, -86.3], [.55, .24, .55], 0x243129);
  part(props, [-32.9, 1.76, -86.3], [.12, .6, .12], 0xb4a071);
  part(reels, [-32.9, 2.12, -86.3], [.36, .4, .36], 0xc2ab70);
  for (const dz of [-.4, .4]) {
    part(props, [-32.9, 2.15, -86.3 + dz], [.09, .3, .09], 0xc2ab70);
    part(props, [-32.9, 2.33, -86.3 + dz * .8], [.09, .07, .2], 0xc2ab70);
  }
  for (let tin = 0; tin < 3; tin++) {
    part(reels, [-33, 1.3 + tin * .14, -91.9], [.45, .12, .45], tin % 2 ? 0x9e926e : 0x64776a);
  }
  const solid = new THREE.MeshStandardMaterial({ roughness: .72, metalness: .15 });
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const reelGeometry = new THREE.CylinderGeometry(1, 1, 1, mobile ? 12 : 20);
  const batches = [props, reels].map((parts, i) => {
    const mesh = new THREE.InstancedMesh(i === 0 ? boxGeometry : reelGeometry, solid, parts.length);
    parts.forEach((p, index) => { mesh.setMatrixAt(index, p.matrix); mesh.setColorAt(index, p.color); });
    mesh.computeBoundingSphere();
    group.add(mesh);
    return mesh;
  });
  // Glowing pieces (footlight bulbs and the projector lens) share one unlit batch.
  const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xffc58a, toneMapped: false });
  const glowGeometry = new THREE.SphereGeometry(1, mobile ? 8 : 12, mobile ? 6 : 8);
  bulbs.push(new THREE.Matrix4().compose(new THREE.Vector3(-25.87, 2.12, -89), new THREE.Quaternion(), new THREE.Vector3(.02, .11, .11)));
  const glows = new THREE.InstancedMesh(glowGeometry, glowMaterial, bulbs.length);
  bulbs.forEach((matrix, index) => glows.setMatrixAt(index, matrix));
  glows.computeBoundingSphere();
  group.add(glows);
  // A worn Joker card left on the reading table: the hidden way into "Joker's Last Laugh".
  const cardCanvas = document.createElement("canvas");
  cardCanvas.width = 128; cardCanvas.height = 184;
  const face = cardCanvas.getContext("2d")!;
  face.fillStyle = "#d9d0bc"; face.fillRect(0, 0, 128, 184);
  face.strokeStyle = "#2a1f16"; face.lineWidth = 4; face.strokeRect(6, 6, 116, 172);
  face.fillStyle = "#5a1f8a"; face.font = "700 28px Georgia"; face.fillText("J", 14, 36);
  face.save(); face.translate(114, 148); face.rotate(Math.PI); face.fillText("J", 0, 0); face.restore();
  face.strokeStyle = "#2f7d32"; face.lineWidth = 5;
  face.beginPath(); face.ellipse(64, 86, 30, 26, 0, .15, Math.PI - .15); face.stroke();
  face.fillStyle = "#8c1020"; face.beginPath(); face.arc(52, 74, 4, 0, Math.PI * 2); face.arc(76, 74, 4, 0, Math.PI * 2); face.fill();
  face.fillStyle = "#3a2a1c"; face.font = "italic 11px Georgia"; face.textAlign = "center"; face.fillText("WILD", 64, 140);
  face.fillStyle = "#0000001a"; for (let i = 0; i < 40; i++) face.fillRect((i * 37) % 128, (i * 53) % 184, 3, 2);
  const cardMap = new THREE.CanvasTexture(cardCanvas); cardMap.colorSpace = THREE.SRGBColorSpace;
  const cardMaterial = new THREE.MeshStandardMaterial({ map: cardMap, roughness: .8, emissive: 0x2a1a10, emissiveIntensity: .35 });
  const cardGeometry = new THREE.PlaneGeometry(.5, .72);
  const secretCard = new THREE.Mesh(cardGeometry, cardMaterial);
  secretCard.name = "joker-secret-card";
  // Propped up beside the projector, facing the doorway, half lost among the case folders.
  secretCard.position.set(-26.3, 1.95, -87.8);
  secretCard.rotation.set(0, Math.PI / 2, 0); secretCard.rotateX(-.3); secretCard.rotateZ(.16);
  group.add(secretCard);
  const dimGlow = new THREE.Color(0x5a4630), litGlow = new THREE.Color(0xffc58a);
  let active = false;
  /** The beam, lens and footlights are lit only while the picture house is showing. */
  const setLit = (lit: boolean) => {
    beam.visible = lit;
    glowMaterial.color.copy(lit ? litGlow : dimGlow);
  };
  setLit(false);
  return {
    secretCard,
    setActive(value: boolean) { active = value; screening.setActive(value); setLit(screening.running); },
    update(time: number) {
      if (!active) return;
      // Travel tweens and GSAP's ticker have different clock origins. Media uses one wall clock.
      screening.update(performance.now());
      setLit(screening.running);
      if (!screening.running) return;
      // Rotate just the two seven-part reel assemblies in their existing instance batch.
      for (let reel = 0; reel < 2; reel++) {
        const pivot = new THREE.Vector3(-24.9, 2.7, -89 + (reel ? .42 : -.42));
        const rotation = new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z)
          .multiply(new THREE.Matrix4().makeRotationX(time * (reel ? -.001 : .001)))
          .multiply(new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z));
        for (let i = reelStart + reel * 7; i < reelStart + reel * 7 + 7; i++) batches[1].setMatrixAt(i, rotation.clone().multiply(reels[i].matrix));
      }
      batches[1].instanceMatrix.needsUpdate = true;
    },
    dispose() {
      screening.dispose();
      scene.remove(group);
      batches.forEach(mesh => mesh.dispose());
      boxGeometry.dispose(); reelGeometry.dispose();
      glows.dispose(); glowMaterial.dispose(); glowGeometry.dispose();
      solid.dispose(); beamGeometry.dispose(); beamMaterial.dispose();
      cardMap.dispose(); cardMaterial.dispose(); cardGeometry.dispose();
      backdropMap.dispose(); backdropMaterial.dispose(); backdropGeometry.dispose(); darkMaterial.dispose(); sideGeometry.dispose(); floorGeometry.dispose();
    },
  };
}
