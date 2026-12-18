# Wspólne dla deploy.sh i stare-pliki.sh: konfiguracja z .env i połączenie lftp z serwerem kei.pl.
# Plik dołączany przez `source` (nie uruchamiać samodzielnie).

[ -f .env ] || { echo "Brak pliku .env — skopiuj .env.example i uzupełnij."; exit 1; }
set -a; source .env; set +a

command -v lftp >/dev/null || { echo "Brak lftp. Zainstaluj: brew install lftp"; exit 1; }
: "${DEPLOY_HOST:?Brak DEPLOY_HOST w .env}"
: "${DEPLOY_USER:?Brak DEPLOY_USER w .env}"
: "${DEPLOY_PASS:?Brak DEPLOY_PASS w .env}"
: "${DEPLOY_DIR:?Brak DEPLOY_DIR w .env}"
PROTO="${DEPLOY_PROTOCOL:-ftp}"      # sftp (zalecane, jedno połączenie SSH) albo ftp (z TLS)
PORT="${DEPLOY_PORT:-}"
PARALLEL="${DEPLOY_PARALLEL:-2}"    # kei.pl przy 4 połączeniach FTP odrzucał pliki (2026-12-18)

# Cytowanie argumentu dla lftp (cudzysłów, ukośnik wsteczny).
q() { local s=${1//\\/\\\\}; s=${s//\"/\\\"}; printf '"%s"' "$s"; }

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

# Uruchamia polecenia lftp podane na stdin. Login i hasło idą w strumieniu poleceń (`user`),
# a nie w argumentach programu, więc nie widać ich w `ps`.
# cmd:fail-exit — błąd któregokolwiek polecenia kończy sesję z kodem ≠ 0.
lftp_run() {
  {
    cat <<USTAWIENIA
set cmd:fail-exit yes
set xfer:make-backup no
set ftp:ssl-force true
set ftp:ssl-protect-data ${DEPLOY_PROTECT_DATA:-false}
set ssl:verify-certificate ${DEPLOY_VERIFY_CERT:-yes}
set sftp:auto-confirm yes
set net:max-retries 5
set net:timeout 60
set net:reconnect-interval-base 5
set net:reconnect-interval-multiplier 2
set net:reconnect-interval-max 60
open ${PORT:+-p $PORT} ${PROTO}://${DEPLOY_HOST}
user $(q "$DEPLOY_USER") $(q "$DEPLOY_PASS")
USTAWIENIA
    cat
    echo bye
  } | lftp 2>&1 | maskuj_haslo
}
