import type { CardData } from "../types";
import { style as cardStyle, shortCode } from "./cardStyle";
import { cardQr } from "./links";

const W = 390;
const H = 546;
const SCALE = 2;

type Box = { x: number; y: number; w: number; h: number };

/** The front face, redrawn on a canvas at 2×: the rings frozen at the angle they are at right now. */
export async function renderCardFront(front: HTMLElement, card: CardData): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts?.load("900 31px Cinzel"),
    document.fonts?.load("700 21px Cinzel"),
    document.fonts?.load("700 13.5px 'Space Grotesk'"),
    document.fonts?.load("400 12.5px 'Space Grotesk'"),
  ]).catch(() => undefined);
  const images = [...front.querySelectorAll("img")];
  await Promise.all(images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))));
  // Measured and drawn in one go: the card faces front for that instant only, so a flipped card never visibly turns.
  const stage = front.closest(".ec-stage");
  stage?.classList.add("ec-measuring");
  try {
    return draw(front, card);
  } finally {
    stage?.classList.remove("ec-measuring");
  }
}

/** Renders and saves envi9-card-<CODE>.png. */
export async function downloadCardPng(front: HTMLElement, card: CardData) {
  const canvas = await renderCardFront(front, card);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The card image couldn't be created.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `envi9-card-${shortCode(card.cardId)}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function draw(front: HTMLElement, card: CardData) {
  const face = front.getBoundingClientRect();
  const k = face.width / W || 1;
  const box = (el: Element | null): Box | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: (r.left - face.left) / k, y: (r.top - face.top) / k, w: r.width / k, h: r.height / k };
  };
  const look = cardStyle(String(card.styleSeed || card.cardId));
  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available.");
  ctx.scale(SCALE, SCALE);

  // Card and inner frame.
  roundRect(ctx, 0, 0, W, H, 20);
  ctx.fillStyle = "#f6f6f2";
  ctx.fill();
  const inner = box(front.querySelector(".ec-inner"));
  if (inner) {
    roundRect(ctx, inner.x + 1, inner.y + 1, inner.w - 2, inner.h - 2, 11);
    ctx.strokeStyle = "#111114";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Corners: the top-left one as laid out, the bottom-right one the same, turned half a turn.
  const tl = front.querySelector(".ec-tl");
  const tlBox = box(tl);
  const br = box(front.querySelector(".ec-br"));
  if (tl && tlBox) {
    const spans = [...tl.children].map((span) => ({ span, b: box(span)! }));
    const paint = (dx: number, dy: number) => {
      for (const { span, b } of spans) text(ctx, span, span.textContent ?? "", b.x + b.w / 2 + dx, b.y + b.h / 2 + dy, "center", look.suitColor);
    };
    paint(0, 0);
    if (br) {
      ctx.save();
      ctx.translate(br.x + br.w / 2, br.y + br.h / 2);
      ctx.rotate(Math.PI);
      paint(-(tlBox.x + tlBox.w / 2), -(tlBox.y + tlBox.h / 2));
      ctx.restore();
    }
  }

  // Header strip.
  const head = box(front.querySelector(".ec-head"));
  if (head) {
    roundRect(ctx, head.x, head.y, head.w, head.h, 8);
    ctx.fillStyle = "#0b0b0d";
    ctx.fill();
  }
  image(ctx, front.querySelector(".ec-head img"), box(front.querySelector(".ec-head img")));
  const headText = front.querySelector(".ec-head span");
  const headTextBox = box(headText);
  if (headText && headTextBox) text(ctx, headText, headText.textContent ?? "", headTextBox.x + headTextBox.w / 2, headTextBox.y + headTextBox.h / 2, "center", "#f3ecff");

  // Art: the rings at their current angle, then the disk, score and logo.
  const art = box(front.querySelector(".ec-art"));
  if (art) {
    const ringEls = [...front.querySelectorAll(".ec-ring")];
    const unit = art.w / 300;
    look.front.forEach((ring, i) => {
      ctx.save();
      ctx.translate(art.x, art.y);
      ctx.scale(unit, unit);
      ctx.translate(150, 150);
      ctx.rotate(angleOf(ringEls[i]));
      ctx.translate(-150, -150);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = Number(ring.strokeWidth);
      for (const d of ring.paths) ctx.stroke(new Path2D(d));
      ctx.restore();
    });
    ctx.save();
    ctx.translate(art.x, art.y);
    ctx.scale(unit, unit);
    ctx.beginPath();
    ctx.arc(150, 150, 74, 0, Math.PI * 2);
    ctx.fillStyle = "#f6f6f2";
    ctx.fill();
    ctx.strokeStyle = "#111114";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.setLineDash([2, 3]);
    ctx.arc(150, 150, 68, 0, Math.PI * 2);
    ctx.strokeStyle = look.front[0].color;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#111114";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = "900 31px Cinzel, serif";
    ctx.fillText(Number(card.score).toLocaleString("en-IN"), 150, 168);
    ctx.font = "700 10px 'Space Grotesk', sans-serif";
    spaced(ctx, "POINTS", 150, 188, 3);
    ctx.restore();
  }
  image(ctx, front.querySelector(".ec-logo-small"), box(front.querySelector(".ec-logo-small")));

  // Rank ribbon.
  const ribbonEl = front.querySelector(".ec-ribbon");
  const ribbon = box(ribbonEl);
  if (ribbonEl && ribbon) {
    const plain = ribbonEl.classList.contains("ec-ribbon--plain");
    roundRect(ctx, ribbon.x, ribbon.y, ribbon.w, ribbon.h, ribbon.h / 2);
    if (plain) {
      ctx.strokeStyle = "#111114";
      ctx.lineWidth = 1.5;
      roundRect(ctx, ribbon.x + 0.75, ribbon.y + 0.75, ribbon.w - 1.5, ribbon.h - 1.5, ribbon.h / 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111114";
      ctx.fill();
    }
    text(ctx, ribbonEl, ribbonEl.textContent ?? "", ribbon.x + ribbon.w / 2, ribbon.y + ribbon.h / 2, "center", plain ? "#111114" : "#b6f24a");
  }

  // Name, college and the footer text, wrapped to the boxes they occupy on screen.
  block(ctx, front.querySelector(".ec-name"), box, "center", "#111114");
  block(ctx, front.querySelector(".ec-college"), box, "center", "#45454d");
  block(ctx, front.querySelector(".ec-code"), box, "left", "#111114");
  block(ctx, front.querySelector(".ec-date"), box, "left", "#45454d");
  block(ctx, front.querySelector(".ec-url"), box, "left", "#45454d", true);

  // A real, scannable QR code with its quiet zone.
  const qrBox = box(front.querySelector(".ec-qr"));
  if (qrBox) {
    const matrix = cardQr(card.cardId);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qrBox.x, qrBox.y, qrBox.w, qrBox.h);
    const cell = qrBox.w / (matrix.size + 4);
    ctx.fillStyle = "#111114";
    for (let y = 0; y < matrix.size; y++)
      for (let x = 0; x < matrix.size; x++)
        if (matrix.dark(x, y)) ctx.fillRect(qrBox.x + (x + 2) * cell, qrBox.y + (y + 2) * cell, cell + 0.02, cell + 0.02);
  }
  return canvas;
}

