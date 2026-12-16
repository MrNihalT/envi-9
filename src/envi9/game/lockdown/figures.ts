import * as T from "three";
import type { Vec, Workshop } from "./meshWorkshop";
import { makeBookingFace } from "./bookingFace";

type Role = "batman" | "joker" | "harley";
type FigurePose = "idle" | "walk" | "search" | "pursue" | "follow" | "surrender" | "capture";
type Pose = {
  mode: FigurePose;
  time: number;
  stride?: number;
  intensity?: number;
  reduced: boolean;
};

const FACE = Math.PI;
const FRONT: Vec = [0, FACE, 0];
const chestMark = [
  [-.21, .041], [-.14, .053], [-.072, .025], [-.036, .029], [-.021, .062],
  [0, .043], [.021, .062], [.036, .029], [.072, .025], [.14, .053], [.21, .041],
  [.17, -.011], [.102, -.006], [.074, -.038], [.038, -.026], [0, -.076],
  [-.038, -.026], [-.074, -.038], [-.102, -.006], [-.17, -.011],
] as const;

function sculptCape(shop: Workshop, parent: T.Object3D, finish: T.Material) {
  const columns = 21;
  const rows = 12;
  const build = (wind: boolean) => {
    const positions: number[] = [];
    for (let y = 0; y < rows; y++) {
      const fall = y / (rows - 1);
      for (let x = 0; x < columns; x++) {
        const u = x / (columns - 1) * 2 - 1;
        const shoulders = .38 + .205 * fall;
        const fold = Math.cos(u * Math.PI * 4.5) * (.017 + fall * .04);
        const scallop = fall ** 7 * (.055 + .085 * Math.cos(u * Math.PI * 5));
        positions.push(
          u * shoulders + (wind ? .19 * fall ** 2 : 0),
          1.62 - fall * 1.51 + scallop - Math.abs(u) * (.071 + fall * .045),
          .17 + .142 * fall + fold + (wind ? .30 * fall ** 2 * (1.2 - Math.abs(u) * .4) : 0),
        );
      }
    }
    return new T.Float32BufferAttribute(positions, 3);
  };
  const indices: number[] = [];
  const uv: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      uv.push(x / (columns - 1), y / (rows - 1));
      if (y === rows - 1 || x === columns - 1) continue;
      const a = y * columns + x;
      indices.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
    }
  }
  const geo = shop.geometry(new T.BufferGeometry());
  geo.setAttribute("position", build(false));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Skin the cape with one baked fold pose, keeping the animation on the GPU.
  geo.morphAttributes.position = [build(true)];
  const cape = new T.Mesh(geo, finish);
  parent.add(cape);
  return cape;
}

function palette(shop: Workshop, role: Role, grain: T.Texture) {
  if (role === "batman") {
    return {
      coat: shop.surface(0x384652, .77, .10, { bumpMap: grain, bumpScale: .008 }),
      ink: shop.surface(0x151d28, .69),
      trim: shop.surface(0x565e67, .72),
      skin: shop.surface(0xbc9e84, .78),
      detail: shop.surface(0x927639, .54, .24),
      light: shop.flat(0xc9ddef),
    };
  }
  if (role === "joker") {
    return {
      coat: shop.surface(0x634678, .81, 0, { bumpMap: grain, bumpScale: .006 }),
      ink: shop.surface(0x2b203e, .69),
      trim: shop.surface(0x9a71a5, .78),
      skin: shop.surface(0xe0d5c6, .77),
      detail: shop.surface(0xa4ae55, .77),
      light: shop.surface(0xf2dec3, .66),
    };
  }
  return {
    coat: shop.surface(0x813748, .82, 0, { bumpMap: grain, bumpScale: .006 }),
    ink: shop.surface(0x282331, .76),
    trim: shop.surface(0xca7181, .73),
    skin: shop.surface(0xe1c0a9, .77),
    detail: shop.surface(0xc5a776, .77),
    light: shop.surface(0xf9e7d4, .66),
  };
}

