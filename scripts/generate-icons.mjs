import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/icons", { recursive: true });
const image = sharp("public/icon.png");
await image.clone().resize(192, 192).png().toFile("public/icons/icon-192.png");
await image.clone().resize(512, 512).png().toFile("public/icons/icon-512.png");
await image.clone().resize(180, 180).png().toFile("public/apple-touch-icon.png");
