import * as THREE from "three";
import { seeded } from "./asylumTextures";
import { LANTERN, PILLARS, YARD } from "./estateLayout";
import { addEstateLook } from "./estateSurface";
import { patchMaterial } from "./materialPatch";
import { air } from "./storm";

/** One tile of cobbles covers this many metres. */
const TILE = 2;
/**
 * Worn cobbles in a running bond, tiling every 2 m. R = height (1 on top of a stone), G and B = slope along x and z,
 * A = a tone of its own for every stone.
 */
export function cobbleTexture(size: number) {
  const rows = 6, columns = 5, random = seeded(2713);
  const stones = Array.from({ length: rows * columns }, () => ({ top: .8 + random() * .2, tilt: [(random() - .5) * .22, (random() - .5) * .22], tone: random(), inset: [random() * .035, random() * .035, random() * .03, random() * .03], round: .045 + random() * .05 }));
  const grid = Array.from({ length: 32 * 32 }, random), rough = (u: number, v: number) => {
    const x = u * 32, y = v * 32, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, at = (a: number, b: number) => grid[(b % 32) * 32 + a % 32];
    return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
  };
  const height = new Float32Array(size * size), tone = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, row = Math.floor(v * rows), shifted = u * columns + (row % 2 ? .5 : 0) + 1e-6, column = Math.floor(shifted) % columns;
    const stone = stones[row * columns + column], wobble = (rough(u * 2 % 1, v * 2 % 1) + rough(u * 5 % 1, v * 5 % 1) * .6 - .8) * .09;
    // Position in the stone, in metres from its middle, and the distance to its rounded outline.
    const px = (shifted % 1 - .5) * (TILE / columns), pz = (v * rows % 1 - .5) * (TILE / rows);
    const halfX = TILE / columns / 2 - .009 - stone.inset[px < 0 ? 0 : 1] * .5, halfZ = TILE / rows / 2 - .009 - stone.inset[pz < 0 ? 2 : 3] * .5;
    const qx = Math.abs(px) - halfX + stone.round, qz = Math.abs(pz) - halfZ + stone.round;
    const inside = stone.round - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0) + wobble * .25;
    const body = Math.min(1, Math.max(0, inside / .034)), dome = 1 - (1 - body) ** 2;
    height[y * size + x] = Math.max(.06 + rough(u * 3 % 1, v * 3 % 1) * .12, dome * (stone.top + px * stone.tilt[0] + pz * stone.tilt[1] + wobble * 1.4));
    tone[y * size + x] = dome > .2 ? .25 + stone.tone * .6 + wobble * 1.6 : .12;
  }
  const data = new Uint8Array(size * size * 4), slope = size / TILE * .035 / 2;
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    const at = (dx: number, dy: number) => height[((y + dy + size) % size) * size + (x + dx + size) % size];
    data[i] = 255 * height[y * size + x];
    data[i + 1] = 255 * Math.min(1, Math.max(0, .5 - (at(1, 0) - at(-1, 0)) * slope * .5));
    data[i + 2] = 255 * Math.min(1, Math.max(0, .5 - (at(0, 1) - at(0, -1)) * slope * .5));
    data[i + 3] = 255 * Math.min(1, tone[y * size + x]);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const smooth = THREE.MathUtils.smoothstep;
/** What the weather left on a point: red = wet, green = moss, blue = soot. */
function paint(x: number, y: number, z: number, onWall: boolean, random: () => number): [number, number, number] {
  const edge = YARD.wallX - Math.abs(x), drying = THREE.MathUtils.lerp(1, .2, smooth(-z, 34, 56));
  const patch = Math.sin(x * .9 + z * .43) * .5 + Math.sin(z * 1.1 - x * .37) * .5, jitter = random() * .14 - .07;
  if (onWall) return [
    // Soaked under the gutter and at the foot, drier between.
    drying * Math.min(1, .35 + .6 * smooth(y, 6.2, 8.2) + .5 * smooth(-y, -1.4, 0)) + jitter,
    .85 * smooth(-y, -1.7, -.1) + .25 * smooth(y, 7, 8.3) * (patch > 0 ? 1 : 0) + jitter,
    .35 * smooth(Math.cos((z - 9) / 7 * Math.PI * 2), .75, 1) * smooth(y, 3.4, 4.6) * (1 - smooth(y, 4.8, 6.6)),
  ];
  // Water gathers along the middle and in the gutters; moss keeps to the edges.
  return [
    drying * Math.min(1, .72 + .2 * patch + .2 * smooth(-Math.abs(x), -3.5, 0) + .25 * smooth(-edge, -1.1, -.3)) + jitter,
    Math.min(1, .9 * smooth(-edge, -2.3, -.2) + .22 * Math.max(0, patch)) + jitter,
    .3 * smooth(-Math.hypot(x, z - 7.7), -3, 0) + .25 * smooth(-Math.hypot(x, z - YARD.frontZ), -3, 0),
  ];
}
function painted(geometry: THREE.BufferGeometry, onWall: boolean) {
  const position = geometry.attributes.position, data = new Float32Array(position.count * 3), random = seeded(onWall ? 311 : 173);
  for (let i = 0; i < position.count; i++) paint(position.getX(i), position.getY(i), position.getZ(i), onWall, random).forEach((value, k) => { data[i * 3 + k] = Math.min(1, Math.max(0, value)); });
  geometry.setAttribute("paint", new THREE.BufferAttribute(data, 3));
  return geometry;
}

