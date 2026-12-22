import { useEffect, useState } from "react";

/**
 * The dominant colour of a card's artwork, for its halftone print and misregistered colour plate. The image is
 * read once from a 24 px thumbnail (cheap, cached per URL) and weighted towards saturated, mid-bright pixels so
 * a mostly black poster still yields its accent (Harley's red, the Riddler's green). Until it is read, or if
 * reading fails, the caller's fallback is used.
 */
const cache = new Map<string, string>();

function dominant(image: HTMLImageElement) {
  const size = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, size, size);
  const data = context.getImageData(0, 0, size, size).data;
  let r = 0, g = 0, b = 0, total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]), min = Math.min(data[i], data[i + 1], data[i + 2]);
    const saturation = max ? (max - min) / max : 0;
    const weight = saturation ** 2 * (max > 40 && max < 250 ? 1 : .05);
    r += data[i] * weight; g += data[i + 1] * weight; b += data[i + 2] * weight; total += weight;
  }
  if (total < 1) return null;
  // Lift the average to a print-ink brightness: the strongest channel lands near 230.
  const peak = Math.max(r, g, b) / total || 1, lift = Math.min(3, 230 / peak);
  const channel = (value: number) => Math.round(Math.min(255, (value / total) * lift));
  return `rgb(${channel(r)} ${channel(g)} ${channel(b)})`;
}

export function useArtTint(src: string | undefined, fallback: string) {
  const [tint, setTint] = useState(() => (src && cache.get(src)) || fallback);
  useEffect(() => {
    if (!src) return;
    const known = cache.get(src);
    if (known) { setTint(known); return; }
    let live = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      try {
        const colour = dominant(image);
        if (colour) cache.set(src, colour);
        if (live && colour) setTint(colour);
      } catch { /* a tainted or undecodable image keeps the fallback */ }
    };
    image.src = src;
    return () => { live = false; };
  }, [src]);
  return tint;
}
