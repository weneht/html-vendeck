// Katalog pokładów (z publicznego API fabostore, pobrany przez scripts/catalog.mjs):
// wirtualne strony marek i modeli łodzi, treść tych stron, wyszukiwarka i lista marek (shortcody).
// Teksty: z szablonów fabostore po przeglądzie marki (2026-12-04); grafiki — raster z deformacją z fabo
// (norma deck-drawing-protection), na stronie z notką „Wizualizacja poglądowa”.
import { foamHex } from './foam.mjs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { CACHE, esc } from './util.mjs';
import { icon, boatPlan } from './components.mjs';
import { deckTile } from './deckproduct.mjs';

export const T = {
  pl: {
    brands: 'Marki łodzi',
    empty: 'Katalog jest jeszcze pusty.',
    deckBrand: 'Marka pokładu',
    all: 'Wszystkie',
    realization: (name, n) => `${name} — realizacja ${n}`,
    realizationN: (n) => `Zdjęcie realizacji ${n}`,
    illustrative: 'Wizualizacja poglądowa',
    bannerTitle: 'Sprawdź, czy mamy już projekt pokładu dla Twojej łodzi.',
    bannerAll: 'Przeglądaj wszystkie marki',
    catalogNav: 'Nawigacja po katalogu',
    allBrands: 'Wszystkie marki',
    brandModels: (b) => `Modele ${b}`,
    enlarge: 'Powiększ',
    otherMaterial: 'Ten pokład wykonamy też z innego materiału:',
    scan: 'Zamów skanowanie',
    quote: 'Zapytaj o wycenę',
    decks: (n) => `${n} ${plural(n, 'projekt pokładu', 'projekty pokładu', 'projektów pokładu')}`,
    models: (n) => `${n} ${plural(n, 'model', 'modele', 'modeli')}`,
    brandSeo: (b) => `Pokłady z pianki do łodzi ${b} | VENDECK`,
    brandDesc: (b, models) => `Pokłady z pianki VENDECK do łodzi ${b}: ${models}. Wybierz model i zobacz wzory i kolory.`,
    modelSeo: (m) => `Pokład z pianki do ${m} — wzory i kolory | VENDECK`,
    modelDesc: (m) => `Pokład z pianki VENDECK do łodzi ${m} — gotowy projekt na wymiar, wybierz wzór i kolor. Zamów skanowanie albo zapytaj o wycenę.`,
    deckSeo: (d) => `${d} — pokład z pianki | VENDECK`,
    deckDesc: (d) => `${d}: pokład z pianki VENDECK na wymiar. Wybierz kolor, wzór i styl frezowania, a potem zapytaj o wycenę.`,
    howEyebrow: 'Od pomysłu do pokładu',
    howTitle: 'Prowadzimy Twój pokład <span class="text-navy/60">od początku do końca.</span>',
    how: [['Wybierasz', 'Kolor, wzór i styl krawędzi. Możesz dodać logo albo nazwę łodzi.'], ['Mierzymy', 'Skanujemy łódź u nas albo u Ciebie. Albo przysyłasz rysunki lub szablony.'], ['Widzisz projekt', 'Pokazujemy, jak będzie wyglądał pokład, zanim cokolwiek wytniemy.'], ['Montaż', 'Montujesz sam: bez fugowania i bez czekania, aż klej wyschnie.']],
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
    deckBrand: 'Deck brand',
    all: 'All',
    realization: (name, n) => `${name} — completed project ${n}`,
    realizationN: (n) => `Completed project photo ${n}`,
    illustrative: 'Illustrative visualisation',
    bannerTitle: 'Check whether we already have a deck design for your boat.',
    bannerAll: 'Browse all brands',
    catalogNav: 'Catalogue navigation',
    allBrands: 'All brands',
    brandModels: (b) => `${b} models`,
    enlarge: 'Enlarge',
    otherMaterial: 'We can also make this deck from another material:',
    scan: 'Order a scan',
    quote: 'Ask for a quote',
    decks: (n) => `${n} deck ${n === 1 ? 'design' : 'designs'}`,
    models: (n) => `${n} ${n === 1 ? 'model' : 'models'}`,
    brandSeo: (b) => `Foam decking for ${b} boats | VENDECK`,
    brandDesc: (b, models) => `VENDECK foam decks for ${b} boats: ${models}. Choose a model to see patterns and colours.`,
    modelSeo: (m) => `Foam deck for ${m} — patterns and colours | VENDECK`,
    modelDesc: (m) => `VENDECK foam decking for the ${m} — a ready, custom-fit design for your boat, choose the pattern and colour. Ask for a quote.`,
    deckSeo: (d) => `${d} — foam deck | VENDECK`,
    deckDesc: (d) => `${d}: custom-fit VENDECK foam deck. Choose the colour, pattern and milling style, then ask for a quote.`,
    howEyebrow: 'From idea to deck',
    howTitle: 'Made to fit, <span class="text-navy/60">installed by you.</span>',
    how: [['You choose', "Colour, pattern and edge style. Add a logo or your boat's name."], ['You send the template', 'CAD drawings or foil templates, made with our instructions.'], ['You see the design', 'We show you how the deck will look before we cut anything.'], ['You install it', 'Self-adhesive panels, with no caulking and no waiting for glue to dry.']],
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
    deckBrand: 'Deckmarke',
    all: 'Alle',
    realization: (name, n) => `${name} — Referenz ${n}`,
    realizationN: (n) => `Referenzfoto ${n}`,
    illustrative: 'Beispielvisualisierung',
    bannerTitle: 'Prüfen Sie, ob wir schon einen Deckentwurf für Ihr Boot haben.',
    bannerAll: 'Alle Marken ansehen',
    catalogNav: 'Katalognavigation',
    allBrands: 'Alle Marken',
    brandModels: (b) => `Modelle von ${b}`,
    enlarge: 'Vergrößern',
    otherMaterial: 'Dieses Deck fertigen wir auch aus einem anderen Material:',
    scan: 'Scan bestellen',
    quote: 'Angebot anfragen',
    decks: (n) => `${n} ${n === 1 ? 'Deckentwurf' : 'Deckentwürfe'}`,
    models: (n) => `${n} ${n === 1 ? 'Modell' : 'Modelle'}`,
    brandSeo: (b) => `Schaumstoffdeck für Boote von ${b} | VENDECK`,
    brandDesc: (b, models) => `VENDECK-Schaumstoffdecks für Boote von ${b}: ${models}. Wählen Sie ein Modell und sehen Sie Muster und Farben.`,
    modelSeo: (m) => `Schaumstoffdeck für ${m} — Muster und Farben | VENDECK`,
    modelDesc: (m) => `VENDECK-Schaumstoffdeck für ${m} — fertiger Entwurf nach Maß, wählen Sie Muster und Farbe. Fragen Sie ein Angebot an.`,
    deckSeo: (d) => `${d} — Schaumstoffdeck | VENDECK`,
    deckDesc: (d) => `${d}: VENDECK-Schaumstoffdeck nach Maß. Wählen Sie Farbe, Muster und Frässtil und fragen Sie ein Angebot an.`,
    howEyebrow: 'Von der Idee zum Deck',
    howTitle: 'Nach Maß gefertigt, <span class="text-navy/60">von Ihnen montiert.</span>',
    how: [['Sie wählen', 'Farbe, Muster und Kantenstil. Ergänzen Sie ein Logo oder den Namen Ihres Bootes.'], ['Sie senden die Vorlage', 'CAD-Zeichnungen oder Folienschablonen, erstellt nach unserer Anleitung.'], ['Sie sehen den Entwurf', 'Wir zeigen Ihnen, wie das Deck aussehen wird, bevor wir etwas schneiden.'], ['Sie montieren es', 'Selbstklebende Paneele, ohne Verfugen und ohne Warten, bis der Kleber trocknet.']],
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
    deckBrand: 'Značka paluby',
    all: 'Vše',
    realization: (name, n) => `${name} — realizace ${n}`,
    realizationN: (n) => `Fotografie realizace ${n}`,
    illustrative: 'Ilustrativní vizualizace',
    bannerTitle: 'Ověřte si, zda už máme návrh paluby pro vaši loď.',
    bannerAll: 'Zobrazit všechny značky',
    catalogNav: 'Navigace v katalogu',
    allBrands: 'Všechny značky',
    brandModels: (b) => `Modely ${b}`,
    enlarge: 'Zvětšit',
    otherMaterial: 'Tuto palubu vyrobíme i z jiného materiálu:',
    scan: 'Objednat skenování',
    quote: 'Poptat cenu',
    decks: (n) => `${n} ${pluralCs(n, 'návrh paluby', 'návrhy paluby', 'návrhů paluby')}`,
    models: (n) => `${n} ${pluralCs(n, 'model', 'modely', 'modelů')}`,
    brandSeo: (b) => `Pěnová paluba pro lodě ${b} | VENDECK`,
    brandDesc: (b, models) => `Pěnové paluby VENDECK pro lodě ${b}: ${models}. Vyberte model a prohlédněte si vzory a barvy.`,
    modelSeo: (m) => `Pěnová paluba pro ${m} — vzory a barvy | VENDECK`,
    modelDesc: (m) => `Pěnová paluba VENDECK pro loď ${m} — hotový návrh na míru, vyberte vzor a barvu. Poptejte cenu.`,
    deckSeo: (d) => `${d} — pěnová paluba | VENDECK`,
    deckDesc: (d) => `${d}: pěnová paluba VENDECK na míru. Vyberte barvu, vzor a styl frézování a poptejte cenu.`,
    howEyebrow: 'Od nápadu k palubě',
    howTitle: 'Vyrobeno na míru, <span class="text-navy/60">namontujete sami.</span>',
    how: [['Vyberete si', 'Barvu, vzor a styl hran. Přidejte logo nebo jméno lodi.'], ['Pošlete předlohu', 'Výkresy CAD nebo šablony z fólie vyrobené podle našeho návodu.'], ['Uvidíte návrh', 'Ukážeme vám, jak bude paluba vypadat, dřív než cokoli vyřízneme.'], ['Namontujete ji', 'Samolepicí panely, bez spárování a bez čekání, až lepidlo zaschne.']],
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
    // Kolory pianki VENDECK bierzemy z marki po kodzie; hex z API zostaje dla pozostałych marek
    for (const { brands } of Object.values(data.langs))
      for (const v of brands.flatMap((b) => b.models.flatMap((m) => m.decks.flatMap((d) => d.variants)))) {
        if (v.deck_brand !== 'vendeck') continue;
        for (const c of [v.top_color, v.bottom_color]) if (c) c.hex = foamHex(c.code) ?? c.hex;
      }
    return { ...data, mtime: (await fs.stat(file)).mtime };
  } catch {
    throw new Error('Brak katalogu (.cache/catalog/catalog.json) — uruchom `npm run catalog` (robi to `npm run build`).');
  }
}

