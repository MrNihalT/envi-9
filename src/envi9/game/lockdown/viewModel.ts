import * as T from "three";
import { workshop, type Workshop, type Vec } from "./meshWorkshop";
import type { Gadget } from "./model";

/** What the free hand is doing: pushing a door, throwing a switch or taking something. */
export type ReachKind = "push" | "switch" | "take";
const REACH_SECONDS = .52;
type Frame = {
  reach: { since: number; kind: ReachKind };
  motion: number;
  paces: number;
  stance: number;
  sinceFire: number;
  sinceSwap: number;
  kit: Gadget;
  lastGadget: Gadget;
  reduced: boolean;
  bobbing: boolean;
};

function paintedLabel(shop: Workshop, width: number, height: number, draw: (canvas: CanvasRenderingContext2D) => void) {
  const texture = shop.texture(width, height, draw);
  texture.colorSpace = T.SRGBColorSpace;
  return shop.material(new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }));
}

function makeWrist(shop: Workshop, parent: T.Group) {
  const jacket = shop.surface(0x523660, .77);
  const stitching = shop.surface(0x947499, .84);
  const lining = shop.surface(0x201b2a, .81);
  const shirt = shop.surface(0xa6a362, .8);
  const pale = shop.surface(0xd2b8a8, .74);
  const pink = shop.surface(0xba9289, .83);
  const nail = shop.surface(0xa28a82, .49);
  const brass = shop.surface(0x9a773c, .47, .23);
  const vein = shop.surface(0xa8949b, .82);
  const forearm = shop.joint(parent);
  const bits = shop.parts(forearm);
  const sleeve = shop.contour([
    [0, -.50], [.78, -.50], [.91, -.42], [.95, -.30], [.90, -.08],
    [1, .05], [.95, .19], [.87, .32], [.82, .43], [.78, .50], [0, .50],
  ], 16);
  bits.link(sleeve, jacket, [.114, -.108, .044], [.232, -.206, .402], .076, .066);
  bits.link(shop.sleeve, lining, [.112, -.109, .033], [.132, -.123, .095], .068, .054);
  bits.link(shop.sleeve, shirt, [.111, -.101, .021], [.128, -.119, .077], .059, .050);
  bits.link(shop.sleeve, pale, [.102, -.093, -.023], [.12, -.114, .064], .044, .033);
  const seam = [[.153, -.064, .080], [.172, -.072, .150], [.195, -.090, .221], [.222, -.114, .308], [.246, -.151, .400]] as const;
  bits.line(stitching, seam, .0015, 16);
  bits.line(lining, [[.067, -.083, .084], [.089, -.103, .143], [.107, -.135, .237], [.150, -.162, .336]], .0026);
  for (let i = 0; i < 3; i++) {
    bits.add(shop.bead, brass, [.160 + .012 * i, -.087 - .010 * i, .096 + .021 * i], [.009, .004, .008]);
  }
  for (const dy of [0, .018, .032]) {
    bits.line(jacket, [[.081, -.100 - dy, .081], [.113, -.073 - dy, .110], [.145, -.066 - dy, .132]], .0063);
  }
  bits.build();

  // The visible back of the hand tapers into the wrist. Fingers bend around the handle in separate segments.
  const hand = shop.joint(parent);
  const grip = shop.parts(hand);
  grip.add(shop.orb, pale, [.099, -.083, -.041], [.053, .039, .082], [.16, .24, -.34]);
  grip.add(shop.orb, pale, [.126, -.075, -.072], [.024, .031, .049], [0, -.17, -.34]);
  grip.add(shop.orb, pink, [.104, -.105, -.023], [.044, .023, .037], [0, .26, .12]);
  grip.line(vein, [[.153, -.081, -.018], [.145, -.059, -.047], [.140, -.058, -.083], [.130, -.057, -.100]], .00155);
  grip.line(vein, [[.129, -.047, -.002], [.119, -.049, -.050], [.115, -.056, -.077]], .00145);
  grip.line(pink, [[.113, -.058, .018], [.125, -.055, .019], [.141, -.061, .015]], .00122);
  grip.line(pink, [[.112, -.066, .029], [.127, -.061, .033], [.141, -.063, .025]], .00146);
  for (const [index, baseY, baseZ] of [[0, -.075, -.126], [1, -.097, -.122], [2, -.119, -.109], [3, -.137, -.091]]) {
    const start: Vec = [.115 - index * .007, baseY + .017, baseZ + .040];
    const bend: Vec = [.076 - index * .006, baseY + .006, baseZ - .016];
    const middle: Vec = [.044 - index * .005, baseY - .006, baseZ - .021];
    const end: Vec = [.036 - index * .003, baseY - .012, baseZ - .006];
    const radius = .0122 - index * .00085;
    grip.link(sleeve, pale, start, bend, radius * 1.1);
    grip.add(shop.bead, pink, bend, [radius, radius * .97, radius * 1.18]);
    grip.link(sleeve, pale, bend, middle, radius, radius * .94);
    grip.link(sleeve, pale, middle, end, radius * .86, radius * .83);
    grip.add(shop.bead, nail, [end[0], end[1] + radius * .75, end[2] - .002],
      [radius * .63, .0018, radius * .66], [0, -.19, 0]);
    grip.line(pink, [[bend[0] + .010, bend[1] + .010, bend[2] - .004], [bend[0] + .002, bend[1] + .012, bend[2] + .010]], .0012);
  }
  const thumb = shop.joint(hand, [.118, -.054, -.053]);
  const thumbParts = shop.parts(thumb);
  thumbParts.add(shop.orb, pale, [.012, -.013, .007], [.021, .031, .027]);
  thumbParts.link(sleeve, pale, [.012, .003, .005], [.013, .034, -.035], .015);
  thumbParts.add(shop.bead, pink, [.013, .034, -.035], [.015, .014, .016]);
  thumbParts.link(sleeve, pale, [.013, .034, -.035], [.012, .039, -.075], .013);
  thumbParts.add(shop.bead, nail, [.022, .047, -.064], [.005, .010, .012], [.10, -.15, -.67]);
  thumbParts.line(pink, [[.018, .048, -.034], [.023, .043, -.033], [.025, .036, -.032]], .0011);
  thumbParts.build();
  grip.build();
  return { hand, thumb, forearm };
}

