// Dostęp do API buildu fabostore (katalog, tylko z kluczem). Używają go `npm run catalog` i `npm run sync`.
// Adres: VENDECK_BUILD_API_URL albo `buildApi` z src/data/site.yaml; klucz: FABOSTORE_BUILD_KEY (zmienna środowiska
// albo wpis w .env). Opis API: fabostore/docs/API_BUILD.md.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, readYaml } from './util.mjs';

/** Wartość jednej zmiennej z .env (bez ładowania całego pliku — w .env są też dane FTP, a nie każdy wpis jest dla Node'a). */
async function fromDotEnv(name) {
  try {
    const text = await fs.readFile(path.join(ROOT, '.env'), 'utf8');
    const m = text.match(new RegExp(`^\\s*${name}\\s*=\\s*(.*)$`, 'm'));
    return m ? m[1].replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2') : '';
  } catch {
    return '';
  }
}

export async function buildApi() {
  const site = await readYaml(path.join(SRC, 'data/site.yaml'));
  const url = (process.env.VENDECK_BUILD_API_URL ?? site.buildApi).replace(/\/$/, '');
  const key = process.env.FABOSTORE_BUILD_KEY || (await fromDotEnv('FABOSTORE_BUILD_KEY'));
  return { url, key, languages: Object.keys(site.languages) };
}

/** Błąd z komunikatem dla człowieka; `code: 'key'` = brak/odrzucony klucz (nie ma sensu ponawiać). */
export class ApiError extends Error {
  constructor(message, code = 'api') {
    super(message);
    this.code = code;
  }
}

/** GET katalogu danego języka. Zwraca surowy tekst odpowiedzi (do hasha) i sparsowany JSON. */
export async function fetchCatalog({ url, key }, lang, { timeout = 20000 } = {}) {
  if (!key) throw new ApiError('brak klucza API buildu (FABOSTORE_BUILD_KEY w .env — klucz zakłada admin fabostore: „Klucze API buildu strony”).', 'key');
  let res;
  try {
    res = await fetch(`${url}/catalog/?lang=${lang}`, {
      signal: AbortSignal.timeout(timeout),
      headers: { Accept: 'application/json', Authorization: `Api-Key ${key}` },
    });
  } catch (e) {
    throw new ApiError(`API niedostępne (${e.message})`);
  }
  if (res.status === 401 || res.status === 403) throw new ApiError(`klucz API buildu odrzucony (${res.status}) — sprawdź FABOSTORE_BUILD_KEY; klucz fabo tu nie działa.`, 'key');
  if (!res.ok) throw new ApiError(`${res.status} ${res.statusText} (${url}/catalog/?lang=${lang})`);
  const text = await res.text();
  return { text, json: JSON.parse(text) };
}