const brandKey = (brand) => `catalog:${brand.slug}`;
const deckKey = (brand, model, deck) => `${modelKey(brand, model)}/${deck.id}`;
const modelKey = (brand, model) => `catalog:${brand.slug}/${model.slug}`;
export const modelTitle = (brand, model) => `${brand.name} ${model.name}`;

/** Tytuł pokładu: marka + model + nazwa pokładu, bez dublowania („COBALT R6” + „R6 Elementy (1-19)” → „COBALT R6 Elementy (1-19)”) */
export function deckTitle(brand, model, deck) {
  if (deck.name.startsWith(`${brand.name} `)) return deck.name;
  if (deck.name === model.name) return modelTitle(brand, model);
  if (deck.name.startsWith(`${model.name} `)) return `${brand.name} ${deck.name}`;
  return `${modelTitle(brand, model)} ${deck.name}`;
}

/** Końcówka adresu pokładu z jego nazwy bez nazwy modelu („675 CRUISER Pokład (1-17)” → poklad-1-17); powtórzona w modelu → z ID */
export function deckSlug(model, deck) {
  const slug = (d) => searchNorm(d.name.startsWith(`${model.name} `) ? d.name.slice(model.name.length) : d.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const own = slug(deck);
  return own && model.decks.filter((d) => slug(d) === own).length === 1 ? own : [own, deck.id].filter(Boolean).join('-');
}

/** Wirtualne strony marek, modeli i pokładów. Adresy pod stroną o kluczu "catalog" (np. /katalog/, /en/catalogue/). */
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
          title: brand.name, seoTitle: t.brandSeo(brand.name),
          description: t.brandDesc(brand.name, brand.models.map((m) => m.name).join(', ')),
        },
      });
      for (const model of brand.models) {
        const title = modelTitle(brand, model);
        out.push({
          ...base, url: `${root.url}${brand.slug}/${model.slug}/`, slug: model.slug, catalog: { kind: 'model', brand, model },
          data: {
            key: modelKey(brand, model), layout: 'page', hero: HERO, parent: brandKey(brand),
            title, seoTitle: t.modelSeo(title), description: t.modelDesc(title),
          },
        });
        for (const deck of model.decks) {
          const name = deckTitle(brand, model, deck);
          const slug = deckSlug(model, deck);
          out.push({
            ...base, url: `${root.url}${brand.slug}/${model.slug}/${slug}/`, slug, catalog: { kind: 'deck', brand, model, deck },
            data: {
              key: deckKey(brand, model, deck), layout: 'page', hero: HERO, parent: modelKey(brand, model),
              title: name, seoTitle: t.deckSeo(name), description: t.deckDesc(name),
            },
          });
        }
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
        decksUrls: model.decks.map((d) => `${root.url}${brand.slug}/${model.slug}/${deckSlug(model, d)}/`), // dla scripts/sync.mjs
        q: searchNorm([brand.name, model.name, ...model.decks.map((d) => d.name)].join(' ')),
      });
    }
  return entries;
}

