// {{ leadForm mode="scan|quote" }} — formularz skanowania i wyceny, wysyłany do publicznego API fabostore
// (GET leads/config/ → token i konfiguracja, POST leads/ → zgłoszenie). Opis API: fabostore/docs/API_PUBLIC.md §5.
// Teksty: z formularza fabostore po przeglądzie marki (2026-12-04). Skanowanie tylko w PL (claim C008).
import { esc } from './util.mjs';
import { icon } from './components.mjs';
import { modelTitle } from './catalog.mjs';

export const T = {
  pl: {
    boat: 'Wybierz swoją łódź',
    boatHelp: 'Wybierz model z katalogu albo wpisz markę i model.',
    boatSelect: 'Model łodzi z katalogu',
    notOnList: '— nie ma na liście —',
    typeBoat: 'Nie ma Twojej łodzi na liście? Wpisz ją:',
    brand: 'Marka łodzi',
    model: 'Model łodzi',
    selectedDeck: 'Wybrany pokład',
    material: 'Wybierz materiał',
    materialHelp: 'Nie wiesz, co wybrać? Doradzimy.',
    advise: 'Doradźcie mi',
    adviseText: 'Dobierzemy materiał do łodzi i sposobu, w jaki z niej korzystasz.',
    contact: 'Jak się z Tobą skontaktować?',
    contactHelp: 'Wystarczy e-mail albo telefon.',
    fullName: 'Imię i nazwisko',
    email: 'E-mail',
    phone: 'Telefon',
    scanTitle: 'Przyjedźcie zeskanować łódź',
    scanHelp: 'Opcjonalnie. Zeskanujemy pokład na miejscu i przygotujemy projekt dokładnie pod Twoją łódź.',
    scanAdd: 'Dodaj',
    scanRemove: 'Jednak nie',
    where: 'Gdzie stoi łódź',
    whereHelp: 'Podaj adres albo zaznacz miejsce na mapie — wystarczy jedno.',
    street: 'Ulica i numer',
    postal: 'Kod pocztowy',
    city: 'Miejscowość',
    country: 'Kraj',
    mapTitle: 'Miejsce łodzi na mapie',
    mapHelp: 'Pomaga nam zaplanować dojazd — szczególnie gdy łódź stoi w marinie lub na przystani.',
    mapPrivacy: 'Jak używamy lokalizacji',
    mapLabel: 'Mapa — miejsce łodzi',
    locate: 'Użyj mojej lokalizacji',
    locating: 'Ustalanie lokalizacji…',
    removePin: 'Usuń pinezkę',
    photosTitle: 'Pokaż nam pokład',
    photosHelp: 'Opcjonalnie. Kilka zdjęć pomoże nam szybciej przygotować wycenę.',
    photos: 'Zdjęcia łodzi',
    photosLimit: 'Do %(count)s zdjęć: pokład, kokpit, rufa.',
    addPhotos: 'Dodaj zdjęcia',
    dropHere: 'albo przeciągnij i upuść je tutaj',
    takePhoto: 'Zrób zdjęcie',
    fromGallery: 'Z galerii',
    removePhoto: 'Usuń zdjęcie',
    notes: 'Uwagi',
    configColor: 'Kolor',
    configPattern: 'Wzór',
    configStyle: 'Styl frezowania',
    send: 'Wyślij',
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu obsługi zapytania.',
    privacy: (url) => `Szczegóły w <a href="${url}" class="underline">polityce prywatności</a>.`,
    sending: 'Wysyłanie…',
    summary: 'Twoje zapytanie',
    summaryBoat: 'Łódź',
    summaryMaterial: 'Materiał',
    summaryKind: 'Rodzaj',
    kindQuote: 'Wycena',
    kindScan: 'Wycena + skanowanie na miejscu',
    submitQuote: 'Wyślij zapytanie',
    submitScan: 'Zamów skanowanie',
    // Komunikaty JS
    tooMany: 'Możesz dodać maksymalnie %(count)s zdjęć.',
    notImage: 'Pominęliśmy pliki, które nie są zdjęciami.',
    photoCount: 'Dodano zdjęć: %(count)s z %(max)s',
    mapHint: 'Dotknij mapy albo użyj lokalizacji telefonu, jeśli jesteś przy łodzi.',
    mapPin: 'Pinezka ustawiona. Możesz ją przesunąć.',
    mapGps: 'Lokalizacja z telefonu (dokładność ok. %(m)s m). Możesz przesunąć pinezkę.',
    mapDenied: 'Brak zgody na lokalizację. Zaznacz miejsce ręcznie na mapie.',
    mapFailed: 'Nie udało się ustalić lokalizacji. Zaznacz miejsce ręcznie na mapie.',
    mapUnsupported: 'Ta przeglądarka nie udostępnia lokalizacji. Zaznacz miejsce ręcznie na mapie.',
    errors: 'Popraw zaznaczone pola.',
    offline: 'Brak połączenia z internetem. Wpisane dane zostały w formularzu — wyślij go, gdy wróci połączenie.',
    failed: 'Nie udało się wysłać formularza. Spróbuj ponownie za chwilę albo zadzwoń do nas: {phone}.',
    configFailed: 'Formularz chwilowo nie działa. Spróbuj odświeżyć stronę albo zadzwoń do nas: {phone}.',
    // Podziękowanie
    sent: 'Zapytanie wysłane',
    thanksQuote: 'Dziękujemy — przygotujemy wycenę',
    thanksScan: 'Dziękujemy — umówimy skanowanie',
    thanksQuoteText: 'Otrzymaliśmy Twoje zapytanie. Przygotujemy wycenę i odezwiemy się.',
    thanksScanText: 'Otrzymaliśmy Twoje zapytanie. Skontaktujemy się, żeby ustalić termin skanowania.',
    thanksEmail: 'Potwierdzenie wysłaliśmy na podany adres e-mail.',
    thanksMore: 'Masz rysunki albo więcej zdjęć pokładu? Przygotuj je — przyspieszą projekt.',
    backCatalog: 'Wróć do katalogu',
  },
  en: {
    boat: 'Choose your boat',
    boatHelp: 'Choose a model from the catalogue or enter the brand and model.',
    boatSelect: 'Boat model from the catalogue',
    notOnList: '— not on the list —',
    typeBoat: 'Boat not on the list? Type it in:',
    brand: 'Boat brand',
    model: 'Boat model',
    selectedDeck: 'Selected deck',
    material: 'Choose a material',
    materialHelp: 'Not sure what to choose? We will advise you.',
    advise: 'Help me choose',
    adviseText: 'We will match the material to your boat and how you use it.',
    contact: 'How can we reach you?',
    contactHelp: 'An e-mail or a phone number is enough.',
    fullName: 'Full name',
    email: 'E-mail',
    phone: 'Phone',
    photosTitle: 'Show us your deck',
    photosHelp: 'Optional. A few photos help us prepare the quote faster.',
    photos: 'Boat photos',
    photosLimit: 'Up to %(count)s photos: deck, cockpit, stern.',
    addPhotos: 'Add photos',
    dropHere: 'or drag and drop them here',
    takePhoto: 'Take a photo',
    fromGallery: 'From gallery',
    removePhoto: 'Remove photo',
    notes: 'Notes',
    configColor: 'Colour',
    configPattern: 'Pattern',
    configStyle: 'Milling style',
    send: 'Send',
    consent: 'I agree to the processing of my data for the purpose of handling this request.',
    privacy: (url) => `Details in the <a href="${url}" class="underline">privacy policy</a> (in Polish).`,
    sending: 'Sending…',
    summary: 'Your request',
    summaryBoat: 'Boat',
    summaryMaterial: 'Material',
    summaryKind: 'Type',
    kindQuote: 'Quote',
    kindScan: 'Quote',
    submitQuote: 'Send request',
    submitScan: 'Send request',
    tooMany: 'You can add up to %(count)s photos.',
    notImage: "We skipped files that aren't photos.",
    photoCount: 'Photos added: %(count)s of %(max)s',
    errors: 'Please correct the highlighted fields.',
    offline: "You're offline. Your details are still in the form — send it when you're back online.",
    failed: "We couldn't send your request. Please try again shortly or give us a call: {phone}.",
    configFailed: 'The form is temporarily unavailable. Please refresh the page or give us a call: {phone}.',
    sent: 'Request sent',
    thanksQuote: 'Thank you — we will prepare a quote',
    thanksScan: 'Thank you — we will prepare a quote',
    thanksQuoteText: 'We have received your request. We will prepare a quote and get back to you.',
    thanksScanText: 'We have received your request. We will prepare a quote and get back to you.',
    thanksEmail: 'We have sent a confirmation to your e-mail address.',
    thanksMore: "Have drawings or more photos of the deck? Get them ready — they'll speed up the design.",
    backCatalog: 'Back to the catalogue',
  },
  de: {
    boat: 'Wählen Sie Ihr Boot',
    boatHelp: 'Wählen Sie ein Modell aus dem Katalog oder geben Sie Marke und Modell ein.',
    boatSelect: 'Bootsmodell aus dem Katalog',
    notOnList: '— nicht in der Liste —',
    typeBoat: 'Ihr Boot ist nicht in der Liste? Geben Sie es ein:',
    brand: 'Bootsmarke',
    model: 'Bootsmodell',
    selectedDeck: 'Gewähltes Deck',
    material: 'Material wählen',
    materialHelp: 'Sie sind unsicher? Wir beraten Sie.',
    advise: 'Beraten Sie mich',
    adviseText: 'Wir wählen das Material passend zu Ihrem Boot und seiner Nutzung.',
    contact: 'Wie erreichen wir Sie?',
    contactHelp: 'Eine E-Mail-Adresse oder Telefonnummer genügt.',
    fullName: 'Vor- und Nachname',
    email: 'E-Mail',
    phone: 'Telefon',
    photosTitle: 'Zeigen Sie uns Ihr Deck',
    photosHelp: 'Optional. Ein paar Fotos helfen uns, das Angebot schneller zu erstellen.',
    photos: 'Fotos des Bootes',
    photosLimit: 'Bis zu %(count)s Fotos: Deck, Cockpit, Heck.',
    addPhotos: 'Fotos hinzufügen',
    dropHere: 'oder hierher ziehen und ablegen',
    takePhoto: 'Foto aufnehmen',
    fromGallery: 'Aus der Galerie',
    removePhoto: 'Foto entfernen',
    notes: 'Anmerkungen',
    configColor: 'Farbe',
    configPattern: 'Muster',
    configStyle: 'Frässtil',
    send: 'Senden',
    consent: 'Ich stimme der Verarbeitung meiner Daten zur Bearbeitung dieser Anfrage zu.',
    privacy: (url) => `Einzelheiten in der <a href="${url}" class="underline">Datenschutzerklärung</a> (auf Polnisch).`,
    sending: 'Wird gesendet…',
    summary: 'Ihre Anfrage',
    summaryBoat: 'Boot',
    summaryMaterial: 'Material',
    summaryKind: 'Art',
    kindQuote: 'Angebot',
    kindScan: 'Angebot',
    submitQuote: 'Anfrage senden',
    submitScan: 'Anfrage senden',
    tooMany: 'Sie können maximal %(count)s Fotos hinzufügen.',
    notImage: 'Dateien, die keine Fotos sind, haben wir übersprungen.',
    photoCount: 'Fotos hinzugefügt: %(count)s von %(max)s',
    errors: 'Bitte korrigieren Sie die markierten Felder.',
    offline: 'Sie sind offline. Ihre Angaben bleiben im Formular — senden Sie es, sobald die Verbindung wieder da ist.',
    failed: 'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an: {phone}.',
    configFailed: 'Das Formular ist vorübergehend nicht verfügbar. Bitte laden Sie die Seite neu oder rufen Sie uns an: {phone}.',
    sent: 'Anfrage gesendet',
    thanksQuote: 'Vielen Dank — wir erstellen ein Angebot',
    thanksScan: 'Vielen Dank — wir erstellen ein Angebot',
    thanksQuoteText: 'Wir haben Ihre Anfrage erhalten. Wir erstellen ein Angebot und melden uns bei Ihnen.',
    thanksScanText: 'Wir haben Ihre Anfrage erhalten. Wir erstellen ein Angebot und melden uns bei Ihnen.',
    thanksEmail: 'Eine Bestätigung haben wir an Ihre E-Mail-Adresse gesendet.',
    thanksMore: 'Haben Sie Zeichnungen oder weitere Fotos des Decks? Halten Sie sie bereit — sie beschleunigen den Entwurf.',
    backCatalog: 'Zurück zum Katalog',
  },
  cs: {
    boat: 'Vyberte svou loď',
    boatHelp: 'Vyberte model z katalogu, nebo zadejte značku a model.',
    boatSelect: 'Model lodi z katalogu',
    notOnList: '— není v seznamu —',
    typeBoat: 'Vaše loď v seznamu není? Zadejte ji:',
    brand: 'Značka lodi',
    model: 'Model lodi',
    selectedDeck: 'Vybraná paluba',
    material: 'Vyberte materiál',
    materialHelp: 'Nevíte, co vybrat? Poradíme.',
    advise: 'Poraďte mi',
    adviseText: 'Materiál vybereme podle vaší lodi a způsobu, jak ji používáte.',
    contact: 'Jak vás můžeme kontaktovat?',
    contactHelp: 'Stačí e-mail nebo telefon.',
    fullName: 'Jméno a příjmení',
    email: 'E-mail',
    phone: 'Telefon',
    photosTitle: 'Ukažte nám palubu',
    photosHelp: 'Nepovinné. Několik fotografií nám pomůže připravit cenovou nabídku rychleji.',
    photos: 'Fotografie lodi',
    photosLimit: 'Až %(count)s fotografií: paluba, kokpit, záď.',
    addPhotos: 'Přidat fotografie',
    dropHere: 'nebo je sem přetáhněte',
    takePhoto: 'Vyfotit',
    fromGallery: 'Z galerie',
    removePhoto: 'Odebrat fotografii',
    notes: 'Poznámky',
    configColor: 'Barva',
    configPattern: 'Vzor',
    configStyle: 'Styl frézování',
    send: 'Odeslat',
    consent: 'Souhlasím se zpracováním svých údajů za účelem vyřízení této poptávky.',
    privacy: (url) => `Podrobnosti najdete v <a href="${url}" class="underline">zásadách ochrany osobních údajů</a> (v polštině).`,
    sending: 'Odesílání…',
    summary: 'Vaše poptávka',
    summaryBoat: 'Loď',
    summaryMaterial: 'Materiál',
    summaryKind: 'Typ',
    kindQuote: 'Cenová nabídka',
    kindScan: 'Cenová nabídka',
    submitQuote: 'Odeslat poptávku',
    submitScan: 'Odeslat poptávku',
    tooMany: 'Můžete přidat nejvýše %(count)s fotografií.',
    notImage: 'Soubory, které nejsou fotografie, jsme vynechali.',
    photoCount: 'Přidáno fotografií: %(count)s z %(max)s',
    errors: 'Opravte prosím označená pole.',
    offline: 'Jste offline. Vyplněné údaje zůstaly ve formuláři — odešlete jej, až se připojení obnoví.',
    failed: 'Poptávku se nepodařilo odeslat. Zkuste to prosím za chvíli znovu, nebo nám zavolejte: {phone}.',
    configFailed: 'Formulář je dočasně nedostupný. Zkuste obnovit stránku, nebo nám zavolejte: {phone}.',
    sent: 'Poptávka odeslána',
    thanksQuote: 'Děkujeme — připravíme cenovou nabídku',
    thanksScan: 'Děkujeme — připravíme cenovou nabídku',
    thanksQuoteText: 'Vaši poptávku jsme obdrželi. Připravíme cenovou nabídku a ozveme se vám.',
    thanksScanText: 'Vaši poptávku jsme obdrželi. Připravíme cenovou nabídku a ozveme se vám.',
    thanksEmail: 'Potvrzení jsme poslali na zadanou e-mailovou adresu.',
    thanksMore: 'Máte výkresy nebo další fotografie paluby? Připravte si je — urychlí návrh.',
    backCatalog: 'Zpět do katalogu',
  },
};

