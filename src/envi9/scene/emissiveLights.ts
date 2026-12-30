import * as THREE from "three";

/** A lit pane: brightest a little below the middle, where the flame stands, and darker toward the frame. */
export function paneGlowTexture() {
  const width = 32, height = 64;
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const dx = (x + .5) / width * 2 - 1, dy = ((y + .5) / height - .56) * 2;
    const glow = Math.exp(-(dx * dx * 1.1 + dy * dy * .95));
    const level = Math.round(255 * (.2 + .8 * glow));
    // Cooler parts of the glass are also redder.
    pixels.data.set([level, Math.round(level * (.8 + .2 * glow)), Math.round(level * (.6 + .4 * glow)), 255], (y * width + x) * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export type WindowLevel = "bright" | "dim" | "out";
/** Three fixed levels for the facade windows: someone is awake, someone is asleep, and nobody has lived there for years. */
export const WINDOW_LOOK: Record<WindowLevel, { color: number; intensity: number }> = {
  bright: { color: 0xb9a675, intensity: 1.25 },
  dim: { color: 0x6b5f42, intensity: .34 },
  out: { color: 0x1c211c, intensity: .035 },
};
/** Facade windows from west to east. The cracked one, at x = 10.3, is nearly out. */
export const WINDOW_LEVELS: Record<string, WindowLevel> = {
  "-23.5": "dim", "-20.1": "bright", "-16.8": "out", "-13.5": "dim", "-10.3": "bright", "-7.5": "dim",
  "7.5": "bright", "10.3": "out", "13.5": "dim", "16.8": "bright", "20.1": "dim", "23.5": "out",
};
