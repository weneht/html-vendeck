// Strona pokładu (karta produktu): podgląd, wybór koloru, wzoru i stylu frezowania, przejście do formularza z wybraną konfiguracją.
// Ta sama treść (#deck-product) otwiera się w pełnoekranowym oknie na stronie modelu — app.js pobiera ją z adresu strony pokładu.
import { esc } from './util.mjs';
import { foamPair } from './foam.mjs';
import { fullImage, icon, picture } from './components.mjs';
import { T as CT, deckTitle, imgKey, leadUrl, modelTitle, scanOrQuote, swatch } from './catalog.mjs';

const T = {
  pl: {
    colour: 'Kolor', pattern: 'Wzór', style: 'Styl frezowania', choose: 'do wyboru',
    colourHint: 'Kolor wierzchu / kolor fugi', config: 'Twoja konfiguracja', views: 'Podgląd pokładu',
    noPreview: 'Tego zestawienia nie mamy jeszcze na wizualizacji tej łodzi. Pokażemy je w projekcie, zanim cokolwiek wytniemy.',
    screen: 'Kolory na ekranie mają charakter poglądowy.',
    close: 'Zamknij', loading: 'Wczytuję pokład…', see: 'Zobacz pokład i opcje',
  },
  en: {
    colour: 'Colour', pattern: 'Pattern', style: 'Milling style', choose: 'your choice',
    colourHint: 'Top colour / groove colour', config: 'Your configuration', views: 'Deck preview',
    noPreview: "We don't have a visualisation of this boat in this combination yet. We'll show it in the design before we cut anything.",
    screen: 'Colours on screen are for illustration only.',
    close: 'Close', loading: 'Loading the deck…', see: 'See the deck and options',
  },
  de: {
    colour: 'Farbe', pattern: 'Muster', style: 'Frässtil', choose: 'frei wählbar',
    colourHint: 'Deckfarbe / Fugenfarbe', config: 'Ihre Konfiguration', views: 'Deckvorschau',
    noPreview: 'Für diese Kombination gibt es noch keine Visualisierung dieses Bootes. Wir zeigen sie Ihnen im Entwurf, bevor wir etwas schneiden.',
    screen: 'Die Farben auf dem Bildschirm dienen nur zur Orientierung.',
    close: 'Schließen', loading: 'Deck wird geladen…', see: 'Deck und Optionen ansehen',
  },
  cs: {
    colour: 'Barva', pattern: 'Vzor', style: 'Styl frézování', choose: 'na výběr',
    colourHint: 'Barva povrchu / barva spáry', config: 'Vaše konfigurace', views: 'Náhled paluby',
    noPreview: 'Tuto kombinaci zatím nemáme na vizualizaci této lodi. Ukážeme ji v návrhu, dřív než cokoli vyřízneme.',
    screen: 'Barvy na obrazovce jsou pouze orientační.',
    close: 'Zavřít', loading: 'Načítám palubu…', see: 'Zobrazit palubu a možnosti',
  },
};

const illustrative = (ctx) => `<span class="pointer-events-none absolute inset-x-4 bottom-3 text-center text-xs text-muted">${esc(CT[ctx.lang].illustrative)}</span>`;

/** Kafel pokładu na stronie modelu — link do strony pokładu (z JS: okno pełnoekranowe).
 *  Miniatura bez notki „Wizualizacja poglądowa” (norma deck-drawing-protection) — notka jest na stronie pokładu i w powiększeniu */
export function deckTile(ctx, deck, model, brand, url, tall) {
  const t = T[ctx.lang];
  const title = deckTitle(brand, model, deck);
  // Tytuł w dwóch liniach: łódź i nazwa pokładu („MAXUS 33” / „Kokpit (1-19)”)
  const boat = modelTitle(brand, model);
  const name = title.startsWith(`${boat} `) ? title.slice(boat.length + 1) : '';
  const key = imgKey(ctx, deck.variants.find((v) => v.image)?.image ?? deck.realization_images[0]);
  const dots = deck.variants.map((v) => `<span class="flex -space-x-1" title="${esc(v.label)}">${swatch(v.top_color?.hex, '')}${swatch(v.bottom_color?.hex, '')}</span>`).join('');
  const patterns = [...new Set(deck.variants.map((v) => v.pattern).filter(Boolean))].join(', ');
  return `<a href="${url}" data-deck class="group card-hover flex flex-col overflow-hidden rounded-lg bg-white" data-reveal
  x-show="filter === '' || ${esc(JSON.stringify(deck.deck_brands))}.includes(filter)">
  <span class="relative block ${tall ? 'aspect-[5/4]' : 'aspect-[5/3]'} w-full p-4">${key ? picture(ctx, key, { alt: title, cls: 'absolute inset-4', img: 'size-full object-contain', sizes: '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw' }) : `<span class="grid size-full place-items-center text-muted">${icon('file', 'size-8 opacity-40')}</span>`}</span>
  <span class="flex flex-1 flex-col items-center p-6 text-center">
    <span class="eyebrow">${esc(deck.deck_brands.join(', '))}</span>
    <span class="mt-1 text-2xl font-medium leading-tight tracking-tight">${esc(name ? boat : title)}${name ? ` <span class="block text-muted">${esc(name)}</span>` : ''}</span>
    <span class="mt-3 flex flex-wrap items-center justify-center gap-3 text-base text-muted">${dots}${esc(patterns)}</span>
    <span class="mt-auto flex items-center gap-2 pt-6 font-medium">${esc(t.see)} ${icon('arrow-right', 'size-5 transition group-hover:translate-x-1')}</span>
  </span>
</a>`;
}

