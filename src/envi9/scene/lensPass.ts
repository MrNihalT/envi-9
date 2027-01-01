import * as THREE from "three";

/**
 * What the lens does right now. One set of values for both worlds, because a door shows one picture through the other:
 * a different look on each side would turn the opening into a coloured pane.
 */
export const lens = {
  /** Focus pull, in CSS pixels, growing with the distance from the door */
  blur: 0,
  /** Red and blue drift apart toward the corners, in CSS pixels */
  aberration: 0,
  /** Strength of the place's colours, and how they are mixed (front, hall, courtyard) */
  grade: 0,
  places: [1, 0, 0] as [number, number, number],
  grain: 0,
};
export type LensParts = { blur: boolean; aberration: boolean; grade: boolean; grain: boolean };

const SIZE = 16;
type Look = (r: number, g: number, b: number) => [number, number, number];
/** Shadows lean one way and highlights the other; a light that is already strongly coloured keeps its colour. */
const splitTone = (shadow: [number, number, number], light: [number, number, number], keepAmber = 0): Look => (r, g, b) => {
  const luma = r * .2126 + g * .7152 + b * .0722, high = luma * luma * (3 - 2 * luma);
  const amber = Math.min(1, Math.max(0, (r - b) * 2.2)) * keepAmber;
  return [r, g, b].map((value, i) => {
    const tint = shadow[i] * (1 - high) + light[i] * high, toned = value * (1 + tint) + tint * .05 * (1 - high);
    return toned * (1 - amber) + value * amber;
  }) as [number, number, number];
};
const LOOKS: Look[] = [
  splitTone([.03, -.06, .16], [.12, .02, -.12]),
  splitTone([-.05, .07, -.07], [.13, .03, -.17]),
  splitTone([-.16, -.02, .22], [-.1, .01, .15], .9),
];
function lookTable(look: Look) {
  const data = new Uint8Array(SIZE ** 3 * 4);
  for (let b = 0, i = 0; b < SIZE; b++) for (let g = 0; g < SIZE; g++) for (let r = 0; r < SIZE; r++, i += 4) {
    const colour = look(r / (SIZE - 1), g / (SIZE - 1), b / (SIZE - 1));
    for (let k = 0; k < 3; k++) data[i + k] = Math.round(255 * Math.min(1, Math.max(0, colour[k])));
    data[i + 3] = 255;
  }
  const table = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE);
  table.minFilter = table.magFilter = THREE.LinearFilter;
  table.unpackAlignment = 1;
  table.needsUpdate = true;
  return table;
}

const vertexShader = "varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }";
const fragmentShader = /* glsl */`
precision highp sampler3D;
uniform sampler2D frame;
uniform sampler3D front, hall, yard;
uniform vec3 places;
uniform vec4 focus;      // the door on screen: left, bottom, right, top
uniform vec2 pixel;      // one CSS pixel
uniform float blur, aberration, grade, grain, tick;
varying vec2 vUv;

// Leaves out what is see-through, so no darkness leaks in from a doorway or the sky.
vec3 soft( vec2 uv, vec3 own, float radius ) {
  vec4 sum = vec4( own, 1.0 );
  for ( int i = 1; i < 13; i ++ ) {
    float turn = float( i ) * 2.39996, reach = sqrt( float( i ) / 12.0 );
    vec4 near = textureLod( frame, uv + vec2( cos( turn ), sin( turn ) ) * reach * radius * pixel, 0.0 );
    sum += vec4( near.rgb, 1.0 ) * step( 0.5, near.a );
  }
  return sum.rgb / sum.a;
}
vec3 look( sampler3D table, vec3 c ) { return textureLod( table, c * ${((SIZE - 1) / SIZE).toFixed(5)} + ${(.5 / SIZE).toFixed(5)}, 0.0 ).rgb; }
float noise( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }

void main() {
  vec4 base = texture2D( frame, vUv );
  // The doorway, and any halo over it, stays exactly as it was drawn.
  if ( base.a == 0.0 ) { gl_FragColor = base; return; }
  vec3 c = base.rgb;
  if ( blur > 0.0 ) {
    vec2 outside = max( max( focus.xy - vUv, vUv - focus.zw ), 0.0 ) * vec2( pixel.y / pixel.x, 1.0 );
    float away = smoothstep( 0.02, 0.45, length( outside ) );
    if ( away > 0.0 ) c = soft( vUv, c, blur * away );
  }
  if ( aberration > 0.0 ) {
    vec2 arm = vUv - 0.5;
    vec2 shift = normalize( arm + 1e-5 ) * dot( arm, arm ) * 2.0 * aberration * pixel;
    vec4 red = textureLod( frame, vUv + shift, 0.0 ), blue = textureLod( frame, vUv - shift, 0.0 );
    if ( red.a > 0.5 ) c.r += red.r - base.r;
    if ( blue.a > 0.5 ) c.b += blue.b - base.b;
  }
  if ( grade > 0.0 ) {
    vec3 plain = clamp( c / base.a, 0.0, 1.0 );
    vec3 toned = look( front, plain ) * places.x + look( hall, plain ) * places.y + look( yard, plain ) * places.z;
    c += ( toned - plain ) * grade * base.a;
  }
  if ( grain > 0.0 ) {
    float luma = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
    c += ( noise( floor( vUv / pixel ) + tick * 17.31 ) - 0.5 ) * grain * ( 1.3 - luma ) * base.a;
  }
  // Colours are premultiplied and already in display values; alpha is carried through.
  gl_FragColor = vec4( clamp( c, 0.0, base.a ), base.a );
}`;

