---
tytul: Analiza SEO janmor.com.pl — co przenieść na vendeck.com
status: draft
data: 2026-12-10
---

# Analiza SEO janmor.com.pl — co przenieść na vendeck.com

Źródło: pliki projektu strony janmor (`~/work/janmor/1_Aktywne/Strona-internetowa/`): paczka produkcyjna z 2026-11-03, skrypt budowania, kopia starej Joomli (pliki + konfiguracja). Nowa strona działa od 2026-11-03, Search Console (usługa domenowa + sitemap) od 2026-11-22.

**Zastrzeżenie.** Nie mam danych z Search Console, więc wzrostu nie da się przypisać konkretnym zmianom — kolejność przyczyn niżej to hipotezy. Do potwierdzenia: eksport z GSC → Skuteczność, porównanie 4 tyg. przed i po 3.11, rozbicie wg **kraju**, **strony** i **zapytania** (usługa domenowa pokazuje też dane sprzed weryfikacji).

## 1. Co zmieniono: stara Joomla → nowa strona

| Obszar | Stara strona (Joomla) | Nowa strona (od 3.11.2026) |
|---|---|---|
| Języki | PL + EN | 11 języków (PL, EN, DE, NL, FR, IT, ES, PT, HR, LT, UK), 132 adresy w sitemap |
| Adresy | `/index.php/extensions-3/janmor-33`, `/index.php/en/extensions-9/...` | czyste, w języku strony: `/produkcja-zlecona/`, `/de/lohnfertigung-boote/`, `/fr/sous-traitance-construction-bateaux/` |
| Tytuły | nazwy z menu, bez marki (`sitename_pagetitles = 0`) | fraza usługi + marka: „Produkcja zlecona łodzi i jachtów \| Janmor” |
| Opisy (description) | jeden globalny dla całej strony („Produkcja jachtów, budowa kadłubow”) + meta keywords | osobny dla każdej strony i języka, 130–160 znaków, z konkretami: do 12 m, do 45 stóp, 1850 m² hal, od 1977, lokalizacja |
| robots.txt | blokował m.in. `/images/`, `/media/`, `/templates/`, `/components/` — Google nie widział zdjęć ani CSS/JS | blokuje tylko skrypt formularza |
| Sitemap | brak | `sitemap.xml` z hreflang dla wszystkich języków, zgłoszona w GSC |
| hreflang | brak | na stronach i w sitemap, `x-default` → EN |
| Dane strukturalne | nie stwierdziłam | `LocalBusiness` (adres, geo, telefon, rok założenia, `sameAs`) + `WebPage` na każdej podstronie z odwołaniem do firmy |
| Jeden adres strony | nie sprawdzałam | 301: http → https, www → bez www |
| Stare adresy | — | 301 ze wszystkich 132 adresów Joomli, sprawdzone po wdrożeniu |
| Obrazy | jpg z Joomli (zablokowane w robots) | WebP, `width`/`height`, `loading="lazy"`, opisowe `alt` („Laminowanie metodą infuzji w stoczni Janmor”), osobny obraz OG 1200×630 na stronę |
| Treść | — | ok. 500 słów na podstronę, 3–6 nagłówków H2, osobna strona dla każdego modelu łodzi w każdym języku |
| Po wdrożeniu | — | weryfikacja domeny w GSC (TXT w DNS), sitemap, prośba o indeksowanie, obserwacja 404 przez 2–4 tyg. |

## 2. Co najpewniej dało wzrost (hipotezy, od najsilniejszej)

1. **10 nowych wersji językowych.** Liczba stron do zaindeksowania wzrosła kilkukrotnie, a w językach typu NL, HR, LT, PT konkurencja na frazy branżowe („contractproductie boten”, „modeli i kalupi”) jest mała. Adresy i tytuły w języku rynku, a nie tłumaczenie polskich slugów.
2. **Odblokowanie zdjęć, CSS i JS w robots.txt.** Stara strona była dla Google częściowo „ślepa”: bez obrazów (zero ruchu z Grafiki) i z niepełnym renderowaniem.
3. **Unikalne tytuły i opisy z frazą usługi.** Wcześniej każda strona miała ten sam opis, a tytuł bez kontekstu.
4. **Porządek techniczny:** czyste adresy, sitemap, GSC, 301 bez utraty starych pozycji, jeden kanoniczny adres.

Rozbicie GSC wg kraju pokaże, ile daje punkt 1, a wg strony — czy rosną strony usług, czy modele łodzi.

## 3. vendeck.com na tym tle

Stan wg buildu lokalnego z 2026-12-10 (katalog z API był pusty, więc strony marek i modeli nie zostały sprawdzone).

