# Aktuální stav projektu

Pro lokální spuštění na Windows otevři projekt ve VS Code a stiskni Ctrl+Shift+B. Úloha automaticky spustí server a otevře prohlížeč. Při chybějícím Node v PATH umí použít běžnou instalaci nebo Node přibalený k nainstalovanému Codexu.

## 29. 11. 2026 — HIST-002

Lokální tester nabízí impuls B do A a start A blokovaný obsazeným modulem. Živá událost má na stejném ticku přednost před přehráváním. Svět se pozastaví při 1×. Zneplatnění A přežije obnovu bezpečného checkpointu i načtení přes JSON. Ruční akceptace HIST-002 čeká. Rozsah, kontroly a omezení popisují ADR 0009 a předání. Další může být rozšířený test opakovaných návratů se třetí misí.

## 29. 11. 2026 — doplnění ověření HIST-001

HIST-001 načítá z IndexedDB checkpoint a přijatý záznam A také přes formát JSON v1. Přehrání kontroluje stav A na ticích 60, 120 a 180 a vypisuje první neshodu s rozdílnými hodnotami. Čítač vychází z úspěšných startů mise. Kontrolní stavy slouží k diagnostice. Uživatel 29. 11. 2026 potvrdil funkčnost doplněného scénáře. Další etapa je T09, bezpečná reakce na konflikt.

## 22. 11. 2026 — T08, přijatá mise po obnově

HIST-001 lokálně přidává přijetí záznamu A, obnovu checkpointu a nový let B při přehrávání A. Záznam drží stav A při startu a povely v simulačních ticích. Po obnově se A přidá na ticku 60, pokračuje přes simulační hodiny a na ticku 180 se porovná s původním letem. Každá obnova začíná s čistým kurzorem záznamu. Chromium E2E 21/21 včetně HIST-001 v dev i lokální Pages sestavě. Uživatel 28. 11. 2026 potvrdil funkčnost HIST-001. Navazuje T09, bezpečné přerušení záznamu při konfliktu.

## 22. 11. 2026 — T07, checkpoint a přenos

Lokálně dostupné SAVE-001 a SAVE-002 v dev a sestavě Pages. Checkpoint zahrnuje obě lodě, potvrzený tick, běžící tah, analytické úseky, události a kurzor povelů. Obnova začíná pozastavená při 1×. IndexedDB ukládá revizi společně se samostatným katalogem podkladů misí. JSON v1 s limitem 4 MiB importuje platný svět jako novou kopii. Chybný soubor nebo přerušený zápis ponechá původní stav dostupný.

Typecheck, lint, Vitest 19/19, oba buildy a Chromium E2E 19/19 prošly. Chromium ověřil oba scénáře v dev a lokální Pages sestavě včetně odmítnutých importů a přerušených transakcí. Uživatel 22. 11. 2026 souhrnně potvrdil funkčnost SAVE-001/002. Scénáře používají samostatnou databázi testeru. Běžný produkční build tester neobsahuje. Po opuštění scénáře lze jeho svět znovu otevřít z exportu. Další krok pro větev historie je projednání T08. Samostatný návrh modulárního editoru zůstává v roadmapě.

## Předchozí letová etapa

Aktualizováno 22. 11. 2026: chat 06 přidal TIME-001 do dev a lokální Pages sestavy. Dvě lodě sdílejí simulační tick a warp, každá má vlastní řízení a výpočet dráhy. Výběr v testeru přesměruje pohled a nové povely. Numerický let kterékoli lodi omezí svět na 1×. Riziko kontaktu pozastaví obě lodě na posledním potvrzeném ticku. Uživatel 22. 11. 2026 potvrdil, že TIME-001 funguje. Další samostatné téma je základ modulárního editoru.

Chat 05 přidal TIME-002/003. Session řídí čas po 60 ticích/s a analytický warp 1×/10×/100×. Zážeh a řízená rotace používají RK4 při 1×, dohoření zachovává dílčí krok, průnik s povrchem vyvolá pauzu před rizikovým tickem. Na bezpečné elipse lze pokračovat analyticky z okamžitého stavu. Skrytí karty vyžaduje ruční pokračování.

Dev a lokální Pages sestava obsahují nové scénáře. Uživatel 22. 11. 2026 souhrnně potvrdil, že TIME-002/003 fungují. V běžném produkčním buildu tester chybí. Bez commitu, push a nasazení. Podrobnosti a kontroly jsou v závěru HANDOFF a v TEST_SCENARIOS. Dalším samostatným tématem je základ modulárního editoru podle roadmapy.

## Výchozí stav před chatem 05

Aktualizováno 17. 11. 2026: chat 04 lokálně dokončen po schválení návrhu. Bez commitu, push a nového nasazení. ORB-001/002 dříve ručně akceptované; FLT-001/002 uživatel souhrnně ručně akceptoval („funguje jak má“). Konkrétní prohlížeč a výsledky jednotlivých kroků neuvedl; žádný nový problém nehlásí.

## Dostupné funkce

Menu/build ID, izolované SYS-001, ORB-001/002 a nové FLT-001/002 v dev a dist-pages. Jedna předdefinovaná souměrná loď: tah 0–100 %, Isp/spotřeba, proměnná hmotnost, dohoření, setrvačná 2D orientace, zastavení rotace a základní HUD. Ruční tick/+1 s/zadaný interval do 3600 s. Letové scénáře: RK4 při 60 Hz a dělení ticku při vyčerpání paliva; staré orbitální scénáře zachovávají Keplerovu analytiku. Produkční simulace bez DOM, session jediný zapisovatel. Renderer/HUD pouze čtou. Reset obnovuje celý scénář včetně řízení, žádné webové úložiště. Návody před spuštěním i za běhu.

## Ověření

Typecheck/lint OK, Vitest 12/12 OK. Plný vakuový zážeh: 2039,2355394710562 m/s proti 2039,2355394714561 m/s, relativní chyba 1,96128e-13; další běh při 37 % vyhověl také. Mez 0,1 % splněna. Podrobnosti v experiments/flight-04.md. Kontrolována také spotřeba, dohoření, setrvačnost, reset, nezávislost na dávkování ticků a 60 s gravitačního letu proti analytické referenci.

Oba buildy a kontrola produkce bez testeru OK. Finální Chromium E2E 11/11 OK s jedním workerem: oba letové i orbitální scénáře v dev/Pages, SYS-001 a produkce bez testeru. Vizuální kontrola screenshotu FLT-002: čitelné texty a prvky bez překryvů. E2E vyžadovalo běh mimo sandbox. První souběžný běh měl timeouty načítání, následný odhalil opravené duplicity ovládání; finální průchod úspěšný.

## Hosting a omezení

Veřejná verze https://moskitogrill.github.io/PaperSpaceProgram/ zůstává dřívější build 7ab95de se SYS-001; nová práce není nasazena. Workflow po push na main nasazuje dist-pages; běžný dist tester neobsahuje.

Bez automatického času/warpu, hybridního přepínání solverů, editoru, atmosféry, kontaktů, energetiky, SAS/RCS a ukládání. Při dosažení povrchu numerická kontrola odmítá posun, není to kontaktní simulace. Zastavení rotace je pomůcka; aktivní Vlevo/Vpravo při dalším posunu znovu roztáčí. Kamera sleduje loď, neukazuje novou orbitální predikci. Přesnost doložena pouze uvedenými konfiguracemi/intervaly. Firefox nyní neopakován kvůli známé místní chybě mozglue.dll; Safari/mobil neověřeny. Závislosti se neměnily; dřívější audit hlásil 7 moderate v dev závislostech.
