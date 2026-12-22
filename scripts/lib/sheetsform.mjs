// {{ sheetsForm }} — formularz zapytania o arkusze pianki (temat `sheets`), wysyłany do publicznego API fabostore
// (GET leads/config/ → token, POST leads/ z polem `topic=sheets`). Rodzaj leada „quote": bez łodzi, mapy, zdjęć
// i materiału; adres to adres dostawy (kraj wymagany). Kolor: lista połączeń z colors.yaml (wartość „52/01”)
// albo „advise” (doradźcie). Brak cen i terminów — nie ma na nie zatwierdzonych claimów. Opis API: fabostore/docs/API_PUBLIC.md.
import { esc } from './util.mjs';
import { T as LEAD, field, label, err, aria, input, step } from './leadform.mjs';

const S = {
  pl: {
    itemTitle: 'Czego potrzebujecie?',
    itemHelp: 'Wybierzcie kolor i podajcie liczbę arkuszy. Arkusz ma 6 mm grubości i format 2050 × 1030 mm.',
    color: 'Kolor arkusza',
    choose: '— wybierz kolor —',
    adviseColor: 'Doradźcie nam',
    quantity: 'Liczba arkuszy',
    contactTitle: 'Firma i kontakt',
    company: 'Firma',
    deliveryTitle: 'Dostawa',
    deliveryHelp: 'Wystarczy kraj. Miejscowość i kod pocztowy pomogą nam przygotować ofertę.',
    notes: 'Uwagi',
    send: 'Wyślij zapytanie',
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu obsługi zapytania.',
    summary: 'Wasze zapytanie',
    summaryColor: 'Kolor',
    summaryQuantity: 'Liczba arkuszy',
    summaryCompany: 'Firma',
    failed: 'Nie udało się wysłać zapytania. Spróbujcie za chwilę ponownie albo zadzwońcie do nas: {phone}.',
    sent: 'Zapytanie wysłane',
    thanks: 'Dziękujemy — odezwiemy się w sprawie arkuszy',
    thanksText: 'Zapytanie dotarło do nas. Sprawdzimy dane i odezwiemy się w sprawie oferty.',
  },
  en: {
    itemTitle: 'What do you need?',
    itemHelp: 'Choose a colour and enter the number of sheets. A sheet is 6 mm thick and 2050 × 1030 mm.',
    color: 'Sheet colour',
    choose: '— choose a colour —',
    adviseColor: 'Advise me',
    quantity: 'Number of sheets',
    contactTitle: 'Company and contact',
    company: 'Company',
    deliveryTitle: 'Delivery',
    deliveryHelp: 'Just the country is enough. A city and postcode help us prepare the offer.',
    notes: 'Notes',
    send: 'Send the enquiry',
    consent: 'I agree to the processing of my data for the purpose of handling this enquiry.',
    summary: 'Your enquiry',
    summaryColor: 'Colour',
    summaryQuantity: 'Number of sheets',
    summaryCompany: 'Company',
    country: 'Country',
    postal: 'Postal code',
    city: 'City',
    failed: 'We could not send your enquiry. Please try again in a moment or call us: {phone}.',
    sent: 'Enquiry sent',
    thanks: 'Thank you — we will get back to you about the sheets',
    thanksText: 'We have received your enquiry. We will check the details and get back to you about an offer.',
  },
  de: {
    itemTitle: 'Was benötigen Sie?',
    itemHelp: 'Wählen Sie eine Farbe und geben Sie die Anzahl der Platten an. Eine Platte ist 6 mm dick und 2050 × 1030 mm groß.',
    color: 'Farbe der Platte',
    choose: '— Farbe wählen —',
    adviseColor: 'Beraten Sie mich',
    quantity: 'Anzahl der Platten',
    contactTitle: 'Firma und Kontakt',
    company: 'Firma',
    deliveryTitle: 'Lieferung',
    deliveryHelp: 'Das Land genügt. Ort und Postleitzahl helfen uns bei der Angebotserstellung.',
    notes: 'Anmerkungen',
    send: 'Anfrage senden',
    consent: 'Ich stimme der Verarbeitung meiner Daten zur Bearbeitung dieser Anfrage zu.',
    summary: 'Ihre Anfrage',
    summaryColor: 'Farbe',
    summaryQuantity: 'Anzahl der Platten',
    summaryCompany: 'Firma',
    country: 'Land',
    postal: 'Postleitzahl',
    city: 'Ort',
    failed: 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an: {phone}.',
    sent: 'Anfrage gesendet',
    thanks: 'Vielen Dank — wir melden uns zu den Platten',
    thanksText: 'Ihre Anfrage ist bei uns eingegangen. Wir prüfen die Angaben und melden uns zu einem Angebot.',
  },
  cs: {
    itemTitle: 'Co potřebujete?',
    itemHelp: 'Vyberte barvu a zadejte počet archů. Arch je silný 6 mm a má formát 2050 × 1030 mm.',
    color: 'Barva archu',
    choose: '— vyberte barvu —',
    adviseColor: 'Poraďte mi',
    quantity: 'Počet archů',
    contactTitle: 'Firma a kontakt',
    company: 'Firma',
    deliveryTitle: 'Dodání',
    deliveryHelp: 'Stačí země. Město a PSČ nám pomohou připravit nabídku.',
    notes: 'Poznámky',
    send: 'Odeslat poptávku',
    consent: 'Souhlasím se zpracováním svých údajů za účelem vyřízení této poptávky.',
    summary: 'Vaše poptávka',
    summaryColor: 'Barva',
    summaryQuantity: 'Počet archů',
    summaryCompany: 'Firma',
    country: 'Země',
    postal: 'PSČ',
    city: 'Obec',
    failed: 'Poptávku se nepodařilo odeslat. Zkuste to prosím za chvíli znovu, nebo nám zavolejte: {phone}.',
    sent: 'Poptávka odeslána',
    thanks: 'Děkujeme — ozveme se ohledně archů',
    thanksText: 'Poptávku jsme obdrželi. Zkontrolujeme údaje a ozveme se ohledně nabídky.',
  },
};

