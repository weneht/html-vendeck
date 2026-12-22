// Build strony: src/ -> public/
// Wymaga wcześniejszego `npm run images` i `npm run css` (robi to `npm run build`).
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import sharp from 'sharp';
import { ROOT, SRC, OUT, CACHE, esc, readYaml, write } from './lib/util.mjs';
import { loadLogo, galleryFragments, renderShortcodes, registerShortcodes } from './lib/components.mjs';
import { deckBody } from './lib/deckproduct.mjs';
import { loadCatalog, catalogPages, searchIndex, brandBody, modelBody, catalogBrands, boatSearch, catalogBanner, ownerSearch, notListed } from './lib/catalog.mjs';
import { leadForm } from './lib/leadform.mjs';
import { orderForm } from './lib/orderform.mjs';
import { sheetsForm } from './lib/sheetsform.mjs';
import { shipyardForm } from './lib/shipyardform.mjs';
import { contactForm } from './lib/contactform.mjs';
import { LAYOUTS, layoutCodes, JS_FLAG } from './lib/layout.mjs';
import { loadPages, skippedDrafts } from './lib/pages.mjs';
import { colors as C } from './lib/tokens.mjs';

const t0 = Date.now();
// Kolory w pliku logo SVG (eksport Affinity: style="fill:#xxxxxx;") — dopasowanie do tokenów
const fillRe = (hex) => new RegExp(`style="fill:${hex};"`, 'gi');
const hash = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 10);
const NM = path.join(ROOT, 'node_modules');
// Komentarze HTML (notatki robocze, numery claimów) nie trafiają na serwer
const stripComments = (html) => html.replace(/<!--[\s\S]*?-->[ \t]*\n?/g, '');

/* ---------- Dane ---------- */
const site = await readYaml(path.join(SRC, 'data/site.yaml'));
site.themeColor = C.navy;
site.backgroundColor = C.paper;
const i18n = await readYaml(path.join(SRC, 'data/i18n.yaml'));
const gallery = await readYaml(path.join(SRC, 'data/gallery.yaml'));
const colors = await readYaml(path.join(SRC, 'data/colors.yaml'));
const options = await readYaml(path.join(SRC, 'data/patterns.yaml'));
const products = await readYaml(path.join(SRC, 'data/products.yaml'));
const manifest = JSON.parse(await fs.readFile(path.join(CACHE, 'img/manifest.json'), 'utf8'));
// Katalog pokładów z API fabostore (scripts/catalog.mjs) i adres API dla przeglądarki (wyszukiwarka, formularz)
const catalog = await loadCatalog(Object.keys(site.languages));
const api = (process.env.VENDECK_API_URL ?? site.api).replace(/\/$/, '');
registerShortcodes({ catalogBrands, boatSearch, catalogBanner, ownerSearch, notListed, leadForm, orderForm, sheetsForm, shipyardForm, contactForm });
await loadLogo();

/* ---------- Czysty katalog wyjściowy ---------- */
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });

/* ---------- Assety z hashem w nazwie ---------- */
async function emit(srcFile, name, ext) {
  const buf = await fs.readFile(srcFile);
  const rel = `/assets/${name}.${hash(buf)}.${ext}`;
  await write(path.join(OUT, rel), buf);
  return rel;
}
const assets = {
  css: await emit(path.join(CACHE, 'main.css'), 'main', 'css'),
  app: await emit(path.join(SRC, 'js/app.js'), 'app', 'js'),
  alpine: await emit(path.join(NM, 'alpinejs/dist/cdn.min.js'), 'alpine', 'js'),
  focus: await emit(path.join(NM, '@alpinejs/focus/dist/cdn.min.js'), 'alpine-focus', 'js'),
  htmx: await emit(path.join(NM, 'htmx.org/dist/htmx.min.js'), 'htmx', 'js'),
  leaflet: await emit(path.join(NM, 'leaflet/dist/leaflet.js'), 'leaflet', 'js'),
  leafletCss: await emit(path.join(NM, 'leaflet/dist/leaflet.css'), 'leaflet', 'css'),
};
// Ikony pinezki Leaflet (komponent locationPicker)
const leafletIcons = {};
for (const [k, f] of [['icon', 'marker-icon'], ['icon2x', 'marker-icon-2x'], ['shadow', 'marker-shadow']])
  leafletIcons[k] = await emit(path.join(NM, `leaflet/dist/images/${f}.png`), `leaflet-${f}`, 'png');
