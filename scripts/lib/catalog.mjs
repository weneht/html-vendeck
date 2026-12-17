// Katalog pokładów (z publicznego API fabostore, pobrany przez scripts/catalog.mjs):
// wirtualne strony marek i modeli łodzi, treść tych stron, wyszukiwarka i lista marek (shortcody).
// Teksty: z szablonów fabostore po przeglądzie marki (2026-12-04); grafiki — raster z deformacją z fabo
// (norma deck-drawing-protection), na stronie z notką „Wizualizacja poglądowa”.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { CACHE, esc } from './util.mjs';
import { icon, picture } from './components.mjs';

export const T = {
  pl: {
    brands: 'Marki łodzi',
    empty: 'Katalog jest jeszcze pusty.',
    decksFor: 'Pokłady do tej łodzi',
    deckBrand: 'Marka pokładu',
    all: 'Wszystkie',
    colour: 'Kolor',
    topColour: 'kolor wierzchni',
    bottomColour: 'kolor spodni',
    pattern: 'Wzór',
    style: 'Styl',
    variants: 'Warianty pokładu',
    patternVisual: 'Grafika wzoru',
    realization: (name, n) => `${name} — realizacja ${n}`,
    realizationN: (n) => `Zdjęcie realizacji ${n}`,
    illustrative: 'Wizualizacja poglądowa',
    otherMaterial: 'Ten pokład wykonamy też z innego materiału:',
    askQuote: 'zapytaj o wycenę.',
    scan: 'Zamów skanowanie',
    quote: 'Zapytaj o wycenę',
    decks: (n) => `${n} ${plural(n, 'projekt pokładu', 'projekty pokładu', 'projektów pokładu')}`,
    models: (n) => `${n} ${plural(n, 'model', 'modele', 'modeli')}`,
    brandSeo: (b) => `Pokłady z pianki do łodzi ${b} | VENDECK`,
    brandDesc: (b, models) => `Pokłady z pianki VENDECK do łodzi ${b}: ${models}. Wybierz model i zobacz wzory i kolory.`,
    brandLead: 'Wybierz model łodzi i zobacz dostępne pokłady.',
    modelSeo: (m) => `Pokład z pianki do ${m} — wzory i kolory | VENDECK`,
    modelDesc: (m) => `Pokład z pianki VENDECK do łodzi ${m} — gotowy projekt na wymiar, wybierz wzór i kolor. Zamów skanowanie albo zapytaj o wycenę.`,
    modelLead: 'Projekt pokładu gotowy — wybierz wzór i kolor.',
    notListed: 'Nie ma Twojej łodzi w katalogu?',
    notListedText: 'Zamów skanowanie — przygotujemy pokład na wymiar.',
    searchLabel: 'Marka lub model łodzi',
    searchPlaceholder: 'Marka lub model łodzi, np. Bayliner 742',
    search: 'Szukaj',
    tooShort: (n) => `Wpisz co najmniej ${n} znaki.`,
    notFound: (q) => `Nie znaleźliśmy „${q}”.`,
    searchError: 'Wyszukiwarka chwilowo nie działa. Napisz lub zadzwoń: {phone} — sprawdzimy Twój model.',
    results: (n) => `${n} ${plural(n, 'wynik', 'wyniki', 'wyników')}`,
    // Formy liczebnikowe dla JS: [1, 2–4, 5+]
    forms: { results: ['%n wynik', '%n wyniki', '%n wyników'], decks: ['%n projekt pokładu', '%n projekty pokładu', '%n projektów pokładu'] },
  },
  en: {
    brands: 'Boat brands',
    empty: 'The catalogue is empty for now.',
    decksFor: 'Decks for this boat',
    deckBrand: 'Deck brand',
    all: 'All',
    colour: 'Colour',
    topColour: 'top colour',
    bottomColour: 'bottom colour',
    pattern: 'Pattern',
    style: 'Milling style',
    variants: 'Deck variants',
    patternVisual: 'Pattern visual',
    realization: (name, n) => `${name} — completed project ${n}`,
    realizationN: (n) => `Completed project photo ${n}`,
    illustrative: 'Illustrative visualisation',
    otherMaterial: 'We can also make this deck from another material:',
    askQuote: 'ask for a quote.',
    scan: 'Order a scan',
    quote: 'Ask for a quote',
    decks: (n) => `${n} deck ${n === 1 ? 'design' : 'designs'}`,
    models: (n) => `${n} ${n === 1 ? 'model' : 'models'}`,
    brandSeo: (b) => `Foam decking for ${b} boats | VENDECK`,
    brandDesc: (b, models) => `VENDECK foam decks for ${b} boats: ${models}. Choose a model to see patterns and colours.`,
    brandLead: 'Choose your boat model to see the available decks.',
    modelSeo: (m) => `Foam deck for ${m} — patterns and colours | VENDECK`,
    modelDesc: (m) => `VENDECK foam decking for the ${m} — a ready, custom-fit design for your boat, choose the pattern and colour. Ask for a quote.`,
    modelLead: 'Deck design ready — choose a pattern and colour.',
    notListed: "Can't find your boat in the catalogue?",
    notListedText: "Send us CAD drawings (.dxf, .dwg) or film templates — we'll design your deck to size, cut it and ship it for DIY installation.",
    searchLabel: 'Boat brand or model',
    searchPlaceholder: 'Boat brand or model, e.g. Bayliner 742',
    search: 'Search',
    tooShort: (n) => `Type at least ${n} characters.`,
    notFound: (q) => `We couldn't find “${q}”.`,
    searchError: "Search is temporarily unavailable. Email or call us on {phone} — we'll check your boat model.",
    results: (n) => `${n} ${n === 1 ? 'result' : 'results'}`,
    forms: { results: ['%n result', '%n results', '%n results'], decks: ['%n deck design', '%n deck designs', '%n deck designs'] },
  },
  de: {
    brands: 'Bootsmarken',
    empty: 'Der Katalog ist noch leer.',
    decksFor: 'Decks für dieses Boot',
    deckBrand: 'Deckmarke',
    all: 'Alle',
    colour: 'Farbe',
    topColour: 'Deckfarbe',
    bottomColour: 'Unterfarbe',
    pattern: 'Muster',
    style: 'Frässtil',
    variants: 'Deckvarianten',
    patternVisual: 'Mustergrafik',
    realization: (name, n) => `${name} — Referenz ${n}`,
    realizationN: (n) => `Referenzfoto ${n}`,
    illustrative: 'Beispielvisualisierung',
    otherMaterial: 'Dieses Deck fertigen wir auch aus einem anderen Material:',
    askQuote: 'fragen Sie ein Angebot an.',
    scan: 'Scan bestellen',
    quote: 'Angebot anfragen',
    decks: (n) => `${n} ${n === 1 ? 'Deckentwurf' : 'Deckentwürfe'}`,
    models: (n) => `${n} ${n === 1 ? 'Modell' : 'Modelle'}`,
    brandSeo: (b) => `Schaumstoffdeck für Boote von ${b} | VENDECK`,
    brandDesc: (b, models) => `VENDECK-Schaumstoffdecks für Boote von ${b}: ${models}. Wählen Sie ein Modell und sehen Sie Muster und Farben.`,
    brandLead: 'Wählen Sie Ihr Bootsmodell und sehen Sie die verfügbaren Decks.',
    modelSeo: (m) => `Schaumstoffdeck für ${m} — Muster und Farben | VENDECK`,
    modelDesc: (m) => `VENDECK-Schaumstoffdeck für ${m} — fertiger Entwurf nach Maß, wählen Sie Muster und Farbe. Fragen Sie ein Angebot an.`,
    modelLead: 'Der Deckentwurf ist fertig — wählen Sie Muster und Farbe.',
    notListed: 'Ihr Boot ist nicht im Katalog?',
    notListedText: 'Senden Sie uns CAD-Zeichnungen (.dxf, .dwg) oder Folienschablonen — wir entwerfen Ihr Deck nach Maß, fräsen es und versenden es zur Selbstmontage.',
    searchLabel: 'Bootsmarke oder -modell',
    searchPlaceholder: 'Bootsmarke oder -modell, z. B. Bayliner 742',
    search: 'Suchen',
    tooShort: (n) => `Geben Sie mindestens ${n} Zeichen ein.`,
    notFound: (q) => `Wir haben „${q}“ nicht gefunden.`,
    searchError: 'Die Suche ist vorübergehend nicht verfügbar. Schreiben Sie uns oder rufen Sie an: {phone} — wir prüfen Ihr Bootsmodell.',
    results: (n) => `${n} ${n === 1 ? 'Ergebnis' : 'Ergebnisse'}`,
    forms: { results: ['%n Ergebnis', '%n Ergebnisse', '%n Ergebnisse'], decks: ['%n Deckentwurf', '%n Deckentwürfe', '%n Deckentwürfe'] },
  },
  cs: {
    brands: 'Značky lodí',
    empty: 'Katalog je zatím prázdný.',
    decksFor: 'Paluby pro tuto loď',
    deckBrand: 'Značka paluby',
    all: 'Vše',
    colour: 'Barva',
    topColour: 'vrchní barva',
    bottomColour: 'spodní barva',
    pattern: 'Vzor',
    style: 'Styl frézování',
    variants: 'Varianty paluby',
    patternVisual: 'Grafika vzoru',
    realization: (name, n) => `${name} — realizace ${n}`,
    realizationN: (n) => `Fotografie realizace ${n}`,
    illustrative: 'Ilustrativní vizualizace',
    otherMaterial: 'Tuto palubu vyrobíme i z jiného materiálu:',
    askQuote: 'poptejte cenu.',
    scan: 'Objednat skenování',
    quote: 'Poptat cenu',
    decks: (n) => `${n} ${pluralCs(n, 'návrh paluby', 'návrhy paluby', 'návrhů paluby')}`,
    models: (n) => `${n} ${pluralCs(n, 'model', 'modely', 'modelů')}`,
    brandSeo: (b) => `Pěnová paluba pro lodě ${b} | VENDECK`,
    brandDesc: (b, models) => `Pěnové paluby VENDECK pro lodě ${b}: ${models}. Vyberte model a prohlédněte si vzory a barvy.`,
    brandLead: 'Vyberte model lodi a prohlédněte si dostupné paluby.',
    modelSeo: (m) => `Pěnová paluba pro ${m} — vzory a barvy | VENDECK`,
    modelDesc: (m) => `Pěnová paluba VENDECK pro loď ${m} — hotový návrh na míru, vyberte vzor a barvu. Poptejte cenu.`,
    modelLead: 'Návrh paluby je hotový — vyberte vzor a barvu.',
    notListed: 'Vaše loď v katalogu není?',
    notListedText: 'Pošlete nám výkresy CAD (.dxf, .dwg) nebo šablony z fólie — navrhneme palubu na míru, vyfrézujeme ji a pošleme k vlastní montáži.',
    searchLabel: 'Značka nebo model lodi',
    searchPlaceholder: 'Značka nebo model lodi, např. Bayliner 742',
    search: 'Hledat',
    tooShort: (n) => `Zadejte alespoň ${n} znaky.`,
    notFound: (q) => `„${q}“ jsme nenašli.`,
    searchError: 'Vyhledávání je dočasně nedostupné. Napište nebo zavolejte: {phone} — váš model ověříme.',
    results: (n) => `${n} ${pluralCs(n, 'výsledek', 'výsledky', 'výsledků')}`,
    forms: { results: ['%n výsledek', '%n výsledky', '%n výsledků'], decks: ['%n návrh paluby', '%n návrhy paluby', '%n návrhů paluby'] },
  },
};