// „Teak (03) / Black (01)” → hodnota „03/01”; bez kodu w nazwie zostaje pełna nazwa.
function colorValue(name) {
  const codes = [...name.matchAll(/\((\d+)\)/g)].map((m) => m[1]);
  return codes.length === 2 ? codes.join('/') : name;
}

/** Miniaturka próbki (najmniejszy WebP z manifestu); brak zdjęcia → szary kwadrat */
function swatch(ctx, src, cls) {
  const m = src ? ctx.manifest[src] : null;
  if (!m) return `<span class="${cls} bg-paper" aria-hidden="true"></span>`;
  return `<img src="/img/${m.webp[0][0]}" alt="" width="40" height="40" loading="lazy" decoding="async" class="${cls} object-cover" aria-hidden="true">`;
}

/** Lista wyboru koloru z miniaturkami (zwykły <select> nie pokazuje obrazków); wartość trafia do ukrytego pola sheet_color */
function colorPicker(ctx, t, colors) {
  const item = (value, name, thumb) => `<button type="button" role="option" :aria-selected="color === '${esc(value)}'" @click="color = '${esc(value)}'; open = false; $refs.btn.focus()" :class="color === '${esc(value)}' && 'bg-paper font-semibold'" class="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-base transition hover:bg-paper focus-visible:bg-paper">${thumb}<span>${esc(name)}</span></button>`;
  const none = '<span class="size-10 shrink-0 rounded-sm border border-dashed border-line" aria-hidden="true"></span>';
  return `<div class="relative" x-data="{ open: false }" @keydown.escape.stop="open = false" @click.outside="open = false">
        <input type="hidden" name="sheet_color" :value="color">
        <button type="button" id="sf-sheet_color" x-ref="btn" @click="open = !open" :aria-expanded="open" aria-haspopup="listbox" class="${field} flex items-center gap-3 text-left" ${aria('sheet_color')}>
          <span class="grid size-10 shrink-0 place-items-center" aria-hidden="true">
            <span x-show="!color" class="size-10 rounded-sm border border-dashed border-line"></span>
            <span x-show="color === 'advise'" x-cloak class="size-10 rounded-sm border border-dashed border-line"></span>
            ${colors.map((c) => `<span x-show="color === '${esc(c.value)}'" x-cloak>${swatch(ctx, c.src, 'size-10 rounded-sm')}</span>`).join('')}
          </span>
          <span class="min-w-0 flex-1 truncate" :class="!color && 'text-muted'" x-text="colorLabel || '${esc(t.choose)}'">${esc(t.choose)}</span>
          <svg class="size-4 shrink-0 text-muted transition" :class="open && 'rotate-180'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div x-show="open" x-cloak x-transition.opacity.duration.150ms role="listbox" class="absolute inset-x-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-md bg-white p-2 shadow-2xl shadow-navy/20">
          ${item('advise', t.adviseColor, none)}
          ${colors.map((c) => item(c.value, c.name, swatch(ctx, c.src, 'size-10 shrink-0 rounded-sm'))).join('\n          ')}
        </div>
      </div>${err('sheet_color')}`;
}

