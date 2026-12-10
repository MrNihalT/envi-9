import * as THREE from "three";
import { pastEvents } from "../data/pastEvents";

/** A single decoder and canvas texture, driven by the scene's existing visible-room ticker. */
export function createArchiveScreening(mobile: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = mobile ? 768 : 1280;
  canvas.height = Math.round(canvas.width * .55);
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = "metadata";
  let disposed = false, active = false, dirty = true;
  let index = 0, elapsed = 0, previousTime = 0, lastPaint = 0, serial = 0;
  let image: HTMLImageElement | null = null;
  let source: CanvasImageSource | null = null;
  let sourceWidth = 0, sourceHeight = 0;
  let playRequested = false;
  const paint = () => {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "#19271f"; ctx.fillRect(0, 0, w, h);
    const inset = w * .025, top = h * .14, availableH = h * .73;
    ctx.fillStyle = "#080f0c"; ctx.fillRect(inset, top, w - inset * 2, availableH);
    if (source && sourceWidth && sourceHeight) {
      const fit = Math.min((w - inset * 2) / sourceWidth, availableH / sourceHeight);
      const dw = sourceWidth * fit, dh = sourceHeight * fit;
      ctx.drawImage(source, (w - dw) / 2, top + (availableH - dh) / 2, dw, dh);
    }
    // Low contrast printed wear. No flicker, jitter, or per-frame noise generation.
    ctx.fillStyle = "#e6dfb910";
    for (let x = w * .08; x < w; x += w * .19) ctx.fillRect(x, top, 1, availableH);
    ctx.strokeStyle = "#a99e6d"; ctx.lineWidth = 2; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = "#d7d5b4"; ctx.textAlign = "left";
    ctx.font = `bold ${Math.round(w * .026)}px Georgia`;
    ctx.fillText("ENVI / THE MIDNIGHT PICTURE HOUSE", inset, h * .085);
    ctx.font = `${Math.round(w * .022)}px Georgia`;
    ctx.fillText(pastEvents[index].caption, inset, h * .94);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a6b896";
    ctx.fillText(`${String(index + 1).padStart(2, "0")} / ${pastEvents.length}  ·  ${"NOW SHOWING"}`, w - inset, h * .94);
    texture.needsUpdate = true;
    dirty = false;
  };
  const stopDecoder = () => {
    video.pause(); video.removeAttribute("src"); video.load();
    playRequested = false;
  };
  const load = () => {
    const token = ++serial;
    stopDecoder();
    if (image) image.onload = null;
    source = null; sourceWidth = sourceHeight = 0;
    elapsed = 0; dirty = true;
    const card = pastEvents[index];
    image = new Image(); image.decoding = "async";
    image.onload = () => {
      if (disposed || token !== serial) return;
      source = image; sourceWidth = image!.naturalWidth; sourceHeight = image!.naturalHeight; dirty = true;
    };
    image.src = card.kind === "photo" ? card.src : card.poster;
    if (card.kind === "video" && active) video.src = card.src;

  };
  const next = (direction = 1) => { index = (index + direction + pastEvents.length) % pastEvents.length; load(); };
  video.onended = () => { if (active) next(); };
  video.onerror = () => { playRequested = true; };
  const visibility = () => {
    if (document.hidden) { video.pause(); playRequested = false; previousTime = 0; }
  };
  document.addEventListener("visibilitychange", visibility);
  load(); paint();
  return {
    texture,
    get running() { return active; },
    setActive(value: boolean) {
      if (active === value) return;
      active = value; previousTime = 0;
      if (!value) { video.pause(); playRequested = false; }
      else { if (pastEvents[index].kind === "video" && !video.getAttribute("src")) video.src = pastEvents[index].src; }
    },
    update(time: number) {
      if (!active || document.hidden || disposed) return;
      const dt = previousTime ? Math.max(0, Math.min(time - previousTime, 1000)) : 0;
      previousTime = time;
      elapsed += dt;
      const card = pastEvents[index];
      if (card.kind === "video") {
        if (!playRequested) { playRequested = true; void video.play().catch(() => undefined); }
        if (!video.paused && video.readyState >= 2) {
          source = video; sourceWidth = video.videoWidth; sourceHeight = video.videoHeight;
          if (time - lastPaint >= (mobile ? 66 : 42)) dirty = true;
        }
      }
      if ((card.kind === "photo" ? elapsed > 6500 : elapsed > (Number.isFinite(video.duration) && !video.paused ? (video.duration + 3) * 1000 : 16000))) next();
      if (dirty) { paint(); lastPaint = time; }
    },
    dispose() {
      disposed = true; serial++;

      document.removeEventListener("visibilitychange", visibility);
      if (image) image.onload = null;
      video.onended = video.onerror = null;
      stopDecoder(); texture.dispose();
    },
  };
}

