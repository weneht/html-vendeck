# Do zrobienia

## Automatyczna synchronizacja katalogu na serwerze fabostore (opcja A)

Dziś `npm run sync` uruchamiasz ręcznie na Macu (`docs/wdrozenie.md`). Gdy publikacje staną się rzadkie (1–2 razy w tygodniu), przenieść to samo na serwer fabostore:

- cron co godzinę wywołuje `npm run sync` (przy braku zmian nic nie robi);
- na żądanie: akcja w adminie Django tworząca plik-flagę, którą cron sprawdza co minutę, albo `ssh serwer … npm run sync -- --force`;
- na serwerze: Node, lftp, repo strony (deploy key tylko do odczytu), dostęp do kei.pl po SFTP, `.env` z danymi deployu.

Do ustalenia przed startem:
- repo marki (`~/work/vendeck`) — build czyta z niego tokeny i dane produktów (`VENDECK_BRAND_DIR`); trzeba je mieć na serwerze (zdalne repo + synchronizacja). Nie wiadomo, czy ma zdalne repo;
- czy serwer fabostore pozwala na instalację Node i lftp oraz czy kei.pl przyjmuje stamtąd połączenia;
- logi i powiadomienie o błędzie buildu (np. mail z crona).
