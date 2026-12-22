// {{ orderForm }} — formularz zamówienia produktu (folia na szablony, 3M Primer, SOLVE, odbijacze),
// wysyłany do publicznego API fabostore (GET leads/config/ → token i lista produktów, POST leads/ z polem `product`).
// Rodzaj leada „order": bez łodzi z katalogu, mapy i materiału; rysunek lub zdjęcie (`photos`) opcjonalnie, tylko dla produktów ze strony; adres dostawy wymagany;
// model łodzi (opcjonalny) tylko dla produktów z `asks_boat` (folia na szablony). Opis API: fabostore/docs/API_PUBLIC.md.
// Brak cen i terminów w tekstach — nie ma na nie zatwierdzonych claimów.
import { esc } from './util.mjs';
import { T as LEAD, field, label, err, aria, input, step, photoPicker } from './leadform.mjs';

const O = {
  pl: {
    visual: 'Wizualizacja poglądowa',
    productTitle: 'Co zamawiasz?',
    productHelp: 'Wybierz produkt i podaj ilość.',
    product: 'Produkt',
    choose: '— wybierz produkt —',
    chooseColor: '— wybierz kolor —',
    quantity: 'Ilość',
    boatModel: 'Model łodzi (opcjonalnie)',
    boatModelHelp: 'Pomoże nam dobrać folię do szablonów.',
    contactTitle: 'Jak się z Tobą skontaktować?',
    addressTitle: 'Adres dostawy',
    addressHelp: 'Podaj adres, na który wyślemy zamówienie.',
    notes: 'Uwagi do zamówienia',
    send: 'Wyślij zamówienie',
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu obsługi zamówienia.',
    summary: 'Twoje zamówienie',
    summaryProduct: 'Produkt',
    summaryVariant: 'Kolor i wymiar',
    photos: 'Rysunek lub zdjęcie',
    photosLimit: 'Opcjonalnie. Do %(count)s plików (JPG, PNG, WebP, HEIC): rysunek, szkic lub zdjęcie.',
    addPhotos: 'Dodaj rysunek lub zdjęcie',
    summaryQuantity: 'Ilość',
    failed: 'Nie udało się wysłać zamówienia. Spróbuj za chwilę ponownie albo zadzwoń do nas: {phone}.',
    sent: 'Zamówienie wysłane',
    thanks: 'Dziękujemy — odezwiemy się w sprawie zamówienia',
    thanksText: 'Zamówienie dotarło do nas. Sprawdzimy dane i odezwiemy się w sprawie zamówienia.',
    back: 'Wróć do produktów',
    variantRequired: 'Wybierz kolor.',
    sizeRequired: 'Podaj wymiar.',
    shipPl: '',
  },
  en: {
    visual: 'Illustrative visualisation',
    productTitle: 'What would you like to order?',
    productHelp: 'Choose a product and enter the quantity.',
    product: 'Product',
    choose: '— choose a product —',
    chooseColor: '— choose a colour —',
    quantity: 'Quantity',
    boatModel: 'Boat model (optional)',
    boatModelHelp: 'It helps us choose the template foil.',
    contactTitle: 'How can we reach you?',
    addressTitle: 'Delivery address',
    addressHelp: 'Enter the address we should ship the order to.',
    notes: 'Notes on the order',
    send: 'Send the order',
    consent: 'I agree to the processing of my data for the purpose of handling this order.',
    summary: 'Your order',
    summaryProduct: 'Product',
    summaryVariant: 'Colour and size',
    street: 'Street and number',
    postal: 'Postal code',
    city: 'City',
    country: 'Country',
    photos: 'Drawing or photo',
    photosLimit: 'Optional. Up to %(count)s files (JPG, PNG, WebP, HEIC): a drawing, sketch or photo.',
    addPhotos: 'Add a drawing or photo',
    summaryQuantity: 'Quantity',
    failed: 'We could not send your order. Please try again in a moment or call us: {phone}.',
    sent: 'Order sent',
    thanks: 'Thank you — we will get back to you about the order',
    thanksText: 'We have received your order. We will check the details and get back to you about it.',
    back: 'Back to the products',
    variantRequired: 'Choose an option.',
    sizeRequired: 'Enter the size.',
    shipPl: '',
  },
  de: {
    visual: 'Beispielvisualisierung',
    productTitle: 'Was möchten Sie bestellen?',
    productHelp: 'Wählen Sie ein Produkt und geben Sie die Menge an.',
    product: 'Produkt',
    choose: '— Produkt wählen —',
    chooseColor: '— Farbe wählen —',
    quantity: 'Menge',
    boatModel: 'Bootsmodell (optional)',
    boatModelHelp: 'So können wir die passende Schablonenfolie auswählen.',
    contactTitle: 'Wie erreichen wir Sie?',
    addressTitle: 'Lieferadresse',
    addressHelp: 'Geben Sie die Adresse an, an die wir die Bestellung senden.',
    notes: 'Anmerkungen zur Bestellung',
    send: 'Bestellung senden',
    consent: 'Ich stimme der Verarbeitung meiner Daten zur Bearbeitung dieser Bestellung zu.',
    summary: 'Ihre Bestellung',
    summaryProduct: 'Produkt',
    summaryVariant: 'Farbe und Größe',
    street: 'Straße und Hausnummer',
    postal: 'Postleitzahl',
    city: 'Ort',
    country: 'Land',
    photos: 'Zeichnung oder Foto',
    photosLimit: 'Optional. Bis zu %(count)s Dateien (JPG, PNG, WebP, HEIC): Zeichnung, Skizze oder Foto.',
    addPhotos: 'Zeichnung oder Foto hinzufügen',
    summaryQuantity: 'Menge',
    failed: 'Die Bestellung konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an: {phone}.',
    sent: 'Bestellung gesendet',
    thanks: 'Vielen Dank — wir melden uns zu Ihrer Bestellung',
    thanksText: 'Ihre Bestellung ist bei uns eingegangen. Wir prüfen die Angaben und melden uns dazu bei Ihnen.',
    back: 'Zurück zu den Produkten',
    variantRequired: 'Bitte wählen.',
    sizeRequired: 'Bitte Größe angeben.',
    shipPl: '',
  },
  cs: {
    visual: 'Ilustrativní vizualizace',
    productTitle: 'Co si objednáváte?',
    productHelp: 'Vyberte produkt a zadejte množství.',
    product: 'Produkt',
    choose: '— vyberte produkt —',
    chooseColor: '— vyberte barvu —',
    quantity: 'Množství',
    boatModel: 'Model lodi (volitelné)',
    boatModelHelp: 'Pomůže nám vybrat fólii na šablony.',
    contactTitle: 'Jak vás můžeme kontaktovat?',
    addressTitle: 'Doručovací adresa',
    addressHelp: 'Zadejte adresu, na kterou objednávku odešleme.',
    notes: 'Poznámky k objednávce',
    send: 'Odeslat objednávku',
    consent: 'Souhlasím se zpracováním svých údajů za účelem vyřízení této objednávky.',
    summary: 'Vaše objednávka',
    summaryProduct: 'Produkt',
    summaryVariant: 'Barva a rozměr',
    street: 'Ulice a číslo popisné',
    postal: 'PSČ',
    city: 'Obec',
    country: 'Země',
    photos: 'Výkres nebo fotografie',
    photosLimit: 'Nepovinné. Až %(count)s souborů (JPG, PNG, WebP, HEIC): výkres, skica nebo fotografie.',
    addPhotos: 'Přidat výkres nebo fotografii',
    summaryQuantity: 'Množství',
    failed: 'Objednávku se nepodařilo odeslat. Zkuste to prosím za chvíli znovu, nebo nám zavolejte: {phone}.',
    sent: 'Objednávka odeslána',
    thanks: 'Děkujeme — ozveme se ohledně objednávky',
    thanksText: 'Objednávku jsme obdrželi. Zkontrolujeme údaje a ozveme se vám.',
    back: 'Zpět k produktům',
    variantRequired: 'Vyberte možnost.',
    sizeRequired: 'Zadejte rozměr.',
    shipPl: '',
  },
};


