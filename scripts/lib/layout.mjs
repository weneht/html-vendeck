// Layouty stron: <head> + SEO, nagłówek, menu, hero podstron, stopka, lightbox
import { esc, cx, stripTags } from './util.mjs';
import { icon, facebookIcon, logo, picture, pageUrl, imageUrl, renderShortcodes } from './components.mjs';
import { catalogBar, isCatalogPage } from './catalog.mjs';
import { deckModal } from './deckproduct.mjs';

// Jedyny inline skrypt (klasa .js przed renderem) — jego hash trafia do CSP w .htaccess (scripts/build.mjs)
export const JS_FLAG = "document.documentElement.classList.add('js')";

/* ---------- SEO / <head> ---------- */
function jsonLd(ctx) {
  const { site, page, lang } = ctx;
  const base = site.baseURL;
  const L = site.languages[lang];
  const org = {
    '@type': 'Organization',
    '@id': `${base}/#org`,
    name: 'VENDECK',
    legalName: site.contact.companyName,
    url: `${base}/`,
    logo: `${base}/icons/icon-512.png`,
    email: site.contact.mail,
    telephone: site.contact.phone,
    vatID: `PL${site.contact.registration.nip}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.contact.street,
      postalCode: site.contact.zip,
      addressLocality: site.contact.city,
      addressCountry: site.contact.countryCode,
    },
    sameAs: Object.values(site.social).filter(Boolean),
  };
  const graph = [
    org,
    { '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name: 'VENDECK', inLanguage: Object.values(site.languages).map((l) => l.locale.replace('_', '-')), publisher: { '@id': `${base}/#org` } },
    {
      '@type': page.data.schemaType ?? 'WebPage',
      '@id': `${base}${page.url}#webpage`,
      url: `${base}${page.url}`,
      name: page.data.title,
      description: page.data.description,
      inLanguage: L.locale.replace('_', '-'),
      isPartOf: { '@id': `${base}/#website` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${base}${ctx.ogImage}` },
    },
  ];
  const crumbs = breadcrumbItems(ctx);
  if (crumbs.length > 1)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${base}${c.url}` })),
    });
  if (page.data.faqSchema)
    graph.push({
      '@type': 'FAQPage',
      mainEntity: ctx.faqItems(lang).map((f) => ({ '@type': 'Question', name: f.data.title, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.html) } })),
    });
  if (page.data.key === 'gallery')
    graph.push({
      '@type': 'ImageGallery',
      name: page.data.title,
      image: ctx.gallery.items.map((g) => ({ '@type': 'ImageObject', contentUrl: `${base}${imageUrl(ctx, g.src)}`, caption: g[lang] })),
    });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function head(ctx) {
  const { site, page, lang, assets } = ctx;
  const base = site.baseURL;
  const d = page.data;
  const title = d.seoTitle ?? (page.isHome ? site.languages[lang].siteTitle : `${d.title} | VENDECK`);
  const alts = ctx.translations(page);
  const hreflang = alts.length > 1
    ? alts.map((p) => `<link rel="alternate" hreflang="${p.lang}" href="${base}${p.url}">`).join('') +
      `<link rel="alternate" hreflang="x-default" href="${base}${(alts.find((p) => p.lang === 'pl') ?? alts[0]).url}">`
    : '';
  const ogAlt = Object.keys(site.languages).filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${site.languages[l].locale}">`).join('');
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(d.description)}">
${d.noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${base}${page.url}">`}
${hreflang}
<meta property="og:type" content="${page.isHome ? 'website' : 'article'}">
<meta property="og:site_name" content="VENDECK">
<meta property="og:title" content="${esc(title.replace(/ \| VENDECK$/, ''))}">
<meta property="og:description" content="${esc(d.description)}">
<meta property="og:url" content="${base}${page.url}">
<meta property="og:image" content="${base}${ctx.ogImage}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${site.languages[lang].locale}">${ogAlt}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${site.themeColor}">
<link rel="manifest" href="${site.languages[lang].prefix}/manifest.webmanifest">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/inter-tight-latin.woff2" as="font" type="font/woff2" crossorigin>
${site.languages[lang].fontExt ? '<link rel="preload" href="/assets/fonts/inter-tight-latin-ext.woff2" as="font" type="font/woff2" crossorigin>' : ''}
<link rel="stylesheet" href="${assets.css}">
${page.data.leaflet ? `<link rel="stylesheet" href="${assets.leafletCss}"><script defer src="${assets.leaflet}"></script>` : ''}
<script>${JS_FLAG}</script>
<script defer src="${assets.app}"></script>
${page.data.htmx ? `<script defer src="${assets.htmx}"></script>` : ''}
<script defer src="${assets.focus}"></script>
<script defer src="${assets.alpine}"></script>
<script type="application/ld+json">${jsonLd(ctx)}</script>
</head>`;
}

/* ---------- Nawigacja ---------- */
/** Katalog pokładów i formularze (skanowanie tylko w PL) — strony, które istnieją w tym języku */
const catalogLinks = (ctx) => ['catalog', 'scan', 'quote'].map((key) => ctx.byKey(key, ctx.lang)).filter(Boolean)
  .map((p) => ({ key: p.data.key, label: p.data.menuLabel ?? p.data.title, url: p.url }));

/** Strona zbiorcza pozycji z podmenu (np. „Pokłady VENDECK” → /vendeck/), jeśli istnieje */
const hubPage = (ctx, item) => (item.key ? ctx.byKey(item.key, ctx.lang) : null);

const isCurrent = (ctx, item) => item.key === ctx.page.data.key || (item.children ?? []).some((c) => c.key === ctx.page.data.key);

/** Przełącznik języka — lista rozwijana z nazwami języków w ich własnych językach (Polski, English, Deutsch, Čeština).
 *  id — unikalny w obrębie strony; up — lista otwiera się nad przyciskiem (stopka, menu mobilne); alignRight — wyrównanie do prawej krawędzi */
function langSwitch(ctx, cls = '', id = 'lang', { up = false, alignRight = false } = {}) {
  const cur = ctx.site.languages[ctx.lang];
  const items = Object.entries(ctx.site.languages).map(([l, L]) => {
    const target = ctx.translations(ctx.page).find((p) => p.lang === l) ?? ctx.byKey('home', l);
    return `<a href="${target.url}" hreflang="${l}" lang="${l}" ${l === ctx.lang ? 'aria-current="true" ' : ''}class="flex items-center justify-between rounded-sm px-4 py-3 text-nav font-medium transition hover:bg-paper focus-visible:bg-paper aria-[current=true]:bg-paper aria-[current=true]:font-semibold">${esc(L.name)}</a>`;
  }).join('');
  return `<div class="relative ${cls}" x-data="dropdown" @keydown.escape.stop="close(true)" @click.outside="close()">
  <button type="button" x-ref="btn" @click="toggle()" @keydown.arrow-down.prevent="openFocus()" :aria-expanded="open" aria-controls="${id}" aria-label="${esc(ctx.t.langSwitch)}: ${esc(cur.name)}" class="inline-flex items-center gap-1 transition hover:opacity-70"><span lang="${ctx.lang}">${esc(cur.name)}</span> ${icon('chevron-down', 'size-3.5 transition duration-300')}</button>
  <div id="${id}" x-ref="panel" x-cloak x-show="open" x-transition:enter="transition duration-300 ease-out-soft" x-transition:enter-start="opacity-0 ${up ? '' : '-'}translate-y-2" x-transition:leave="transition duration-150" x-transition:leave-end="opacity-0"
    @keydown.arrow-down.prevent="$focus.wrap().next()" @keydown.arrow-up.prevent="$focus.wrap().previous()" @keydown.home.prevent="$focus.first()" @keydown.end.prevent="$focus.last()"
    class="absolute ${alignRight ? 'right-0' : 'left-0'} ${up ? 'bottom-full mb-3' : 'top-full mt-3'} z-30 w-44 rounded-md bg-white p-2 text-left text-navy shadow-2xl shadow-navy/20">${items}</div>
</div>`;
}

/** Główna nawigacja desktop. id — unikalny prefiks (nagłówek w hero / przyklejony) */
function desktopNav(ctx, id, dark) {
  const items = ctx.site.menu[ctx.lang].map((item) => {
    const cur = isCurrent(ctx, item);
    const under = cur ? 'underline decoration-2 underline-offset-[6px] ' + (dark ? 'decoration-brand' : 'decoration-white/70') : 'hover:opacity-70';
    if (item.children) {
      const panel = `${id}-${item.key}`;
      return `<div class="relative" x-data="dropdown" @keydown.escape.stop="close(true)" @click.outside="close()" @mouseleave="leave()" @mouseenter="enter()">
  <button type="button" x-ref="btn" @click="toggle()" @keydown.arrow-down.prevent="openFocus()" :aria-expanded="open" aria-controls="${panel}" class="inline-flex items-center gap-1 transition ${under}">${esc(item.label)} ${icon('chevron-down', 'size-3.5 transition duration-300')}</button>
  <div id="${panel}" x-ref="panel" x-cloak x-show="open" x-transition:enter="transition duration-300 ease-out-soft" x-transition:enter-start="opacity-0 translate-y-2" x-transition:leave="transition duration-150" x-transition:leave-end="opacity-0"
    @keydown.arrow-down.prevent="$focus.wrap().next()" @keydown.arrow-up.prevent="$focus.wrap().previous()" @keydown.home.prevent="$focus.first()" @keydown.end.prevent="$focus.last()"
    class="absolute -left-4 top-full z-30 mt-3 w-72 rounded-md bg-white p-2 text-navy shadow-2xl shadow-navy/20">
    ${hubPage(ctx, item) ? `<a href="${pageUrl(ctx, item.key)}" ${item.key === ctx.page.data.key ? 'aria-current="page" ' : ''}class="mb-1 flex items-center justify-between rounded-sm border-b border-line px-4 py-3 text-nav font-semibold transition hover:bg-paper focus-visible:bg-paper aria-[current=page]:bg-paper">${esc(item.label)}${icon('arrow-right', 'size-4 opacity-50')}</a>` : ''}
    ${item.children.map((c) => `<a href="${pageUrl(ctx, c.key)}" ${c.key === ctx.page.data.key ? 'aria-current="page" ' : ''}class="flex items-center justify-between rounded-sm px-4 py-3 text-nav font-medium transition hover:bg-paper focus-visible:bg-paper aria-[current=page]:bg-paper aria-[current=page]:font-semibold">${esc(c.label)}${icon('arrow-right', 'size-4 opacity-30')}</a>`).join('')}
  </div>
</div>`;
    }
    return `<a href="${pageUrl(ctx, item.key)}" ${cur ? 'aria-current="page" ' : ''}class="transition ${under}">${esc(item.label)}</a>`;
  });
  return `<nav aria-label="${esc(ctx.t.mainNav)}" class="order-last hidden w-full items-center justify-center gap-x-3.5 whitespace-nowrap text-[15px] lg:gap-x-6 font-semibold md:flex xl:order-none xl:w-auto xl:gap-[18px] xl:text-nav min-[1360px]:gap-6">${items.join('')}</nav>`;
}

/** Od xl logo i przełącznik języka zajmują równe boki (flex-1), dzięki temu menu stoi na środku banera */
function headerBar(ctx, id, dark) {
  const home = pageUrl(ctx, 'home');
  return `<div class="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-nav font-medium">
  ${desktopNav(ctx, id, dark)}
  <div class="xl:order-first xl:flex-1"><a href="${home}" class="inline-block align-middle" aria-label="VENDECK — ${esc(ctx.t.home)}" style="view-transition-name:${id}-logo">${logo(cx('w-auto', dark ? 'h-7 text-navy' : 'h-8 text-white md:h-9'))}</a></div>
  <div class="flex items-center gap-5 whitespace-nowrap xl:flex-1 xl:justify-end">
    ${langSwitch(ctx, 'hidden sm:block', `${id}-lang`, { alignRight: true })}
    <button type="button" @click="$dispatch('menu-open')" class="${cx('grid size-11 place-items-center rounded-full transition md:hidden', dark ? 'bg-navy text-white' : 'bg-white text-navy')}" aria-label="${esc(ctx.t.menuOpen)}" aria-controls="mobile-menu">${icon('menu')}</button>
  </div>
</div>`;
}

/** Nagłówek w hero (biały tekst na zdjęciu) */
export const heroHeader = (ctx) => `<header class="relative z-20 px-5 pt-5 text-white md:px-8 md:pt-6">${headerBar(ctx, 'h', false)}</header>`;

/** Przyklejony nagłówek pokazywany po przewinięciu hero */
function stickyHeader(ctx) {
  return `<div x-data="sticky" x-cloak :class="show ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'"
  class="fixed inset-x-0 top-0 z-40 p-2 transition duration-500 ease-out-soft">
  <div class="rounded-md border border-navy/5 bg-white/85 px-4 py-2.5 text-navy shadow-lg shadow-navy/5 backdrop-blur-xl md:px-6">${headerBar(ctx, 's', true)}</div>
</div>`;
}

function mobileMenu(ctx) {
  const menu = ctx.site.menu[ctx.lang];
  return `<div id="mobile-menu" x-data='{ open: false, sub: ${JSON.stringify(Object.fromEntries(menu.filter((m) => m.children).map((m) => [m.key, isCurrent(ctx, m)])))} }' @menu-open.window="open = true" @keydown.escape.window="open = false"
  x-show="open" x-cloak x-trap.inert.noscroll="open" role="dialog" aria-modal="true" aria-label="${esc(ctx.t.mainNav)}"
  x-transition:enter="transition duration-500 ease-out-soft" x-transition:enter-start="opacity-0 scale-[.98]" x-transition:leave="transition duration-200" x-transition:leave-end="opacity-0"
  class="fixed inset-2 z-50 flex flex-col overflow-y-auto rounded-xl bg-navy p-6 text-white md:hidden">
  <div class="flex items-center justify-between">
    ${logo('h-8 w-auto text-white')}
    <button type="button" @click="open = false" class="grid size-11 place-items-center rounded-full bg-white text-navy" aria-label="${esc(ctx.t.menuClose)}">${icon('x')}</button>
  </div>
  <nav class="mt-10 flex flex-col gap-1 text-[34px] font-medium leading-tight tracking-tight" aria-label="${esc(ctx.t.mainNav)}">
    ${menu.map((item, i) => item.children
      ? `<button type="button" @click="sub.${item.key} = !sub.${item.key}" :aria-expanded="sub.${item.key}" aria-controls="mm-sub-${item.key}" class="flex items-center justify-between text-left">${esc(item.label)} <span class="text-brand transition" :class="sub.${item.key} && 'rotate-45'">${icon('plus', 'size-6')}</span></button>
    <div id="mm-sub-${item.key}" x-show="sub.${item.key}" x-transition.opacity.duration.300ms class="grid grid-cols-2 gap-x-4 gap-y-2 py-3 pl-1 text-base font-normal text-white/70">${hubPage(ctx, item) ? `<a href="${pageUrl(ctx, item.key)}" class="col-span-2 font-medium text-white hover:text-brand aria-[current=page]:text-brand" ${item.key === ctx.page.data.key ? 'aria-current="page"' : ''}>${esc(item.label)}</a>` : ''}${item.children.map((c) => `<a href="${pageUrl(ctx, c.key)}" class="hover:text-white aria-[current=page]:text-brand" ${c.key === ctx.page.data.key ? 'aria-current="page"' : ''}>${esc(c.label)}</a>`).join('')}</div>`
      : `<a href="${pageUrl(ctx, item.key)}" class="transition hover:translate-x-1 aria-[current=page]:text-brand" ${isCurrent(ctx, item) ? 'aria-current="page"' : ''}>${esc(item.label)}</a>`).join('\n    ')}
  </nav>
  <div class="mt-8 grid grid-cols-2 gap-3">
    ${catalogLinks(ctx).slice(0, 2).map((l) => `<a href="${l.url}" class="glass rounded-md p-4 transition hover:bg-white/25"><span class="flex items-center gap-1 text-lg font-medium">${esc(l.label)} ${icon('arrow-right', 'size-4')}</span></a>`).join('')}
  </div>
  <div class="mt-auto flex items-center justify-between pt-8 text-sm">
    ${langSwitch(ctx, '', 'mm-lang', { up: true })}
    <a href="tel:${ctx.site.contact.phoneHref}" class="text-white/70">${esc(ctx.site.contact.phone)}</a>
  </div>
</div>`;
}

/* ---------- Lightbox (wspólny dla galerii i kolorów) ---------- */
// tabindex="-1": po kliknięciu w zdjęcie fokus zostaje w oknie, więc klawisze dalej działają
// aria-disabled zamiast disabled: wyłączony przycisk zgubiłby fokus, a z nim klawisze
const zoomButton = (click, off, label, name) => `<button type="button" @click="${click}" :aria-disabled="${off}" :class="${off} ? 'opacity-40' : 'hover:bg-navy hover:text-white'" class="grid size-11 place-items-center rounded-full border border-navy/30 bg-white transition" aria-label="${esc(label)}">${icon(name)}</button>`;

function lightbox(ctx) {
  return `<div x-data="lightbox" @lb-open.window="show($event.detail)" x-show="open" x-cloak x-trap.inert.noscroll="open"
  @keydown="zoomKey($event)" @resize.window="place(x, y)"
  @keydown.escape.prevent="z > 1 ? unzoom() : close()" @keydown.arrow-right.prevent="next()" @keydown.arrow-left.prevent="prev()" @keydown.home.prevent="go(0)" @keydown.end.prevent="go(items.length - 1)"
  @touchstart.passive="tx = $event.touches[0].clientX" @touchend.passive="swipe($event.changedTouches[0].clientX)"
  x-transition.opacity.duration.300ms role="dialog" aria-modal="true" tabindex="-1" :aria-label="current.caption"
  class="fixed inset-0 z-[60] flex flex-col bg-white text-navy outline-none">
  <div class="absolute right-5 top-3 z-10 flex flex-row-reverse gap-2 md:right-8 md:flex-col">
    <button type="button" @click="close()" class="grid size-11 place-items-center rounded-full bg-navy text-white transition hover:bg-navy-deep" aria-label="${esc(ctx.t.close)}">${icon('x')}</button>
    ${zoomButton('zoomStep(1)', 'z >= zMax', ctx.t.zoomIn, 'zoom-in')}
    ${zoomButton('zoomStep(-1)', 'z <= 1', ctx.t.zoomOut, 'zoom-out')}
  </div>
  <div x-ref="stage" class="relative flex min-h-0 flex-1 touch-none select-none items-center justify-center overflow-hidden px-5 pb-4 pt-18 md:px-24 md:pb-6 md:pt-10" @click.self="if (!moved) close()"
    @pointerdown="grab($event)" @pointermove="drag($event)" @pointerup="release($event)" @pointercancel="release($event)" @wheel.prevent="wheel($event)"
    @gesturestart.prevent="pinch($event)" @gesturechange.prevent="pinch($event)">
    <img x-ref="img" draggable="false" @click="tap($event)" :src="current.src" :srcset="current.srcset" :sizes="z > 1 ? '270vw' : '90vw'" :alt="current.caption" :width="current.w" :height="current.h" @load="loaded = true"
      :class="[loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[.98]', live ? 'transition-none' : 'transition duration-500 ease-out-soft', z > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in']"
      :style="{ transform: 'translate(' + x + 'px, ' + y + 'px) scale(' + z + ')' }" class="max-h-full w-auto max-w-full rounded-lg object-contain">
  </div>
  <div class="mx-5 grid items-center gap-4 border-t border-navy/10 py-5 md:mx-8 md:grid-cols-[1fr_minmax(0,auto)_1fr] md:gap-6 md:py-6">
    <div class="hidden flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted lg:pointer-fine:flex" aria-hidden="true">
      <span class="flex items-center gap-1.5" x-show="items.length > 1"><kbd class="key">${icon('chevron-left', 'size-4')}</kbd><kbd class="key">${icon('chevron-right', 'size-4')}</kbd><span class="ml-1">${esc(ctx.t.keysNavigate)}</span></span>
      <span class="hidden items-center gap-1.5 min-[1360px]:flex"><kbd class="key">+</kbd><kbd class="key">−</kbd><span class="ml-1">${esc(ctx.t.zoom)}</span></span>
      <span class="flex items-center gap-1.5"><kbd class="key">Esc</kbd><span class="ml-1">${esc(ctx.t.close)}</span></span>
    </div>
    <div class="min-w-0 text-center md:col-start-2" aria-live="polite">
      <p class="text-lg font-medium leading-tight tracking-tight md:text-2xl" x-text="heading"></p>
      <p class="mt-1 text-base leading-snug text-navy/70 md:text-lg" x-show="detail" x-text="detail"></p>
      <p class="mt-1.5 text-sm text-muted" x-show="current.note" x-text="current.note"></p>
    </div>
    <div class="flex items-center justify-center gap-3 md:col-start-3 md:justify-end" x-show="items.length > 1">
      <span class="mr-2 whitespace-nowrap text-base tabular-nums text-muted"><span class="font-medium text-navy" x-text="i + 1"></span> / <span x-text="items.length"></span></span>
      <button type="button" @click="prev()" class="grid size-12 place-items-center rounded-full border border-navy/30 transition hover:bg-navy hover:text-white" aria-label="${esc(ctx.t.prev)}">${icon('chevron-left')}</button>
      <button type="button" @click="next()" class="grid size-12 place-items-center rounded-full bg-navy text-white transition hover:bg-navy-deep" aria-label="${esc(ctx.t.next)}">${icon('chevron-right')}</button>
    </div>
  </div>
</div>`;
}

/* ---------- Okruszki ---------- */
export function breadcrumbItems(ctx) {
  const { page, lang } = ctx;
  if (page.isHome || page.data.noindex) return [];
  const list = [{ label: ctx.t.home, url: pageUrl(ctx, 'home') }];
  const parent = ctx.site.menu[lang].find((m) => (m.children ?? []).some((c) => c.key === page.data.key));
  if (parent) list.push({ label: parent.label, url: pageUrl(ctx, hubPage(ctx, parent) ? parent.key : parent.children[0].key) });
  const chain = [];
  for (let key = page.data.parent; key; ) {
    const pp = ctx.byKey(key, lang);
    if (!pp) break;
    chain.unshift({ label: pp.data.title, url: pp.url });
    key = pp.data.parent;
  }
  const parentUrl = parent ? list.at(-1).url : null;
  list.push(...chain.filter((c) => c.url !== parentUrl));
  list.push({ label: page.data.title, url: page.url });
  return list;
}

function breadcrumbs(ctx) {
  const items = breadcrumbItems(ctx);
  if (items.length < 2) return '';
  return `<nav aria-label="${esc(ctx.t.breadcrumbs)}" class="px-5 pt-4 text-sm text-muted md:px-10"><ol class="flex flex-wrap items-center gap-2">${items.map((c, i) =>
    i === items.length - 1 ? `<li aria-current="page" class="text-navy">${esc(c.label)}</li>` : `<li><a href="${c.url}" class="hover:text-navy">${esc(c.label)}</a></li><li aria-hidden="true">/</li>`).join('')}</ol></nav>`;
}

/* ---------- Hero podstron ---------- */
/** Granatowy pas jak w katalogu, tytuł w miejscu wyszukiwarki (min-h = wysokość jej pola, żeby oba pasy były równe) */
function pageHero(ctx) {
  const title = ctx.page.data.heading ?? ctx.page.data.title;
  // Długie pytania z FAQ mniejszym stopniem, żeby pas nie rósł
  const size = title.length > 45 ? 'text-[clamp(22px,2.5vw,34px)]' : 'text-[clamp(28px,4vw,52px)]';
  return `<section class="relative isolate z-10 rounded-xl bg-navy pb-5 md:rounded-2xl md:pb-6">${heroHeader(ctx)}
  <div class="mt-5 flex min-h-17 items-center justify-center px-5 md:px-10">
    <h1 class="text-balance text-center ${size} font-medium leading-none tracking-heading text-paper">${esc(title)}</h1>
  </div>
</section>`;
}

/** Katalog: niski granatowy pas z menu i wyszukiwarką; z-10, żeby lista wyników zasłaniała treść pod nim */
const catalogHero = (ctx) => `<section class="relative isolate z-10 rounded-xl bg-navy pb-5 md:rounded-2xl md:pb-6">${heroHeader(ctx)}${catalogBar(ctx)}</section>`;

/** Tytuł strony katalogu pod hero: na liście marek tylko dla czytników i wyszukiwarek, na stronie pokładu jest w karcie produktu */
function catalogTitle(ctx) {
  const { catalog, data } = ctx.page;
  if (catalog?.kind === 'deck') return '';
  return `<h1 class="${catalog ? 'mb-6 text-balance text-center text-2xl font-medium tracking-tight md:text-3xl' : 'sr-only'}">${esc(data.heading ?? data.title)}</h1>`;
}

/* ---------- Stopka ---------- */
function footer(ctx) {
  const { site, lang, t } = ctx;
  const c = site.contact;
  const menu = site.menu[lang];
  const decks = menu.find((m) => m.key === 'decks');
  const col = (title, links, raw = false) => `<div><p class="${raw ? 'text-sm font-medium text-brand' : 'text-xs font-medium uppercase tracking-label text-brand'}">${esc(title)}</p><ul class="mt-5 space-y-3">${links.join('')}</ul></div>`;
  const li = (href, label) => `<li><a href="${href}" class="text-white/80 transition hover:text-white">${esc(label)}</a></li>`;
  return `<footer class="p-2 md:p-3">
  <div class="overflow-hidden rounded-xl bg-navy px-6 pb-8 pt-16 text-white md:rounded-2xl md:px-12 md:pt-24">
    <div class="grid gap-12 lg:grid-cols-12">
      <div class="lg:col-span-6" data-reveal>
        <p class="text-[clamp(40px,6vw,84px)] font-medium leading-[.92] tracking-[-0.04em]">${ctx.t.footerCta}</p>
        <div class="mt-10 flex flex-col gap-3 text-xl md:text-2xl">
          <a href="mailto:${c.mail}" class="group inline-flex items-center gap-3">${icon('mail', 'size-6 text-brand')}<span class="underline decoration-white/20 underline-offset-8 transition group-hover:decoration-brand">${esc(c.mail)}</span></a>
          <a href="tel:${c.phoneHref}" class="group inline-flex items-center gap-3">${icon('phone', 'size-6 text-brand')}<span class="underline decoration-white/20 underline-offset-8 transition group-hover:decoration-brand">${esc(c.phone)}</span></a>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-10 text-base sm:grid-cols-3 lg:col-span-6">
        ${col(decks.label, [...(hubPage(ctx, decks) ? [decks] : []), ...decks.children].map((x) => li(pageUrl(ctx, x.key), x === decks ? ctx.t.overview : x.label)))}
        ${col('VENDECK', [...menu.filter((m) => m.key !== 'decks' && m.key !== 'catalog'), { key: 'process', label: ctx.byKey('process', lang).data.title }].map((x) => li(pageUrl(ctx, x.key), x.label)))}
        ${col(ctx.byKey('catalog', lang)?.data.title ?? '', catalogLinks(ctx).map((l) => li(l.url, l.label)))}
      </div>
    </div>
    <div class="mt-16 grid gap-8 border-t border-white/10 pt-8 text-sm leading-relaxed text-white/70 md:grid-cols-3">
      <address class="not-italic"><span class="text-white">${esc(t.production)}</span><br>${esc(c.companyName)}<br>${esc(c.street)}, ${esc(c.zip)} ${esc(c.city)}<br><a href="${c.mapsLink}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-white/80 underline-offset-4 hover:underline">${icon('pin', 'size-4')} Google Maps</a></address>
      <p><span class="text-white">${esc(t.registration)}</span><br>${esc(c.registration.name)}<br>${esc(c.registration.street)}, ${esc(c.registration.zip)} ${esc(c.registration.city)}<br>${esc(t.nip)}: ${esc(c.registration.nip)}</p>
      <div class="flex flex-col gap-4 md:items-end">
        ${site.social.facebook ? `<a href="${site.social.facebook}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 text-white/80 hover:text-white">${facebookIcon()} Facebook</a>` : ''}
        ${langSwitch(ctx, 'text-white', 'footer-lang', { up: true, alignRight: true })}
      </div>
    </div>
    <div class="mt-12 flex flex-col justify-between gap-4 text-sm text-white/70 md:flex-row md:items-end">
      <p>© ${new Date().getFullYear()} ${esc(c.companyName.replace(/\.$/, ''))}. ${esc(t.rights)}${ctx.byKey('privacy', 'pl') ? ` <a href="${ctx.byKey('privacy', 'pl').url}" class="underline decoration-white/20 underline-offset-4 transition hover:text-white hover:decoration-white">${esc(t.privacyLink)}</a>` : ''}</p>
      ${logo('h-8 w-auto text-white md:h-12')}
    </div>
  </div>
</footer>`;
}

/* ---------- Szkielet dokumentu ---------- */
function shell(ctx, main) {
  return `<!DOCTYPE html>
<html lang="${ctx.lang}">
${head(ctx)}
<body x-data>
<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:shadow-xl">${esc(ctx.t.skip)}</a>
${ctx.page.data.layout === 'plain' ? '' : stickyHeader(ctx)}
${mobileMenu(ctx)}
${main}
${footer(ctx)}
${ctx.page.catalog?.kind === 'model' ? deckModal(ctx) : ''}
${lightbox(ctx)}
</body>
</html>`;
}

/* ---------- Layouty ---------- */
function deckAside(ctx) {
  const decks = ctx.site.menu[ctx.lang].find((m) => m.key === 'decks');
  return `<aside class="lg:col-span-3">
  <div class="sticky top-24 space-y-3">
    <nav aria-label="${esc(decks.label)}" class="space-y-1 rounded-lg bg-white p-2">
      ${[...(hubPage(ctx, decks) ? [decks] : []), ...decks.children].map((c) => `<a href="${pageUrl(ctx, c.key)}" ${c.key === ctx.page.data.key ? 'aria-current="page"' : ''} class="group flex items-center justify-between gap-3 rounded-md px-4 py-3 text-lg font-medium leading-snug text-navy transition hover:bg-paper aria-[current=page]:bg-navy aria-[current=page]:text-white">${esc(c.label)} ${icon('arrow-right', 'size-4 shrink-0 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 group-aria-[current=page]:opacity-100')}</a>`).join('')}
    </nav>
    ${catalogLinks(ctx).slice(0, 1).map((l) => `<a href="${l.url}" class="group mt-6 block px-6">
      <span class="eyebrow">${esc(ctx.t.catalogEyebrow)}</span>
      <span class="mt-2 flex items-center gap-2 text-xl font-medium tracking-tight">${esc(l.label)} ${icon('arrow-right', 'size-5 transition group-hover:translate-x-1')}</span>
    </a>`).join('')}
  </div>
</aside>`;
}

export const LAYOUTS = {
  home: (ctx, body) => shell(ctx, `<main id="main">${body}</main>`),

  page: (ctx, body) => isCatalogPage(ctx.page) ? shell(ctx, `<div class="relative z-10 p-2 md:p-3">${catalogHero(ctx)}${breadcrumbs(ctx)}</div>
<main id="main" class="mx-auto max-w-[1400px] px-5 pb-20 pt-6 md:px-8 md:pb-32">${catalogTitle(ctx)}${body}</main>`) : shell(ctx, `<div class="p-2 md:p-3">${pageHero(ctx)}${breadcrumbs(ctx)}</div>
<main id="main" class="mx-auto max-w-[1400px] px-5 pb-20 pt-6 md:px-8 md:pb-32 md:pt-10">${body}</main>`),

  deck: (ctx, body) => shell(ctx, `<div class="p-2 md:p-3">${pageHero(ctx)}${breadcrumbs(ctx)}</div>
<main id="main" class="mx-auto grid max-w-[1400px] gap-16 px-5 pb-20 pt-6 md:px-8 md:pb-32 md:pt-10 lg:grid-cols-12 lg:gap-20">
  <div class="order-first lg:order-last lg:col-span-9">${body}</div>
  ${deckAside(ctx)}
</main>`),

  plain: (ctx, body) => shell(ctx, `<main id="main" class="p-2 md:p-3"><section class="relative overflow-hidden rounded-xl bg-navy md:rounded-2xl">${heroHeader(ctx)}<div class="px-5 pb-16 pt-24 text-white md:px-8">${body}</div></section></main>`),
};

export const layoutCodes = { heroHeader: (ctx) => heroHeader(ctx) };

export { renderShortcodes };