/** Czeska odmiana: 1 výsledek, 2–4 výsledky, 0 i 5+ výsledků (22 → výsledků) */
export const pluralCs = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

/** Polska odmiana: 1 projekt, 2–4 projekty, 5+ projektów (12–14 → projektów) */
export function plural(n, one, few, many) {
  if (n === 1) return one;
  const d = n % 10, t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
}

// Hero stron katalogu: zdjęcie realizacji (render pokładu nie nadaje się na tło)
const HERO = 'gallery/vendeck-017.jpg';

export async function loadCatalog(langs = []) {
  const file = path.join(CACHE, 'catalog/catalog.json');
  try {
    const data = JSON.parse(await fs.readFile(file, 'utf8'));
    // Język dodany po ostatnim pobraniu katalogu → pusty katalog (deploy i tak wymaga świeżego, CATALOG_REQUIRED=1)
    for (const l of langs) data.langs[l] ??= { brands: [], materials: [] };
    return { ...data, mtime: (await fs.stat(file)).mtime };
  } catch {
    throw new Error('Brak katalogu (.cache/catalog/catalog.json) — uruchom `npm run catalog` (robi to `npm run build`).');
  }
}

const brandKey = (brand) => `catalog:${brand.slug}`;
const modelKey = (brand, model) => `catalog:${brand.slug}/${model.slug}`;
export const modelTitle = (brand, model) => `${brand.name} ${model.name}`;

