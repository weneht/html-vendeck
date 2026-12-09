# vendeck.com — kod strony

Statyczna strona VENDECK (PL/EN): HTML + Tailwind 4 + Alpine.js + htmx, PWA, własny build w Node. Hosting kei.pl.
Instrukcja techniczna: `README.md`. Architektura informacji: `docs/sitemap.md`. Frazy SEO: `docs/seo/`.

## Repozytorium marki — źródło prawdy

Marka żyje w `~/work/vendeck` (dostęp w sesji przez `additionalDirectories`). Zasady i skille marki są tam — ten plik ich nie powtarza.

| Temat | Plik w `~/work/vendeck` |
|---|---|
| Zasady pracy (dane techniczne, claims, nazwy, statusy) | `CLAUDE.md` |
| Kolory, typografia (strona czyta je przy buildzie) | `01_identyfikacja/tokens/design-tokens.json` |
| Logo | `01_identyfikacja/logo/` |
| Tone of voice, słownik, claims | `02_komunikacja/` |
| Dane produktów (jedyne źródło parametrów) | `03_produkty/` |
| Decyzje i stan strony | `06_strona-www/README.md` |
| Log decyzji | `00_strategia/log-decyzji.md` |
| Oryginały zdjęć | `07_assets/` (tu trafia tylko wybór do www → `src/images/`) |

Twarde zasady (skrót): żadnych wymyślonych danych technicznych, claimy tylko zatwierdzone, kolory i fonty tylko z tokenów (zero HEX w kodzie), teksty zgodne z tone of voice i słownikiem.

Inna ścieżka repo marki: `VENDECK_BRAND_DIR=… npm run build`.

## API fabostore (api.vendeck.com)

`~/dev/django/fabostore` — Django, osobne repo, backend katalogu łodzi i leadów. Strona czyta katalog w buildzie i woła API z przeglądarki
(wyszukiwarka, formularz skanowania/wyceny) — `README.md` → „Katalog łodzi i formularze”. Kontrakt API: `fabostore/docs/API_PUBLIC.md`.

Do czasu etapu 5 planu (`fabostore/docs/PLAN_API_PUBLIC.md`) fabostore ma jeszcze strony, których wygląd (nagłówek, menu, stopka, tokeny, `shared.css`) generuje ta strona:
po zmianie menu, stopki, `src/data/site.yaml`, `i18n.yaml`, `src/css/shared.css`, tokenów albo bloku `// <fabostore>` w `src/js/app.js` →
`npm run build && npm run export:fabostore`, potem w fabostore `npm run build`. Plików wygenerowanych nie edytuj w fabostore.

## Po zmianach

`npm run build` i sprawdzenie błędów przed zgłoszeniem zakończenia. Wdrożenie (`npm run deploy`) tylko na wyraźne polecenie.