for (const sub of ['latin', 'latin-ext'])
  await fs.cp(path.join(NM, `@fontsource-variable/inter-tight/files/inter-tight-${sub}-wght-normal.woff2`), path.join(OUT, `assets/fonts/inter-tight-${sub}.woff2`));

/* ---------- Obrazy, pliki statyczne ---------- */
await fs.cp(path.join(CACHE, 'img'), path.join(OUT, 'img'), { recursive: true, filter: (f) => !f.endsWith('manifest.json') });
await fs.cp(path.join(SRC, 'static'), OUT, { recursive: true });
// Mapy kolorów pokładów (podmiana koloru w przeglądarce) — kopia bez zmian, hash treści w nazwie
const colorMaps = {};
for (const [url, file] of Object.entries(catalog.maps ?? {})) {
  const buf = await fs.readFile(path.join(CACHE, 'catalog/maps', file));
  const { width, height } = await sharp(buf).metadata();
  const src = `/img/catalog-maps/${hash(buf)}${path.extname(file)}`;
  await write(path.join(OUT, src), buf);
  colorMaps[url] = { src, width, height };
}

/* ---------- Strony ---------- */
const pages = await loadPages(site);
pages.push(...catalogPages(catalog, pages));

const byKey = (key, lang) => pages.find((p) => p.data.key === key && p.lang === lang);
// Menu: podmenu bez istniejących stron (np. szkice pomijane w produkcji) znika; bez dzieci pozycja jest zwykłym linkiem
for (const [lang, items] of Object.entries(site.menu)) {
  for (const item of items) {
    if (!item.children) continue;
    item.children = item.children.filter((c) => byKey(c.key, lang));
    if (!item.children.length) delete item.children;
  }
}
const translations = (page) => (page.data.noindex ? [page] : pages.filter((p) => p.data.key === page.data.key));
const faqItems = (lang) => pages.filter((p) => p.isFaqItem && p.lang === lang).sort((a, b) => (a.data.weight ?? 50) - (b.data.weight ?? 50));

/* ---------- Obrazy Open Graph 1200×630 (z hero strony + tytuł) ---------- */
const OG_DIR = path.join(CACHE, 'og');
await fs.mkdir(OG_DIR, { recursive: true });
const logoPng = await sharp(Buffer.from((await fs.readFile(path.join(SRC, 'images/brand/logo.svg'), 'utf8'))
  .replace(fillRe(C.navy), `fill="${C.white}"`).replace(fillRe(C.brand), `fill="${C.brand}"`)))
  .resize({ width: 520 }).png().toBuffer();