/** Tytuł pokładu: marka + model + nazwa pokładu, bez dublowania („COBALT R6” + „R6 Elementy (1-19)” → „COBALT R6 Elementy (1-19)”) */
export function deckTitle(brand, model, deck) {
  if (deck.name.startsWith(`${brand.name} `)) return deck.name;
  if (deck.name === model.name) return modelTitle(brand, model);
  if (deck.name.startsWith(`${model.name} `)) return `${brand.name} ${deck.name}`;
  return `${modelTitle(brand, model)} ${deck.name}`;
}

/** Przyciski w hero strony modelu: skanowanie (gdy dostępne) i wycena */
function modelActions(ctx, model) {
  const t = T[ctx.lang];
  const kind = scanOrQuote(ctx);
  return `${kind === 'scan' ? `<a href="${leadUrl(ctx, 'scan', { model: model.id })}" class="btn-brand">${esc(t.scan)} ${icon('arrow-right', 'size-4')}</a>` : ''}
      <a href="${leadUrl(ctx, 'quote', { model: model.id })}" class="${kind === 'scan' ? 'btn-light' : 'btn-brand'}">${esc(t.quote)}</a>`;
}

/** Wirtualne strony marek i modeli. Adresy pod stroną o kluczu "catalog" (np. /katalog/, /en/catalogue/). */
export function catalogPages(catalog, pages) {
  const out = [];
  for (const [lang, data] of Object.entries(catalog.langs)) {
    const root = pages.find((p) => p.data.key === 'catalog' && p.lang === lang);
    if (!root) throw new Error(`Brak strony katalogu (key: catalog) w języku ${lang}`);
    const t = T[lang];
    const base = { lang, md: false, isHome: false, isFaqItem: false, mtime: catalog.mtime, file: '(katalog z API)' };
    for (const brand of data.brands) {
      out.push({
        ...base, url: `${root.url}${brand.slug}/`, slug: brand.slug, catalog: { kind: 'brand', brand },
        data: {
          key: brandKey(brand), layout: 'page', hero: HERO, parent: 'catalog',
          title: brand.name, seoTitle: t.brandSeo(brand.name), lead: t.brandLead, crumbsBottom: true,
          description: t.brandDesc(brand.name, brand.models.map((m) => m.name).join(', ')),
        },
      });
      for (const model of brand.models) {
        const title = modelTitle(brand, model);
        out.push({
          ...base, url: `${root.url}${brand.slug}/${model.slug}/`, slug: model.slug, catalog: { kind: 'model', brand, model },
          data: {
            key: modelKey(brand, model), layout: 'page', hero: HERO, parent: brandKey(brand),
            title, seoTitle: t.modelSeo(title), description: t.modelDesc(title), lead: t.modelLead, crumbsBottom: true,
            heroActions: (ctx) => modelActions(ctx, model),
          },
        });
      }
    }
  }
  return out;
}

