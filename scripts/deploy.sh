#!/usr/bin/env bash
# Wysyłka public/ na serwer (kei.pl) przez lftp. Konfiguracja w .env (patrz .env.example).
# Użycie: npm run deploy            — build + wysyłka
#         DRY_RUN=1 npm run deploy  — tylko pokaż, co by się zmieniło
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

echo "→ ${PROTO}://${DEPLOY_HOST}${DEPLOY_DIR} ${DRY:+(dry run)} ${DELETE:+(z usuwaniem)}"
lftp -u "$DEPLOY_USER","$DEPLOY_PASS" ${PORT:+-p "$PORT"} "${PROTO}://${DEPLOY_HOST}" <<LFTP
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate ${DEPLOY_VERIFY_CERT:-yes}
set sftp:auto-confirm yes
set net:max-retries 2
set net:timeout 20
# 1. assety i obrazy (nazwy z hashem) — najpierw, żeby nowy HTML nie wskazywał na brakujące pliki
mirror -R --only-newer --parallel=4 $DRY $EXCLUDES --exclude '\.html$' --exclude '^sw\.js$' public/ ${DEPLOY_DIR}/
# 2. HTML, service worker, sitemap, .htaccess
mirror -R --parallel=4 $DRY $DELETE $EXCLUDES public/ ${DEPLOY_DIR}/
bye
LFTP
echo "✓ Gotowe"