function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(/\s+/)) {
    if ((lines.at(-1) + ' ' + w).trim().length > max) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + w).trim();
  }
  return lines.slice(0, 3);
}
async function ogImage(page) {
  const title = page.data.ogTitle ?? page.data.title;
  const key = hash(Buffer.from(page.data.hero + '|' + title + '|v2'));
  const name = `${page.lang}-${page.data.key.replace(/[^a-z0-9-]+/gi, '-')}-${key}.jpg`;
  const cached = path.join(OG_DIR, name);
  try { await fs.access(cached); } catch {
    const src = path.join(SRC, 'images', page.data.hero);
    const lines = wrap(title, 22);
    const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.navy}" stop-opacity=".55"/><stop offset="1" stop-color="${C.navy}" stop-opacity=".9"/></linearGradient></defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      ${lines.map((l, i) => `<text x="70" y="${630 - 80 - (lines.length - 1 - i) * 78}" font-family="Inter Tight, Helvetica Neue, Arial, sans-serif" font-size="72" font-weight="500" letter-spacing="-2" fill="${C.white}">${esc(l)}</text>`).join('')}
    </svg>`;
    await sharp(src).rotate().resize(1200, 630, { fit: 'cover' })
      .composite([{ input: Buffer.from(svg) }, { input: logoPng, top: 50, left: 30 }])
      .jpeg({ quality: 82, mozjpeg: true }).toFile(cached);
  }
  await fs.cp(cached, path.join(OUT, 'og', name));
  return `/og/${name}`;
}

/* ---------- Renderowanie ---------- */
function makeCtx(page) {
  return {
    site, lang: page.lang, t: i18n[page.lang], page, pages, manifest, gallery, colors, options, products, assets,
    byKey, translations, faqItems, layoutCodes, catalog, colorMaps, api, leafletIcons,
  };
}

function renderBody(page) {
  const ctx = makeCtx(page);
  let html = renderShortcodes(ctx, page.body);
  if (page.md) html = marked.parse(html);
  return html;
}

// 1. odpowiedzi FAQ (potrzebne w liście FAQ i w JSON-LD)
for (const p of pages.filter((p) => p.isFaqItem)) p.html = renderBody(p);

// 2. wszystkie strony
for (const page of pages) {
  const ctx = makeCtx(page);
  ctx.ogImage = await ogImage(page);
  let body = page.catalog ? { brand: brandBody, model: modelBody, deck: deckBody }[page.catalog.kind](ctx) : (page.html ?? renderBody(page));
  if (page.isFaqItem) {
    body = `<div class="grid gap-16 lg:grid-cols-12">
  <article class="content faq-answer lg:col-span-7">${body}</article>
  <aside class="lg:col-span-4 lg:col-start-9"><p class="eyebrow">FAQ</p><p class="subhead mt-4">${i18n[page.lang].faqOthers}</p>${renderShortcodes(ctx, '{{ faqOthers }}')}</aside>
</div>`;
  }
  const layout = LAYOUTS[page.data.layout];
  if (!layout) throw new Error(`Nieznany layout "${page.data.layout}" w ${page.file}`);
  const out = page.url.endsWith('.html') ? page.url : page.url + 'index.html';
  await write(path.join(OUT, out), stripComments(layout(ctx, body)));
}

/* ---------- Fragmenty galerii (htmx) ---------- */
for (const lang of Object.keys(site.languages)) {
  const ctx = makeCtx(byKey('gallery', lang));
  for (const [url, html] of Object.entries(galleryFragments(ctx))) await write(path.join(OUT, url), stripComments(html));
}

/* ---------- Katalog: indeks wyszukiwarki (zbudowane strony modeli; wyszukiwarka nie woła API) ---------- */
for (const lang of Object.keys(site.languages))
  await write(path.join(OUT, `_frag/catalog/${lang}.json`), JSON.stringify(searchIndex(catalog, pages, lang, manifest)));

/* ---------- Ikony PWA i favicon ---------- */
const iconSrc = path.join(SRC, 'images/brand/icon.png');
const ICON_DIR = path.join(OUT, 'icons');
await fs.mkdir(ICON_DIR, { recursive: true });
const white = C.white;
for (const s of [192, 512]) await sharp(iconSrc).resize(s, s).flatten({ background: white }).png().toFile(path.join(ICON_DIR, `icon-${s}.png`));
await sharp(iconSrc).resize(360, 360).flatten({ background: white }).extend({ top: 76, bottom: 76, left: 76, right: 76, background: white }).png().toFile(path.join(ICON_DIR, 'maskable-512.png'));
await sharp(iconSrc).resize(180, 180).flatten({ background: white }).png().toFile(path.join(ICON_DIR, 'apple-touch-icon.png'));
await sharp(iconSrc).resize(32, 32).png().toFile(path.join(ICON_DIR, 'favicon-32.png'));
const markPaths = (await fs.readFile(path.join(SRC, 'images/brand/logo.svg'), 'utf8')).match(/<g><g>([\s\S]*?)<\/g>/)[1];
await write(path.join(OUT, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 27 60 56"><style>@media (prefers-color-scheme:dark){.n{fill:${C.white}}}</style>${markPaths.replace(fillRe(C.navy), `class="n" fill="${C.navy}"`).replace(fillRe(C.brand), `fill="${C.brand}"`)}</svg>`);
await fs.cp(path.join(ICON_DIR, 'favicon-32.png'), path.join(OUT, 'favicon.ico')); // PNG w .ico — wspierane przez przeglądarki