/** Tekst do wyszukiwania: małe litery bez znaków diakrytycznych (to samo robi `searchNorm` w app.js) */
export const searchNorm = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/gi, 'l').toLowerCase();

/** Indeks wyszukiwarki (public/_frag/catalog/<lang>.json): jeden wpis na zbudowaną stronę modelu.
 *  Wyszukiwarka działa tylko na nim — strona po wdrożeniu nie pyta fabostore o nic. */
export function searchIndex(catalog, pages, lang, manifest) {
  const root = pages.find((p) => p.data.key === 'catalog' && p.lang === lang);
  const entries = [];
  for (const brand of catalog.langs[lang].brands)
    for (const model of brand.models) {
      const key = catalog.images[model.thumbnail];
      const webp = key && manifest[key]?.webp;
      const small = webp ? (webp.find(([, w]) => w >= 160) ?? webp.at(-1)) : null;
      entries.push({
        id: model.id, brand: brand.name, name: model.name, years: model.years, decks: model.decks.length,
        thumb: small ? `/img/${small[0]}` : null,
        url: `${root.url}${brand.slug}/${model.slug}/`,
        q: searchNorm([brand.name, model.name, ...model.decks.map((d) => d.name)].join(' ')),
      });
    }
  return entries;
}

/* ---------- Grafiki ---------- */
/** Lokalny klucz obrazu (manifest potoku obrazów) dla adresu grafiki z API */
const imgKey = (ctx, url) => (url && ctx.catalog.images[url] && ctx.manifest[ctx.catalog.images[url]] ? ctx.catalog.images[url] : null);

