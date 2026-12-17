// {{ orderForm }} — formularz zamówienia produktu (folia na szablony, 3M Primer, SOLVE, odbijacze),
// wysyłany do publicznego API fabostore (GET leads/config/ → token i lista produktów, POST leads/ z polem `product`).
// Rodzaj leada „order": bez łodzi z katalogu, mapy, zdjęć i materiału; adres dostawy wymagany;
// model łodzi (opcjonalny) tylko dla produktów z `asks_boat` (folia na szablony). Opis API: fabostore/docs/API_PUBLIC.md.
// Brak cen i terminów w tekstach — nie ma na nie zatwierdzonych claimów.
import { esc } from './util.mjs';
import { T as LEAD, field, label, err, aria, input, step } from './leadform.mjs';

const O = {
  pl: {
    productTitle: 'Co zamawiasz?',
    productHelp: 'Wybierz produkt i podaj ilość.',
    product: 'Produkt',
    choose: '— wybierz produkt —',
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
    summaryQuantity: 'Ilość',
    failed: 'Nie udało się wysłać zamówienia. Spróbuj za chwilę ponownie albo zadzwoń do nas: {phone}.',
    sent: 'Zamówienie wysłane',
    thanks: 'Dziękujemy — odezwiemy się w sprawie zamówienia',
    thanksText: 'Zamówienie dotarło do nas. Sprawdzimy dane i odezwiemy się w sprawie zamówienia.',
    back: 'Wróć do produktów',
    variantRequired: 'Wybierz kolor.',
    sizeRequired: 'Podaj wymiar.',
    shipPl: 'Wysyłamy na terenie Polski.',
  },
  en: {
    productTitle: 'What would you like to order?',
    productHelp: 'Choose a product and enter the quantity.',
    product: 'Product',
    choose: '— choose a product —',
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
    productTitle: 'Was möchten Sie bestellen?',
    productHelp: 'Wählen Sie ein Produkt und geben Sie die Menge an.',
    product: 'Produkt',
    choose: '— Produkt wählen —',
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
    productTitle: 'Co si objednáváte?',
    productHelp: 'Vyberte produkt a zadejte množství.',
    product: 'Produkt',
    choose: '— vyberte produkt —',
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
    variant: p.variant ? { label: p.variant.label[lang] ?? p.variant.label.pl, options: p.variant.options.map((o) => o[lang] ?? o.pl) } : null,
    field: p.field ? { label: p.field.label[lang] ?? p.field.label.pl, placeholder: p.field.placeholder?.[lang] ?? p.field.placeholder?.pl ?? '', help: p.field.help?.[lang] ?? p.field.help?.pl ?? '' } : null,
    note: p.note?.[lang] ?? p.note?.pl ?? '',
  }));
  const config = {
    api: ctx.api, lang, siteProducts,
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
  };

  const productStep = `<div class="grid gap-5 sm:grid-cols-3">
    <div class="sm:col-span-2"><label for="of-product" class="${label}">${esc(t.product)} <span class="text-muted" aria-hidden="true">*</span></label>
      <select id="of-product" name="product" x-model="product" class="${field}" ${aria('product')}>
        <option value="">${esc(t.choose)}</option>
        <template x-for="p in products" :key="p.slug"><option :value="p.slug" x-text="p.name"></option></template>
      </select>${err('product')}</div>
    <div><label for="of-quantity" class="${label}">${esc(t.quantity)} <span class="text-muted" aria-hidden="true">*</span></label>
      <input id="of-quantity" name="quantity" type="number" min="1" max="999" inputmode="numeric" x-model="quantity" class="${field}" ${aria('quantity')}>${err('quantity')}</div>
    <div class="sm:col-span-3" x-show="current?.variant" x-cloak x-transition>
      <label for="of-variant" class="${label}"><span x-text="current?.variant?.label"></span> <span class="text-muted" aria-hidden="true">*</span></label>
      <select id="of-variant" x-model="variant" class="${field}" ${aria('product_variant')}>
        <option value="">${esc(t.choose)}</option>
        <template x-for="o in (current?.variant?.options ?? [])" :key="o"><option :value="o" x-text="o"></option></template>
      </select>${err('product_variant')}</div>
    <div class="sm:col-span-3" x-show="current?.field" x-cloak x-transition>
      <label for="of-size" class="${label}"><span x-text="current?.field?.label"></span> <span class="text-muted" aria-hidden="true">*</span></label>
      <input id="of-size" type="text" x-model="size" :placeholder="current?.field?.placeholder" class="${field}" ${aria('product_variant')}>
      <p class="mt-2 text-sm text-muted" x-show="current?.field?.help" x-text="current?.field?.help"></p></div>
    <p class="sm:col-span-3 text-base text-muted" x-show="current?.note" x-cloak x-text="current?.note"></p>
    ${t.shipPl ? `<p class="sm:col-span-3 text-base text-muted" x-show="current?.sitePl" x-cloak>${esc(t.shipPl)}</p>` : ''}
    <div class="sm:col-span-3" x-show="asksBoat" x-cloak x-transition>
      <label for="of-boat_model_name" class="${label}">${esc(t.boatModel)}</label>
      <input id="of-boat_model_name" name="boat_model_name" type="text" :disabled="!asksBoat" class="${field}" ${aria('boat_model_name')}>
      <p class="mt-2 text-sm text-muted">${esc(t.boatModelHelp)}</p>${err('boat_model_name')}</div>
  </div>`;

  const contact = `<div class="grid gap-5 sm:grid-cols-2">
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
    <h2 class="mt-4 text-title font-medium leading-tight tracking-tight">${esc(t.thanks)}</h2>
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
      <div class="rounded-lg bg-navy p-6 text-white">
        <p class="eyebrow-dark">${esc(t.summary)}</p>
        <dl class="mt-5 space-y-4 text-base">
          <div><dt class="text-white/60">${esc(t.summaryProduct)}</dt><dd class="mt-0.5 text-lg" x-text="productLabel || '—'">—</dd></div>
          <div x-show="variantSummary" x-cloak><dt class="text-white/60">${esc(t.variant ?? 'Wariant')}</dt><dd class="mt-0.5 text-lg" x-text="variantSummary"></dd></div>
          <div><dt class="text-white/60">${esc(t.summaryQuantity)}</dt><dd class="mt-0.5 text-lg" x-text="quantity || '—'">—</dd></div>
        </dl>
      </div>
    </aside>
  </form>
</div>`;
}