function makeFace(shop: Workshop, node: T.Group, role: Role, paint: ReturnType<typeof palette>) {
  const { skin, ink, coat, trim, light, detail } = paint;
  const front = shop.joint(node);
  front.rotation.y = FACE;
  const face = shop.parts(front);
  const jaw = role === "joker" ? .106 : role === "batman" ? .139 : .113;
  const lip = shop.surface(role === "joker" ? 0x7a263e : 0x64414b, .82);
  const shadow = shop.surface(role === "joker" ? 0x8c6c78 : 0x86716a);
  const skull = shop.contour([
    [0, -.195], [.061, -.20], [jaw, -.146], [.146, -.08], [.157, .009],
    [.159, .088], [.138, .158], [.091, .192], [0, .205],
  ], 20);
  face.add(skull, role === "batman" ? ink : skin, [0, .052, -.016], [1, 1, .86]);
  face.add(shop.orb, skin, [0, -.192, -.016], [.068, .109, .069]);
  if (role === "batman") {
    face.panel([[-.113, -.031], [-.065, -.045], [0, -.041], [.064, -.046], [.111, -.027],
      [.107, -.101], [.057, -.14], [-.058, -.14], [-.105, -.10]], skin, [0, .023, .121], .012, .008);
    for (const side of [-1, 1]) {
      face.panel([[side * .073, .139], [side * .132, .142], [side * .128, .314], [side * .064, .21]],
        ink, [0, .003, -.059], .044, .008);
      face.add(shop.orb, coat, [side * .101, .117, .035], [.061, .062, .095], [0, 0, side * .16]);
      face.panel([[side * .031, .079], [side * .118, .103], [side * .093, .066]],
        light, [0, .025, .125], .003, .001);
      face.line(trim, [[side * .025, .114, .127], [side * .091, .135, .114], [side * .128, .155, .053]], .0035);
    }
    face.panel([[-.029, .068], [0, .107], [.029, .068], [.016, .001], [-.012, -.004]],
      ink, [0, .02, .139], .010, .006);
    face.line(shadow, [[-.048, -.058, .144], [.006, -.064, .148], [.046, -.057, .144]], .0032);
  } else {
    for (const side of [-1, 1]) {
      face.add(shop.orb, skin, [side * .132, .019, .040], [.026, .068, .036], [0, 0, -side * .27]);
      face.add(shop.orb, shadow, [side * .147, .024, .060], [.009, .027, .012]);
      face.add(shop.orb, skin, [side * .091, .001, .095], [.057, .054, .037], [0, 0, side * .35]);
      face.add(shop.orb, shadow, [side * .067, .067, .108], [.049, .022, .018], [0, 0, side * .12]);
      face.add(shop.orb, light, [side * .065, .064, .120], [.035, .011, .012], [0, 0, side * .13]);
      face.add(shop.bead, detail, [side * .060, .065, .130], [.011, .010, .007]);
      face.add(shop.bead, ink, [side * .06, .065, .136], [.005, .007, .004]);
      face.line(ink, [[side * .034, .092, .124], [side * .065, .107, .130], [side * .109, .114, .106]], .0042);
    }
    face.add(shop.orb, skin, [0, .039, .132], [role === "joker" ? .027 : .025, .047, .039], [0, 0, -.11]);
    face.add(shop.bead, skin, [-.009, .006, .153], [.028, .019, .025]);
    face.add(shop.orb, skin, [0, -.103, .092], [.064, .042, .032]);
    if (role === "joker") {
      face.panel([[-.116, -.023], [-.069, -.045], [.005, -.055], [.061, -.051], [.107, -.019],
        [.122, -.007], [.098, -.057], [.054, -.092], [-.016, -.099], [-.076, -.080]], lip, [0, 0, .124], .003, .002);
      face.panel([[-.083, -.045], [-.009, -.063], [.053, -.067], [.094, -.040],
        [.043, -.079], [-.019, -.085], [-.055, -.073]], light, [0, 0, .13], .002);
      for (const x of [-.043, -.018, .01, .035, .06]) {
        face.line(shadow, [[x, -.065, .134], [x + .004, -.078, .133]], .0011, 2);
      }
      face.line(lip, [[-.119, -.005, .112], [-.102, -.030, .131], [-.081, -.043, .135]], .004);
      face.line(lip, [[.118, .015, .111], [.107, -.028, .132], [.084, -.046, .134]], .0037);
      const hair = shop.surface(0x294738, .68);
      const highlight = shop.surface(0x578259, .63);
      face.add(shop.orb, hair, [0, .158, -.053], [.164, .145, .145]);
      for (let row = 0; row < 7; row++) {
        const x = (row - 3) * .035;
        face.line(row % 2 ? highlight : hair, [[x - .028, .117, .088], [x + .005, .214, .051],
          [x + .036, .245 - Math.abs(x) * .35, -.013], [x + .052, .16, -.128]], .030 - Math.abs(x) * .05);
      }
      face.add(shop.orb, hair, [-.147, .085, -.030], [.023, .062, .067]);
      face.add(shop.orb, hair, [.145, .097, -.034], [.022, .056, .064]);
    } else {
      face.line(lip, [[-.045, -.044, .124], [0, -.059, .136], [.042, -.043, .123]], .0048);
      face.add(shop.orb, detail, [0, .144, -.04], [.16, .132, .134]);
      for (const side of [-1, 1]) {
        face.line(detail, [[side * .111, .178, .004], [side * .175, .128, -.015], [side * .199, .061, -.035],
          [side * .192, -.031, -.092], [side * .239, -.106, -.124]], .042);
        face.line(side < 0 ? trim : coat, [[side * .185, -.004, -.057], [side * .207, -.061, -.089],
          [side * .245, -.114, -.136]], .025);
      }
    }
  }
  face.build();
}