function makeFlagGun(shop: Workshop, parent: T.Group) {
  const blued = shop.surface(0x342e47, .47, .31);
  const beveled = shop.surface(0x565066, .45, .27);
  const handBlack = shop.surface(0x1f1822, .70);
  const etched = shop.surface(0xa08048, .47, .29);
  const polished = shop.surface(0xd1ad6a, .4, .28);
  const enamel = shop.surface(0x556c58, .50, .12);
  const oxblood = shop.surface(0x884557, .46, .18);
  const wood = shop.surface(0x704c45, .77);
  const body = shop.joint(parent);
  const parts = shop.parts(body);
  const tube: Vec = [Math.PI / 2, 0, 0];
  parts.add(shop.rounded, handBlack, [.058, -.065, -.085], [.076, .145, .098], [-.38, 0, 0]);
  parts.add(shop.rounded, wood, [.095, -.067, -.078], [.024, .129, .087], [-.38, 0, 0]);
  parts.add(shop.rounded, wood, [.024, -.067, -.078], [.022, .129, .087], [-.38, 0, 0]);
  parts.add(shop.rounded, polished, [.059, -.124, -.056], [.07, .018, .101], [-.38, 0, 0]);
  parts.add(shop.rounded, blued, [.048, .019, -.119], [.098, .101, .160]);
  parts.add(shop.rounded, beveled, [.048, .065, -.142], [.082, .036, .167]);
  parts.add(shop.rounded, blued, [.047, .072, -.240], [.063, .045, .204]);
  parts.add(shop.barrel, enamel, [.047, .049, -.249], [.036, .232, .036], tube);
  parts.add(shop.barrel, blued, [.047, .049, -.304], [.032, .204, .032], tube);
  parts.add(shop.barrel, etched, [.047, .049, -.365], [.039, .039, .039], tube);
  parts.add(shop.rounded, enamel, [.047, .093, -.341], [.041, .020, .025]);
  parts.add(shop.bead, polished, [.047, .103, -.343], [.007, .004, .005]);
  for (const z of [-.202, -.233, -.264, -.295, -.326]) {
    parts.add(shop.ring, etched, [.047, .049, z], [.034, .034, .034]);
  }
  for (const sign of [-1, 1]) {
    const x = .048 + sign * .052;
    parts.add(shop.rounded, etched, [x, .028, -.123], [.012, .046, .112]);
    parts.add(shop.rounded, oxblood, [x + sign * .006, .028, -.123], [.010, .035, .102]);
    for (const z of [-.157, -.087]) {
      parts.add(shop.bead, polished, [x + sign * .011, .028, z], [.004, .007, .007]);
    }
    parts.line(polished, [[x + sign * .013, .031, -.147], [x + sign * .012, .043, -.132],
      [x + sign * .012, .031, -.114], [x + sign * .013, .043, -.098]], .0021);
  }
  parts.line(blued, [[.064, -.003, -.182], [.065, -.052, -.169], [.065, -.069, -.132], [.064, -.047, -.111]], .009, 16);
  parts.line(polished, [[.070, -.012, -.150], [.073, -.031, -.141], [.073, -.040, -.145]], .006);
  const bell = shop.contour([[.021, -.044], [.039, -.028], [.044, -.013], [.048, .022], [.065, .046],
    [.068, .055], [.058, .056], [.050, .040], [.031, .022], [.024, -.042]], 24);
  parts.add(bell, etched, [.047, .047, -.399], [1, 1, 1], [-Math.PI / 2, 0, 0]);
  parts.add(shop.ring, polished, [.047, .047, -.455], [.063, .063, .063]);
  parts.add(shop.barrel, handBlack, [.047, .047, -.413], [.034, .015, .034], tube);
  parts.add(shop.barrel, beveled, [.047, .065, -.033], [.024, .022, .024], tube);
  parts.add(shop.ring, polished, [.047, .065, -.019], [.018, .018, .018]);
  parts.add(shop.bead, oxblood, [.047, .065, -.016], [.011, .010, .007]);
  parts.build();

  const banner = shop.joint(body, [.047, .047, -.455]);
  const spindle = shop.parts(banner);
  spindle.link(shop.barrel, polished, [0, 0, .012], [0, 0, -.156], .005);
  spindle.add(shop.bead, polished, [0, 0, -.162], [.009, .009, .011]);
  spindle.build();
  const paper = paintedLabel(shop, 256, 128, ctx => {
    ctx.fillStyle = "#ebdd9b";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#522a46";
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.strokeStyle = "#a2775c";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 220, 92);
    ctx.fillStyle = "#46263e";
    ctx.font = "900 italic 66px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("POP!", 128, 86, 188);
    ctx.font = "bold 14px monospace";
    ctx.fillText("ARKHAM AFTER DARK", 128, 107);
    for (let x = 26; x < 232; x += 8) {
      ctx.fillStyle = "rgba(96,51,85,.13)";
      ctx.fillRect(x, 31, 1, 51);
    }
  });
  const flag = new T.Mesh(shop.geometry(new T.PlaneGeometry(.154, .079, 6, 2)), paper);
  flag.position.set(.068, .047, -.149);
  banner.add(flag);
  return { body, banner, flag };
}

