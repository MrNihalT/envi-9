import * as THREE from "three";
import { paintBrushField, paintFabric, paintHair, paintSkin, seeded, type FabricSpec, type SkinSpec } from "./brush";
import { inkMaterial, painterlyMaterial, paintRamp, type PaintOptions } from "./material";

/** Hooks that hand created resources to the owning game's disposal lists. */
export type Own = {
  texture?: (t: THREE.Texture) => void;
  material?: (m: THREE.Material) => void;
  geometry?: (g: THREE.BufferGeometry) => void;
};

export type KitOptions = {
  /** Edge length of painted textures (power of two). */
  size: number;
  /** Shadow tint and rim colour that tie the characters to the scene's lighting. */
  shade: number;
  rim: number;
  rimStrength: number;
  ink: number;
  inkWidth: number;
  brushAmount?: number;
  anisotropy?: number;
  own?: Own;
};

/**
 * One painterly character kit per scene: a shared brush field and ramp, cached painted textures and
 * materials, and the ink outline. Everything it creates is owned (handed to `own`, or disposed by `dispose`).
 */
export function createPaintKit(o: KitOptions) {
  const textures = new Set<THREE.Texture>(), materials = new Set<THREE.Material>(), geometries = new Set<THREE.BufferGeometry>();
  const keepT = <T extends THREE.Texture>(t: T) => { if (o.own?.texture) o.own.texture(t); else textures.add(t); return t; };
  const keepM = <M extends THREE.Material>(m: M) => { if (o.own?.material) o.own.material(m); else materials.add(m); return m; };
  const keepG = <G extends THREE.BufferGeometry>(g: G) => { if (o.own?.geometry) o.own.geometry(g); else geometries.add(g); return g; };

  const brushSize = Math.min(256, o.size);
  const brush = keepT(new THREE.DataTexture(paintBrushField(brushSize), brushSize, brushSize, THREE.RGBAFormat));
  brush.wrapS = brush.wrapT = THREE.RepeatWrapping;
  brush.magFilter = THREE.LinearFilter; brush.minFilter = THREE.LinearMipmapLinearFilter; brush.generateMipmaps = true;
  brush.needsUpdate = true;
  const ramp = keepT(paintRamp());
  const ink = keepM(inkMaterial(o.ink, o.inkWidth));
  /** A thinner line for eyelids, brows and other small features. */
  const fineInk = keepM(inkMaterial(o.ink, o.inkWidth * .42, .35));

  const canvasTexture = (draw: (ctx: CanvasRenderingContext2D, size: number) => void, size = o.size) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    draw(canvas.getContext("2d")!, size);
    const t = keepT(new THREE.CanvasTexture(canvas));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = o.anisotropy ?? 1;
    return t;
  };

  /** Painted canvases are shared by every material that uses the same paint (sides or repeats may differ). */
  const canvases = new Map<string, THREE.CanvasTexture>();
  const painted = (key: string, draw: (ctx: CanvasRenderingContext2D, size: number) => void, size = o.size) => {
    let t = canvases.get(key);
    if (!t) { t = canvasTexture(draw, size); canvases.set(key, t); }
    return t;
  };
  const cache = new Map<string, THREE.Material>();
  const cached = <M extends THREE.Material>(key: string, make: () => M) => {
    let m = cache.get(key) as M | undefined;
    if (!m) { m = keepM(make()); cache.set(key, m); }
    return m;
  };
  const base = (extra: Partial<PaintOptions>): PaintOptions => ({ brush, ramp, shade: o.shade, rim: o.rim, rimStrength: o.rimStrength, brushAmount: o.brushAmount, ...extra });
  let seed = 101;

  return {
    brush, ramp, ink, fineInk,
    rand: seeded(77),
    geometry: keepG,
    texture: canvasTexture,
    /** A plain painted colour (brush shading only, no texture). */
    paint(color: number, extra: Partial<PaintOptions> = {}) {
      return cached(`p${color}-${extra.side ?? 0}-${extra.emissive ?? 0}-${extra.rimStrength ?? ""}`, () => painterlyMaterial(base({ color, brushScale: 3, ...extra })));
    },
    /** Painted cloth; `repeat` tiles the texture over the garment. */
    fabric(spec: FabricSpec, repeat: [number, number] = [2, 2], extra: Partial<PaintOptions> = {}) {
      const paintKey = JSON.stringify(spec);
      return cached(`f${paintKey}-${repeat}-${extra.side ?? 0}-${extra.rimStrength ?? ""}`, () => {
        const shared = painted(paintKey, (ctx, size) => paintFabric(ctx, size, { seed: seed++, ...spec }));
        // Each material gets its own view of the shared canvas so repeats can differ.
        const map = shared.clone();
        keepT(map);
        map.repeat.set(...repeat);
        return painterlyMaterial(base({ map, brushScale: repeat[0] * 1.5, vary: .26, ...extra }));
      });
    },
    skin(spec: SkinSpec, extra: Partial<PaintOptions> = {}) {
      return cached(`s${JSON.stringify(spec)}`, () => {
        const map = canvasTexture((ctx, size) => paintSkin(ctx, size, spec), Math.min(o.size, 512));
        map.wrapS = THREE.RepeatWrapping; map.wrapT = THREE.ClampToEdgeWrapping;
        return painterlyMaterial(base({ map, brushScale: 1.5, brushAmount: (o.brushAmount ?? .32) * .7, vary: .1, ...extra }));
      });
    },
    hair(color: number, extra: Partial<PaintOptions> = {}) {
      return cached(`h${color}`, () => {
        const map = canvasTexture((ctx, size) => paintHair(ctx, size, color, seed++), Math.min(o.size, 256));
        return painterlyMaterial(base({ map, brushScale: 2, brushAmount: (o.brushAmount ?? .32) * 1.2, rimStrength: o.rimStrength * 1.4, ...extra }));
      });
    },
    /**
     * The shared vertex-coloured paint: small parts in plain colours (shoes, buttons, eyes, lips, gun parts)
     * carry their colour in the geometry, so a whole joint draws them in one call.
     */
    tinted: keepM(painterlyMaterial(base({ vertexColors: true, brushScale: 3 }))),
    /** Unlit colour for eye highlights and glowing bits. */
    flat(color: number) {
      return cached(`b${color}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    },
    dispose() {
      textures.forEach(t => t.dispose()); materials.forEach(m => m.dispose()); geometries.forEach(g => g.dispose());
    },
  };
}

export type PaintKit = ReturnType<typeof createPaintKit>;