/* ---------- Grafiki ---------- */
/** Lokalny klucz obrazu (manifest potoku obrazów) dla adresu grafiki z API */
export const imgKey = (ctx, url) => (url && ctx.catalog.images[url] && ctx.manifest[ctx.catalog.images[url]] ? ctx.catalog.images[url] : null);

/** Proporcje grafiki z manifestu (szerokość / wysokość); null, gdy brak obrazu */
function imgRatio(ctx, url) {
  const key = imgKey(ctx, url);
  const m = key && ctx.manifest[key];
  return m?.width && m?.height ? m.width / m.height : null;
}
/** Wąska, wysoka grafika (np. pokład z rufą i dziobem w jednym pasie) — dostaje wyższe pole zamiast kwadratu */
const isTall = (ratio) => ratio !== null && ratio < 0.8;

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

export function notListed(ctx) {
  const t = T[ctx.lang];
  const kind = scanOrQuote(ctx);
  return `<section class="mt-16 rounded-lg bg-navy p-8 text-white md:mt-24 md:p-12" data-reveal>
  <div class="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
    <div class="max-w-xl"><h2 class="text-title font-medium leading-[1.05] tracking-tight">${esc(t.notListed)}</h2><p class="mt-4 text-lead leading-snug text-white/80">${esc(t.notListedText)}</p></div>
    <a href="${leadUrl(ctx, kind)}" class="btn-light shrink-0">${esc(kind === 'scan' ? t.scan : t.quote)} ${icon('arrow-right', 'size-4')}</a>
  </div>
</section>`;
}

