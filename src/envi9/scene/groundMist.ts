import * as THREE from "three";
import { seeded } from "./asylumTextures";

/** Where the masonry around the entrance path stands. The scene builds its walls from these, and the mist bends around them. */
export const ENTRANCE = {
  gateZ: 11,
  post: { x: 7.15, width: 1.3, depth: 1.4 },
  frontWall: { x: 15.45, width: 15.2, depth: 1.5 },
  endPost: { x: 22.8, width: 1.25, depth: 2 },
  pathWall: { x: 7.9, width: 1.5, z: -4.75, length: 30 },
  buttress: { width: 1.8, depth: 1.1, z: [3, -5, -13] },
  doorZ: -20.6,
};
/** The patch of ground the flow map covers. */
const AREA = { west: -23, east: 23, north: -21, south: 29 };
const SIZE = 256;
const LEAVES_Z = 11.8;
const CYCLE = 9; // seconds before a sample starts over, unseen
const SPEED = .42; // metres per second at full flow

const smooth = THREE.MathUtils.smoothstep;

function distanceToWalls(x: number, z: number) {
  const { gateZ, post, frontWall, endPost, pathWall, buttress, doorZ } = ENTRANCE;
  const ax = Math.abs(x);
  const box = (cx: number, cz: number, w: number, d: number) => {
    const dx = Math.max(0, Math.abs(ax - cx) - w / 2), dz = Math.max(0, Math.abs(z - cz) - d / 2);
    return Math.sqrt(dx * dx + dz * dz);
  };
  // The ground behind the front wall and outside the path walls has no mist.
  if (ax > pathWall.x && z < gateZ) return 0;
  let nearest = Math.min(z - doorZ, box(post.x, gateZ, post.width, post.depth), box(pathWall.x, pathWall.z, pathWall.width, pathWall.length));
  if (z > gateZ) nearest = Math.min(nearest, box(frontWall.x, gateZ, frontWall.width, frontWall.depth), box(endPost.x, gateZ, endPost.width, endPost.depth));
  else for (const at of buttress.z) nearest = Math.min(nearest, box(pathWall.x, at, buttress.width, buttress.depth));
  return Math.max(0, nearest);
}

/**
 * The flow comes from a stream function: air follows its contour lines, and since the masonry is itself a contour the
 * mist squeezes through the gate and slides along the walls without ever crossing them.
 */
function stream(x: number, z: number) {
  const { post, pathWall, gateZ } = ENTRANCE;
  const gap = post.x - post.width / 2, lane = pathWall.x - pathWall.width / 2;
  const front = Math.max(0, z - gateZ - post.depth / 2) * .8, behind = Math.max(0, gateZ - post.depth / 2 - z);
  const halfWidth = front ? Math.sqrt(gap * gap + (front * 2.1) ** 2) : gap + (lane - gap) * smooth(behind, 0, 4);
  const across = x / halfWidth, lateral = across / Math.pow(1 + across ** 4, .25);
  // A few slow eddies, fading out at the edges of the stream.
  const eddy = Math.sin(x * .62 + z * .21 + 1.3) * Math.sin(z * .44 - x * .17) * .16 * (1 - lateral * lateral) * gap / halfWidth;
  return (lateral + eddy) * gap;
}

