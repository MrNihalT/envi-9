import * as THREE from "three";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";
import { setArchiveCinemaRunning } from "./archiveCinemaSignal";

/** Default time a photo stays on the screen, in milliseconds. A card's `duration` overrides it. */
const PHOTO_MS = 6500;
/** Crossfade between items. */
const FADE_MS = 700;
/** A failed item shows a short "reel unavailable" slate before the next one. */
const FAILED_MS = 2500;
/** A film whose playhead has not moved for this long is treated as failed. */
const STALL_MS = 12000;

type Phase = "loading" | "showing" | "failed";

/** One media layer in front of the screen. Two alternate so items can crossfade. */
type Slot = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  video: HTMLVideoElement;
  still: THREE.Texture | null;
  moving: THREE.VideoTexture | null;
};

/**
 * The Midnight Picture House: the screen surface and its playback controller.
 *
 * Rendering: the frame (title, caption, counter) is a canvas repainted only when the item changes. Photos and
 * films sit on their own planes in front of it; films use a VideoTexture, which the GPU updates directly with
 * no per-frame canvas copy. Two planes alternate for crossfades; an outgoing film pauses on its last frame.
 *
 * State machine
 * - running = the visitor is in the archive (setActive) and the tab is visible. Only then do the clock,
 *   the film and the projector run; leaving or hiding the tab pauses everything in place, and returning
 *   resumes the same item (a paused film continues from its frame).
 * - Each item moves loading → showing → next item, or loading → failed → next item. Photos count their
 *   duration only while showing and running. Films advance when they end; an error, a refused play() or a
 *   stall logs a warning and shows the slate. Item changes happen only inside update() or the film's
 *   ended/error events, and every load carries a serial number, so stale callbacks are ignored.
 */