export const field = 'mt-2 w-full rounded-sm border border-line bg-white px-4 py-3 text-lg outline-none transition focus:border-navy aria-[invalid=true]:border-error';
export const label = 'block text-base font-medium';
export const err = (name) => `<p class="mt-2 text-sm text-error" x-show="errors.${name}" x-text="errors.${name}?.[0]" x-cloak id="err-${name}"></p>`;
export const aria = (name) => `:aria-invalid="!!errors.${name}" aria-describedby="err-${name}"`;

export function input(name, lbl, { type = 'text', autocomplete = '', inputmode = '', cls = '', required = false } = {}) {
  return `<div class="${cls}"><label for="lf-${name}" class="${label}">${esc(lbl)}${required ? ' <span class="text-muted" aria-hidden="true">*</span>' : ''}</label>
  <input id="lf-${name}" name="${name}" type="${type}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${inputmode ? ` inputmode="${inputmode}"` : ''} class="${field}" ${aria(name)}>${err(name)}</div>`;
}

export function step(n, id, title, help, body) {
  return `<section class="rounded-lg bg-white p-6 md:p-10" aria-labelledby="${id}">
  <header class="flex items-start gap-4"><span class="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-base font-medium tabular-nums">${n}</span>
    <div><h2 id="${id}" class="text-2xl font-medium tracking-tight">${esc(title)}</h2>${help ? `<p class="mt-1 text-base text-muted">${esc(help)}</p>` : ''}</div></header>
  <div class="mt-6 md:pl-13">${body}</div>
</section>`;
}

