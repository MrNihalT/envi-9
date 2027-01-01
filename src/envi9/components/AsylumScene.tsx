import { LOCKDOWN_URL } from "../game/lockdown/entry";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import archiveArtwork from "../assets/joker-harley-archive.webp";
import jokerArtwork from "../assets/joker-playing-card.webp";
import { events } from "../data/events";
import { sponsors } from "../data/sponsors";
import type { Envi9Event } from "../data/types";
import { displayPoster, known, posterDetailsConfirmed } from "../data/eventMeta";
import { hallPosters } from "../data/hallPosters";
import { buildWings, ROTUNDA_SPIN, WING_ROUTES, type RoomId } from "../scene/asylumWings";
import { DOOR_NORTH_Z, HALL_DOOR, type WingId } from "../scene/wings";
import { createHallTour } from "../scene/hallTour";
import { batchStaticScenery } from "../scene/staticScenery";
import { makeExteriorNeighborhood } from "../scene/exteriorNeighborhood";
import { FEATURES } from "../scene/features";
import { hallFloorOcclusion, hallWallOcclusion } from "../scene/ambientOcclusion";
import { addSurfaceDetail, detailTexture } from "../scene/surfaceDetail";
import { hallFloorRelief, hallWallRelief, stoneHeightTexture, whitePixel, type FlatZone, type WallPiece } from "../scene/hallRelief";
import { createBeams, doorwayLight, lanternGlows, type GlowSpot } from "../scene/lightBeams";
import { paneGlowTexture, WINDOW_LEVELS, WINDOW_LOOK, type WindowLevel } from "../scene/emissiveLights";
import { createAmbientClock } from "../scene/ambientClock";
import { ENTRANCE, groundMist } from "../scene/groundMist";
import { addAir, updateHallAir } from "../scene/airFog";
import { addHallFlames, hallFlames, updateHallFlames } from "../scene/flicker";
import { createShaft } from "../scene/lightShafts";
import { waxMaterial } from "../scene/translucency";
import { createCobwebs, readGust } from "../scene/wind";
import { MOON } from "../scene/estateLayout";
import { air } from "../scene/storm";
import { createParticles } from "../scene/particles";
import { createPuddles, REFLECTED } from "../scene/puddles";
import { createBloom } from "../scene/bloom";
import { bowedPlane, cutoutTexture, CUTOFF, CUTOUT_ORDER, makeCutout } from "../scene/cutouts";
import { contactShadows, contactShadowTexture, fitMoonShadow, type ContactSpot } from "../scene/softShadows";
import { connectVignette, connectWorld, exposeLoop, HALL_DOOR as BACK_DOOR, loop, measured, onTick, worlds, YARD_WALK } from "../scene/loopDirector";
import { createDecals, createDoorShade, muddyTrail, type Decal } from "../scene/decals";
import { addDoorWeather, doorAngle, DOORWAY, underDoor } from "../scene/doorLight";
import { hallSurroundings } from "../scene/roomLight";
import { createRoomCulling } from "../scene/roomCulling";
import { mergeScenery } from "../scene/mergeScenery";
import { DOOR_EXPOSURE, sharedToneMapping } from "../scene/toneMapping";
import { ANTIALIAS, createDrawTimer, createQualityMeter, onQuality, quality } from "../scene/quality";
import { eye, lensParts, startLens } from "../scene/lensDirector";
import { createLensPass } from "../scene/lensPass";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger);

type Stop = { at: number; position: [number, number, number]; look: [number, number, number] };
type HallView = "left" | "ahead" | "right";
type AsylumSceneProps = {
  viewRequest: number; hallView: HallView; hallPoster: number; wing: WingId;
  onViewChange: (view: HallView) => void; onPosterChange: (index: number) => void; onPosterHoverChange: (index: number) => void; onPosterSelect: (event: Envi9Event) => void;
  onWalk: (distance: number) => void; onWingChange: (wing: WingId) => void;
};
const galleryEvents = events as Envi9Event[];

const stops: Stop[] = [
  { at: 0, position: [0, 7.2, 63], look: [0, 18.4, -25] },
  { at: .25, position: [0, 4.9, 43], look: [0, 10.5, -24] },
  { at: .48, position: [0, 3.7, 25], look: [0, 4.2, -29] },
  { at: .7, position: [0, 3.5, -15], look: [0, 3.8, -52] },
  { at: 1, position: [0, 3.2, -43], look: [0, 3.4, -67] },
];
const mobileStops: Stop[] = [
  { at: 0, position: [0, 6.85, 57], look: [0, 16.7, -25] },
  { at: .25, position: [0, 4.8, 48], look: [0, 10.5, -24] },
  { at: .48, position: [0, 3.7, 36], look: [0, 4.2, -29] },
  ...stops.slice(3),
];

function scenePixelRatio(mobile: boolean, width: number, height: number) {
  if (!mobile) return Math.min(window.devicePixelRatio || 1, quality.settings.pixelRatio);
  // Keep phone scenes crisp while bounding the GPU buffer on tall phones and small tablets.
  const pixelBudget = 850_000;
  return Math.min(window.devicePixelRatio || 1, 1.35, Math.sqrt(pixelBudget / Math.max(1, width * height)));
}

function jokerMuralTexture(manager: THREE.LoadingManager, mobile = false) {
  const canvas = document.createElement("canvas");
  canvas.width = mobile ? 480 : 640;
  canvas.height = mobile ? 360 : 480;
  const context = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  new THREE.ImageLoader(manager).load(jokerArtwork, image => {
    const { naturalWidth: width, naturalHeight: height } = image;
    context.drawImage(image, width * .215, height * .015, width * .59, height * .79, 0, 0, canvas.width, canvas.height);
    const stencil = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = stencil.data;
    let seed = 37;
    for (let i = 0; i < pixels.length; i += 4) {
      // Knock out the backdrop and leave enough of the stone visible through the paint.
      const value = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      const pigment = THREE.MathUtils.smoothstep(value, 18, 84);
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const grain = (seed >>> 24) / 255;
      const lowerEdge = 1 - THREE.MathUtils.smoothstep(Math.floor(i / (canvas.width * 4)), canvas.height * .82, canvas.height);
      pixels[i + 3] = 255 * pigment * lowerEdge * (.47 + .43 * grain);
      for (let channel = 0; channel < 3; channel++) {
        const color = pixels[i + channel];
        pixels[i + channel] = .4 * color + .6 * Math.round(color / 24) * 24;
      }
    }
    context.putImageData(stencil, 0, 0);
    texture.needsUpdate = true;
  });
  return texture;
}

function stoneTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = 1;
  canvas.width = canvas.height = 256 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.fillStyle = "#53665b";
  ctx.fillRect(0, 0, 256, 256);
  let seed = 9127;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 256; y += 25) {
    const offset = Math.floor(y / 25) % 2 ? 30 : 0;
    for (let x = -offset; x < 256; x += 65) {
      ctx.fillStyle = random() > .5 ? "#6c7d72" : "#617467";
      ctx.fillRect(x + 2, y + 2, 61, 21);
      ctx.fillStyle = "#405448";
      ctx.fillRect(x, y, 1.5, 25);
      for (let n = 0; n < 85; n++) {
        ctx.fillStyle = random() > .5 ? "#b1c2aa20" : "#10201924";
        ctx.fillRect(x + random() * 61, y + random() * 22, .7 + random() * 3, .7 + random() * 2);
      }
    }
  }
  // Limewash, soot, moss and chipped mortar break up the even new-brick pattern.
  for (let i = 0; i < 72; i++) {
    const x = random() * 256, y = random() * 256, radius = 7 + random() * 27;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, i % 3 ? "#172d2470" : "#151713a0");
    stain.addColorStop(1, "#15171300");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 95; i++) {
    const x = random() * 256, y = random() * 256;
    ctx.fillStyle = i % 4 ? "#b2ae8b52" : "#1b261caa";
    ctx.fillRect(x, y, 2 + random() * 9, 1 + random() * 5);
  }
  ctx.strokeStyle = "#17221cc4";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 11; i++) {
    let x = random() * 256, y = random() * 256;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (random() - .4) * 16; y += random() * 12; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.anisotropy = mobile ? 2 : 4;
  return texture;
}

/** A canvas whose red channel is height and green channel is roughness, drawn beside a colour canvas. */
function reliefCanvas(size: number, base: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base; ctx.fillRect(0, 0, size, size);
  return { canvas, ctx };
}

/** Roof slates. With `relief`, the same courses are also drawn as height and roughness. */
function roofTexture(mobile = false, relief?: CanvasRenderingContext2D) {
  const canvas = document.createElement("canvas");
  const scale = 1;
  canvas.width = canvas.height = 256 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.fillStyle = "#364b42";
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    const offset = row % 2 ? 13 : 0;
    ctx.fillStyle = row % 3 ? "#43574c" : "#3b5045";
    ctx.fillRect(0, y, 256, 14);
    ctx.fillStyle = "#30453a";
    ctx.fillRect(0, y + 14, 256, 2);
    for (let x = -offset; x < 256; x += 27) ctx.fillRect(x, y, 1, 15);
    if (relief) {
      // Each slate rises toward its lower edge, where it overlaps the next course.
      for (let x = -offset, slate = 0; x < 256; x += 27, slate++) {
        const lift = 118 + (row * 7 + slate * 13) % 5 * 9, gloss = 150 + (row * 5 + slate * 11) % 7 * 9;
        const slope = relief.createLinearGradient(0, y, 0, y + 14);
        slope.addColorStop(0, `rgb(${lift - 40},${gloss},0)`); slope.addColorStop(1, `rgb(${lift + 60},${gloss},0)`);
        relief.fillStyle = slope; relief.fillRect(x + 1, y, 26, 14);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = mobile ? 2 : 4;
  return texture;
}

/** Sign plane in world units: the lettering canvas maps 1:1 onto a 14 x 5.8 plane whose top edge is at y = 12.1. */
const GATE_SIGN = { width: 14, height: 5.8, top: 12.1 };

/**
 * Sets "ARKHAM ASYLUM" between the gate's two iron rails. Both rails are sampled from the same curves
 * that build the tubes, so every letter sits on the band's real centerline, turns with the rail's local
 * slope, and is spaced by arc length (not x), so letters near the steep ends do not crowd together.
 */
function gateLetteringTexture(upper: THREE.Curve<THREE.Vector3>, lower: THREE.Curve<THREE.Vector3>, manager: THREE.LoadingManager, mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .75 : 1;
  const logicalW = 2048;
  const logicalH = 848;
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  const unit = logicalW / GATE_SIGN.width;
  const toCanvas = (x: number, y: number) => [(x + GATE_SIGN.width / 2) * unit, (GATE_SIGN.top - y) * unit] as const;

  // y(x) for a rail, linearly interpolated from dense samples (each rail is monotonic in x on either side).
  const sample = (curve: THREE.Curve<THREE.Vector3>) => curve.getPoints(480).sort((a, b) => a.x - b.x);
  const upperPoints = sample(upper);
  const lowerPoints = sample(lower);
  const yAt = (points: THREE.Vector3[], x: number) => {
    let index = 1;
    while (index < points.length - 1 && points[index].x < x) index++;
    const a = points[index - 1], b = points[index];
    return a.y + (b.y - a.y) * THREE.MathUtils.clamp((x - a.x) / (b.x - a.x || 1), 0, 1);
  };
  const middle = (x: number) => (yAt(upperPoints, x) + yAt(lowerPoints, x)) / 2;
  const band = Math.min(...[-5.5, -3, 0, 3, 5.5].map(x => yAt(upperPoints, x) - yAt(lowerPoints, x)));

  // Arc-length table along the band's centerline, kept clear of the gateposts.
  const span = 6.15;
  const steps = 600;
  const table: { x: number; length: number }[] = [];
  let length = 0;
  for (let step = 0; step <= steps; step++) {
    const x = -span + 2 * span * step / steps;
    if (step) {
      const previous = table[step - 1].x;
      length += Math.hypot(x - previous, middle(x) - middle(previous));
    }
    table.push({ x, length });
  }
  const xAtLength = (target: number) => {
    let index = 1;
    while (index < table.length - 1 && table[index].length < target) index++;
    const a = table[index - 1], b = table[index];
    return a.x + (b.x - a.x) * (target - a.length) / (b.length - a.length || 1);
  };

  const title = "ARKHAM ASYLUM";
  const fontFamily = `Cinzel, Georgia, serif`;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 2 : 4;

  /** Seeded PRNG (mulberry32), so the decay pattern is identical on every visit. */
  const seeded = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** Letters that have worked loose from their rivets: index in the title -> extra turn (rad) and drop (x cap height). */
  const loose: Record<number, { turn: number; drop: number }> = { 2: { turn: -.09, drop: .05 }, 9: { turn: .27, drop: .16 } };

  const draw = (fullDetail = true) => {
    const random = seeded(1913);
    ctx.clearRect(0, 0, logicalW, logicalH);

    // Size from the band: capitals fill about 62% of the gap between the rails, then shrink if the line is too long.
    ctx.font = `700 100px ${fontFamily}`;
    const capRatio = ctx.measureText("H").actualBoundingBoxAscent / 100 || .69;
    const tracking = .1;
    const measure = (size: number) => {
      ctx.font = `700 ${size}px ${fontFamily}`;
      return [...title].map(letter => (letter === " " ? ctx.measureText("M").width * .55 : ctx.measureText(letter).width) + size * tracking);
    };
    let size = band * .62 * unit / capRatio;
    let advances = measure(size);
    const available = length * unit * .94;
    const natural = advances.reduce((sum, advance) => sum + advance, 0);
    if (natural > available) {
      size *= available / natural;
      advances = measure(size);
    }
    const total = advances.reduce((sum, advance) => sum + advance, 0) / unit;
    const capHeight = capRatio * size;

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    let cursor = (length - total) / 2;
    for (let index = 0; index < title.length; index++) {
      const advance = advances[index] / unit;
      const x = xAtLength(cursor + advance / 2);
      cursor += advance;
      if (title[index] === " ") continue;
      const letter = title[index];
      const width = ctx.measureText(letter).width;
      const slope = (middle(x + .01) - middle(x - .01)) / .02;
      const [canvasX, canvasY] = toCanvas(x, middle(x));
      ctx.save();
      ctx.translate(canvasX, canvasY + (random() - .5) * capHeight * .06);
      // Canvas y points down, so a rail rising to the right is a counter-clockwise (negative) turn.
      // A small random lean on top makes the row look hand-hung and neglected.
      ctx.rotate(-Math.atan(slope) + (random() - .5) * .07);
      const hang = loose[index];
      if (hang) {
        // Swing a loose letter about its one remaining top-left rivet.
        const pivotX = -width / 2, pivotY = -capHeight / 2;
        ctx.translate(pivotX, pivotY + hang.drop * capHeight);
        ctx.rotate(hang.turn);
        ctx.translate(-pivotX, -pivotY);
      }
      const baseline = capHeight / 2;

      // 1. A sickly green haze behind the metal, like gaslight through fog.
      ctx.shadowColor = "rgba(126, 196, 138, .5)";
      ctx.shadowBlur = size * .22;
      ctx.fillStyle = "#0d120f";
      ctx.fillText(letter, 0, baseline);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;

      // 2. Dark keyline, then tarnished bone-to-bronze metal that darkens toward the bottom.
      ctx.lineWidth = size * .06;
      ctx.strokeStyle = "#0e0b07";
      ctx.strokeText(letter, 0, baseline);
      const metal = ctx.createLinearGradient(0, -capHeight / 2, 0, baseline);
      metal.addColorStop(0, "#ddd2ad");
      metal.addColorStop(.45, "#b4a57a");
      metal.addColorStop(1, "#6a5634");
      ctx.fillStyle = metal;
      ctx.fillText(letter, 0, baseline);

      ctx.restore();
    }

    // Grime and verdigris blotches, painted only where metal already exists.
    ctx.globalCompositeOperation = "source-atop";
    const blotches = fullDetail ? (mobile ? 60 : 140) : 0;
    for (let blotch = 0; blotch < blotches; blotch++) {
      ctx.fillStyle = random() < .35 ? `rgba(62, 104, 82, ${.18 + random() * .22})` : `rgba(28, 20, 10, ${.15 + random() * .3})`;
      ctx.beginPath();
      ctx.arc(random() * logicalW, random() * logicalH, size * (.03 + random() * .12), 0, Math.PI * 2);
      ctx.fill();
    }
    // Corrosion: pits eaten through the metal.
    ctx.globalCompositeOperation = "destination-out";
    const pits = fullDetail ? (mobile ? 700 : 2600) : 0;
    for (let pit = 0; pit < pits; pit++) {
      ctx.globalAlpha = .45 + random() * .55;
      ctx.beginPath();
      ctx.arc(random() * logicalW, random() * logicalH, .6 + random() * random() * size * .03, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    texture.needsUpdate = true;
  };

  if (document.fonts.check("700 100px Cinzel")) {
    draw(true);
  } else {
    draw(false);
    // Cinzel is a page font, so it may still be loading. Register with the scene's loading manager so
    // the first reveal waits for it, then redraw with the real letterforms.
    const fontKey = "gate-lettering-font";
    manager.itemStart(fontKey);
    document.fonts.load(`700 100px Cinzel`).catch(() => undefined).finally(() => {
      draw(true);
      manager.itemEnd(fontKey);
    });
  }
  return texture;
}

/** Aged, backlit tower-clock dial: Roman numerals, minute track and an ivory face. */
function clockDialTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .5 : 1;
  canvas.width = canvas.height = 1024 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  const c = 512;
  const glow = ctx.createRadialGradient(c, c, 60, c, c, 500);
  glow.addColorStop(0, "#efe2bd");
  glow.addColorStop(.72, "#d9c79a");
  glow.addColorStop(1, "#a58f61");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(c, c, 506, 0, Math.PI * 2); ctx.fill();
  // Soot and age stains keep the dial from looking new.
  for (let i = 0; i < 26; i++) {
    const angle = i * 2.39996, radius = 90 + (i * 53) % 360;
    ctx.fillStyle = `rgba(70, 52, 28, ${.03 + (i % 5) * .012})`;
    ctx.beginPath(); ctx.arc(c + Math.cos(angle) * radius, c + Math.sin(angle) * radius, 40 + (i * 17) % 70, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#20180f";
  ctx.lineWidth = 6;
  for (const radius of [470, 404]) { ctx.beginPath(); ctx.arc(c, c, radius, 0, Math.PI * 2); ctx.stroke(); }
  // Minute track between the two rings; heavier marks at the hours.
  for (let minute = 0; minute < 60; minute++) {
    const angle = minute / 60 * Math.PI * 2;
    const hour = minute % 5 === 0;
    ctx.lineWidth = hour ? 12 : 5;
    ctx.beginPath();
    ctx.moveTo(c + Math.sin(angle) * 470, c - Math.cos(angle) * 470);
    ctx.lineTo(c + Math.sin(angle) * (hour ? 404 : 440), c - Math.cos(angle) * (hour ? 404 : 440));
    ctx.stroke();
  }
  // Roman numerals stand radially, as on traditional tower clocks; IIII is the customary clock four.
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  ctx.fillStyle = "#1a130b";
  ctx.font = "bold 86px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  numerals.forEach((numeral, hour) => {
    const angle = hour / 12 * Math.PI * 2;
    ctx.save();
    ctx.translate(c + Math.sin(angle) * 330, c - Math.cos(angle) * 330);
    ctx.rotate(angle);
    ctx.scale(.78, 1);
    ctx.fillText(numeral, 0, 4);
    ctx.restore();
  });
  ctx.font = "italic 600 34px Georgia, serif";
  ctx.fillStyle = "#3a2c18";
  ctx.fillText("ARKHAM", c, c - 170);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 1 : 4;
  return texture;
}

function posterTexture(event: Envi9Event, index: number, planeAspect: number, mobile = false) {
  const currentPoster = hallPosters[event.id]?.[0];
  const canvas = document.createElement("canvas");
  const scale = 1;
  const logicalW = currentPoster ? (mobile ? 768 : 1024) : 640;
  const logicalH = currentPoster
    ? Math.round(logicalW * currentPoster.height * (currentPoster.visibleFraction ?? 1) / currentPoster.width)
    : 840;
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  const accent = ["#bed18c", "#cf936f", "#a8c6ba", "#e0c486"][index % 4];
  ctx.fillStyle = "#111b18";
  ctx.fillRect(0, 0, logicalW, logicalH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(27, 27, logicalW - 54, logicalH - 54);
  ctx.fillStyle = accent;
  ctx.textAlign = "center";
  ctx.font = "italic 156px Georgia, serif";
  ctx.fillText(String(index + 1).padStart(2, "0"), logicalW / 2, 365);
  ctx.fillStyle = "#f2f0e6";
  ctx.font = "54px Anton, Impact, sans-serif";
  ctx.fillText(event.title.toUpperCase(), logicalW / 2, 520, logicalW - 90);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 2 : 4;
  if (currentPoster || event.eventPoster) {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      const sourceHeight = image.naturalHeight * (currentPoster?.visibleFraction ?? 1);
      ctx.fillStyle = "#111b18";
      ctx.fillRect(0, 0, logicalW, logicalH);
      if (currentPoster) {
        // The mount and canvas both match the supplied image's visible aspect ratio.
        ctx.drawImage(image, 0, 0, image.naturalWidth, sourceHeight, 0, 0, logicalW, logicalH);
      } else {
        const imageAspect = image.naturalWidth / sourceHeight;
        // Legacy title previews keep their aspect ratio inside the existing mounts.
        const stretch = (logicalW / logicalH) / planeAspect;
        const fitWidth = Math.min(logicalW, logicalH * imageAspect * stretch);
        const fitHeight = fitWidth / imageAspect / stretch;
        if (!posterDetailsConfirmed) {
          // The title crop remains readable without displaying sample fees and QR codes.
          ctx.save();
          if (mobile) ctx.globalAlpha = .3;
          else ctx.filter = "blur(30px) brightness(.38)";
          const coverWidth = Math.max(logicalW, logicalH * imageAspect * stretch);
          const coverHeight = coverWidth / imageAspect / stretch;
          ctx.drawImage(image, (logicalW - coverWidth) / 2, (logicalH - coverHeight) / 2, coverWidth, coverHeight);
          ctx.restore();
        }
        ctx.drawImage(image, (logicalW - fitWidth) / 2, (logicalH - fitHeight) / 2, fitWidth, fitHeight);
      }
      texture.needsUpdate = true;
    };
    const source = currentPoster?.previewSrc ?? currentPoster?.src ?? displayPoster(event.eventPoster!);
    // The posters hang deep in the hall (their placeholder card shows until they arrive), so they start downloading
    // only once the scene reports ready: before that, the bandwidth goes to the textures the opening view waits for.
    afterSceneReady(() => { image.src = source; });
  }
  return texture;
}

function mainEventPlaqueTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#111713";
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = "#c2a66e";
  ctx.lineWidth = 8;
  ctx.strokeRect(9, 9, 750, 142);
  ctx.fillStyle = "#e1c98e";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "68px Anton, Impact, sans-serif";
  ctx.fillText("MAIN EVENT", 384, 84);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Deterministic worn plaster: fine grain, limewash stains and hairline cracks. */
function interiorTexture(floor = false, mobile = false, relief?: CanvasRenderingContext2D) {
  const canvas = document.createElement("canvas");
  const size = 512;
  const scale = 1;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  let seed = floor ? 4251 : 8713;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = floor ? "#3b4039" : "#878679";
  ctx.fillRect(0, 0, 512, 512);
  if (floor) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#8b8977" : "#343e38";
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      ctx.strokeStyle = "#b9ad8128";
      ctx.strokeRect(x * 64 + 6, y * 64 + 6, 52, 52);
      if (relief) {
        // Raised tile, sunken grout. Height differs a little from tile to tile.
        const lift = 188 + (x * 5 + y * 3) % 8 * 5, gloss = 120 + (x * 3 + y * 7) % 6 * 8;
        relief.fillStyle = `rgb(${lift - 40},${gloss + 30},0)`; relief.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
        relief.fillStyle = `rgb(${lift},${gloss},0)`; relief.fillRect(x * 64 + 4, y * 64 + 4, 56, 56);
      }
    }
    for (let i = 0; i < (mobile ? 80 : 170); i++) {
      const x = random() * 512, y = random() * 512, radius = 4 + random() * 28;
      const grime = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grime.addColorStop(0, i % 3 ? "#191d13a0" : "#574d3270");
      grime.addColorStop(1, "#191d1300");
      ctx.fillStyle = grime;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      if (relief) {
        // Grime is dull; it does not change the height.
        const dull = relief.createRadialGradient(x, y, 0, x, y, radius);
        dull.addColorStop(0, "rgba(190,235,0,.5)"); dull.addColorStop(1, "rgba(190,235,0,0)");
        relief.globalCompositeOperation = "lighten";
        relief.fillStyle = dull; relief.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        relief.globalCompositeOperation = "source-over";
      }
    }
    for (let i = 0; i < (mobile ? 45 : 90); i++) {
      const x = random() * 512, y = random() * 512;
      ctx.fillStyle = i % 3 ? "#151d1880" : "#ddd2a34f";
      const chip = new Path2D();
      chip.moveTo(x, y); chip.lineTo(x + random() * 13, y - random() * 5);
      chip.lineTo(x + random() * 9, y + random() * 12); ctx.fill(chip);
      if (relief) { relief.fillStyle = "rgb(120,225,0)"; relief.fill(chip); }
    }
  }
  const pixels = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (random() - .5) * 28;
    for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < (mobile ? 32 : 65); i++) {
    const x = random() * 512, y = random() * 512, radius = 20 + random() * 110;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, i % 3 ? "#262e232b" : "#ded8bf26");
    stain.addColorStop(1, "transparent");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.strokeStyle = "#252d273d";
  ctx.lineWidth = .8;
  for (let i = 0; i < 8; i++) {
    let x = random() * 512, y = random() * 512;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 7; j++) { x += (random() - .5) * 32; y += random() * 22; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = mobile ? 2 : 4;
  if (floor) texture.repeat.set(3, 12);
  return texture;
}

function wantedTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .67 : 1;
  canvas.width = Math.round(600 * scale);
  canvas.height = Math.round(900 * scale);
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  const photo = new Image();
  const render = () => {
    ctx.fillStyle = "#d1c3a0";
    ctx.fillRect(0, 0, 600, 900);
    ctx.fillStyle = "#322921";
    ctx.fillRect(22, 22, 556, 856);
    ctx.fillStyle = "#d1c3a0";
    ctx.fillRect(29, 29, 542, 842);
    ctx.textAlign = "center";
    ctx.fillStyle = "#251f1a";
    ctx.font = "bold 86px Georgia, serif";
    ctx.fillText("WANTED", 300, 118);
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText("ARKHAM ASYLUM  /  CASE 001", 300, 155);
    ctx.fillStyle = "#201d1a";
    ctx.fillRect(62, 183, 476, 503);
    if (photo.complete && photo.naturalWidth) {
      const width = 476, height = 503;
      const sourceWidth = Math.min(photo.naturalWidth, photo.naturalHeight * width / height);
      const sourceX = (photo.naturalWidth - sourceWidth) * .67;
      ctx.drawImage(photo, sourceX, 0, sourceWidth, photo.naturalHeight, 62, 183, width, height);
    }
    ctx.fillStyle = "#251f1a";
    ctx.font = "48px Anton, Impact, sans-serif";
    ctx.fillText("THE JOKER", 300, 748);
    ctx.fillStyle = "#8f2730";
    ctx.fillRect(56, 767, 488, 57);
    ctx.fillStyle = "#f4e9ce";
    ctx.font = "bold 31px Georgia, serif";
    ctx.fillText("REWARD  $1,000,000", 300, 806);
    ctx.fillStyle = "#251f1a";
    ctx.font = "15px Georgia, serif";
    ctx.fillText("FICTIONAL ARKHAM NOTICE  ·  DO NOT APPROACH", 300, 842);
    texture.needsUpdate = true;
  };
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  photo.onload = render;
  photo.src = "/images/story/joker-cinema.webp";
  render();
  return texture;
}

