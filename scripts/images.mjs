// Pipeline grafik: src/images/** -> .cache/img/** (AVIF + WebP + fallback JPG/PNG w kilku szerokościach)
// Przetwarza tylko nowe/zmienione pliki (porównanie hash treści). Wynik: .cache/img/manifest.json
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src/images');
const OUT = path.join(ROOT, '.cache/img');
const MANIFEST = path.join(OUT, 'manifest.json');

// Szerokości generowanych wariantów (większe od oryginału są pomijane)
const WIDTHS = [400, 800, 1200, 1600, 2400];
const QUALITY = { avif: 52, webp: 72, jpg: 78 };
const EXT = /\.(jpe?g|png|webp|tiff?|gif)$/i;

async function walk(dir, re = EXT) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p, re)));
    else if (re.test(e.name)) out.push(p);
  }
  return out;
}

const readJSON = async (f, d) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return d; } };

async function processImage(file, prev) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const buf = await fs.readFile(file);
  const hash = createHash('sha1').update(buf).digest('hex').slice(0, 8);
  if (prev && prev.hash === hash && (await exists(path.join(OUT, prev.fallback)))) return [rel, prev, false];

  const img = sharp(buf, { animated: false }).rotate(); // rotate() = orientacja z EXIF
  const meta = await img.metadata();
  const oriented = meta.orientation >= 5;
  const W = oriented ? meta.height : meta.width;
  const H = oriented ? meta.width : meta.height;
  const alpha = meta.hasAlpha;
  const base = rel.replace(EXT, '');
  const widths = WIDTHS.filter((w) => w < W);
  if (!widths.length || (W - widths.at(-1) > 200 && widths.at(-1) < WIDTHS.at(-1))) widths.push(W);

  await fs.mkdir(path.join(OUT, path.dirname(rel)), { recursive: true });
  const fbFormat = alpha ? 'png' : 'jpg';
  const files = { avif: [], webp: [] };
  for (const w of widths) {
    const r = sharp(buf).rotate().resize({ width: w, withoutEnlargement: true });
    const name = (f) => `${base}-${hash}-${w}.${f}`;
    await r.clone().avif({ quality: QUALITY.avif, effort: 4 }).toFile(path.join(OUT, name('avif')));
    await r.clone().webp({ quality: QUALITY.webp, effort: 5 }).toFile(path.join(OUT, name('webp')));
    files.avif.push([name('avif'), w]);
    files.webp.push([name('webp'), w]);
  }
  // Fallback (dla starszych przeglądarek i Open Graph): max 1600 px
  const fbW = Math.min(W, 1600);
  const fallback = `${base}-${hash}-${fbW}.${fbFormat}`;
  const fb = sharp(buf).rotate().resize({ width: fbW, withoutEnlargement: true });
  await (alpha ? fb.png({ compressionLevel: 9, palette: true }) : fb.jpeg({ quality: QUALITY.jpg, mozjpeg: true })).toFile(path.join(OUT, fallback));

  // Kolor dominujący jako tło-placeholder (mniejszy "skok" przy ładowaniu)
  const { channels } = await sharp(buf).stats();
  const [r, g, b] = channels.map((c) => Math.round(c.mean));
  const color = alpha ? 'transparent' : `rgb(${r} ${g} ${b})`;
  return [rel, { hash, width: W, height: H, alpha, color, avif: files.avif, webp: files.webp, fallback }, true];
}

const exists = (p) => fs.access(p).then(() => true, () => false);

async function main() {
  const t0 = Date.now();
  await fs.mkdir(OUT, { recursive: true });
  const prev = await readJSON(MANIFEST, {});
  const files = await walk(SRC);
  const manifest = {};
  let changed = 0;
  // Równolegle w paczkach po 4 (sharp i tak używa wielu wątków)
  for (let i = 0; i < files.length; i += 4) {
    const batch = await Promise.all(files.slice(i, i + 4).map((f) => {
      const rel = path.relative(SRC, f).split(path.sep).join('/');
      return processImage(f, prev[rel]);
    }));
    for (const [rel, data, isNew] of batch) {
      manifest[rel] = data;
      if (isNew) { changed++; console.log(`  ✓ ${rel} (${data.width}×${data.height})`); }
    }
  }
  // Usuń warianty plików, których już nie ma lub które się zmieniły
  const keep = new Set(Object.values(manifest).flatMap((m) => [...m.avif.map((a) => a[0]), ...m.webp.map((a) => a[0]), m.fallback]));
  let removed = 0;
  for (const f of await walk(OUT, /\.(avif|webp|jpe?g|png)$/i)) {
    const rel = path.relative(OUT, f).split(path.sep).join('/');
    if (!keep.has(rel)) { await fs.unlink(f); removed++; }
  }
  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
  console.log(`Grafiki: ${files.length} plików, przetworzone: ${changed}, usunięte warianty: ${removed} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
