// Makes oversized photos and logos smaller, in place (same file name and format), so you can
// upload any photo in the editor without thinking about size. Runs before `npm run dev` and `npm run build`.
// Photos: max 1800 px wide. Logos: max 600 px wide. Files that are already small are left alone.
import { readdir, stat, readFile, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

let sharp;
try { sharp = (await import('sharp')).default; } catch { process.exit(0); } // no sharp → do nothing

const ROOTS = [['public/img', 1800], ['public/logos', 600]];
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MIN_BYTES = 250 * 1024; // only touch files above ~250 KB, or wider than the limit

async function* walk(dir) {
  let entries = [];
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXT.has(extname(e.name).toLowerCase())) yield p;
  }
}

let changed = 0;
for (const [root, maxW] of ROOTS) {
  for await (const file of walk(root)) {
    try {
      const input = await readFile(file);
      const meta = await sharp(input).metadata();
      if ((meta.width ?? 0) <= maxW && input.length <= MIN_BYTES) continue;
      let img = sharp(input).rotate().resize({ width: maxW, withoutEnlargement: true });
      const ext = extname(file).toLowerCase();
      if (ext === '.png') img = img.png({ compressionLevel: 9, palette: meta.hasAlpha ? false : true, quality: 90 });
      else if (ext === '.webp') img = img.webp({ quality: 82 });
      else img = img.jpeg({ quality: 82, mozjpeg: true });
      const out = await img.toBuffer();
      if (out.length < input.length * 0.95) {
        await writeFile(file, out);
        changed++;
        console.log(`  smaller: ${file}  ${Math.round(input.length / 1024)} KB → ${Math.round(out.length / 1024)} KB`);
      }
    } catch (err) {
      console.log(`  skipped ${file}: ${err.message}`);
    }
  }
}
// Share image: always exactly 1200 × 630 (what LinkedIn and WhatsApp show).
for await (const file of walk('public/img/settings')) {
  if (!/shareImage\./.test(file)) continue;
  try {
    const input = await readFile(file);
    const m = await sharp(input).metadata();
    if (m.width === 1200 && m.height === 630) continue;
    const ext = extname(file).toLowerCase();
    let img = sharp(input).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' });
    img = ext === '.png' ? img.png() : ext === '.webp' ? img.webp({ quality: 85 }) : img.jpeg({ quality: 85, mozjpeg: true });
    await writeFile(file, await img.toBuffer());
    changed++;
    console.log(`  share image cropped to 1200 × 630: ${file}`);
  } catch (err) { console.log(`  skipped ${file}: ${err.message}`); }
}
if (changed) console.log(`Images: ${changed} file(s) made smaller.`);