/** Proporcje grafiki z manifestu (szerokość / wysokość); null, gdy brak obrazu */
function imgRatio(ctx, url) {
  const key = imgKey(ctx, url);
  const m = key && ctx.manifest[key];
  return m?.width && m?.height ? m.width / m.height : null;
}
/** Wąska, wysoka grafika (np. pokład z rufą i dziobem w jednym pasie) — dostaje wyższe pole zamiast kwadratu */
const isTall = (ratio) => ratio !== null && ratio < 0.8;

function deckImage(ctx, url, { alt, cls = '', sizes, note = true }) {
  const key = imgKey(ctx, url);
  if (!key) return `<span class="${cls} flex items-center justify-center text-muted">${icon('file', 'size-8 opacity-40')}</span>`;
  const t = T[ctx.lang];
  return `<span class="${cls}">${picture(ctx, key, { alt, cls: 'block size-full', img: 'size-full object-contain', sizes })}${note ? `<span class="pointer-events-none absolute bottom-2 right-3 text-xs text-muted">${esc(t.illustrative)}</span>` : ''}</span>`;
}

/* ---------- Linki do formularza ---------- */
export function leadUrl(ctx, kind, params = {}) {
  const page = ctx.byKey(kind, ctx.lang);
  if (!page) return null;
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString();
  return page.url + (q ? `?${q}` : '');
}
/** Skanowanie tylko w PL (claim C008); w innych językach — wycena */
export const scanOrQuote = (ctx) => (ctx.byKey('scan', ctx.lang) ? 'scan' : 'quote');

/* ---------- Karty modeli ---------- */
function modelCard(ctx, brand, model, url) {
  const t = T[ctx.lang];
  return `<a href="${url}" class="group card-hover flex flex-col overflow-hidden rounded-lg bg-white" data-reveal>
  <span class="flex flex-1 flex-col p-6">
    <span class="eyebrow">${esc(brand.name)}${model.years ? ` · ${esc(model.years)}` : ''}</span>
    <span class="mt-3 flex items-center justify-between text-2xl font-medium tracking-tight">${esc(model.name)} ${icon('arrow-right', 'size-5 transition group-hover:translate-x-1')}</span>
    <span class="mt-2 text-base text-navy/70">${esc(t.decks(model.decks_count))}${model.deck_brands.length ? ` · ${esc(model.deck_brands.join(', '))}` : ''}</span>
  </span>
</a>`;
}

