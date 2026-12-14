import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const INK = 0x151923;
const ease = (start: number, end: number, t: number) => T.MathUtils.smoothstep(t, start, end);

/** A separate set for the capture scene. Construct it once, on the first capture. */
export function createCapture(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x111922);
  scene.fog = new T.Fog(0x111922, 5.4, 16.5);
  const camera = new T.PerspectiveCamera(39, 1, .06, 26);
  const rig = new T.Group();
  scene.add(rig);

  const geometries: T.BufferGeometry[] = [];
  const materials = new Map<number, T.Material>();
  function shape<G extends T.BufferGeometry>(geometry: G) {
    geometries.push(geometry);
    return geometry;
  }
  const box = shape(new T.BoxGeometry(1, 1, 1));
  const rounded = shape(new RoundedBoxGeometry(1, 1, 1, 2, .1));
  const gem = shape(new T.IcosahedronGeometry(1, 1));
  const cloth = shape(new T.CylinderGeometry(.58, .47, 1, 5));
  const pyramid = shape(new T.ConeGeometry(1, 1, 5));
  function mesh(parent: T.Object3D, geometry: T.BufferGeometry, tint: number, at: number[], scale: number[]) {
    let material = materials.get(tint);
    if (!material) {
      material = new T.MeshLambertMaterial({ color: tint, side: T.DoubleSide });
      materials.set(tint, material);
    }
    const part = new T.Mesh(geometry, material);
    part.position.set(at[0], at[1], at[2]);
    part.scale.set(scale[0], scale[1], scale[2]);
    parent.add(part);
    return part;
  }
  function cut(parent: T.Object3D, coords: [number, number][], z: number, tint: number) {
    const outline = new T.Shape(coords.map(([x, y]) => new T.Vector2(x, y)));
    return mesh(parent, shape(new T.ShapeGeometry(outline)), tint, [0, 0, z], [1, 1, 1]);
  }
  const coat = 0x73479b, lapel = 0x4a286a, vest = 0xa2bf59, glove = 0xf3e1ca, cream = 0xc6bab1;

  // Joker has a tailored suit, pointed lapels, a green vest and an asymmetrical grin.
  const joker = new T.Group();
  rig.add(joker);
  mesh(joker, cloth, coat, [0, 1.24, 0], [.76, .66, .49]).rotation.z = -.025;
  mesh(joker, rounded, lapel, [0, .98, -.026], [.51, .19, .38]);
  cut(joker, [[-.25, 1.29], [-.23, .78], [-.02, .89], [-.04, 1.2]], -.15, lapel);
  cut(joker, [[.05, 1.26], [.07, .88], [.26, .79], [.25, 1.23]], -.153, coat);
  cut(joker, [[-.18, 1.59], [.18, 1.59], [.16, 1.08], [0, 1.02], [-.155, 1.09]], .244, vest);
  cut(joker, [[-.15, 1.62], [.15, 1.62], [.02, 1.38], [-.025, 1.35]], .249, glove);
  cut(joker, [[-.05, 1.55], [.04, 1.55], [.075, 1.27], [.017, 1.2], [-.035, 1.25]], .253, 0xd1815b);
  cut(joker, [[-.33, 1.52], [-.16, 1.64], [-.11, 1.55], [-.19, 1.36], [-.11, 1.30], [-.22, 1.09]], .267, lapel);
  cut(joker, [[.3, 1.56], [.15, 1.64], [.12, 1.55], [.196, 1.39], [.126, 1.31], [.221, 1.12]], .264, 0x9562b3);
  for (const y of [1.104, 1.168, 1.226]) mesh(joker, gem, 0xc69960, [.012, y, .27], [.014, .014, .012]);
  for (let p = 0; p < 5; p++) {
    const theta = p * Math.PI * 2 / 5;
    mesh(joker, gem, 0xd68ba9, [-.225 + Math.cos(theta) * .032, 1.457 + Math.sin(theta) * .032, .293], [.028, .028, .017]);
  }
  mesh(joker, gem, 0xeccc8a, [-.225, 1.457, .313], [.024, .024, .014]);

  const head = new T.Group();
  head.position.set(0, 1.63, .017);
  joker.add(head);
  mesh(head, gem, cream, [0, .065, 0], [.091, .115, .082]);
  mesh(head, gem, glove, [0, .257, .046], [.20, .244, .165]);
  mesh(head, gem, 0xe1c8b5, [0, .172, .052], [.153, .193, .151]);
  mesh(head, gem, 0x39705a, [0, .386, -.034], [.213, .198, .191]);
  for (let i = 0; i < 7; i++) {
    const x = -.181 + i * .054;
    const wave = mesh(head, gem, i % 2 ? 0x56a561 : 0x468b57, [x, .425 + Math.sin(i * .65) * .075, .046 + i * .007], [.077, .113, .103]);
    wave.rotation.z = -.40 - i * .045;
  }
  mesh(head, gem, 0x39765a, [-.171, .273, .017], [.045, .115, .105]);
  mesh(head, gem, 0x39765a, [.176, .286, .015], [.044, .102, .107]);
  mesh(head, gem, cream, [-.008, .231, .19], [.036, .063, .048]).rotation.z = -.17;
  cut(head, [[-.147, .317], [-.051, .288], [-.03, .304], [-.08, .336]], .204, 0x50404e);
  cut(head, [[.031, .302], [.147, .327], [.139, .278], [.049, .281]], .204, 0x50404e);
  cut(head, [[-.133, .304], [-.049, .296], [-.071, .285], [-.106, .288]], .207, 0xece3ca);
  cut(head, [[.048, .3], [.138, .315], [.116, .291], [.063, .287]], .207, 0xece3ca);
  mesh(head, gem, INK, [-.086, .294, .212], [.012, .011, .006]);
  mesh(head, gem, INK, [.09, .301, .212], [.013, .011, .006]);
  cut(head, [[-.158, .208], [-.064, .178], [.03, .168], [.166, .218], [.116, .158], [.043, .128], [-.028, .122], [-.11, .153]], .212, 0x8a2946);
  cut(head, [[-.117, .192], [-.035, .174], [.042, .175], [.128, .202], [.083, .154], [.002, .143], [-.08, .161]], .215, glove);
  for (const x of [-.055, -.012, .035, .072]) mesh(head, box, 0xa68578, [x, .161 + Math.abs(x) * .16, .217], [.003, .023, .003]);

  const arms: { upper: T.Group; lower: T.Group; palm: T.Group }[] = [];
  for (const side of [-1, 1]) {
    const arm = new T.Group(), forearm = new T.Group(), palm = new T.Group();
    arm.position.set(side * .297, 1.515, -.012);
    forearm.position.y = -.302;
    palm.position.set(0, -.243, .008);
    joker.add(arm); arm.add(forearm); forearm.add(palm);
    mesh(arm, cloth, coat, [0, -.145, 0], [.228, .342, .214]);
    mesh(forearm, cloth, coat, [0, -.116, 0], [.174, .255, .18]);
    mesh(forearm, rounded, vest, [0, -.213, .006], [.148, .053, .139]);
    mesh(forearm, rounded, lapel, [side * .019, -.171, .077], [.037, .095, .017]);
    mesh(forearm, gem, 0xcead66, [side * .024, -.197, .088], [.010, .01, .009]);
    mesh(palm, rounded, glove, [0, -.035, .005], [.124, .111, .06]);
    for (let i = 0; i < 4; i++) {
      mesh(palm, rounded, glove, [-.046 + i * .03, -.106 + Math.abs(i - 1.5) * .012, .013], [.027, .070, .038]).rotation.z = (i - 1.5) * .09;
    }
    mesh(palm, rounded, glove, [-side * .07, -.031, .028], [.043, .062, .041]).rotation.z = -side * .43;
    arms.push({ upper: arm, lower: forearm, palm });
    mesh(joker, cloth, 0x4b355e, [side * .152, .51, -.025], [.235, .98, .219]).rotation.z = -side * .055;
    for (const offset of [-.04, .021, .055]) mesh(joker, box, 0x977ba0, [side * .146 + offset, .515, .075], [.007, .68, .006]).rotation.z = -side * .054;
    mesh(joker, rounded, 0x251f2f, [side * .155, .082, .08], [.217, .16, .37]).rotation.y = side * .16;
  }

  // A second silhouette fills the back of the frame as Batman steps out of the light.
  const bat = new T.Group();
  const batDark = 0x162132, batBlue = 0x283549;
  rig.add(bat);
  mesh(bat, cloth, batBlue, [0, 1.27, -.04], [.93, .76, .53]);
  mesh(bat, gem, batDark, [0, 1.91, .01], [.204, .246, .158]);
  mesh(bat, rounded, 0x938c83, [0, 1.786, .114], [.196, .127, .086]);
  cut(bat, [[-.118, 1.937], [-.028, 1.918], [-.103, 1.902]], .181, 0xdde9e2);
  cut(bat, [[.12, 1.937], [.028, 1.918], [.103, 1.902]], .181, 0xdde9e2);
  cut(bat, [[-.234, 1.53], [-.088, 1.483], [0, 1.542], [.085, 1.48], [.239, 1.53], [.160, 1.395], [.081, 1.419], [0, 1.36], [-.086, 1.42], [-.166, 1.398]], .25, batDark);
  cut(bat, [[-.38, 1.61], [.37, 1.61], [.61, .19], [.39, .29], [.26, .14], [0, .26], [-.26, .14], [-.39, .29], [-.64, .16]], -.2, batDark);
  for (const side of [-1, 1]) {
    mesh(bat, pyramid, batDark, [side * .143, 2.106, -.027], [.086, .324, .085]).rotation.z = -side * .11;
    mesh(bat, cloth, batBlue, [side * .175, .53, -.032], [.25, .99, .236]);
    mesh(bat, rounded, batDark, [side * .178, .083, .056], [.255, .159, .365]);
    mesh(bat, cloth, batDark, [side * .41, 1.206, .03], [.24, .66, .238]).rotation.z = side * .1;
  }
  mesh(bat, rounded, 0x86704b, [0, .934, .095], [.57, .073, .38]);

  // Arkham booking alcove. Wet tiles, fixed strip lighting, measuring lines and barred walls.
  const floor = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 91);
  const matrix = new T.Matrix4();
  const color = new T.Color();
  let index = 0;
  for (let row = -6; row <= 6; row++) for (let col = -3; col <= 3; col++) {
    matrix.makeScale(.526, .07, .526).setPosition(col * .54, -.045, row * .54);
    floor.setMatrixAt(index, matrix);
    floor.setColorAt(index++, color.setHex((row + col) % 2 ? 0x343b44 : 0x5e5c61));
  }
  scene.add(floor);
  mesh(scene, box, 0x384842, [0, 1.55, -1.86], [8.5, 3.1, .17]);
  mesh(scene, box, INK, [0, .225, -1.74], [8, .47, .085]);
  mesh(scene, box, 0x7b725d, [0, .473, -1.68], [8, .055, .083]);
  for (let i = 0; i < 9; i++) {
    mesh(scene, box, i % 2 ? 0x4a5e58 : 0x778177, [0, .73 + .24 * i, -1.752], [6.5, i % 2 ? .012 : .019, .01]);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    mesh(scene, box, INK, [side * (1.04 + i * .202), 1.6, -1.523], [.044, 3.17, .079]);
  }
  const poolMaterial = new T.MeshBasicMaterial({ color: 0x9ca47b, transparent: true, opacity: .16, depthWrite: false });
  const shadowMaterial = new T.MeshBasicMaterial({ color: 0x151824, transparent: true, opacity: .36, depthWrite: false });
  const circle = shape(new T.CircleGeometry(1, 40));
  const pool = new T.Mesh(circle, poolMaterial);
  pool.rotateX(-Math.PI / 2); pool.position.set(0, -.006, .31); pool.scale.set(1.19, 1.38, 1);
  scene.add(pool);
  for (const x of [-.18, .48]) {
    const shadow = new T.Mesh(circle, shadowMaterial);
    shadow.rotateX(-Math.PI / 2); shadow.position.set(x, .005, x === -.18 ? .31 : -.48); shadow.scale.set(.40, .31, 1);
    scene.add(shadow);
  }
  const ambient = new T.HemisphereLight(0xb6d2cf, 0x6b586e, 1.72);
  const spot = new T.SpotLight(0xffdbc1, 49, 13, .55, .68, 1.5);
  spot.position.set(-1.45, 4, 2.55);
  spot.target.position.set(-.18, 1.1, .23);
  const rim = new T.DirectionalLight(0xb9a2f4, 1.57);
  rim.position.set(2.5, 2.2, -1.1);
  scene.add(ambient, spot, spot.target, rim);

  return {
    draw(progress: number, aspect: number, reduced: boolean) {
      const moment = reduced ? 1 : progress;
      const reveal = ease(0, .47, moment);
      const caught = ease(.18, .55, moment);
      const settle = ease(.56, .86, moment);
      const portrait = aspect < .7;
      const fov = portrait ? 44 : 39;
      const widthAtUnitDistance = aspect * Math.tan(T.MathUtils.degToRad(fov / 2));
      const fullBodyDistance = portrait ? Math.max(4.64, 1.23 / widthAtUnitDistance + .3) : 4.64;
      const distance = T.MathUtils.lerp(portrait ? 3.12 : 2.72, fullBodyDistance, reveal);
      joker.position.set(T.MathUtils.lerp(-.06, -.27, reveal), 0, .29);
      joker.rotation.y = T.MathUtils.lerp(-.62, -.10, caught);
      head.rotation.set(.14 * caught - .23 * settle, -.15 * reveal + .11 * settle, -.06 - .13 * settle);
      arms.forEach(({ upper, lower, palm }, i) => {
        const side = i ? 1 : -1;
        upper.rotation.z = side * (.18 + caught * 1.22 - settle * .22);
        upper.rotation.x = -.14 * caught;
        lower.rotation.z = side * (caught * 1.23 - settle * .12);
        lower.rotation.x = -.31 * caught;
        palm.rotation.x = .25 * caught;
      });
      bat.position.set(.48 + (1 - caught) * .31, 0, -.48 - (1 - caught) * .64);
      bat.rotation.y = -.15 + caught * .05;
      camera.aspect = aspect;
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.position.set(.57 - reveal * .77, 1.68 - reveal * .21, distance);
      const finalAim = portrait ? .95 : 1.2;
      camera.lookAt(0, T.MathUtils.lerp(1.42, finalAim, reveal), 0);
      renderer.render(scene, camera);
    },
    dispose() {
      floor.dispose(); floor.material.dispose();
      poolMaterial.dispose(); shadowMaterial.dispose();
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      scene.clear();
    },
  };
}