/** Red: sideways flow. Green: flow along the path, toward the door. Blue: how much mist lies there. 128 is exactly still. */
function flowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(SIZE, SIZE);
  const encode = (value: number) => 128 + Math.round(THREE.MathUtils.clamp(value, -1, 1) * 127);
  const h = .05;
  for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
    const x = AREA.west + (column + .5) / SIZE * (AREA.east - AREA.west), z = AREA.north + (row + .5) / SIZE * (AREA.south - AREA.north);
    const clear = distanceToWalls(x, z);
    if (!clear) { pixels.data.set([128, 128, 0, 255], (row * SIZE + column) * 4); continue; }
    const still = smooth(clear, 0, .35);
    const sideways = (stream(x, z + h) - stream(x, z - h)) / (2 * h) * still;
    const inward = (stream(x + h, z) - stream(x - h, z)) / (2 * h) * still;
    const amount = smooth(clear, .05, 1.9) * smooth(z, AREA.north + 1.5, AREA.north + 7) * (1 - smooth(z, 17, AREA.south - 1)) * (1 - smooth(Math.abs(x), 13, AREA.east - 1))
      // Thinner where the closed gate stands, or its bars would show the height of each sheet as a line.
      * (.2 + .8 * smooth(Math.hypot(Math.max(0, Math.abs(x) - 6.5), z - LEAVES_Z), .1, 1.7));
    pixels.data.set([encode(sideways), encode(inward), Math.round(amount * 255), 255], (row * SIZE + column) * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.flipY = false;
  return texture;
}