/* ---------- Treść stron ---------- */
/** Sekcja „Od pomysłu do pokładu” (kroki jak na stronie Właściciele łodzi); w EN/DE/CS bez pomiaru (claim C008) */
function howSection(ctx) {
  const t = T[ctx.lang];
  return `<section class="mt-16 rounded-lg bg-white p-8 md:mt-24 md:p-14" data-reveal>
  <p class="eyebrow">${esc(t.howEyebrow)}</p>
  <h2 class="mt-5 max-w-3xl text-balance text-title font-medium leading-[1.05] tracking-heading">${t.howTitle}</h2>
  <ol class="mt-12 grid gap-x-10 gap-y-10 border-t border-navy/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
    ${t.how.map(([h, p], i) => `<li><span class="block text-5xl font-light leading-none tabular-nums text-brand" aria-hidden="true">0${i + 1}</span><h3 class="mt-5 text-2xl font-medium tracking-tight">${esc(h)}</h3><p class="mt-3 text-lg leading-snug text-navy/80">${esc(p)}</p></li>`).join('\n    ')}
  </ol>
</section>`;
}


export function brandBody(ctx) {
  const { brand } = ctx.page.catalog;
  const cards = brand.models.map((m) => modelCard(ctx, brand, m, `${ctx.page.url}${m.slug}/`)).join('\n');
  return `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${cards}</div>${notListed(ctx)}${howSection(ctx)}`;
}

export function swatch(hex, title) {
  // Kolor pianki z katalogu (dane z fabo, nie wartość ad hoc)
  return hex ? `<span class="inline-block size-4 rounded-full border border-navy/15" style="background:${esc(hex)}" title="${esc(title)}"></span>` : '';
}

