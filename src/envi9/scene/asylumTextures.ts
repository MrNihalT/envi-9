import * as THREE from "three";

/** Seeded PRNG (mulberry32): procedural surfaces look the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas2d(width: number, height = width, scale = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, color: boolean, repeat: [number, number] = [1, 1], mobile = false) {
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = mobile ? 2 : 4;
  return texture;
}

/** A PBR-ish set: albedo, optional height (for bumpMap) and roughness, all drawn from the same random layout. */
export type SurfaceSet = { map: THREE.Texture; bump?: THREE.Texture; rough?: THREE.Texture };

/**
 * Chipped institutional plaster over brick. On mobile, skips generating bump/roughness maps
 * to cut main-thread setup time and GPU texture memory while preserving the albedo detail.
 */
export function plasterSurface(seed: number, tint = "#7f8a7c", mobile = false): SurfaceSet {
  const size = 512;
  const scale = mobile ? .75 : 1;
  const color = canvas2d(size, size, scale);
  const height = mobile ? null : canvas2d(size);
  const rough = mobile ? null : canvas2d(size);
  const random = seeded(seed);
  color.ctx.fillStyle = tint; color.ctx.fillRect(0, 0, size, size);
  if (height) { height.ctx.fillStyle = "#b0b0b0"; height.ctx.fillRect(0, 0, size, size); }
  if (rough) { rough.ctx.fillStyle = "#e0e0e0"; rough.ctx.fillRect(0, 0, size, size); }
  // Mottled paint.
  const mottles = mobile ? 320 : 900;
  for (let i = 0; i < mottles; i++) {
    const x = random() * size, y = random() * size, r = 4 + random() * 22;
    color.ctx.fillStyle = `rgba(${random() < .5 ? "30,36,30" : "190,196,170"}, ${.03 + random() * .05})`;
    color.ctx.beginPath(); color.ctx.arc(x, y, r, 0, Math.PI * 2); color.ctx.fill();
  }
  // Chips: small flakes of paint gone, showing darker render underneath, sunk in the height map.
  const chips = mobile ? 40 : 70;
  for (let i = 0; i < chips; i++) {
    const x = random() * size, y = random() * size, w = 3 + random() * 11, h = 2 + random() * 8;
    const path = new Path2D();
    path.moveTo(x, y);
    for (let k = 1; k < 9; k++) {
      const angle = k / 9 * Math.PI * 2;
      path.lineTo(x + Math.cos(angle) * w * (.55 + random() * .5), y + Math.sin(angle) * h * (.55 + random() * .5));
    }
    path.closePath();
    color.ctx.fillStyle = `rgba(${44 + random() * 20}, ${42 + random() * 14}, ${34 + random() * 10}, .55)`;
    color.ctx.fill(path);
    color.ctx.strokeStyle = "#c9cbb855"; color.ctx.lineWidth = 1; color.ctx.stroke(path);
    if (height) { height.ctx.fillStyle = "#505050"; height.ctx.fill(path); }
    if (rough) { rough.ctx.fillStyle = "#f4f4f4"; rough.ctx.fill(path); }
  }
  // Damp streaks run down from the top edge: darker and glossier.
  for (let i = 0; i < 14; i++) {
    const x = random() * size, w = 6 + random() * 26, h = size * (.25 + random() * .7);
    const gradient = color.ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, `rgba(28, 34, 22, ${.08 + random() * .14})`); gradient.addColorStop(1, "rgba(28, 34, 22, 0)");
    color.ctx.fillStyle = gradient; color.ctx.fillRect(x, 0, w, h);
    if (rough) {
      const shine = rough.ctx.createLinearGradient(0, 0, 0, h);
      shine.addColorStop(0, "rgba(70, 70, 70, .8)"); shine.addColorStop(1, "rgba(70, 70, 70, 0)");
      rough.ctx.fillStyle = shine; rough.ctx.fillRect(x, 0, w, h);
    }
  }
  // Hairline cracks.
  color.ctx.strokeStyle = "#1c1f1a99";
  if (height) height.ctx.strokeStyle = "#383838";
  for (let i = 0; i < 9; i++) {
    let x = random() * size, y = random() * size;
    const width = 1 + random() * 1.5;
    color.ctx.lineWidth = width;
    if (height) height.ctx.lineWidth = width;
    color.ctx.beginPath(); color.ctx.moveTo(x, y);
    if (height) { height.ctx.beginPath(); height.ctx.moveTo(x, y); }
    for (let k = 0; k < 7; k++) {
      x += (random() - .5) * 40; y += random() * 34;
      color.ctx.lineTo(x, y);
      if (height) height.ctx.lineTo(x, y);
    }
    color.ctx.stroke();
    if (height) height.ctx.stroke();
  }
  return {
    map: toTexture(color.canvas, true, [1, 1], mobile),
    bump: height ? toTexture(height.canvas, false, [1, 1], mobile) : undefined,
    rough: rough ? toTexture(rough.canvas, false, [1, 1], mobile) : undefined,
  };
}

