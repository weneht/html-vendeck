#!/usr/bin/env bash
# Wysyłka public/ na serwer (kei.pl) przez lftp. Konfiguracja w .env (patrz .env.example).
# Użycie: npm run deploy            — build + wysyłka
#         DRY_RUN=1 npm run deploy  — tylko pokaż, co by się zmieniło
# Zwykle wywoływany przez `npm run sync` (build tylko po zmianie katalogu + usuwanie starych stron katalogu).
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env ] || { echo "Brak pliku .env — skopiuj .env.example i uzupełnij."; exit 1; }
set -a; source .env; set +a

command -v lftp >/dev/null || { echo "Brak lftp. Zainstaluj: brew install lftp"; exit 1; }
: "${DEPLOY_HOST:?Brak DEPLOY_HOST w .env}"
: "${DEPLOY_USER:?Brak DEPLOY_USER w .env}"
: "${DEPLOY_PASS:?Brak DEPLOY_PASS w .env}"
: "${DEPLOY_DIR:?Brak DEPLOY_DIR w .env}"
PROTO="${DEPLOY_PROTOCOL:-ftp}"      # ftp (z TLS) albo sftp
PORT="${DEPLOY_PORT:-}"

# Usuwanie plików, których nie ma lokalnie — tylko gdy DEPLOY_DELETE=1.
# Uwaga: na hostingu współdzielonym w katalogu domeny mogą leżeć inne rzeczy (np. subdomeny) — dodaj je do DEPLOY_EXCLUDE.
DELETE=""; [ "${DEPLOY_DELETE:-0}" = "1" ] && DELETE="--delete"
DRY=""; [ "${DRY_RUN:-0}" = "1" ] && DRY="--dry-run"
EXCLUDES="--exclude-glob .DS_Store"
for e in ${DEPLOY_EXCLUDE:-}; do EXCLUDES="$EXCLUDES --exclude-glob $e"; done

# Strony katalogu usunięte z fabostore (lista z `npm run sync`): kasowane z serwera po wysyłce nowych plików.
# Dozwolone tylko ścieżki /a/b/ (minimum dwa człony, bez „..”) — nigdy katalog główny ani sam język.
REMOVE=""
if [ -n "${DEPLOY_REMOVE_LIST:-}" ] && [ -s "$DEPLOY_REMOVE_LIST" ]; then
  while IFS= read -r p; do
    [[ "$p" =~ ^(/[a-z0-9._-]+){2,}/$ ]] && [[ "$p" != *..* ]] || { echo "Pominięto nieprawidłową ścieżkę do usunięcia: $p"; continue; }
    echo "  usuń: ${DEPLOY_DIR}${p}"
    [ -z "$DRY" ] && REMOVE="${REMOVE}rm -rf ${DEPLOY_DIR}${p}"$'\n'
  done < "$DEPLOY_REMOVE_LIST"
fi

# lftp drukuje w wyniku (zwłaszcza przy dry-run) pełne adresy z loginem i hasłem —
# maskujemy je, żeby hasło nie trafiało na ekran ani do logów.
maskuj_haslo() {
  python3 -c '
import os, sys, re
from urllib.parse import quote
haslo = os.environ.get("DEPLOY_PASS", "")
warianty = {haslo, quote(haslo, safe=""), quote(haslo)} - {""}
for linia in sys.stdin:
    linia = re.sub(r"((?:s?ftp)://[^:/@\s]+):[^@\s]*@", r"\1:***@", linia)  # hasło w adresie URL
    for w in sorted(warianty, key=len, reverse=True):
        linia = linia.replace(w, "***")
    sys.stdout.write(linia)
'
}

# .htaccess wysyłany osobno, jako ostatni (2026-12-18: wgrany w kroku 1 dał 500 na całej domenie przed wgraniem HTML)
HTACCESS=""
if [ -f public/.htaccess ]; then
  if [ -z "$DRY" ]; then HTACCESS="put public/.htaccess -o ${DEPLOY_DIR}/.htaccess"; else echo "  .htaccess: wysłany jako ostatni (dry run — bez wysyłki)"; fi
fi

# Równoległe wysyłki: kei.pl przy 4 połączeniach odrzucał pliki (2026-12-18: 114× „max-retries exceeded”).
PARALLEL="${DEPLOY_PARALLEL:-2}"

echo "→ ${PROTO}://${DEPLOY_HOST}${DEPLOY_DIR} ${DRY:+(dry run)} ${DELETE:+(z usuwaniem)} (równolegle: ${PARALLEL})"
# cmd:fail-exit: błąd któregokolwiek kroku przerywa lftp — HTML i .htaccess nie idą,
# jeśli assety nie doszły w komplecie, więc strona zostaje w całości w poprzedniej wersji.
# --no-perms: bez osobnego chmod dla każdego pliku (serwer nadaje domyślne uprawnienia).
if ! lftp -u "$DEPLOY_USER","$DEPLOY_PASS" ${PORT:+-p "$PORT"} "${PROTO}://${DEPLOY_HOST}" 2>&1 <<LFTP | maskuj_haslo
set cmd:fail-exit yes
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate ${DEPLOY_VERIFY_CERT:-yes}
set sftp:auto-confirm yes
set net:max-retries 5
set net:timeout 60
set net:reconnect-interval-base 5
set net:reconnect-interval-multiplier 2
set net:reconnect-interval-max 60
# 1. assety i obrazy (nazwy z hashem) — najpierw, żeby nowy HTML nie wskazywał na brakujące pliki
mirror -R --only-newer --no-perms --parallel=${PARALLEL} $DRY $EXCLUDES --exclude '\.html$' --exclude '^sw\.js$' --exclude '^\.htaccess$' public/ ${DEPLOY_DIR}/
# 2. HTML, service worker, sitemap (bez .htaccess)
mirror -R --no-perms --parallel=${PARALLEL} $DRY $DELETE $EXCLUDES --exclude '^\.htaccess$' public/ ${DEPLOY_DIR}/
# 3. .htaccess na samym końcu: zmienia działanie całej domeny, więc idzie po komplecie plików
${HTACCESS}
# 4. usunięcie stron katalogu, których już nie ma
${REMOVE}
bye
LFTP
then
  echo "✗ Deploy przerwany: błąd wysyłki. Kolejne kroki (HTML, .htaccess) nie zostały wykonane."
  echo "  Uruchom ponownie: pliki, które już doszły, nie pójdą drugi raz (--only-newer w kroku 1)."
  exit 1
fi
echo "✓ Gotowe"