/** Treść strony pokładu */
export function deckBody(ctx) {
  const { brand, model, deck } = ctx.page.catalog;
  const t = T[ctx.lang];
  const ct = CT[ctx.lang];
  const title = deckTitle(brand, model, deck);
  const webp = (src) => fullImage(ctx, src).href;

  // Opcje dotyczą pianki VENDECK; pokład innej marki pokazuje tylko swoje warianty
  const own = deck.variants.some((v) => v.deck_brand === 'vendeck');
  const colours = own ? ctx.colors.items.filter((c) => c.src).map((c) => ({ name: c.name, src: c.src, hex: foamPair(c.name) })) : [];
  const patterns = own ? ctx.options.patterns.map((p) => ({ code: p.code, name: p[ctx.lang] ?? '', src: p.src })) : [];
  const styles = own ? ctx.options.styles : [];
  // Wariant z kolorem lub wzorem spoza listy (np. nowy w fabo) też musi dać się wybrać
  for (const v of deck.variants) {
    if (v.colors_label && !colours.some((c) => c.name === v.colors_label)) colours.unshift({ name: v.colors_label, hex: [v.top_color?.hex, v.bottom_color?.hex] });
    if (v.pattern && !patterns.some((p) => p.code === v.pattern)) patterns.unshift({ code: v.pattern, name: '' });
  }

  const variants = deck.variants.map((v) => ({ color: v.colors_label ?? '', pattern: v.pattern ?? '', style: v.style ?? '', image: Boolean(imgKey(ctx, v.image)) }));
  const first = variants[0] ?? { color: '', pattern: '', style: '' };
  // Mapy kolorów: wzór → plik; pary hex potrzebne tylko do ich kolorowania
  const maps = Object.fromEntries((deck.color_maps ?? []).filter((m) => ctx.colorMaps[m.image]).map((m) => [m.pattern, ctx.colorMaps[m.image].src]));
  const lead = { model: model.id, deck: deck.id };
  const config = {
    variants,
    maps,
    hex: Object.keys(maps).length ? Object.fromEntries(colours.filter((c) => c.hex.every(Boolean)).map((c) => [c.name, c.hex])) : {},
    images: {
      color: Object.fromEntries(colours.filter((c) => c.src).map((c) => [c.name, webp(c.src)])),
      pattern: Object.fromEntries(patterns.filter((p) => p.src).map((p) => [p.code, webp(p.src)])),
      style: Object.fromEntries(styles.map((s) => [s.code, webp(s.src)])),
    },
    names: Object.fromEntries(patterns.map((p) => [p.code, p.name])),
  };

  const sizes = '(min-width:768px) 55vw, 100vw';
  const zoom = (url, caption, note) => {
    const key = imgKey(ctx, url);
    if (!key) return `<span class="grid size-full place-items-center text-muted">${icon('file', 'size-10 opacity-40')}</span>`;
    const f = fullImage(ctx, key);
    return `<a href="${f.href}" data-lb="deck-${deck.id}" data-srcset="${f.srcset}" data-caption="${esc(caption)}"${note ? ` data-note="${esc(ct.illustrative)}"` : ''} data-w="${f.w}" data-h="${f.h}" class="block size-full cursor-zoom-in ${note ? 'p-4 pb-10 md:p-8 md:pb-12' : ''}" aria-label="${esc(ct.enlarge)}: ${esc(caption)}">${picture(ctx, key, { alt: caption, cls: 'block size-full', img: 'size-full object-contain', sizes })}</a>${note ? illustrative(ctx) : ''}`;
  };
  const main = deck.variants.map((v, i) => `<div class="absolute inset-0" x-show="photo === null && view === 'render' && shown === ${i}"${i ? ' x-cloak' : ''}>${zoom(v.image, `${title} — ${v.label}`, true)}</div>`).join('')
    + deck.realization_images.map((url, i) => `<div class="absolute inset-0" x-show="photo === ${i}" x-cloak>${zoom(url, ct.realization(title, i + 1), false)}</div>`).join('');
  // Zestawienie bez gotowej wizualizacji: próbki wybranego koloru, wzoru i stylu
  const sample = (kind, cls) => `<img x-show="img('${kind}')" :src="img('${kind}')" :alt="${kind}" class="${cls}">`;
  const samples = `<div class="absolute inset-0 flex flex-col p-6 md:p-10" x-show="photo === null && view === 'samples'" x-cloak>
      <div class="grid min-h-0 flex-1 grid-cols-2 place-items-center gap-6">
        ${sample('color', 'max-h-full w-full max-w-64 object-contain')}
        <div class="flex w-full flex-col items-center gap-6">${sample('pattern', 'w-full max-w-80 object-contain')}${sample('style', 'w-3/4 max-w-56 object-contain')}</div>
      </div>
      <p class="mx-auto mt-4 max-w-lg text-center text-base text-muted" aria-live="polite">${esc(t.noPreview)}</p>
    </div>`;

  // Wybrane zestawienie pokolorowane z mapy; obraz składa app.js (tint)
  const label = `${esc(JSON.stringify(`${title} — VENDECK · `))} + color + ' · ' + pattern`;
  const tinted = Object.keys(maps).length ? `<div class="absolute inset-0" x-show="photo === null && view === 'map'" x-cloak>
      <a :href="tinted.src" data-lb="deck-${deck.id}" :data-w="tinted.w" :data-h="tinted.h" :data-caption="${label}" data-note="${esc(ct.illustrative)}" :aria-label="${esc(JSON.stringify(`${ct.enlarge}: `))} + ${label}" class="block size-full cursor-zoom-in p-4 pb-10 md:p-8 md:pb-12"><img :src="tinted.src" alt="" class="size-full object-contain"></a>${illustrative(ctx)}
    </div>` : '';

  const thumb = (url, active, click, label) => {
    const key = imgKey(ctx, url);
    return `<button type="button" @click="${click}" :aria-pressed="${active}" :class="${active} ? 'border-navy' : 'border-transparent hover:border-navy/30'" class="size-20 shrink-0 rounded-md border-2 bg-white p-1.5 transition" title="${esc(label)}" aria-label="${esc(label)}">${key ? picture(ctx, key, { alt: '', cls: 'block size-full', img: 'size-full object-contain', sizes: '80px' }) : icon('file', 'mx-auto size-6 opacity-40')}</button>`;
  };
  const thumbs = deck.variants.length + deck.realization_images.length > 1
    ? `<div class="mt-3 flex flex-wrap gap-3" role="group" aria-label="${esc(t.views)}">${deck.variants.map((v, i) => thumb(v.image, `photo === null && variant === ${i}`, `useVariant(${i})`, v.label)).join('')}${deck.realization_images.map((url, i) => thumb(url, `photo === ${i}`, `photo = ${i}`, ct.realizationN(i + 1))).join('')}</div>`
    : '';

  const tile = (kind, value) => `type="button" @click="pick('${kind}', $el.dataset.value)" data-value="${esc(value)}" :aria-pressed="${kind} === $el.dataset.value" :class="${kind} === $el.dataset.value ? 'border-navy' : 'border-transparent hover:border-navy/30'"`;
  const group = (label, kind, valueExpr, initial, hint, body) => `<section class="border-t border-navy/10 pt-6">
      <h2 class="flex flex-wrap items-baseline gap-x-2 text-lg font-medium">${esc(label)}: <span class="font-normal text-muted" x-text="${valueExpr} || ${esc(JSON.stringify(t.choose))}">${esc(initial || t.choose)}</span></h2>
      ${hint ? `<p class="mt-1 text-sm text-muted">${esc(hint)}</p>` : ''}
      <div class="mt-4 grid ${kind === 'color' ? 'grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-6 xl:grid-cols-8' : kind === 'pattern' ? 'grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-3 xl:grid-cols-4' : 'grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5'}" role="group" aria-label="${esc(label)}">${body}</div>
    </section>`;
  const colourTiles = colours.map((c) => `<button ${tile('color', c.name)} class="aspect-square rounded-sm border-2 bg-white p-1 transition" title="${esc(c.name)}" aria-label="${esc(c.name)}">${c.src ? picture(ctx, c.src, { alt: '', cls: 'block size-full', img: 'size-full object-contain', sizes: '64px' }) : `<span class="flex justify-center -space-x-1">${swatch(c.hex[0], '')}${swatch(c.hex[1], '')}</span>`}</button>`).join('');
  const imageTile = (kind, o, name) => `<button ${tile(kind, o.code)} class="flex flex-col justify-between rounded-sm border-2 bg-white p-2.5 text-left transition">${o.src ? picture(ctx, o.src, { alt: '', cls: 'block w-full', img: 'h-auto w-full', sizes: '160px' }) : ''}<span class="mt-2 block text-sm leading-tight"><span class="font-medium">${esc(o.code)}</span>${name ? ` <span class="text-muted">${esc(name)}</span>` : ''}</span></button>`;

  const kind = scanOrQuote(ctx);
  const cta = (k, label, cls) => {
    const base = leadUrl(ctx, k, lead);
    return `<a href="${leadUrl(ctx, k, { ...lead, color: first.color, pattern: first.pattern, style: first.style })}" :href="leadHref(${esc(JSON.stringify(base))})" class="${cls} w-full">${esc(label)}</a>`;
  };
  const patternName = patterns.find((p) => p.code === first.pattern)?.name;
  const patternLabel = [first.pattern, patternName].filter(Boolean).join(' — ');
  const materials = ctx.catalog.langs[ctx.lang].materials;

  return `<div id="deck-product" data-title="${esc(title)}" x-data="deckProduct(${esc(JSON.stringify(config))})" class="grid gap-8 md:grid-cols-12 lg:gap-12">
  <div class="md:col-span-6 lg:col-span-7">
    <div class="md:sticky md:top-24">
      <div class="relative aspect-square w-full overflow-hidden rounded-lg bg-white md:aspect-auto md:h-[min(74vh,780px)]">${main}${tinted}${samples}</div>
      ${thumbs}
    </div>
  </div>
  <div class="space-y-7 md:col-span-6 lg:col-span-5">
    <div>
      <p class="eyebrow">${esc(deck.deck_brands.join(', '))}${model.years ? ` · ${esc(model.years)}` : ''}</p>
      <h1 class="mt-2 text-balance text-3xl font-medium leading-tight tracking-tight md:text-4xl">${esc(title)}</h1>
      ${deck.description ? `<p class="mt-4 text-lg leading-snug text-navy/75">${esc(deck.description).replace(/\n/g, '<br>')}</p>` : ''}
    </div>
    ${colours.length ? group(t.colour, 'color', 'color', first.color, t.colourHint, colourTiles) : ''}
    ${patterns.length ? group(t.pattern, 'pattern', 'patternLabel', patternLabel, '', patterns.map((p) => imageTile('pattern', p, p.name)).join('')) : ''}
    ${styles.length ? group(t.style, 'style', 'style', first.style, '', styles.map((s) => imageTile('style', s, '')).join('')) : ''}
    <section class="rounded-lg bg-white p-6">
      <p class="text-center text-sm text-muted">${esc(t.config)}</p>
      <p class="mt-1 text-balance text-center text-xl font-medium tracking-tight" aria-live="polite" x-text="summary">${esc([first.color, first.pattern, first.style].filter(Boolean).join(' · '))}</p>
      <div class="mt-5 flex flex-col gap-3">
        ${cta('quote', ct.quote, 'btn-dark')}
        ${kind === 'scan' ? cta('scan', ct.scan, 'btn-outline') : ''}
      </div>
      <p class="mt-4 text-center text-sm text-muted">${esc(t.screen)}</p>
    </section>
    ${materials.length ? `<p class="text-base text-muted">${esc(ct.otherMaterial)} ${materials.map((m) => `<a href="${leadUrl(ctx, 'quote', { ...lead, material: m.slug })}" class="font-medium text-navy underline decoration-brand decoration-2 underline-offset-4 hover:decoration-navy">${esc(m.name)}</a>`).join(', ')}</p>` : ''}
  </div>
</div>`;
}

