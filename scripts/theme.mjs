// Generuje src/css/theme.css (blok @theme Tailwinda) z tokenów marki.
// Uruchamiane automatycznie w `npm run css` — nie edytuj theme.css ręcznie.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { SRC } from './lib/util.mjs';
import { colors, themeCss } from './lib/tokens.mjs';

const next = themeCss('WYGENEROWANE z tokenów marki (repozytorium marki: 01_identyfikacja/tokens/design-tokens.json) przez scripts/theme.mjs — nie edytuj ręcznie');
// Zapis tylko przy zmianie — inaczej `npm run dev` widzi nowy plik w src/ i przebudowuje w kółko
const file = path.join(SRC, 'css/theme.css');
const prev = await fs.readFile(file, 'utf8').catch(() => '');
if (prev !== next) await fs.writeFile(file, next);
console.log(`theme.css: ${Object.keys(colors).length} kolorów z tokenów`);
