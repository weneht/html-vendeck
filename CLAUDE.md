# vendeck.com — kod strony

Statyczna strona VENDECK (PL/EN/DE/CS): HTML + Tailwind 4 + Alpine.js + htmx, PWA, własny build w Node. Hosting kei.pl.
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
(formularz skanowania/wyceny) — `README.md` → „Katalog łodzi i formularze”. Katalog tylko w buildzie, przez API z kluczem
(`FABOSTORE_BUILD_KEY` w `.env`; kontrakt: `fabostore/docs/API_BUILD.md`), wyszukiwarka na statycznym indeksie z buildu; publiczne API to tylko leady (`API_PUBLIC.md`).
Aktualizacja po zmianie katalogu: `npm run sync`.

fabostore nie ma stron (etap 5 planu `fabostore/docs/PLAN_API_PUBLIC.md`, 2026-12-09) — wygląd żyje tylko tutaj, eksportu do fabostore już nie ma.

## Po zmianach

`npm run build` i sprawdzenie błędów przed zgłoszeniem zakończenia. Wdrożenie (`npm run deploy`) tylko na wyraźne polecenie.