function makeFogProp(shop: Workshop, parent: T.Group) {
  const body = shop.joint(parent, [.051, -.002, -.096]);
  const brass = shop.surface(0xc39a5b, .43, .24);
  const top = shop.surface(0x446460, .56, .25);
  const bottle = shop.surface(0x514561, .52, .18);
  const ink = shop.surface(0x1c2130, .74);
  const oxide = shop.surface(0x9e6378, .54, .13);
  const rim = shop.flat(0xcbe8a8);
  const canister = shop.parts(body);
  canister.add(shop.sleeve, bottle, [0, .006, 0], [.057, .147, .055], [0, 0, -.07]);
  canister.add(shop.barrel, brass, [0, -.057, 0], [.059, .016, .057]);
  canister.add(shop.barrel, top, [0, .068, 0], [.049, .024, .048]);
  canister.add(shop.barrel, ink, [0, .086, .002], [.036, .023, .035]);
  canister.add(shop.barrel, brass, [0, .105, .002], [.038, .017, .037]);
  canister.add(shop.barrel, oxide, [0, .116, -.002], [.026, .018, .022]);
  canister.add(shop.rounded, top, [.023, .090, -.048], [.032, .032, .077], [0, -.15, 0]);
  canister.add(shop.rounded, brass, [.022, .091, -.083], [.035, .028, .016]);
  canister.add(shop.rounded, ink, [.023, .091, -.093], [.023, .015, .010]);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const x = Math.cos(angle), z = Math.sin(angle);
    canister.add(shop.rounded, top, [x * .052, .038, z * .051], [.008, .045, .006], [0, -angle, 0]);
    canister.add(shop.bead, brass, [x * .052, -.047, z * .052], [.005, .006, .005]);
  }
  canister.add(shop.rounded, ink, [.024, .045, .043], [.038, .045, .025]);
  canister.add(shop.rounded, rim, [.026, .047, .058], [.010, .020, .004]);
  canister.add(shop.rounded, brass, [-.009, .044, .056], [.007, .019, .004]);
  canister.build();
  const stamp = paintedLabel(shop, 128, 128, ctx => {
    ctx.fillStyle = "#ccc190";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#786e56";
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = "#373046";
    ctx.font = "900 italic 37px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("FOG", 64, 63);
    ctx.font = "bold 11px monospace";
    ctx.fillText("STAGE RESERVE", 64, 90);
    ctx.fillText("09", 64, 109);
  });
  const plate = new T.Mesh(shop.geometry(new T.PlaneGeometry(.066, .068)), stamp);
  plate.position.set(0, -.010, .056);
  body.add(plate);
  return body;
}

