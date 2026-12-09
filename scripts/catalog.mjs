// Katalog pokładów z publicznego API fabostore → .cache/catalog/catalog.json + grafiki w src/images/catalog/
// Grafiki pokładów idą dalej zwykłym potokiem obrazów (npm run images). Opis API: fabostore/docs/API_PUBLIC.md.
//
// Adres API: VENDECK_API_URL albo `api` z src/data/site.yaml.
// API niedostępne → ostatnia zapisana kopia (ostrzeżenie); brak kopii → pusty katalog (ostrzeżenie).
// CATALOG_REQUIRED=1 (deploy) → każdy z tych przypadków przerywa build.
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { CACHE, SRC, readYaml, walk, write } from './lib/util.mjs';

const site = await readYaml(path.join(SRC, 'data/site.yaml'));
const API = (process.env.VENDECK_API_URL ?? site.api).replace(/\/$/, '');
const LANGS = Object.keys(site.languages);
const REQUIRED = process.env.CATALOG_REQUIRED === '1';
const DIR = path.join(CACHE, 'catalog');
const SNAPSHOT = path.join(DIR, 'catalog.json');
const IMG_DIR = path.join(SRC, 'images/catalog');
const TIMEOUT = 20000;

const fail = (msg) => { console.error(`Katalog: ${msg}`); process.exit(1); };
const warn = (msg) => console.warn(`\x1b[33mKatalog: ${msg}\x1b[0m`);
const readJSON = async (f) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } };
const exists = (p) => fs.access(p).then(() => true, () => false);

async function getJSON(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${url})`);
  return res.json();
}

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

/** Pobiera grafikę (warunkowo po ETag). Zwraca nowy wpis cache albo null przy błędzie. */
async function download(url, key, prev) {
  const file = path.join(SRC, 'images', key);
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

async function main() {
  const t0 = Date.now();
  const snapshot = await readJSON(SNAPSHOT);
  let langs;
  try {
    langs = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, await getJSON(`${API}/catalog/?lang=${l}`)])));
  } catch (e) {
    if (REQUIRED) fail(`API niedostępne (${e.message}). Build wymaga aktualnego katalogu (CATALOG_REQUIRED=1).`);
    if (snapshot) {
      warn(`API niedostępne (${e.message}) — używam kopii z ${snapshot.fetchedAt}.`);
      return;
    }
    warn(`API niedostępne (${e.message}) i brak kopii — katalog będzie pusty.`);
    await write(SNAPSHOT, JSON.stringify({
      fetchedAt: null, api: API,
      langs: Object.fromEntries(LANGS.map((l) => [l, { brands: [], materials: [] }])),
      images: {},
    }));
    return;
  }

  // Grafiki: pobranie nowych i zmienionych (6 naraz)
  const keys = imageKeys(langs);
  const prevCache = (await readJSON(path.join(DIR, 'images.json'))) ?? {};
  const cache = {};
  const entries = Object.entries(keys);
  for (let i = 0; i < entries.length; i += 6) {
    const batch = await Promise.all(entries.slice(i, i + 6).map(async ([url, key]) => [url, await download(url, key, prevCache[url])]));
    for (const [url, entry] of batch) if (entry) cache[url] = entry;
  }
  const missing = entries.length - Object.keys(cache).length;
  if (missing && REQUIRED) fail(`nie udało się pobrać ${missing} grafik.`);

  // Usunięcie grafik, których nie ma już w katalogu
  const keep = new Set(Object.values(cache).map((c) => path.join(SRC, 'images', c.key)));
  let removed = 0;
  for (const f of await walk(IMG_DIR)) if (!keep.has(f)) { await fs.unlink(f); removed++; }
  await pruneEmptyDirs(IMG_DIR);

  await write(path.join(DIR, 'images.json'), JSON.stringify(cache, null, 1));
  await write(SNAPSHOT, JSON.stringify({
    fetchedAt: new Date().toISOString(), api: API, langs,
    images: Object.fromEntries(Object.entries(cache).map(([url, c]) => [url, c.key])),
  }));
  const models = langs[LANGS[0]].brands.reduce((n, b) => n + b.models.length, 0);
  console.log(`Katalog: ${langs[LANGS[0]].brands.length} marek, ${models} modeli, grafiki: ${Object.keys(cache).length}` +
    `${missing ? ` (brak ${missing})` : ''}, usunięte: ${removed} (${((Date.now() - t0) / 1000).toFixed(1)} s) ← ${API}`);
}

// Usuwa puste foldery po grafikach modeli, których nie ma już w katalogu (bez samego katalogu głównego).
async function pruneEmptyDirs(dir, root = true) {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) if (e.isDirectory()) await pruneEmptyDirs(path.join(dir, e.name), false);
  if (!root && (await fs.readdir(dir)).length === 0) await fs.rmdir(dir);
}

main().catch((e) => fail(e.stack ?? e.message));
