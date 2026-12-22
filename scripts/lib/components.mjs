// Komponenty HTML wywoływane z layoutów i z treści (shortcody {{ nazwa atr="..." }})
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { SRC, esc, cx, get, parseAttrs } from './util.mjs';
import { colors as C } from './tokens.mjs';

/* ---------- Ikony (stroke, 24×24) ---------- */
const ICONS = {
  'zoom-in': '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',
  'zoom-out': '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M4 9h16M4 15h16"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
export const icon = (name, cls = 'size-5') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] ?? ''}</svg>`;

/* ---------- Grafiki dekoracyjne (linia w currentColor — kolor nadaje klasa z tokenów) ---------- */
/** Łącznik między krokami — krzywa jak na dotychczasowej vendeck.com (z lewej góry w prawy dół) */
export const stepCurve = (cls = '') =>
  `<svg class="${cls}" viewBox="0 0 228 83" fill="none" aria-hidden="true" focusable="false"><path d="M2 2c0 19.5 19.4 39 39 39h145c19.5 0 39 19.4 39 39" stroke="currentColor" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;

/** Rysunek panelu pokładowego (obrys, ramka, klepki) — subtelne tło sekcji */
export function deckArt(cls = '') {
  const planks = Array.from({ length: 13 }, (_, i) => 40 + (520 / 14) * (i + 1))
    .map((x) => `<path d="M${x.toFixed(1)} 30V232"/>`).join('');
  return `<svg class="${cls}" viewBox="0 0 600 260" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true" focusable="false">
<defs><clipPath id="deck-in"><path d="M40 40 300 68 560 40V155L508 220H92L40 155Z"/></clipPath></defs>
<path d="M20 20 300 50 580 20V160L520 240H80L20 160Z" stroke-width="2"/><path d="M40 40 300 68 560 40V155L508 220H92L40 155Z"/>
<g clip-path="url(#deck-in)">${planks}</g></svg>`;
}