/** Wet checkered floor tiles: grout sinks in the height map, puddles are near-mirror in roughness. */
export function wetTileSurface(seed: number, light = "#8d9384", dark = "#1d2420", mobile = false): SurfaceSet {
  const size = 512, cells = 8, cell = size / cells;
  const scale = mobile ? .75 : 1;
  const color = canvas2d(size, size, scale);
  const height = mobile ? null : canvas2d(size);
  const rough = mobile ? null : canvas2d(size);
  const random = seeded(seed);
  for (let row = 0; row < cells; row++) for (let column = 0; column < cells; column++) {
    const x = column * cell, y = row * cell;
    const shade = (row + column) % 2 ? dark : light;
    color.ctx.fillStyle = shade; color.ctx.fillRect(x, y, cell, cell);
    color.ctx.fillStyle = `rgba(0,0,0,${random() * .18})`; color.ctx.fillRect(x, y, cell, cell);
    if (height) {
      height.ctx.fillStyle = `rgb(${170 + random() * 30},${170 + random() * 30},${170 + random() * 30})`;
      height.ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
    }
    if (rough) {
      const gloss = Math.round(120 + random() * 40);
      rough.ctx.fillStyle = `rgb(${gloss},${gloss},${gloss})`;
      rough.ctx.fillRect(x, y, cell, cell);
    }
    // Cracked tile.
    if (random() < .12) {
      color.ctx.strokeStyle = "#0b0d0c"; color.ctx.lineWidth = 1.5;
      color.ctx.beginPath(); color.ctx.moveTo(x + random() * cell, y); color.ctx.lineTo(x + random() * cell, y + cell); color.ctx.stroke();
    }
  }
  color.ctx.strokeStyle = "#0e110f"; color.ctx.lineWidth = 3;
  for (let i = 0; i <= cells; i++) {
    color.ctx.beginPath(); color.ctx.moveTo(i * cell, 0); color.ctx.lineTo(i * cell, size); color.ctx.stroke();
    color.ctx.beginPath(); color.ctx.moveTo(0, i * cell); color.ctx.lineTo(size, i * cell); color.ctx.stroke();
  }
  // Puddles: dark, slick blobs.
  for (let i = 0; i < 5; i++) {
    const x = random() * size, y = random() * size, r = 24 + random() * 60;
    if (rough) {
      const puddle = rough.ctx.createRadialGradient(x, y, 0, x, y, r);
      puddle.addColorStop(0, "rgba(14,14,14,1)"); puddle.addColorStop(.75, "rgba(14,14,14,.85)"); puddle.addColorStop(1, "rgba(14,14,14,0)");
      rough.ctx.fillStyle = puddle; rough.ctx.beginPath(); rough.ctx.ellipse(x, y, r * 1.3, r, random() * 3, 0, Math.PI * 2); rough.ctx.fill();
    }
    const tint = color.ctx.createRadialGradient(x, y, 0, x, y, r);
    tint.addColorStop(0, "rgba(10,18,16,.45)"); tint.addColorStop(1, "rgba(10,18,16,0)");
    color.ctx.fillStyle = tint; color.ctx.beginPath(); color.ctx.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); color.ctx.fill();
  }
  return {
    map: toTexture(color.canvas, true, [1, 1], mobile),
    bump: height ? toTexture(height.canvas, false, [1, 1], mobile) : undefined,
    rough: rough ? toTexture(rough.canvas, false, [1, 1], mobile) : undefined,
  };
}

