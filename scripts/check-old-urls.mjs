// Kontrola starych adresów (Hugo) po migracji: czy każdy daje 200 albo 301 → 200.
// Użycie:
//   node scripts/check-old-urls.mjs snapshot        pobiera sitemapy starej strony → docs/seo/stare-adresy.txt
//   node scripts/check-old-urls.mjs local           offline: public/ + redirects z site.yaml (przed wdrożeniem)
//   node scripts/check-old-urls.mjs live [baza]     HTTP na żywo (domyślnie https://vendeck.com), po wdrożeniu
// Adresy: docs/seo/stare-adresy.txt (z sitemap) + opcjonalnie docs/seo/stare-adresy-gsc.txt
// (ręczny eksport z GSC → Strony; jeden adres na linię, # = komentarz).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ROOT, OUT, SRC, readYaml } from './lib/util.mjs';

const OLD_SITE = 'https://vendeck.com';
const AUTO = path.join(ROOT, 'docs/seo/stare-adresy.txt');
const MANUAL = path.join(ROOT, 'docs/seo/stare-adresy-gsc.txt');

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

async function snapshot() {
  const index = await (await fetch(`${OLD_SITE}/sitemap.xml`)).text();
  const urls = new Set();
  for (const sm of locs(index)) {
    if (!sm.endsWith('.xml')) { urls.add(sm); continue; }
    const r = await fetch(sm);
    if (!r.ok) { console.error(`! ${sm} → ${r.status}`); continue; }
    locs(await r.text()).forEach((u) => urls.add(u));
  }
  const list = [...urls].sort();
  await fs.writeFile(AUTO, `# Adresy starej strony (Hugo) z sitemap, stan ${new Date().toISOString().slice(0, 10)}\n${list.join('\n')}\n`);
  console.log(`Zapisano ${list.length} adresów → docs/seo/stare-adresy.txt`);
}

async function readUrls() {
  const set = new Set();
  for (const f of [AUTO, MANUAL]) {
    const txt = await fs.readFile(f, 'utf8').catch(() => '');
    for (const line of txt.split('\n')) {
      const l = line.trim();
      if (l && !l.startsWith('#')) set.add(new URL(l, OLD_SITE).pathname);
    }
  }
  if (!set.size) { console.error('Brak adresów — uruchom najpierw: snapshot'); process.exit(2); }
  return [...set].sort();
}

const exists = async (p) => {
  const file = path.join(OUT, decodeURIComponent(p));
  if (!file.startsWith(OUT)) return false;
  const target = p.endsWith('/') ? path.join(file, 'index.html') : file;
  return fs.stat(target).then((s) => s.isFile()).catch(() => false);
};

async function checkLocal(paths) {
  const { redirects = [] } = await readYaml(path.join(SRC, 'data/site.yaml'));
  const map = new Map(redirects.map((r) => [r.from, r.to]));
  return Promise.all(paths.map(async (p) => {
    if (await exists(p)) return { p, ok: true, info: '200' };
    const to = map.get(p);
    if (!to) return { p, ok: false, info: 'BRAK (404) — dodaj redirect w site.yaml' };
    return (await exists(to))
      ? { p, ok: true, info: `301 → ${to}` }
      : { p, ok: false, info: `301 → ${to}, ale cel nie istnieje` };
  }));
}

async function checkLive(paths, base) {
  const out = [];
  for (const p of paths) {
    let url = new URL(p, base).href, hops = [];
    for (let i = 0; i < 6; i++) {
      let r;
      try { r = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'vendeck-url-check' } }); }
      catch (e) { hops.push(`błąd: ${e.message}`); break; }
      if (r.status >= 300 && r.status < 400) {
        hops.push(String(r.status));
        url = new URL(r.headers.get('location'), url).href;
      } else { hops.push(String(r.status)); break; }
    }
    const final = hops.at(-1);
    const only301 = hops.slice(0, -1).every((s) => s === '301');
    const ok = final === '200' && only301 && hops.length <= 3;
    out.push({ p, ok, info: `${hops.join(' → ')}${hops.length > 1 ? ` → ${new URL(url).pathname}` : ''}${ok ? '' : ' ⚠'}` });
    await new Promise((r) => setTimeout(r, 100));
  }
  return out;
}

const [mode, arg] = process.argv.slice(2);
if (mode === 'snapshot') await snapshot();
else if (mode === 'local' || mode === 'live') {
  const paths = await readUrls();
  const res = mode === 'local' ? await checkLocal(paths) : await checkLive(paths, arg ?? OLD_SITE);
  for (const r of res) console.log(`${r.ok ? 'OK ' : 'BŁĄD'}  ${r.p}  ${r.info}`);
  const bad = res.filter((r) => !r.ok);
  console.log(`\n${res.length} adresów, ${res.length - bad.length} OK, ${bad.length} do poprawy`);
  process.exit(bad.length ? 1 : 0);
} else {
  console.log('Użycie: node scripts/check-old-urls.mjs snapshot | local | live [baza]');
  process.exit(2);
}