export const facebookIcon = (cls = 'size-5') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>`;

/* ---------- Logo (granatowe części w currentColor, żeby działało na jasnym i ciemnym tle) ---------- */
let LOGO = '';
export async function loadLogo() {
  const raw = await fs.readFile(path.join(SRC, 'images/brand/logo.svg'), 'utf8');
  LOGO = raw
    .replace(/<\?xml[^>]*>/, '')
    .replace(/<rect id="logo-www"[^>]*\/>/, '')
    .replace(new RegExp(`style="fill:${C.navy};"`, 'gi'), 'fill="currentColor"')
    .replace(new RegExp(`style="fill:${C.brand};"`, 'gi'), `fill="${C.brand}"`)
    .replace(/<svg[^>]*>/, '');
}
// viewBox przycięty do faktycznej grafiki
export const logo = (cls = 'h-8 w-auto') =>
  `<svg class="${cls}" viewBox="0 26 330 58" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="VENDECK">${LOGO.replace('</svg>', '')}</svg>`;

/* ---------- Obrazy responsywne ---------- */
export function picture(ctx, src, { alt = '', cls = '', img = 'w-full h-auto', sizes = '100vw', priority = false, lazy = true } = {}) {
  const m = ctx.manifest[src];
  if (!m) throw new Error(`Brak obrazu w manifeście: ${src} (strona: ${ctx.page?.file ?? '?'})`);
  const set = (list) => list.map(([f, w]) => `/img/${f} ${w}w`).join(', ');
  const load = priority ? 'loading="eager" fetchpriority="high"' : lazy ? 'loading="lazy"' : '';
  const bg = m.alpha ? '' : ` style="background-color:${m.color}"`;
  return `<picture class="${cls}"><source type="image/avif" srcset="${set(m.avif)}" sizes="${sizes}"><source type="image/webp" srcset="${set(m.webp)}" sizes="${sizes}"><img src="/img/${m.fallback}" width="${m.width}" height="${m.height}" alt="${esc(alt)}" ${load} decoding="async" class="${img}"${bg}></picture>`;
}

/** URL największego wariantu WebP (do lightboxa) i pełny srcset */
export function fullImage(ctx, src) {
  const m = ctx.manifest[src];
  const big = m.webp.filter(([, w]) => w <= 2400).at(-1);
  return { href: `/img/${big[0]}`, srcset: m.webp.map(([f, w]) => `/img/${f} ${w}w`).join(', '), w: m.width, h: m.height };
}

export const imageUrl = (ctx, src) => `/img/${ctx.manifest[src].fallback}`;

/* ---------- Linki ---------- */
export const pageUrl = (ctx, key, lang = ctx.lang) => {
  const p = ctx.byKey(key, lang);
  if (!p) throw new Error(`Brak strony o kluczu "${key}" (${lang})`);
  return p.url;
};

/* ---------- Galeria ---------- */
export const GALLERY_PAGE = 12;

export function galleryItem(ctx, item, i) {
  const caption = item[ctx.lang];
  const f = fullImage(ctx, item.src);
  const big = i % 7 === 0;
  return `<a href="${f.href}" data-lb="gallery" data-srcset="${f.srcset}" data-caption="${esc(caption)}" data-w="${f.w}" data-h="${f.h}" data-reveal style="--d:${i % 4}"
  class="${cx('group relative block overflow-hidden rounded-md bg-navy/5', big && 'sm:col-span-2 sm:row-span-2')}">
  ${picture(ctx, item.src, { alt: caption, cls: 'h-full w-full', img: 'h-full w-full object-cover transition duration-700 ease-out-soft group-hover:scale-105', sizes: big ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw' })}
  <span class="glass pointer-events-none absolute inset-x-2 bottom-2 translate-y-2 rounded-sm p-3 text-left text-sm text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">${esc(caption)}</span>
  <span class="sr-only">${esc(ctx.t.enlarge)}</span>
</a>`;
}

export const galleryList = (ctx, cat) => ctx.gallery.items.filter((it) => cat === 'all' || it.cat.includes(cat));
export const fragUrl = (lang, cat, n) => `/_frag/gallery/${lang}/${cat}-${n}.html`;

/** Przycisk "Pokaż więcej" (podmieniany out-of-band przez htmx) */
export function galleryMore(ctx, cat, nextPage, remaining, oob = false) {
  const inner = remaining > 0
    ? `<button type="button" class="btn-outline" hx-get="${fragUrl(ctx.lang, cat, nextPage)}" hx-target="#gallery-grid" hx-swap="beforeend">${esc(ctx.t.more)} <span class="text-muted">(${remaining})</span></button>`
    : '';
  return `<div id="gallery-more" class="mt-10 flex justify-center"${oob ? ' hx-swap-oob="true"' : ''}>${inner}</div>`;
}

/** Fragmenty htmx: /_frag/gallery/<lang>/<kategoria>-<n>.html */
export function galleryFragments(ctx) {
  const out = {};
  for (const cat of ['all', ...Object.keys(ctx.gallery.categories)]) {
    const list = galleryList(ctx, cat);
    const pages = Math.max(1, Math.ceil(list.length / GALLERY_PAGE));
    for (let n = 1; n <= pages; n++) {
      const slice = list.slice((n - 1) * GALLERY_PAGE, n * GALLERY_PAGE);
      const items = slice.map((it, j) => galleryItem(ctx, it, (n - 1) * GALLERY_PAGE + j)).join('\n');
      out[fragUrl(ctx.lang, cat, n)] = items + galleryMore(ctx, cat, n + 1, list.length - n * GALLERY_PAGE, true);
    }
  }
  return out;
}

function galleryGrid(ctx) {
  const cats = [['all', ctx.t.all], ...Object.entries(ctx.gallery.categories).map(([k, v]) => [k, v[ctx.lang]])];
  const list = galleryList(ctx, 'all');
  const buttons = cats.map(([k, label]) => `<button type="button" :aria-pressed="cat === '${k}'" @click="cat = '${k}'"
      hx-get="${fragUrl(ctx.lang, k, 1)}" hx-target="#gallery-grid" hx-swap="innerHTML transition:true"
      :class="cat === '${k}' ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/5'"
      class="rounded-full px-5 py-2.5 text-base transition">${esc(label)} <span class="opacity-70">${galleryList(ctx, k).length}</span></button>`).join('');
  return `<div x-data="{ cat: 'all' }">
  <div class="mb-8 flex flex-wrap gap-2" role="group" aria-label="${esc(ctx.t.filter)}" @keydown.arrow-right.prevent="$focus.wrap().next()" @keydown.arrow-left.prevent="$focus.wrap().previous()">${buttons}</div>
  <div id="gallery-grid" class="grid auto-rows-[240px] grid-flow-dense grid-cols-1 gap-3 sm:grid-cols-2 lg:auto-rows-[260px] lg:grid-cols-4">
${list.slice(0, GALLERY_PAGE).map((it, i) => galleryItem(ctx, it, i)).join('\n')}
  </div>
  ${galleryMore(ctx, 'all', 2, list.length - GALLERY_PAGE)}
</div>`;
}

/* ---------- Kolory ---------- */
function colorGrid(ctx) {
  // Filtr po kolorze wierzchu (pierwsza część nazwy „Teak (03) / Black (01)”), Alpine po stronie klienta
  const top = (c) => c.name.split(' / ')[0];
  const tops = [...new Set(ctx.colors.items.map(top))];
  const chip = (value, label) => `<button type="button" @click="f = '${esc(value)}'" :aria-pressed="f === '${esc(value)}'" :class="f === '${esc(value)}' ? 'bg-navy text-white' : 'bg-white text-navy hover:bg-navy/10'" class="rounded-full px-4 py-2 text-base font-medium transition">${esc(label)}</button>`;
  return `<div x-data="{ f: '' }">
<div class="mb-8 flex flex-wrap gap-2" role="group" aria-label="${esc(ctx.t.colorsFilter)}" x-cloak>${chip('', ctx.t.colorsAll)}${tops.map((t) => chip(t, t)).join('')}</div>
<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
${ctx.colors.items.map((c, i) => {
    const show = `x-show="f === '' || f === '${esc(top(c))}'"`;
    // Połączenie bez zdjęcia próbki — kafel zastępczy
    if (!c.src) return `<div ${show} data-reveal style="--d:${i % 4}" class="rounded-md bg-white p-3">
  <div class="grid aspect-square w-full place-items-center rounded-sm bg-paper text-center text-xs text-muted">${esc(ctx.t.sampleSoon)}</div>
  <span class="mt-3 block px-1 text-base font-medium">${esc(c.name)}</span>
</div>`;
    // Bez powiększania (lightbox) — zdjęcia próbek mają zbyt małą rozdzielczość
    return `<div ${show} data-reveal style="--d:${i % 4}" class="rounded-md bg-white p-3">
  ${picture(ctx, c.src, { alt: `${c.name}`, img: 'aspect-square w-full rounded-sm object-cover', sizes: '(min-width:1024px) 220px, 45vw' })}
  <span class="mt-3 block px-1 text-base font-medium">${esc(c.name)}</span>
</div>`;
  }).join('\n')}
</div>
</div>`;
}

function colorMarquee(ctx) {
  const row = ctx.colors.items.filter((c) => c.src).map((c) => picture(ctx, c.src, { alt: '', img: 'size-28 rounded-md object-cover md:size-36', sizes: '144px' })).join('');
  // Podwójny rząd = płynna pętla; aria-hidden, bo to dekoracja (lista kolorów jest na podstronie)
  return `<div class="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]" aria-hidden="true">
  <div class="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">${row}${row}</div>
</div>`;
}

/* ---------- Karuzela "stos zdjęć" (strona główna) ---------- */
function stack(ctx, a) {
  const srcs = a.items.split(',').map((s) => s.trim());
  const items = srcs.map((src) => ctx.gallery.items.find((g) => g.src === src) ?? { src, pl: '', en: '' });
  const imgs = items.map((it, i) => `<figure class="absolute inset-0 transition duration-700 ease-out-soft" :class="i === ${i} ? 'opacity-100 rotate-[7deg] scale-100' : (i === ${(i + 1) % items.length} ? 'opacity-0 rotate-[16deg] scale-95' : 'opacity-0 -rotate-6 scale-95')" ${i ? 'x-cloak' : ''} :aria-hidden="i !== ${i}">
    ${picture(ctx, it.src, { alt: it[ctx.lang], cls: 'h-full w-full', img: 'h-full w-full rounded-xl object-cover shadow-2xl shadow-navy/30 ring-8 ring-paper md:rounded-2xl', sizes: '(min-width:768px) 320px, 200px' })}
  </figure>`).join('');
  const caps = items.map((it, i) => `<span x-show="i === ${i}" ${i ? 'x-cloak' : ''}>${esc(it[ctx.lang])}</span>`).join('');
  return `<div x-data="stack(${items.length})" class="relative" role="region" aria-roledescription="carousel" aria-label="${esc(a.label ?? '')}" tabindex="0"
  @keydown.arrow-right.prevent="next()" @keydown.arrow-left.prevent="prev()" @mouseenter="pause = true" @mouseleave="pause = false" @focusin="pause = true" @focusout="pause = false">
  <div class="relative py-10 md:py-0">
    <div class="pointer-events-none select-none text-center text-[16vw] font-medium leading-[.9] tracking-[-0.045em] lg:text-[150px]" aria-hidden="true">
      <div class="text-subtle">${esc(a.line1)}</div><div>${esc(a.line2)}</div>
    </div>
    <div class="absolute left-1/2 top-1/2 h-[48vw] w-[36vw] -translate-x-1/2 -translate-y-1/2 md:h-[420px] md:w-[320px]">${imgs}</div>
  </div>
  <div class="mt-10 flex items-center justify-center gap-4 md:mt-14 md:gap-[300px] lg:gap-[360px]">
    <button type="button" @click="prev()" class="grid size-12 place-items-center rounded-full border border-navy/30 transition hover:bg-navy hover:text-white" aria-label="${esc(ctx.t.prev)}">${icon('chevron-left')}</button>
    <button type="button" @click="next()" class="grid size-12 place-items-center rounded-full bg-navy text-white transition hover:bg-navy-deep" aria-label="${esc(ctx.t.next)}">${icon('chevron-right')}</button>
  </div>
  <p class="mt-4 text-center text-sm text-muted" aria-live="polite">${caps}</p>
</div>`;
}

/* ---------- FAQ ---------- */
function faqList(ctx) {
  const items = ctx.faqItems(ctx.lang);
  // Numer w błękicie, pytanie dużym fontem, odpowiedź w jaśniejszym granacie — jak kroki na stronie głównej
  return `<div class="faq border-b border-navy/10">
${items.map((f, i) => `<details class="group border-t border-navy/10" ${i === 0 ? 'open' : ''} id="${f.slug}">
  <summary class="grid cursor-pointer list-none grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 py-7 md:grid-cols-[5rem_1fr_auto] md:gap-6 md:py-9">
    <span class="text-3xl font-light leading-none tracking-heading text-brand tabular-nums md:text-5xl" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    <h2 class="hyphens-auto text-pretty wrap-anywhere text-xl font-medium leading-snug tracking-tight text-navy/80 transition group-hover:text-navy group-open:text-navy md:text-[28px] md:leading-tight">${esc(f.data.title)}</h2>
    <span class="grid size-12 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition duration-300 group-hover:border-navy group-open:rotate-45 group-open:border-brand group-open:bg-brand">${icon('plus', 'size-5')}</span>
  </summary>
  <div class="content max-w-3xl pb-10 pl-16 md:pl-[6.5rem]">${f.html}<p><a href="${f.url}" class="inline-flex items-center gap-1 text-sm font-medium text-muted underline-offset-4 hover:text-navy hover:underline">${esc(ctx.t.faqLink)} ${icon('arrow-right', 'size-4')}</a></p></div>
</details>`).join('\n')}
</div>`;
}
function faqOthers(ctx) {
  const items = ctx.faqItems(ctx.lang).filter((f) => f.url !== ctx.page.url);
  return `<ul class="mt-8 divide-y divide-navy/10 border-y border-navy/10">${items.map((f) => `<li><a href="${f.url}" class="flex items-center justify-between gap-4 py-5 text-lg font-medium text-navy/80 transition hover:pl-2 hover:text-navy">${esc(f.data.title)} ${icon('arrow-right', 'size-4 shrink-0')}</a></li>`).join('')}</ul>`;
}

/* ---------- Style frezowania: przekrój techniczny (wektor z karty PDF, S5 dorysowany na bazie S1) + zdjęcie próbki ---------- */
const STYLE_CODES = ['S1', 'S2', 'S3', 'S4', 'S5'];
const PROFILES = Object.fromEntries(await Promise.all(STYLE_CODES.map(async (c) =>
  [c, (await fs.readFile(path.join(SRC, `images/styles/profile-${c.toLowerCase()}.svg`), 'utf8')).trim()])));

/** {{ styleCards photo="Styl frezowania" profile="Przekrój stylu" }} — teksty to początki opisów alt; ostatnia karta na całą szerokość */
function styleCards(ctx, a) {
  return `<div class="mt-14 grid gap-4 md:mt-20 md:grid-cols-2">
${STYLE_CODES.map((c, i) => {
    const wide = i === STYLE_CODES.length - 1;
    const profile = PROFILES[c].replace('<svg ', `<svg class="mx-auto h-auto w-full max-w-sm text-navy" role="img" aria-label="${esc(`${a.profile} ${c}`)}" `);
    return `<section class="flex flex-col rounded-lg bg-white p-6 md:p-8${wide ? ' md:col-span-2' : ''}" data-reveal style="--d:${i % 2}">
  <h2 class="text-4xl font-light leading-none tracking-heading text-brand">${c}</h2>
  <div class="mt-6 grid flex-1 items-center gap-8${wide ? ' md:grid-cols-2 md:gap-12' : ''}">
    ${profile}
    <div class="${wide ? 'max-md:border-t md:border-l md:pl-12 max-md:pt-8' : 'border-t pt-8'} border-line">${picture(ctx, `styles/vendeck-style-${c.toLowerCase()}.png`, { alt: `${a.photo} ${c}`, img: 'mx-auto h-auto w-full max-w-sm', sizes: '(min-width:1024px) 30vw, 100vw' })}</div>
  </div>
</section>`;
  }).join('\n')}
</div>`;
}

/* ---------- Shortcody ---------- */
const SHORTCODES = {
  picture: (ctx, a) => picture(ctx, a.src, { alt: a.alt, cls: a.class ?? '', img: a.img ?? 'w-full h-auto', sizes: a.sizes ?? '100vw', priority: a.priority === 'true' || a.priority === true }),
  // fallback="klucz": gdy strony brak (np. draft poza buildem produkcyjnym) — link do strony zastępczej
  url: (ctx, a) => {
    const lang = a.lang ?? ctx.lang;
    if (a.fallback && !ctx.byKey(a.key, lang)) {
      console.warn(`\x1b[33mBuild: ${ctx.page?.file} linkuje do pominiętej strony "${a.key}" → użyto "${a.fallback}"\x1b[0m`);
      return pageUrl(ctx, a.fallback, lang);
    }
    return pageUrl(ctx, a.key, lang);
  },
  // Link-przycisk do strony, która może nie istnieć (draft) — wtedy nic nie renderuje
  pageLink: (ctx, a) => {
    const p = ctx.byKey(a.key, a.lang ?? ctx.lang);
    if (!p) return '';
    const link = `<a href="${p.url}" class="${a.class ?? 'btn-outline'}">${esc(a.label)} ${icon(a.icon ?? 'arrow-right', 'size-4')}</a>`;
    return a.wrap ? `<p class="${a.wrap}">${link}</p>` : link;
  },
  site: (ctx, a) => esc(get(ctx.site, a.path)),
  t: (ctx, a) => esc(ctx.t[a.k]),
  icon: (ctx, a) => icon(a.name, a.class ?? 'size-5'),
  doc: (ctx, a) => `<a href="${a.href}" target="_blank" rel="noopener" class="${a.class ?? 'group inline-flex max-w-full items-center gap-3 rounded-md bg-white px-5 py-4 font-medium no-underline shadow-sm transition hover:shadow-md'}"><span class="grid size-10 shrink-0 place-items-center rounded-sm bg-brand/20 text-navy">${icon('file')}</span><span class="min-w-0 hyphens-auto wrap-anywhere">${esc(a.label)}<span class="block text-xs font-normal text-muted">PDF</span></span></a>`,
  count: (ctx, a) => {
    const n = a.what === 'colors' ? ctx.colors.items.length : ctx.gallery.items.length;
    if (!a.word) return String(n);
    // word="połączenie|połączenia|połączeń" — odmiana polska (1 / 2–4 / 5+)
    const [one, few, many = few] = a.word.split('|');
    const form = n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) ? few : many;
    return `${n} ${esc(form)}`;
  },
  galleryGrid,
  colorGrid,
  colorMarquee,
  stack,
  faqList,
  styleCards,
  faqOthers,
  img: (ctx, a) => imageUrl(ctx, a.src),
  stepCurve: (ctx, a) => stepCurve(a.class ?? ''),
  deckArt: (ctx, a) => deckArt(a.class ?? ''),
};

/** Shortcody z innych modułów (katalog, formularz) — bez cyklicznych importów */
export const registerShortcodes = (codes) => Object.assign(SHORTCODES, codes);

export function renderShortcodes(ctx, html) {
  return html.replace(/\{\{\s*([\w-]+)((?:\s+[\w-]+(?:=(?:"[^"]*"|'[^']*'))?)*)\s*\}\}/g, (all, name, attrs) => {
    if (name in ctx.layoutCodes) return ctx.layoutCodes[name](ctx, parseAttrs(attrs));
    const fn = SHORTCODES[name];
    if (!fn) throw new Error(`Nieznany shortcode {{ ${name} }} w ${ctx.page?.file}`);
    return fn(ctx, parseAttrs(attrs));
  });
}
