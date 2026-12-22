---
tytul: Architektura informacji
status: draft
---

# Sitemap

Stan 2026-12-10. Menu: Pokłady VENDECK ▾ · Stocznie · Właściciele łodzi · Wędkarze · Realizacje · Kontakt. Języki: PL, EN, DE, CS (decyzja 2026-12-10); Skanowanie tylko PL (C008).

| Strona | PL | EN | DE | CS |
|---|---|---|---|---|
| home | `/` | `/en/` | `/de/` | `/cs/` |
| decks | `/vendeck/` | `/en/vendeck/` | `/de/vendeck/` | `/cs/vendeck/` |
| colors | `/vendeck/kolory/` | `/en/vendeck/colors/` | `/de/vendeck/farben/` | `/cs/vendeck/barvy/` |
| patterns | `/vendeck/wzory/` | `/en/vendeck/patterns/` | `/de/vendeck/muster/` | `/cs/vendeck/vzory/` |
| milling | `/vendeck/style/` | `/en/vendeck/milling-styles/` | `/de/vendeck/fraesstile/` | `/cs/vendeck/styly-frezovani/` |
| graphics | `/vendeck/grafika/` | `/en/vendeck/graphics/` | `/de/vendeck/grafiken/` | `/cs/vendeck/grafika/` |
| products | `/vendeck/produkty/` | `/en/vendeck/related-products/` | `/de/vendeck/zubehoer/` | `/cs/vendeck/souvisejici-produkty/` |
| cleaning | `/vendeck/czyszczenie/` | `/en/vendeck/maintenance/` | `/de/vendeck/pflege/` | `/cs/vendeck/udrzba/` |
| faq | `/faq/` | `/en/faq/` | `/de/faq/` | `/cs/faq/` |
| shipyards | `/stocznie/` | `/en/shipyards/` | `/de/werften/` | `/cs/lodenice/` |
| sheets | `/stocznie/arkusze/` | `/en/shipyards/sheets/` | `/de/werften/platten/` | `/cs/lodenice/archy/` |
| shipyard-request | `/stocznie/zapytanie/` | `/en/shipyards/enquiry/` | `/de/werften/anfrage/` | `/cs/lodenice/spoluprace/` |
| owners | `/wlasciciele-lodzi/` | `/en/boat-owners/` | `/de/bootseigner/` | `/cs/majitele-lodi/` |
| anglers | `/wedkarze/` | `/en/anglers/` | `/de/angler/` | `/cs/rybari/` |
| gallery | `/vendeck/galeria/` | `/en/vendeck/gallery/` | `/de/vendeck/referenzen/` | `/cs/vendeck/realizace/` |
| process | `/jak-pracujemy/` | `/en/how-we-operate/` | `/de/so-arbeiten-wir/` | `/cs/jak-pracujeme/` |
| contact | `/kontakt/` | `/en/contact/` | `/de/kontakt/` | `/cs/kontakt/` |
| catalog | `/katalog/` | `/en/catalogue/` | `/de/katalog/` | `/cs/katalog/` |
| scan | `/skanowanie/` | — | — | — |
| quote | `/wycena/` | `/en/quote/` | `/de/angebot/` | `/cs/poptavka/` |
| order | `/zamowienie/` | `/en/order/` | `/de/bestellung/` | `/cs/objednavka/` |
| FAQ — 7 odpowiedzi | `/faq/…/` | `/en/faq/…/` | `/de/faq/…/` | `/cs/faq/…/` |

Katalog: `<katalog>/<marka>/`, `<katalog>/<marka>/<model>/` i `<katalog>/<marka>/<model>/<pokład>/` — generowane w buildzie z API, w każdym języku pod adresem strony katalogu.

Uwaga: w adresach URL bez znaków diakrytycznych (ü → ue, ř → r).

## Ścieżki użytkownika
1. Stocznia: Home → Stocznie → Kontakt
2. Właściciel łodzi: Home → wyszukiwarka → strona modelu → skanowanie (PL) albo wycena; brak łodzi → skanowanie/wycena
3. Wędkarz: Home → Wędkarze → Kontakt

## api.vendeck.com (fabostore — backend)

Bez stron publicznych (etap 5 planu `fabostore/docs/PLAN_API_PUBLIC.md`): publiczne API `/api/public/v1/` + panel admina; pozostałe adresy → 301 na https://vendeck.com/.
products.vendeck.com nigdy nie działał produkcyjnie — bez przekierowań ze starych adresów.
