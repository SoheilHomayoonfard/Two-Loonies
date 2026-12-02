import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#f7f4ec"/>
  <circle cx="256" cy="256" r="168" fill="#6f5324"/>
  <circle cx="256" cy="256" r="132" fill="none" stroke="#e7c98a" stroke-width="14"/>
  <text x="256" y="292" text-anchor="middle" font-size="150" font-family="Georgia, serif" fill="#f7f4ec">$</text>
</svg>`;

await mkdir("public/icons", { recursive: true });
const image = sharp(Buffer.from(svg));
await image.clone().resize(192, 192).png().toFile("public/icons/icon-192.png");
await image.clone().resize(512, 512).png().toFile("public/icons/icon-512.png");
await image.clone().resize(180, 180).png().toFile("public/apple-touch-icon.png");