/** Rust-blotched wrought iron: albedo plus a roughness map where rust is matte and worn edges shine. */
export function rustIronSurface(seed: number, mobile = false): SurfaceSet {
  const size = 256;
  const scale = mobile ? .5 : 1;
  const color = canvas2d(size, size, scale);
  const height = mobile ? null : canvas2d(size);
  const rough = mobile ? null : canvas2d(size);
  const random = seeded(seed);
  color.ctx.fillStyle = "#1b1f1d"; color.ctx.fillRect(0, 0, size, size);
  if (height) { height.ctx.fillStyle = "#808080"; height.ctx.fillRect(0, 0, size, size); }
  if (rough) { rough.ctx.fillStyle = "#6a6a6a"; rough.ctx.fillRect(0, 0, size, size); }
  const count = mobile ? 120 : 260;
  for (let i = 0; i < count; i++) {
    const x = random() * size, y = random() * size, r = 1 + random() * random() * 18;
    color.ctx.fillStyle = `rgba(${110 + random() * 50}, ${44 + random() * 22}, ${18 + random() * 10}, ${.25 + random() * .5})`;
    color.ctx.beginPath(); color.ctx.arc(x, y, r, 0, Math.PI * 2); color.ctx.fill();
    if (height) {
      height.ctx.fillStyle = `rgba(200,200,200,${.3 + random() * .4})`;
      height.ctx.beginPath(); height.ctx.arc(x, y, r * .8, 0, Math.PI * 2); height.ctx.fill();
    }
    if (rough) {
      rough.ctx.fillStyle = "rgba(245,245,245,.8)";
      rough.ctx.beginPath(); rough.ctx.arc(x, y, r, 0, Math.PI * 2); rough.ctx.fill();
    }
  }
  return {
    map: toTexture(color.canvas, true, [1, 1], mobile),
    bump: height ? toTexture(height.canvas, false, [1, 1], mobile) : undefined,
    rough: rough ? toTexture(rough.canvas, false, [1, 1], mobile) : undefined,
  };
}

/** Dark mahogany with long grain, used for desks, panelling and shelves. */
export function mahoganyTexture(seed: number, mobile = false) {
  const { canvas, ctx } = canvas2d(512, 256, mobile ? .5 : 1);
  const random = seeded(seed);
  ctx.fillStyle = "#3a1d14"; ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < (mobile ? 80 : 160); i++) {
    const y = random() * 256;
    ctx.strokeStyle = `rgba(${random() < .5 ? "18,8,5" : "92,48,30"}, ${.15 + random() * .3})`;
    ctx.lineWidth = .6 + random() * 2.2;
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, y + Math.sin(x / 70 + i) * 3 + (random() - .5) * 1.5);
    ctx.stroke();
  }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** Rows of worn book spines. One texture covers a shelf unit; repeat it to fill longer runs. */
