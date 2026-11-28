# ADR 0008 — Checkpoint 2D světa a verzovaný přenos

Schváleno uživatelem 22. 11. 2026 po projednání T07.

Checkpoint letové session zachytí poslední potvrzený stav všech lodí a společný tick, počátky analytických úseků, historii událostí, bezpečnostní stav, plán povelů s kurzorem a cílový tick. Subtickový rozpočet patří k běhu hodin v prohlížeči. Obnova otevře checkpoint v pauze na 1×. Bezpečnostní blokace se zachová.

JSON v1 uvádí značku PaperSpaceProgram, verzi formátu, režim 2D a verzi simulace. Limit souboru je 4 MiB. Podklady misí mají vlastní ID a časované povely, které mohou odkazovat na budoucí lodě. Jsou samostatnými daty a jsou součástí přenosného souboru.

IndexedDB má oddělené sklady checkpointů, katalogů a ukazatelů revizí. Zápis přidá obě datové části a přepne ukazatel jednou transakcí, která rovněž uklidí starší generaci. K dispozici zůstává aktuální a jedna předchozí revize. Úspěch se hlásí po potvrzení transakce. Import ověří verze, datovou strukturu, čísla, ID, reference a konzistenci hodin, dočasně obnoví kandidáta a aktivuje kopii s novým ID až po potvrzení zápisu.

T07 zpřístupňuje funkce v izolovaném testeru. Záznam skutečného průběhu mise a přehrávání navazují v T08. V testeru se ID nové session přidělují při spuštění, takže po opuštění scénáře není v nabídce správce dřívějších session. Přenos mezi session poskytuje JSON.
