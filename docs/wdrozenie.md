# Wdrożenie vendeck.com

Komendy uruchamiasz w katalogu repo strony.

## Przed

1. Wdróż fabostore na produkcję (`fabostore/docs/WDROZENIE_API.md`) i opublikuj w nim łodzie.
2. Sprawdź API. Ma zwrócić JSON z markami i nagłówek CORS dla `https://vendeck.com`:
   ```bash
   curl -s "https://api.vendeck.com/api/public/v1/catalog/?lang=pl" | head -c 300
   # DE i CS (od 2026-12-10) — fabostore z migracjami `0002_jezyki_de_cs`; bez nich deploy strony przerwie się na 400
   curl -s -o /dev/null -w "%{http_code}\n" "https://api.vendeck.com/api/public/v1/catalog/?lang=cs"
   curl -sI -H "Origin: https://vendeck.com" "https://api.vendeck.com/api/public/v1/search/?q=ba" | grep -i access-control
   ```
3. Dodaj politykę prywatności: `src/content/pl/polityka-prywatnosci.html` i `src/content/en/privacy-policy.html`, obie z `key: privacy`. Formularze same podepną link.
4. Przygotuj `.env` (dane z panelu kei.pl) i zainstaluj lftp:
   ```bash
   cp .env.example .env
   brew install lftp
   ```

## Build i test

```bash
CATALOG_REQUIRED=1 npm run build
npm run preview   # http://localhost:8080
```

Sprawdź katalog, wyszukiwarkę i formularz wyceny. Formularz ma się załadować bez błędu i mieć link do polityki prywatności.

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

```bash
npm run deploy
```

Po zmianach na stronie albo w katalogu fabostore. Bez działającego API deploy przerywa i niczego nie wysyła. Strony modeli usuniętych z fabostore trzeba skasować z serwera ręcznie, bo deploy niczego nie usuwa.