export function modelBody(ctx) {
  const { brand, model } = ctx.page.catalog;
  const t = T[ctx.lang];
  const deckBrands = [...new Set(model.decks.flatMap((d) => d.deck_brands))].sort();
  const filter = deckBrands.length > 1
    ? `<div class="flex flex-wrap gap-3" role="group" aria-label="${esc(t.deckBrand)}">
        <button type="button" class="rounded-full px-5 py-2.5 text-base transition" :class="filter === '' ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/5'" :aria-pressed="filter === ''" @click="filter = ''">${esc(t.all)}</button>
        ${deckBrands.map((b) => `<button type="button" class="rounded-full px-5 py-2.5 text-base transition" :class="filter === ${esc(JSON.stringify(b))} ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/5'" :aria-pressed="filter === ${esc(JSON.stringify(b))}" @click="filter = ${esc(JSON.stringify(b))}">${esc(b)}</button>`).join('')}
      </div>`
    : '';
  const tall = model.decks.some((d) => d.variants.some((v) => isTall(imgRatio(ctx, v.image))));
  const materials = ctx.catalog.langs[ctx.lang].materials;
  const quoteUrl = (m) => leadUrl(ctx, 'quote', { model: model.id, material: m.slug });
  return `<div x-data="{ filter: '' }">
  ${filter}
  <div class="${filter ? 'mt-6 ' : ''}grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${model.decks.map((d) => deckTile(ctx, d, model, brand, `${ctx.page.url}${deckSlug(model, d)}/`, tall)).join('\n')}</div>
  ${model.description ? `<p class="mt-10 max-w-2xl lead-text" data-reveal>${esc(model.description).replace(/\n/g, '<br>')}</p>` : ''}
  ${materials.length ? `<div class="mt-12 rounded-lg bg-white px-6 py-10 text-center md:px-12 md:py-12" data-reveal>
    <p class="mx-auto max-w-2xl text-lg text-muted">${esc(t.otherMaterial)}</p>
    <p class="mt-3 text-xl font-medium">${materials.map((m) => `<a href="${quoteUrl(m)}" class="text-navy underline decoration-brand decoration-2 underline-offset-4 hover:decoration-navy">${esc(m.name)}</a>`).join(' <span class="text-muted">·</span> ')}</p>
    <a href="${leadUrl(ctx, 'quote', { model: model.id })}" class="btn-dark mt-8">${esc(t.quote)} ${icon('arrow-right', 'size-4')}</a>
  </div>` : ''}
  ${howSection(ctx)}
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
</a>`).join('\n')}</div>`;
}

/** {{ catalogBanner }} — baner „Katalog” z wyszukiwarką (strona wędkarzy) */
export function catalogBanner(ctx) {
  const t = T[ctx.lang];
  const catalogPage = ctx.byKey('catalog', ctx.lang);
  return `<section class="rounded-lg bg-navy p-8 text-white md:p-12" data-reveal aria-labelledby="catalog-banner-title">
  <div class="grid grid-cols-1 gap-y-5 lg:grid-cols-12 lg:items-center lg:gap-x-10">
    <p class="eyebrow-dark lg:col-span-7">${esc(catalogPage.data.title)}</p>
    <h2 id="catalog-banner-title" class="text-balance text-title font-medium leading-[1.05] tracking-tight lg:col-span-7 lg:row-start-2">${esc(t.bannerTitle)}</h2>
    <div class="relative z-20 mt-3 text-navy lg:col-span-5 lg:row-start-2 lg:mt-0">${boatSearch(ctx, { id: 'banner', compact: true })}</div>
    <p class="-mt-4 pl-3.5 text-base lg:col-span-5 lg:col-start-8 lg:row-start-3 lg:-mt-8 lg:self-start"><a href="${catalogPage.url}" class="text-white/80 underline decoration-brand decoration-2 underline-offset-4 hover:text-white">${esc(t.bannerAll)}</a></p>
  </div>