/**
 * The last step of a picture: copies the finished canvas and draws it back once, changed. Nothing is copied or drawn while
 * every strength is 0, which includes the whole poster tour.
 */
export function createLensPass(renderer: THREE.WebGLRenderer) {
  const tables = LOOKS.map(lookTable);
  const focus = new THREE.Vector4(0, 0, 1, 1);
  const uniforms = {
    frame: { value: null as THREE.Texture | null }, front: { value: tables[0] }, hall: { value: tables[1] }, yard: { value: tables[2] },
    places: { value: new THREE.Vector3() }, focus: { value: focus }, pixel: { value: new THREE.Vector2(1, 1) },
    blur: { value: 0 }, aberration: { value: 0 }, grade: { value: 0 }, grain: { value: 0 }, tick: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, blending: THREE.NoBlending, depthTest: false, depthWrite: false, toneMapped: false });
  const triangle = new THREE.BufferGeometry();
  triangle.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(triangle, material), flat = new THREE.Camera(), size = new THREE.Vector2(), css = new THREE.Vector2();
  mesh.frustumCulled = false;
  let copy: THREE.FramebufferTexture | null = null;
  const corner = new THREE.Vector3();
  const pass = {
    /** Frames this pass has drawn. Dev and tests only. */
    drawn: 0,
    /** Keeps the door at this rectangle (world space, facing the camera) in focus. */
    focusOn(camera: THREE.Camera, left: number, right: number, bottom: number, top: number, z: number) {
      corner.set(left, bottom, z).project(camera);
      if (corner.z > 1) { focus.set(0, 0, 1, 1); return; }
      const x = corner.x * .5 + .5, y = corner.y * .5 + .5;
      corner.set(right, top, z).project(camera);
      focus.set(x, y, corner.x * .5 + .5, corner.y * .5 + .5);
    },
    render(time: number, parts: LensParts, force = false) {
      uniforms.blur.value = parts.blur ? lens.blur : 0;
      uniforms.aberration.value = parts.aberration ? lens.aberration : 0;
      uniforms.grade.value = parts.grade ? lens.grade : 0;
      uniforms.grain.value = parts.grain ? lens.grain : 0;
      if (!force && uniforms.blur.value < .02 && uniforms.aberration.value < .01 && uniforms.grade.value < .002 && uniforms.grain.value < .0005) return;
      renderer.getDrawingBufferSize(size);
      renderer.getSize(css);
      if (!copy || copy.image.width !== size.x || copy.image.height !== size.y) {
        copy?.dispose();
        copy = new THREE.FramebufferTexture(size.x, size.y);
        copy.minFilter = copy.magFilter = THREE.LinearFilter;
        uniforms.frame.value = copy;
      }
      uniforms.pixel.value.set(1 / css.x, 1 / css.y);
      uniforms.places.value.fromArray(lens.places);
      // Both canvases change their grain together, twelve times a second, on frames that are drawn anyway.
      uniforms.tick.value = Math.floor(time * 12) % 64;
      const autoClear = renderer.autoClear;
      renderer.setRenderTarget(null);
      renderer.copyFramebufferToTexture(copy);
      renderer.autoClear = false;
      renderer.render(mesh as unknown as THREE.Scene, flat);
      renderer.autoClear = autoClear;
      pass.drawn++;
    },
    compile: () => renderer.compileAsync(mesh, flat),
    dispose() { copy?.dispose(); copy = null; tables.forEach(table => table.dispose()); material.dispose(); triangle.dispose(); },
  };
  return pass;
}
export type LensPass = ReturnType<typeof createLensPass>;