function notListed(ctx) {
  const t = T[ctx.lang];
  const kind = scanOrQuote(ctx);
  return `<div class="mt-20 flex flex-col gap-8 border-t border-line pt-12 md:flex-row md:items-center md:justify-between" data-reveal>
  <div class="max-w-xl"><p class="subhead">${esc(t.notListed)}</p><p class="mt-4 lead-text">${esc(t.notListedText)}</p></div>
  <a href="${leadUrl(ctx, kind)}" class="btn-dark shrink-0">${esc(kind === 'scan' ? t.scan : t.quote)} ${icon('arrow-right', 'size-4')}</a>
</div>`;
}

/* ---------- Treść stron ---------- */
export function brandBody(ctx) {
  const { brand } = ctx.page.catalog;
  const cards = brand.models.map((m) => modelCard(ctx, brand, m, `${ctx.page.url}${m.slug}/`)).join('\n');
  return `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${cards}</div>${notListed(ctx)}`;
}

function swatch(hex, title) {
  // Kolor pianki z katalogu (dane z fabo, nie wartość ad hoc)
  return hex ? `<span class="inline-block size-4 rounded-full border border-navy/15" style="background:${esc(hex)}" title="${esc(title)}"></span>` : '';
}

function deckCard(ctx, deck, model, brand) {
  const t = T[ctx.lang];
  const kind = scanOrQuote(ctx);
  const variants = deck.variants;
  const shown = (i) => (i ? ` x-show="photo === null && variant === ${i}" x-cloak` : ' x-show="photo === null && variant === 0"');
  const images = variants.map((v, i) => `<div class="absolute inset-0"${shown(i)}>${deckImage(ctx, v.image, { alt: `${deck.name} — ${v.label}`, cls: 'relative block size-full p-4', sizes: '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw' })}</div>`).join('');
  const photos = deck.realization_images.map((url, i) => `<div class="absolute inset-0" x-show="photo === ${i}" x-cloak>${deckImage(ctx, url, { alt: t.realization(deck.name, i + 1), cls: 'relative block size-full', sizes: '(min-width:1024px) 33vw, 100vw', note: false })}</div>`).join('');
  const dots = deck.realization_images.length
    ? `<div class="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2">
        <button type="button" class="size-2.5 rounded-full border border-navy/40" :class="photo === null ? 'bg-navy' : 'bg-white'" @click="photo = null" aria-label="${esc(t.patternVisual)}"></button>
        ${deck.realization_images.map((_, i) => `<button type="button" class="size-2.5 rounded-full border border-navy/40" :class="photo === ${i} ? 'bg-navy' : 'bg-white'" @click="photo = ${i}" aria-label="${esc(t.realizationN(i + 1))}"></button>`).join('')}
      </div>`
    : '';
  const details = variants.map((v, i) => `<dl class="mt-4 space-y-2 text-base"${i ? ` x-show="variant === ${i}" x-cloak` : ' x-show="variant === 0"'}>
      ${v.colors_label ? `<div class="flex items-center gap-2"><dt class="text-muted">${esc(t.colour)}:</dt><dd class="flex items-center gap-2"><span class="flex gap-1">${swatch(v.top_color?.hex, t.topColour)}${swatch(v.bottom_color?.hex, t.bottomColour)}</span>${esc(v.colors_label)}</dd></div>` : ''}
      ${v.pattern ? `<div class="flex gap-2"><dt class="text-muted">${esc(t.pattern)}:</dt><dd>${esc(v.pattern)}</dd></div>` : ''}
      ${v.style ? `<div class="flex gap-2"><dt class="text-muted">${esc(t.style)}:</dt><dd>${esc(v.style)}</dd></div>` : ''}
    </dl>`).join('');
  const picker = variants.length > 1
    ? `<div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="${esc(t.variants)}">${variants.map((v, i) => `<button type="button" class="flex items-center gap-1 rounded-sm border p-1.5 transition" :class="variant === ${i} ? 'border-navy' : 'border-line hover:border-navy/40'" :aria-pressed="variant === ${i}" @click="variant = ${i}; photo = null" title="${esc(v.label)}" aria-label="${esc(v.label)}">${swatch(v.top_color?.hex, t.topColour)}${swatch(v.bottom_color?.hex, t.bottomColour)}${v.pattern ? `<span class="px-1 text-xs">${esc(v.pattern)}</span>` : ''}</button>`).join('')}</div>`
    : '';
  const title = deckTitle(brand, model, deck);
  const labels = variants.map((v, i) => `<p class="eyebrow"${i ? ` x-show="variant === ${i}" x-cloak` : ' x-show="variant === 0"'}>${esc(v.deck_brand_label)}</p>`).join('');
  return `<article class="flex flex-col overflow-hidden rounded-lg bg-white" data-reveal
  x-show="filter === '' || ${esc(JSON.stringify(deck.deck_brands))}.includes(filter)" x-data="{ variant: 0, photo: null }">
  <div class="relative ${variants.some((v) => isTall(imgRatio(ctx, v.image))) ? 'aspect-[3/4]' : 'aspect-square'} w-full bg-paper">${images}${photos}${dots}</div>
  <div class="flex flex-1 flex-col p-6">
    ${labels}
    <h3 class="mt-1 text-2xl font-medium tracking-tight">${esc(title)}</h3>
    ${details}
    ${picker}
    ${deck.description ? `<p class="mt-4 text-base text-muted">${esc(deck.description).replace(/\n/g, '<br>')}</p>` : ''}
    <div class="mt-auto pt-6"><a href="${leadUrl(ctx, kind, { model: model.id, deck: deck.id })}" class="btn-dark w-full">${esc(kind === 'scan' ? t.scan : t.quote)}</a></div>
  </div>
</article>`;
}