function graffitiTexture(kind: "laugh" | "harley", mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .5 : 1;
  canvas.width = 1024 * scale;
  canvas.height = 450 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = .68;
  if (kind === "laugh") {
    ctx.translate(512, 215);
    ctx.rotate(-.13);
    ctx.font = "bold 116px Georgia, serif";
    ctx.fillStyle = "#681e27";
    ctx.fillText("HA  HA  HA", 0, 0);
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#ac844f";
    ctx.beginPath(); ctx.moveTo(-320, 92); ctx.quadraticCurveTo(40, 155, 325, 70); ctx.stroke();
  } else {
    ctx.fillStyle = "#791c2c";
    for (let i = 0; i < 5; i++) {
      const x = 170 + i * 170, y = 160 + (i % 2) * 36;
      ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x + 45, y); ctx.lineTo(x, y + 60); ctx.lineTo(x - 45, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e2d1ad"; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.font = "bold 62px Georgia, serif";
    ctx.fillText("H  ♥  J", 512, 350);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function crackDecalTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .5 : 1;
  canvas.width = canvas.height = 512 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  let seed = 5583;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  for (let branch = 0; branch < 14; branch++) {
    let x = 55 + random() * 402, y = random() * 160;
    ctx.strokeStyle = branch % 3 ? "#1019149c" : "#242719bf";
    ctx.lineWidth = .8 + random() * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let step = 0; step < 10; step++) {
      x += (random() - .54) * 32;
      y += 13 + random() * 26;
      ctx.lineTo(x, y);
      if (step % 3 === 0) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + (random() - .5) * 68, y + 8 + random() * 28);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function scheduleBoardTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = 1;
  canvas.width = Math.round(720 * scale);
  canvas.height = Math.round(900 * scale);
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.fillStyle = "#171c18"; ctx.fillRect(0, 0, 720, 900);
  ctx.strokeStyle = "#b99c69"; ctx.lineWidth = 7; ctx.strokeRect(28, 28, 664, 844);
  ctx.strokeStyle = "#97a980"; ctx.lineWidth = 2; ctx.strokeRect(43, 43, 634, 814);
  ctx.textAlign = "center";
  ctx.fillStyle = "#d7cba9"; ctx.font = "45px Anton, Impact, sans-serif";
  ctx.fillText("THE PROGRAMME", 360, 118);
  ctx.fillStyle = "#bbd57d"; ctx.font = "600 24px Barlow, Arial, sans-serif";
  ctx.fillText("ENVI 9  /  ARKHAM EVENT WING", 360, 160);
  ctx.textAlign = "left";
  const rowStep = Math.min(78, Math.floor(580 / Math.max(1, galleryEvents.length)));
  galleryEvents.forEach((event, index) => {
    const y = 224 + index * rowStep;
    ctx.fillStyle = index === 0 ? "#d9a065" : index % 2 ? "#c8dca0" : "#ece4cb";
    ctx.font = "25px Anton, Impact, sans-serif";
    ctx.fillText(String(index + 1).padStart(2, "0"), 72, y);
    ctx.font = "600 24px Barlow, Arial, sans-serif";
    ctx.fillText(event.title.toUpperCase(), 128, y, 310);
    const meta = known(event.venue) ?? (event.preview ? "TBA" : event.kind);
    ctx.textAlign = "right";
    ctx.fillStyle = "#aeb8a2";
    ctx.font = "600 18px Barlow, Arial, sans-serif";
    ctx.fillText(meta.toUpperCase(), 648, y, 195);
    ctx.textAlign = "left";
    ctx.strokeStyle = "#78846d78"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(72, y + Math.round(rowStep * .28)); ctx.lineTo(648, y + Math.round(rowStep * .28)); ctx.stroke();
  });
  ctx.fillStyle = "#c7bda4"; ctx.textAlign = "center";
  ctx.font = "600 20px Barlow, Arial, sans-serif";
  ctx.fillText("CLICK ANY WALL POSTER FOR FULL DETAILS", 360, 838);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = mobile ? 2 : 4;
  return texture;
}

function floorStainTexture(mobile = false) {
  const canvas = document.createElement("canvas");
  const scale = mobile ? .5 : 1;
  canvas.width = canvas.height = 512 * scale;
  const ctx = canvas.getContext("2d")!;
  if (scale !== 1) ctx.scale(scale, scale);
  let seed = 4621;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) {
    const x = 90 + random() * 330, y = 100 + random() * 310;
    const radius = 11 + random() * 36;
    const stain = ctx.createRadialGradient(x, y, radius * .2, x, y, radius);
    stain.addColorStop(0, "#790911e3");
    stain.addColorStop(.6, "#56060dc3");
    stain.addColorStop(1, "#2f020700");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 38; i++) {
    const x = 55 + random() * 402, y = 55 + random() * 402;
    ctx.fillStyle = i % 3 ? "#760a13c4" : "#51050bd1";
    ctx.beginPath(); ctx.ellipse(x, y, 1 + random() * 6, 1 + random() * 4, random() * 3, 0, Math.PI * 2); ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Phones (a short screen side of 600 px or less, in either orientation) load the painted textures from images/scene/mobile: copies at
 * 60% resolution, about a third of the bytes. On a phone screen each wall covers far fewer pixels than the originals hold,
 * and the scene waits for every texture before the intro lifts.
 */
const phoneArt = typeof screen !== "undefined" && Math.min(screen.width, screen.height) <= 600;
const art = (desktop: string, phone: string) => (phoneArt ? phone : desktop);

const DOOR_MASKS = ["/images/scene/door-clown-mask-1.webp", "/images/scene/door-clown-mask-2.webp", "/images/scene/door-clown-mask-3.webp"];
const DOOR_MASKS_PHONE = ["/images/scene/mobile/door-clown-mask-1.webp", "/images/scene/mobile/door-clown-mask-2.webp", "/images/scene/mobile/door-clown-mask-3.webp"];

function makeAsylum(scene: THREE.Scene, mobile: boolean, manager: THREE.LoadingManager) {
  const textureLoader = new THREE.TextureLoader(manager);
  const stoneMap = textureLoader.load(art("/images/scene/asylum-aged-stone.webp", "/images/scene/mobile/asylum-aged-stone.webp"));
  stoneMap.colorSpace = THREE.SRGBColorSpace;
  stoneMap.wrapS = stoneMap.wrapT = THREE.RepeatWrapping;
  stoneMap.repeat.set(2, 1.5);
  stoneMap.anisotropy = mobile ? 1 : 4;
  const hallStoneMap = textureLoader.load(art("/images/scene/asylum-aged-stone.webp", "/images/scene/mobile/asylum-aged-stone.webp"));
  hallStoneMap.colorSpace = THREE.SRGBColorSpace;
  hallStoneMap.wrapS = hallStoneMap.wrapT = THREE.RepeatWrapping;
  hallStoneMap.repeat.set(7, 1);
  hallStoneMap.anisotropy = mobile ? 1 : 4;
  const surfaceDetail = FEATURES.surfaceDetail;
  const detailMap = surfaceDetail ? detailTexture(mobile ? 256 : 512) : null;
  const roofReliefCanvas = surfaceDetail && !mobile ? reliefCanvas(256, "rgb(40,235,0)") : null;
  const relief = FEATURES.hallRelief && !mobile;
  const tileReliefCanvas = (surfaceDetail || relief) && !mobile ? reliefCanvas(512, "rgb(70,235,0)") : null;
  const roofMap = roofTexture(mobile, roofReliefCanvas?.ctx);
  const groundMap = stoneTexture(mobile);
  groundMap.repeat.set(24, 24);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xb6beb5, ...(mobile ? {} : { bumpMap: stoneMap, bumpScale: .14 }), roughness: .99, metalness: .02 });
  const wallMap = interiorTexture(false, mobile);
  const tileMap = interiorTexture(true, mobile, tileReliefCanvas?.ctx);
  /** Height and roughness for a surface, sharing the colour map's tiling. */
  const reliefMap = (canvas: HTMLCanvasElement, like: THREE.Texture) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.copy(like.repeat);
    texture.anisotropy = like.anisotropy;
    return texture;
  };
  const roofRelief = roofReliefCanvas ? reliefMap(roofReliefCanvas.canvas, roofMap) : null;
  const tileRelief = tileReliefCanvas ? reliefMap(tileReliefCanvas.canvas, tileMap) : null;
  const corridorStone = new THREE.MeshStandardMaterial({ map: wallMap, color: 0xaaa496, ...(mobile ? {} : { bumpMap: wallMap, bumpScale: .12 }), roughness: .97 });
  // Pillars stand every 8 m along both walls.
  const pillarDepths = Array.from({ length: 8 }, (_, index) => -37 - index * 8);
  const occlusionMaps = FEATURES.ambientOcclusion
    ? { floor: hallFloorOcclusion(pillarDepths, mobile), west: hallWallOcclusion(-1, pillarDepths, mobile), east: hallWallOcclusion(1, pillarDepths, mobile) }
    : null;
  /** Two flat extras for the raised walls: their height picture, and a constant light that keeps them as bright as the unlit wall. */
  const wallRelief = relief ? { height: stoneHeightTexture(), light: whitePixel() } : null;
  // Lambert rather than Standard: a matte wall needs no highlights, which greyed the dark mortar, and it costs less per pixel.
  const hallStone = wallRelief
    ? new THREE.MeshLambertMaterial({ map: hallStoneMap, color: 0xb9c3bb, toneMapped: false, bumpMap: wallRelief.height, bumpScale: 1.6, lightMap: wallRelief.light, lightMapIntensity: Math.PI * .47 })
    : new THREE.MeshBasicMaterial({ map: hallStoneMap, color: 0xc5c9bc, toneMapped: false, side: THREE.DoubleSide });
  const hallStoneEast = occlusionMaps ? hallStone.clone() : hallStone;
  if (occlusionMaps) { hallStone.aoMap = occlusionMaps.west; hallStoneEast.aoMap = occlusionMaps.east; }
  const corridorTrim = new THREE.MeshStandardMaterial({ color: 0x605a49, roughness: .86 });
  const panelling = new THREE.MeshStandardMaterial({ map: wallMap, color: 0x29382f, roughness: .65 });
  const brass = new THREE.MeshStandardMaterial({ color: 0x9d7847, roughness: .5, metalness: .65 });
  const tiles = new THREE.MeshStandardMaterial({ map: tileMap, ...(occlusionMaps ? { aoMap: occlusionMaps.floor } : {}), roughness: tileRelief ? 1 : .63, ...(tileRelief ? { bumpMap: tileRelief, bumpScale: .5, roughnessMap: tileRelief } : {}), metalness: .05 });
  const facade = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xafb9b3, ...(mobile ? {} : { bumpMap: stoneMap, bumpScale: .16 }), roughness: .99 });
  const facadeTrim = new THREE.MeshStandardMaterial({ color: 0x586e60, roughness: .88 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x34433d, roughness: .84, metalness: .08 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x111b1a, roughness: .46, metalness: .58 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xd0bd87, emissive: 0xffae59, emissiveIntensity: .8, roughness: .24 });
  const paneGlow = FEATURES.emissiveLights ? paneGlowTexture() : null;
  const windowGlass = Object.fromEntries((Object.keys(WINDOW_LOOK) as WindowLevel[]).map(level => [level, paneGlow
    ? new THREE.MeshStandardMaterial({ color: WINDOW_LOOK[level].color, emissive: 0xffae59, emissiveMap: paneGlow, emissiveIntensity: WINDOW_LOOK[level].intensity, roughness: .24 })
    : glass])) as Record<WindowLevel, THREE.MeshStandardMaterial>;
  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x192620, roughness: .38, metalness: .2 });
  const exteriorGround = new THREE.MeshStandardMaterial({ map: groundMap, color: 0x17251d, roughness: .95 });
  const roof = new THREE.MeshStandardMaterial({ map: roofMap, color: 0x859c8c, ...(roofRelief ? { bumpMap: roofRelief, bumpScale: 1.6, roughnessMap: roofRelief } : {}), roughness: roofRelief ? 1 : .82, metalness: .08 });
  const slate = new THREE.MeshStandardMaterial({ map: roofMap, color: 0x84998d, ...(roofRelief ? { bumpMap: roofRelief, bumpScale: 1.6, roughnessMap: roofRelief } : {}), roughness: roofRelief ? 1 : .78, metalness: .09 });
  const clockFace = new THREE.MeshStandardMaterial({ color: 0x121b18, roughness: .55, metalness: .2 });
  const clockRim = new THREE.MeshStandardMaterial({ color: 0xb08c59, emissive: 0x6b451d, emissiveIntensity: .35, metalness: .65, roughness: .4 });
  // The tower clock's rim glows a little more than the schedule board's, which stays as it was.
  const towerRim = paneGlow ? clockRim.clone() : clockRim;
  if (paneGlow) towerRim.emissiveIntensity = .8;
  const posterRim = new THREE.MeshStandardMaterial({ color: 0x617568, metalness: .12, roughness: .8 });
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xb87b3b, emissive: paneGlow ? 0xff9a40 : 0xff8c2e, ...(paneGlow ? { emissiveMap: paneGlow } : {}), emissiveIntensity: paneGlow ? 1.7 : .8, roughness: .5 });
  if (FEATURES.flicker) addHallFlames(lampMaterial);
  const wax = FEATURES.translucency ? waxMaterial() : lampMaterial;
  /** Real lights that belong to one of the flickering lanterns, by its number in `hallFlames`. */
  const flaming: { light: THREE.PointLight; base: number; flame: number }[] = [];
  const deadLamp = new THREE.MeshStandardMaterial({ color: 0x36362f, roughness: .85, transparent: true, opacity: .84 });
  // The gate leaves swing, so their iron carries its texture with them. Everything else is fixed in the world.
  const gateIron = surfaceDetail ? iron.clone() : iron;
  if (detailMap) {
    for (const material of [corridorTrim, facadeTrim, trim]) addSurfaceDetail(material, "stone", detailMap, { mobile });
    addSurfaceDetail(iron, "iron", detailMap, { mobile });
    addSurfaceDetail(gateIron, "iron", detailMap, { mobile, local: true });
    addSurfaceDetail(brass, "brass", detailMap, { mobile });
    addSurfaceDetail(floorMaterial, "wetStone", detailMap, { mobile });
  }
  // The storm gets in under the back door: damp tiles, and light that follows the door's angle.
  addDoorWeather(tiles, { damp: FEATURES.weatheredStone, moon: FEATURES.moonPatches, spill: FEATURES.bakedCourtyard });
  const materials: THREE.Material[] = [...Object.values(windowGlass), towerRim, gateIron, corridorTrim, panelling, brass, tiles, stone, corridorStone, hallStone, hallStoneEast, facade, facadeTrim, trim, iron, glass, floorMaterial, exteriorGround, roof, slate, clockFace, clockRim, posterRim, lampMaterial, ...(wax === lampMaterial ? [] : [wax]), deadLamp];
  const geometries: THREE.BufferGeometry[] = [];
  const posterTextures: THREE.Texture[] = [];
  const muralMaps = {
    joker: jokerMuralTexture(manager, mobile),
    harley: textureLoader.load(art("/images/scene/harley-wall-mural.webp", "/images/scene/mobile/harley-wall-mural.webp")),
    drip: textureLoader.load(art("/images/scene/seriousGraffiti.webp", "/images/scene/mobile/seriousGraffiti.webp")),
  };
  Object.values(muralMaps).forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 1 : 4; });
  const floorMaskMaps = [
    textureLoader.load(art("/images/scene/floor-mask-clown.webp", "/images/scene/mobile/floor-mask-clown.webp")),
    textureLoader.load(art("/images/scene/floor-mask-joker.webp", "/images/scene/mobile/floor-mask-joker.webp")),
  ];
  floorMaskMaps.forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 1 : 4; });
  const doorMaskMaps = [1, 2, 3].map(index => textureLoader.load(art(DOOR_MASKS[index - 1], DOOR_MASKS_PHONE[index - 1])));
  doorMaskMaps.forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 1 : 4; });
  const doorMaskMaterials = doorMaskMaps.map(map => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: .08, side: THREE.DoubleSide, roughness: .8, metalness: .03, emissive: 0x29231e, emissiveIntensity: .12 }));
  const cutouts = FEATURES.alphaCutouts;
  if (cutouts) doorMaskMaterials.forEach(material => makeCutout(material, mobile ? CUTOFF.maskPhone : CUTOFF.mask, !mobile));
  const doorMaskBacking = new THREE.MeshStandardMaterial({ color: 0x292b27, roughness: .96 });
  materials.push(...doorMaskMaterials, doorMaskBacking);
  const wantedMap = wantedTexture(mobile);
  const harleyGateMap = textureLoader.load(art("/images/scene/harley-gate-portrait.webp", "/images/scene/mobile/harley-gate-portrait.webp"));
  harleyGateMap.colorSpace = THREE.SRGBColorSpace;
  harleyGateMap.anisotropy = mobile ? 1 : 4;
  const archiveWidth = 3.5;
  const archiveHeight = 4.5;
  const archiveMap = textureLoader.load(archiveArtwork);
  archiveMap.colorSpace = THREE.SRGBColorSpace;
  archiveMap.anisotropy = mobile ? 1 : 4;
  // Crop toward the upper part of the portrait to keep both faces in view.
  archiveMap.repeat.y = (1080 / 1920) / ((archiveWidth - .11) / (archiveHeight - .11));
  archiveMap.offset.y = 1 - archiveMap.repeat.y;
  const stainMap = floorStainTexture(mobile);
  const paintMaps = { laugh: graffitiTexture("laugh", mobile), harley: graffitiTexture("harley", mobile) };
  const wantedMaterial = new THREE.MeshBasicMaterial({ map: wantedMap, toneMapped: false, side: THREE.DoubleSide });
  const harleyGateMaterial = new THREE.MeshBasicMaterial({ map: harleyGateMap, toneMapped: false, side: THREE.DoubleSide });
  const paintMaterials = {
    laugh: new THREE.MeshBasicMaterial({ map: paintMaps.laugh, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    harley: new THREE.MeshBasicMaterial({ map: paintMaps.harley, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  };
  materials.push(wantedMaterial, harleyGateMaterial, paintMaterials.laugh, paintMaterials.harley);
  const posterMeshes: THREE.Mesh[] = [];
  const posterGlows: THREE.MeshBasicMaterial[] = [];
  const scenery: THREE.Mesh[] = [];
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geometry, material);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = !mobile;
    mesh.castShadow = !mobile;
    parent.add(mesh);
    if (parent === scene) scenery.push(mesh);
    return mesh;
  };
  const cylinder = (x: number, y: number, z: number, radius: number, height: number, material: THREE.Material, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.CylinderGeometry(radius, radius, height, 8);
    const mesh = new THREE.Mesh(geometry, material);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    if (parent === scene) scenery.push(mesh);
    return mesh;
  };
  const beams = FEATURES.lightBeams ? createBeams(scene) : null;
  /** Halos sit where the lit lanterns and candles are, because the same calls place both. */
  const gateGlows: GlowSpot[] = [], hallGlows: GlowSpot[] = [], candleGlows: GlowSpot[] = [];
  const oldLantern = (x: number, y: number, z: number, wallSide = 0, broken = false) => {
    if (!broken && wallSide) hallGlows.push({ position: new THREE.Vector3(x, y, z), size: 3.1, strength: .62 });
    if (wallSide) box(x + wallSide * .36, y + .45, z, .75, .1, .16, iron);
    box(x, y, z, .55, .78, .5, broken ? deadLamp : lampMaterial);
    for (const dx of [-.31, .31]) for (const dz of [-.29, .29]) box(x + dx, y, z + dz, .045, .86, .045, iron);
    box(x, y + .46, z, .79, .13, .72, iron);
    const base = box(x, y - .46, z, .72, .13, .65, iron);
    if (broken) {
      base.rotation.z = wallSide * .28;
      const glassShard = box(x + wallSide * .17, y - .2, z + .33, .28, .45, .025, deadLamp);
      glassShard.rotation.z = wallSide * .32;
    }
    const capGeometry = new THREE.ConeGeometry(.57, .34, 4);
    geometries.push(capGeometry);
    const cap = new THREE.Mesh(capGeometry, iron);
    cap.position.set(x, y + .7, z); cap.rotation.y = Math.PI / 4;
    scene.add(cap);
    cylinder(x, y + .91, z, .035, .16, brass);
  };
  const muralMaterials = Object.fromEntries(Object.entries(muralMaps).map(([name, map]) => [name,
    new THREE.MeshBasicMaterial({ map, color: 0xbfc6b5, transparent: true, alphaTest: .04, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  ])) as Record<keyof typeof muralMaps, THREE.MeshBasicMaterial>;
  materials.push(...Object.values(muralMaterials));
  const floorMaskMaterials = floorMaskMaps.map(map => new THREE.MeshBasicMaterial({ map, color: 0xffffff, transparent: true, alphaTest: .06, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  if (cutouts) floorMaskMaterials.forEach(material => makeCutout(material, mobile ? CUTOFF.maskPhone : CUTOFF.mask, !mobile));
  const contactMap = FEATURES.softShadows ? contactShadowTexture() : null;
  const floorMaskShadow = new THREE.MeshBasicMaterial({ color: 0x070a09, transparent: true, opacity: contactMap ? .62 : .34, depthWrite: false, ...(contactMap ? { map: contactMap } : {}) });
  /** Everything below collects while the hall is built and is committed as one draw per surface. */
  const floorShadowSpots: ContactSpot[] = [];
  const wallShadowSpots: ContactSpot[] = [];
  materials.push(...floorMaskMaterials, floorMaskShadow);
  const mountMural = (kind: keyof typeof muralMaps, x: number, y: number, z: number, width: number, height: number, rotation: number) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    geometries.push(geometry);
    const painting = new THREE.Mesh(geometry, muralMaterials[kind]);
    painting.position.set(x, y, z);
    painting.rotation.y = rotation;
    painting.renderOrder = 2;
    scene.add(painting);
  };
  const droppedMask = (index: number, x: number, z: number, angle: number, width: number, height: number) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = angle;
    scene.add(group);
    const shadowGeometry = new THREE.CircleGeometry(1, 24);
    geometries.push(shadowGeometry);
    const shadow = new THREE.Mesh(shadowGeometry, floorMaskShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(width * (contactMap ? .56 : .48), height * (contactMap ? .56 : .48), 1);
    shadow.position.y = relief ? .1425 : .133;
    group.add(shadow);
    const geometry = new THREE.PlaneGeometry(width, height);
    geometries.push(geometry);
    const mask = new THREE.Mesh(geometry, floorMaskMaterials[index]);
    mask.rotation.x = -Math.PI / 2;
    mask.position.y = .16;
    mask.renderOrder = 3;
    group.add(mask);
  };
  const wallDecal = (map: THREE.Material, x: number, y: number, z: number, w: number, h: number) => {
    const geometry = new THREE.PlaneGeometry(w, h);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, map);
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };
  const archiveFrame = (x: number, y: number, z: number, width: number, height: number, map: THREE.Texture, side = 0) => {
    const frame = new THREE.Group();
    frame.position.set(x, y, z);
    frame.rotation.y = side === -1 ? Math.PI / 2 : side === 1 ? -Math.PI / 2 : 0;
    scene.add(frame);
    box(0, 0, -.09, width + .2, height + .2, .15, iron, frame);
    box(0, 0, .005, width + .07, height + .07, .05, brass, frame);
    box(0, 0, .037, width, height, .025, corridorTrim, frame);
    const geometry = new THREE.PlaneGeometry(width - .11, height - .11);
    const material = new THREE.MeshBasicMaterial({ map, color: 0xcfc1a5, side: THREE.DoubleSide, toneMapped: false });
    geometries.push(geometry); materials.push(material);
    const portrait = new THREE.Mesh(geometry, material);
    portrait.position.z = .058;
    frame.add(portrait);
    return frame;
  };
  const ivyArt = art("/images/scene/asylum-ivy-original.webp", "/images/scene/mobile/asylum-ivy-original.webp");
  const ivyMap = cutouts && !mobile ? cutoutTexture(ivyArt, manager, CUTOFF.ivy) : textureLoader.load(ivyArt);
  ivyMap.colorSpace = THREE.SRGBColorSpace;
  ivyMap.anisotropy = mobile ? 1 : 4;
  const crackMap = crackDecalTexture(mobile);
  const windowCrackMap = crackDecalTexture(mobile);
  const ivyMaterial = new THREE.MeshBasicMaterial({ map: ivyMap, transparent: true, alphaTest: .06, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const crackMaterial = new THREE.MeshBasicMaterial({ map: crackMap, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const windowCrackMaterial = new THREE.MeshBasicMaterial({ map: windowCrackMap, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  if (cutouts) makeCutout(ivyMaterial, mobile ? CUTOFF.ivyPhone : CUTOFF.ivy, !mobile);
  materials.push(ivyMaterial, crackMaterial, windowCrackMaterial);
  const fullIvy = cutouts && !mobile;
  const vinePatch = (x: number, y: number, z: number, scale: number) => {
    const geometry = fullIvy ? bowedPlane(3.35 * scale, 5.1 * scale, .1) : new THREE.PlaneGeometry(3.35 * scale, 5.1 * scale);
    geometries.push(geometry);
    const ivy = new THREE.Mesh(geometry, ivyMaterial);
    ivy.position.set(x, y - 2.25 * scale, z + .12);
    ivy.rotation.z = x < 0 ? -.08 : .1;
    if (cutouts) ivy.renderOrder = CUTOUT_ORDER;
    ivy.castShadow = fullIvy;
    scene.add(ivy);
    // The gate walls keep one layer: a second would cover the painted diamonds.
    if (!fullIvy || z > 0) return;
    // A second, smaller growth hangs in front, mirrored and turned so the two never line up.
    const front = bowedPlane(3.35 * scale * .8, 5.1 * scale * .8, .16);
    geometries.push(front);
    const layer = new THREE.Mesh(front, ivyMaterial);
    layer.position.set(x + (x < 0 ? -.34 : .34) * scale, y - 1.78 * scale, z + .27);
    layer.rotation.z = x < 0 ? .13 : -.11;
    layer.scale.x = -1;
    layer.renderOrder = CUTOUT_ORDER;
    layer.castShadow = true;
    scene.add(layer);
  };
  const sideVinePatch = (side: number, y: number, z: number, scale: number) => {
    const geometry = new THREE.PlaneGeometry(3.35 * scale, 5.1 * scale);
    geometries.push(geometry);
    const ivy = new THREE.Mesh(geometry, ivyMaterial);
    ivy.position.set(side * 8.38, y - 2.25 * scale, z);
    flatZones.push({ side, z, y: y - 2.25 * scale, width: 3.4 * scale, height: 5.1 * scale });
    ivy.rotation.y = -side * Math.PI / 2;
    ivy.rotation.z = side * .09;
    if (cutouts) ivy.renderOrder = CUTOUT_ORDER;
    scene.add(ivy);
  };
  const wallDamage = (x: number, y: number, z: number, scale: number) => {
    const geometry = new THREE.PlaneGeometry(2.8 * scale, 3.3 * scale);
    geometries.push(geometry);
    const cracks = new THREE.Mesh(geometry, crackMaterial);
    cracks.position.set(x, y, z + .04);
    cracks.rotation.z = x < 0 ? .15 : -.12;
    scene.add(cracks);
  };
  const spire = (x: number, y: number, z: number, radius: number, height: number) => {
    const geometry = new THREE.ConeGeometry(radius, height, 8);
    const mesh = new THREE.Mesh(geometry, roof);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    mesh.rotation.y = Math.PI / 4;
    scene.add(mesh);
  };
  const gable = (x: number, y: number, z: number, width: number, rise: number, depth: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(0, rise);
    shape.lineTo(width / 2, 0);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 1, bevelSize: .12, bevelThickness: .12 });
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, slate);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    box(x, y + .1, z + depth + .2, width + .5, .26, .35, facadeTrim);
  };
  const arch = (x: number, y: number, z: number, width: number, rise: number, material: THREE.Material) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x - width / 2, y, z),
      new THREE.Vector3(x, y + rise * 2, z),
      new THREE.Vector3(x + width / 2, y, z),
    );
    const geometry = new THREE.TubeGeometry(curve, 18, .14, 6, false);
    geometries.push(geometry);
    scene.add(new THREE.Mesh(geometry, material));
  };
  const window = (x: number, y: number, z: number, cracked = false) => {
    box(x, y, z, 1.22, 2.22, .14, windowGlass[WINDOW_LEVELS[x] ?? "dim"]);
    if (cracked) {
      wallDecal(windowCrackMaterial, x, y, z + .12, 1.18, 2.1);
      const stoneGeometry = new THREE.IcosahedronGeometry(.17, 1);
      geometries.push(stoneGeometry);
      const lodgedStone = new THREE.Mesh(stoneGeometry, corridorTrim);
      lodgedStone.position.set(x + .1, y + .12, z + .31);
      scene.add(lodgedStone);
    }
    box(x - .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x + .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x, y - 1.18, z + .17, 1.56, .2, .36, facadeTrim);
    box(x, y + 1.2, z + .17, 1.52, .2, .34, facadeTrim);
    box(x, y, z + .2, .11, 2.1, .13, iron);
    box(x, y + .1, z + .2, 1.2, .1, .13, iron);
    arch(x, y + 1.22, z + .18, 1.52, .55, facadeTrim);
  };

  // The exterior is an actual group of volumes. Its central arch remains open for the camera.
  const groundDepth = 104;
  const ground = box(0, -.28, -20, 82, .56, groundDepth, exteriorGround);
  const pathCenters = [-3.8, -.95, 2.15];
  for (let z = 25; z >= -17; z -= 3.1) {
    for (const x of pathCenters) {
      box(x + Math.sin(z + x) * .2, .045, z, 2.4, .09, 2.55, floorMaterial);
    }
  }
  const foregroundGeometry = new THREE.BoxGeometry(2.4, .09, 2.55);
  const foregroundRows = 12;
  const foregroundPath = new THREE.InstancedMesh(foregroundGeometry, floorMaterial, foregroundRows * pathCenters.length);
  const slab = new THREE.Matrix4();
  for (let row = 0; row < foregroundRows; row++) {
    const z = 25 + (row + 1) * 3.1;
    pathCenters.forEach((x, column) => {
      slab.makeTranslation(x + Math.sin(z + x) * .2, .045, z);
      foregroundPath.setMatrixAt(row * pathCenters.length + column, slab);
    });
  }
  foregroundPath.visible = false;
  scene.add(foregroundPath);
  geometries.push(foregroundGeometry);
  const setForeground = (narrow: boolean) => {
    // Extend toward the portrait camera and keep the rear edge and stone scale fixed.
    const extension = narrow ? 78 : 0;
    ground.position.z = -20 + extension / 2;
    ground.scale.z = 1 + extension / groundDepth;
    groundMap.repeat.y = 24 * ground.scale.z;
    foregroundPath.visible = narrow;
  };
  // A fallen case card sits just beside the approach path.
  const casePaper = new THREE.MeshBasicMaterial({ color: 0xc4b894, side: THREE.DoubleSide });
  const caseInk = new THREE.MeshBasicMaterial({ color: 0x802336, side: THREE.DoubleSide });
  materials.push(casePaper, caseInk);
  const fallenCard = box(3.9, .14, 25.2, .85, .025, 1.2, casePaper);
  fallenCard.rotation.y = -.27;
  const cardDiamond = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), caseInk);
  geometries.push(cardDiamond.geometry);
  cardDiamond.rotation.set(-Math.PI / 2, 0, Math.PI / 4 - .27);
  cardDiamond.position.set(3.9, .16, 25.2);
  scene.add(cardDiamond);
  box(-7.8, 6, -25, 8.2, 12, 8, facade);
  box(7.8, 6, -25, 8.2, 12, 8, facade);
  box(0, 11.5, -25, 7.5, 5, 8, facade);
  box(-18.5, 5.5, -29, 13, 11, 8, facade);
  box(18.5, 5.5, -29, 13, 11, 8, facade);
  box(0, 17, -31, 5.8, 17, 6, facade);
  box(0, 25.6, -31, 6.4, .8, 6.5, facadeTrim);
  spire(0, 29.2, -31, 4.3, 7.2);
  for (const side of [-1, 1]) {
    gable(side * 18.5, 11, -33.3, 13.4, 4.8, 8.7);
    box(side * 26.2, 7.7, -29, 2.7, 15.4, 3.6, facade);
    box(side * 26.2, 15.5, -29, 3.1, .42, 4, facadeTrim);
    spire(side * 26.2, 19, -29, 2.5, 6.8);
    for (const x of [side * 12.2, side * 24.8]) {
      box(x, 6, -24.8, .75, 12, 1.2, facadeTrim);
      box(x, 12.15, -24.8, 1.05, .36, 1.5, stone);
    }
  }
  for (const x of [-23.5, -20.1, -16.8, -13.5, -10.3, -7.5, 7.5, 10.3, 13.5, 16.8, 20.1, 23.5]) {
    window(x, 7.5, Math.abs(x) > 12 ? -24.78 : -20.79, x === 10.3);
  }
  for (const y of [2.2, 6.7, 10.8]) {
    box(-17, y, -24.38, 13.4, .2, .45, facadeTrim);
    box(17, y, -24.38, 13.4, .2, .45, facadeTrim);
  }
  // Overgrowth and exposed dark gaps make the abandoned facade feel inhabited by time.
  for (const [x, y, z, size] of [[-25, 10.7, -24.12, 1.35], [-10.6, 10.5, -20.53, 1.5], [12.4, 10.5, -24.1, 1.5], [25.7, 13.9, -24.1, 1.1]] as const) {
    vinePatch(x, y, z, size);
  }
  wallDamage(-19.7, 8.8, -24.12, 1.25);
  wallDamage(16.2, 9.1, -24.12, 1.1);
  box(0, 21, -27.8, 1.6, 2.6, .16, glass);
  const clockGeometry = new THREE.CylinderGeometry(1.7, 1.7, .18, 48);
  geometries.push(clockGeometry);
  const clock = new THREE.Mesh(clockGeometry, clockFace);
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 20.8, -27.5);
  scene.add(clock);
  const rimGeometry = new THREE.TorusGeometry(1.72, .12, 10, 64);
  geometries.push(rimGeometry);
  const rim = new THREE.Mesh(rimGeometry, towerRim);
  rim.position.set(0, 20.8, -27.34);
  scene.add(rim);
  // Backlit dial on the front of the drum. Basic material so it reads as lit glass at night.
  const dialMap = clockDialTexture(mobile);
  const dialGeometry = new THREE.CircleGeometry(1.66, 64);
  const dialMaterial = new THREE.MeshBasicMaterial({ map: dialMap, color: 0xd8cdb4, toneMapped: false });
  geometries.push(dialGeometry);
  materials.push(dialMaterial);
  const dial = new THREE.Mesh(dialGeometry, dialMaterial);
  dial.position.set(0, 20.8, -27.4);
  scene.add(dial);
  // Each hand hangs from a pivot group at the dial center, so rotation.z turns it about the arbor.
  // Lengths are fractions of the 1.66 dial radius: hour reaches the numerals, minute the minute track.
  const handMaterial = new THREE.MeshStandardMaterial({ color: 0x14110d, roughness: .5, metalness: .55 });
  const secondMaterial = new THREE.MeshStandardMaterial({ color: 0x8c1b1b, roughness: .5, metalness: .3 });
  materials.push(handMaterial, secondMaterial);
  const clockHand = (length: number, width: number, tail: number, z: number, material: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 20.8, z);
    scene.add(pivot);
    const hand = box(0, (length - tail) / 2, 0, width, length + tail, .035, material, pivot);
    hand.castShadow = false;
    return pivot;
  };
  const hourHand = clockHand(.88, .13, .2, -27.37, handMaterial);
  const minuteHand = clockHand(1.36, .085, .26, -27.33, handMaterial);
  const secondHand = clockHand(1.42, .03, .36, -27.29, secondMaterial);
  cylinder(0, 20.8, -27.27, .09, .06, towerRim).rotation.x = Math.PI / 2;
  /** Sets the hands from the visitor's local time. Hour and minute sweep continuously; seconds tick. */
  const setClock = (now: Date) => {
    const seconds = now.getSeconds();
    const minutes = now.getMinutes() + seconds / 60;
    const hours = (now.getHours() % 12) + minutes / 60;
    hourHand.rotation.z = -hours / 12 * Math.PI * 2;
    minuteHand.rotation.z = -minutes / 60 * Math.PI * 2;
    secondHand.rotation.z = -seconds / 60 * Math.PI * 2;
  };
  setClock(new Date());
  for (const x of [-3.4, 3.4]) box(x, 3.3, -20.44, .62, 6.6, .7, stone);
  box(0, 7.5, -20.4, 7.4, .55, .7, facadeTrim);
  arch(0, 7.5, -20, 7, 2.8, stone);
  // Three convex porcelain masks sit on the masonry above the open doorway.
  for (const [index, x] of [-2.15, 0, 2.15].entries()) {
    const y = index === 1 ? 11.95 : 11.75;
    const backingGeometry = new THREE.SphereGeometry(1, 16, 12);
    geometries.push(backingGeometry);
    const backing = new THREE.Mesh(backingGeometry, doorMaskBacking);
    backing.scale.set(.89, 1.23, .15);
    backing.position.set(x, y, -20.84);
    scene.add(backing);

    const maskGeometry = new THREE.PlaneGeometry(2.05, 2.8, 16, 16);
    const vertices = maskGeometry.attributes.position as THREE.BufferAttribute;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      const horizontal = vertices.getX(vertex) / 1.025;
      const vertical = vertices.getY(vertex) / 1.4;
      vertices.setZ(vertex, .23 * Math.max(0, 1 - horizontal * horizontal) * (1 - .35 * vertical * vertical));
    }
    maskGeometry.computeVertexNormals();
    geometries.push(maskGeometry);
    const mask = new THREE.Mesh(maskGeometry, doorMaskMaterials[index]);
    mask.position.set(x, y, -20.68);
    mask.rotation.y = (index - 1) * .09;
    mask.castShadow = !mobile;
    if (cutouts) mask.renderOrder = CUTOUT_ORDER;
    scene.add(mask);
  }

  // A real wrought-iron gate occupies the foreground and opens during the scroll.
  const leaves: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const { gateZ, post, frontWall, endPost, pathWall, buttress } = ENTRANCE;
    // Masonry flanks the gateposts and returns toward the existing facade.
    box(side * frontWall.x, 3.25, gateZ, frontWall.width, 6.5, frontWall.depth, facade);
    box(side * 15.45, 6.6, 11, 15.7, .35, 1.9, stone);
    vinePatch(side * 19.5, 6.3, 11.83, 1.35);
    wallDamage(side * 20.8, 4.8, 11.86, .95);
    box(side * endPost.x, 3.6, gateZ, endPost.width, 7.2, endPost.depth, facadeTrim);
    box(side * 22.8, 7.3, 11, 1.6, .45, 2.3, stone);
    box(side * pathWall.x, 2.55, pathWall.z, pathWall.width, 5.1, pathWall.length, facade);
    box(side * 7.9, 5.2, -4.75, 1.8, .3, 30.4, stone);
    for (const z of buttress.z) box(side * pathWall.x, 2.7, z, buttress.width, 5.4, buttress.depth, facadeTrim);
    box(side * post.x, 4.15, gateZ, post.width, 8.3, post.depth, facade);
    box(side * 7.15, 8.55, 11, 1.7, .6, 1.7, trim);
    box(side * 7.15, 9.25, 11, 1.1, .95, 1.1, facade);
    oldLantern(side * 7.15, 5.95, 12.02);
    gateGlows.push({ position: new THREE.Vector3(side * 7.15, 5.95, 12.02), size: 5, strength: 1 });
    if (!mobile) {
      const light = new THREE.PointLight(0xffb55c, 8, 15, 2);
      light.position.set(side * 7.15, 6.1, 12.4);
      scene.add(light);
    }
    const leaf = new THREE.Group();
    leaf.position.set(side * 6.5, 0, 11.8);
    scene.add(leaf);
    leaves.push(leaf);
    for (let i = 0; i <= 12; i++) {
      const localX = -side * i * .5;
      const h = 5.7 + (1 - Math.abs(i - 6) / 7) * 1.2;
      cylinder(localX, h / 2, 0, .055, h, gateIron, leaf);
      const spikeGeometry = new THREE.ConeGeometry(.13, .45, 4);
      geometries.push(spikeGeometry);
      const spike = new THREE.Mesh(spikeGeometry, gateIron);
      spike.position.set(localX, h + .1, 0);
      leaf.add(spike);
    }
    for (const y of [1.1, 3.2, 5.2]) box(-side * 3, y, 0, 6.1, .13, .15, gateIron, leaf);
  }
  // Exterior notices are mounted to masonry, not floating in the hero UI.
  box(-12.15, 3.4, 11.79, 3.5, 5.35, .11, iron);
  wallDecal(wantedMaterial, -12.15, 3.4, 11.87, 3.32, 5.17);
  box(12.15, 3.4, 11.79, 3.5, 5.35, .11, iron);
  wallDecal(harleyGateMaterial, 12.15, 3.4, 11.87, 3.32, 5.17);
  wallDecal(paintMaterials.laugh, -18.4, 3.45, 11.77, 6.2, 2.7);
  wallDecal(paintMaterials.harley, 16.5, 3.45, 11.77, 8.7, 3.45);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 7.5, 11.8), new THREE.Vector3(-4, 9.6, 11.8),
    new THREE.Vector3(0, 10.6, 11.8), new THREE.Vector3(4, 9.6, 11.8),
    new THREE.Vector3(7, 7.5, 11.8),
  ]);
  const archGeometry = new THREE.TubeGeometry(curve, 40, .16, 6, false);
  geometries.push(archGeometry);
  scene.add(new THREE.Mesh(archGeometry, iron));
  // A second lower rail gives the lettering the framed underside of the reference gate.
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 6.15, 11.84), new THREE.Vector3(-4, 8.25, 11.84),
    new THREE.Vector3(0, 9.25, 11.84), new THREE.Vector3(4, 8.25, 11.84),
    new THREE.Vector3(7, 6.15, 11.84),
  ]);
  const lowerGeometry = new THREE.TubeGeometry(lowerCurve, 40, .12, 6, false);
  geometries.push(lowerGeometry); scene.add(new THREE.Mesh(lowerGeometry, iron));
  const archOutline = [...curve.getPoints(32), ...lowerCurve.getPoints(32).reverse()];
  const signBackingGeometry = new THREE.ShapeGeometry(new THREE.Shape(archOutline.map(({ x, y }) => new THREE.Vector2(x, y))));
  const signBackingMaterial = new THREE.MeshBasicMaterial({ color: 0x171d1c, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(signBackingGeometry);
  materials.push(signBackingMaterial);
  const signBacking = new THREE.Mesh(signBackingGeometry, signBackingMaterial);
  signBacking.position.z = 11.90;
  scene.add(signBacking);
  const gateLetters = gateLetteringTexture(curve, lowerCurve, manager, mobile);
  const signGeometry = new THREE.PlaneGeometry(GATE_SIGN.width, GATE_SIGN.height);
  const signMaterial = new THREE.MeshBasicMaterial({ map: gateLetters, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(signGeometry);
  materials.push(signMaterial);
  const sign = new THREE.Mesh(signGeometry, signMaterial);
  sign.position.set(0, GATE_SIGN.top - GATE_SIGN.height / 2, 12.02);
  scene.add(sign);

  // The walk-through hall uses open, pointed stone arches so the far hall stays visible.
  const mainPoster = hallPosters[galleryEvents[0]?.id ?? ""]?.[0];
  const mainAspect = mainPoster
    ? mainPoster.width / (mainPoster.height * (mainPoster.visibleFraction ?? 1))
    : 6.8 / 7.08;
  // Fit the artwork inside the available wall height while retaining its natural aspect ratio.
  const mainPlaneWidth = Math.min(6.8, 7.25 * mainAspect);
  const mainPlaneHeight = mainPlaneWidth / mainAspect;
  const mainFrameWidth = mainPlaneWidth + .78;
  const mainFrameHeight = mainPlaneHeight + .78;
  const mainFrameY = 4.65;
  const mainFrameZ = -100.87;
  // With real tiles the plate drops just below the grout and only closes the gaps underneath.
  box(0, relief ? .045 : .06, -62, 18, .12, 80, tiles);
  /** Raised stones and tiles; each has a plain wall or floor right behind it. */
  const raised: THREE.Object3D[] = [];
  if (relief) {
    const geometry = hallFloorRelief();
    geometries.push(geometry);
    const tiled = new THREE.Mesh(geometry, tiles);
    tiled.receiveShadow = true;
    scene.add(tiled);
    raised.push(tiled);
  }
  box(0, 11.2, -68, 18.2, .45, 68, corridorStone);
  // A passage in the end wall, opposite the programme board and clear of the poster.
  const exitX = -5.85;
  const exitWidth = 2.8;
  const exitHeight = 5.1;
  const leftEdge = exitX - exitWidth / 2, rightEdge = exitX + exitWidth / 2;
  box((-9.1 + leftEdge) / 2, 5.5, -102, leftEdge + 9.1, 11, .6, corridorStone);
  box((9.1 + rightEdge) / 2, 5.5, -102, 9.1 - rightEdge, 11, .6, corridorStone);
  box(exitX, (11 + exitHeight) / 2, -102, exitWidth, 11 - exitHeight, .6, corridorStone);
  for (const x of [leftEdge, rightEdge]) box(x, exitHeight / 2, -101.65, .22, exitHeight, .45, corridorTrim);
  box(exitX, exitHeight, -101.65, exitWidth + .45, .28, .45, corridorTrim);
  const exitDoor = new THREE.Group();
  exitDoor.position.set(leftEdge, .1, -101.7);
  scene.add(exitDoor);
  box(exitWidth / 2, 2.42, 0, exitWidth - .08, 4.84, .15, iron, exitDoor);
  for (const y of [1.15, 3.55]) {
    box(exitWidth / 2, y, .1, 2.28, 1.86, .05, corridorTrim, exitDoor);
    box(exitWidth / 2, y, .14, 2.1, 1.68, .05, iron, exitDoor);
  }
  box(2.36, 2.38, .2, .36, .11, .17, brass, exitDoor);
  const exitShade = FEATURES.ambientOcclusion ? createDoorShade(exitWidth, .04) : null;
  if (exitShade) exitDoor.add(exitShade.mesh);
  const stains: Decal[] = FEATURES.decals ? [
    ...muddyTrail(BACK_DOOR, true),
    { kind: "scratch", on: "+z", x: DOORWAY.left + DOORWAY.width + .62, y: 1.5, z: DOORWAY.z + .012, width: .9, height: 1.3, turn: .2, strength: .8 },
    { kind: "leak", on: "+z", x: DOORWAY.left - .45, y: 4.3, z: DOORWAY.z + .012, width: 1, height: 2.6, strength: .9 },
  ] : [];
  const decals = stains.length ? createDecals(stains, mobile) : null;
  if (decals) scene.add(decals.mesh);
  const cobwebs = FEATURES.wind ? createCobwebs(mobile) : null;
  if (cobwebs) scene.add(cobwebs.mesh);
  // The cold blade of light: exactly as wide as the gap the door leaves for the moon.
  const blade = FEATURES.lightShafts ? createShaft({
    middle: new THREE.Vector3(DOORWAY.left + DOORWAY.width / 2, DOORWAY.height / 2, DOORWAY.z + .12), across: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), into: new THREE.Vector3(0, 0, 1),
    halfWidth: DOORWAY.width / 2, halfHeight: DOORWAY.height / 2, ray: new THREE.Vector3(...MOON).negate(), depth: DOORWAY.height * -MOON[2] / MOON[1], floor: .16, color: 0x9fc3d8, opacity: 0, entered: true, wall: -8.35,
  }) : null;
  if (blade) scene.add(blade.mesh);
  // Punch through the hall framebuffer. The physical jamb and door leaf
  // depth-test this opening against the live courtyard canvas underneath.
  // Black, without fog or tone mapping: any colour here is added to the courtyard as glare, even at alpha 0.
  const opening = new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:0, premultipliedAlpha:true, fog:false, toneMapped:false, blending:THREE.NoBlending });
  materials.push(opening);
  const portal = box(exitX, 3.3, -104.9, 11, 7, .04, opening);
  portal.castShadow = false;

  box(exitX, 5.48, -101.6, .75, .16, .22, lampMaterial);
  box(0, mainFrameY, -101.5, mainFrameWidth + .18, mainFrameHeight + .18, .22, iron);
  // One aged surface runs behind every file on each side of the hall, opened for the wing doorways.
  // UVs are computed from world z and y, so the stone pattern stays continuous across the cut pieces.
  const reliefPieces: Record<number, WallPiece[]> = { [-1]: [], 1: [] };
  const flatZones: FlatZone[] = [];
  const puddlesOn = FEATURES.puddles && !mobile;
  /** What the hall puddles mirror, besides the batched pillars and lanterns that join after batching. */
  const mirrored: THREE.Object3D[] = [];
  const mirrorStone = puddlesOn && relief ? new THREE.MeshBasicMaterial({ map: hallStoneMap, color: 0x8f958a, side: THREE.DoubleSide }) : null;
  if (mirrorStone) materials.push(mirrorStone);
  const hallPanel = (side: number, zA: number, zB: number, y0: number, y1: number) => {
    if (relief) { reliefPieces[side].push({ near: Math.max(zA, zB), far: Math.min(zA, zB), y0, y1 }); if (!mirrorStone) return; }
    const width = Math.abs(zB - zA), height = y1 - y0, zc = (zA + zB) / 2, yc = (y0 + y1) / 2;
    const geometry = new THREE.PlaneGeometry(width, height);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const uv = geometry.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      // rotation.y = -side·π/2: local +x points to -z on the west wall (side -1) and +z on the east wall.
      const worldZ = zc + (side === -1 ? -1 : 1) * position.getX(i);
      uv.setXY(i, side === -1 ? (-36.5 - worldZ) / 64 : (worldZ + 100.5) / 64, (yc + position.getY(i) - .025) / 9.15);
    }
    geometries.push(geometry);
    // Beside the raised stones, a flat stand-in is all the puddles need to mirror.
    const panel = new THREE.Mesh(geometry, mirrorStone ?? (side === 1 ? hallStoneEast : hallStone));
    if (mirrorStone) panel.layers.set(REFLECTED); else mirrored.push(panel);
    panel.position.set(side * 8.43, yc, zc);
    panel.rotation.y = -side * Math.PI / 2;
    scene.add(panel);
  };
  const doorEdges = [DOOR_NORTH_Z].map(z => [z + HALL_DOOR.width / 2, z - HALL_DOOR.width / 2] as const);
  for (const side of [-1, 1]) {
    let cursor = -36.5;
    for (const [near, far] of doorEdges) {
      hallPanel(side, cursor, near, .025, 9.175);
      hallPanel(side, near, far, HALL_DOOR.height, 9.175);
      cursor = far;
    }
    hallPanel(side, cursor, -100.5, .025, 9.175);
  }
  wallDamage(-8.4, 6.25, -101.02, .82);
  wallDamage(8.4, 4.9, -101.02, .72);
  sideVinePatch(-1, 11.1, -49, .82);
  sideVinePatch(1, 11.1, -73, .76);
  for (const z of pillarDepths) {
    // The bays at the wing doorways stay open: no back wall or wainscot there.
    const doorBay = z - 4 === DOOR_NORTH_Z;
    for (const side of [-1, 1]) {
      box(side * 8, 3.9, z, .55, 7.8, .65, corridorTrim);
      box(side * 8, .3, z, 1.1, .6, 1.1, corridorTrim);
      // The baked floor occlusion already darkens these corners.
      if (!occlusionMaps) floorShadowSpots.push({ position: new THREE.Vector3(side * 7.95, relief ? .139 : .13, z), width: 2.1, height: 2.1 });
      box(side * 8, .8, z, .8, .4, .85, corridorTrim);
      box(side * 8, 7.7, z, 1.1, .24, 1.1, brass);
      box(side * 8, 7.95, z, 1.3, .3, 1.3, corridorTrim);
      if (!doorBay) {
        box(side * 8.7, 4.6, z - 4, .48, 9.2, 7.6, corridorStone);
        box(side * 8.4, .7, z - 4, .26, 1.4, 7.3, panelling);
        box(side * 8.2, 1.43, z - 4, .28, .13, 7.3, brass);
        box(side * 8.22, .12, z - 4, .35, .24, 7.5, corridorTrim);
        for (const offset of [-2.5, 0, 2.5]) box(side * 8.2, .7, z - 4 + offset, .15, 1.2, .1, corridorTrim);
      }
      const brokenLantern = (side === 1 && z === -53) || (side === -1 && z === -69) || (side === 1 && z === -77);
      oldLantern(side * 7.35, 6.55, z, side, brokenLantern);
      if (!mobile && !brokenLantern && (z === -37 || z === -53 || z === -69 || z === -85)) {
        const wallLight = new THREE.PointLight(0xffbb76, 5, 12, 2);
        wallLight.position.set(side * 7.1, 6.45, z);
        scene.add(wallLight);
        if (z === -85) flaming.push({ light: wallLight, base: wallLight.intensity, flame: side > 0 ? 1 : 0 });
      }
    }
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8, 7.8, z), new THREE.Vector3(-6.7, 8.15, z),
      new THREE.Vector3(-3, 9.3, z), new THREE.Vector3(0, 10.8, z),
      new THREE.Vector3(3, 9.3, z), new THREE.Vector3(6.7, 8.15, z),
      new THREE.Vector3(8, 7.8, z),
    ]);
    for (const offset of [-.22, .22]) {
      const geometry = new THREE.TubeGeometry(curve, 36, .15, 8, false);
      geometries.push(geometry);
      const rib = new THREE.Mesh(geometry, corridorTrim);
      rib.position.z = offset;
      scene.add(rib);
    }
    box(0, 10.7, z, .58, .5, .8, brass);
  }
  // The first open bays are visible from the mobile hall camera and carry the character paintings.
  mountMural("joker", -8.34, 4.35, -49, 5.9, 4.43, Math.PI / 2);
  mountMural("harley", 8.34, 4.35, -49, 5.9, 4.43, -Math.PI / 2);
  mountMural("drip", exitX, exitHeight + 2.65, -101.62, 3.3, 4.1, 0);
  archiveFrame(8.31, 4.55, -97, archiveWidth, archiveHeight, archiveMap, 1);
  for (const side of [-1, 1]) flatZones.push({ side, z: -49, y: 4.35, width: 5.9, height: 4.43 });
  flatZones.push({ side: 1, z: -97, y: 4.55, width: archiveWidth + .4, height: archiveHeight + .4 });
  droppedMask(0, -3.15, -53, -.45, 2.25, 2.45);
  const stainMaterial = new THREE.MeshBasicMaterial({ map: stainMap, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  materials.push(stainMaterial);
  for (const [x, z, width, angle] of [[-5.2, -45, 3.7, .45], [1.7, -48, 4.2, -.25], [3.4, -59, 3.3, -.8], [-5.25, -75, 3.7, .2], [1.5, -85, 4.1, -.35]] as const) {
    const geometry = new THREE.PlaneGeometry(width, width * .75);
    geometries.push(geometry);
    const stain = new THREE.Mesh(geometry, stainMaterial);
    stain.rotation.set(-Math.PI / 2, 0, angle);
    stain.position.set(x, .147, z);
    stain.renderOrder = 2;
    scene.add(stain);
  }
  // One original mask hangs on a fine wire below the rafters.
  cylinder(4.8, 9.65, -59, .025, 2.1, iron);
  const hangingMask = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.45), floorMaskMaterials[1]);
  geometries.push(hangingMask.geometry);
  hangingMask.position.set(4.8, 7.55, -59);
  hangingMask.rotation.set(-.14, -.25, .08);
  if (cutouts) hangingMask.renderOrder = CUTOUT_ORDER;
  scene.add(hangingMask);
  for (const z of [-49, -65, -81]) {
    // Old iron candle rings echo the original asylum's lantern light.
    const damaged = z === -65;
    const suspension = cylinder(0, 10.08, z, .035, 2.05, iron);
    if (damaged) suspension.rotation.z = .16;
    const ringGeometry = new THREE.TorusGeometry(1.13, .065, 6, 24, damaged ? Math.PI * 1.65 : Math.PI * 2);
    geometries.push(ringGeometry);
    const ring = new THREE.Mesh(ringGeometry, iron);
    ring.position.set(damaged ? .18 : 0, damaged ? 8.72 : 8.92, z);
    ring.rotation.set(Math.PI / 2 + (damaged ? .24 : 0), 0, damaged ? -.2 : 0);
    scene.add(ring);
    mirrored.push(ring);
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      if (damaged && angle === Math.PI / 2) continue;
      const x = Math.cos(angle) * 1.1, depth = z + Math.sin(angle) * 1.1;
      cylinder(x, damaged ? 8.78 : 8.98, depth, .17, .07, damaged ? corridorTrim : brass);
      const candle = cylinder(x, damaged ? 8.94 : 9.2, depth, .075, damaged ? .18 : .35, damaged ? deadLamp : wax);
      if (damaged) candle.rotation.z = angle === 0 ? .28 : -.18;
    }
    if (!damaged) {
      const light = new THREE.PointLight(0xffb36c, mobile ? 7 : 12, 20, 1.8);
      light.position.set(0, 8.75, z); scene.add(light);
      candleGlows.push({ position: new THREE.Vector3(0, 9.3, z), size: 4.4, strength: .5 });
    }
  }
  // Brass floor inlays and a pair of old institutional benches.
  for (const x of [-2.1, 2.1]) box(x, .14, -68, .045, .025, 65, brass);
  for (const side of [-1, 1]) {
    box(side * 6.3, .95, -39, 1.3, .16, 3.4, panelling);
    box(side * 6.8, 1.65, -39, .14, 1.4, 3.4, panelling);
    for (const z of [-40.3, -37.7]) box(side * 6.3, .45, z, .9, .9, .16, iron);
  }
  // One baked halo texture is shared by every frame; only opacity changes as the visitor walks.
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 256;
  const glowContext = glowCanvas.getContext("2d")!;
  glowContext.strokeStyle = "#c9e4a0";
  glowContext.lineWidth = 4;
  glowContext.shadowColor = "#bce994";
  glowContext.shadowBlur = 12;
  glowContext.strokeRect(28, 28, 200, 200);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  posterTextures.push(glowTexture);
  galleryEvents.forEach((event, index) => {
    const ahead = index === 0;
    const suppliedPoster = hallPosters[event.id]?.[0];
    const planeWidth = ahead ? mainPlaneWidth : 3.42;
    const planeHeight = ahead ? mainPlaneHeight : suppliedPoster
      ? planeWidth * suppliedPoster.height * (suppliedPoster.visibleFraction ?? 1) / suppliedPoster.width
      : 4.17;
    const outerWidth = ahead ? mainFrameWidth : planeWidth + .48;
    const outerHeight = ahead ? mainFrameHeight : planeHeight + .48;
    const side = index % 2 === 1 ? -1 : 1;
    const depth = Math.floor((index - 1) / 2);
    const z = ahead ? mainFrameZ : -57 - depth * 8 - (depth >= 4 ? 8 : 0);
    const frame = new THREE.Group();
    frame.position.set(ahead ? 0 : side * 8.36, ahead ? mainFrameY : 4.25, z);
    frame.rotation.y = ahead ? 0 : side === -1 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(frame);
    // The light comes from the lanterns above, so each frame's shadow hangs slightly below it.
    if (!ahead) wallShadowSpots.push({ position: new THREE.Vector3(side * 8.41, 4.25 - .12, z), width: outerWidth * 1.42, height: outerHeight * 1.34, wallSide: side });
    if (!ahead) flatZones.push({ side, z, y: 4.25, width: outerWidth * 1.3, height: outerHeight * 1.25 });
    box(0, 0, -.15, outerWidth, outerHeight, .2, iron, frame);
    const rimPadding = ahead ? .48 : .18;
    mirrored.push(box(0, 0, -.025, planeWidth + rimPadding, planeHeight + rimPadding, .06, posterRim, frame));
    const texture = posterTexture(event, index, planeWidth / planeHeight, mobile);
    posterTextures.push(texture);
    const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false });
    geometries.push(geometry);
    materials.push(material);
    const poster = new THREE.Mesh(geometry, material);
    poster.position.z = .03;
    poster.userData.eventIndex = index;
    frame.add(poster);
    mirrored.push(poster);
    posterMeshes.push(poster);
    const glowMaterial = new THREE.MeshBasicMaterial({ map: glowTexture, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const glowGeometry = new THREE.PlaneGeometry(outerWidth + .6, outerHeight + .6);
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.z = .16;
    frame.add(glow);
    geometries.push(glowGeometry);
    materials.push(glowMaterial);
    posterGlows.push(glowMaterial);
    for (const edge of [-1, 1]) {
      mirrored.push(box(0, edge * (outerHeight / 2 - .055), .03, outerWidth + .2, .12, .22, facadeTrim, frame));
    }
    if (ahead) {
      const railX = (planeWidth + rimPadding) / 2;
      const cornerY = outerHeight / 2 - .3;
      for (const edge of [-1, 1]) {
        box(edge * railX, 0, .07, .16, outerHeight - .25, .15, posterRim, frame);
        for (const y of [-cornerY, cornerY]) box(edge * railX, y, .16, .36, .36, .12, posterRim, frame);
      }
      const plaqueY = outerHeight / 2 + .13;
      const plaqueWidth = Math.min(4.55, outerWidth - .25);
      box(0, plaqueY, .07, plaqueWidth, .82, .18, iron, frame);
      const plaqueTexture = mainEventPlaqueTexture();
      posterTextures.push(plaqueTexture);
      const plaqueGeometry = new THREE.PlaneGeometry(plaqueWidth - .25, .7);
      const plaqueMaterial = new THREE.MeshBasicMaterial({ map: plaqueTexture, side: THREE.DoubleSide, toneMapped: false });
      geometries.push(plaqueGeometry); materials.push(plaqueMaterial);
      const plaque = new THREE.Mesh(plaqueGeometry, plaqueMaterial);
      plaque.position.set(0, plaqueY, .18);
      frame.add(plaque);
    }
  });
  // A physical wall frame previews the programme beside the main event; the accessible full schedule stays below.
  const scheduleTexture = scheduleBoardTexture(mobile);
  posterTextures.push(scheduleTexture);
  const scheduleFrame = new THREE.Group();
  scheduleFrame.position.set(6.3, 4.5, -100.92);
  scene.add(scheduleFrame);
  box(0, 0, -.12, 3.85, 4.85, .18, iron, scheduleFrame);
  box(0, 0, -.015, 3.65, 4.65, .08, clockRim, scheduleFrame);
  const scheduleGeometry = new THREE.PlaneGeometry(3.46, 4.44);
  const scheduleMaterial = new THREE.MeshBasicMaterial({ map: scheduleTexture, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(scheduleGeometry); materials.push(scheduleMaterial);
  const scheduleBoard = new THREE.Mesh(scheduleGeometry, scheduleMaterial);
  scheduleBoard.position.z = .04; scheduleFrame.add(scheduleBoard);
  mirrored.push(scheduleBoard);
  // Displaced stones and fallen plaster sit along the edges of the walking route.
  for (let i = 0; i < 48; i++) {
    const side = i % 2 ? -1 : 1;
    const z = i < 30 ? 8 - i * 1.75 : -42 - (i - 30) * 2.8;
    const x = side * (i < 30 ? 5.2 + (i % 3) * .65 : 6.7 + (i % 3) * .25);
    const stoneChip = box(x, .14, z, .12 + (i % 5) * .055, .08 + (i % 4) * .025, .18 + (i % 3) * .08, i % 4 ? corridorTrim : facade);
    stoneChip.rotation.y = i * .67;
  }
  if (!mobile) {
    for (let z = -30; z >= -86; z -= 4) {
      for (const x of [-6, -3, 0, 3, 6]) {
        box(x, .13, z, .035, .02, 3.5, trim);
      }
    }
  }

  if (relief) for (const side of [-1, 1]) {
    const geometry = hallWallRelief(side, reliefPieces[side], flatZones);
    geometries.push(geometry);
    const stones = new THREE.Mesh(geometry, side === 1 ? hallStoneEast : hallStone);
    stones.receiveShadow = true;
    scene.add(stones);
    raised.push(stones);
  }
  const contacts = contactMap ? [
    ...(floorShadowSpots.length ? [contactShadows(floorShadowSpots, contactMap, .6)] : []),
    ...(mobile ? [] : [contactShadows(wallShadowSpots, contactMap, .72)]),
  ] : [];
  contacts.forEach(contact => scene.add(contact.mesh));

  // The records archive and sponsors rotunda extend from the hall doorways.
  const wings = buildWings({
    scene, mobile, geometries, materials, box, cylinder, oldLantern, mountMural, droppedMask, stainMaterial,
    mats: { iron, brass, corridorTrim, stone, lampMaterial, deadLamp }, beams,
  });
  const glows = beams ? lanternGlows([...gateGlows, ...(mobile ? [] : hallGlows), ...candleGlows], beams, mobile ? .3 : .42) : null;
  const doorway = beams && !mobile ? doorwayLight(beams) : null;
  // Bloom draws these halos itself, so the two never double up.
  if (glows && !(FEATURES.bloom && !mobile)) scene.add(glows.mesh);
  if (doorway) scene.add(doorway.group);
  const drifting = FEATURES.groundMist || FEATURES.particles;
  const driftClock = drifting ? createAmbientClock(mobile) : null;
  const mist = driftClock && FEATURES.groundMist ? groundMist(scene, driftClock.time, mobile) : null;
  if (mist) scene.add(mist.mesh);
  const particles = driftClock && FEATURES.particles
    ? createParticles({ scene, time: driftClock.time }, hallGlows.map(glow => glow.position), gateGlows.map(glow => glow.position), mobile) : null;
  if (particles) scene.add(particles.group);
  const puddles = puddlesOn
    ? createPuddles(scene, relief ? .1415 : .125, flatZones.filter(zone => zone.width > 3.5 && zone.width < 5.5).map(({ side, z }) => ({ side, z }))) : null;
  if (puddles) scene.add(puddles.mirror);
  /** Per-frame upkeep for the effects that follow the camera. Runs just before each draw. */
  const beforeDraw = (camera: THREE.Camera) => {
    beams?.update();
    doorway?.update(camera.position.z);
    driftClock?.drawn(performance.now() / 1000);
    mist?.update(camera);
    particles?.update(camera);
    puddles?.update(camera);
    readGust();
    underDoor.value = worlds.yard?.ready() ? THREE.MathUtils.smoothstep(loop.exit, .1, .32) : 0;
    if (cobwebs) { cobwebs.mesh.visible = camera.position.z < -60; cobwebs.time.value = driftClock?.time.value ?? 0; }
    if (FEATURES.flicker) { updateHallFlames(driftClock?.time.value ?? 0); flaming.forEach(({ light, base, flame }) => { light.intensity = base * hallFlames.value[flame]; }); }
    if (FEATURES.heightFog) updateHallAir();
    // Behind the visitor by the time they stand in the doorway.
    const angle = doorAngle.value, lit = DOORWAY.width * (Math.cos(angle) + MOON[0] / MOON[2] * Math.sin(angle));
    blade?.set(Math.max(0, lit) - DOORWAY.width / 2, DOORWAY.width / 2, .1 * air.moon.value * THREE.MathUtils.smoothstep(angle, 0, .1) * THREE.MathUtils.smoothstep(camera.position.z, DOORWAY.z + .6, DOORWAY.z + 4));
  };
  /** Moves the drifting effects on; true when that needs a new frame. */
  const drift = (time: number) => driftClock?.tick(time, !!mist?.mesh.visible || !!particles?.visible) ?? false;
  const disposeScenery = batchStaticScenery(scene, scenery.filter(mesh => mesh !== ground));
  // The gate leaves move as a whole. At the front everything else stands still, apart from what is named here.
  const loose = new Set<THREE.Object3D>([ground, scheduleBoard, ...posterMeshes, ...mirrored, ...raised]);
  const disposeMerged = FEATURES.mergedScenery ? [
    ...leaves.map(leaf => mergeScenery(leaf, () => "leaf")),
    mergeScenery(scene, (mesh, middle) => {
      const { transparent, alphaTest } = mesh.material as THREE.Material;
      // See-through things are sorted by distance and stay apart. Cutouts (vines, masks) are solid where they show.
      if (loose.has(mesh) || (transparent && !(cutouts && alphaTest)) || mesh.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return null;
      if (middle.z > -21.4 || middle.y > 12.6 || (Math.abs(middle.x) > 9.8 && middle.z > -60)) return "front";
      return `${Math.abs(middle.x) > 9 ? Math.sign(middle.x) : 0}/${Math.floor(middle.z / 22)}`;
    }),
  ] : [];
  const neighborhood = makeExteriorNeighborhood(scene, mobile, facade, slate);
  if (puddles) {
    const kept = new Set<THREE.Material>([corridorTrim, corridorStone, lampMaterial, deadLamp, iron, brass]);
    const middle = new THREE.Vector3();
    for (const object of scene.children) {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || !kept.has(mesh.material) || mesh.geometry instanceof THREE.TubeGeometry) continue;
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) middle.copy((mesh as THREE.InstancedMesh).boundingSphere!.center);
      else middle.copy(mesh.position);
      if (Math.abs(middle.x) < 12 && middle.z < -30 && middle.z > -103) mirrored.push(mesh);
    }
    puddles.include(mirrored);
  }
  const bloom = FEATURES.bloom && !mobile ? createBloom(scene, [
    ...(paneGlow ? (Object.keys(WINDOW_LOOK) as WindowLevel[]).filter(level => level !== "out").map(level => ({ material: windowGlass[level], color: 0xffb870, strength: level === "bright" ? .8 : .22, map: paneGlow }))
      : [{ material: glass, color: 0xffae59, strength: .5 }]),
    { material: lampMaterial, color: 0xffab62, strength: 1.5, map: paneGlow, ...(FEATURES.flicker ? { patch: addHallFlames } : {}) },
    ...(wax === lampMaterial ? [] : [{ material: wax, color: 0xffab62, strength: 1.3 }]),
    { material: dialMaterial, color: 0xffd9a0, strength: .16, map: dialMap },
    ...wings.glowMaterials.map(material => ({ material, color: 0xffb468, strength: 1.5 })),
  ]) : null;
  bloom?.begin(raised);
  const culling = FEATURES.roomCulling ? createRoomCulling(scene, [neighborhood.root], raised) : null;
  if (culling) bloom?.beforeTagging(culling.showAll);

  // Last, so that it finds every material. At the front nothing changes: the ground layer only exists while the back door is open.
  // Phones go without it in here: it lengthens their start, and little of it shows on a small screen.
  if (FEATURES.heightFog && !mobile) addAir(scene, "hall");
  const mainFrame = { width: mainFrameWidth + .2, height: mainFrameHeight + .54, centerY: mainFrameY + .27, z: mainFrameZ };
  return { exitDoor, leaves, posterMeshes, posterGlows, scheduleBoard, mainFrame, setForeground, setClock, wings, neighborhood, beforeDraw, bloom, drift, driftClock, culling,
    /** Shader versions that the first frame would not ask for by itself. */
    compile: (renderer: THREE.WebGLRenderer, camera: THREE.Camera) => Promise.all([puddles?.compile(renderer, camera), bloom?.compile(renderer, camera)]),
    resize: (width: number, height: number) => { puddles?.resize(width, height); bloom?.resize(width, height); },
    dispose: () => { neighborhood.dispose(); cobwebs?.dispose(); blade?.dispose(); decals?.dispose(); exitShade?.dispose(); driftClock?.dispose(); mist?.dispose(); particles?.dispose(); puddles?.dispose(); bloom?.dispose(); paneGlow?.dispose(); beams?.dispose(); glows?.dispose(); doorway?.dispose(); contacts.forEach(contact => contact.dispose()); contactMap?.dispose(); detailMap?.dispose(); wallRelief?.height.dispose(); wallRelief?.light.dispose(); roofRelief?.dispose(); tileRelief?.dispose(); if (occlusionMaps) Object.values(occlusionMaps).forEach(texture => texture.dispose()); disposeScenery(); disposeMerged.forEach(dispose => dispose()); wings.dispose(); dialMap.dispose(); foregroundPath.dispose(); stoneMap.dispose(); hallStoneMap.dispose(); roofMap.dispose(); groundMap.dispose(); wallMap.dispose(); tileMap.dispose(); Object.values(muralMaps).forEach(texture => texture.dispose()); floorMaskMaps.forEach(texture => texture.dispose()); doorMaskMaps.forEach(texture => texture.dispose()); wantedMap.dispose(); harleyGateMap.dispose(); archiveMap.dispose(); stainMap.dispose(); paintMaps.laugh.dispose(); paintMaps.harley.dispose(); gateLetters.dispose(); ivyMap.dispose(); crackMap.dispose(); windowCrackMap.dispose(); posterTextures.forEach(texture => texture.dispose()); geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); } };
}

