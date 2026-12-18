#!/usr/bin/env bash
# Wysyłka public/ na serwer (kei.pl) przez lftp. Konfiguracja w .env (patrz .env.example).
# Użycie: npm run deploy            — build + wysyłka
#         DRY_RUN=1 npm run deploy  — tylko pokaż, co by się zmieniło
#         DEPLOY_FULL=1 npm run deploy — wyślij wszystko (np. po zmianach na serwerze poza deployem)
# Zwykle wywoływany przez `npm run sync` (build tylko po zmianie katalogu + usuwanie starych stron katalogu).
#
# Kolejność (2026-12-18, po dwóch przerwanych próbach):
#   1. assety i obrazy, 2. strony HTML, 3. .htaccess na końcu (kopia poprzedniego z serwera),
#   4. kontrola adresów; błąd 5xx po .htaccess → automatyczny powrót do poprzedniego .htaccess.
# Wysyłane są tylko pliki zmienione od ostatniego udanego deployu (scripts/deploy-plan.mjs);
# bez zapisanego stanu albo z DEPLOY_FULL=1 / DEPLOY_DELETE=1 — pełny mirror.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/lib/lftp.sh

# Usuwanie plików, których nie ma lokalnie — tylko gdy DEPLOY_DELETE=1.
# Uwaga: na hostingu współdzielonym w katalogu domeny mogą leżeć inne rzeczy (np. subdomeny) — dodaj je do DEPLOY_EXCLUDE.
DELETE=""; [ "${DEPLOY_DELETE:-0}" = "1" ] && DELETE="--delete"
DRY=""; [ "${DRY_RUN:-0}" = "1" ] && DRY="--dry-run"
EXCLUDES="--exclude-glob .DS_Store"
for e in ${DEPLOY_EXCLUDE:-}; do EXCLUDES="$EXCLUDES --exclude-glob $e"; done
CHECK_URL="${DEPLOY_CHECK_URL:-https://vendeck.com}"
CHECK_PATHS="${DEPLOY_CHECK_PATHS:-/ /kontakt/ /en/ /de/ /cs/}"
STAN_DIR=.cache/deploy
mkdir -p "$STAN_DIR"

# Strony katalogu usunięte z fabostore (lista z `npm run sync`): kasowane z serwera po wysyłce nowych plików.
# Dozwolone tylko ścieżki /a/b/ (minimum dwa człony, bez „..”) — nigdy katalog główny ani sam język.
REMOVE=""
if [ -n "${DEPLOY_REMOVE_LIST:-}" ] && [ -s "$DEPLOY_REMOVE_LIST" ]; then
  while IFS= read -r p; do
    [[ "$p" =~ ^(/[a-z0-9._-]+){2,}/$ ]] && [[ "$p" != *..* ]] || { echo "Pominięto nieprawidłową ścieżkę do usunięcia: $p"; continue; }
    echo "  usuń: ${DEPLOY_DIR}${p}"
    [ -z "$DRY" ] && REMOVE="${REMOVE}rm -rf ${DEPLOY_DIR}${p}"$'\n'
  done < "$DEPLOY_REMOVE_LIST"
  # brak strony na serwerze to nie błąd deployu
  [ -n "$REMOVE" ] && REMOVE="set cmd:fail-exit no"$'\n'"${REMOVE}"
fi

# Polecenia lftp wysyłające pliki z listy (ścieżki względem public/), z tworzeniem katalogów.
wyslij_liste() {
  local lista=$1
  [ -s "$lista" ] || return 0
  echo "lcd public"
  while IFS= read -r f; do echo "mput -d -O $(q "${DEPLOY_DIR}") $(q "$f")"; done < "$lista"
  echo "lcd .."
}

# Kontrola adresów: 0 = wszystkie bez błędu 5xx i odpowiadają.
kontrola() {
  local zle=0 p kod
  for p in $CHECK_PATHS; do
    kod=$(curl -s -o /dev/null -w '%{http_code}' -m 20 "${CHECK_URL}${p}" || true)
    if [ "$kod" = "000" ] || [ "${kod:0:1}" = "5" ]; then
      sleep 3; kod=$(curl -s -o /dev/null -w '%{http_code}' -m 20 "${CHECK_URL}${p}" || true)
    fi
    echo "  ${CHECK_URL}${p} → ${kod}"
    { [ "$kod" = "000" ] || [ "${kod:0:1}" = "5" ]; } && zle=1
  done
  return $zle
}

