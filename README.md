# vendeck.com

Statyczna strona Vendeck (PL/EN/DE/CS) bez frameworka: HTML + Tailwind CSS 4 + Alpine.js + htmx, PWA.
Własny build w Node (`scripts/`) składa strony z treści, generuje obrazy, SEO i service workera.

## Polecenia

| | |
|---|---|
| `npm install` | instalacja zależności (raz) |
| `npm run dev` | build + podgląd na http://localhost:8080 z automatycznym odświeżaniem |
| `npm run build` | pełny build do `public/` (katalog z API → obrazy → CSS → HTML) |
| `npm run catalog` | tylko pobranie katalogu łodzi z API (patrz „Katalog łodzi”) |
| `npm run preview` | sam serwer podglądu `public/` |
| `npm run images` | tylko przetworzenie grafik |
| `npm run deploy` | build (z wymaganym katalogiem: `CATALOG_REQUIRED=1`) + wysyłka **zmienionych plików** na serwer (`.env`, patrz niżej); po zmianie kodu lub treści strony — `npm run sync` tego nie wyśle |
| `DEPLOY_FULL=1 npm run deploy` | pełny mirror zamiast samych zmian |
| `npm run stare-pliki` | lista plików na serwerze, których nie ma w buildzie; `-- --usun <lista>` usuwa tylko je |
| `DRY_RUN=1 npm run deploy` | pokazuje, co zostałoby wysłane |

## Struktura

```
src/
  content/<język>/ treść stron (pl, en, de, cs) (HTML lub Markdown + front matter YAML)
  data/            site.yaml (kontakt, menu, adresy API `buildApi` i `api`, przekierowania 301),
                   i18n.yaml (teksty interfejsu), gallery.yaml, colors.yaml
  images/          ORYGINAŁY grafik (dowolna rozdzielczość); images/catalog/ — pobierane z API, poza gitem
  static/          pliki kopiowane 1:1 (PDF-y w doc/)
  css/main.css     Tailwind 4 (@theme: kolory marki, font, animacje)
  js/app.js        komponenty Alpine (menu, lightbox, karuzele), animacje przy przewijaniu
  js/sw.js         service worker (PWA, offline)
  htaccess.conf    szablon .htaccess (HTTPS, bez www, cache, 301)
scripts/           build (build.mjs, lib/), obrazy (images.mjs), dev, deploy
docs/mockups/      makiety z etapu projektu
```

Adres strony wynika ze ścieżki pliku: `pl/vendeck/kolory.html` → `/vendeck/kolory/`, `en/vendeck/colors.html` → `/en/vendeck/colors/`.
Wersje językowe łączy pole `key` w front matter (hreflang, przełącznik języka). Strona bez odpowiednika w danym języku po prostu go nie ma.
Języki: `site.yaml` → `languages` (+ menu), teksty UI: `i18n.yaml`, katalog i formularz: słowniki `T` w `scripts/lib/catalog.mjs` i `leadform.mjs`.
Nowy język = wpis w tych czterech miejscach + `src/content/<język>/` + obsługa `lang` w API fabostore.

## Grafiki

1. Wrzuć oryginał do `src/images/<katalog>/` (JPG/PNG/WebP/TIFF; orientacja z EXIF jest uwzględniana).
2. `npm run build` (albo pracuj w `npm run dev`) — powstają AVIF + WebP w szerokościach 400–2400 px
   i JPG/PNG awaryjny. Nazwy zawierają hash treści, więc serwer może je cache'ować bezterminowo.
   Przetwarzane są tylko nowe lub zmienione pliki.
3. W treści: `{{ picture src="gallery/plik.jpg" alt="Opis" sizes="(min-width:1024px) 50vw, 100vw" }}`.

**Hero podstron:** granatowy pas bez zdjęcia, tytuł w miejscu wyszukiwarki, wysokość jak w katalogu (`pageHero` w `scripts/lib/layout.mjs`). Pole `hero:` w treści strony wskazuje zdjęcie do podglądu linku w mediach społecznościowych (Open Graph); kadry w `src/images/hero/`.

**Nowe zdjęcie w galerii:** plik do `src/images/gallery/` + wpis w `src/data/gallery.yaml`
(opis w każdym języku, kategorie `classic` / `modern` / `logo`). Kolejność wpisów = kolejność w galerii.
Galeria pokazuje 12 zdjęć, kolejne doładowuje htmx (statyczne fragmenty `/_frag/gallery/…`).

## Shortcody w treści

`{{ picture … }}`, `{{ url key="colors" }}`,
`{{ doc href="/doc/plik.pdf" label="…" }}`, `{{ icon name="arrow-right" }}`, `{{ site path="contact.phone" }}`,
`{{ t k="order" }}` (tekst z i18n.yaml), `{{ count what="colors" }}`, `{{ galleryGrid }}`, `{{ colorGrid }}`,
`{{ colorMarquee }}`, `{{ planks … }}`, `{{ faqList }}`,
`{{ boatSearch }}` (wyszukiwarka łodzi), `{{ catalogBrands }}` (lista marek), `{{ leadForm mode="scan|quote" }}` (formularz skanowania/wyceny).

### Strony robocze (`status: draft`)

Strona z `status: draft` w front matter jest budowana tylko w `npm run dev` (podgląd). `npm run build` i `npm run deploy` ją pomijają: nie ma jej w `public/`, w sitemap ani w menu, a build wypisuje listę pominiętych stron. Po akceptacji treści zmień `draft` na `approved`.

