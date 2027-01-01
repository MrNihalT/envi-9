import * as THREE from "three";
import { seeded } from "./asylumTextures";
import { patchMaterial } from "./materialPatch";

/**
 * Surface detail for plain-colour materials. Boxes stretch their UVs and the batched ones share a unit cube, so the
 * texture is projected from three sides in world space (instance matrix included) instead of using UVs.
 *
 * Packed texture: R = height, G = roughness, B = colour (128 leaves the material's own colour unchanged).
 */
export type DetailKind = "stone" | "iron" | "brass" | "wetStone";

function wrapBlob(ctx: CanvasRenderingContext2D, size: number, x: number, y: number, r: number, random: () => number) {
  // An uneven, slightly stretched outline: round dots would look printed.
  const turn = random() * 6.28, stretch = .55 + random() * .45, blob = new Path2D();
  for (let k = 0; k < 9; k++) {
    const angle = k / 9 * Math.PI * 2, reach = r * (.6 + random() * .5);
    const px = Math.cos(angle) * reach, py = Math.sin(angle) * reach * stretch;
    blob.lineTo(px * Math.cos(turn) - py * Math.sin(turn), px * Math.sin(turn) + py * Math.cos(turn));
  }
  // Drawn again across each edge it touches, so the texture tiles without a seam.
  for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
    if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
    ctx.save(); ctx.translate(x + ox, y + oy); ctx.fill(blob); ctx.restore();
  }
}

/** Worn stone and pitted metal from one random layout. Phones only read the colour channel of a smaller copy. */
export function detailTexture(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const random = seeded(6151);
  ctx.fillStyle = "rgb(150,128,128)"; ctx.fillRect(0, 0, size, size);
  // Soot and wear: broad, faint patches.
  for (let i = 0; i < 130; i++) {
    const dark = random() < .52;
    ctx.fillStyle = dark ? "rgba(144,172,84,.13)" : "rgba(156,92,172,.12)";
    wrapBlob(ctx, size, random() * size, random() * size, size * (.05 + random() * .15), random);
  }
  // Pits and chips: sunk, rough and darker, each with a lit lower rim.
  for (let i = 0; i < 420; i++) {
    const x = random() * size, y = random() * size, r = size * (.0015 + random() ** 4 * .02);
    ctx.fillStyle = `rgba(${60 + random() * 50},180,96,.7)`; wrapBlob(ctx, size, x, y, r, random);
  }
  // Hairline cracks.
  ctx.strokeStyle = "rgba(40,200,74,.6)";
  for (let i = 0; i < 12; i++) {
    let x = random() * size, y = random() * size;
    ctx.lineWidth = size / 512 * (1 + random());
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (random() - .5) * size * .07; y += random() * size * .05; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // Fine grain, then centre the colour channel so the average brightness does not move.
  const pixels = ctx.getImageData(0, 0, size, size), data = pixels.data;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (random() - .5) * 26;
    data[i] += grain; data[i + 1] += grain * .5; data[i + 2] += grain * .8; sum += data[i + 2];
  }
  const shift = 128 - sum / (size * size);
  for (let i = 2; i < data.length; i += 4) data[i] += shift;
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 2;
  return texture;
}

const LOOK: Record<DetailKind, { scale: number; colour: number; bump: number; rough: number }> = {
  stone: { scale: .62, colour: 1.05, bump: .014, rough: .2 },
  iron: { scale: 1.5, colour: .9, bump: .008, rough: .5 },
  brass: { scale: 1.3, colour: .85, bump: .004, rough: .5 },
  wetStone: { scale: .4, colour: 1.1, bump: .009, rough: .3 },
};

