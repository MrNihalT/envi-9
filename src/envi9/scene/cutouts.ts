import * as THREE from "three";

/** Alpha below these is cut away. Phones keep more, because their plain mipmaps thin the leaves out at a distance. */
export const CUTOFF = { ivy: .45, mask: .45, ivyPhone: .3, maskPhone: .4 };

type Level = { data: Uint8ClampedArray; width: number; height: number };

/** Half-size copy. Colour is averaged by alpha, so empty pixels never tint a leaf's edge. */
function halve({ data, width, height }: Level): Level {
  const w = Math.max(1, width >> 1), h = Math.max(1, height >> 1);
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const i = (Math.min(height - 1, y * 2 + dy) * width + Math.min(width - 1, x * 2 + dx)) * 4;
      const alpha = data[i + 3];
      r += data[i] * alpha; g += data[i + 1] * alpha; b += data[i + 2] * alpha; a += alpha;
    }
    const o = (y * w + x) * 4;
    if (a) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; }
    out[o + 3] = a / 4;
  }
  return { data: out, width: w, height: h };
}

/** Scales a level's alpha until the same share of it survives the cutoff as in the full-size picture. */
function keepCoverage(level: Level, cutoff: number, coverage: number) {
  const { data } = level, counts = new Uint32Array(256), total = data.length / 4;
  for (let i = 3; i < data.length; i += 4) counts[data[i]]++;
  let kept = 0, value = 255;
  while (value > 1 && (kept + counts[value]) / total < coverage) kept += counts[value--];
  const scale = Math.min(4, cutoff * 255 / value);
  if (scale > 1) for (let i = 3; i < data.length; i += 4) data[i] = data[i] * scale;
}

/** Fills see-through pixels with the leaf colour next to them, taken from the next smaller level. */
function bleed(fine: Level, coarse: Level) {
  for (let y = 0; y < fine.height; y++) for (let x = 0; x < fine.width; x++) {
    const i = (y * fine.width + x) * 4;
    if (fine.data[i + 3] > 96) continue;
    const c = (Math.min(coarse.height - 1, y >> 1) * coarse.width + Math.min(coarse.width - 1, x >> 1)) * 4;
    fine.data[i] = coarse.data[c]; fine.data[i + 1] = coarse.data[c + 1]; fine.data[i + 2] = coarse.data[c + 2];
  }
}

/** Loads a cutout picture and builds its own mipmaps, so thin leaves neither vanish far away nor grow dark fringes. */
export function cutoutTexture(url: string, manager: THREE.LoadingManager, cutoff: number) {
  const texture = new THREE.DataTexture(null, 1, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  new THREE.ImageLoader(manager).load(url, image => {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    // Raw pixel uploads start at the bottom row.
    ctx.translate(0, canvas.height); ctx.scale(1, -1);
    ctx.drawImage(image, 0, 0);
    const levels: Level[] = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    let last = levels[0], covered = 0;
    for (let i = 3; i < last.data.length; i += 4) if (last.data[i] >= cutoff * 255) covered++;
    while (last.width > 1 || last.height > 1) levels.push(last = halve(last));
    for (let i = levels.length - 2; i >= 0; i--) bleed(levels[i], levels[i + 1]);
    levels.slice(1).forEach(level => keepCoverage(level, cutoff, covered / (canvas.width * canvas.height)));
    texture.image = levels[0] as unknown as THREE.DataTexture["image"];
    texture.mipmaps = levels as unknown as THREE.DataTexture["mipmaps"];
    texture.needsUpdate = true;
  });
  return texture;
}

/**
 * Turns a picture material into a true cutout: it sorts by depth like solid stone. On desktop the leaf edges are
 * smoothed by the canvas's own multisampling. That mode writes the edge's alpha to the see-through canvas, which
 * would let the page's sky show through, so the blend keeps whatever is already solid behind the edge. It only works
 * if the wall is drawn first: give these meshes CUTOUT_ORDER.
 */
export function makeCutout(material: THREE.Material, cutoff: number, smooth: boolean) {
  material.transparent = false;
  material.depthWrite = true;
  material.alphaTest = cutoff;
  if (!smooth) return;
  material.alphaToCoverage = true;
  material.blending = THREE.CustomBlending;
  material.blendSrc = THREE.OneFactor;
  material.blendDst = THREE.ZeroFactor;
  material.blendSrcAlpha = THREE.OneFactor;
  material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
}
export const CUTOUT_ORDER = 1;

/** A gently bowed plane, so a second ivy layer does not read as a flat card. */
export function bowedPlane(width: number, height: number, depth: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 6, 8);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) / width * 2, down = .5 - position.getY(i) / height;
    position.setZ(i, depth * (1 - across * across) * (.35 + .65 * down) + depth * .3 * Math.sin(down * 7 + across * 2));
  }
  geometry.computeVertexNormals();
  return geometry;
}