export function sheetsForm(ctx) {
  const lang = ctx.lang;
  const t = { ...LEAD[lang], ...S[lang] };
  const privacy = ctx.byKey('privacy', 'pl');
  const colors = ctx.colors.items.map((c) => ({ value: colorValue(c.name), name: c.name, src: c.src }));
  const config = {
    api: ctx.api, lang, colors: colors.map(({ value, name }) => ({ value, name })),
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
  };

  const itemStep = `<div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
    <div class="sm:col-span-2"><label for="sf-sheet_color" class="${label}">${esc(t.color)} <span class="text-muted" aria-hidden="true">*</span></label>
      ${colorPicker(ctx, t, colors)}${err('sheet_color')}</div>
    <div><label for="sf-quantity" class="${label}">${esc(t.quantity)} <span class="text-muted" aria-hidden="true">*</span></label>
      <input id="sf-quantity" name="quantity" type="number" min="1" max="999" inputmode="numeric" x-model="quantity" class="${field}" ${aria('quantity')}>${err('quantity')}</div>
  </div>`;

  const contact = `<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
    ${input('company_name', t.company, { autocomplete: 'organization', cls: 'sm:col-span-2', required: true })}
    ${input('full_name', t.fullName, { autocomplete: 'name', cls: 'sm:col-span-2', required: true })}
    ${input('email', t.email, { type: 'email', autocomplete: 'email', inputmode: 'email' })}
    ${input('phone', t.phone, { type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
  </div>`;

  const delivery = `<div class="space-y-5">
    ${input('country', t.country, { autocomplete: 'country-name', required: true })}
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">${input('postal_code', t.postal, { autocomplete: 'postal-code' })}${input('city', t.city, { autocomplete: 'address-level2', cls: 'sm:col-span-2' })}</div>
  </div>`;

  const send = `<div class="space-y-5">
    <div><label for="sf-notes" class="${label}">${esc(t.notes)}</label><textarea id="sf-notes" name="notes" rows="4" class="${field}" ${aria('notes')}></textarea>${err('notes')}</div>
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
  </section>`;

  return `<div x-data="sheetsForm(${esc(JSON.stringify(config))})" id="zapytanie">
  ${thanks}
  <p class="mb-6 rounded-sm border-l-4 border-error bg-white px-4 py-3 text-base" x-show="configError && !done" x-text="configError" x-cloak role="alert"></p>
  <form x-show="!done" @submit.prevent="submit()" novalidate class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
    <div class="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <input type="hidden" name="topic" value="sheets">
    <div class="space-y-4">
      ${step(1, 'sf-item-title', t.itemTitle, t.itemHelp, itemStep)}
      ${step(2, 'sf-contact', t.contactTitle, t.contactHelp, contact)}
      ${step(3, 'sf-delivery', t.deliveryTitle, t.deliveryHelp, delivery)}
      ${step(4, 'sf-send', t.send, '', send)}
    </div>
    <aside class="lg:sticky lg:top-24" aria-label="${esc(t.summary)}">
      <div class="rounded-lg bg-navy p-6 text-white">
        <p class="eyebrow-dark">${esc(t.summary)}</p>
        <dl class="mt-5 space-y-4 text-base">
          <div><dt class="text-white/60">${esc(t.summaryColor)}</dt><dd class="mt-0.5 text-lg" x-text="colorLabel || '—'">—</dd></div>
          <div><dt class="text-white/60">${esc(t.summaryQuantity)}</dt><dd class="mt-0.5 text-lg" x-text="quantity || '—'">—</dd></div>
          <div><dt class="text-white/60">${esc(t.summaryCompany)}</dt><dd class="mt-0.5 text-lg" x-text="company || '—'">—</dd></div>
        </dl>
      </div>
    </aside>
  </form>
</div>`;
}