export function modelBody(ctx) {
  const { brand, model } = ctx.page.catalog;
  const t = T[ctx.lang];
  const deckBrands = [...new Set(model.decks.flatMap((d) => d.deck_brands))].sort();
  const filter = deckBrands.length > 1
    ? `<div class="mt-10 flex flex-wrap gap-3" role="group" aria-label="${esc(t.deckBrand)}">
        <button type="button" class="rounded-full px-5 py-2.5 text-base transition" :class="filter === '' ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/5'" :aria-pressed="filter === ''" @click="filter = ''">${esc(t.all)}</button>
        ${deckBrands.map((b) => `<button type="button" class="rounded-full px-5 py-2.5 text-base transition" :class="filter === ${esc(JSON.stringify(b))} ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/5'" :aria-pressed="filter === ${esc(JSON.stringify(b))}" @click="filter = ${esc(JSON.stringify(b))}">${esc(b)}</button>`).join('')}
      </div>`
    : '';
  const materials = ctx.catalog.langs[ctx.lang].materials;
  const quoteUrl = (m) => leadUrl(ctx, 'quote', { model: model.id, material: m.slug });
  return `<div x-data="{ filter: '' }">
  ${model.description ? `<p class="max-w-2xl lead-text" data-reveal>${esc(model.description).replace(/\n/g, '<br>')}</p>` : ''}
  ${filter}
  <div class="${model.description || filter ? 'mt-10' : ''} grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${model.decks.map((d) => deckCard(ctx, d, model, brand)).join('\n')}</div>
  ${materials.length ? `<p class="mt-12 border-t border-line pt-8 text-base text-muted">${esc(t.otherMaterial)} ${materials.map((m) => `<a href="${quoteUrl(m)}" class="font-medium text-navy underline decoration-brand decoration-2 underline-offset-4 hover:decoration-navy">${esc(m.name)}</a>`).join(' · ')} — ${esc(t.askQuote)}</p>` : ''}
</div>`;
}

