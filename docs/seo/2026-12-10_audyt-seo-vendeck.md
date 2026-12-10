---
tytul: Audyt SEO vendeck.com (nowa strona, przed wdrożeniem)
status: draft
data: 2026-12-10
---

# Audyt SEO vendeck.com

Na bazie analizy janmor (`2026-12-10_analiza-seo-janmor.md`, §4). Stan: build lokalny z 2026-12-10, 51 stron (bez stron katalogu — patrz pkt 2).

## 1. Stare adresy → 301 ✅

Obecna vendeck.com (Hugo, sitemap z 2022): 42 adresy w `/pl/sitemap.xml` i `/en/sitemap.xml` + linki wewnętrzne i PDF-y z tych stron.

- 35 adresów istnieje w nowej stronie pod tym samym adresem.
- 7 ma 301 w `src/data/site.yaml` (`/tags/`, `/categories/`, 3 literówki w EN FAQ).
- PDF-y z `/doc/` — wszystkie są w `src/static/doc/`; literówka `vendeck-instrukacja-montazu.pdf` ma 301.
- `/pl` i `/pl/` → `/` (reguła `^pl/?$`).

Nic nie brakuje. Po wdrożeniu: sprawdzić na żywo kilka 301 i raport GSC → Strony (404) przez 2–4 tyg.

## 2. Strony marek i modeli z katalogu ⚠️ niesprawdzone na danych

Lokalna baza fabostore ma pusty katalog (0 marek), api.vendeck.com jeszcze nie działa (etap 4). Sprawdzony szablon (`scripts/lib/catalog.mjs`):

- adresy `/katalog/<marka>/<model>/`, strony indeksowane, w sitemap (jak każda strona bez `noindex`), canonical i hreflang PL↔EN przez `key`,
- H1 = „Marka Model”, breadcrumbs Katalog → Marka → Model,
- **poprawione:** tytuł i opis bez frazy „z pianki” → patrz pkt 4.

Ryzyko: strony modeli bez opisu (`model.description`) i z jednym projektem będą do siebie podobne (szablonowy tekst + grafiki). Do sprawdzenia po pierwszym buildzie z prawdziwym katalogiem: ile modeli ma opis, czy grafiki mają różne `alt`, czy wyszukiwarka i strona marki linkują do każdego modelu.

## 3. Meta, nagłówki, linkowanie, dane strukturalne

| Obszar | Stan | Uwagi |
|---|---|---|
| Title | ✅ unikalne, 30–67 znaków, z frazą | — |
| Description | ✅ po poprawce | 12 opisów miało 70–97 znaków → wydłużone do 112–147 (treść wzięta ze strony, bez nowych danych) |
| H1 | ⚠️ częściowo | poprawione: Kolory, Wzory (PL/EN). Strona główna — hasło „Pokład z marzeń…” celowo (tone of voice: emocja w nagłówku), fraza jest w title. Strony grup docelowych („Dla stoczni”…) — H1 bez frazy, fraza w title |
| og:title | ✅ po poprawce | było samo „Kolory”, „Kontakt” → teraz title bez „\| VENDECK” |
| Linkowanie wewnętrzne | ✅ | każda strona ma linki z menu/stopki i z treści; FAQ i podstrony Pokładów po 7–10 linków z treści |
| alt obrazów | ✅ | 0 obrazów bez `alt` |
| JSON-LD | ✅ | Organization, WebSite, WebPage, BreadcrumbList, FAQPage, ImageGallery |
| Sitemap, robots, canonical, hreflang | ✅ | `x-default` → PL (decyzja 2026-12-10) |

## 4. Wprowadzone poprawki (2026-12-10)

- `scripts/lib/layout.mjs` — `og:title` = tytuł SEO bez dopisku marki.
- `scripts/lib/catalog.mjs` — tytuły i opisy marek/modeli z frazą: „Pokład z pianki do {model} — wzory i kolory”, „Pokłady z pianki do łodzi {marka}”; EN „Foam deck for…”, „Foam decking for {brand} boats”.
- Opisy: FAQ (gwarancja, czyszczenie, usunięcie panelu, montaż), Style frezowania, Czyszczenie — PL i EN.
- H1: „Kolory pianki pokładowej”, „Wzory na piance pokładowej”, „Deck foam colours”, „Deck foam patterns” — sprawdzone na desktopie i telefonie.

## 5. Do zrobienia (wymaga decyzji albo treści)

1. ~~Strony Stocznie, Właściciele łodzi, Wędkarze~~ — treść zaakceptowana, `noindex` zdjęty (commit a1fd9d1, 2026-12-10).
2. **Cienka treść** — propozycja: `2026-12-10_propozycja-rozbudowy-tresci.md`.
3. ~~Wersje DE i CS~~ — zrobione 2026-12-10: `/de/`, `/cs/`, wszystkie strony jak EN (bez Skanowania), API fabostore z `lang=de|cs`.
4. ~~`x-default`~~ — zostaje PL (decyzja 2026-12-10).
5. ~~`LocalBusiness`~~ — zostaje `Organization` (decyzja 2026-12-10).
6. **Po wdrożeniu:** GSC (usługa domenowa, sitemap, prośba o indeksowanie), obserwacja 404, po 4 tyg. porównanie wg kraju i strony.
7. **Pierwszy build z katalogiem z API** — przegląd stron modeli (pkt 2).