const vertexHead = /* glsl */`
varying vec3 vDetailPosition;
varying vec3 vDetailNormal;
`;
const vertexBody = /* glsl */`
{
  vec4 detailPosition = vec4( transformed, 1.0 );
  vec3 detailNormal = objectNormal;
  #ifdef USE_INSTANCING
    detailPosition = instanceMatrix * detailPosition;
    detailNormal = mat3( instanceMatrix ) * detailNormal;
  #endif
  #ifndef DETAIL_LOCAL
    detailPosition = modelMatrix * detailPosition;
    detailNormal = mat3( modelMatrix ) * detailNormal;
  #endif
  vDetailPosition = detailPosition.xyz;
  vDetailNormal = normalize( detailNormal );
}
`;
const fragmentHead = /* glsl */`
varying vec3 vDetailPosition;
varying vec3 vDetailNormal;
uniform sampler2D detailMap;
uniform vec4 detailLook; // scale, colour, bump, roughness
vec3 detailSample( vec3 p, vec3 weight, float blur ) {
  return texture2D( detailMap, p.zy, blur ).rgb * weight.x + texture2D( detailMap, p.xz, blur ).rgb * weight.y + texture2D( detailMap, p.xy, blur ).rgb * weight.z;
}
`;
/** Shared by the colour, roughness and normal steps below. The slower second scale hides the repeat; it is read blurred, for its broad patches only. */
const fragmentSample = /* glsl */`
vec3 detailWeight = pow( abs( normalize( vDetailNormal ) ), vec3( 6.0 ) );
detailWeight /= dot( detailWeight, vec3( 1.0 ) );
vec3 detail = detailSample( vDetailPosition * detailLook.x, detailWeight, 0.0 );
vec3 detailWide = detailSample( vDetailPosition * detailLook.x * 0.23 + 0.37, detailWeight, 3.0 );
float detailTone = ( detail.b - 0.502 ) + ( detailWide.b - 0.502 ) * 1.3;
diffuseColor.rgb *= max( 0.0, 1.0 + detailTone * 2.0 * detailLook.y );
`;
const RUST = /* glsl */`
float rust = smoothstep( 0.02, 0.12, detailWide.g - 0.502 + ( detail.g - 0.502 ) * 0.5 );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.085, 0.034, 0.014 ), rust * 0.3 );
`;
const TARNISH = /* glsl */`
float tarnish = smoothstep( 0.0, 0.1, detailWide.g - 0.5 );
diffuseColor.rgb = mix( diffuseColor.rgb * 1.08, diffuseColor.rgb * vec3( 0.55, 0.62, 0.5 ), tarnish * 0.6 );
`;
const PUDDLE = /* glsl */`
float puddle = smoothstep( 0.0, 0.035, 0.49 - detailWide.b ) * smoothstep( 0.8, 0.98, normalize( vDetailNormal ).y );
diffuseColor.rgb *= 0.85 - 0.25 * puddle;
`;
const colourStep: Record<DetailKind, string> = { stone: "", iron: RUST, brass: TARNISH, wetStone: PUDDLE };
const roughStep: Record<DetailKind, string> = {
  stone: "", iron: "roughnessFactor = mix( roughnessFactor, 0.95, rust * 0.7 );", brass: "roughnessFactor = mix( roughnessFactor * 0.8, 0.85, tarnish );",
  wetStone: "roughnessFactor = mix( roughnessFactor + 0.06, 0.07, puddle );",
};
/** Bends the normal by the height's slope on screen, like three's own bump mapping. */
const normalStep = /* glsl */`
{
  float detailHeight = detail.r * detailLook.z FLATTEN;
  vec2 detailSlope = vec2( dFdx( detailHeight ), dFdy( detailHeight ) );
  vec3 sx = dFdx( -vViewPosition ), sy = dFdy( -vViewPosition );
  vec3 r1 = cross( sy, normal ), r2 = cross( normal, sx );
  float det = dot( sx, r1 ) * faceDirection;
  normal = normalize( abs( det ) * normal - sign( det ) * ( detailSlope.x * r1 + detailSlope.y * r2 ) );
}
`;

/**
 * Adds the detail to a lit material in place. `local` keeps the texture fixed to a moving object (the gate leaves).
 * Phones get the colour variation only.
 */
export function addSurfaceDetail(material: THREE.MeshStandardMaterial, kind: DetailKind, map: THREE.Texture, options: { mobile: boolean; local?: boolean }) {
  const { mobile, local } = options;
  const look = LOOK[kind];
  patchMaterial(material, `detail-${kind}-${mobile ? "phone" : "full"}-${local ? "local" : "world"}`, shader => {
    shader.uniforms.detailMap = { value: map };
    shader.uniforms.detailLook = { value: new THREE.Vector4(look.scale, look.colour * (mobile ? .8 : 1), look.bump, look.rough) };
    shader.vertexShader = (local ? "#define DETAIL_LOCAL\n" : "") + shader.vertexShader
      .replace("#include <common>", "#include <common>\n" + vertexHead)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + vertexBody);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\n" + fragmentHead)
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + fragmentSample + (mobile ? "" : colourStep[kind]));
    if (mobile) return;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\nroughnessFactor = clamp( roughnessFactor + ( detail.g - 0.502 ) * detailLook.w, 0.05, 1.0 );\n${roughStep[kind]}`)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + normalStep.replace("FLATTEN", kind === "wetStone" ? "* ( 1.0 - puddle )" : ""));
  });
}
