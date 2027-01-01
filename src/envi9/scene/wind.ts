import * as THREE from "three";
import { HALL_DOOR, loop } from "./loopDirector";
import { patchMaterial } from "./materialPatch";

/** The gust through the back door belongs to the scroll position, not to a clock, so scrolling back takes it back. */
const FROM = .34, LASTS = .46, DELAY = .012;
/** Exit progress, for the shaders below. */
export const gustExit = { value: 0 };
const ahead = (away: number) => Math.min(1, Math.max(0, (loop.exit - FROM - away * DELAY) / LASTS));
/** 0..1..0 as the gust passes a place `away` metres from the back door. */
export const gustAt = (away: number) => Math.sin(ahead(away) * Math.PI) ** 2;
export const GUST = /* glsl */`
uniform float gustExit;
float gustAhead( float away ) { return clamp( ( gustExit - ${FROM} - away * ${DELAY} ) / ${LASTS}, 0.0, 1.0 ); }
float gustAt( float away ) { float s = sin( gustAhead( away ) * 3.14159 ); return s * s; }
`;
export const readGust = () => { gustExit.value = loop.exit; };

/**
 * Leaves on a fixed stem: `uv.y` is 0 where the spray is attached, and nothing moves there. Every place has its own phase.
 * `reach` is how far the tips travel, in metres.
 */
export function addSway(material: THREE.Material, time: { value: number }, reach: number) {
  patchMaterial(material, `sway-${reach}`, shader => {
    shader.uniforms.swayTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float swayTime;")
      .replace("#include <project_vertex>", /* glsl */`
      {
        vec3 rooted = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
        float phase = rooted.x * 0.21 + rooted.z * 0.17, free = uv.y * uv.y;
        vec2 sway = vec2( sin( swayTime * 1.57 + phase ), cos( swayTime * 1.19 + phase * 1.7 ) ) + 0.25 * vec2( sin( swayTime * 10.0 + rooted.x * 2.3 + rooted.y ), sin( swayTime * 9.1 + rooted.z * 2.1 - rooted.y ) );
        // The world offset, turned back into the mesh's own axes.
        transformed += vec3( sway.x, -0.15 * abs( sway.x ), sway.y * 0.6 ) * mat3( modelMatrix ) / max( 1e-4, dot( modelMatrix[ 1 ].xyz, modelMatrix[ 1 ].xyz ) ) * free * ${reach.toFixed(3)};
      }
      #include <project_vertex>`);
  });
}

type Web = { x: number; y: number; z: number; turn: number; size: number };
/** Cobwebs in the corners around the back door: the first thing in the hall to feel the air from outside. */
export function createCobwebs(phone: boolean) {
  const { x, z } = HALL_DOOR, webs: Web[] = [
    { x: x - 1.5, y: 5.05, z: z + .2, turn: 0, size: 1.15 }, { x: x + 1.5, y: 5.05, z: z + .2, turn: Math.PI / 2, size: .95 },
    { x: -7.55, y: 7.5, z: -93.5, turn: 0, size: 1.5 }, { x: 7.55, y: 7.5, z: -93.5, turn: Math.PI / 2, size: 1.4 },
  ];
  const size = 256, canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!, spokes = 7, angle = (i: number) => .04 + i / (spokes - 1) * (Math.PI / 2 - .08), length = (i: number) => size * (.97 - .2 * Math.abs(Math.sin(i * 2.3)));
  ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
  for (let i = 0; i < spokes; i++) { ctx.globalAlpha = .75; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angle(i)) * length(i), Math.sin(angle(i)) * length(i)); ctx.stroke(); }
  for (let ring = 1; ring < 10; ring++) for (let i = 1; i < spokes; i++) {
    if ((ring * 5 + i * 3) % 11 === 0) continue;
    const a = angle(i - 1), b = angle(i), from = ring / 10 * length(i - 1) * .93, to = ring / 10 * length(i) * .93, middle = (from + to) / 2 * .86;
    ctx.globalAlpha = .5; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.cos(a) * from, Math.sin(a) * from);
    ctx.quadraticCurveTo(Math.cos((a + b) / 2) * middle, Math.sin((a + b) / 2) * middle, Math.cos(b) * to, Math.sin(b) * to); ctx.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  // u runs along the lintel away from the corner, v down the post. Both edges there stay put.
  const grid = phone ? 4 : 8, positions: number[] = [], uvs: number[] = [], index: number[] = [];
  webs.forEach((web, n) => {
    for (let j = 0; j <= grid; j++) for (let i = 0; i <= grid; i++) {
      const u = i / grid, v = j / grid, along = web.turn ? -u : u;
      positions.push(web.x + along * web.size, web.y - v * web.size, web.z); uvs.push(u, v);
      if (i < grid && j < grid) { const a = n * (grid + 1) ** 2 + j * (grid + 1) + i; index.push(a, a + grid + 1, a + 1, a + 1, a + grid + 1, a + grid + 2); }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); geometry.setIndex(index);
  const time = { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, webTime: time, gustExit }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      varying vec2 vUv; uniform float webTime; ${GUST}
      void main() {
        vUv = uv;
        float free = uv.x * uv.y * 4.0 / ( 1.0 + uv.x + uv.y ), phase = position.x * 3.0, blown = gustAt( position.z - ${HALL_DOOR.z.toFixed(2)} );
        vec3 at = position;
        // Hardly breathing at rest; up to 12 cm into the hall while the gust goes by.
        at.z += free * ( 0.006 * sin( webTime * 1.3 + phase ) + blown * ( 0.1 + 0.02 * sin( webTime * 9.0 + phase + uv.x * 4.0 ) ) );
        at.y += free * blown * 0.02 * sin( webTime * 7.0 + phase );
        gl_Position = projectionMatrix * viewMatrix * vec4( at, 1.0 );
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; varying vec2 vUv;
      void main() { float thread = texture2D( map, vUv ).a; gl_FragColor = vec4( 0.34, 0.36, 0.36, thread * 0.34 ); }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 4;
  return { mesh, time, dispose() { geometry.dispose(); material.dispose(); map.dispose(); } };
}