/* ---------- Shortcody ---------- */
/** {{ catalogBrands }} — marki z liczbą modeli (strona katalogu) */
export function catalogBrands(ctx) {
  const t = T[ctx.lang];
  const brands = ctx.catalog.langs[ctx.lang].brands;
  if (!brands.length) return `<p class="lead-text">${esc(t.empty)}</p>`;
  const root = ctx.byKey('catalog', ctx.lang).url;
  return `<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">${brands.map((b) => `<a href="${root}${b.slug}/" class="group card-hover flex items-center justify-between rounded-md bg-white px-6 py-5" data-reveal>
  <span><span class="block text-xl font-medium tracking-tight">${esc(b.name)}</span><span class="mt-1 block text-base text-muted">${esc(t.models(b.models.length))}</span></span>
  ${icon('arrow-right', 'size-5 opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100')}
</a>`).join('\n')}</div>${notListed(ctx)}`;
}

/** {{ boatSearch variant="light|paper" }} — wyszukiwarka modeli na indeksie z buildu (bez API); bez JS formularz prowadzi do katalogu */
export function boatSearch(ctx, a = {}) {
  const t = T[ctx.lang];
  const id = `boat-q-${a.id ?? 'main'}`;
  const catalogPage = ctx.byKey('catalog', ctx.lang);
  const config = {
    index: `/_frag/catalog/${ctx.lang}.json`,
    t: { tooShort: t.tooShort('%n'), notFound: t.notFound('%q'), error: t.searchError.replaceAll('{phone}', ctx.site.contact.phone), ...t.forms },
  };
  const box = a.variant === 'paper' ? 'bg-paper p-1.5' : 'bg-white p-2 shadow-sm';
  return `<div x-data="boatSearch(${esc(JSON.stringify(config))})" class="relative" @keydown.escape="open = false" @click.outside="open = false">
  <form action="${catalogPage.url}" method="get" role="search" class="flex gap-2 rounded-md ${box}" @submit.prevent="run(true)">
    <label for="${id}" class="sr-only">${esc(t.searchLabel)}</label>
    <input id="${id}" type="search" name="q" x-model="q" @input.debounce.300ms="run()" @focus="open = results.length > 0 || message !== ''" placeholder="${esc(t.searchPlaceholder)}" autocomplete="off"
      class="min-w-0 flex-1 rounded-sm bg-transparent px-4 py-3 text-lg outline-none" role="combobox" :aria-expanded="open" aria-controls="${id}-list" aria-autocomplete="list">
    <button type="submit" class="btn-dark shrink-0 px-5" aria-label="${esc(t.search)}">${icon('arrow-right', 'size-4')}</button>
  </form>
  <div x-show="open" x-cloak x-transition.opacity class="absolute inset-x-0 top-full z-30 mt-2 max-h-[60vh] overflow-y-auto rounded-md bg-white p-2 text-navy shadow-2xl shadow-navy/20">
    <p class="px-4 py-3 text-base text-muted" x-show="message" x-text="message" aria-live="polite"></p>
    <ul id="${id}-list" role="listbox" class="space-y-1">
      <template x-for="r in results" :key="r.id">
        <li role="option"><a :href="r.href" class="flex items-center gap-4 rounded-sm px-3 py-2 transition hover:bg-paper focus-visible:bg-paper">
          <span class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-sm bg-paper"><img x-show="r.thumbnail" :src="r.thumbnail" alt="" class="size-full object-contain" loading="lazy"></span>
          <span class="min-w-0"><span class="block truncate text-lg font-medium" x-text="r.brand.name + ' ' + r.name"></span><span class="block truncate text-sm text-muted" x-text="r.meta"></span></span>
        </a></li>
      </template>
    </ul>
  </div>
</div>`;
}
