// Katalog pokładów z publicznego API fabostore → .cache/catalog/catalog.json + grafiki w src/images/catalog/
// Grafiki pokładów idą dalej zwykłym potokiem obrazów (npm run images). Opis API: fabostore/docs/API_PUBLIC.md.
//
// API buildu (klucz): scripts/lib/api.mjs — VENDECK_BUILD_API_URL / `buildApi` z src/data/site.yaml, klucz FABOSTORE_BUILD_KEY.
// API niedostępne albo brak/zły klucz → ostatnia zapisana kopia (ostrzeżenie); brak kopii → pusty katalog (ostrzeżenie).
// CATALOG_REQUIRED=1 (deploy) → każdy z tych przypadków przerywa build.
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { buildApi, fetchCatalog } from './lib/api.mjs';
import { CACHE, SRC, walk, write } from './lib/util.mjs';

const apiConfig = await buildApi();
const API = apiConfig.url;
const LANGS = apiConfig.languages;
const REQUIRED = process.env.CATALOG_REQUIRED === '1';
const DIR = path.join(CACHE, 'catalog');
const SNAPSHOT = path.join(DIR, 'catalog.json');
const IMG_DIR = path.join(SRC, 'images/catalog');
// Mapy kolorów pokładów: poza potokiem obrazów, bo muszą zostać bezstratne
const MAP_DIR = path.join(DIR, 'maps');
const TIMEOUT = 20000;

const fail = (msg) => { console.error(`Katalog: ${msg}`); process.exit(1); };
const warn = (msg) => console.warn(`\x1b[33mKatalog: ${msg}\x1b[0m`);
const readJSON = async (f) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } };
const exists = (p) => fs.access(p).then(() => true, () => false);

/** Wszystkie adresy grafik w katalogu z kluczem lokalnym (catalog/<marka>/<model>/<hash>.<ext>) */
function imageKeys(langs) {
  const keys = {};
  const add = (url, brand, model) => {
    if (!url || keys[url]) return;
    const ext = (new URL(url).pathname.match(/\.(png|jpe?g|webp)$/i)?.[1] ?? 'png').toLowerCase();
    const id = createHash('sha1').update(new URL(url).pathname).digest('hex').slice(0, 10);
    keys[url] = `catalog/${brand.slug}/${model.slug}/${id}.${ext}`;
  };
  for (const data of Object.values(langs))
    for (const brand of data.brands)
      for (const model of brand.models) {
        add(model.thumbnail, brand, model);
        for (const deck of model.decks) {
          for (const v of deck.variants) add(v.image, brand, model);
          for (const url of deck.realization_images) add(url, brand, model);
        }
      }
  return keys;
}

/** Adresy map kolorów → nazwa pliku w MAP_DIR */
function mapKeys(langs) {
  const urls = Object.values(langs).flatMap((data) => data.brands.flatMap((b) => b.models.flatMap((m) => m.decks.flatMap((d) => (d.color_maps ?? []).map((c) => c.image)))));
  return Object.fromEntries([...new Set(urls)].map((url) => [url, `${createHash('sha1').update(new URL(url).pathname).digest('hex').slice(0, 10)}${path.extname(new URL(url).pathname)}`]));
}

/** Pobiera grafikę (warunkowo po ETag). Zwraca nowy wpis cache albo null przy błędzie. */
async function download(url, key, prev, dir) {
  const file = path.join(dir, key);
  const have = prev?.key === key && (await exists(file));
  const headers = have && prev.etag ? { 'If-None-Match': prev.etag } : {};
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), headers });
    if (res.status === 304 && have) return prev;
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    await write(file, Buffer.from(await res.arrayBuffer()));
    return { key, etag: res.headers.get('etag') ?? '' };
  } catch (e) {
    warn(`grafika ${url}: ${e.message}${have ? ' — zostaje poprzednia wersja' : ''}`);
    return have ? prev : null;
  }
}

/** Pobiera nowe i zmienione pliki (6 naraz), usuwa z `clean` te, których nie ma już w katalogu */
async function mirror(keys, cacheFile, dir, clean) {
  const prevCache = (await readJSON(cacheFile)) ?? {};
  const cache = {};
  const entries = Object.entries(keys);
  for (let i = 0; i < entries.length; i += 6) {
    const batch = await Promise.all(entries.slice(i, i + 6).map(async ([url, key]) => [url, await download(url, key, prevCache[url], dir)]));
    for (const [url, entry] of batch) if (entry) cache[url] = entry;
  }
  const missing = entries.length - Object.keys(cache).length;
  if (missing && REQUIRED) fail(`nie udało się pobrać ${missing} grafik.`);
  const keep = new Set(Object.values(cache).map((c) => path.join(dir, c.key)));
  let removed = 0;
  for (const f of await walk(clean)) if (!keep.has(f)) { await fs.unlink(f); removed++; }
  await write(cacheFile, JSON.stringify(cache, null, 1));
  return { files: Object.fromEntries(Object.entries(cache).map(([url, c]) => [url, c.key])), missing, removed };
}

async function main() {
  const t0 = Date.now();
  const snapshot = await readJSON(SNAPSHOT);
  let langs;
  try {
    langs = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, (await fetchCatalog(apiConfig, l)).json])));
  } catch (e) {
    if (REQUIRED) fail(`${e.message}. Build wymaga aktualnego katalogu (CATALOG_REQUIRED=1).`);
    if (snapshot) {
      warn(`${e.message} — używam kopii z ${snapshot.fetchedAt}.`);
      return;
    }
    warn(`${e.message} i brak kopii — katalog będzie pusty.`);
    await write(SNAPSHOT, JSON.stringify({
      fetchedAt: null, api: API,
      langs: Object.fromEntries(LANGS.map((l) => [l, { brands: [], materials: [] }])),
      images: {},
    }));
    return;
  }

  const images = await mirror(imageKeys(langs), path.join(DIR, 'images.json'), path.join(SRC, 'images'), IMG_DIR);
  await pruneEmptyDirs(IMG_DIR);
  const maps = await mirror(mapKeys(langs), path.join(DIR, 'maps.json'), MAP_DIR, MAP_DIR);

  await write(SNAPSHOT, JSON.stringify({ fetchedAt: new Date().toISOString(), api: API, langs, images: images.files, maps: maps.files }));
  const models = langs[LANGS[0]].brands.reduce((n, b) => n + b.models.length, 0);
  console.log(`Katalog: ${langs[LANGS[0]].brands.length} marek, ${models} modeli, grafiki: ${Object.keys(images.files).length}, mapy kolorów: ${Object.keys(maps.files).length}` +
    `${images.missing + maps.missing ? ` (brak ${images.missing + maps.missing})` : ''}, usunięte: ${images.removed + maps.removed} (${((Date.now() - t0) / 1000).toFixed(1)} s) ← ${API}`);
}

// Usuwa puste foldery po grafikach modeli, których nie ma już w katalogu (bez samego katalogu głównego).
async function pruneEmptyDirs(dir, root = true) {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) if (e.isDirectory()) await pruneEmptyDirs(path.join(dir, e.name), false);
  if (!root && (await fs.readdir(dir)).length === 0) await fs.rmdir(dir);
}

main().catch((e) => fail(e.stack ?? e.message));