/** Soft cloud that tiles: four octaves on lattices that wrap at the edge. */
function cloudTexture() {
  const data = new Uint8Array(SIZE * SIZE * 4), random = seeded(733);
  const octaves = [[4, .46], [8, .28], [16, .17], [32, .09]].map(([cells, weight]) => ({ cells, weight, lattice: Array.from({ length: cells * cells }, random) }));
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    let sum = 0;
    for (const { cells, weight, lattice } of octaves) {
      const u = x / SIZE * cells, v = y / SIZE * cells, i = Math.floor(u), j = Math.floor(v);
      const fu = (u - i) ** 2 * (3 - 2 * (u - i)), fv = (v - j) ** 2 * (3 - 2 * (v - j));
      const top = j * cells, bottom = (j + 1) % cells * cells, right = (i + 1) % cells;
      sum += weight * ((lattice[top + i] * (1 - fu) + lattice[top + right] * fu) * (1 - fv) + (lattice[bottom + i] * (1 - fu) + lattice[bottom + right] * fu) * fv);
    }
    const at = (y * SIZE + x) * 4;
    data[at] = data[at + 1] = data[at + 2] = data[at + 3] = sum * 255;
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const vertexShader = /* glsl */`
attribute float layer;
varying vec2 vGround;
varying vec2 vUv;
varying float vLayer;
varying float vDepth;
void main() {
  vGround = position.xz;
  vUv = uv;
  vLayer = layer;
  vec4 view = modelViewMatrix * vec4( position, 1.0 );
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
`;
const fragmentShader = /* glsl */`
uniform sampler2D flowMap;
uniform sampler2D cloud;
uniform float time;
uniform float opacity;
uniform vec3 color;
uniform vec3 lampColor;
uniform vec3 fogColor;
uniform float fogDensity;
uniform vec2 lamps; // x of the gate lamps, z of the gate
varying vec2 vGround;
varying vec2 vUv;
varying float vLayer;
varying float vDepth;
float density( vec2 at, vec2 flow, float phase, vec2 offset ) {
  // Centred on the middle of the cycle, so the picture is stretched equally little at both ends.
  vec2 uv = ( at - flow * ( phase - 0.5 ) * ${(CYCLE * SPEED).toFixed(2)} ) * mix( 0.088, 0.125, vLayer ) + offset + vLayer * vec2( 0.37, 0.61 );
  return texture2D( cloud, uv ).r;
}
void main() {
  vec3 ground = texture2D( flowMap, vUv ).rgb;
  if ( ground.b < 0.004 ) discard;
  vec2 flow = ( ground.rg * 255.0 - 128.0 ) / 127.0;
  flow.y = -flow.y; // toward the door is -z
  #ifdef SHOW_FLOW
    vec2 cell = fract( vGround ) - 0.5;
    vec2 along = normalize( flow + 1e-5 );
    float line = smoothstep( 0.09, 0.04, abs( dot( cell, vec2( -along.y, along.x ) ) ) ) * step( abs( dot( cell, along ) ), 0.42 * min( 1.0, length( flow ) ) );
    float tip = step( length( cell - along * 0.36 * min( 1.0, length( flow ) ) ), 0.13 );
    gl_FragColor = vec4( mix( vec3( ground.rg, 0.5 ), vec3( 1.0 ), max( line, tip ) ), vLayer > 0.0 ? 0.0 : 0.3 + 0.7 * ground.b );
    return;
  #endif
  // The restart moment differs from place to place, so the whole field never breathes in step.
  float turn = time / ${CYCLE.toFixed(1)} + texture2D( cloud, vGround * 0.021 ).r * 1.6 + vLayer * 0.31;
  float a = fract( turn ), b = fract( turn + 0.5 );
  float weightB = abs( a * 2.0 - 1.0 ), weightA = 1.0 - weightB;
  float cloudA = density( vGround, flow, a, vec2( 0.0 ) ), cloudB = density( vGround, flow, b, vec2( 0.43, 0.19 ) );
  // Averaging two clouds flattens them; dividing by this keeps the contrast even through the crossfade.
  float mixed = 0.5 + ( cloudA * weightA + cloudB * weightB - 0.5 ) / sqrt( weightA * weightA + weightB * weightB );
  float strength = smoothstep( 0.36, 0.74, mixed ) * ground.b * opacity * mix( 1.0, 0.62, vLayer );
  strength *= smoothstep( 1.5, 6.0, vDepth );
  vec2 toLamp = vec2( abs( vGround.x ) - lamps.x, vGround.y - lamps.y - 1.4 );
  vec3 lit = color + lampColor * ( 0.55 / ( 1.0 + dot( toLamp, toLamp ) * 0.16 ) + 0.35 * smoothstep( -4.0, -19.0, vGround.y ) );
  float fog = 1.0 - exp( -fogDensity * fogDensity * vDepth * vDepth );
  gl_FragColor = vec4( mix( lit, fogColor, fog ), strength );
  #include <colorspace_fragment>
}
`;

/** Low mist drifting from the gate to the door: flat sheets in one draw, moved entirely in the shader. */
export function groundMist(scene: THREE.Scene, time: { value: number }, mobile: boolean) {
  const heights = mobile ? [.5] : [.3, .55, .85];
  const width = AREA.east - AREA.west, depth = AREA.south - AREA.north;
  const position: number[] = [], uv: number[] = [], layer: number[] = [], index: number[] = [];
  heights.forEach((y, i) => {
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      position.push(AREA.west + u * width, y, AREA.north + v * depth);
      uv.push(u, v);
      layer.push(heights.length > 1 ? i / (heights.length - 1) : .5);
    }
    // Lowest sheet first; the camera is always above them.
    index.push(...[0, 2, 1, 0, 3, 2].map(corner => i * 4 + corner));
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("layer", new THREE.Float32BufferAttribute(layer, 1));
  geometry.setIndex(index);
  const flowMap = flowTexture(), cloud = cloudTexture();
  const fog = scene.fog as THREE.FogExp2;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      flowMap: { value: flowMap }, cloud: { value: cloud }, time, opacity: { value: mobile ? .34 : .2 },
      color: { value: new THREE.Color(0x6f8784) }, lampColor: { value: new THREE.Color(0xb0702f) },
      fogColor: { value: fog.color }, fogDensity: { value: fog.density }, lamps: { value: new THREE.Vector2(ENTRANCE.post.x, ENTRANCE.gateZ) },
    },
    vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 3;
  return {
    mesh,
    update(camera: THREE.Camera) {
      // Past the last sheet and walking away from it, there is nothing left to see.
      mesh.visible = camera.position.z > AREA.north + 7 && Math.abs(camera.position.x) < 60;
      material.uniforms.fogDensity.value = fog.density;
    },
    dispose() { geometry.dispose(); material.dispose(); flowMap.dispose(); cloud.dispose(); },
  };
}
