// {{ shipyardForm }} — formularz zapytania stoczni (temat `shipyard`), wysyłany do publicznego API fabostore
// (GET leads/config/ → token, POST leads/ z polem `topic=shipyard`). Rodzaj leada „quote": firma, kraj, modele łodzi
// i ilości w roku; bez mapy, zdjęć i plików (etap 1 — rysunki stocznia wysyła mailem po pierwszym kontakcie).
// Brak cen i terminów w tekstach. Opis API: fabostore/docs/API_PUBLIC.md.
import { esc } from './util.mjs';
import { T as LEAD, field, label, err, aria, input, step } from './leadform.mjs';

const S = {
  pl: {
    itemTitle: 'O Waszej stoczni',
    itemHelp: 'Napisz, jakie łodzie budujecie i ile ich powstaje w roku.',
    company: 'Stocznia (nazwa firmy)',
    boatModels: 'Modele łodzi i ilości w roku',
    boatModelsHelp: 'Np. model A — 20 szt., model B — 8 szt.',
    contactTitle: 'Kto się z Wami skontaktuje?',
    send: 'Wyślij zapytanie',
    sendHelp: 'Rysunki pokładów możesz przesłać w odpowiedzi na nasz mail z potwierdzeniem.',
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu obsługi zapytania.',
    summary: 'Twoje zapytanie',
    summaryCompany: 'Stocznia',
    summaryCountry: 'Kraj',
    failed: 'Nie udało się wysłać zapytania. Spróbuj za chwilę ponownie albo zadzwoń do nas: {phone}.',
    sent: 'Zapytanie wysłane',
    thanks: 'Dziękujemy — odezwiemy się w sprawie współpracy',
    thanksText: 'Zapytanie dotarło do nas. Sprawdzimy dane i odezwiemy się w sprawie współpracy.',
  },
  en: {
    itemTitle: 'About your shipyard',
    itemHelp: 'Tell us which boats you build and how many a year.',
    company: 'Shipyard (company name)',
    boatModels: 'Boat models and yearly volumes',
    boatModelsHelp: 'E.g. model A — 20 pcs, model B — 8 pcs.',
    contactTitle: 'Who should we contact?',
    send: 'Send the enquiry',
    sendHelp: 'You can send the deck drawings in reply to our confirmation email.',
    consent: 'I agree to the processing of my data for the purpose of handling this enquiry.',
    summary: 'Your enquiry',
    summaryCompany: 'Shipyard',
    summaryCountry: 'Country',
    failed: 'We could not send your enquiry. Please try again in a moment or call us: {phone}.',
    sent: 'Enquiry sent',
    thanks: 'Thank you — we will get back to you about working together',
    thanksText: 'We have received your enquiry. We will check the details and get back to you about working together.',
  },
  de: {
    itemTitle: 'Über Ihre Werft',
    itemHelp: 'Schreiben Sie, welche Boote Sie bauen und wie viele pro Jahr.',
    company: 'Werft (Firmenname)',
    boatModels: 'Bootsmodelle und Jahresmengen',
    boatModelsHelp: 'Z. B. Modell A — 20 Stk., Modell B — 8 Stk.',
    contactTitle: 'Wer ist Ihr Ansprechpartner?',
    send: 'Anfrage senden',
    sendHelp: 'Die Deckzeichnungen können Sie als Antwort auf unsere Bestätigungs-E-Mail senden.',
    consent: 'Ich stimme der Verarbeitung meiner Daten zur Bearbeitung dieser Anfrage zu.',
    summary: 'Ihre Anfrage',
    summaryCompany: 'Werft',
    summaryCountry: 'Land',
    failed: 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an: {phone}.',
    sent: 'Anfrage gesendet',
    thanks: 'Vielen Dank — wir melden uns zur Zusammenarbeit',
    thanksText: 'Ihre Anfrage ist bei uns eingegangen. Wir prüfen die Angaben und melden uns zur Zusammenarbeit.',
  },
  cs: {
    itemTitle: 'O vaší loděnici',
    itemHelp: 'Napište, jaké lodě stavíte a kolik jich ročně vznikne.',
    company: 'Loděnice (název firmy)',
    boatModels: 'Modely lodí a roční množství',
    boatModelsHelp: 'Např. model A — 20 ks, model B — 8 ks.',
    contactTitle: 'Kdo vás bude kontaktovat?',
    send: 'Odeslat poptávku',
    sendHelp: 'Výkresy palub nám můžete poslat v odpovědi na naši potvrzovací zprávu.',
    consent: 'Souhlasím se zpracováním svých údajů za účelem vyřízení této poptávky.',
    summary: 'Vaše poptávka',
    summaryCompany: 'Loděnice',
    summaryCountry: 'Země',
    failed: 'Poptávku se nepodařilo odeslat. Zkuste to prosím za chvíli znovu, nebo nám zavolejte: {phone}.',
    sent: 'Poptávka odeslána',
    thanks: 'Děkujeme — ozveme se ohledně spolupráce',
    thanksText: 'Poptávku jsme obdrželi. Zkontrolujeme údaje a ozveme se ohledně spolupráce.',
  },
};

