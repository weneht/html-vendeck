---
tytul: Audyt SEO vendeck.com — build z 2026-12-18
status: draft
data: 2026-12-18
---

# Audyt SEO vendeck.com (build produkcyjny z 2026-12-18)

Zakres: `npm run build` → `public/`, 118 stron indeksowalnych (PL/EN/DE/CS), skrypt sprawdzający wszystkie strony. Poprzedni audyt: `2026-12-10_audyt-seo-vendeck.md`. **Nie sprawdzano:** wydajności (Lighthouse, Core Web Vitals), działania na produkcji (strona nie jest wdrożona), Google Search Console, pozycji.

## Wynik w skrócie

Technika jest czysta: nie ma błędów blokujących wdrożenie. Do poprawy są długości tytułów i opisów, tytuł strony zamówienia i cienkie strony katalogu.

## Co jest w porządku

- **Sitemap:** 118 adresów = wszystkie strony indeksowalne, bez `noindex`, bez adresów bez strony. Każdy wpis ma `hreflang` (pl/en/de/cs/x-default).
- **robots.txt:** `Allow: /`, `Disallow: /_frag/`, wskazuje sitemapę.
- **Canonical:** na każdej stronie, równy adresowi strony. Brak duplikatów `<title>` i `description`.
- **hreflang:** komplet 5 wpisów na stronach wielojęzycznych. `/polityka-prywatnosci/` i `/skanowanie/` mają tylko PL, bez alternatyw (zgodnie z C008 i polityką tylko PL).
- **Nagłówki:** każda strona ma dokładnie jeden `<h1>`. `lang` ustawiony wszędzie.
- **Dane strukturalne:** JSON-LD na wszystkich stronach: Organization, WebSite, WebPage; BreadcrumbList na 114; FAQPage na 4 stronach FAQ; ImageGallery na 4 galeriach. Wszystkie bloki parsują się jako JSON.
- **Obrazy:** 0 `<img>` bez `alt`. Warianty AVIF/WebP, `og:image` na każdej stronie.
- **Linki wewnętrzne:** 0 zepsutych.
- **301 ze starej strony:** wszystkie 43 adresy z `docs/seo/stare-adresy.txt` mają odpowiednik w nowej stronie albo regułę w `site.yaml`.

## Do poprawy

| # | Priorytet | Problem | Propozycja |
|---|---|---|---|
| 1 | Wysoki (naprawione 2026-12-18) | **Tytuł strony zamówienia** (`/zamowienie/`, `/en/order/`, `/de/bestellung/`, `/cs/objednavka/`) wylicza „folia na szablony, 3M Primer, SOLVE, odbijacze”, a główne produkty to teraz akcesoria wędkarskie. PL ma 78 znaków. | PL: „Zamówienie produktu: akcesoria, folia, primer \| VENDECK” (ok. 55 znaków). Analogicznie EN/DE/CS. Wyliczankę przenieść do `description`. |
| 2 | Średni (naprawione 2026-12-18) | **Za długie tytuły (>65 znaków):** `/stocznie/arkusze/` (73), `/en/shipyards/sheets/` (67), oba FAQ o powierzchni antypoślizgowej (PL 67, DE 74). | Skrócić do ok. 60: np. „Arkusze pianki dla stoczni: format, grubość, kolory \| VENDECK”. DE FAQ: „Schaumstoff auf rutschfeste Oberfläche kleben? \| VENDECK”. |
| 3 | Średni (naprawione 2026-12-18) | **Za długie opisy (>165):** `/de/` (166), DE „Pflege” (168), DE FAQ czyszczenie (168), DE „So arbeiten wir” (173). | Skrócić o kilka słów, cel 150–160. |
| 4 | Średni (naprawione 2026-12-18: zdanie z danych katalogu i kroki zamówienia na stronach marek i modeli, każda strona katalogu ma teraz 300+ słów) | **Cienkie strony katalogu:** `/katalog/cobalt/` i `/katalog/cobalt/r6/` (PL/DE/CS) mają 215–249 słów, bo katalog z API to jedna marka i jeden model. Ryzyko: wiele podobnych stron z szablonowym tekstem, gdy katalog urośnie. | Przy rozbudowie katalogu dodawać opis modelu (`model.description`). Do czasu większego katalogu: obserwować w GSC, czy strony są indeksowane. |
| 5 | Niski | **44 strony bez `<h2>`** (głównie odpowiedzi FAQ z samym H1 i akapitami). | Bez pilnej potrzeby. Przy dłuższych odpowiedziach dzielić nagłówkami. |
| 6 | Niski | **Sitemap `lastmod`:** 68 z 118 adresów ma datę 2026-12-18, bo wpisuje się data ostatniej zmiany pliku. | Zostawić. Wartość „dzisiejsza data dla wszystkiego” po deployu przestałaby być wiarygodna, więc warto trzymać datę zmiany treści. |
| 7 | Niski | **4 duże pliki obrazów (>400 kB):** warianty 2400 px w galerii (`vendeck-012`, `-016`, `-019`). | Sprawdzić w Lighthouse, czy trafiają do pierwszego ekranu. Jeśli tak, obniżyć jakość lub rozdzielczość. |

## Nie zweryfikowane (do zrobienia po wdrożeniu)

- Lighthouse / PageSpeed dla strony głównej, katalogu i jednej podstrony: LCP, CLS, INP (na telefonie).
- Działanie 301 na żywo (kilka adresów ze `stare-adresy.txt`), `robots.txt` i `sitemap.xml` na produkcji.
- Google Search Console: dodanie witryny, wysłanie sitemapy, raport „Strony” (404, wykluczone) przez 2–4 tygodnie.
- Czy wyszukiwarka pokazuje tytuły i opisy jak w buildzie (po kilku dniach od indeksacji).
- Rich results FAQ i breadcrumbs w narzędziu Google „Test wyników z elementami rozszerzonymi”.
