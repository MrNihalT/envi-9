import * as THREE from "three";

/**
 * Painterly character materials. They extend MeshToonMaterial (one cheap diffuse lighting pass, no PBR) with
 * three small additions, all inside the same fragment shader:
 *  - the light/shadow boundary is offset by a brush-stroke texture, so terminators break into brush marks;
 *  - shadows shift towards a painted tint (violet in Gotham, teal in the asylum) instead of going grey;
 *  - a soft rim of the scene's neon colour, broken by bristle streaks.
 * Every material shares one compiled program per renderer (see customProgramCacheKey).
 */

const GRADIENT = THREE.ShaderChunk.gradientmap_pars_fragment.replace(
  "float dotNL = dot( normal, lightDirection );",
  "float dotNL = dot( normal, lightDirection ) + paintBrush;",
);

/** A soft four-step ramp: gouache-like bands without hard cel edges. */
export function paintRamp() {
  const ramp = new THREE.DataTexture(new Uint8Array([46, 46, 46, 255, 92, 92, 92, 255, 150, 150, 150, 255, 214, 214, 214, 255, 255, 255, 255, 255]), 5, 1, THREE.RGBAFormat);
  ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

export type PaintOptions = {
  color?: number;
  map?: THREE.Texture | null;
  brush: THREE.Texture;
  ramp: THREE.Texture;
  /** Brush texture repeats across the surface UVs. */
  brushScale?: number;
  /** How far brush marks push the light boundary (0 = clean toon edge). */
  brushAmount?: number;
  /** Colour shadows drift towards. */
  shade?: number;
  rim?: number;
  rimStrength?: number;
  /** Value variation painted into the base colour. */
  vary?: number;
  emissive?: number;
  emissiveIntensity?: number;
  side?: THREE.Side;
  /** Multiply by the geometry's colour attribute (many small parts share one material and draw call). */
  vertexColors?: boolean;
};

export function painterlyMaterial(o: PaintOptions) {
  const material = new THREE.MeshToonMaterial({
    color: o.color ?? 0xffffff,
    map: o.map ?? null,
    gradientMap: o.ramp,
    emissive: o.emissive ?? 0,
    emissiveIntensity: o.emissiveIntensity ?? (o.emissive ? 1 : 0),
    side: o.side ?? THREE.FrontSide,
    vertexColors: o.vertexColors ?? false,
  });
  const uniforms = {
    brushMap: { value: o.brush },
    brushScale: { value: o.brushScale ?? 2 },
    brushAmount: { value: o.brushAmount ?? .32 },
    shadeTint: { value: new THREE.Color(o.shade ?? 0xc8bcff) },
    rimColor: { value: new THREE.Color(o.rim ?? 0xb98cff).multiplyScalar(o.rimStrength ?? .3) },
    paintVary: { value: o.vary ?? .16 },
  };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <uv_pars_vertex>", "#include <uv_pars_vertex>\nuniform float brushScale;\nvarying vec2 vPaintUv;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvPaintUv = uv * brushScale;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <gradientmap_pars_fragment>", `uniform sampler2D brushMap;
uniform float brushAmount;
uniform float paintVary;
uniform vec3 shadeTint;
uniform vec3 rimColor;
varying vec2 vPaintUv;
float paintBrush = 0.0;
${GRADIENT}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
vec4 paintStroke = texture2D( brushMap, vPaintUv );
paintBrush = ( paintStroke.r - 0.5 ) * brushAmount;
diffuseColor.rgb *= 1.0 - paintVary * 0.5 + paintStroke.g * paintVary;`)
      .replace("#include <opaque_fragment>", `float paintLit = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
float paintBase = max( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.04 );
float paintShadow = 1.0 - clamp( paintLit / paintBase, 0.0, 1.0 );
outgoingLight = mix( outgoingLight, outgoingLight * shadeTint, paintShadow * 0.7 );
float paintFacing = clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 );
outgoingLight += rimColor * pow( 1.0 - paintFacing, 3.0 ) * ( 0.45 + paintStroke.b * 1.1 );
#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => "envi9-painterly-1";
  material.userData.paint = uniforms;
  return material;
}

/**
 * Hand-inked outline: the mesh's own geometry pushed out along its normals and drawn back-faced. The push
 * varies with a cheap positional noise, so the line swells and thins like a brush pen instead of being uniform.
 */
export function inkMaterial(color: number, width: number, wobble = .55) {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  const uniforms = { inkWidth: { value: width }, inkWobble: { value: wobble } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float inkWidth;\nuniform float inkWobble;")
      .replace("#include <begin_vertex>", `vec3 transformed = vec3( position );
float inkNoise = sin( dot( position, vec3( 17.3, 11.9, 13.7 ) ) ) * sin( dot( position, vec3( -7.1, 19.4, 5.3 ) ) );
transformed += normalize( normal ) * inkWidth * ( 1.0 + inkWobble * inkNoise );`);
  };
  material.customProgramCacheKey = () => "envi9-ink-1";
  material.userData.noShadow = true;
  material.userData.ink = true;
  material.userData.width = width;
  material.userData.wobble = wobble;
  return material;
}
