/**
 * Renders the still dice shown before the first roll (public/tools/die-*.webp) with the same code
 * the browser uses, so the first frame of a roll matches. Run from apps/web after changing
 * lib/movie-dice.ts: pnpm exec tsx scripts/render-movie-dice.ts
 */
import sharp from "sharp";
import { dieView, renderDie, START_POSES } from "../lib/movie-dice";

const SIZE = 480;

async function main() {
  const { data } = await sharp("public/Anidachi_logo.webp").resize(256, 256, { fit: "fill" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const [index, name] of ["cream", "orange"].entries()) {
    const big = SIZE * 3;
    const pixels = new Uint8ClampedArray(big * big * 4);
    renderDie(pixels, big, index === 1, dieView(index, START_POSES[index]).matrix, new Uint8ClampedArray(data));
    await sharp(pixels, { raw: { width: big, height: big, channels: 4 } }).resize(SIZE, SIZE).webp({ quality: 84 }).toFile(`public/tools/die-${name}.webp`);
  }
}
void main();