export function createArchiveScreening(mobile: boolean, width: number, height: number, items: ArchiveCard[] = pastEvents) {
  const group = new THREE.Group();

  /* ---------------------------------------------------------------- frame: title, caption, counter */
  const canvas = document.createElement("canvas");
  canvas.width = mobile ? 768 : 1280;
  canvas.height = Math.round(canvas.width * .55);
  const ctx = canvas.getContext("2d")!;
  const frameTexture = new THREE.CanvasTexture(canvas);
  frameTexture.colorSpace = THREE.SRGBColorSpace;
  frameTexture.generateMipmaps = false;
  frameTexture.minFilter = THREE.LinearFilter;
  const frameGeometry = new THREE.PlaneGeometry(width, height);
  const frameMaterial = new THREE.MeshBasicMaterial({ map: frameTexture, toneMapped: false });
  group.add(new THREE.Mesh(frameGeometry, frameMaterial));

  const w = canvas.width, h = canvas.height;
  const inset = w * .025, top = h * .14, mediaW = w - inset * 2, mediaH = h * .73;
  // The media window in the plane's own units (metres), centred horizontally.
  const box = { width: width * mediaW / w, height: height * mediaH / h, y: height * (.5 - (top + mediaH / 2) / h) };

  /* ---------------------------------------------------------------- media layers */
  const unitPlane = new THREE.PlaneGeometry(1, 1);
  const makeSlot = (): Slot => {
    const material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const mesh = new THREE.Mesh(unitPlane, material);
    mesh.position.set(0, box.y, .01);
    mesh.visible = false;
    group.add(mesh);
    const video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.disablePictureInPicture = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    return { mesh, video, still: null, moving: null };
  };
  const slots = [makeSlot(), makeSlot()];

  const fit = (slot: Slot, sourceWidth: number, sourceHeight: number) => {
    if (!sourceWidth || !sourceHeight) return;
    const scale = Math.min(box.width / sourceWidth, box.height / sourceHeight);
    slot.mesh.scale.set(sourceWidth * scale, sourceHeight * scale, 1);
  };
  const setMap = (slot: Slot, map: THREE.Texture | null) => {
    slot.mesh.material.map = map;
    slot.mesh.material.needsUpdate = true;
  };
  const clearSlot = (slot: Slot) => {
    slot.video.pause();
    if (slot.video.getAttribute("src")) { slot.video.removeAttribute("src"); slot.video.load(); }
    setMap(slot, null);
    slot.still?.dispose(); slot.still = null;
    slot.moving?.dispose(); slot.moving = null;
    slot.mesh.visible = false; slot.mesh.material.opacity = 0;
  };

  let disposed = false, active = false, hidden = document.hidden, running = false;
  let index = 0, serial = 0, phase: Phase = "loading";
  let elapsed = 0, fade = 1, previousTime = 0;
  let lastVideoTime = -1, stalled = 0, playRequested = false;
  let current = 0;
  let image: HTMLImageElement | null = null;
  let preload: HTMLImageElement | null = null;

  const item = () => items[index];
  const incoming = () => slots[current];
  const outgoing = () => slots[1 - current];
  const stillOf = (card: ArchiveCard) => (card.kind === "photo" ? card.src : card.poster);
  const holdFor = (card: ArchiveCard) => (card.kind === "photo" ? card.duration ?? PHOTO_MS : PHOTO_MS);

  const paintFrame = () => {
    ctx.fillStyle = "#19271f"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#080f0c"; ctx.fillRect(inset, top, mediaW, mediaH);
    if (phase === "failed") {
      ctx.fillStyle = "#a6b896"; ctx.textAlign = "center";
      ctx.font = `italic ${Math.round(w * .024)}px Georgia`;
      ctx.fillText("This reel is unavailable. The next one is on its way.", w / 2, top + mediaH / 2);
    }
    // Low contrast printed wear. No flicker, jitter, or per-frame noise generation.
    ctx.fillStyle = "#e6dfb910";
    for (let x = w * .08; x < w; x += w * .19) ctx.fillRect(x, top, 1, mediaH);
    ctx.strokeStyle = "#a99e6d"; ctx.lineWidth = 2; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = "#d7d5b4"; ctx.textAlign = "left";
    ctx.font = `bold ${Math.round(w * .026)}px Georgia`;
    ctx.fillText("ENVI / THE MIDNIGHT PICTURE HOUSE", inset, h * .085);
    ctx.font = `${Math.round(w * .022)}px Georgia`;
    ctx.fillText(item().caption, inset, h * .94);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a6b896";
    ctx.fillText(`${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}  ·  NOW SHOWING`, w - inset, h * .94);
    frameTexture.needsUpdate = true;
  };

  // Shared with the optional projector hum (components/StorySound.tsx).
  const emit = () => setArchiveCinemaRunning(running);

  const fail = (token: number, reason: string, error?: unknown) => {
    if (disposed || token !== serial || phase === "failed") return;
    console.warn(`ENVI archive: skipping item ${index + 1} (${item().src}): ${reason}`, error ?? "");
    const slot = incoming();
    slot.video.pause(); playRequested = false;
    slot.mesh.visible = false;
    phase = "failed"; elapsed = 0;
    paintFrame();
  };

  /** The incoming layer has something to show: start its fade (a film replacing its own poster just cuts). */
  const reveal = (token: number) => {
    if (disposed || token !== serial || phase === "failed") return;
    incoming().mesh.visible = true;
    if (phase === "loading") { phase = "showing"; elapsed = 0; fade = 0; }
  };

  const startVideo = () => {
    const card = item();
    const slot = incoming();
    if (card.kind !== "video" || phase === "failed" || !running) return;
    if (!slot.video.getAttribute("src")) slot.video.src = card.src;
    if (playRequested) return;
    playRequested = true;
    const token = serial;
    slot.video.play().catch((error: unknown) => {
      // An AbortError only means a newer load or pause interrupted this play() call.
      if (error instanceof DOMException && error.name === "AbortError") { if (token === serial) playRequested = false; return; }
      fail(token, "the film could not start", error);
    });
  };

  const load = () => {
    const token = ++serial;
    // The layer on screen becomes the outgoing one; its film pauses on the frame it is showing.
    const previous = slots[current];
    previous.video.pause();
    current = 1 - current;
    const slot = incoming();
    clearSlot(slot);
    slot.mesh.renderOrder = 2; previous.mesh.renderOrder = 1;
    slot.mesh.position.z = .015; previous.mesh.position.z = .01;
    if (image) image.onload = image.onerror = null;
    phase = "loading"; elapsed = 0; fade = 0; playRequested = false;
    lastVideoTime = -1; stalled = 0;
    paintFrame();

    const card = item();
    const still = image = new Image();
    still.decoding = "async";
    still.onload = () => {
      // Decode off the main thread first, so the upload never stalls a frame.
      void still.decode().catch(() => undefined).then(() => {
        if (disposed || token !== serial || slot.moving) return;
        const texture = new THREE.Texture(still);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        texture.needsUpdate = true;
        slot.still = texture;
        setMap(slot, texture);
        fit(slot, still.naturalWidth, still.naturalHeight);
        reveal(token);
      });
    };
    still.onerror = () => { if (card.kind === "photo") fail(token, "the photo did not load"); };
    still.src = stillOf(card);

    const video = slot.video;
    if (card.kind === "video") {
      // The poster stands in until the film's first frame is ready, then the layer switches to the film.
      video.onloadeddata = () => {
        if (disposed || token !== serial || slot.moving) return;
        const texture = new THREE.VideoTexture(video);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = false;
        slot.moving = texture;
        setMap(slot, texture);
        fit(slot, video.videoWidth, video.videoHeight);
        reveal(token);
      };
      video.onended = () => { if (!disposed && token === serial && phase !== "failed") next(); };
      video.onerror = () => { if (video.getAttribute("src")) fail(token, "the film did not load", video.error); };
      startVideo();
    } else {
      video.onloadeddata = video.onended = video.onerror = null;
    }
    // Warm the cache for the next still only; films are never preloaded.
    preload = new Image(); preload.decoding = "async";
    preload.src = stillOf(items[(index + 1) % items.length]);
  };

  const next = () => { index = (index + 1) % items.length; load(); };

  const setRunning = () => {
    const value = active && !hidden && !disposed;
    if (value === running) return;
    running = value; previousTime = 0;
    if (running) startVideo();
    else { incoming().video.pause(); playRequested = false; }
    emit();
  };
  const visibility = () => { hidden = document.hidden; setRunning(); };
  document.addEventListener("visibilitychange", visibility);
  load();

  return {
    group,
    /** True while the room is entered and the tab is visible: the projector turns and media plays. */
    get running() { return running; },
    setActive(value: boolean) { active = value; setRunning(); },
    update(time: number) {
      if (!running) return;
      const dt = previousTime ? Math.max(0, Math.min(time - previousTime, 250)) : 0;
      previousTime = time;
      const slot = incoming(), old = outgoing();
      if (fade < 1 && phase !== "loading") {
        fade = Math.min(1, fade + dt / FADE_MS);
        const eased = fade * fade * (3 - 2 * fade);
        slot.mesh.material.opacity = eased;
        if (old.mesh.visible) old.mesh.material.opacity = 1 - eased;
        // Once faded out, the old layer releases its film and textures.
        if (fade >= 1 && old.mesh.visible) clearSlot(old);
      }
      const card = item();
      if (phase === "failed") {
        if (old.mesh.visible) clearSlot(old);
        elapsed += dt;
        if (elapsed >= FAILED_MS) next();
      } else if (card.kind === "photo") {
        if (phase === "showing") { elapsed += dt; if (elapsed >= holdFor(card)) next(); }
      } else {
        startVideo();
        // Watchdog: a film that never starts or stops progressing must not hold the screen.
        const position = slot.video.currentTime;
        if (position !== lastVideoTime) { lastVideoTime = position; stalled = 0; }
        else if ((stalled += dt) >= STALL_MS) fail(serial, "the film stalled");
      }
    },
    dispose() {
      disposed = true; serial++;
      document.removeEventListener("visibilitychange", visibility);
      if (image) image.onload = image.onerror = null;
      if (preload) preload.src = "";
      for (const slot of slots) {
        slot.video.onloadeddata = slot.video.onended = slot.video.onerror = null;
        clearSlot(slot);
        slot.mesh.material.dispose();
      }
      unitPlane.dispose(); frameGeometry.dispose(); frameMaterial.dispose(); frameTexture.dispose();
      if (running) { running = false; emit(); }
    },
  };
}
