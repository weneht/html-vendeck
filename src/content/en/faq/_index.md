---
key: faq
layout: deck
title: FAQ
seoTitle: FAQ — foam boat decking questions | VENDECK
heading: Frequently asked questions
description: Frequently asked questions about VENDECK deck foam — installation, surface preparation, templates, cleaning and warranty.
lead: Can't find your answer here? Get in touch.
hero: gallery/vendeck-018.jpg
faqSchema: true
---
<div data-reveal>
{{ faqList }}
</div>
<div class="mt-12 flex flex-col gap-8 rounded-lg bg-white p-6 text-center md:mt-16 md:p-10 xl:flex-row xl:items-center xl:justify-between xl:text-left" data-reveal>
  <div>
    <p class="text-balance text-[26px] font-medium leading-tight tracking-tight md:text-[28px]">Can't find<br><span class="text-muted">your answer?</span></p>
    <p class="mt-3 text-lg leading-snug text-navy/70">Email or call us.</p>
  </div>
  <div class="mx-auto flex w-full max-w-sm shrink-0 flex-col gap-3 md:w-auto md:max-w-none md:flex-row xl:mx-0">
    <a href="{{ url key="contact" }}" class="btn-dark">Ask a question {{ icon name="arrow-right" class="size-4" }}</a>
    <a href="tel:{{ site path="contact.phoneHref" }}" class="btn-outline whitespace-nowrap">{{ icon name="phone" class="size-4" }} {{ site path="contact.phone" }}</a>
  </div>
</div>
