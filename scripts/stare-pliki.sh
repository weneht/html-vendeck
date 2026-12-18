#!/usr/bin/env bash
# Czyszczenie serwera z plików starej strony, których nie ma w nowym buildzie (public/).
#
#   npm run stare-pliki                                  → tylko lista: .cache/deploy/stare-pliki.txt (do przejrzenia)
#   npm run stare-pliki -- --usun .cache/deploy/stare-pliki.txt
#                                                        → usuwa wyłącznie pliki z tej listy, potem puste katalogi
#
# Zawsze pomijane: plik weryfikacji Google Search Console (google*.html), .htaccess, stats/, logs/,
# wzorce z DEPLOY_EXCLUDE. Listę można przed usunięciem ręcznie skrócić.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/lib/lftp.sh

STAN_DIR=.cache/deploy
mkdir -p "$STAN_DIR"
LISTA="$STAN_DIR/stare-pliki.txt"

chroniony() {
  local f=$1 e
  case "$f" in
    google*.html|.htaccess|stats/*|logs/*|.well-known/*) return 0 ;;
  esac
  for e in ${DEPLOY_EXCLUDE:-}; do
    e=${e%/}
    case "$f" in "$e"|"$e"/*) return 0 ;; esac
  done
  return 1
}

if [ "${1:-}" = "--usun" ]; then
  PLIK=${2:?Podaj plik z listą, np. $LISTA}
  [ -s "$PLIK" ] || { echo "Lista pusta albo nie istnieje: $PLIK"; exit 1; }
  POLECENIA="set cmd:fail-exit no"
  KATALOGI=""
  N=0
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    [[ "$f" == *..* || "$f" == /* ]] && { echo "Pominięto nieprawidłową ścieżkę: $f"; continue; }
    chroniony "$f" && { echo "Pominięto chroniony plik: $f"; continue; }
    [ -e "public/$f" ] && { echo "Pominięto (jest w nowym buildzie): $f"; continue; }
    POLECENIA+=$'\n'"rm $(q "${DEPLOY_DIR}/$f")"
    d=$(dirname "$f")
    while [ "$d" != "." ]; do KATALOGI+="$d"$'\n'; d=$(dirname "$d"); done
    N=$((N + 1))
  done < "$PLIK"
  # Puste katalogi — najgłębsze najpierw; rmdir nie usunie katalogu, w którym coś zostało.
  while IFS= read -r d; do
    [ -n "$d" ] && POLECENIA+=$'\n'"rmdir $(q "${DEPLOY_DIR}/$d")"
  done < <(printf '%s' "$KATALOGI" | sort -u | awk -F/ '{print NF "\t" $0}' | sort -rn | cut -f2-)
  echo "Usuwam ${N} plików z ${PROTO}://${DEPLOY_HOST}${DEPLOY_DIR}…"
  printf '%s\n' "$POLECENIA" | lftp_run | grep -v "Access failed\|Directory not empty" || true
  echo "✓ Gotowe"
  exit 0
fi

# Tryb listy: pliki na serwerze, których nie ma w public/.
echo "Pobieram listę plików z serwera…"
printf 'find %s\n' "$(q "${DEPLOY_DIR}/")" | lftp_run > "$STAN_DIR/serwer-find.txt"
: > "$LISTA"
while IFS= read -r p; do
  [[ "$p" == */ ]] && continue                      # katalogi
  f=${p#"${DEPLOY_DIR}/"}; f=${f#./}
  [ -z "$f" ] && continue
  chroniony "$f" && continue
  [ -e "public/$f" ] || echo "$f" >> "$LISTA"
done < "$STAN_DIR/serwer-find.txt"
echo "Stare pliki (nie ma ich w public/): $(wc -l < "$LISTA" | tr -d ' ') → $LISTA"
echo "Przejrzyj listę, potem: npm run stare-pliki -- --usun $LISTA"
