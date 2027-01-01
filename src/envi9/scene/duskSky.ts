import * as THREE from "three";

/** The courtyard's sky: a dome that stays around the camera, dark overhead and warm along the horizon. */
export function createDuskSky() {
  const geometry = new THREE.SphereGeometry(80, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    // Display colours, read off /images/scene/asylum-sunset.webp as the courtyard used to show it.
    uniforms: { zenith: { value: new THREE.Vector3(.105, .115, .185) }, middle: { value: new THREE.Vector3(.185, .165, .255) }, horizon: { value: new THREE.Vector3(.33, .225, .27) } },
    vertexShader: "varying vec3 ray; void main() { ray = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform vec3 zenith, middle, horizon; varying vec3 ray;
      void main() {
        float up = clamp(normalize(ray).y, 0.0, 1.0);
        vec3 colour = mix(horizon, middle, smoothstep(0.0, 0.32, up));
        colour = mix(colour, zenith, smoothstep(0.2, 0.85, up));
        // Half a step of noise keeps the slow gradient from banding.
        float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(colour + noise / 255.0, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, dispose() { geometry.dispose(); material.dispose(); } };
}