/**
 * Tells the intro curtain (JokerIntroLoader) that the opening view is on screen: the first textured frame has
 * been presented, or there is nothing 3D to wait for (no WebGL, reduced motion, or the page opened below the scene).
 */
/** Runs `start` once the scene has reported its first textured frame, or the intro has lifted (whichever is first). */
function afterSceneReady(start: () => void) {
  const root = document.documentElement.dataset;
  if (root.envi9SceneReady === "true" || root.envi9IntroDone === "true") { start(); return; }
  let started = false;
  const once = () => {
    if (started) return;
    started = true;
    window.removeEventListener("envi9-scene-ready", once);
    window.removeEventListener("envi9-intro-done", once);
    start();
  };
  window.addEventListener("envi9-scene-ready", once);
  window.addEventListener("envi9-intro-done", once);
}

function announceSceneReady() {
  if (document.documentElement.dataset.envi9SceneReady === "true") return;
  document.documentElement.dataset.envi9SceneReady = "true";
  window.dispatchEvent(new Event("envi9-scene-ready"));
}

export function AsylumScene({ viewRequest, hallView, hallPoster, wing, onViewChange, onPosterChange, onPosterHoverChange, onPosterSelect, onWalk, onWingChange }: AsylumSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hoverCard = useRef<HTMLDivElement>(null);
  const gallery = useRef({ viewRequest, hallView, hallPoster, wing, onViewChange, onPosterChange, onPosterHoverChange, onPosterSelect, onWalk, onWingChange });
  gallery.current = { viewRequest, hallView, hallPoster, wing, onViewChange, onPosterChange, onPosterHoverChange, onPosterSelect, onWalk, onWingChange };
  // Set inside the GSAP context; called when the wing prop changes.
  const travel = useRef<(id: WingId) => void>();
  useEffect(() => { travel.current?.(wing); }, [wing]);
  const reducedMotion = usePrefersReducedMotion();
  const scrim = useRef<HTMLDivElement>(null);
  const vignette = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stops = [connectVignette("hall", scrim.current!), connectVignette("shared", vignette.current!)];
    return () => stops.forEach(stop => stop());
  }, []);
  useGSAP((_context, contextSafe) => {
    const element = host.current;
    const journey = element?.closest<HTMLDivElement>(".asylum-journey");
    const hall = journey?.querySelector<HTMLElement>("#hall");
    const surface = canvas.current;
    if (!journey || !hall || !element || !surface || reducedMotion) {
      announceSceneReady();
      return;
    }

    const narrowLayout = matchMedia("(max-width: 760px)");
    const mobile = narrowLayout.matches;
    let path = mobile ? mobileStops : stops;
    const exteriorPlate = element.querySelector<HTMLElement>(".asylum-exterior-plate");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: surface, alpha: true, antialias: !mobile && ANTIALIAS, powerPreference: mobile ? "low-power" : "high-performance" });
    } catch {
      surface.style.display = "none";
      element.classList.add("asylum-world-no-webgl");
      announceSceneReady();
      return;
    }
    renderer.setPixelRatio(scenePixelRatio(mobile, element.clientWidth, element.clientHeight));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = FEATURES.sharedTone ? sharedToneMapping() : THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = mobile ? 1.72 : 1.42;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1516, .005);
    const ambient = new THREE.HemisphereLight(0xc9ded5, 0x293b32, 3);
    scene.add(ambient);
    const moon = new THREE.DirectionalLight(0xd4e4da, 4.5);
    moon.position.set(-15, 25, 15);
    moon.castShadow = !mobile;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -50;
    moon.shadow.camera.right = 50;
    moon.shadow.camera.top = 50;
    moon.shadow.camera.bottom = -50;
    moon.shadow.camera.near = 1;
    moon.shadow.camera.far = 110;
    moon.shadow.bias = -.0002;
    if (FEATURES.softShadows && !mobile) fitMoonShadow(moon, FEATURES.farHallShadows);
    scene.add(moon);
    const facadeLight = new THREE.DirectionalLight(0xffd8aa, 2.2);
    facadeLight.position.set(25, 11, 28);
    scene.add(facadeLight);
    const sunsetLight = new THREE.DirectionalLight(0xffb574, 3.4);
    sunsetLight.position.set(-36, 15, 34);
    scene.add(sunsetLight);
    const twilightSky = new THREE.Color(0xc9c5e4);
    const twilightGround = new THREE.Color(0x54444b);
    const interiorSky = new THREE.Color(0xc9ded5);
    const interiorGround = new THREE.Color(0x293b32);
    const sunsetFog = new THREE.Color(0x896e75);
    const interiorFog = new THREE.Color(0x0b1516);
    const camera = new THREE.PerspectiveCamera(mobile ? 49 : 39, 1, .2, 260);
    const loadingManager = new THREE.LoadingManager();
    let texturesLoaded = false;
    let sceneReadySent = false;
    const model = makeAsylum(scene, mobile, loadingManager);
    // Iron and brass get a hall to reflect. Outdoors it is turned down to nothing, so the front keeps its look.
    let surroundings: THREE.WebGLRenderTarget | null = null;
    const reflective = FEATURES.surroundings && !mobile;
    const reflectSurroundings = () => {
      if (!reflective) return;
      surroundings?.dispose();
      surroundings = hallSurroundings(renderer);
      scene.environment = surroundings.texture;
    };
    scene.environmentIntensity = 0;
    reflectSurroundings();
    /* Linking ~30 lit shader programs in the first render froze the main thread for several seconds on
       Windows (ANGLE/D3D11), stalling the intro and the page. Where the browser can compile in parallel,
       compile first and draw once the programs are ready; the sky plate shows meanwhile. */
    let shadersReady = !renderer.extensions.has("KHR_parallel_shader_compile");
    if (!shadersReady) {
      Promise.all([renderer.compileAsync(scene, camera), model.compile(renderer, camera)]).catch(() => undefined).then(() => {
        shadersReady = true;
        render();
      });
    }
    const lensPass = mobile ? null : createLensPass(renderer);
    /** Exposure for the visitor's place, before their eyes get used to it; and the adaptation that was last drawn. */
    let exposure = renderer.toneMappingExposure, seenEye = 1;
    /** Measures the first frames at the front and settles on one quality for both worlds. */
    const meter = createQualityMeter(), timeDraw = createDrawTimer(renderer.getContext() as WebGL2RenderingContext, ms => meter.add(ms));
    const current = new THREE.Vector3();
    const target = new THREE.Vector3();
    const start = new THREE.Vector3();
    const end = new THREE.Vector3();
    const lookStart = new THREE.Vector3();
    const lookEnd = new THREE.Vector3();
    const hallCamPos = new THREE.Vector3();
    const hallLookDir = new THREE.Vector3();
    const hallLookTarget = new THREE.Vector3();
    const yAxis = new THREE.Vector3(0, 1, 0);
    let disposed = false;
    let sceneVisible = false;
    const mainFrameLook = (z: number) => 24 * (model.mainFrame.centerY - 4) / Math.max(1, z - model.mainFrame.z);
    const posterPose = (index: number) => {
      if (index === 0) {
        // Leave space around the full frame for the fixed navigation and the hall controls.
        const verticalSpan = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const fitHeight = model.mainFrame.height / (.74 * verticalSpan);
        const fitWidth = model.mainFrame.width / (.86 * verticalSpan * camera.aspect);
        return { x: 0, z: model.mainFrame.z + Math.max(fitHeight, fitWidth), yaw: 0 };
      }
      const side = index % 2 === 1 ? -1 : 1;
      const depth = Math.floor((index - 1) / 2);
      const x = -side * (narrowLayout.matches ? 3.1 : .7);
      return { x, z: -55.5 - depth * 8 - (depth >= 4 ? 8 : 0), yaw: -side * Math.atan2(8.36 + Math.abs(x), 1.5) };
    };
    const hallTour = createHallTour(galleryEvents.length);
    let reportedView: HallView = gallery.current.hallView;
    let handledViewRequest = gallery.current.viewRequest;
    const viewMotion = posterPose(1);
    const state = { progress: 0, hallProgress: 0, hallScroll: 0 };
    let lastScrollAt = 0;
    let hasCameraPose = false;
    const previousCamera = new THREE.Vector3();
    const tourSample = () => {
      if (gallery.current.viewRequest !== handledViewRequest) {
        hallTour.turn(gallery.current.hallView, state.hallProgress);
        reportedView = gallery.current.hallView;
        handledViewRequest = gallery.current.viewRequest;
      }
      return hallTour.sample(state.hallProgress);
    };
    const galleryPose = () => {
      const { from, to, fraction } = tourSample();
      const a = from.approach ? { x: 0, z: from.approachZ ?? -55.5, yaw: 0 } : posterPose(from.index);
      const b = to.approach ? { x: 0, z: to.approachZ ?? -55.5, yaw: 0 } : posterPose(to.index);
      // The straight walk should respond immediately, including when backing
      // away from the poster. Keep the pause at each side-wall display.
      const t = from.approach && to.view === "ahead"
        ? THREE.MathUtils.lerp(fraction, THREE.MathUtils.smoothstep(fraction, 0, 1), .3)
        : THREE.MathUtils.smootherstep(fraction, .08, .92);
      if (a.yaw * b.yaw < 0) {
        const turnOut = THREE.MathUtils.smootherstep(t, 0, .28);
        const travel = THREE.MathUtils.smootherstep(t, .2, .8);
        const turnIn = THREE.MathUtils.smootherstep(t, .72, 1);
        return { x: THREE.MathUtils.lerp(a.x, b.x, travel), z: THREE.MathUtils.lerp(a.z, b.z, travel), yaw: a.yaw * (1 - turnOut) + b.yaw * turnIn };
      }
      return { x: THREE.MathUtils.lerp(a.x, b.x, t), z: THREE.MathUtils.lerp(a.z, b.z, t), yaw: THREE.MathUtils.lerp(a.yaw, b.yaw, t) };
    };
    let reportedPoster = gallery.current.hallPoster;
    let hoveredPoster = -1;
    const updatePosterGlow = () => {
      model.posterGlows.forEach((material, index) => {
        material.opacity = index === hoveredPoster ? .14 : 0;
      });
      render();
    };
    const reportPoster = () => {
      const { current } = tourSample();
      if (current.view !== reportedView) {
        reportedView = current.view;
        gallery.current.onViewChange(current.view);
      }
      if (current.index !== reportedPoster) { reportedPoster = current.index; updatePosterGlow(); gallery.current.onPosterChange(current.index); }
    };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    /* Wing tours. The camera follows a centripetal Catmull-Rom path through the doorways: out of the
       current wing (its route reversed), along the hall, and into the target wing (or back to the hall pose).
       `at` is the room the camera is in, or heading to. */
    const tour = { at: "hall" as WingId, active: false, s: 0, curve: null as THREE.CatmullRomCurve3 | null, tween: null as gsap.core.Tween | null };
    const tourStartLook = new THREE.Vector3();
    const tourEndLook = new THREE.Vector3();
    const lastLook = new THREE.Vector3();
    const inWing = () => tour.active || tour.at !== "hall";
    /* Sponsors rotunda: page scrolling turns the standing camera around the drum. `origin` is the scroll
       position on arrival, `keys` adds arrow-key turns, and `yaw` eases toward the combined target. */
    const spin = { origin: 0, keys: 0, yaw: 0 };
    const spinning = () => tour.at === "rotunda" && !tour.active;
    const spinTarget = () => spin.keys - (state.hallScroll - spin.origin) / (window.innerHeight * ROTUNDA_SPIN.viewportsPerTurn) * Math.PI * 2;
    const resetSpin = () => { spin.origin = state.hallScroll; spin.keys = 0; spin.yaw = 0; };
    /* Sponsor cards in the rotunda: hovering shows a side card naming the site a click opens. Touch has no
       hover, so the first tap shows the card and a second tap on the same sponsor opens it. */
    const sponsorHover = { index: -1, pointerType: "mouse", armed: -1, x: 0, y: 0, inside: false };
    const sponsorAt = (clientX: number, clientY: number) => {
      if (!spinning() || state.progress < .98) return -1;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((clientX - bounds.left) / bounds.width) * 2 - 1, -((clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(model.wings.sponsorMeshes, false)[0];
      const index = hit ? hit.object.userData.sponsorIndex as number : -1;
      return index >= 0 && sponsors[index]?.url ? index : -1;
    };
    const hideSponsorCard = () => {
      sponsorHover.index = -1;
      sponsorHover.armed = -1;
      const card = hoverCard.current;
      if (card && !card.hidden) card.hidden = true;
    };
    const showSponsorCard = (index: number, clientX: number, clientY: number) => {
      const card = hoverCard.current;
      if (!card || index < 0) { hideSponsorCard(); return; }
      const sponsor = sponsors[index];
      if (sponsorHover.index !== index) {
        card.querySelector("[data-name]")!.textContent = sponsor.name;
        card.querySelector("[data-url]")!.textContent = sponsor.url!;
      }
      card.querySelector("[data-hint]")!.textContent = sponsorHover.pointerType === "touch" ? "Tap again to visit" : "Click to visit";
      sponsorHover.index = index;
      card.hidden = false;
      // Beside the pointer, flipped to the other side near the right or bottom edge.
      const bounds = element.getBoundingClientRect();
      const x = clientX - bounds.left, y = clientY - bounds.top, gap = 18;
      const left = x + gap + card.offsetWidth > bounds.width - 8 ? x - gap - card.offsetWidth : x + gap;
      const top = Math.min(Math.max(8, y - card.offsetHeight / 2), bounds.height - card.offsetHeight - 8);
      card.style.transform = `translate3d(${Math.max(8, left)}px, ${top}px, 0)`;
    };
    const hallPoseTarget = () => {
      const pose = galleryPose();
      const position = new THREE.Vector3(pose.x, 4, pose.z);
      const direction = new THREE.Vector3(0, 0, -24).applyAxisAngle(new THREE.Vector3(0, 1, 0), pose.yaw);
      if (gallery.current.hallView === "ahead") direction.y = mainFrameLook(pose.z);
      return { position, look: position.clone().add(direction) };
    };
    const tourPose = (position: THREE.Vector3, look: THREE.Vector3) => {
      const curve = tour.curve!;
      const s = tour.s;
      curve.getPointAt(s, position);
      // Look a little ahead along the path, eased in from where the camera was looking and out to the destination view.
      const ahead = curve.getPointAt(Math.min(1, s + .08));
      if (ahead.distanceToSquared(position) < 1e-4) ahead.copy(tourEndLook);
      else ahead.sub(position).setY(0).normalize().multiplyScalar(10).add(position);
      look.copy(tourStartLook).lerp(ahead, THREE.MathUtils.smoothstep(s, 0, .2)).lerp(tourEndLook, THREE.MathUtils.smoothstep(s, .55, 1));
    };
    /* Walking out of a side room by scrolling on. The way is fixed when the exit walk starts: back through the room's
       doorway, into the hall, then to the back door. The scroll position alone says where on it the camera is, so
       scrolling up leads back into the room. */
    type Leaving = { room: RoomId; path: THREE.CatmullRomCurve3; from: THREE.Vector3; yaw: number; pitch: number; start: number; partial: boolean };
    let leaving: Leaving | null = null;
    /** Exit progress when the last walk into a room began, so a room opened a few pixels into the exit walk still opens. */
    let tourExit = 0;
    const gazeYaw = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(from.x - to.x, from.z - to.z);
    const leaveRoom = (from: THREE.Vector3, look: THREE.Vector3) => {
      const room = tour.at as RoomId, route = WING_ROUTES[room].path, partial = tour.active;
      tour.tween?.kill();
      tour.tween = null; tour.active = false; tour.curve = null;
      const inside = route.filter(point => Math.abs(point.x) > 5 && Math.abs(point.x) < Math.abs(from.x) - .4).reverse();
      const points = [from.clone(), ...inside];
      if (room === "rotunda" || Math.abs(from.x) < 5) points.push(new THREE.Vector3(0, 3.7, Math.min(from.z, route[0].z)));
      points.push(new THREE.Vector3(BACK_DOOR.x, 2.65, -93.4));
      const away = look.clone().sub(from);
      leaving = {
        room, partial, from: from.clone(), start: loop.exit < .03 ? 0 : loop.exit,
        path: new THREE.CatmullRomCurve3(points, false, "centripetal"),
        yaw: gazeYaw(from, look), pitch: Math.atan2(away.y, Math.hypot(away.x, away.z)),
      };
    };
    const reportWing = (id: WingId) => { if (gallery.current.wing !== id) gallery.current.onWingChange(id); };
    const resetToHall = () => {
      leaving = null;
      tour.tween?.kill();
      tour.tween = null;
      tour.active = false;
      tour.curve = null;
      tour.at = "hall";
      model.wings.setActive("hall");
      reportWing("hall");
    };
    /* The archive cinema is built and its shaders compiled during idle time once the visitor nears the room
       selector, so the walk into the room does not stall on first entry. */
    let wingsPrepared = false, prepareHandle = 0, prepareTimer = 0;
    const prepareWings = () => {
      if (wingsPrepared || prepareHandle || prepareTimer) return;
      const run = () => {
        prepareHandle = 0;
        if (disposed) return;
        // An idle callback's timeout may expire in the middle of a swipe.
        if (!sceneVisible || document.hidden) return;
        if (tour.active || performance.now() - lastScrollAt < 250) {
          prepareTimer = window.setTimeout(() => {
            prepareTimer = 0;
            prepareWings();
          }, 250);
          return;
        }
        wingsPrepared = true;
        model.wings.prepare();
        if (renderer.extensions.has("KHR_parallel_shader_compile")) void renderer.compileAsync(scene, camera).catch(() => undefined);
        else renderer.compile(scene, camera);
      };
      const scheduleIdle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined;
      prepareHandle = scheduleIdle ? scheduleIdle.call(window, run, { timeout: 1500 }) : window.setTimeout(run, 200);
    };
    let dirty = true, cameraDirty = true, walking = false, contextLost = false;
    /** Set while the front is being prepared behind the covering courtyard; the observers report too late for that. */
    let forced = false, frontDrawn: (() => void) | null = null;
    const mayDraw = () => !disposed && (sceneVisible || forced) && !document.hidden;
    let previousGateAngle = NaN;
    /** Dev only: a fixed camera for before/after comparisons (see window.__arkham below). */
    let debugPose: { position: THREE.Vector3; look: THREE.Vector3 } | null = null;
    const draw = () => {
      if (!mayDraw() || !shadersReady || contextLost) return;
      dirty = false;
      if (cameraDirty) poseCamera();
      if (debugPose) { camera.position.copy(debugPose.position); camera.lookAt(debugPose.look); }
      model.beforeDraw(camera);
      if (model.culling) { camera.updateMatrixWorld(); if (renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate) model.culling.showAll(); else model.culling.update(camera); }
      if (renderer.shadowMap.enabled && previousGateAngle !== model.leaves[0].rotation.y) {
        previousGateAngle = model.leaves[0].rotation.y;
        renderer.shadowMap.needsUpdate = true;
      }
      renderer.toneMappingExposure = exposure * (seenEye = eye.value);
      const picture = () => {
        renderer.render(scene, camera);
        model.bloom?.render(renderer, camera);
        if (lensPass) {
          if (loop.exit > 0) lensPass.focusOn(camera, BACK_DOOR.x - 1.9, BACK_DOOR.x + 1.9, 0, 5.6, BACK_DOOR.z);
          lensPass.render(performance.now() / 1000, lensParts("hall"));
        }
      };
      if (meter.wanted && sceneReadySent && loop.exit === 0 && state.progress < .1) timeDraw(picture); else picture();
      if (texturesLoaded && !sceneReadySent) {
        sceneReadySent = true;
        // Shown only once textured, so an untextured first draw never flashes; the intro curtain covers the switch.
        surface.classList.add("asylum-canvas-ready");
        // Two frames later the textured view has been presented, not just queued.
        requestAnimationFrame(() => requestAnimationFrame(announceSceneReady));
      }
      if (frontDrawn && texturesLoaded) { const drawn = frontDrawn; frontDrawn = null; drawn(); }
    };
    // ScrollTrigger, the damped camera, and texture loading can all ask for a picture in one frame.
    // The loop director then draws it once, after every camera has moved.
    const render = () => { dirty = true; };
    const poseCamera = () => {
      setCamera(state.progress, walking);
      cameraDirty = walking = false;
    };
    const queueCamera = (walk = false) => {
      cameraDirty = true;
      walking ||= walk;
      render();
    };
    // Shadows are drawn on request only, and the ivy has no outline to cast until its picture arrives.
    loadingManager.onLoad = () => { texturesLoaded = true; renderer.shadowMap.needsUpdate = true; render(); };
    let previousExteriorFade = -1;
    const setCamera = (progress: number, walking = false) => {
      // The sky and guided poster view share the scroll camera's progress.
      const exteriorFade = THREE.MathUtils.clamp((progress - .08) / .62, 0, 1);
      if (exteriorPlate && exteriorFade !== previousExteriorFade) {
        previousExteriorFade = exteriorFade;
        exteriorPlate.style.opacity = String(1 - exteriorFade);
        // Out of sight, the drifting clouds need no drawing either.
        exteriorPlate.style.visibility = exteriorFade >= 1 ? "hidden" : "";
        exteriorPlate.style.transform = `scale(${1 + .15 * exteriorFade})`;
      }
      element.classList.toggle("asylum-world-interactive", progress > .98);
      if (progress > .9) prepareWings();
      const next = Math.min(path.length - 2, Math.max(0, path.findIndex((stop, i) => i < path.length - 1 && progress >= stop.at && progress <= path[i + 1].at)));
      const a = path[next], b = path[next + 1];
      const t = THREE.MathUtils.smoothstep((progress - a.at) / (b.at - a.at), 0, 1);
      start.set(...a.position); end.set(...b.position);
      lookStart.set(...a.look); lookEnd.set(...b.look);
      current.lerpVectors(start, end, t);
      target.lerpVectors(lookStart, lookEnd, t);
      const galleryWeight = THREE.MathUtils.smoothstep(progress, .72, .99);
      if (galleryWeight > 0) {
        hallCamPos.set(viewMotion.x, 4, viewMotion.z);
        current.lerp(hallCamPos, galleryWeight);
        hallLookDir.set(0, 0, -24).applyAxisAngle(yAxis, viewMotion.yaw);
        if (gallery.current.hallView === "ahead") hallLookDir.y = mainFrameLook(viewMotion.z);
        hallLookTarget.copy(current).add(hallLookDir);
        target.lerp(hallLookTarget, galleryWeight);
      }
      if (progress < .97 && inWing()) resetToHall();
      if (tour.active && tour.curve) tourPose(current, target);
      else if (tour.at !== "hall") {
        const route = WING_ROUTES[tour.at];
        current.copy(route.path[route.path.length - 1]);
        target.copy(route.look);
        if (tour.at === "rotunda") target.sub(current).applyAxisAngle(yAxis, spin.yaw).add(current);
      }
      const exit = loop.exit;
      if (exit > 0) {
        if (tour.at !== "hall" && !leaving && (!tour.active || Math.abs(exit - tourExit) > .01)) leaveRoom(current, target);
        // Steps through the door at the pace the courtyard is walked at, so nothing stops at the threshold.
        const u = THREE.MathUtils.clamp((exit - .45) / .55, 0, 1);
        const yardPace = YARD_WALK * measured.walk / Math.max(1, measured.directory);
        const approach = (10 * u * u * (3 - 2 * u) + yardPace * .55 * u * u * (u - 1)) * THREE.MathUtils.lerp(.55, 1, THREE.MathUtils.smoothstep(waiting, 0, 1));
        if (leaving) {
          const s = THREE.MathUtils.smoothstep(exit, leaving.start, .6);
          if (!leaving.partial && tour.at === "rotunda") leaving.yaw = gazeYaw(current, target);
          leaving.path.getPointAt(s, current);
          // Turns to face the way out, then to the back door. Both turns pass over the far end of the hall.
          const side = leaving.room === "archive" ? -1 : 1;
          let yaw = THREE.MathUtils.lerp(leaving.yaw, side * 1.15, THREE.MathUtils.smootherstep(exit, leaving.start, .24));
          yaw = THREE.MathUtils.lerp(yaw, 0, THREE.MathUtils.smootherstep(exit, .26, .52));
          const pitch = leaving.pitch * (1 - THREE.MathUtils.smoothstep(exit, leaving.start, .3));
          current.z -= approach;
          target.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(12).add(current);
        } else {
          const turn = THREE.MathUtils.smoothstep(exit, 0, .55);
          current.lerp(start.set(BACK_DOOR.x, 2.65, -93.4 - approach), turn);
          target.lerp(end.set(BACK_DOOR.x, 2.65, -106), turn);
        }
      } else if (leaving) {
        const { room, partial, from } = leaving;
        leaving = null;
        if (partial) { current.copy(from); resumeRoom(room, from); }
      }
      if (leaving) reportWing(exit > .36 ? "hall" : leaving.room);
      // Until the courtyard is ready to be seen the door stands on its chain, a hand's width open.
      loop.backDoor = Math.min(THREE.MathUtils.smoothstep(exit, .34, .8), THREE.MathUtils.lerp(.07, 1, THREE.MathUtils.smoothstep(waiting, 0, 1)));
      model.exitDoor.rotation.y = doorAngle.value = 1.48 * loop.backDoor;
      // Warm sunset illumination reaches the original exterior, then fades into
      // the existing indoor lighting as the camera passes through the entrance.
      const dusk = 1 - THREE.MathUtils.smoothstep(progress, .48, .73);
      model.neighborhood.setExteriorVisible(progress < .73 && !inWing());
      sunsetLight.intensity = 3.4 * dusk;
      ambient.color.copy(interiorSky).lerp(twilightSky, dusk);
      ambient.groundColor.copy(interiorGround).lerp(twilightGround, dusk);
      // Reflections are light too, so the sky's share gives way to them; near the open back door they fade with the lamps.
      scene.environmentIntensity = reflective ? (1 - dusk) * (1 - .4 * THREE.MathUtils.smoothstep(exit, .3, .9)) : 0;
      ambient.intensity = THREE.MathUtils.lerp(reflective ? 2.75 : 3, 2.75, dusk);
      moon.intensity = THREE.MathUtils.lerp(4.5, 2.8, dusk);
      facadeLight.intensity = THREE.MathUtils.lerp(2.2, .9, dusk);
      // On the way out the exposure meets the courtyard's, so a lamp is equally bright on both sides of the door.
      const indoorExposure = THREE.MathUtils.lerp(mobile ? 1.72 : 1.42, FEATURES.sharedTone ? DOOR_EXPOSURE : mobile ? 1.72 : 1.42, THREE.MathUtils.smoothstep(exit, .3, .9));
      exposure = THREE.MathUtils.lerp(indoorExposure, mobile ? 1.55 : 1.4, dusk);
      const fog = scene.fog as THREE.FogExp2;
      fog.color.copy(interiorFog).lerp(sunsetFog, dusk);
      fog.density = .005 - .002 * dusk + .012 * THREE.MathUtils.smoothstep(Math.abs(current.x), 8.6, 13);
      loop.indoors = 1 - dusk;
      lastLook.copy(target);
      if (hasCameraPose && walking) {
        const travel = previousCamera.distanceTo(current);
        if (travel > .001 && travel < 12) gallery.current.onWalk(travel);
      }
      camera.position.copy(current);
      previousCamera.copy(current);
      hasCameraPose = true;
      camera.lookAt(target);
      // The door has left the view on every screen shape by here; all that is left of this canvas is the doorway's hole.
      element.toggleAttribute("data-through-exit", exit > .7 && current.z < -103.3 && !!worlds.yard?.ready());
      hall.toggleAttribute("data-leaving", exit > .12);
      const posterActive = progress > .98 && !inWing();
      const tabIndex = posterActive ? 0 : -1;
      if (surface.tabIndex !== tabIndex) surface.tabIndex = tabIndex;
      const hidden = posterActive ? "false" : "true";
      if (element.getAttribute("aria-hidden") !== hidden) element.setAttribute("aria-hidden", hidden);
      const label = `Open ${galleryEvents[gallery.current.hallPoster].title} event details`;
      if (surface.getAttribute("aria-label") !== label) surface.setAttribute("aria-label", label);
    };
    const resize = () => {
      const narrow = narrowLayout.matches;
      path = narrow ? mobileStops : stops;
      model.setForeground(true);
      camera.fov = narrow ? 49 : 39;
      camera.aspect = element.clientWidth / Math.max(1, element.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(scenePixelRatio(narrow, element.clientWidth, element.clientHeight));
      renderer.setSize(element.clientWidth, element.clientHeight, false);
      model.resize(element.clientWidth, Math.max(1, element.clientHeight));
      renderer.shadowMap.needsUpdate = true;
      queueCamera();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const syncSceneVisibility = () => {
      const visible = sceneVisible && !document.hidden;
      model.wings.setVisible(visible);
      if (visible) queueCamera();
    };
    let visibilityKnown = false;
    const visibilityObserver = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      sceneVisible = entry.isIntersecting;
      // Opened scrolled past the scene (a link to #events, restored scroll): nothing 3D is on screen to wait for.
      if (!visibilityKnown && !sceneVisible) announceSceneReady();
      visibilityKnown = true;
      syncSceneVisibility();
    });
    visibilityObserver.observe(element);
    document.addEventListener("visibilitychange", syncSceneVisibility);
    resize();
    // The tower clock follows real time. The scene renders on demand, so redraw once per second,
    // only while the exterior is on screen and the clock face can still be in view.
    let clockSecond = -1;
    let nextClockCheck = 0;
    const tickClock = (time: number) => {
      // While the intro curtain plays its style run (JokerIntroLoader), skip the hidden clock redraws so the
      // run keeps an even pace; the clock catches up when the curtain lifts.
      if (time < nextClockCheck || document.documentElement.dataset.envi9IntroRun === "true") return;
      nextClockCheck = time + 1;
      const now = new Date();
      if (now.getSeconds() === clockSecond) return;
      clockSecond = now.getSeconds();
      model.setClock(now);
      if (state.progress < .7) render();
    };
    let lastWingFrame = 0;
    let lastBatFrame = 0;
    /** 0 while the courtyard is still loading, 1 once it may be seen through the back door. */
    let waiting = 0, seenExit = loop.exit;
    const tick = (time: number, dt: number) => {
      const open = worlds.yard?.ready() || worlds.yard?.failed() ? 1 : 0;
      if (waiting !== open && loop.exit <= .3) waiting = open;
      else if (waiting < open) { waiting = Math.min(1, waiting + dt / .9); queueCamera(); }
      if (loop.exit !== seenExit) { seenExit = loop.exit; lastScrollAt = performance.now(); queueCamera(true); }
      if (!sceneVisible || document.hidden) { if (cameraDirty && loop.exit > 0 && loop.exit < 1) poseCamera(); return; }
      tickClock(time);
      let exteriorDirty = model.drift(time);
      // The flock is only rendered while the exterior is in view, at up to 24 fps.
      if (state.progress < .73 && !inWing() && document.documentElement.dataset.envi9IntroRun !== "true" && time - lastBatFrame >= 1 / 24) {
        lastBatFrame = time;
        model.neighborhood.animate(time);
        exteriorDirty = true;
      }
      if (exteriorDirty) render();
      // Flickering wing lights need continuous frames, but only while a wing is on screen (about 30 fps).
      if (inWing() && time - lastWingFrame >= 1 / 30 - .006) {
        lastWingFrame = time;
        model.wings.animate(time * 1000);
        if (!tour.active) render();
      }
      if (state.progress >= .65 && !inWing()) {
        const pose = galleryPose();
        // One response rate keeps the camera's position and gaze in sync on slow frames.
        const yaw = THREE.MathUtils.damp(viewMotion.yaw, pose.yaw, 7, dt);
        const x = THREE.MathUtils.damp(viewMotion.x, pose.x, 7, dt);
        const z = THREE.MathUtils.damp(viewMotion.z, pose.z, 7, dt);
        if (Math.abs(yaw - viewMotion.yaw) + Math.abs(x - viewMotion.x) + Math.abs(z - viewMotion.z) > .0001) {
          viewMotion.yaw = yaw;
          viewMotion.x = x;
          viewMotion.z = z;
          queueCamera(performance.now() - lastScrollAt < 300);
        }
        reportPoster();
      }
      if (spinning()) {
        const yawTarget = spinTarget();
        const next = THREE.MathUtils.damp(spin.yaw, yawTarget, 7, dt);
        if (Math.abs(next - spin.yaw) > .00005) {
          spin.yaw = next;
          queueCamera();
          // The wall turns under a still mouse; a tapped card no longer matches what is under the finger.
          if (sponsorHover.pointerType !== "touch" && sponsorHover.inside) showSponsorCard(sponsorAt(sponsorHover.x, sponsorHover.y), sponsorHover.x, sponsorHover.y);
          else if (sponsorHover.pointerType === "touch") hideSponsorCard();
        }
      } else if (sponsorHover.index >= 0) hideSponsorCard();
      if (Math.abs(eye.value - seenEye) > .002) render();
      if (cameraDirty) poseCamera();
    };
    const drawIfNeeded = () => {
      // Past the threshold the courtyard covers this canvas completely.
      if (dirty && (loop.exit < 1 || forced || !worlds.yard?.ready())) draw();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      surface.classList.remove("asylum-canvas-ready");
      element.classList.add("asylum-world-no-webgl");
      frontDrawn?.(); frontDrawn = null;
    };
    const onContextRestored = () => {
      contextLost = false;
      reflectSurroundings();
      renderer.shadowMap.needsUpdate = true;
      element.classList.remove("asylum-world-no-webgl");
      surface.classList.add("asylum-canvas-ready");
      queueCamera();
    };
    surface.addEventListener("webglcontextlost", onContextLost);
    surface.addEventListener("webglcontextrestored", onContextRestored);
    const onIntroDone = () => { clockSecond = -1; nextClockCheck = 0; };
    window.addEventListener("envi9-intro-done", onIntroDone);
    const offTicker = [startLens(), onTick("hallPose", tick), onTick("hallDraw", drawIfNeeded)];
    const trackSponsorPointer = (event: PointerEvent) => {
      sponsorHover.pointerType = event.pointerType || "mouse";
      sponsorHover.x = event.clientX; sponsorHover.y = event.clientY; sponsorHover.inside = true;
      if (event.type === "pointermove" && sponsorHover.pointerType !== "touch") showSponsorCard(sponsorAt(event.clientX, event.clientY), event.clientX, event.clientY);
      if (event.type === "pointermove" && sponsorHover.pointerType !== "touch" && tour.at === "archive") surface.style.cursor = secretCardAt(event.clientX, event.clientY) ? "pointer" : "";
      if (event.type === "pointermove" && sponsorHover.pointerType !== "touch") {
        let index = -1;
        if (state.progress >= .98 && !inWing()) {
          const bounds = surface.getBoundingClientRect();
          pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
          raycaster.setFromCamera(pointer, camera);
          const hit = raycaster.intersectObjects(model.posterMeshes, false)[0];
          if (hit) index = hit.object.userData.eventIndex as number;
        }
        if (index !== hoveredPoster) { hoveredPoster = index; surface.style.cursor = index >= 0 ? "pointer" : ""; updatePosterGlow(); gallery.current.onPosterHoverChange(index); }
      }
    };
    const leaveSponsorPointer = () => { sponsorHover.inside = false; if (sponsorHover.pointerType !== "touch") hideSponsorCard(); if (hoveredPoster >= 0) { hoveredPoster = -1; surface.style.cursor = ""; updatePosterGlow(); gallery.current.onPosterHoverChange(-1); } };
    const focusPoster = () => { hoveredPoster = gallery.current.hallPoster; updatePosterGlow(); gallery.current.onPosterHoverChange(hoveredPoster); };
    const blurPoster = () => { hoveredPoster = -1; updatePosterGlow(); gallery.current.onPosterHoverChange(-1); };
    const openSponsor = (event: MouseEvent) => {
      const index = sponsorAt(event.clientX, event.clientY);
      if (index < 0) { hideSponsorCard(); return; }
      if (sponsorHover.pointerType === "touch" && sponsorHover.armed !== index) {
        showSponsorCard(index, event.clientX, event.clientY);
        sponsorHover.armed = index;
        return;
      }
      hideSponsorCard();
      window.open(sponsors[index].url, "_blank", "noopener,noreferrer");
    };
    const secretCardAt = (x: number, y: number) => {
      const card = tour.at === "archive" && !tour.active ? model.wings.secretCard() : undefined;
      if (!card) return false;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((x - bounds.left) / bounds.width) * 2 - 1, -((y - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(card, false).length > 0;
    };
    const selectPoster = (event: MouseEvent) => {
      if (secretCardAt(event.clientX, event.clientY)) {
        window.location.assign(LOCKDOWN_URL);
        return;
      }
      if (spinning() && state.progress >= .98) { openSponsor(event); return; }
      if (state.progress < .98 || inWing()) return;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects([...model.posterMeshes, model.scheduleBoard], false)[0];
      if (hit?.object === model.scheduleBoard) document.querySelector<HTMLAnchorElement>(".hall-schedule-link")?.click();
      else if (hit) gallery.current.onPosterSelect(galleryEvents[hit.object.userData.eventIndex as number]);
    };
    const openFocusedPoster = (event: KeyboardEvent) => {
      if (state.progress > .98 && !inWing() && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        gallery.current.onPosterSelect(galleryEvents[gallery.current.hallView === "ahead" ? 0 : gallery.current.hallPoster]);
      }
    };
    const turnSponsorWithArrow = (event: KeyboardEvent) => {
      if (!spinning() || event.defaultPrevented || event.repeat || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || document.querySelector('dialog[open], [role="dialog"]')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      spin.keys += event.key === "ArrowLeft" ? Math.PI / 6 : -Math.PI / 6;
    };
    surface.addEventListener("click", selectPoster);
    surface.addEventListener("pointerdown", trackSponsorPointer);
    surface.addEventListener("pointermove", trackSponsorPointer);
    surface.addEventListener("pointerleave", leaveSponsorPointer);
    surface.addEventListener("focus", focusPoster);
    surface.addEventListener("blur", blurPoster);
    surface.addEventListener("keydown", openFocusedPoster);
    window.addEventListener("keydown", turnSponsorWithArrow);
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: journey, start: "top top", endTrigger: hall, end: "top top", scrub: 1, invalidateOnRefresh: true,
        onUpdate: () => { lastScrollAt = performance.now(); } },
      onUpdate: () => { queueCamera(performance.now() - lastScrollAt < 300); },
    });
    timeline.to(state, { progress: 1, duration: 1, ease: "none" }, 0)
      .to(model.leaves[0].rotation, { y: -1.05, duration: .24, ease: "power2.inOut" }, .21)
      .to(model.leaves[1].rotation, { y: 1.05, duration: .24, ease: "power2.inOut" }, .21);
    ScrollTrigger.create({
      trigger: hall, start: "top top", end: "bottom bottom", invalidateOnRefresh: true,
      onUpdate: self => {
        lastScrollAt = performance.now();
        state.hallProgress = self.progress;
        state.hallScroll = self.scroll();
        reportPoster();
        queueCamera(true);
      },
    });
    queueCamera();

    /** The page has jumped to the top: put everything the visitor can see there into its exact first state, and show it. */
    const settleFront = () => new Promise<void>(resolve => {
      forced = true;
      const scrub = timeline.scrollTrigger;
      scrub?.update();
      scrub?.getTween()?.progress(1);
      if (state.progress > 0) timeline.progress(0);
      state.hallProgress = state.hallScroll = 0;
      resetToHall();
      resetSpin();
      Object.assign(viewMotion, posterPose(1));
      reportPoster();
      model.neighborhood.setExteriorVisible(true);
      renderer.shadowMap.needsUpdate = true;
      model.setClock(new Date());
      hasCameraPose = false;
      const shown = () => requestAnimationFrame(() => requestAnimationFrame(() => { forced = false; resolve(); }));
      if (contextLost || disposed) { shown(); return; }
      frontDrawn = shown;
      queueCamera();
    });
    offTicker.push(connectWorld("hall", { camera, settleFront }), onQuality(resize));
    /** Back in the room after turning round in the middle of the walk out: finish the walk in. */
    const resumeRoom = (room: RoomId, from: THREE.Vector3) => {
      tour.at = "hall";
      goToWing(room, [from.clone(), ...WING_ROUTES[room].path.filter(point => Math.abs(point.x) > Math.abs(from.x) + .3)]);
    };
    const goToWing = (id: WingId, along?: THREE.Vector3[]) => {
      // The selector follows the camera while a room is being left; that is not a wish to go anywhere.
      if (leaving && id === (loop.exit > .36 ? "hall" : leaving.room)) return;
      leaving = null;
      if (id === tour.at) return;
      tourExit = loop.exit;
      // Wings open only from the hall view; earlier in the scroll the selector is not reachable anyway.
      if (id !== "hall" && state.progress < .98) { gallery.current.onWingChange("hall"); return; }
      tour.tween?.kill();
      model.wings.setActive(id);
      const points = along ?? [camera.position.clone()];
      if (along) tourEndLook.copy(WING_ROUTES[id as RoomId].look);
      else if (tour.at !== "hall") points.push(...WING_ROUTES[tour.at].path.slice(0, -1).reverse());
      if (along) { if (id === "rotunda") resetSpin(); }
      else if (id === "hall") {
        const pose = hallPoseTarget();
        points.push(pose.position);
        tourEndLook.copy(pose.look);
      } else {
        points.push(...WING_ROUTES[id].path);
        tourEndLook.copy(WING_ROUTES[id].look);
        model.wings.setActive(id);
        if (id === "rotunda") resetSpin();
      }
      const path = points.filter((point, index) => index === 0 || point.distanceTo(points[index - 1]) > .3);
      if (path.length < 2) path.push(path[0].clone().add(new THREE.Vector3(0, 0, -.01)));
      tourStartLook.copy(lastLook);
      tour.curve = new THREE.CatmullRomCurve3(path, false, "centripetal");
      tour.active = true;
      tour.at = id;
      tour.s = 0;
      tour.tween = gsap.to(tour, {
        s: 1,
        duration: THREE.MathUtils.clamp(tour.curve.getLength() / 9, 1.4, 4.5),
        ease: "power1.inOut",
        onUpdate: () => { model.wings.animate(performance.now()); queueCamera(true); },
        onComplete: () => {
          tour.active = false; tour.curve = null; tour.tween = null;
          // Scrolling during the walk in must not turn the view on arrival.
          if (tour.at === "rotunda") resetSpin();
          queueCamera();
        },
      });
    };
    travel.current = contextSafe ? contextSafe((id: WingId) => goToWing(id)) : id => goToWing(id);
    if (import.meta.env.DEV) {
      exposeLoop("hall", { camera, renderer, scene, frame: draw, lens: lensPass });
      Object.assign(window, { __arkham: {
        THREE, scene, camera, renderer, model, draw, features: FEATURES,
        pose(position: [number, number, number], look: [number, number, number]) {
          debugPose = { position: new THREE.Vector3(...position), look: new THREE.Vector3(...look) };
          cameraDirty = true;
          draw();
        },
      } });
    }

    return () => {
      travel.current = undefined;
      tour.tween?.kill();
      disposed = true;
      clearTimeout(prepareTimer);
      if (prepareHandle) {
        if ("cancelIdleCallback" in window) window.cancelIdleCallback(prepareHandle);
        else clearTimeout(prepareHandle);
      }
      observer.disconnect();
      visibilityObserver.disconnect();
      offTicker.forEach(stop => stop());
      surface.removeEventListener("webglcontextlost", onContextLost);
      surface.removeEventListener("webglcontextrestored", onContextRestored);
      exposeLoop("hall", undefined);
      window.removeEventListener("envi9-intro-done", onIntroDone);
      surface.removeEventListener("click", selectPoster);
      surface.removeEventListener("pointerdown", trackSponsorPointer);
      surface.removeEventListener("pointermove", trackSponsorPointer);
      surface.removeEventListener("pointerleave", leaveSponsorPointer);
      surface.removeEventListener("focus", focusPoster);
      surface.removeEventListener("blur", blurPoster);
      surface.removeEventListener("keydown", openFocusedPoster);
      window.removeEventListener("keydown", turnSponsorWithArrow);
      document.removeEventListener("visibilitychange", syncSceneVisibility);
      model.dispose();
      surroundings?.dispose();
      lensPass?.dispose();
      renderer.dispose();
    };
  }, { scope: host, dependencies: [reducedMotion], revertOnUpdate: true });

  return <div className="asylum-world" ref={host} aria-hidden="true">
    <div className="asylum-exterior-plate">{FEATURES.stormSky && <i className="asylum-clouds" />}</div>
    <canvas key={reducedMotion ? "still" : "live"} ref={canvas} className="asylum-canvas" role="button" tabIndex={-1} aria-label="Open wall poster details" />
    <div className="asylum-world-vignette" ref={scrim} />
    <div className="loop-vignette" ref={vignette} />
    <div ref={hoverCard} className="sponsor-hover-card" hidden>
      <span className="sponsor-hover-kicker">ENVI 9 sponsor</span>
      <strong data-name />
      <span className="sponsor-hover-note">This will redirect to the sponsor site:</span>
      <span className="sponsor-hover-url" data-url />
      <span className="sponsor-hover-hint" data-hint />
    </div>
  </div>;
}