/** Miniaturka z manifestu obrazów (najmniejszy WebP); brak zdjęcia → pusty adres */
function thumbUrl(ctx, src) {
  const m = src ? ctx.manifest[src] : null;
  return m ? `/img/${m.webp[0][0]}` : '';
}

/** Zdjęcie produktu do formularza: PNG (packshot na przezroczystym tle) pokazujemy w całości, JPG wypełnia kadr */
function productImage(ctx, src, visual = false) {
  const m = src ? ctx.manifest[src] : null;
  if (!m) return null;
  return { src: `/img/${m.fallback}`, srcset: m.webp.map(([f, w]) => `/img/${f} ${w}w`).join(', '), packshot: src.endsWith('.png'), visual };
}

/**
 * Wariant produktu (kolor) z miniaturami: grupy `[{ label, options: [{ value, name, thumb }] }]`.
 * Opcje z `options` (nazwa + `src`) albo `fromColors` — połączenia VENDECK z colors.yaml. Wartość = prefiks grupy + nazwa;
 * trafia do `product_variant`, więc zespół widzi, z której palety jest kolor.
 */
function variantConfig(ctx, v, lang) {
  const groups = (v.groups ?? [{ options: v.options ?? [] }]).map((g) => {
    const prefix = g.prefix ? `${g.prefix} ` : '';
    // `pl` — nazwa dla zespołu (trafia do zamówienia), `name` — nazwa w języku strony
    const raw = g.fromColors
      ? ctx.colors.items.map((c) => ({ pl: c.name, name: c.name, src: c.src }))
      : (g.options ?? []).map((o) => ({ pl: o.pl, name: o[lang] ?? o.pl, src: o.src }));
    return {
      label: g.label?.[lang] ?? g.label?.pl ?? '',
      options: raw.map((o) => ({ value: `${prefix}${o.pl}`, name: o.name, text: `${prefix}${o.name}`, thumb: thumbUrl(ctx, o.src) })),
    };
  });
  return { label: v.label[lang] ?? v.label.pl, groups };
}