Link do strony, która może być draftem: `{{ url key="klucz" fallback="contact" }}` (gdy strony brak, link prowadzi do zastępczej i build ostrzega) albo `{{ pageLink key="klucz" label="…" class="btn-outline" wrap="mt-8" }}` (gdy strony brak, nie renderuje nic).

## Katalog łodzi i formularze (API fabostore)

Katalog pokładów i leady obsługuje backend fabostore przez dwa osobne API:
- **API buildu** (`https://api.vendeck.com/api/build/v1/`, opis: `~/dev/django/fabostore/docs/API_BUILD.md`) — katalog, tylko dla buildu strony, **z kluczem**
  (`FABOSTORE_BUILD_KEY` w `.env`; klucz zakłada admin fabostore, to inny klucz niż fabo). Adres: `buildApi` w `site.yaml`,
  lokalnie `VENDECK_BUILD_API_URL=http://localhost:8200/api/build/v1`.
- **API publiczne** (`https://api.vendeck.com/api/public/v1/`, `API_PUBLIC.md`) — tylko formularz skanowania/wyceny, woła je przeglądarka.
  Adres: `api` w `site.yaml`, lokalnie `VENDECK_API_URL=http://localhost:8200/api/public/v1`.

- **Build** (`npm run catalog`, część `npm run build`): pobiera z API buildu `catalog/?lang=…` dla każdego języka z `site.yaml`, grafiki pokładów kopiuje do
  `src/images/catalog/<marka>/<model>/` (dalej zwykły potok obrazów), zapisuje `.cache/catalog/catalog.json`.
  Z katalogu powstają statyczne strony marek, modeli i pokładów pod `/katalog/` i `/en/catalogue/` (`scripts/lib/catalog.mjs`, pokłady: `scripts/lib/deckproduct.mjs`).
  Strona pokładu to karta produktu z wyborem koloru (`colors.yaml`), wzoru i stylu (`patterns.yaml`); wybór trafia do uwag w formularzu (`?color=…&pattern=…&style=…`).
  Na stronie modelu pokład otwiera się w pełnoekranowym oknie (`deckModal` w `app.js`), adres w pasku to adres strony pokładu.
  **Podmiana koloru:** gdy katalog nie ma gotowej grafiki wybranego zestawienia, `tint` w `app.js` koloruje mapę kolorów wzoru (`color_maps` z API) w przeglądarce.
  Mapy idą do `.cache/catalog/maps/` i bez zmian do `public/img/catalog-maps/` — nie przepuszczać ich przez potok obrazów (kompresja stratna psuje kolory).
  Podgląd zawsze pokazuje pokład: wybrany wzór bez mapy → pokład we wzorze, który ją ma, w wybranym kolorze; błąd mapy → gotowa grafika. Pod podglądem jest wtedy podpis, co na nim widać. Hex kolorów VENDECK: `03_produkty/linie-produktowe/kolory-vendeck.json` w repo marki (`scripts/lib/foam.mjs`), nie z API.
  API niedostępne albo brak/zły klucz → ostatnia kopia z `.cache/` (albo pusty katalog, z ostrzeżeniem); `CATALOG_REQUIRED=1` zamienia to w błąd.
  Przy okazji powstaje indeks wyszukiwarki `public/_frag/catalog/<język>.json` (zbudowane strony modeli).
- **Aktualizacja po zmianie katalogu**: `npm run sync` (build + deploy tylko gdy katalog się zmienił, plus usunięcie stron
  usuniętych modeli z serwera) — `docs/wdrozenie.md`.
- **Przeglądarka**: wyszukiwarka (`boatSearch` w `app.js`) działa na indeksie z buildu, bez zapytań do API — nowa łódź jest w niej
  dopiero po `npm run sync`; formularz (`leadForm`, `scripts/lib/leadform.mjs`)
  pobiera `leads/config/` (token antyspamowy, materiały, mapa) i wysyła `POST leads/`. Skanowanie (z mapą Leaflet) tylko w PL —
  `/skanowanie/`; wycena: `/wycena/`, `/en/quote/`. Strony formularzy mają `leaflet: true` w front matter.
- Service worker nie cache'uje API. Grafiki pokładów to wizualizacje z fabo (norma ochrony rysunków: tylko raster, „Wizualizacja poglądowa”).
- Domena API w przeglądarce musi być w `CORS_ALLOWED_ORIGINS` fabostore (lokalnie dozwolone `localhost:8080`).

## SEO

Canonical, hreflang (pl / en / x-default), Open Graph z generowanym obrazem 1200×630 dla każdej strony,
JSON-LD (Organization, WebSite, WebPage, BreadcrumbList, FAQPage, ImageGallery), `sitemap.xml` z hreflang
i obrazami, `robots.txt`. Tytuł strony: `seoTitle` w front matter (domyślnie „Tytuł | Vendeck”).
Wszystkie adresy ze starej strony (Hugo) działają albo mają przekierowanie 301 (`redirects` w `site.yaml`).

## Wdrożenie (kei.pl)

1. `brew install lftp`
2. `cp .env.example .env` i uzupełnij dane FTP/SFTP.
3. `DRY_RUN=1 npm run deploy`, a gdy lista wygląda dobrze — `npm run deploy`.

Najpierw idą assety i obrazy, potem HTML — w trakcie wysyłki strona nie wskazuje na brakujące pliki.
Usuwanie starych plików z serwera jest wyłączone (`DEPLOY_DELETE=0`), bo w katalogu domeny mogą być inne dane.
