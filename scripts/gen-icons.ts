import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const svg = readFileSync(join(import.meta.dir, "icon.svg"), "utf-8");

const sizes = [
  { size: 192, name: "pwa-192x192.png" },
  { size: 512, name: "pwa-512x512.png" },
  { size: 180, name: "apple-touch-icon.png" },
];

for (const { size, name } of sizes) {
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: size } });
  const png = resvg.render().asPng();
  writeFileSync(join(import.meta.dir, "..", "public", name), png);
  console.log(`wrote ${name}`);
}

// Maskable icon: same art with safe-zone padding baked into the SVG viewBox.
const maskableSvg = svg.replace(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 672 672">' +
    '<rect x="-80" y="-80" width="672" height="672" fill="#1a1a1a"/>'
);
const resvgMaskable = new Resvg(maskableSvg, { fitTo: { mode: "width", value: 512 } });
writeFileSync(join(import.meta.dir, "..", "public", "maskable-icon-512x512.png"), resvgMaskable.render().asPng());
console.log("wrote maskable-icon-512x512.png");
