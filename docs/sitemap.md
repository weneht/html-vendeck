---
tytul: Architektura informacji
status: draft
---

# Sitemap

Stan 2026-12-09 (wg propozycji z 2026-12-04). Menu: Pokłady VENDECK ▾ · Stocznie · Właściciele łodzi · Wędkarze · Realizacje · Kontakt.

```
/                          Strona główna
/vendeck/                  Pokłady VENDECK (strona zbiorcza)       EN: /en/vendeck/
  /vendeck/kolory/         Kolory                                  EN: /en/vendeck/colors/
  /vendeck/wzory/          Wzory                                   EN: /en/vendeck/patterns/
  /vendeck/style/          Style frezowania                        EN: /en/vendeck/milling-styles/
  /vendeck/grafika/        Grafika                                 EN: /en/vendeck/graphics/
  /vendeck/produkty/       Produkty                                EN: /en/vendeck/related-products/
  /vendeck/czyszczenie/    Czyszczenie                             EN: /en/vendeck/maintenance/
  /faq/                    FAQ (w menu pod Pokłady VENDECK)        EN: /en/faq/
/stocznie/                 Stocznie — robocza, noindex             EN: /en/shipyards/
/wlasciciele-lodzi/        Właściciele łodzi — robocza, noindex    EN: /en/boat-owners/
/wedkarze/                 Wędkarze — robocza, noindex             EN: /en/anglers/
/vendeck/galeria/          Realizacje                              EN: /en/vendeck/gallery/
/jak-pracujemy/            Jak pracujemy (poza menu: strona główna, stopka)   EN: /en/how-we-operate/
/kontakt/                  Kontakt                                 EN: /en/contact/
/katalog/                  Katalog pokładów (marki łodzi, z API)   EN: /en/catalogue/
  /katalog/<marka>/        Modele marki (generowane w buildzie)
    /katalog/<marka>/<model>/  Pokłady dla modelu
/skanowanie/               Zamówienie skanowania (tylko PL)
/wycena/                   Zapytanie o wycenę                      EN: /en/quote/
```

Uwaga: w adresach URL bez polskich znaków.

## Ścieżki użytkownika
1. Stocznia: Home → Stocznie → Kontakt
2. Właściciel łodzi: Home → wyszukiwarka → strona modelu → skanowanie (PL) albo wycena; brak łodzi → skanowanie/wycena
3. Wędkarz: Home → Wędkarze → Kontakt

## api.vendeck.com (fabostore — backend)

Bez stron publicznych (etap 5 planu `fabostore/docs/PLAN_API_PUBLIC.md`): publiczne API `/api/public/v1/` + panel admina; pozostałe adresy → 301 na https://vendeck.com/.
products.vendeck.com nigdy nie działał produkcyjnie — bez przekierowań ze starych adresów.
