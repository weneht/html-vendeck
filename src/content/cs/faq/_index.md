---
key: faq
title: FAQ
seoTitle: FAQ — otázky k pěnové palubě | VENDECK
heading: Časté otázky
description: Časté otázky k palubní pěně VENDECK — montáž, příprava povrchu, šablony, čištění a záruka.
lead: Nenašli jste odpověď? Napište nám.
hero: gallery/vendeck-018.jpg
faqSchema: true
---
<div class="relative isolate grid gap-14 overflow-x-clip lg:grid-cols-12 lg:gap-16">
  {{ deckArt class="deck-art -left-40 bottom-0 w-[760px] -rotate-6" }}
  <div class="lg:col-span-4">
    <div class="lg:sticky lg:top-28" data-reveal>
      <p class="eyebrow">FAQ</p>
      <p class="subhead mt-5">Nenašli jste<br><span class="text-muted">odpověď?</span></p>
      <p class="mt-6 text-lg leading-relaxed text-navy/70">Napište nebo zavolejte — odpovídáme v pracovní dny.</p>
      <div class="mt-8 flex flex-col items-start gap-4">
        <a href="{{ url key="contact" }}" class="btn-dark">Zeptat se {{ icon name="arrow-right" class="size-4" }}</a>
        <a href="tel:{{ site path="contact.phoneHref" }}" class="text-xl font-medium tracking-tight text-navy underline decoration-brand decoration-2 underline-offset-8 hover:decoration-navy">{{ site path="contact.phone" }}</a>
      </div>
    </div>
  </div>
  <div class="lg:col-span-8" data-reveal style="--d:1">
{{ faqList }}
  </div>
</div>
