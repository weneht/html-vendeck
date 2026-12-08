---
tytul: Architektura informacji
status: draft
---

# Sitemap (MVP)

```
/                         Strona główna
/poklady-piankowe          Linia piankowa (EVA)
  /<produkt>
/poklady-kompozytowe       Linia kompozytowa
  /<produkt>
/na-wymiar                 Proces: szablon → projekt → produkcja → montaż
/realizacje                Case studies (filtr: typ łodzi, produkt)
  /<realizacja>
/dla-stoczni               B2B / OEM
/dla-dealerow              Program partnerski
/poradniki                 Blog
  /<artykul>
/kolory-i-faktury          Próbnik
/do-pobrania               Karty TDS, instrukcje montażu
/faq
/o-nas
/kontakt                   + formularz wyceny
/polityka-prywatnosci
/en/...                    wersja angielska
```

Uwaga: w adresach URL bez polskich znaków (np. `/poklady-piankowe`).

## Ścieżki użytkownika
1. Armator: Home → Na wymiar → Realizacje → Wycena
2. Stocznia: Home → Dla stoczni → Pokłady kompozytowe → Kontakt
3. DIY: Poradnik (Google) → Produkt → Wycena / sklep

## products.vendeck.com (fabostore — osobna aplikacja)

```
/                          Start (wyszukiwarka modeli łodzi)
/katalog/                  Marki łodzi            EN: /en/catalog/
  /<marka>/                Modele marki
    /<model>/              Wzory pokładów dla modelu
/szukaj/                   Wyszukiwanie (htmx)    EN: /en/search/
/skanowanie/               Formularz zamówienia skanowania/pomiaru   EN: /en/scan/
  /dziekujemy/                                     EN: /en/scan/thank-you/
/polityka-prywatnosci/                            EN: /en/privacy-policy/
/logowanie/, /konto/       Konta monterów         EN: /en/login/, /en/account/
```

Nagłówek i stopka są wspólne z vendeck.com (menu vendeck.com z adresami absolutnymi + linki do katalogu i skanowania). Szczegóły: `README.md` → products.vendeck.com.