</section>`;
}

/** {{ ownerSearch }} — wyszukiwarka modeli na środku rzutu łodzi (strona właścicieli, zamiast banera) */
export function ownerSearch(ctx) {
  const t = T[ctx.lang];
  return `<section class="relative z-20" data-reveal aria-labelledby="owner-search-title">
  <h2 id="owner-search-title" class="mx-auto max-w-3xl text-balance text-center text-lead leading-snug text-navy/80">${esc(t.bannerTitle)}</h2>
  <div class="relative mt-4 grid min-h-72 place-items-center md:min-h-[clamp(290px,31vw,440px)]">
    <div class="pointer-events-none absolute inset-y-0 -inset-x-5 overflow-hidden md:inset-x-0">${boatPlan('absolute left-1/2 top-1/2 w-[820px] max-w-none -translate-x-1/2 -translate-y-1/2 text-navy/25 [mask-image:radial-gradient(closest-side,#000_50%,transparent_115%)] md:w-full')}</div>
    <div class="relative w-full max-w-2xl text-center">
      <div class="rounded-md text-left shadow-[0_22px_55px_-6px] shadow-navy/60">${boatSearch(ctx, { id: 'owner' })}</div>
      <a href="${ctx.byKey('catalog', ctx.lang).url}" class="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 text-base font-medium text-white transition hover:bg-navy-deep">${esc(t.bannerAll)} ${icon('arrow-right', 'size-4')}</a>
    </div>
  </div>
</section>`;
}

/** Strona katalogu: lista marek, marka, model albo pokład */
export const isCatalogPage = (page) => page.data.key === 'catalog' || Boolean(page.catalog);

/** Pasek katalogu w hero, nad tytułem — dzięki temu wyszukiwarka jest w tym samym miejscu niezależnie od długości tytułu.
 *  Pod nią powrót do list nadrzędnych: wszystkie marki, modele marki, pokłady modelu. */
export function catalogBar(ctx) {
  const t = T[ctx.lang];
  const { catalog } = ctx.page;
  const links = [];
  if (catalog) links.push([ctx.byKey('catalog', ctx.lang).url, t.allBrands]);
  if (catalog?.model) links.push([ctx.byKey(brandKey(catalog.brand), ctx.lang).url, t.brandModels(catalog.brand.name)]);
  if (catalog?.kind === 'deck') links.push([ctx.byKey(modelKey(catalog.brand, catalog.model), ctx.lang).url, modelTitle(catalog.brand, catalog.model)]);
  return `<div class="relative z-10 mx-auto mt-5 max-w-2xl px-5">
  <div class="text-navy">${boatSearch(ctx, { id: 'catalog' })}</div>
  ${links.length ? `<nav aria-label="${esc(t.catalogNav)}" class="mt-3 flex flex-wrap justify-center gap-2">${links.map(([url, label]) => `<a href="${url}" class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/25 px-4 text-sm font-medium text-white transition hover:bg-white/25">${icon('chevron-left', 'size-4')} ${esc(label)}</a>`).join('')}</nav>` : ''}
</div>`;
}

/** {{ boatSearch variant="light|paper" }} (compact: niższe pole, baner) — wyszukiwarka modeli na indeksie z buildu (bez API); bez JS formularz prowadzi do katalogu */
export function boatSearch(ctx, a = {}) {
  const t = T[ctx.lang];
  const id = `boat-q-${a.id ?? 'main'}`;
  const catalogPage = ctx.byKey('catalog', ctx.lang);
  const config = {
    index: `/_frag/catalog/${ctx.lang}.json`,
    t: { tooShort: t.tooShort('%n'), notFound: t.notFound('%q'), error: t.searchError.replaceAll('{phone}', ctx.site.contact.phone), ...t.forms },
  };
  const box = a.variant === 'paper' ? 'bg-paper p-1.5' : `bg-white shadow-sm ${a.compact ? 'p-1.5' : 'p-2'}`;
  return `<div x-data="boatSearch(${esc(JSON.stringify(config))})" class="relative" @keydown.escape="open = false" @click.outside="open = false">
  <form action="${catalogPage.url}" method="get" role="search" class="flex gap-2 rounded-md ${box}" @submit.prevent="run(true)">
    <label for="${id}" class="sr-only">${esc(t.searchLabel)}</label>
    <input id="${id}" type="search" name="q" x-model="q" @input.debounce.300ms="run()" @focus="open = results.length > 0 || message !== ''" placeholder="${esc(t.searchPlaceholder)}" autocomplete="off"
      class="w-0 min-w-0 flex-1 truncate rounded-sm bg-transparent px-4 ${a.compact ? 'py-2 text-base' : 'py-3 text-lg'} outline-none" role="combobox" :aria-expanded="open" aria-controls="${id}-list" aria-autocomplete="list">
    <button type="submit" class="btn-dark shrink-0 ${a.compact ? 'min-h-11 px-4 py-0' : 'px-5'}" aria-label="${esc(t.search)}">${icon('arrow-right', 'size-4')}</button>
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
