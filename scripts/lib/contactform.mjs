// {{ contactForm }} — prosty formularz kontaktowy (temat `contact`) na stronie Kontakt, wysyłany do publicznego API
// fabostore (GET leads/config/ → token, POST leads/ z polem `topic=contact`). Imię i nazwisko, e-mail lub telefon,
// wiadomość (pole `notes`, do 2000 znaków), zgoda RODO; bez łodzi, adresu, mapy i zdjęć.
// Wycena pokładu zostaje pod /wycena/. Opis API: fabostore/docs/API_PUBLIC.md.
import { esc } from './util.mjs';
import { T as LEAD, field, label, err, aria, input } from './leadform.mjs';

const S = {
  pl: {
    message: 'Wiadomość',
    messageHelp: 'Napisz, w czym możemy pomóc. Wycenę pokładu najłatwiej zamówić przez formularz wyceny.',
    send: 'Wyślij wiadomość',
    consent: 'Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na wiadomość.',
    failed: 'Nie udało się wysłać wiadomości. Spróbuj za chwilę ponownie albo zadzwoń do nas: {phone}.',
    sent: 'Wiadomość wysłana',
    thanks: 'Dziękujemy — odezwiemy się',
    thanksText: 'Wiadomość dotarła do nas. Przeczytamy ją i odezwiemy się.',
  },
  en: {
    message: 'Message',
    messageHelp: 'Tell us how we can help. The quote form is the easiest way to ask for a deck quote.',
    send: 'Send the message',
    consent: 'I agree to the processing of my data for the purpose of replying to this message.',
    failed: 'We could not send your message. Please try again in a moment or call us: {phone}.',
    sent: 'Message sent',
    thanks: 'Thank you — we will get back to you',
    thanksText: 'We have received your message. We will read it and get back to you.',
  },
  de: {
    message: 'Nachricht',
    messageHelp: 'Schreiben Sie, wie wir helfen können. Ein Angebot für ein Deck fordern Sie am einfachsten über das Angebotsformular an.',
    send: 'Nachricht senden',
    consent: 'Ich stimme der Verarbeitung meiner Daten zur Beantwortung dieser Nachricht zu.',
    failed: 'Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder rufen Sie uns an: {phone}.',
    sent: 'Nachricht gesendet',
    thanks: 'Vielen Dank — wir melden uns',
    thanksText: 'Ihre Nachricht ist bei uns eingegangen. Wir lesen sie und melden uns.',
  },
  cs: {
    message: 'Zpráva',
    messageHelp: 'Napište, s čím vám můžeme pomoci. Nabídku na palubu nejsnáze získáte přes formulář poptávky.',
    send: 'Odeslat zprávu',
    consent: 'Souhlasím se zpracováním svých údajů za účelem odpovědi na tuto zprávu.',
    failed: 'Zprávu se nepodařilo odeslat. Zkuste to prosím za chvíli znovu, nebo nám zavolejte: {phone}.',
    sent: 'Zpráva odeslána',
    thanks: 'Děkujeme — ozveme se',
    thanksText: 'Zprávu jsme obdrželi. Přečteme si ji a ozveme se.',
  },
};

export function contactForm(ctx) {
  const lang = ctx.lang;
  const t = { ...LEAD[lang], ...S[lang] };
  const privacy = ctx.byKey('privacy', 'pl');
  const config = {
    api: ctx.api, lang,
    t: Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.replaceAll('{phone}', ctx.site.contact.phone)])),
  };

  const thanks = `<section class="mx-auto max-w-2xl rounded-lg bg-white p-8 text-center md:p-14" x-show="done" x-cloak tabindex="-1" x-ref="thanks">
    <span class="mx-auto grid size-14 place-items-center rounded-full bg-brand" aria-hidden="true"><svg class="size-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
    <p class="eyebrow mt-6">${esc(t.sent)}</p>
    <h2 class="mt-4 whitespace-pre-line text-title font-medium leading-tight tracking-tight">${esc(t.thanks.replace(' — ', '\n'))}</h2>
    <p class="mt-4 lead-text">${esc(t.thanksText)} <span x-show="result.has_email">${esc(t.thanksEmail)}</span></p>
  </section>`;

  return `<div x-data="contactForm(${esc(JSON.stringify(config))})" id="formularz">
  ${thanks}
  <p class="mb-6 rounded-sm border-l-4 border-error bg-white px-4 py-3 text-base" x-show="configError && !done" x-text="configError" x-cloak role="alert"></p>
  <form x-show="!done" @submit.prevent="submit()" novalidate class="mx-auto max-w-3xl rounded-lg bg-white p-6 md:p-10">
    <div class="hidden" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <input type="hidden" name="topic" value="contact">
    <div class="space-y-5">
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
        ${input('full_name', t.fullName, { autocomplete: 'name', cls: 'sm:col-span-2', required: true })}
        ${input('email', t.email, { type: 'email', autocomplete: 'email', inputmode: 'email' })}
        ${input('phone', t.phone, { type: 'tel', autocomplete: 'tel', inputmode: 'tel' })}
      </div>
      <p class="text-sm text-muted">${esc(t.contactHelp)}</p>
      <div><label for="cf-notes" class="${label}">${esc(t.message)} <span class="text-muted" aria-hidden="true">*</span></label>
        <textarea id="cf-notes" name="notes" rows="6" maxlength="2000" class="${field}" ${aria('notes')}></textarea>
        <p class="mt-2 text-sm text-muted">${esc(t.messageHelp)}</p>${err('notes')}</div>
      <label class="flex cursor-pointer items-start gap-3 text-base"><input type="checkbox" name="consent_rodo" value="on" x-model="consent" class="mt-1 size-5 shrink-0 accent-navy" ${aria('consent_rodo')}><span>${esc(t.consent)} <span class="text-muted" aria-hidden="true">*</span></span></label>${err('consent_rodo')}
      ${privacy ? `<p class="text-base text-muted">${t.privacy(privacy.url)}</p>` : ''}
      <p class="rounded-sm bg-paper px-4 py-3 text-base" x-show="message" x-text="message" x-cloak role="alert"></p>
      <button type="submit" class="btn-dark w-full sm:w-auto" :disabled="sending || !ready"><span x-show="!sending">${esc(t.send)}</span><span x-show="sending" x-cloak>${esc(t.sending)}</span></button>
    </div>
  </form>
</div>`;
}
