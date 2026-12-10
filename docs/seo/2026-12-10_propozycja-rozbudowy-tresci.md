---
tytul: Propozycja rozbudowy cienkich stron
status: approved
data: 2026-12-10
---

# Propozycja rozbudowy cienkich stron

Cel: strony kluczowe ok. 300–400 słów treści (janmor: ok. 500), bez lania wody. Źródło danych wyłącznie `03_produkty/` i zatwierdzone claimy (`02_komunikacja/claims.md`). Czego nie ma w źródłach — `[DO UZUPEŁNIENIA]`, nie piszemy. Teksty: `/copywriting`, przed publikacją `/brand-review`. Liczby słów — treść główna strony PL (bez menu i stopki), build z 2026-12-10.

## Priorytet 1 — podstrony Pokładów VENDECK

| Strona | Słów | Co dopisać | Źródło | Braki |
|---|---|---|---|---|
| **Style frezowania** | 76 | Tabela S1–S5: rant obrysu i fuga (R5, KULKA, UL); S5 — półokrągła faza na krawędzi, fuga jak S1. Akapit: jak styl łączy się ze wzorem (np. klepka P3) i kolorem fugi. Jak wybrać — próba na folii na życzenie. | `style-frezowania.md`, `vendeck.md` (konfiguracja, usługi) | objaśnienie R5 / KULKA / UL dla klienta; grafika S5 |
| **Grafika** | 85 | Co frezujemy (logo, nazwa łodzi, dowolny motyw); jaki plik (wektor albo przygotujemy ze zdjęcia); projekt do akceptacji przed cięciem; próba na folii; łączenie grafiki ze wzorem i kolorem fugi; gdzie najczęściej (platforma kąpielowa, kokpit). | `vendeck.md` (konfiguracja, usługi, zastosowania) | formaty plików wektorowych (SVG, DXF, AI?) — do potwierdzenia |
| **Wzory** | 104 | Podpisy przy każdym wzorze z nazwą i opisem (P1 Ramka … P22 Plaster miodu), opis SEO bez „karo”. Akapit o wzorze indywidualnym. „Wszystkie wzory dla każdego materiału.” | `wzory.md` | P18 — nazwa, opis; grafika P22 (zadanie w TODO) |
| **Czyszczenie** | 108 | Czego unikać i dlaczego (aceton, wybielacze, rozpuszczalniki — wyłączenie z gwarancji); temperatura maks. 80 °C (np. gorące przedmioty); jak często myć; link do FAQ i warunków gwarancji. | `vendeck.md` (pielęgnacja, gwarancja), C002 | — |
| **Produkty** | 158 | Do każdego produktu: kiedy potrzebny (folia → szablony; VENDECK SOLVE → odtłuszczanie, nowe łodzie kilka razy; 3M Primer 94 → niska struktura antypoślizgowa; FLAT FENDERS). | `produkty-powiazane.md`, `vendeck.md` | sprawdzić braki w `produkty-powiazane.md` |

## Priorytet 2 — wpisy FAQ (88–124 słowa)

Każda odpowiedź: konkret w pierwszym zdaniu, potem 3–5 zdań szczegółów i link do strony albo PDF.

| Wpis | Co dopisać | Źródło |
|---|---|---|
| Montaż | temperatura 15–25 °C; silny docisk wałkiem gumowym lub silikonowym; panelu nie da się przełożyć po przyklejeniu; bez fugowania i bez czekania, aż klej wyschnie (C009); gwarancja nie obejmuje klejenia przy samodzielnym montażu | `vendeck.md`, C009, C002 |
| Powierzchnia antypoślizgowa | wysoka struktura w romby → szlifowanie; niższa → 3M Primer 94; panele większe o ok. 5–10 mm | `vendeck.md` |
| Przygotowanie powierzchni | oczyścić i odtłuścić (VENDECK SOLVE); nowe łodzie kilka razy (środki do odformowania) | `vendeck.md` |
| Szablony | maks. element 2000 × 1000 mm, większe dzielimy; alternatywa: rysunki CAD (.dxf, .dwg); w PL — skanowanie (C008, tylko PL) | `vendeck.md` |
| Gwarancja | 24 miesiące (C002 — tylko jako informacja, bez argumentacji) i główne wyłączenia | C002, `vendeck.md` |
| Czyszczenie, usunięcie panelu | czego nie używać; ostrożnie z gelcoatem przy podważaniu — **tylko jeśli jest w instrukcji** | `vendeck.md` |

## Priorytet 3 — Jak pracujemy (175), Katalog (96)

- **Jak pracujemy:** pełny proces z `vendeck.md`: rozmowa i wycena → pomiar (skan / CAD / szablony) → projekt do akceptacji → proforma → produkcja po opłaceniu → montaż (PL) lub wysyłka. Czas: C006.
- **Katalog:** krótki akapit pod wyszukiwarką (co znaczy „projekt gotowy”, co gdy łodzi nie ma → skanowanie / wycena). Strony marek i modeli — osobno po buildzie z API.

## Uwaga dla wersji DE i CZ

Za granicą nie komunikujemy pomiaru i montażu (C008). Rozbudowane teksty PL muszą mieć wydzielone fragmenty „tylko PL”, żeby tłumaczenia ich nie przeniosły.

## Wykonanie (2026-12-10)

Wprowadzone w PL, EN, DE i CS (priorytety 1–3) po przeglądzie `brand-reviewer`. Słowa treści PL (źródło, bez menu): Style 20 → 158, Grafika 27 → 149, Wzory 43 → 149, Czyszczenie 55 → 104, Produkty 89 → 189, Jak pracujemy 102 → 159, Katalog 8 → 46, FAQ 12–44 → 26–84.
W EN/DE/CS bez pomiaru, skanowania i montażu (C008); nazwy wzorów EN/DE/CS — tłumaczenie robocze (P4 Interlace / Flechtmuster / Proplétané, P12 Depth chart / Tiefenkarte / Hloubková mapa).

Pominięte — brak danych albo decyzji:
- kody R5 / KULKA / UL — usunięte ze strony (decyzja 2026-12-10); grafika S5; PDF stylów pokazuje S1–S4 (link podpisany „S1–S4”);
- „panele większe o ok. 5–10 mm” przy powierzchni antypoślizgowej — niejasny kontekst w `vendeck.md`;
- formaty plików wektorowych, P18, grafika P22;
- uwagi przeglądu do tekstów sprzed rozbudowy (nie zmieniane): „Od niego zależy, jak światło rysuje wzór” (Style), „nie potrzebuje specjalnej pielęgnacji” (Czyszczenie), lead Produktów, „Primera firmy 3M” i strona bierna w FAQ antypoślizg, „płaska” w FAQ przygotowania, mailto „jestem zainteresowany” (forma męska), fraza „pianka pokładowa” vs słownik „pokład piankowy”.
