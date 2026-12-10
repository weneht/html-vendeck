---
key: faq
title: FAQ
seoTitle: FAQ — Fragen zum Schaumstoffdeck | VENDECK
heading: Häufige Fragen
description: Häufige Fragen zum VENDECK-Deckschaum — Montage, Vorbereitung des Untergrunds, Schablonen, Reinigung und Garantie.
lead: Keine passende Antwort gefunden? Schreiben Sie uns.
hero: gallery/vendeck-018.jpg
faqSchema: true
---
<div class="relative isolate grid gap-14 overflow-x-clip lg:grid-cols-12 lg:gap-16">
  {{ deckArt class="deck-art -left-40 bottom-0 w-[760px] -rotate-6" }}
  <div class="lg:col-span-4">
    <div class="lg:sticky lg:top-28" data-reveal>
      <p class="eyebrow">FAQ</p>
      <p class="subhead mt-5">Keine Antwort<br><span class="text-muted">gefunden?</span></p>
      <p class="mt-6 text-lg leading-relaxed text-navy/70">Schreiben Sie uns oder rufen Sie an — wir antworten an Werktagen.</p>
      <div class="mt-8 flex flex-col items-start gap-4">
        <a href="{{ url key="contact" }}" class="btn-dark">Frage stellen {{ icon name="arrow-right" class="size-4" }}</a>
        <a href="tel:{{ site path="contact.phoneHref" }}" class="text-xl font-medium tracking-tight text-navy underline decoration-brand decoration-2 underline-offset-8 hover:decoration-navy">{{ site path="contact.phone" }}</a>
      </div>
    </div>
  </div>
  <div class="lg:col-span-8" data-reveal style="--d:1">
{{ faqList }}
  </div>
</div>
