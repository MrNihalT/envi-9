import * as THREE from "three";

/** Built on first room entry. One image atlas and two instanced prop batches. */
export function buildArchiveExhibit(scene: THREE.Scene, mobile: boolean) {
  let disposed = false;
  const group = new THREE.Group();
  group.name = "ENVI memory collection";
  scene.add(group);
  const canvas = document.createElement("canvas");
  const width = mobile ? 1024 : 1536;
  canvas.width = width;
  canvas.height = width * .55;
  const ctx = canvas.getContext("2d")!;
  const scale = width / 1536;
  ctx.scale(scale, scale);
  ctx.fillStyle = "#202a23";
  ctx.fillRect(0, 0, 1536, 845);
  ctx.strokeStyle = "#a99b70";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 1508, 817);
  ctx.strokeStyle = "#a99b7055";
  ctx.strokeRect(24, 24, 1488, 797);
  ctx.fillStyle = "#d9cbab";
  ctx.font = "20px Georgia";
  ctx.fillText("THE OLD DECK / COLLECTED MOMENTS", 65, 67);
  ctx.font = "bold 65px Georgia";
  ctx.fillText("ENVI. Remembered.", 62, 142);
  ctx.font = "italic 22px Georgia";
  ctx.fillStyle = "#c1caa9";
  ctx.fillText("The stages. The people. The moments that stayed.", 65, 183);
  ctx.strokeStyle = "#a99b7070";
  ctx.beginPath(); ctx.moveTo(65, 207); ctx.lineTo(1471, 207); ctx.stroke();
  ctx.font = "18px Georgia";
  ctx.fillStyle = "#ccbd9b";
  ctx.fillText("PHOTOGRAPHS & FILM STILLS FROM PREVIOUS ENVI EVENTS", 65, 797);
  // A printed film border and collection seal add detail without another texture or mesh.
  for (const y of [225, 485]) {
    ctx.fillStyle = "#101a15";
    ctx.fillRect(48, y, 1440, 252);
    ctx.fillStyle = "#b4ad88";
    for (let x = 57; x < 1480; x += 34) {
      ctx.fillRect(x, y + 3, 15, 5);
      ctx.fillRect(x, y + 243, 15, 5);
    }
  }
  ctx.save();
  ctx.translate(1370, 118); ctx.rotate(-.12);
  ctx.strokeStyle = "#d2c28d"; ctx.lineWidth = 2;
  for (const radius of [57, 65]) { ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke(); }
  ctx.textAlign = "center"; ctx.fillStyle = "#d2c28d";
  ctx.font = "bold 23px Georgia"; ctx.fillText("ENVI", 0, -8);
  ctx.font = "15px Georgia"; ctx.fillText("COLLECTION", 0, 16);
  ctx.restore();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = mobile ? 1 : 2;
  const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  const geometry = new THREE.PlaneGeometry(13.8, 7.59);
  const display = new THREE.Mesh(geometry, material);
  display.position.set(-33.8, 5.2, -89);
  display.rotation.y = Math.PI / 2;
  group.add(display);

  // Draw all mounts immediately, so unavailable images leave deliberate paper cards.
  const moments = [
    ["/card/envipr1.webp", "ON STAGE", -.025],
    ["/card/envi-abt7.2.webp", "FROM THE FILM REEL", .018],
    ["/card/envipr3.webp", "BETWEEN EVENTS", -.018],
    ["/card/envi-abt7.3.webp", "FESTIVAL FRAGMENTS", .02],
    ["/card/envi-abt7.4.webp", "THE ENVI TAPES", -.018],
    ["/card/envi-abt7.5.webp", "ONE MORE MEMORY", .022],
  ] as const;
  const requests: HTMLImageElement[] = [];
  moments.forEach(([src, caption, tilt], index) => {
    const x = 70 + index % 3 * 475, y = 235 + Math.floor(index / 3) * 260;
    const mount = (image?: HTMLImageElement) => {
      ctx.save();
      ctx.translate(x + 220, y + 115);
      ctx.rotate(tilt);
      ctx.fillStyle = "#070e0a80"; ctx.fillRect(-212, -103, 445, 240);
      ctx.fillStyle = "#e8dec7"; ctx.fillRect(-220, -115, 440, 240);
      ctx.fillStyle = "#26382d"; ctx.fillRect(-208, -103, 416, 190);
      if (image) {
        // Preserve the entire photograph inside its mount.
        const fit = Math.min(416 / image.naturalWidth, 190 / image.naturalHeight);
        const w = image.naturalWidth * fit, h = image.naturalHeight * fit;
        ctx.drawImage(image, -w / 2, -103 + (190 - h) / 2, w, h);
      } else {
        ctx.fillStyle = "#a9b28d"; ctx.font = "italic 27px Georgia";
        ctx.fillText("From the ENVI collection", -155, 0);
      }
      ctx.fillStyle = "#314435"; ctx.font = "bold 16px Georgia";
      ctx.fillText(caption, -202, 112);
      ctx.fillStyle = "#bcae7799"; ctx.fillRect(-43, -124, 86, 22);
      ctx.restore();
      map.needsUpdate = true;
    };
    mount();
    const image = new Image();
    image.decoding = "async";
    image.onload = () => { if (!disposed) mount(image); };
    image.src = src;
    requests.push(image);
  });

  // Shared solid geometry keeps the added props to two draw calls.
  const props: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  const reels: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  const part = (list: typeof props, position: [number, number, number], size: [number, number, number], color: number, rotation = new THREE.Euler()) => {
    list.push({ matrix: new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(rotation), new THREE.Vector3(...size)), color: new THREE.Color(color) });
  };
  // Walnut surround, brass corners and a long exhibition ledge.
  for (const dz of [-7.02, 7.02]) part(props, [-33.9, 5.2, -89 + dz], [.25, 7.9, .18], 0x382b20);
  for (const y of [1.3, 9.1]) part(props, [-33.9, y, -89], [.25, .18, 14.2], 0x382b20);
  part(props, [-33.3, 1.12, -89], [1.1, .18, 14.6], 0x443526);
  // An inlaid aisle leads the eye toward the photographs, leaving the room open.
  part(props, [-25.6, .135, -89], [15.2, .018, 3.5], 0x263b31);
  for (const z of [-90.76, -87.24]) part(props, [-25.6, .15, z], [15.2, .012, .045], 0xa39465);
  for (const x of [-31.5, -29.5, -27.5, -23.5, -21.5, -19.5]) {
    part(props, [x, .16, -89], [.18, .015, .18], 0xb4a071, new THREE.Euler(0, Math.PI / 4, 0));
  }
  // Small projector with two metal reels and a brass lens, facing the memory wall.
  part(props, [-25, 2.07, -89], [1.15, .8, .7], 0x25332d);
  part(props, [-25, 1.7, -89], [1.5, .1, .95], 0x161c18);
  part(props, [-25.7, 2.12, -89], [.3, .34, .34], 0xb5a171);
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
  return {
    dispose() {
      disposed = true;
      requests.forEach(image => { image.onload = null; });
      scene.remove(group);
      batches.forEach(mesh => mesh.dispose());
      geometry.dispose(); boxGeometry.dispose(); reelGeometry.dispose();
      map.dispose(); material.dispose(); solid.dispose();
    },
  };
}


