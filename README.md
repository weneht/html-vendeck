# vendeck.com

Statyczna strona Vendeck (PL/EN) bez frameworka: HTML + Tailwind CSS 4 + Alpine.js + htmx, PWA.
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
| `npm run deploy` | build (z wymaganym katalogiem: `CATALOG_REQUIRED=1`) + wysyłka na serwer (`.env`, patrz niżej) |
| `DRY_RUN=1 npm run deploy` | pokazuje, co zostałoby wysłane |
| `npm run export:fabostore` | eksport nagłówka, stopki, tokenów i stylów do products.vendeck.com (po `npm run build`) |

## Struktura

```
src/
  content/pl|en/   treść stron (HTML lub Markdown + front matter YAML)
  data/            site.yaml (kontakt, menu, adres API `api`, przekierowania 301),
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
Strony PL i EN łączy pole `key` w front matter (hreflang, przełącznik języka). Strona bez odpowiednika w drugim języku po prostu go nie ma.

## Grafiki

1. Wrzuć oryginał do `src/images/<katalog>/` (JPG/PNG/WebP/TIFF; orientacja z EXIF jest uwzględniana).
2. `npm run build` (albo pracuj w `npm run dev`) — powstają AVIF + WebP w szerokościach 400–2400 px
   i JPG/PNG awaryjny. Nazwy zawierają hash treści, więc serwer może je cache'ować bezterminowo.
   Przetwarzane są tylko nowe lub zmienione pliki.
3. W treści: `{{ picture src="gallery/plik.jpg" alt="Opis" sizes="(min-width:1024px) 50vw, 100vw" }}`.

**Nowe zdjęcie w galerii:** plik do `src/images/gallery/` + wpis w `src/data/gallery.yaml`
(opis PL/EN, kategorie `classic` / `modern` / `logo`). Kolejność wpisów = kolejność w galerii.
Galeria pokazuje 12 zdjęć, kolejne doładowuje htmx (statyczne fragmenty `/_frag/gallery/…`).

## Shortcody w treści

`{{ picture … }}`, `{{ url key="colors" }}`,
`{{ doc href="/doc/plik.pdf" label="…" }}`, `{{ icon name="arrow-right" }}`, `{{ site path="contact.phone" }}`,
`{{ t k="order" }}` (tekst z i18n.yaml), `{{ count what="colors" }}`, `{{ galleryGrid }}`, `{{ colorGrid }}`,
`{{ colorMarquee }}`, `{{ stack … }}`, `{{ faqList }}`,
`{{ boatSearch }}` (wyszukiwarka łodzi), `{{ catalogBrands }}` (lista marek), `{{ leadForm mode="scan|quote" }}` (formularz skanowania/wyceny).

## Katalog łodzi i formularze (API fabostore)

Katalog pokładów i leady obsługuje backend fabostore przez publiczne API (`https://api.vendeck.com/api/public/v1/`,
opis: `~/dev/django/fabostore/docs/API_PUBLIC.md`). Adres: `api` w `site.yaml`, lokalnie `VENDECK_API_URL=http://localhost:8200/api/public/v1`.

- **Build** (`npm run catalog`, część `npm run build`): pobiera `catalog/?lang=pl|en`, grafiki pokładów kopiuje do
  `src/images/catalog/<marka>/<model>/` (dalej zwykły potok obrazów), zapisuje `.cache/catalog/catalog.json`.
  Z katalogu powstają statyczne strony marek i modeli pod `/katalog/` i `/en/catalogue/` (`scripts/lib/catalog.mjs`).
  API niedostępne → ostatnia kopia z `.cache/` (albo pusty katalog, z ostrzeżeniem); `CATALOG_REQUIRED=1` zamienia to w błąd.
- **Przeglądarka**: wyszukiwarka (`boatSearch` w `app.js`) pyta `search/` na żywo; formularz (`leadForm`, `scripts/lib/leadform.mjs`)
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

## Eksport do products.vendeck.com (fabostore)

Aplikacja Django fabostore (`~/dev/django/fabostore`, inna ścieżka: `FABOSTORE_DIR=…`) ma wyglądać jak część strony.
`npm run export:fabostore` generuje w niej z tego samego kodu (`scripts/lib/layout.mjs` → `embedParts`):

| Plik w fabostore (`app/theme/…`) | Źródło |
|---|---|
| `templates/vendeck/{head,header,mobile_menu,footer}_{pl,en}.html` | nagłówek (wersja przyklejona, zawsze widoczna), menu mobilne, stopka |
| `static_src/vendeck/theme.css` | tokeny marki (`themeCss()` z `scripts/lib/tokens.mjs`) |
| `static_src/vendeck/shared.css` | `src/css/shared.css` — przyciski, etykiety, `.content`, `.glass`, baza |
| `static/js/vendeck-nav.js` | blok `// <fabostore>` z `src/js/app.js` (rozwijane menu) |
| `static/js/alpine-focus.min.js`, `static/fonts/inter-tight-*.woff2`, `static/img/` (favicon, ikony PWA) | `node_modules`, `public/` |
| `vendeck_brand.py` | kolory manifestu PWA z tokenów |

W trybie osadzenia (`ctx.embed`): linki menu są absolutne (`https://vendeck.com/…`), linki do katalogu i skanowania są wewnętrzne
(z aktywnym stanem z `request.path`), a w miejsce przełącznika języka, menu konta i linku do polityki prywatności trafiają
`{% include %}` partiali fabostore (`language_switch.html`, `user_menu.html`, `footer_links.html`).

Style potrzebne obu stronom dodawaj do `src/css/shared.css`; style tylko strony — do `main.css`.
Po zmianie menu, stopki, `site.yaml`, `i18n.yaml`, `shared.css` albo tokenów: `npm run build && npm run export:fabostore`,
potem w fabostore `npm run build` i commit.