function angleOf(el: Element | undefined) {
  if (!el) return 0;
  const transform = getComputedStyle(el).transform;
  if (!transform || transform === "none") return 0;
  const m = /matrix\(([^)]+)\)/.exec(transform);
  if (!m) return 0;
  const [a, b] = m[1].split(",").map(Number);
  return Math.atan2(b, a);
}

function fontOf(el: Element) {
  const cs = getComputedStyle(el);
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
}

function text(ctx: CanvasRenderingContext2D, el: Element, value: string, x: number, y: number, align: CanvasTextAlign, color: string) {
  ctx.font = fontOf(el);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

/** Letter-spaced text centred on x (SVG letter-spacing, which canvas lacks everywhere). */
function spaced(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, spacing: number) {
  const chars = [...value];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * chars.length;
  let at = x - total / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, at, y);
    at += widths[i] + spacing;
  });
}

/** Wraps an element's text to its on-screen width and draws it line by line, as the browser laid it out. */
function block(
  ctx: CanvasRenderingContext2D,
  el: Element | null,
  box: (el: Element | null) => Box | null,
  align: "left" | "center",
  color: string,
  breakAnywhere = false,
) {
  const b = box(el);
  if (!el || !b) return;
  const value = (el.textContent ?? "").trim();
  if (!value) return;
  ctx.font = fontOf(el);
  const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3;
  const max = b.w + 1;
  const lines: string[] = [];
  let line = "";
  const push = (word: string) => {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= max) line = next;
    else if (!line) line = word;
    else {
      lines.push(line);
      line = word;
    }
    if (breakAnywhere && ctx.measureText(line).width > max) {
      let cut = "";
      for (const c of line) {
        if (ctx.measureText(cut + c).width > max) {
          lines.push(cut);
          cut = "";
        }
        cut += c;
      }
      line = cut;
    }
  };
  value.split(/\s+/).forEach(push);
  if (line) lines.push(line);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const x = align === "center" ? b.x + b.w / 2 : b.x;
  lines.forEach((l, i) => ctx.fillText(l, x, b.y + lineHeight * i + lineHeight / 2));
}

function image(ctx: CanvasRenderingContext2D, el: Element | null, b: Box | null) {
  if (!(el instanceof HTMLImageElement) || !b || !el.naturalWidth) return;
  ctx.drawImage(el, b.x, b.y, b.w, b.h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