/** Pełnoekranowe okno pokładu (strona modelu); treść pobiera app.js ze strony pokładu */
export function deckModal(ctx) {
  const t = T[ctx.lang];
  const { brand, model } = ctx.page.catalog;
  return `<div x-data="deckModal" x-show="open" x-cloak x-trap.inert.noscroll="open" @keydown.escape="close()" role="dialog" aria-modal="true" :aria-label="title"
  x-transition.opacity.duration.200ms class="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-paper" x-ref="panel">
  <div class="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-navy/5 bg-paper/90 px-5 py-3 backdrop-blur-xl md:px-8">
    <button type="button" @click="close()" class="inline-flex min-h-11 min-w-0 items-center gap-2 text-base font-medium transition hover:opacity-70">${icon('chevron-left', 'size-4 shrink-0')} <span class="truncate">${esc(modelTitle(brand, model))}</span></button>
    <button type="button" @click="close()" class="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-white transition hover:bg-navy-deep" aria-label="${esc(t.close)}">${icon('x')}</button>
  </div>
  <p class="px-5 py-24 text-center text-lg text-muted" x-show="loading" role="status">${esc(t.loading)}</p>
  <div x-ref="body" class="mx-auto max-w-[1400px] px-5 py-6 md:px-8 md:py-10"></div>
</div>`;
}