/** Pole zdjęć/rysunków (przeciągnij i upuść, aparat, galeria; Alpine `photoDrop`). Wymaga w zakresie `t` i `maxPhotos`. */
export function photoPicker(t, id = 'lf-photos') {
  const photoIcon = '<svg class="size-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
  return `<div x-data="photoDrop" @dragover.window.prevent @drop.window.prevent>
    <span class="${label}">${esc(t.photos)}</span>
    <label for="${id}" class="mt-2 hidden cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 text-center transition pointer-fine:flex"
      :class="dragging ? 'border-brand bg-brand/10' : 'border-line bg-white hover:border-navy'"
      @dragenter.prevent="dragging = true" @dragover.prevent="dragging = true" @dragleave="onLeave($event)" @drop.prevent.stop="onDrop($event)">
      <span class="text-muted">${photoIcon}</span><span class="font-medium uppercase tracking-label">${esc(t.addPhotos)}</span><span class="text-sm text-muted">${esc(t.dropHere)}</span>
    </label>
    <div class="mt-2 grid grid-cols-2 gap-3 pointer-fine:hidden">
      <label class="btn-dark cursor-pointer px-3">${photoIcon}${esc(t.takePhoto)}<input type="file" accept="image/*" capture="environment" class="sr-only" @change="add($event.target.files); $event.target.value = ''"></label>
      <label class="btn-outline cursor-pointer px-3">${esc(t.fromGallery)}<input type="file" accept="image/*,.heic,.heif" multiple class="sr-only" @change="add($event.target.files); $event.target.value = ''"></label>
    </div>
    <input type="file" name="photos" id="${id}" multiple accept="image/*,.heic,.heif" class="sr-only" x-ref="input" @change="add($event.target.files)" tabindex="-1">
    <p class="mt-2 text-sm text-muted" x-show="items.length" x-cloak x-text="countText"></p>
    <p class="mt-2 text-sm text-muted" x-text="limitText"></p>
    <p class="mt-2 text-sm text-error" x-show="error" x-text="error" x-cloak></p>${err('photos')}
    <ul class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5" x-show="items.length" x-cloak>
      <template x-for="(p, index) in items" :key="p.key">
        <li class="relative aspect-square overflow-hidden rounded-sm bg-paper">
          <img x-show="p.url" :src="p.url" alt="" class="size-full object-cover">
          <span x-show="!p.url" class="flex size-full items-center justify-center break-all p-2 text-center text-xs text-muted" x-text="p.name"></span>
          <button type="button" class="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-navy/80 text-white hover:bg-navy" @click="remove(index)" :aria-label="${esc(JSON.stringify(t.removePhoto + ' '))} + p.name">${icon('x', 'size-4')}</button>
        </li>
      </template>
    </ul>
  </div>`;
}

