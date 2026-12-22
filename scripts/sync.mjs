// Synchronizacja katalogu: sprawdza, czy katalog w fabostore się zmienił; jeśli tak — build i wdrożenie
// oraz usunięcie z serwera stron marek/modeli, których już nie ma w katalogu.
//
//   npm run sync                  — zmiana katalogu → build + deploy (inaczej: „bez zmian”)
//   npm run sync -- --check       — tylko sprawdź, czy katalog się zmienił (nic nie buduje i nie wysyła)
//   npm run sync -- --force       — build + deploy mimo braku zmian (np. po podmianie grafiki pod tym samym adresem)
//   npm run sync -- --dry         — build + deploy w trybie DRY_RUN (lista plików, bez zapisu stanu)
//   npm run sync -- --allow-mass-remove — zgoda na usunięcie ponad połowy stron katalogu naraz
//
// Stan ostatniego wdrożenia: .cache/sync/state.json (hash katalogu + lista stron katalogu).
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { buildApi, fetchCatalog } from './lib/api.mjs';
import { CACHE, OUT, ROOT, write } from './lib/util.mjs';

const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const FORCE = args.has('--force');
const DRY = args.has('--dry');
const ALLOW_MASS = args.has('--allow-mass-remove');

const apiConfig = await buildApi();
const LANGS = apiConfig.languages;
const STATE = path.join(CACHE, 'sync/state.json');
const REMOVE_LIST = path.join(CACHE, 'sync/remove.txt');

const fail = (msg) => { console.error(`Sync: ${msg}`); process.exit(1); };
const readJSON = async (f) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } };

/** Hash całego katalogu (wszystkie języki) — zmiana treści, kolejności, adresów grafik zmienia hash. */
async function catalogHash() {
  const hash = createHash('sha256');
  for (const lang of LANGS) {
    try {
      hash.update(lang).update((await fetchCatalog(apiConfig, lang)).text);
    } catch (e) {
      fail(e.message);
    }
  }
  return hash.digest('hex');
}

/** Adresy stron katalogu po buildzie: modele i pokłady z indeksu _frag/catalog/<lang>.json + marki (katalog nadrzędny modelu). */
async function builtPages() {
  const pages = new Set();
  for (const lang of LANGS) {
    const index = (await readJSON(path.join(OUT, `_frag/catalog/${lang}.json`))) ?? [];
    for (const { url, decksUrls } of index) {
      pages.add(url);
      for (const deck of decksUrls) pages.add(deck);
      pages.add(url.replace(/[^/]+\/$/, '')); // strona marki
    }
  }
  return pages;
}

function run(cmd, env = {}) {
  const r = spawnSync('bash', ['-c', cmd], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) fail(`polecenie zakończone błędem (${r.status}): ${cmd}`);
}

const state = await readJSON(STATE);
const hash = await catalogHash();
const changed = hash !== state?.hash;

if (!changed && !FORCE) {
  console.log(`Sync: bez zmian w katalogu (ostatnie wdrożenie: ${state.deployedAt}).`);
  console.log('Zmiany w kodzie lub treściach strony (menu, teksty, CSS) wysyła npm run deploy — sync reaguje tylko na katalog.');
  process.exit(0);
}
console.log(`Sync: ${changed ? 'katalog się zmienił' : 'wymuszone (--force)'}${state ? '' : ' (brak poprzedniego stanu)'}.`);
if (CHECK) { console.log('Sync: --check — nic nie budowano ani nie wysyłano.'); process.exit(changed ? 10 : 0); }

// 1. Build z aktualnym katalogiem (bez API → błąd, bez kopii zapasowej)
run('CATALOG_REQUIRED=1 npm run build');

// 2. Które strony katalogu zniknęły od ostatniego wdrożenia
const pages = await builtPages();
const stale = (state?.pages ?? []).filter((p) => !pages.has(p));
if (!pages.size && state?.pages?.length && !ALLOW_MASS) fail('nowy katalog jest pusty — przerywam, żeby nie skasować serwisu. Sprawdź API albo użyj --allow-mass-remove.');
if (stale.length > (state?.pages?.length ?? 0) / 2 && stale.length > 2 && !ALLOW_MASS)
  fail(`do usunięcia ${stale.length} z ${state.pages.length} stron katalogu — to podejrzanie dużo. Sprawdź API albo użyj --allow-mass-remove.`);
await write(REMOVE_LIST, stale.join('\n') + (stale.length ? '\n' : ''));
if (stale.length) console.log(`Sync: do usunięcia z serwera: ${stale.join(', ')}`);

// 3. Wysyłka (deploy.sh sam usuwa strony z listy, tylko ścieżki pod /<język>/…/<marka>/…)
run('bash scripts/deploy.sh', { DEPLOY_REMOVE_LIST: REMOVE_LIST, ...(DRY ? { DRY_RUN: '1' } : {}) });

// 4. Stan zapisujemy dopiero po udanym wdrożeniu
if (DRY) { console.log('Sync: --dry — stanu nie zapisano.'); process.exit(0); }
await write(STATE, JSON.stringify({ hash, deployedAt: new Date().toISOString(), pages: [...pages].sort() }, null, 1));
console.log(`Sync: gotowe — ${pages.size} stron katalogu, usunięto ${stale.length}.`);
