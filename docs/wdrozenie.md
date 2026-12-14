# Wdrożenie vendeck.com

Komendy uruchamiasz w katalogu repo strony.

## Przed

1. Wdróż fabostore na produkcję (`fabostore/docs/WDROZENIE_API.md`) i opublikuj w nim łodzie.
2. Załóż klucz buildu: admin fabostore → **Klucze API buildu strony → Add**. Klucz (pokazany raz) wpisz do `.env` strony jako `FABOSTORE_BUILD_KEY` (to inny klucz niż fabo).
3. Sprawdź API. Katalog ma zwrócić JSON z markami, a leady nagłówek CORS dla `https://vendeck.com`:
   ```bash
   curl -s -H "Authorization: Api-Key $FABOSTORE_BUILD_KEY" "https://api.vendeck.com/api/build/v1/catalog/?lang=pl" | head -c 300
   # DE i CS (od 2026-12-10) — fabostore z migracjami `0002_jezyki_de_cs`; bez nich deploy strony przerwie się na 400
   curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Api-Key $FABOSTORE_BUILD_KEY" "https://api.vendeck.com/api/build/v1/catalog/?lang=cs"
   curl -sI -H "Origin: https://vendeck.com" "https://api.vendeck.com/api/public/v1/leads/config/" | grep -i access-control
   ```
4. Dodaj politykę prywatności: `src/content/pl/polityka-prywatnosci.html` i `src/content/en/privacy-policy.html`, obie z `key: privacy`. Formularze same podepną link.
5. Przygotuj `.env` (dane z panelu kei.pl) i zainstaluj lftp:
   ```bash
   cp .env.example .env
   brew install lftp
   ```

## Build i test

```bash
CATALOG_REQUIRED=1 npm run build
npm run preview   # http://localhost:8080
```

Sprawdź katalog, wyszukiwarkę (działa na indeksie z buildu) i formularz wyceny. Formularz ma się załadować bez błędu i mieć link do polityki prywatności.

## Wdrożenie

1. Usuń starą stronę z katalogu domeny na kei.pl. Zostaw `stats/`, `logs/` i katalogi subdomen.
2. Wykonaj:
   ```bash
   DRY_RUN=1 npm run deploy   # przejrzyj listę plików
   npm run deploy
   ```

## Po

```bash
curl -sI http://vendeck.com/ | head -3        # 301 → https://vendeck.com/
curl -sI https://www.vendeck.com/ | head -3   # 301 → https://vendeck.com/
curl -sI https://vendeck.com/ | grep -iE "strict-transport|content-security"
```

- Brak nagłówka `strict-transport-security`: w `src/htaccess.conf` usuń `env=HTTPS` i wdróż ponownie.
- W przeglądarce otwórz konsolę (F12). Nie może być błędów ani komunikatów `Refused`.
- Wyślij testowe zgłoszenie i sprawdź, czy trafiło do admina fabostore.
- Zgłoś `https://vendeck.com/sitemap.xml` w Google Search Console.

## Kolejne wdrożenia

Po opublikowaniu łodzi w fabostore:

```bash
npm run sync              # katalog się zmienił → build + deploy; bez zmian → nic nie robi
npm run sync -- --check   # tylko sprawdza (kod wyjścia 10 = jest zmiana)
npm run sync -- --force   # build + deploy mimo braku zmian (np. podmieniona grafika pod tym samym adresem)
npm run sync -- --dry     # jak wyżej, ale deploy w trybie DRY_RUN i bez zapisu stanu
```

`sync` pobiera katalog z API buildu (klucz `FABOSTORE_BUILD_KEY`) i porównuje jego hash (wszystkie języki) ze stanem ostatniego wdrożenia (`.cache/sync/state.json`). Po buildzie wylicza strony marek i modeli, których już nie ma w katalogu, i kasuje je z serwera (tylko ścieżki pod `/katalog/…`, `/en/catalogue/…` itd., minimum dwa człony — `scripts/deploy.sh`). Kasowanie wstrzymuje się, gdy znikłaby ponad połowa stron albo katalog jest pusty (`--allow-mass-remove` to wymusza). Pierwsze uruchomienie nie zna poprzedniego stanu, więc niczego nie usuwa — sieroty sprzed `sync` trzeba skasować ręcznie. Strony marek bez żadnego modelu nie są śledzone.

Zmiany samej strony (treści, kod) wdrażasz jak dotąd: `npm run deploy`. Bez działającego API oba polecenia przerywają i niczego nie wysyłają.