**Już jest (nie trzeba przenosić):** canonical, hreflang pl/en/x-default, czyste adresy w języku strony, unikalne tytuły (30–67 znaków) i opisy na każdej stronie, OG z obrazem 1200×630 na każdą stronę, JSON-LD (Organization, WebSite, WebPage, BreadcrumbList, FAQPage, ImageGallery), sitemap z hreflang i obrazami, robots.txt bez blokad zasobów, 301 https/bez www, AVIF + WebP. Technicznie vendeck jest dziś na poziomie nowej strony janmor albo wyżej.

**Luki — do przeniesienia:**

| # | Co | Janmor | vendeck dziś | Propozycja |
|---|---|---|---|---|
| 1 | Języki | 11 | PL + EN | **DE** jako trzeci język (zgodne z TODO „DE przed EN”): najpierw strona główna, Pokłady VENDECK, Kolory, Wzory, Katalog z modelami, Wycena, Kontakt. Build musi obsłużyć trzeci język w `site.yaml`, hreflang i sitemap. Wymaga decyzji. |
| 2 | Objętość treści | ok. 500 słów, 3–6 H2 | wiele stron 75–200 słów (Style 76, Grafika 85, Czyszczenie 108, Produkty 158, wpisy FAQ ~90–140) | Rozbudować strony kluczowe o realną treść: zastosowania, proces, różnice wariantów, zdjęcia z opisem. Dane tylko z `03_produkty/`, braki jako `[DO UZUPEŁNIENIA]`. Bez lania wody. |
| 3 | Strony grup docelowych | strona B2B (produkcja zlecona) indeksowana | Stocznie, Właściciele łodzi, Wędkarze — `noindex` (wersje robocze) | Po decyzjach z propozycji 2026-12-04 dopisać treść i zdjąć `noindex` — to strony pod frazy typu „pokład z pianki do łodzi wędkarskiej”. |
| 4 | Nagłówek H1 | opisowy („Łodzie i jachty pod Twoją marką”) | często ogólny: „Produkty”, „Kontakt z nami”, „Dla stoczni”, „Kolory pianki” | H1 z frazą: „Kolory pianki pokładowej”, „Pokłady z pianki dla stoczni”. Tytuł strony już ją zwykle ma — H1 powinien iść za nim. |
| 5 | Opisy (description) | 130–160 znaków z konkretami | część 70–90 znaków (wpisy FAQ, Czyszczenie, Style) | Wydłużyć do ~120–155 znaków, z konkretem z `03_produkty/` albo z korzyścią. |
| 6 | Strony modeli | osobna strona na każdy model łodzi × język | katalog marek i modeli generowany z API | Odpowiednik stron modeli janmor i największy potencjał długiego ogona („pokład z pianki do [model łodzi]”). Sprawdzić na buildzie z API: tytuł, opis, H1 i treść każdej strony modelu, obecność w sitemap, linkowanie z marki i z wyszukiwarki. |
| 7 | Dane firmy w schema | `LocalBusiness` z adresem i geo | `Organization` z adresem | Do rozważenia `LocalBusiness`, jeśli w Chynowie jest miejsce obsługi klienta (odbiór, montaż, skanowanie). Wymaga decyzji. `Product` z cenami dopiero, gdy będą ceny publiczne. |
| 8 | Migracja ze starej vendeck.com | 301 z każdego starego adresu, sprawdzone na żywo | 9 przekierowań w `site.yaml` | Przed wdrożeniem: pełna lista adresów starej strony (jej sitemap + GSC → Strony), 301 dla każdego, test po wdrożeniu. Nie wiem, czy obecna lista jest kompletna. |
| 9 | Search Console po wdrożeniu | usługa domenowa, sitemap, prośba o indeksowanie, obserwacja 404 | — | Ten sam scenariusz po wdrożeniu nowej strony; zapisać w `06_strona-www/README.md`. |

**Czego nie przenosić:** meta keywords (Google ich nie używa, janmor też z nich zrezygnował) i tłumaczeń bez przeglądu — janmor wypuścił 11 języków bez native speakerów; na vendeck DE musi przejść przez słownik (`02_komunikacja/slownik.md`) i przegląd.

## 4. Kolejność dla zadania „Audyt SEO vendeck.com” (TODO)

1. Pełna lista starych adresów i 301 (pkt 8) — warunek wdrożenia, bez niego tracimy obecne pozycje.
2. Build z katalogiem z API i przegląd stron modeli (pkt 6).
3. H1 i krótkie opisy (pkt 4, 5) — mała praca, szybki efekt.
4. Rozbudowa treści stron kluczowych (pkt 2) i zdjęcie `noindex` ze stron grup docelowych (pkt 3) — zależy od decyzji z propozycji 2026-12-04.
5. Decyzje: wersja DE (pkt 1), `LocalBusiness` (pkt 7).
6. GSC po wdrożeniu (pkt 9), po 4 tyg. porównanie wg kraju i strony.
