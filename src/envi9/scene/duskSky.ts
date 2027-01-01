import * as THREE from "three";
import { MOON } from "./estateLayout";
import { air, CLOUDS } from "./storm";

/**
 * The courtyard's sky: a dome that stays around the camera. In the storm it is a cold night with a moon behind two drifting
 * cloud layers; as the storm ends it turns into the front's sunset, so the far door opens onto the sky already overhead.
 */
export function createDuskSky(noise: THREE.Texture | null) {
  const geometry = new THREE.SphereGeometry(80, 32, 20);
  const vector = (x: number, y: number, z: number) => ({ value: new THREE.Vector3(x, y, z) });
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    defines: noise ? { CLOUDY: "" } : {},
    uniforms: {
      // Display colours. The warm set is read off /images/scene/asylum-sunset.webp.
      zenith: vector(.105, .115, .185), middle: vector(.185, .165, .255), horizon: vector(.33, .225, .27),
      moonAt: { value: new THREE.Vector3(...MOON).normalize() },
      stormNoise: { value: noise }, drift: air.drift, storm: air.storm,
    },
    vertexShader: "varying vec3 ray; void main() { ray = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */`
      uniform vec3 zenith, middle, horizon, moonAt; varying vec3 ray;
      #ifdef CLOUDY
      ${CLOUDS}
      #endif
      void main() {
        vec3 dir = normalize(ray);
        float up = clamp(dir.y, 0.0, 1.0);
        vec3 colour = mix(horizon, middle, smoothstep(0.0, 0.32, up));
        colour = mix(colour, zenith, smoothstep(0.2, 0.85, up));
        #ifdef CLOUDY
          vec3 night = mix(vec3(0.1, 0.12, 0.17), vec3(0.03, 0.042, 0.082), smoothstep(0.0, 0.5, up));
          float facing = max(dot(dir, moonAt), 0.0), cloud = cloudAt(dir);
          float halo = pow(facing, 24.0) * 0.3 + pow(facing, 220.0) * 0.45, disc = smoothstep(0.9996, 0.9998, facing);
          // Thin cloud near the moon is lit from behind; the rest is only a darker shape.
          vec3 cover = mix(vec3(0.125, 0.145, 0.19) * (1.15 - cloud * 0.5), vec3(0.34, 0.4, 0.49), clamp(pow(facing, 9.0) * 0.55 + halo, 0.0, 1.0) * (1.0 - cloud * 0.6));
          night += vec3(0.5, 0.6, 0.72) * halo * (1.0 - cloud * 0.7);
          night = mix(night, vec3(0.86, 0.9, 0.95), disc * (1.0 - cloud * 0.85));
          night = mix(night, cover, cloud * smoothstep(0.0, 0.18, up) * 0.85);
          vec3 evening = mix(colour, vec3(0.3, 0.2, 0.24), cloud * smoothstep(0.02, 0.2, up) * 0.45);
          colour = mix(evening, night, smoothstep(0.0, 1.0, storm));
        #endif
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