export function orderForm(ctx) {
  const lang = ctx.lang;
  const t = { ...LEAD[lang], ...O[lang] };
  const privacy = ctx.byKey('privacy', 'pl');
  const productsPage = ctx.byKey('products', lang);
  // Produkty ze strony (src/data/products.yaml) dostępne w tym języku; nazwa PL trafia do zamówienia
  const siteProducts = (ctx.products?.items ?? []).filter((p) => p.langs?.includes(lang)).map((p) => ({
    slug: p.slug,
    name: p.name[lang] ?? p.name.pl,
    namePl: p.name.pl,
    variant: p.variant ? variantConfig(ctx, p.variant, lang) : null,
    field: p.field ? { label: p.field.label[lang] ?? p.field.label.pl, placeholder: p.field.placeholder?.[lang] ?? p.field.placeholder?.pl ?? '', help: p.field.help?.[lang] ?? p.field.help?.pl ?? '' } : null,
    note: p.note?.[lang] ?? p.note?.pl ?? '',
  }));
  const images = Object.fromEntries([
    ...Object.entries(ctx.products?.apiImages ?? {}).map(([slug, src]) => [slug, productImage(ctx, src)]),
    ...(ctx.products?.items ?? []).map((p) => [p.slug, productImage(ctx, p.image, p.visual)]),
  ].filter(([, img]) => img));
  const config = {
    api: ctx.api, lang, siteProducts, images,
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
  };

  // Zdjęcie wybranego produktu: na komputerze nad podsumowaniem, na węższych ekranach w pierwszym kroku
  const photo = (cls, sizes, when) => `<template x-if="image && ${when}"><figure class="${cls}">
      <div class="overflow-hidden rounded-lg bg-white"><img :srcset="image.srcset" sizes="${sizes}" :src="image.src" :alt="productLabel" width="1152" height="864" decoding="async" class="aspect-[4/3] w-full" :class="image.packshot ? 'object-contain p-6 drop-shadow-lg' : 'object-cover'"></div>
      <figcaption class="mt-2 text-sm text-muted" x-show="image.visual">${esc(t.visual)}</figcaption>
    </figure></template>`;

  const productStep = `<div class="grid gap-5 sm:grid-cols-3">
    ${photo('sm:col-span-3', '100vw', '!wide')}
    <div class="sm:col-span-2"><label for="of-product" class="${label}">${esc(t.product)} <span class="text-muted" aria-hidden="true">*</span></label>
      <select id="of-product" name="product" x-model="product" class="${field}" ${aria('product')}>
        <option value="">${esc(t.choose)}</option>
        <template x-for="p in products" :key="p.slug"><option :value="p.slug" x-text="p.name"></option></template>
      </select>${err('product')}</div>
    <div><label for="of-quantity" class="${label}">${esc(t.quantity)} <span class="text-muted" aria-hidden="true">*</span></label>
      <input id="of-quantity" name="quantity" type="number" min="1" max="999" inputmode="numeric" x-model="quantity" class="${field}" ${aria('quantity')}>${err('quantity')}</div>
    <div class="sm:col-span-3" x-show="current?.variant" x-cloak x-transition>
      <label for="of-variant" class="${label}"><span x-text="current?.variant?.label"></span> <span class="text-muted" aria-hidden="true">*</span></label>
      <div class="relative" x-data="{ open: false }" @keydown.escape.stop="open = false" @click.outside="open = false">
        <button type="button" id="of-variant" x-ref="vbtn" @click="open = !open" :aria-expanded="open" aria-haspopup="listbox" class="${field} flex items-center gap-3 text-left" ${aria('product_variant')}>
          <span class="grid size-10 shrink-0 place-items-center" aria-hidden="true">
            <template x-if="selectedOption?.thumb"><img :src="selectedOption.thumb" alt="" width="40" height="40" class="size-10 rounded-sm bg-paper object-contain"></template>
            <template x-if="!selectedOption?.thumb"><span class="size-10 rounded-sm border border-dashed border-line"></span></template>
          </span>
          <span class="min-w-0 flex-1 truncate" :class="!variant && 'text-muted'" x-text="selectedOption?.text || '${esc(t.chooseColor)}'">${esc(t.chooseColor)}</span>
          <svg class="size-4 shrink-0 text-muted transition" :class="open && 'rotate-180'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div x-show="open" x-cloak x-transition.opacity.duration.150ms role="listbox" class="absolute inset-x-0 z-30 mt-2 max-h-96 overflow-y-auto rounded-md bg-white p-2 shadow-2xl shadow-navy/20">
          <template x-for="g in (current?.variant?.groups ?? [])" :key="g.label">
            <div>
              <p class="px-3 pb-1 pt-3 text-sm font-medium uppercase tracking-label text-muted" x-show="g.label" x-text="g.label"></p>
              <template x-for="o in g.options" :key="o.value">
                <button type="button" role="option" :aria-selected="variant === o.value" @click="variant = o.value; open = false; $refs.vbtn.focus()" :class="variant === o.value && 'bg-paper font-semibold'" class="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-base transition hover:bg-paper">
                  <span class="grid size-10 shrink-0 place-items-center" aria-hidden="true">
                    <template x-if="o.thumb"><img :src="o.thumb" alt="" width="40" height="40" loading="lazy" decoding="async" class="size-10 rounded-sm bg-paper object-contain"></template>
                    <template x-if="!o.thumb"><span class="size-10 rounded-sm bg-paper"></span></template>
                  </span>
                  <span class="min-w-0 flex-1" x-text="o.name"></span>
                </button>
              </template>
            </div>
          </template>
        </div>
      </div>${err('product_variant')}</div>
    <div class="sm:col-span-3" x-show="current?.field" x-cloak x-transition>
      <label for="of-size" class="${label}"><span x-text="current?.field?.label"></span> <span class="text-muted" aria-hidden="true">*</span></label>
      <input id="of-size" type="text" x-model="size" :placeholder="current?.field?.placeholder" class="${field}" ${aria('product_variant')}>
      <p class="mt-2 text-sm text-muted" x-show="current?.field?.help" x-text="current?.field?.help"></p></div>
    <p class="sm:col-span-3 text-base text-muted" x-show="current?.note" x-cloak x-text="current?.note"></p>
    ${t.shipPl ? `<p class="sm:col-span-3 text-base text-muted" x-show="current?.sitePl" x-cloak>${esc(t.shipPl)}</p>` : ''}
    <div class="sm:col-span-3" x-show="current?.sitePl" x-cloak x-transition>${photoPicker(t, 'of-photos')}</div>
    <div class="sm:col-span-3" x-show="asksBoat" x-cloak x-transition>
      <label for="of-boat_model_name" class="${label}">${esc(t.boatModel)}</label>
      <input id="of-boat_model_name" name="boat_model_name" type="text" :disabled="!asksBoat" class="${field}" ${aria('boat_model_name')}>
      <p class="mt-2 text-sm text-muted">${esc(t.boatModelHelp)}</p>${err('boat_model_name')}</div>
  </div>`;

  const contact = `<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
    ${input('full_name', t.fullName, { autocomplete: 'name', cls: 'sm:col-span-2', required: true })}
    ${input('email', t.email, { type: 'email', autocomplete: 'email', inputmode: 'email' })}
    ${input('phone', t.phone, { type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
  </div>`;

  const address = `<div class="space-y-5">
    ${input('street', t.street, { autocomplete: 'street-address', required: true })}
    <div class="grid gap-5 sm:grid-cols-3">${input('postal_code', t.postal, { autocomplete: 'postal-code', required: true })}${input('city', t.city, { autocomplete: 'address-level2', cls: 'sm:col-span-2', required: true })}</div>
    ${input('country', t.country, { autocomplete: 'country-name', required: true })}
  </div>`;

  const send = `<div class="space-y-5">
    <div><label for="of-notes" class="${label}">${esc(t.notes)}</label><textarea id="of-notes" name="notes" rows="4" class="${field}" ${aria('notes')}></textarea>${err('notes')}</div>
    <label class="flex cursor-pointer items-start gap-3 text-base"><input type="checkbox" name="consent_rodo" value="on" x-model="consent" class="mt-1 size-5 shrink-0 accent-navy" ${aria('consent_rodo')}><span>${esc(t.consent)} <span class="text-muted" aria-hidden="true">*</span></span></label>${err('consent_rodo')}
    ${privacy ? `<p class="text-base text-muted">${t.privacy(privacy.url)}</p>` : ''}
    <p class="rounded-sm bg-paper px-4 py-3 text-base" x-show="message" x-text="message" x-cloak role="alert"></p>
    <button type="submit" class="btn-dark w-full sm:w-auto" :disabled="sending || !ready"><span x-show="!sending">${esc(t.send)}</span><span x-show="sending" x-cloak>${esc(t.sending)}</span></button>
  </div>`;

  const thanks = `<section class="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center md:p-14" x-show="done" x-cloak tabindex="-1" x-ref="thanks">
    <span class="mx-auto grid size-14 place-items-center rounded-full bg-brand" aria-hidden="true"><svg class="size-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
    <p class="eyebrow mt-6">${esc(t.sent)}</p>
    <h2 class="mt-4 whitespace-pre-line text-title font-medium leading-tight tracking-tight">${esc(t.thanks.replace(' — ', '\n'))}</h2>
    <p class="mt-4 lead-text">${esc(t.thanksText)} <span x-show="result.has_email">${esc(t.thanksEmail)}</span></p>
    ${productsPage ? `<a href="${productsPage.url}" class="btn-outline mt-10">${esc(t.back)}</a>` : ''}
  </section>`;

  return `<div x-data="orderForm(${esc(JSON.stringify(config))})">
  ${thanks}
  <p class="mb-6 rounded-sm border-l-4 border-error bg-white px-4 py-3 text-base" x-show="configError && !done" x-text="configError" x-cloak role="alert"></p>
  <form x-show="!done" @submit.prevent="submit()" novalidate class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
    <div class="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="space-y-4">
      ${step(1, 'of-product-title', t.productTitle, t.productHelp, productStep)}
      ${step(2, 'of-contact', t.contactTitle, t.contactHelp, contact)}
      ${step(3, 'of-address', t.addressTitle, t.addressHelp, address)}
      ${step(4, 'of-send', t.send, '', send)}
    </div>
    <aside class="lg:sticky lg:top-24" aria-label="${esc(t.summary)}">
      ${photo('mb-4', '320px', 'wide')}
      <div class="rounded-lg bg-navy p-6 text-white">
        <p class="eyebrow-dark">${esc(t.summary)}</p>
        <dl class="mt-5 space-y-4 text-base">
          <div><dt class="text-white/60">${esc(t.summaryProduct)}</dt><dd class="mt-0.5 text-lg" x-text="productLabel || '—'">—</dd></div>
          <div x-show="variantSummary" x-cloak><dt class="text-white/60">${esc(t.summaryVariant)}</dt><dd class="mt-0.5 text-lg" x-text="variantDisplay"></dd></div>
          <div><dt class="text-white/60">${esc(t.summaryQuantity)}</dt><dd class="mt-0.5 text-lg" x-text="quantity || '—'">—</dd></div>
        </dl>
      </div>
    </aside>
  </form>
</div>`;
}