const PAINT_VERTEX = ["attribute vec3 paint;\nvarying vec3 vPaint;\n", "vPaint = paint;\n"];
const COBBLE_HEAD = /* glsl */`
varying vec3 vPaint;
uniform sampler2D cobbles;
uniform sampler2D stormNoise;
vec4 cobble; vec2 cobbleAt; vec2 rings = vec2( 0.0 ); float soaked, standing, joint;
const float COBBLE_DEPTH = 0.035;
#ifdef RIPPLES
  uniform float airTime;
  vec2 scatter( vec2 cell ) { vec3 p = fract( cell.xyx * vec3( 0.1031, 0.103, 0.0973 ) ); p += dot( p, p.yzx + 33.33 ); return fract( ( p.xx + p.yz ) * p.zy ); }
  /** One drop per cell at a time: a ring that grows for 0.8 s and fades. Returns the slope of the water. */
  vec2 ringsAt( vec2 at, float cell, float shift ) {
    vec2 id = floor( at / cell ), inCell = fract( at / cell );
    float beat = airTime / 0.8 + scatter( id + shift ).x * 13.0, age = fract( beat );
    vec2 chance = scatter( id + floor( mod( beat, 512.0 ) ) * vec2( 7.13, 3.71 ) + shift );
    vec2 off = inCell - ( 0.3 + 0.4 * chance );
    float reach = length( off ), front = ( reach - age * 0.3 ) * 34.0;
    return off / max( reach, 1e-3 ) * sin( front ) * exp( -front * front * 0.16 ) * ( 1.0 - age ) * ( 1.0 - age ) * step( chance.x * 0.5 + chance.y * 0.5, 0.25 + 0.5 * storm );
  }
#endif
#ifdef MIRROR
  uniform sampler2D mirrored; uniform mat4 mirrorMatrix;
#endif
`;
const COBBLE_COLOUR = /* glsl */`
{
  vec2 at = vPlace.xz * ${(1 / TILE).toFixed(3)}, dx = dFdx( at ), dy = dFdy( at );
  vec3 toEye = cameraPosition - vPlace;
  float apart = length( toEye );
  #ifdef PARALLAX
    // Walks down the line of sight through the height picture until it meets a stone, so stones hide the joints behind them.
    float depth = COBBLE_DEPTH * ( 1.0 - smoothstep( 8.0, 12.0, apart ) );
    if ( depth > 0.0005 ) {
      vec3 eye = toEye / apart;
      float steps = mix( 24.0, 8.0, eye.y ), layer = 1.0 / steps, level = 1.0;
      vec2 stride = - eye.xz / max( eye.y, 0.12 ) * depth * ${(1 / TILE).toFixed(3)} * layer;
      float height = textureGrad( cobbles, at, dx, dy ).r, before = height;
      for ( int i = 0; i < 24; i ++ ) {
        if ( height >= level || level <= 0.0 ) break;
        before = height; level -= layer; at += stride;
        height = textureGrad( cobbles, at, dx, dy ).r;
      }
      float under = height - level, over = level + layer - before;
      if ( level < 1.0 ) at -= stride * ( under / max( under + over, 1e-4 ) );
    }
  #endif
  cobbleAt = at;
  cobble = textureGrad( cobbles, at, dx, dy );
  // Broad damp patches keep the 2 m pattern from showing.
  float broad = texture2D( stormNoise, vPlace.xz * 0.043 ).r, fine = texture2D( stormNoise, vPlace.xz * 0.31 ).g;
  float edge = vPaint.r * ( 0.75 + 0.5 * broad ) + ( 0.5 - cobble.r ) * 0.5;
  soaked = smoothstep( 0.4, 0.6, edge );
  // Standing water has one level: low stones disappear in it first.
  float level = smoothstep( 0.47, 0.6, broad + ( vPaint.r - 0.8 ) * 0.4 ) * 1.02 - 0.05;
  standing = smoothstep( -0.02, 0.1, level - cobble.r ) * step( 0.3, vPaint.r );
  joint = smoothstep( 0.45, 0.12, cobble.r );
  vec3 stone = diffuseColor.rgb * ( 0.34 + cobble.a * 1.15 ) * ( 0.8 + fine * 0.45 );
  stone *= mix( 1.0, 0.42, joint );
  float mossy = smoothstep( 0.42, 0.7, vPaint.g + joint * 0.3 + ( fine - 0.5 ) * 0.7 );
  stone = mix( stone, vec3( 0.03, 0.045, 0.017 ) * ( 0.6 + fine ), mossy * 0.8 * ( 1.0 - standing ) );
  stone *= 1.0 - vPaint.b * 0.6;
  stone *= mix( 1.0, 0.65, soaked );
  diffuseColor.rgb = mix( stone, stone * 0.45, standing );
}
`;
const COBBLE_ROUGH = "roughnessFactor = mix( mix( 0.92, 0.42 + 0.12 * cobble.a, soaked ), 0.06, standing );\n";
const COBBLE_NORMAL = /* glsl */`
{
  vec2 slope = ( cobble.gb - 0.502 ) * 1.5;
  // Water lies flat over the stones. Far away the slopes average out instead of sparkling.
  slope *= ( 1.0 - standing ) * ( 1.0 - 0.75 * smoothstep( 9.0, 34.0, length( vViewPosition ) ) );
  #ifdef RIPPLES
    // Proof that it rains right now. Farther off the rings would only shimmer.
    float close = ( 1.0 - smoothstep( 7.0, 12.0, length( vViewPosition ) ) ) * storm;
    if ( close > 0.01 ) {
      rings = ( ringsAt( vPlace.xz, 0.5, 0.0 ) + 0.7 * ringsAt( vPlace.xz + 0.21, 0.33, 19.0 ) ) * close * max( standing, soaked * 0.3 );
      slope += rings * 0.25;
    }
  #endif
  normal = normalize( ( viewMatrix * vec4( normalize( vec3( slope.x, 1.0, slope.y ) ), 0.0 ) ).xyz );
}
`;
/** The picture upside down, where water stands. It keeps away from both doors: this world cannot mirror the other one. */
const MIRRORED = /* glsl */`
#ifdef SHEEN
  if ( standing > 0.01 ) {
    // Without a second drawing the mirrored line of sight is followed by sum: it meets the row of pillars and lanterns,
    // then the long wall or the far building, or passes over them into the sky.
    vec3 toEye = cameraPosition - vPlace;
    float apart = length( toEye ), grazing = 1.0 - toEye.y / apart;
    vec3 way = normalize( vec3( -toEye.x, toEye.y, -toEye.z ) / apart + vec3( rings.x, 0.0, rings.y ) * 0.08 );
    float side = way.x < 0.0 ? -1.0 : 1.0, across = max( abs( way.x ), 1e-4 ), from = side * vPlace.x;
    float toWall = ( ${YARD.wallX.toFixed(2)} - from ) / across, toFront = way.z < 0.0 ? ( vPlace.z + ${(-YARD.frontZ).toFixed(2)} ) / -way.z : 1e4;
    float open = toFront < toWall ? smoothstep( 17.0, 18.0, way.y * toFront ) : smoothstep( ${(YARD.wallHeight - .15).toFixed(2)}, ${(YARD.wallHeight + .25).toFixed(2)}, way.y * toWall );
    vec3 seen = mix( vec3( 0.006, 0.009, 0.015 ), vec3( 0.03, 0.046, 0.082 ), open );
    if ( toFront < toWall ) {
      // The far building's two rows of lit windows: three on each side.
      vec2 at = vec2( abs( vPlace.x + way.x * toFront ), way.y * toFront );
      vec2 pane = abs( at - vec2( at.x < 4.95 ? 3.4 : at.x < 8.25 ? 6.5 : 10.0, at.y < 9.9 ? 7.7 : 11.8 ) ) - vec2( 0.6, 1.45 );
      seen += vec3( 0.5, 0.27, 0.1 ) * ( 1.0 - smoothstep( -0.3, 0.3, max( pane.x, pane.y ) ) );
    }
    seen = mix( vec3( 0.014, 0.022, 0.035 ), seen, exp( -0.028 * min( toWall, toFront ) ) );
    float toLamp = ( ${LANTERN.x.toFixed(2)} - from ) / across;
    if ( toLamp > 0.0 && toLamp < toFront ) {
      float z = vPlace.z + way.z * toLamp, high = way.y * toLamp, bay = lampBay( z ), blur = 0.05 + toLamp * 0.012;
      vec2 off = abs( vec2( z - lampPlace( bay, side ).z, high - ${LANTERN.y.toFixed(2)} ) );
      seen *= 1.0 - 0.8 * ( 1.0 - smoothstep( 0.45, 0.45 + blur, off.x ) ) * step( high, ${PILLARS.height.toFixed(1)} );
      vec2 miss = off - vec2( 0.18, 0.34 );
      float flame = 1.0 - smoothstep( -blur, blur, max( miss.x, miss.y ) );
      seen += vec3( 1.0, 0.56, 0.22 ) * flameOf( bay, side ) * ( flame + 0.07 * exp( -dot( off, off ) * 1.5 ) ) / ( 1.0 + toLamp * 0.03 );
    }
    outgoingLight = mix( outgoingLight, seen, standing * mix( 0.12, 0.85, pow( clamp( grazing, 0.0, 1.0 ), 2.0 ) ) );
  }
#endif
#ifdef MIRROR
  float still = standing * smoothstep( 7.7, 5.6, vPlace.z ) * smoothstep( -57.0, -55.0, vPlace.z );
  if ( still > 0.01 ) {
    vec3 toEye = cameraPosition - vPlace;
    float apart = length( toEye ), grazing = 1.0 - toEye.y / apart;
    vec4 spot = mirrorMatrix * vec4( vPlace.x, 0.0, vPlace.z, 1.0 );
    vec2 at = spot.xy / spot.w + rings * 0.05 / max( 1.5, apart * 0.4 );
    vec2 soft = vec2( 0.0012, 0.003 );
    vec3 seen = ( texture2D( mirrored, at ).rgb * 2.0 + texture2D( mirrored, at + soft ).rgb + texture2D( mirrored, at - soft ).rgb ) * 0.25;
    outgoingLight = mix( outgoingLight, seen * 0.9, still * mix( 0.12, 0.85, pow( clamp( grazing, 0.0, 1.0 ), 2.0 ) ) );
  }
#endif
`;
const WALL_COLOUR = /* glsl */`
{
  float fine = texture2D( stormNoise, vPlace.zy * 0.23 ).g;
  float mossy = smoothstep( 0.35, 0.75, vPaint.g + ( fine - 0.5 ) * 1.1 );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.045, 0.062, 0.026 ) * ( 0.5 + fine ), mossy * 0.75 );
  diffuseColor.rgb *= 1.0 - vPaint.b * 0.7;
  // Trickles: narrow strands that start under the gutter.
  float strand = smoothstep( 0.5, 0.8, texture2D( stormNoise, vec2( vPlace.z * 0.21, vPlace.y * 0.012 ) ).g + vPaint.r * 0.25 );
  float soaked = smoothstep( 0.35, 0.95, vPaint.r * 0.75 + strand * 0.4 );
  // Beads of water run down the strands while it rains.
  float bead = smoothstep( 0.62, 0.8, texture2D( stormNoise, vec2( vPlace.z * 0.83, vPlace.y * 0.11 + airTime * 0.045 ) ).g ) * strand * storm;
  soaked = min( 1.0, soaked + bead * 0.6 );
  diffuseColor.rgb *= mix( 1.0, 0.62, soaked );
  roughnessFactor = mix( mix( roughnessFactor, 0.5, soaked * 0.8 ), 0.2, bead );
}
`;