export function createFigure(shop: Workshop, parent: T.Object3D, role: Role, grain: T.Texture, bookingArt?: T.Texture) {
  const root = shop.joint(parent);
  const hips = shop.joint(root);
  const body = shop.joint(hips);
  const head = shop.joint(body, [0, role === "batman" ? 1.75 : 1.68, 0]);
  const paint = palette(shop, role, grain);
  const { coat, ink, trim, light, detail, skin } = paint;
  const broad = role === "batman";
  const waist = broad ? .30 : .224;
  const shoulder = broad ? .37 : .285;
  const chest = shop.parts(body);
  const torso = shop.contour([
    [0, -.51], [.83, -.51], [.85, -.34], [.82, -.15], [.94, .16], [1.04, .32],
    [.92, .44], [.48, .52], [0, .52],
  ]);
  chest.add(torso, coat, [0, 1.23, -.017], [waist, .68, broad ? .215 : .169]);
  chest.add(shop.sleeve, ink, [0, .92, 0], [waist * .85, .24, .162]);
  chest.add(shop.sleeve, ink, [0, 1.587, -.025], [waist * .62, .15, .115]);
  if (broad) {
    for (const side of [-1, 1]) {
      chest.add(shop.orb, coat, [side * .158, 1.398, -.125], [.160, .14, .106], [0, side * .22, side * .21]);
      chest.add(shop.rounded, ink, [side * .218, 1.106, -.136], [.085, .19, .073], [0, side * .27, side * .29]);
      for (const y of [1.08, 1.16, 1.238]) {
        chest.add(shop.rounded, trim, [side * .079, y, -.184], [.137, .062, .046], [0, side * .28, side * .12]);
      }
    }
    chest.panel(chestMark, ink, [0, 1.427, -.226], .007, .005, FRONT);
    chest.add(shop.sleeve, detail, [0, .914, 0], [.274, .087, .181]);
    chest.add(shop.rounded, detail, [0, .924, -.183], [.138, .102, .044]);
    chest.add(shop.rounded, ink, [0, .924, -.208], [.083, .052, .013]);
    for (const side of [-1, 1]) {
      for (const i of [0, 1, 2]) {
        chest.add(shop.rounded, detail, [side * (.13 + i * .052), .921, -.157 + i * .062], [.050, .099, .049], [0, side * i * .38, 0]);
      }
    }
  } else {
    chest.panel([[-.148, .27], [.148, .27], [.126, -.21], [0, -.28], [-.126, -.21]],
      role === "joker" ? detail : ink, [0, 1.239, -.172], .009, .003, FRONT);
    chest.panel([[-.084, .12], [.084, .12], [.013, .013], [-.018, .015]],
      light, [0, 1.51, -.181], .008, .004, FRONT);
    for (const side of [-1, 1]) {
      chest.panel([[side * .062, .298], [side * .191, .227], [side * .149, .060], [side * .186, .002],
        [side * .108, -.223], [side * .091, -.007], [side * .116, .112]],
      role === "joker" ? trim : coat, [0, 1.236, -.184], .008, .005, FRONT);
      chest.line(trim, [[side * .179, 1.38, -.100], [side * .192, 1.234, -.119], [side * .181, 1.01, -.124]], .0026);
    }
    if (role === "joker") {
      chest.panel([[-.045, .093], [.046, .093], [.052, -.081], [.005, -.153], [-.038, -.082]],
        ink, [0, 1.458, -.195], .007, .002, FRONT);
      for (const y of [1.11, 1.166, 1.226]) chest.add(shop.bead, trim, [.017, y, -.194], [.011, .011, .009]);
      for (let i = 0; i < 5; i++) {
        const theta = i * Math.PI * .4;
        chest.add(shop.bead, trim, [-.154 + Math.cos(theta) * .022, 1.404 + Math.sin(theta) * .022, -.197], [.019, .016, .011]);
      }
      chest.add(shop.bead, detail, [-.154, 1.405, -.211], [.016, .016, .006]);
    }
  }
  chest.build();
  const originalFace = shop.joint(head);
  makeFace(shop, originalFace, role, paint);
  const bookingFace = bookingArt && role === "joker" ? makeBookingFace(shop, head, bookingArt) : null;

  const limbs = [-1, 1].map(side => {
    const upper = shop.joint(body, [side * shoulder, 1.469, -.006]);
    const elbow = shop.joint(upper, [0, -.285, 0]);
    const palm = shop.joint(elbow, [0, -.247, -.007]);
    const thigh = shop.joint(hips, [side * (broad ? .155 : .125), .823, 0]);
    const knee = shop.joint(thigh, [0, -.369, 0]);
    const tip = shop.parts(upper);
    const fore = shop.parts(elbow);
    const hand = shop.parts(palm);
    const pants = shop.parts(thigh);
    const boot = shop.parts(knee);
    const arm = broad ? .109 : .086;
    const leg = broad ? .116 : .093;
    tip.add(shop.sleeve, coat, [0, -.139, 0], [arm, .34, arm * .97]);
    tip.add(shop.orb, broad ? ink : coat, [side * arm * .13, -.03, 0], [arm * 1.0, broad ? .107 : .087, arm * 1.06]);
    fore.add(shop.orb, broad ? ink : coat, [0, -.001, 0], [arm * .70, .062, arm * .80]);
    fore.add(shop.sleeve, broad ? ink : coat, [0, -.121, 0], [arm * .85, .271, arm * .94]);
    fore.add(shop.sleeve, broad ? coat : detail, [0, -.222, 0], [arm * .84, .073, arm * .85]);
    if (broad) {
      fore.add(shop.rounded, coat, [side * .024, -.114, -.063], [.112, .18, .035]);
      for (const y of [-.04, -.106, -.168]) {
        fore.panel([[0, -.021], [.040, -.025], [.012, .056]], ink, [side * .079, y, .021], .025, .004, [0, 0, side * .3]);
      }
    } else {
      for (const y of [-.174, -.147, -.120]) fore.add(shop.bead, trim, [side * .051, y, -.042], [.008, .008, .007]);
    }
    hand.add(shop.orb, broad ? ink : skin, [0, -.048, -.009], [.048, .067, .030]);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .021;
      hand.add(shop.orb, broad ? ink : skin, [x, -.095, -.014 - i * .003], [.013, .033 - Math.abs(i - 1.4) * .005, .018]);
    }
    hand.add(shop.orb, broad ? ink : skin, [-side * .037, -.048, -.025], [.021, .042, .024], [0, 0, side * .32]);
    pants.add(shop.sleeve, broad ? coat : ink, [0, -.178, 0], [leg, .427, leg * 1.01]);
    boot.add(shop.orb, broad ? coat : ink, [0, -.013, -.004], [leg * .78, .062, leg * .81]);
    boot.add(shop.sleeve, ink, [0, -.176, -.006], [leg * .82, .405, leg * .88]);
    boot.add(shop.rounded, broad ? ink : coat, [0, -.355, -.057], [leg * 1.80, .134, .305]);
    boot.add(shop.rounded, ink, [0, -.406, -.060], [leg * 1.85, .034, .316]);
    if (broad) {
      boot.add(shop.orb, coat, [0, -.014, -.057], [.089, .068, .047]);
      boot.add(shop.rounded, coat, [0, -.159, -.072], [.095, .224, .041]);
      for (const y of [-.13, -.18, -.23]) boot.add(shop.rounded, trim, [0, y, -.094], [.084, .027, .015]);
    } else if (role === "joker") {
      for (const x of [-.05, .031, .064]) {
        pants.line(trim, [[x, -.02, -.079], [x + .003, -.18, -.090], [x + .004, -.346, -.071]], .0025);
        boot.line(trim, [[x, -.019, -.066], [x + .002, -.13, -.078], [x + .003, -.274, -.057]], .0025);
      }
      boot.add(shop.rounded, detail, [0, -.309, -.095], [.063, .013, .035]);
    }
    [tip, fore, hand, pants, boot].forEach(segment => segment.build());
    return { upper, elbow, palm, thigh, knee };
  });
  const cape = broad ? sculptCape(shop, hips, shop.surface(0x171e2b, .76, 0, {
    side: T.DoubleSide, bumpMap: grain, bumpScale: .005,
  })) : null;

  // Feet use distance from the simulation, so slower strides and the boot sounds stay in step.
  function pose({ mode, time, stride = 0, intensity = 1, reduced }: Pose) {
    if (bookingFace) {
      bookingFace.visible = !!bookingArt?.image;
      originalFace.visible = !bookingFace.visible;
    }
    const walking = mode === "walk" || mode === "pursue" || mode === "follow";
    const search = mode === "search";
    const caught = mode === "surrender";
    const motion = reduced ? 0 : walking ? 1 : 0;
    const breath = reduced ? 0 : Math.sin(time * 2.2);
    const march = mode === "pursue" ? 1.26 : 1;
    const surrender = caught ? intensity : 0;
    const capture = mode === "capture" ? intensity : 0;
    hips.position.y = motion * Math.abs(Math.sin(stride)) * .027;
    body.rotation.set(motion * .084 * march + capture * .11, motion * Math.sin(stride) * .050 - capture * .14, breath * .010 + surrender * -.06);
    head.rotation.set(
      search ? -.11 + breath * .085 : surrender * -.23,
      search ? (reduced ? .24 : Math.sin(time * 2.62) * .39) : -.05 * motion * Math.sin(stride),
      surrender * -.15 + breath * .014,
    );
    for (const [i, limb] of limbs.entries()) {
      const side = i === 0 ? -1 : 1;
      const swing = Math.cos(stride + i * Math.PI);
      limb.thigh.rotation.x = swing * .48 * motion * march;
      limb.knee.rotation.x = Math.max(0, -swing) * .65 * motion;
      const reach = i === 1 ? capture : capture * .28;
      limb.upper.rotation.set(-swing * .44 * motion - surrender * .12 + reach * 1.36, -side * reach * .18, side * (.09 + surrender * .81 + reach * .12));
      limb.elbow.rotation.set(-.065 - .22 * motion - surrender * .54 + reach * .33, 0, side * surrender * 1.42);
      limb.palm.rotation.set(surrender * .29, side * (surrender * .40 - .05), 0);
    }
    if (cape?.morphTargetInfluences) {
      cape.morphTargetInfluences[0] = reduced ? 0 : .09 + motion * (.29 + Math.abs(Math.sin(stride)) * .37) * march;
    }
  }
  return { root, pose };
}