# Pełny mirror w dwóch krokach (2026-12-18):
# 1. assety i obrazy — porównanie po rozmiarze (--ignore-time): nazwy zawierają skrót treści, a build
#    za każdym razem nadaje plikom nową datę, więc porównanie po dacie wysyłało wszystko od nowa;
# 2. strony i pliki bez skrótu w nazwie (HTML, sw.js, xml, txt, webmanifest) — zawsze w całości.
#    Z DEPLOY_DELETE=1 krok 2 obejmuje cały public/ (z usuwaniem).
BEZ_SKROTU="--exclude '\.html$' --exclude '^sw\.js$' --exclude '\.(xml|txt|webmanifest)$'"
TYLKO_STRONY="--include '\.html$' --include '^sw\.js$' --include '\.(xml|txt|webmanifest)$'"
krok1() { echo "mirror -R --ignore-time --no-perms --parallel=${PARALLEL} ${1:-} $EXCLUDES $BEZ_SKROTU --exclude '^\.htaccess$' public/ ${DEPLOY_DIR}/"; }
krok2() {
  if [ -n "$DELETE" ]; then echo "mirror -R --no-perms --parallel=${PARALLEL} ${1:-} $DELETE $EXCLUDES --exclude '^\.htaccess$' public/ ${DEPLOY_DIR}/"
  else echo "mirror -R --no-perms --parallel=${PARALLEL} ${1:-} $TYLKO_STRONY --exclude '^\.htaccess$' $EXCLUDES public/ ${DEPLOY_DIR}/"; fi
}

# Plan: pełny mirror albo tylko zmienione pliki.
TRYB=$(node scripts/deploy-plan.mjs)
if [ "${DEPLOY_FULL:-0}" = "1" ] || [ -n "$DELETE" ]; then TRYB="PELNY"; fi
read -r RODZAJ N_ASSETY N_STRONY ZMIANA_HTACCESS <<<"$TRYB"

echo "→ ${PROTO}://${DEPLOY_HOST}${DEPLOY_DIR} ${DRY:+(dry run)} ${DELETE:+(z usuwaniem)} (równolegle: ${PARALLEL})"
if [ "$RODZAJ" = "PELNY" ]; then
  echo "  tryb: pełny mirror"
else
  echo "  tryb: tylko zmiany — assety: ${N_ASSETY}, strony: ${N_STRONY}, .htaccess: $([ "$ZMIANA_HTACCESS" = 1 ] && echo zmieniony || echo bez zmian)"
fi

if [ -n "$DRY" ]; then
  if [ "$RODZAJ" = "PELNY" ]; then
    printf '%s\n%s\n' "$(krok1 --dry-run)" "$(krok2 --dry-run)" | lftp_run
  else
    sed 's/^/  wyślij: /' "$STAN_DIR/zmienione-assety.txt" "$STAN_DIR/zmienione-strony.txt"
  fi
  echo "  .htaccess: wysyłany jako ostatni, z kopią poprzedniego i kontrolą adresów (dry run — bez wysyłki)"
  echo "✓ Dry run gotowy (nic nie wysłano)"
  exit 0
fi

# 0. Kopia obecnego .htaccess z serwera (do automatycznego cofnięcia). Brak pliku na serwerze to nie błąd.
rm -f "$STAN_DIR/htaccess-poprzedni"
lftp_run <<LFTP >/dev/null || true
set cmd:fail-exit no
get ${DEPLOY_DIR}/.htaccess -o $STAN_DIR/htaccess-poprzedni
LFTP
[ -s "$STAN_DIR/htaccess-poprzedni" ] && echo "  kopia obecnego .htaccess: $STAN_DIR/htaccess-poprzedni" || echo "  na serwerze nie ma .htaccess (cofnięcie = usunięcie nowego)"

# 1–2. Assety, potem strony. Błąd któregokolwiek kroku przerywa deploy przed .htaccess.
if [ "$RODZAJ" = "PELNY" ]; then
  POLECENIA="$(krok1)
$(krok2)"
else
  POLECENIA="$(wyslij_liste "$STAN_DIR/zmienione-assety.txt")
$(wyslij_liste "$STAN_DIR/zmienione-strony.txt")"
fi
if ! printf '%s\n%s\n' "$POLECENIA" "$REMOVE" | lftp_run; then
  echo "✗ Deploy przerwany: błąd wysyłki. .htaccess nie został zmieniony."
  echo "  Uruchom ponownie — assety, które już doszły (ten sam rozmiar), nie pójdą drugi raz."
  exit 1
fi

echo "Kontrola po wysyłce stron:"
if ! kontrola; then
  echo "✗ Błąd 5xx po wysłaniu stron (przed zmianą .htaccess). .htaccess nie został wysłany — sprawdź serwer."
  exit 1
fi

# 3. .htaccess na końcu — zmienia działanie całej domeny.
if [ -f public/.htaccess ]; then
  printf 'put public/.htaccess -o %s\n' "$(q "${DEPLOY_DIR}/.htaccess")" | lftp_run
  echo "Kontrola po wysłaniu .htaccess:"
  if ! kontrola; then
    echo "✗ Błąd 5xx po nowym .htaccess — przywracam poprzedni."
    if [ -s "$STAN_DIR/htaccess-poprzedni" ]; then
      printf 'put %s -o %s\n' "$STAN_DIR/htaccess-poprzedni" "$(q "${DEPLOY_DIR}/.htaccess")" | lftp_run
    else
      printf 'rm %s\n' "$(q "${DEPLOY_DIR}/.htaccess")" | lftp_run
    fi
    echo "Kontrola po przywróceniu:"
    kontrola || echo "✗ Nadal błąd — interwencja ręczna."
    exit 1
  fi
fi

node scripts/deploy-plan.mjs --zatwierdz
echo "✓ Gotowe"