/* ---------- Manifesty PWA ---------- */
for (const [lang, L] of Object.entries(site.languages)) {
  const home = byKey('home', lang);
  const short = (key) => { const p = byKey(key, lang); return { name: p.data.title, url: p.url }; };
  await write(path.join(OUT, L.prefix, 'manifest.webmanifest'), JSON.stringify({
    id: `${L.prefix}/`,
    name: L.siteTitle,
    short_name: 'VENDECK',
    description: home.data.description,
    lang,
    dir: 'ltr',
    start_url: `${L.prefix}/?source=pwa`,
    scope: '/',
    display: 'standalone',
    background_color: site.backgroundColor,
    theme_color: site.themeColor,
    categories: ['shopping', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [short('gallery'), short('colors'), short('contact')],
  }, null, 2));
}

/* ---------- Service worker ---------- */
const indexable = pages.filter((p) => !p.data.noindex);
const precache = [
  ...Object.values(assets),
  '/assets/fonts/inter-tight-latin.woff2', '/assets/fonts/inter-tight-latin-ext.woff2',
  '/offline.html', '/', '/en/', '/favicon.svg', '/icons/icon-192.png',
];
const version = hash(Buffer.from(JSON.stringify(assets) + indexable.map((p) => p.url + p.mtime.getTime()).join()));
const sw = (await fs.readFile(path.join(SRC, 'js/sw.js'), 'utf8'))
  .replace('__VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify(precache));
await write(path.join(OUT, 'sw.js'), sw);

/* ---------- sitemap.xml + robots.txt ---------- */
const base = site.baseURL;
const sm = indexable.map((p) => {
  const alts = translations(p);
  const links = alts.length > 1 ? alts.map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${base}${a.url}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${base}${(alts.find((a) => a.lang === 'pl') ?? alts[0]).url}"/>` : '';
  const imgs = p.data.key === 'gallery'
    ? gallery.items.map((g) => `<image:image><image:loc>${base}/img/${manifest[g.src].fallback}</image:loc></image:image>`).join('')
    : p.data.layout === 'home' ? `<image:image><image:loc>${base}/img/${manifest[p.data.hero].fallback}</image:loc></image:image>` : '';
  return `<url><loc>${base}${p.url}</loc><lastmod>${p.mtime.toISOString().slice(0, 10)}</lastmod>${links}${imgs}</url>`;
}).join('\n');
await write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sm}
</urlset>`);
await write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /_frag/\n\nSitemap: ${base}/sitemap.xml\n`);

/* ---------- .htaccess (Apache, kei.pl) ---------- */
// CSP: skrypty tylko z domeny + hash flagi .js; 'unsafe-eval' wymaga Alpine (wyrażenia w atrybutach),
// style inline — atrybuty style="--d:…" i style wstrzykiwane przez htmx/Leaflet.
// API: wyszukiwarka/formularz (connect), miniatury w wyszukiwarce (img). Kafelki mapy: OSM (MAP_TILE_URL w fabostore).
const apiOrigin = new URL(api).origin;
const jsFlagHash = createHash('sha256').update(JS_FLAG).digest('base64');
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-eval' 'sha256-${jsFlagHash}'`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${apiOrigin} https://tile.openstreetmap.org https://*.tile.openstreetmap.org`,
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${apiOrigin}`,
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');
const htaccess = (await fs.readFile(path.join(SRC, 'htaccess.conf'), 'utf8'))
  .replace('# __CSP__', `Header always set Content-Security-Policy "${csp}"`)
  .replace('# __REDIRECTS__', site.redirects.map((r) => `RewriteRule ^${r.from.replace(/^\//, '').replace(/\./g, '\\.')}?$ ${r.to} [R=301,L]`).join('\n'));
await write(path.join(OUT, '.htaccess'), htaccess);

if (!catalog.fetchedAt) console.warn('\x1b[33mBuild: katalog pokładów pusty (API było niedostępne przy `npm run catalog`).\x1b[0m');
if (skippedDrafts.length) console.warn(`\x1b[33mBuild: pominięto ${skippedDrafts.length} stron ze statusem draft (nie trafią na produkcję): ${[...new Set(skippedDrafts.map((d) => d.key))].join(', ')}\x1b[0m`);
console.log(`Build: ${pages.length} stron, ${((Date.now() - t0) / 1000).toFixed(1)} s → public/`);
