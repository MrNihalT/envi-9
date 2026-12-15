import * as T from "three";
import { createFigure } from "./figures";
import { workshop, type Workshop } from "./meshWorkshop";

const ease = (start: number, end: number, t: number) => T.MathUtils.smoothstep(t, start, end);

function bookingBoard(shop: Workshop, stage: T.Scene) {
  const wall = shop.joint(stage);
  const charcoal = shop.surface(0x202c30, .92);
  const steel = shop.surface(0x3b4949, .72);
  const bronze = shop.surface(0x655c46, .81);
  const slate = shop.surface(0x566458, .89);
  const wallMesh = shop.parts(wall);
  wallMesh.add(shop.cube, charcoal, [0, 1.65, -1.99], [8.4, 3.3, .21]);
  wallMesh.add(shop.cube, steel, [0, .234, -1.866], [8.1, .467, .068]);
  wallMesh.add(shop.cube, bronze, [0, .454, -1.816], [8.04, .075, .046]);
  wallMesh.add(shop.cube, slate, [0, 1.76, -1.844], [3.03, 2.28, .091]);
  wallMesh.add(shop.cube, charcoal, [0, 1.76, -1.789], [2.84, 2.10, .035]);
  for (let i = 0; i < 9; i++) {
    const y = .81 + .218 * i;
    wallMesh.add(shop.cube, i % 2 === 0 ? steel : slate, [0, y, -1.765], [i % 2 ? 2.63 : 2.25, .014, .016]);
    wallMesh.add(shop.cube, bronze, [-1.31, y, -1.749], [.104, .026, .015]);
    wallMesh.add(shop.cube, bronze, [1.31, y, -1.749], [.104, .026, .015]);
  }
  for (const side of [-1, 1]) {
    wallMesh.add(shop.cube, bronze, [side * 1.43, 1.766, -1.776], [.043, 2.14, .024]);
    for (let i = 0; i < 8; i++) {
      wallMesh.add(shop.barrel, steel, [side * (1.49 + i * .23), 1.682, -1.57], [.028, 3.35, .037]);
    }
    for (const y of [.66, 1.05, 2.66]) {
      wallMesh.add(shop.cube, charcoal, [side * 2.52, y, -1.549], [2.06, .067, .095]);
    }
  }
  wallMesh.add(shop.cube, charcoal, [0, 3.01, -1.06], [3.05, .183, .354]);
  wallMesh.add(shop.cube, shop.flat(0xcde5bd), [0, 2.909, -1.06], [2.47, .028, .11]);
  wallMesh.build();
  const ink = shop.texture(512, 128, ctx => {
    ctx.fillStyle = "#1e2829";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#93896d";
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.font = "bold 41px Georgia";
    ctx.fillStyle = "#c9beb1";
    ctx.textAlign = "center";
    ctx.fillText("ARKHAM INTAKE", 256, 58);
    ctx.font = "bold 19px monospace";
    ctx.fillStyle = "#b4c190";
    ctx.fillText("LOWER SECURITY  /  STATION 09", 256, 92);
  });
  ink.colorSpace = T.SRGBColorSpace;
  const title = new T.Mesh(shop.geometry(new T.PlaneGeometry(1.61, .403)), shop.flat(0xffffff, { map: ink }));
  title.position.set(0, 2.67, -1.742);
  stage.add(title);
}

function intakeFloor(shop: Workshop, scene: T.Scene) {
  const floorFinish = shop.material(new T.MeshStandardMaterial({ roughness: .79, metalness: .11 }));
  const tiles = new T.InstancedMesh(shop.cube, floorFinish, 143);
  const matrix = new T.Matrix4();
  const color = new T.Color();
  let index = 0;
  for (let row = -6; row <= 6; row++) {
    for (let col = -5; col <= 5; col++) {
      matrix.makeScale(.525, .07, .525).setPosition(col * .54, -.045, row * .54);
      tiles.setMatrixAt(index, matrix);
      tiles.setColorAt(index++, color.setHex((row + col) % 2 ? 0x3f454a : 0x74727a));
    }
  }
  scene.add(tiles);
  for (const [x, z, radius] of [[-.19, .33, .48], [.45, -.61, .51]]) {
    const surface = shop.flat(0x121a1d, { transparent: true, opacity: .32, depthWrite: false });
    const shadow = new T.Mesh(shop.geometry(new T.CircleGeometry(radius, 26)), surface);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, .006, z);
    shadow.scale.set(1.05, .72, 1);
    scene.add(shadow);
  }
  return tiles;
}

/** Construct the intake set on the first capture and share it with every retry. */
export function createCapture(renderer: T.WebGLRenderer, bookingArt: T.Texture) {
  const shop = workshop();
  const scene = new T.Scene();
  scene.background = new T.Color(0x141d23);
  scene.fog = new T.Fog(0x141d23, 7.0, 15.5);
  const camera = new T.PerspectiveCamera(37, 1, .06, 24);
  const fabric = shop.finishTexture("cloth");
  const joker = createFigure(shop, scene, "joker", fabric, bookingArt);
  const bat = createFigure(shop, scene, "batman", fabric);
  bookingBoard(shop, scene);
  const floor = intakeFloor(shop, scene);
  const fill = new T.HemisphereLight(0xc0d0cb, 0x63536b, 1.46);
  const key = new T.SpotLight(0xffdeb8, 54, 12, .49, .66, 1.48);
  key.position.set(-1.7, 3.5, 2.7);
  key.target.position.set(-.25, 1.19, .31);
  const backlight = new T.DirectionalLight(0x9cbcea, 2.16);
  backlight.position.set(1.6, 2.8, -1.2);
  const frontFill = new T.DirectionalLight(0xc9c8b7, .54);
  frontFill.position.set(.4, 1.3, 2.5);
  scene.add(fill, key, key.target, backlight, frontFill);
  return {
    draw(progress: number, aspect: number, reduced: boolean) {
      const time = reduced ? 1 : progress;
      const arc = ease(.04, .79, time);
      const entrance = ease(.06, .70, time);
      const hands = ease(.24, .64, time);
      const smile = ease(.53, .82, time);
      const portrait = aspect < .72;
      const fov = portrait ? 45 : 38;
      const horizontal = aspect * Math.tan(T.MathUtils.degToRad(fov / 2));
      const frameDistance = portrait ? Math.max(3.9, .89 / horizontal + .4) : 4.28;
      const actorX = portrait ? -.23 : -.37;
      joker.root.position.set(actorX, 0, .33);
      joker.root.rotation.y = Math.PI - .38 + hands * .28 + smile * .05;
      joker.pose({ mode: "surrender", time: time * 4.2, intensity: hands * (.96 - smile * .14), reduced });
      bat.root.position.set((portrait ? .49 : .53) + (1 - entrance) * .19, 0, -.51 - (1 - entrance) * .96);
      bat.root.rotation.y = Math.PI + .15 - entrance * .13;
      bat.pose({ mode: entrance < .99 ? "walk" : "idle", time: time * 4.2, stride: entrance * Math.PI * 1.9, reduced });
      camera.aspect = aspect;
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.position.set(
        T.MathUtils.lerp(actorX + .75, .02, arc),
        T.MathUtils.lerp(1.58, 1.31, arc),
        T.MathUtils.lerp(portrait ? 2.50 : 2.19, frameDistance, arc),
      );
      camera.lookAt(T.MathUtils.lerp(actorX, 0, arc), T.MathUtils.lerp(1.57, portrait ? .84 : 1.18, arc), 0);
      renderer.render(scene, camera);
    },
    dispose() {
      floor.dispose();
      shop.dispose();
      scene.clear();
    },
  };
}
