// Plan wysyłki dla deploy.sh: które pliki z public/ zmieniły się od ostatniego udanego wdrożenia.
// Porównuje skróty (sha1) treści, a nie daty — build za każdym razem zapisuje public/ od nowa.
//
//   node scripts/deploy-plan.mjs              → wypisuje PELNY (brak stanu) albo ZMIANY <assety> <strony> <htaccess>
//                                               i zapisuje listy w .cache/deploy/
//   node scripts/deploy-plan.mjs --zatwierdz  → po udanym deployu: plan staje się stanem wdrożenia
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public');
const DIR = path.join(ROOT, '.cache', 'deploy');
const STAN = path.join(DIR, 'wdrozone.json'); // skróty plików z ostatniego udanego deployu
const PLAN = path.join(DIR, 'plan.json'); // skróty bieżącego buildu (czekają na zatwierdzenie)

await fs.mkdir(DIR, { recursive: true });

if (process.argv[2] === '--zatwierdz') {
  await fs.copyFile(PLAN, STAN);
  console.log('Stan wdrożenia zapisany.');
  process.exit(0);
}

async function* pliki(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* pliki(p);
    else if (e.name !== '.DS_Store') yield p;
  }
}

const teraz = {};
for await (const p of pliki(OUT)) {
  teraz[path.relative(OUT, p)] = crypto.createHash('sha1').update(await fs.readFile(p)).digest('hex');
}
await fs.writeFile(PLAN, JSON.stringify(teraz));

let poprzednio = null;
try { poprzednio = JSON.parse(await fs.readFile(STAN, 'utf8')); } catch { /* pierwszy deploy */ }
if (!poprzednio) { console.log('PELNY'); process.exit(0); }

const zmienione = Object.keys(teraz).filter((f) => poprzednio[f] !== teraz[f]).sort();
// Strony (HTML i service worker) idą po assetach, .htaccess osobno na końcu.
const strona = (f) => f.endsWith('.html') || f === 'sw.js';
const assety = zmienione.filter((f) => f !== '.htaccess' && !strona(f));
const strony = zmienione.filter(strona);
await fs.writeFile(path.join(DIR, 'zmienione-assety.txt'), assety.join('\n') + (assety.length ? '\n' : ''));
await fs.writeFile(path.join(DIR, 'zmienione-strony.txt'), strony.join('\n') + (strony.length ? '\n' : ''));
console.log(`ZMIANY ${assety.length} ${strony.length} ${zmienione.includes('.htaccess') ? 1 : 0}`);
