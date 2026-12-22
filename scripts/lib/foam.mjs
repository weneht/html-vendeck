// Kolory pianki VENDECK: kody, nazwy i hex z repozytorium marki (jedyne źródło; hex poglądowe).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { BRAND_DIR } from './util.mjs';

const FILE = path.join(BRAND_DIR, '03_produkty/linie-produktowe/kolory-vendeck.json');
const hexByCode = new Map(JSON.parse(readFileSync(FILE, 'utf8')).colors.map((c) => [c.code, c.hex]));

export const foamHex = (code) => hexByCode.get(code) ?? null;

/** Para [wierzch, fuga] z nazwy połączenia „Teak (03) / Black (01)” */
export function foamPair(name) {
  const pair = [...name.matchAll(/\((\d{2})\)/g)].map((m) => foamHex(m[1]));
  if (pair.length !== 2 || pair.includes(null)) throw new Error(`Połączenie „${name}” nie ma obu kolorów w ${FILE}`);
  return pair;
}