export type GroundOptions = { phone: boolean; parallax: boolean; baked: boolean; weathered: boolean; floorLight: THREE.Texture; wallLight: [THREE.Texture, THREE.Texture]; noise: THREE.Texture; stone: THREE.MeshStandardMaterial; ripples: boolean;
  /** Without the mirror, standing water works out what it reflects: sky, walls, pillars and lanterns */
  sheen: boolean;
  /** Picture and matrix of the mirror, on the sharpest tier */
  mirror: { picture: THREE.IUniform; matrix: THREE.IUniform } | null };

/** Cobbled floor and the two long walls: their own fine meshes, painted by the weather and lit by the baked pictures. */
export function createEstateGround(scene: THREE.Scene, { phone, parallax, baked, weathered, floorLight, wallLight, noise, stone, ripples, sheen, mirror }: GroundOptions) {
  const cobbles = cobbleTexture(phone ? 256 : 512), length = YARD.floorNear - YARD.floorFar, lamps = phone ? 2 : 4;
  const floorGeometry = new THREE.PlaneGeometry(YARD.wallX * 2, length, phone ? 14 : 28, phone ? 58 : 116).rotateX(-Math.PI / 2).translate(0, 0, (YARD.floorNear + YARD.floorFar) / 2);
  const bakeUv = (geometry: THREE.BufferGeometry, at: (x: number, y: number, z: number) => [number, number]) => {
    const { position } = geometry.attributes, data = new Float32Array(position.count * 2);
    for (let i = 0; i < position.count; i++) data.set(at(position.getX(i), position.getY(i), position.getZ(i)), i * 2);
    geometry.setAttribute("bakeUv", new THREE.BufferAttribute(data, 2));
    return geometry;
  };
  // The pictures' rows run away from the back door; loaded pictures have their first row at v = 1.
  bakeUv(painted(floorGeometry, false), (x, _, z) => [x / YARD.wallX / 2 + .5, 1 - (YARD.floorNear - z) / length]);
  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x515a66, roughness: .9 });
  addEstateLook(floorMaterial, { lamps, ...(baked ? { baked: floorLight } : {}) });
  patchMaterial(floorMaterial, "cobbles", shader => {
    Object.assign(shader.uniforms, { cobbles: { value: cobbles }, stormNoise: { value: noise }, airTime: air.time, ...(mirror ? { mirrored: mirror.picture, mirrorMatrix: mirror.matrix } : {}) });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\n" + PAINT_VERTEX[0]).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + PAINT_VERTEX[1]);
    shader.fragmentShader = shader.fragmentShader
      .replace("varying vec3 vPlace;", COBBLE_HEAD + "varying vec3 vPlace;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + COBBLE_COLOUR)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + COBBLE_ROUGH)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + COBBLE_NORMAL)
      .replace("#include <opaque_fragment>", MIRRORED + "#include <opaque_fragment>");
  });
  floorMaterial.defines = { ...floorMaterial.defines, ...(parallax ? { PARALLAX: "" } : {}), ...(ripples ? { RIPPLES: "" } : {}), ...(sheen ? { SHEEN: "" } : {}), ...(mirror ? { MIRROR: "" } : {}) };
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  scene.add(floor);

  const wallLength = YARD.wallNear - YARD.wallFar, geometries = [floorGeometry], materials = [floorMaterial];
  [-1, 1].forEach((side, index) => {
    const geometry = new THREE.PlaneGeometry(wallLength, YARD.wallHeight, phone ? 38 : 76, phone ? 5 : 9).rotateY(-side * Math.PI / 2).translate(side * YARD.wallX, YARD.wallHeight / 2, (YARD.wallNear + YARD.wallFar) / 2);
    bakeUv(painted(geometry, true), (_, y, z) => [(YARD.wallNear - z) / wallLength, y / YARD.wallHeight]);
    const material = new THREE.MeshStandardMaterial({ color: stone.color, map: stone.map, roughness: stone.roughness });
    addEstateLook(material, { lamps, ...(baked ? { baked: wallLight[index] } : {}) });
    if (weathered) patchMaterial(material, "walls", shader => {
      Object.assign(shader.uniforms, { stormNoise: { value: noise }, airTime: air.time });
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\n" + PAINT_VERTEX[0]).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + PAINT_VERTEX[1]);
      shader.fragmentShader = shader.fragmentShader
        .replace("varying vec3 vPlace;", "varying vec3 vPaint;\nuniform sampler2D stormNoise;\nuniform float airTime;\nvarying vec3 vPlace;")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + WALL_COLOUR);
    });
    scene.add(new THREE.Mesh(geometry, material));
    geometries.push(geometry); materials.push(material);
  });
  return {
    floor, materials, cobbles,
    /** Real depth between the stones, on the sharpest tier only. */
    setParallax(on: boolean) {
      const defines = { ...floorMaterial.defines } as Record<string, string>;
      if (on === "PARALLAX" in defines) return false;
      if (on) defines.PARALLAX = ""; else delete defines.PARALLAX;
      floorMaterial.defines = defines;
      floorMaterial.needsUpdate = true;
      return true;
    },
    dispose() { geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); cobbles.dispose(); },
  };
}
