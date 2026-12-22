---
key: faq
layout: deck
title: FAQ
seoTitle: FAQ — Fragen zum Schaumstoffdeck | VENDECK
heading: Häufige Fragen
description: Häufige Fragen zum VENDECK-Deckschaum — Montage, Vorbereitung des Untergrunds, Schablonen, Reinigung und Garantie.
lead: Keine passende Antwort gefunden? Schreiben Sie uns.
hero: gallery/vendeck-018.jpg
faqSchema: true
---
<div data-reveal>
{{ faqList }}
</div>
<div class="mt-12 flex flex-col gap-8 rounded-lg bg-white p-6 text-center md:mt-16 md:p-10 xl:flex-row xl:items-center xl:justify-between xl:text-left" data-reveal>
  <div>
    <p class="text-balance text-[26px] font-medium leading-tight tracking-tight md:text-[28px]">Keine Antwort<br><span class="text-muted">gefunden?</span></p>
    <p class="mt-3 text-lg leading-snug text-navy/70">Schreiben Sie uns oder rufen Sie an.</p>
  </div>
  <div class="mx-auto flex w-full max-w-sm shrink-0 flex-col gap-3 md:w-auto md:max-w-none md:flex-row xl:mx-0">
    <a href="{{ url key="contact" }}" class="btn-dark">Frage stellen {{ icon name="arrow-right" class="size-4" }}</a>
    <a href="tel:{{ site path="contact.phoneHref" }}" class="btn-outline whitespace-nowrap">{{ icon name="phone" class="size-4" }} {{ site path="contact.phone" }}</a>
  </div>
</div>