export function createViewModel(renderer: T.WebGLRenderer, phone = false) {
  const shop = workshop(phone ? "light" : "fine");
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(49, 1, .025, 4);
  const rig = shop.joint(scene);
  const hand = makeWrist(shop, rig);
  const flagGun = makeFlagGun(shop, rig);
  const fogProp = makeFogProp(shop, rig);
  // The free hand is the same model, mirrored. It is only drawn while it reaches for something.
  const reacher = shop.joint(scene);
  for (const part of [hand.hand, hand.forearm]) reacher.add(part.clone(true));
  reacher.visible = false;
  const fill = new T.HemisphereLight(0xc7dbdf, 0x68566b, 1.47);
  const warm = new T.DirectionalLight(0xffe3c1, 2.12);
  warm.position.set(-.8, 1.6, 1);
  const cool = new T.DirectionalLight(0xaabdfa, 1.28);
  cool.position.set(1.1, .9, -1);
  scene.add(fill, warm, cool);
  return {
    resize(aspect: number) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    draw(frame: Frame) {
      const { kit, lastGadget, reduced, bobbing, motion, paces, stance, sinceFire, sinceSwap } = frame;
      const portrait = camera.aspect < .85;
      const scale = T.MathUtils.clamp(camera.aspect / .74, .54, .92);
      const cycle = paces * Math.PI;
      const sway = reduced || !bobbing ? 0 : Math.min(.016, motion * .0042);
      const nudge = reduced ? 0 : Math.max(0, 1 - sinceFire / .34);
      const swap = reduced || sinceSwap >= .32 ? 0 : (1 - sinceSwap / .32) ** 2;
      const flagOut = lastGadget === "pop" && sinceFire < .62 && kit === "pop";
      rig.scale.setScalar(scale);
      rig.position.set(
        (portrait ? camera.aspect * .047 : .208) + Math.sin(cycle) * sway * .66,
        (portrait ? -.134 : -.225) + Math.abs(Math.cos(cycle)) * sway + nudge * .019 - stance * .018 - swap * .12,
        -.70 + nudge * .032,
      );
      rig.rotation.set(-.046 + nudge * .12 - swap * .38, -.31 + Math.sin(cycle) * sway * 2, -.108 + nudge * .09);
      flagGun.body.visible = kit === "pop";
      fogProp.visible = kit === "fog";
      fogProp.rotation.z = kit === "fog" ? -nudge * .17 : 0;
      hand.hand.rotation.y = kit === "fog" ? .13 : 0;
      hand.thumb.rotation.z = kit === "fog" ? -.24 - nudge * .21 : nudge * .04;
      flagGun.banner.visible = flagOut;
      if (flagOut) {
        const extension = reduced ? 1 : Math.min(1, sinceFire * 18);
        flagGun.banner.scale.z = .16 + extension * .84;
        flagGun.banner.rotation.y = reduced ? 0 : Math.sin(sinceFire * 28) * .32 * (1 - sinceFire / .7);
        flagGun.flag.rotation.x = reduced ? 0 : Math.sin(sinceFire * 38) * .20;
      }
      const { since, kind: action } = frame.reach;
      reacher.visible = !reduced && since >= 0 && since < REACH_SECONDS;
      if (reacher.visible) {
        const t = since / REACH_SECONDS, out = Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .8;
        const across = portrait ? camera.aspect * .3 : .36;
        reacher.scale.set(-scale * 1.12, scale * 1.12, scale * 1.12);
        reacher.position.set(-across + out * across * (action === "push" ? .62 : .8), -.40 + out * (action === "switch" ? .30 : .24) - (action === "switch" ? Math.max(0, t - .45) * .16 : 0), -.42 - out * .30 + (action === "take" ? Math.max(0, t - .5) * .2 : 0));
        reacher.rotation.set(.5 - out * .5, .42 - out * .2, action === "switch" ? .5 - t * .5 : .12);
      }
      renderer.clearDepth();
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
    warm() {
      const hidden: T.Object3D[] = [];
      scene.traverse(node => { if (!node.visible) { node.visible = true; hidden.push(node); } });
      renderer.compile(scene, camera);
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
      hidden.forEach(node => { node.visible = false; });
    },
    dispose() {
      shop.dispose();
      scene.clear();
    },
  };
}