export function shipyardForm(ctx) {
  const lang = ctx.lang;
  const t = { ...LEAD[lang], ...S[lang] };
  const privacy = ctx.byKey('privacy', 'pl');
  const config = {
    api: ctx.api, lang,
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
  };

  const itemStep = `<div class="space-y-5">
    ${input('company_name', t.company, { autocomplete: 'organization', required: true })}
    ${input('country', t.country, { autocomplete: 'country-name', required: true })}
    <div><label for="yf-boat_models" class="${label}">${esc(t.boatModels)} <span class="text-muted" aria-hidden="true">*</span></label>
      <textarea id="yf-boat_models" name="boat_models" rows="4" maxlength="2000" class="${field}" ${aria('boat_models')}></textarea>
      <p class="mt-2 text-sm text-muted">${esc(t.boatModelsHelp)}</p>${err('boat_models')}</div>
  </div>`;

  const contact = `<div class="grid gap-5 sm:grid-cols-2">
    ${input('full_name', t.fullName, { autocomplete: 'name', cls: 'sm:col-span-2', required: true })}
    ${input('email', t.email, { type: 'email', autocomplete: 'email', inputmode: 'email' })}
    ${input('phone', t.phone, { type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
  </div>`;

  const send = `<div class="space-y-5">
    <p class="text-base text-muted">${esc(t.sendHelp)}</p>
    <div><label for="yf-notes" class="${label}">${esc(t.notes)}</label><textarea id="yf-notes" name="notes" rows="4" class="${field}" ${aria('notes')}></textarea>${err('notes')}</div>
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

  return `<div x-data="shipyardForm(${esc(JSON.stringify(config))})" id="zapytanie">
  ${thanks}
  <p class="mb-6 rounded-sm border-l-4 border-error bg-white px-4 py-3 text-base" x-show="configError && !done" x-text="configError" x-cloak role="alert"></p>
  <form x-show="!done" @submit.prevent="submit()" novalidate class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
    <div class="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <input type="hidden" name="topic" value="shipyard">
    <div class="space-y-4">
      ${step(1, 'yf-item-title', t.itemTitle, t.itemHelp, itemStep)}
      ${step(2, 'yf-contact', t.contactTitle, t.contactHelp, contact)}
      ${step(3, 'yf-send', t.send, '', send)}
    </div>
    <aside class="lg:sticky lg:top-24" aria-label="${esc(t.summary)}">
      <div class="rounded-lg bg-navy p-6 text-white">
        <p class="eyebrow-dark">${esc(t.summary)}</p>
        <dl class="mt-5 space-y-4 text-base">
          <div><dt class="text-white/60">${esc(t.summaryCompany)}</dt><dd class="mt-0.5 text-lg" x-text="company || '—'">—</dd></div>
          <div><dt class="text-white/60">${esc(t.summaryCountry)}</dt><dd class="mt-0.5 text-lg" x-text="country || '—'">—</dd></div>
        </dl>
      </div>
    </aside>
  </form>
</div>`;
}