export function leadForm(ctx, a = {}) {
  const lang = ctx.lang;
  const t = T[lang];
  const scanAvailable = Boolean(ctx.byKey('scan', lang));
  const mode = a.mode === 'scan' && scanAvailable ? 'scan' : 'quote';
  const brands = ctx.catalog.langs[lang].brands;
  const decks = {};
  for (const b of brands) for (const m of b.models) for (const d of m.decks) decks[d.id] = { model: m.id, label: `${d.name} (${modelTitle(b, m)})` };
  const privacy = ctx.byKey('privacy', 'pl');
  const catalogPage = ctx.byKey('catalog', lang);
  const config = {
    api: ctx.api, lang, mode, scanAvailable, decks, sheetsUrl: ctx.byKey('sheets', lang)?.url ?? '',
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
    icons: ctx.leafletIcons,
  };

  const boatOptions = brands.map((b) => `<optgroup label="${esc(b.name)}">${b.models.map((m) => `<option value="${m.id}">${esc(modelTitle(b, m))}${m.years ? ` (${esc(m.years)})` : ''}</option>`).join('')}</optgroup>`).join('');
  const boat = `
    <p class="mb-5 rounded-sm border-l-4 border-brand bg-paper px-4 py-3 text-base" x-show="deckLabel" x-cloak>${esc(t.selectedDeck)}: <strong x-text="deckLabel"></strong></p>
    <input type="hidden" name="deck" :value="deck">
    ${brands.length ? `<label for="lf-boat_model" class="${label}">${esc(t.boatSelect)}</label>
    <select id="lf-boat_model" name="boat_model" x-model="boatModel" class="${field}" ${aria('boat_model')}><option value="">${esc(t.notOnList)}</option>${boatOptions}</select>${err('boat_model')}` : ''}
    <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2" x-show="!boatModel" x-transition>
      ${brands.length ? `<p class="text-base text-muted sm:col-span-2">${esc(t.typeBoat)}</p>` : ''}
      ${input('boat_brand_name', t.brand)}
      ${input('boat_model_name', t.model)}
    </div>
    <p class="mt-2 text-sm text-error" x-show="errors.non_field_errors" x-text="errors.non_field_errors?.[0]" x-cloak></p>`;

  const material = `<fieldset><legend class="sr-only">${esc(t.material)}</legend>
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <template x-for="m in materials" :key="m.slug">
        <label class="flex cursor-pointer flex-col rounded-md border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand" :class="material === m.slug ? 'border-navy bg-paper' : 'border-line hover:border-navy/40'">
          <input type="radio" name="material" :value="m.slug" x-model="material" class="sr-only">
          <span class="font-medium" x-text="m.name"></span><span class="mt-1 text-sm text-muted" x-text="m.description"></span>
        </label>
      </template>
      <label class="flex cursor-pointer flex-col rounded-md border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand" :class="material === '' ? 'border-navy bg-paper' : 'border-line hover:border-navy/40'">
        <input type="radio" name="material" value="" x-model="material" class="sr-only">
        <span class="font-medium">${esc(t.advise)}</span><span class="mt-1 text-sm text-muted">${esc(t.adviseText)}</span>
      </label>
    </div>${err('material')}</fieldset>`;

  const contact = `<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
    ${input('full_name', t.fullName, { autocomplete: 'name', cls: 'sm:col-span-2', required: true })}
    ${input('email', t.email, { type: 'email', autocomplete: 'email', inputmode: 'email' })}
    ${input('phone', t.phone, { type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
  </div>`;

  const scan = scanAvailable ? `<section class="rounded-lg bg-white" aria-labelledby="lf-scan-title">
    <button type="button" class="flex w-full items-start gap-4 p-6 text-left max-[359px]:flex-wrap md:p-10" @click="toggleScan()" :aria-expanded="scanOpen.toString()" aria-controls="lf-scan">
      <span class="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-base font-medium tabular-nums">4</span>
      <span class="min-w-0 flex-1 max-[359px]:basis-40"><span id="lf-scan-title" class="block text-2xl font-medium tracking-tight">${esc(t.scanTitle)}</span><span class="mt-1 block text-base text-muted">${esc(t.scanHelp)}</span></span>
      <span class="mt-1 shrink-0 rounded-full border border-navy/25 px-4 py-1.5 text-sm font-medium" x-text="scanOpen ? ${esc(JSON.stringify(t.scanRemove))} : ${esc(JSON.stringify(t.scanAdd))}">${esc(t.scanAdd)}</span>
    </button>
    <fieldset id="lf-scan" class="space-y-5 border-t border-line p-6 md:p-10 md:pl-23" x-show="scanOpen" :disabled="!scanOpen" x-transition${mode === 'scan' ? '' : ' x-cloak'}>
      <legend class="sr-only">${esc(t.where)}</legend>
      <p class="text-base text-muted">${esc(t.whereHelp)}</p>
      ${input('street', t.street, { autocomplete: 'street-address' })}
      <div class="grid gap-5 sm:grid-cols-3">${input('postal_code', t.postal, { autocomplete: 'postal-code' })}${input('city', t.city, { autocomplete: 'address-level2', cls: 'sm:col-span-2' })}</div>
      ${input('country', t.country, { autocomplete: 'country-name' })}
      <div x-data="locationPicker" class="space-y-3 pt-2">
        <div><p class="${label}">${esc(t.mapTitle)}</p><p class="text-base text-muted">${esc(t.mapHelp)}</p>
          ${privacy ? `<p class="text-base"><a href="${privacy.url}#lokalizacja" class="underline" target="_blank">${esc(t.mapPrivacy)}</a></p>` : ''}</div>
        <input type="hidden" name="latitude" :value="lat ?? ''"><input type="hidden" name="longitude" :value="lng ?? ''">
        <input type="hidden" name="location_source" :value="source"><input type="hidden" name="location_accuracy_m" :value="accuracy ?? ''">
        <div class="isolate"><div x-ref="map" class="h-72 w-full rounded-md border border-line bg-paper sm:h-80" role="application" aria-label="${esc(t.mapLabel)}"></div></div>
        <p class="text-base" :class="hasPin ? 'text-navy' : 'text-muted'" x-text="statusText"></p>
        <p class="text-sm text-error" x-show="error" x-text="error" x-cloak></p>
        <div class="flex flex-col gap-3 sm:flex-row">
          <button type="button" class="btn-outline" @click="locate()" :disabled="locating">${icon('pin', 'size-5')}<span x-show="!locating">${esc(t.locate)}</span><span x-show="locating" x-cloak>${esc(t.locating)}</span></button>
          <button type="button" class="btn text-navy underline-offset-4 hover:underline" x-show="hasPin" x-cloak @click="clearPin()">${esc(t.removePin)}</button>
        </div>
      </div>
    </fieldset>
  </section>` : '';

  const photos = photoPicker(t) + `
    <div class="mt-6"><label for="lf-notes" class="${label}">${esc(t.notes)}</label><textarea id="lf-notes" name="notes" rows="4" class="${field}" ${aria('notes')}></textarea>${err('notes')}</div>`;

  const n = scanAvailable ? 6 : 5;
  const send = `<div class="space-y-5">
    <label class="flex cursor-pointer items-start gap-3 text-base"><input type="checkbox" name="consent_rodo" value="on" x-model="consent" class="mt-1 size-5 shrink-0 accent-navy" ${aria('consent_rodo')}><span>${esc(t.consent)} <span class="text-muted" aria-hidden="true">*</span></span></label>${err('consent_rodo')}
    ${privacy ? `<p class="text-base text-muted">${t.privacy(privacy.url)}</p>` : ''}
    <p class="rounded-sm bg-paper px-4 py-3 text-base" x-show="message" x-text="message" x-cloak role="alert"></p>
    <button type="submit" class="btn-dark w-full sm:w-auto" :disabled="sending || !ready"><span x-show="!sending" x-text="submitLabel">${esc(mode === 'scan' ? t.submitScan : t.submitQuote)}</span><span x-show="sending" x-cloak>${esc(t.sending)}</span></button>
  </div>`;

  const thanks = `<section class="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center md:p-14" x-show="done" x-cloak tabindex="-1" x-ref="thanks">
    <span class="mx-auto grid size-14 place-items-center rounded-full bg-brand" aria-hidden="true"><svg class="size-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
    <p class="eyebrow mt-6">${esc(t.sent)}</p>
    <h2 class="mt-4 whitespace-pre-line text-title font-medium leading-tight tracking-tight" x-text="result.kind === 'scan' ? ${esc(JSON.stringify(t.thanksScan.replace(' — ', '\n')))} : ${esc(JSON.stringify(t.thanksQuote.replace(' — ', '\n')))}"></h2>
    <p class="mt-4 lead-text"><span x-text="result.kind === 'scan' ? ${esc(JSON.stringify(t.thanksScanText))} : ${esc(JSON.stringify(t.thanksQuoteText))}"></span> <span x-show="result.has_email">${esc(t.thanksEmail)}</span></p>
    <p class="mt-4 text-muted">${esc(t.thanksMore)}</p>
    ${catalogPage ? `<a href="${catalogPage.url}" class="btn-outline mt-10">${esc(t.backCatalog)}</a>` : ''}
  </section>`;

  return `<div x-data="leadForm(${esc(JSON.stringify(config))})">
  ${thanks}
  <p class="mb-6 rounded-sm border-l-4 border-error bg-white px-4 py-3 text-base" x-show="configError && !done" x-text="configError" x-cloak role="alert"></p>
  <form x-show="!done" @submit.prevent="submit()" @input="refresh()" @change="refresh()" @pin-change="hasPin = $event.detail.hasPin" novalidate class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
    <div class="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="space-y-4">
      ${step(1, 'lf-boat', t.boat, t.boatHelp, boat)}
      ${step(2, 'lf-material', t.material, t.materialHelp, material)}
      ${step(3, 'lf-contact', t.contact, t.contactHelp, contact)}
      ${scan}
      ${step(scanAvailable ? 5 : 4, 'lf-photos-title', t.photosTitle, t.photosHelp, photos)}
      ${step(n, 'lf-send', t.send, '', send)}
    </div>
    <aside class="lg:sticky lg:top-24" aria-label="${esc(t.summary)}">
      <div class="rounded-lg bg-navy p-6 text-white">
        <p class="eyebrow-dark">${esc(t.summary)}</p>
        <dl class="mt-5 space-y-4 text-base">
          <div><dt class="text-white/60">${esc(t.summaryBoat)}</dt><dd class="mt-0.5 text-lg" x-text="boatLabel || '—'">—</dd></div>
          <div><dt class="text-white/60">${esc(t.summaryMaterial)}</dt><dd class="mt-0.5 text-lg" x-text="materialLabel"></dd></div>
          ${scanAvailable ? `<div><dt class="text-white/60">${esc(t.summaryKind)}</dt><dd class="mt-1"><span class="inline-block rounded-full bg-brand px-3 py-1 text-sm font-medium text-navy" x-text="kindLabel"></span></dd></div>` : ''}
        </dl>
      </div>
    </aside>
  </form>
</div>`;
}