export function bookSpineTexture(seed: number, mobile = false) {
  const { canvas, ctx } = canvas2d(512, 512, mobile ? .5 : 1);
  const random = seeded(seed);
  ctx.fillStyle = "#170d09"; ctx.fillRect(0, 0, 512, 512);
  const shelves = 4, shelf = 512 / shelves;
  const palette = ["#5b1f1a", "#2d3b2a", "#3c2f1e", "#1f2b36", "#6b5a3a", "#4a1730", "#2b2620", "#7a6d4e"];
  for (let row = 0; row < shelves; row++) {
    let x = 4;
    const floor = (row + 1) * shelf - 10;
    while (x < 508) {
      const w = 9 + random() * 16, h = shelf * (.62 + random() * .3);
      if (random() < .06) { x += w; continue; } // a missing book
      const lean = random() < .07 ? (random() - .5) * .25 : 0;
      ctx.save(); ctx.translate(x, floor); ctx.rotate(lean);
      ctx.fillStyle = palette[Math.floor(random() * palette.length)];
      ctx.fillRect(0, -h, w, h);
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(w - 2, -h, 2, h);
      ctx.fillStyle = "rgba(214,186,120,.6)";
      ctx.fillRect(2, -h + 10, w - 4, 2); ctx.fillRect(2, -h * .3, w - 4, 2);
      ctx.restore();
      x += w + .5;
    }
    ctx.fillStyle = "#2a160e"; ctx.fillRect(0, floor, 512, 10);
  }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** Front of an iron filing cabinet bank: drawers with brass label holders. */
export function drawerTexture(seed: number, mobile = false) {
  const { canvas, ctx } = canvas2d(256, 512, mobile ? .5 : 1);
  const random = seeded(seed);
  ctx.fillStyle = "#2c3530"; ctx.fillRect(0, 0, 256, 512);
  const rows = 8, columns = 2, w = 256 / columns, h = 512 / rows;
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const x = column * w, y = row * h;
    ctx.fillStyle = `rgb(${52 + random() * 14}, ${62 + random() * 12}, ${56 + random() * 10})`;
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
    ctx.strokeStyle = "#11161399"; ctx.lineWidth = 3; ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    ctx.fillStyle = "#b08f57"; ctx.fillRect(x + w / 2 - 18, y + 14, 36, 14);
    ctx.fillStyle = "#e8dcb8"; ctx.fillRect(x + w / 2 - 15, y + 16, 30, 10);
    ctx.fillStyle = "#8d7448"; ctx.fillRect(x + w / 2 - 14, y + h - 22, 28, 6);
    if (random() < .3) { ctx.fillStyle = "rgba(120,52,22,.5)"; ctx.fillRect(x + 5 + random() * 60, y + 5, 10 + random() * 30, h - 10); }
  }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** A faded oriental rug for the office. */
export function rugTexture(seed: number, mobile = false) {
  const { canvas, ctx } = canvas2d(512, 384, mobile ? .5 : 1);
  const random = seeded(seed);
  ctx.fillStyle = "#4a1418"; ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "#b18c4f"; ctx.lineWidth = 10; ctx.strokeRect(18, 18, 476, 348);
  ctx.strokeStyle = "#1e2a35"; ctx.lineWidth = 22; ctx.strokeRect(44, 44, 424, 296);
  ctx.fillStyle = "#6a2a22";
  ctx.beginPath(); ctx.ellipse(256, 192, 150, 96, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a96a"; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(256, 192, 150 - i * 11, 96 - i * 7, 0, 0, Math.PI * 2); ctx.globalAlpha = .25; ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < (mobile ? 450 : 1800); i++) { ctx.fillStyle = `rgba(0,0,0,${random() * .18})`; ctx.fillRect(random() * 512, random() * 384, 2 + random() * 6, 1 + random() * 3); }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** Radial inlaid floor for the rotunda: rings and a compass star. */
export function rotundaFloorTexture(mobile = false) {
  const { canvas, ctx } = canvas2d(1024, 1024, mobile ? .5 : 1);
  const c = 512;
  ctx.fillStyle = "#1b211d"; ctx.fillRect(0, 0, 1024, 1024);
  for (let ring = 0; ring < 9; ring++) {
    ctx.strokeStyle = ring % 2 ? "#4c4a3c" : "#7b7257"; ctx.lineWidth = ring % 3 === 0 ? 10 : 4;
    ctx.beginPath(); ctx.arc(c, c, 500 - ring * 52, 0, Math.PI * 2); ctx.stroke();
  }
  for (let ray = 0; ray < 32; ray++) {
    const angle = ray / 32 * Math.PI * 2;
    ctx.strokeStyle = "#3a3b30"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(c + Math.cos(angle) * 140, c + Math.sin(angle) * 140); ctx.lineTo(c + Math.cos(angle) * 500, c + Math.sin(angle) * 500); ctx.stroke();
  }
  ctx.fillStyle = "#9a8a5c";
  for (let point = 0; point < 8; point++) {
    const angle = point / 8 * Math.PI * 2, long = point % 2 ? 150 : 260;
    ctx.beginPath(); ctx.moveTo(c, c);
    ctx.lineTo(c + Math.cos(angle - .12) * 60, c + Math.sin(angle - .12) * 60);
    ctx.lineTo(c + Math.cos(angle) * long, c + Math.sin(angle) * long);
    ctx.lineTo(c + Math.cos(angle + .12) * 60, c + Math.sin(angle + .12) * 60);
    ctx.closePath(); ctx.fill();
  }
  const random = seeded(77);
  for (let i = 0; i < (mobile ? 750 : 3000); i++) { ctx.fillStyle = `rgba(0,0,0,${random() * .2})`; ctx.fillRect(random() * 1024, random() * 1024, 3, 3); }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** Stencilled warning text or a brass room plaque. */
/**
 * Paper sponsor card with a brass rule. The sponsor name is drawn first as a fallback; the logo replaces it
 * once loaded, fitted inside the margins at its own aspect ratio. The logos are dark or coloured, so paper keeps them legible.
 */
export function sponsorCardTexture(name: string, logo: string, mobile = false, width = 512, height = 320) {
  const { canvas, ctx } = canvas2d(width, height, mobile ? .75 : 1);
  const paint = () => {
    ctx.fillStyle = "#efe7d3"; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#8a6a36"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, width - 8, height - 8);
    ctx.strokeStyle = "#b89a62"; ctx.lineWidth = 2; ctx.strokeRect(18, 18, width - 36, height - 36);
  };
  paint();
  ctx.fillStyle = "#2a2116"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `700 ${height * .14}px Cinzel, Georgia, serif`;
  ctx.fillText(name.toUpperCase(), width / 2, height / 2, width * .8);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 1 : 4;
  if (!logo) return texture;
  const image = new Image();
  image.decoding = "async";
  image.onload = () => {
    const boxW = width * .78, boxH = height * .66;
    const aspect = (image.naturalWidth || boxW) / (image.naturalHeight || boxH);
    const w = Math.min(boxW, boxH * aspect), h = w / aspect;
    paint();
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    texture.needsUpdate = true;
  };
  image.src = logo;
  return texture;
}

export function labelTexture(text: string, style: "stencil" | "plaque", mobile = false, width = 1024, height = 256) {
  const { canvas, ctx } = canvas2d(width, height, mobile ? .5 : 1);
  if (style === "plaque") {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#c6a56a"); gradient.addColorStop(1, "#7a5d31");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#3b2a12"; ctx.lineWidth = 10; ctx.strokeRect(14, 14, width - 28, height - 28);
    ctx.fillStyle = "#24180a";
    ctx.font = `700 ${height * .42}px Cinzel, Georgia, serif`;
  } else {
    ctx.fillStyle = "rgba(0,0,0,0)"; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#d9c34a";
    ctx.font = `${height * .55}px Anton, Impact, sans-serif`;
  }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + 4, width * .9);
  if (style === "stencil") {
    // Spray gaps: erase a few bars across the letters.
    ctx.globalCompositeOperation = "destination-out";
    const random = seeded(text.length * 31);
    for (let i = 0; i < 40; i++) { ctx.fillRect(random() * width, random() * height, 4 + random() * 10, 2 + random() * 6); }
    ctx.globalCompositeOperation = "source-over";
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 1 : 4;
  return texture;
}

/** Scratched tally marks for cell walls (transparent background). */
export function tallyTexture(seed: number, mobile = false) {
  const { canvas, ctx } = canvas2d(512, 256, mobile ? .5 : 1);
  const random = seeded(seed);
  ctx.strokeStyle = "rgba(220, 220, 200, .55)"; ctx.lineCap = "round";
  let x = 20, y = 30;
  for (let group = 0; group < 22; group++) {
    for (let mark = 0; mark < 4; mark++) {
      ctx.lineWidth = 2 + random() * 1.5;
      ctx.beginPath(); ctx.moveTo(x + mark * 9, y + random() * 4); ctx.lineTo(x + mark * 9 + (random() - .5) * 4, y + 42); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - 4, y + 34); ctx.lineTo(x + 34, y + 8); ctx.stroke();
    x += 58;
    if (x > 470) { x = 20 + random() * 20; y += 66; }
  }
  return toTexture(canvas, true, [1, 1], mobile);
}

/** Vertical alpha falloff for additive light shafts: bright at the source, gone at the floor. */
export function shaftTexture() {
  const { canvas, ctx } = canvas2d(64, 256);
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "rgba(255,255,255,.9)");
  gradient.addColorStop(.5, "rgba(255,255,255,.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 256);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/** Soft teardrop flame on a transparent background, hot white core to orange edge. */
export function flameTexture() {
  const { canvas, ctx } = canvas2d(128, 256);
  const body = new Path2D();
  body.moveTo(64, 6);
  body.bezierCurveTo(98, 80, 124, 150, 110, 200);
  body.bezierCurveTo(98, 244, 30, 244, 18, 200);
  body.bezierCurveTo(4, 150, 30, 80, 64, 6);
  const glow = ctx.createRadialGradient(64, 190, 6, 64, 170, 120);
  glow.addColorStop(0, "rgba(255,246,214,1)");
  glow.addColorStop(.35, "rgba(255,176,64,.95)");
  glow.addColorStop(.75, "rgba(214,72,18,.6)");
  glow.addColorStop(1, "rgba(120,20,0,0)");
  ctx.fillStyle = glow;
  ctx.fill(body);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A pale moonlit window pane with leaded gothic tracery (used on emissive plane meshes). */
export function gothicWindowTexture(mobile = false) {
  const { canvas, ctx } = canvas2d(256, 512, mobile ? .5 : 1);
  const glow = ctx.createLinearGradient(0, 0, 0, 512);
  glow.addColorStop(0, "#c7dde0"); glow.addColorStop(1, "#6f8f96");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.moveTo(0, 512); ctx.lineTo(0, 150); ctx.quadraticCurveTo(0, 0, 128, 0); ctx.quadraticCurveTo(256, 0, 256, 150); ctx.lineTo(256, 512); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#141a19"; ctx.lineWidth = 8;
  ctx.stroke();
  for (const x of [85, 171]) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 512); ctx.stroke(); }
  for (let y = 180; y < 512; y += 82) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  ctx.lineWidth = 4;
  for (let y = 180; y < 512; y += 41) for (let x = 0; x < 256; x += 43) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 43, y + 41); ctx.stroke(); }
  return toTexture(canvas, true, [1, 1], mobile);
}
