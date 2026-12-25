// Asset guards: every path the site references exists in public/envi9, served images are compressed formats, and
// nothing points at design-source/ (the uncompressed originals, which are never deployed).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};
const sources = [...walk("src"), ...walk("public/envi9"), "index.html", "play.html"]
  .filter((file) => /\.(tsx?|jsx?|css|html|json|webmanifest|xml)$/.test(file));
// The Vite entry pages sit at the project root, not in public/envi9.
const served = (path) => ["/index.html", "/play.html"].includes(path) || existsSync("public/envi9" + path);
const ASSET = /(?<![\w.:/-])(\/[\w@%,.\- /]*?\.(?:webp|png|jpe?g|svg|gif|avif|mp4|mp3|json|css|html|webmanifest|woff2?|ico))(?![\w])/g;

test("every asset path referenced by the site exists in public/envi9", () => {
  const missing = [];
  for (const file of sources) {
    for (const [, path] of readFileSync(file, "utf8").matchAll(ASSET)) {
      if (/^\/(src|assets)\//.test(path)) continue; // bundled by Vite, not served from public
      if (!served(path)) missing.push(`${path} (${file})`);
    }
  }
  // vercel.json: rewrite and redirect targets must exist (redirect sources are old addresses on purpose).
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
  for (const { destination } of [...vercel.rewrites, ...vercel.redirects]) {
    if (/\.\w+$/.test(destination) && !destination.includes("$") && !served(destination)) missing.push(`${destination} (vercel.json)`);
  }
  assert.deepEqual(missing, []);
});

test("served images are compressed formats", () => {
  // PNG/JPEG/GIF only where the format is required: favicons, pixel art, the social share card and one animation.
  const allowed = [/^public\/envi9\/icons\//, /\/Logo-pixel\.png$/, /\/images\/social\/[\w-]+\.jpg$/, /\.gif$/];
  const heavy = walk("public/envi9").filter((file) => /\.(png|jpe?g|avif|bmp|tiff?)$/i.test(file) && !allowed.some((rule) => rule.test(file)));
  assert.deepEqual(heavy, [], "convert these to WebP and keep the original in design-source/");
  const svgs = walk("public/envi9").filter((file) => file.endsWith(".svg") && statSync(file).size > 300 * 1024);
  assert.deepEqual(svgs, [], "large SVGs usually embed raster art: export a WebP instead");
});

test("nothing references design-source/ as a path", () => {
  const offenders = sources.filter((file) => /["'`(]\.{0,2}\/?(?:\.\.\/)*design-source\//.test(readFileSync(file, "utf8")));
  assert.deepEqual(offenders, []);
});
