# Katalog scénářů vývojového testeru

Ve Windows lze tester otevřít z VS Code klávesami **Ctrl+Shift+B**. Úloha spustí místní server a otevře aplikaci v prohlížeči. Potom použij cesty v jednotlivých scénářích.

Stav k 29. 11. 2026: SYS-001, ORB-001/002, FLT-001/002, TIME-001/002/003, SAVE-001/002 a HIST-001/002 jsou dostupné v dev a lokální Pages sestavě. HIST-002 zatím není nasazený. Výsledky skutečně provedených kontrol jsou v PROJECT_STATE a HANDOFF.

## Pravidla testeru

Tester je dostupný v lokálním vývoji a v uživatelem schválené veřejné testovací sestavě Pages. Běžný produkční build jej neobsahuje. Testovací sestava nemá omezení přístupu ani přihlašování.

Každý scénář vytvoří vlastní izolovanou session s pevným seedem/verzí a stavem světa, případně vlastními body a záznamy misí. Reset obnoví celý scénář, ne jen loď či kameru. Běžné světy ani jejich autosave se nesmějí přepsat. Scénář běží nad skutečným herním jádrem a nevyžaduje ruční hraní předcházející mise. Přechod zpět do menu musí bezpečně ukončit testovací session.

## Šablona dostupného scénáře

Upřesnění z chatu 01: tester průběžně shromažďuje všechny relevantní funkční scénáře. Název, popis, číslovaný návod a očekávané výsledky jsou dostupné před tlačítkem Spustit i během scénáře. Ovládání ověřované mechaniky odpovídá hře; diagnostika/reset pouze doplňují přípravu. Menu a jeho vzhled ověřovat přímo. SYS-001 ověřuje skutečnou izolaci/reset session, nikoli vzhled úvodní stránky.

- **ID a název:** stabilní a shodné v testeru i dokumentaci.
- **Stav:** plánovaný / dostupný / vyžaduje opravu; datum a verze posledního ověření.
- **Režim:** 2D / prostorový / oba (každý ověřit zvlášť).
- **Účel, požadovaná funkce a související úkol.**
- **Spuštění:** skutečná cesta z menu, případně stabilní přímý odkaz, pokud existuje.
- **Výchozí stav:** čas, lodě, zdroje, historie, kamera, pauza/warp.
- **Postup:** číslované kroky s konkrétními tlačítky a pozorovatelným výsledkem každého důležitého kroku; při čekání uvést čas či událost.
- **Úspěch/neúspěch:** jednoznačná kritéria a případné tolerance.
- **Reset/ukončení:** jak test opakovat bez zbytků předchozího běhu.
- **Automatické kontroly a známá omezení:** pouze skutečně existující.

## Plánovaný výchozí katalog

| ID | Účel a připravený stav | Stav / vznikne při |
| --- | --- | --- |
| SYS-001 | Spuštění a reset izolovaného testovacího světa | Dostupný – lokální vývojová kostra |
| ORB-001 | Loď na kruhové orbitě, stabilita a fáze | Dostupný lokálně – chat 03 |
| ORB-002 | Loď na eliptické orbitě, rychlost, fáze a perioda | Dostupný lokálně – chat 03 |
| FLT-001 | Vakuový zážeh a raketová rovnice | Dostupný lokálně – chat 04 |
| FLT-002 | Řízení na referenční orbitě | Dostupný lokálně – chat 04 |
| TIME-001 | Dvě nezávislé lodě, přepínání a společný warp | Dostupný v dev a lokální Pages |
| TIME-002 | Čas, FPS, warp a režimy letu | Dostupný – dev a lokální Pages |
| TIME-003 | Bezpečnostní pauza před povrchem | Dostupný – dev a lokální Pages |
| SAVE-001 | Stav před událostí a uprostřed zážehu | Dostupný – dev a lokální Pages |
| SAVE-002 | Oddělený záznam mise, export a bezpečný import | Dostupný – dev a lokální Pages |
| HIST-001 | Bod před startem A a uchovaný budoucí záznam A, B připravena | Dostupný – dev a lokální Pages |
| HIST-002 | Checkpoint s B a připravený záznam A, impuls nebo nedostupný modul | Dostupný – dev a lokální Pages |
| STAGE-001 | Vícedílná raketa těsně před separací | Plánovaný – staging |
| ENTRY-001 | Kabina před vstupem do atmosféry | Plánovaný – návrat |
| DOCK-001 | Dvě lodě blízko setkání se správnou relativní rychlostí | Plánovaný – dokování |
| VIS-PLANET-001 | Kamera daleko od tělesa, předvolby vzdáleností a kontrolní bod na povrchu | Plánovaný – D04, technický přechod kresba/koule |
| VIS-PART-001 | Několik dílů, asymetrický vzorek a hrana kartonu v různých pohledech | Plánovaný – D03, vzhledová pipeline |
| ANGLE-001 | Připravená jednoduchá a asymetrická digitální kresba pro import do editoru, generování pohledů a ověření exportu v herním náhledu | Plánovaný – A01, před finálním vzhledem |

U VIS-PLANET-001 budoucí postup ověří vzdálenou kresbu, přiblížení k prostorové maketě, návrat zpět, rychlé opakované zoomování kolem přechodu, zachování referenčního bodu a nezměněnou fyziku. Konkrétní tlačítka a prahy doplní implementační chat podle skutečné aplikace.

## SYS-001 — Izolovaná session a reset

- **Stav:** dostupný, implementace 16. 11. 2026, verze aplikace 0.1.0. Skutečné výsledky ověření viz HANDOFF.
- **Režim:** 2D, systémový scénář bez fyziky.
- **Účel:** ověřit izolaci session, skutečný krok jádra a úplný reset (chat 02 / T01).
- **Cesta:** `npm run dev` → adresa vypsaná Vite → Menu → Vývojový tester → SYS-001 → Spustit.
- **Výchozí stav:** tick 0, čas 0 s, těleso `sys001-body` na (70, 0), značka `sys001-vessel` na (300, 50), pevná projekce Canvasu. Žádné zdroje, historie, automatický čas ani warp. Objekty a vnořené polohy vznikají nově při spuštění i resetu; stabilní ID neznamená sdílenou instanci.

1. Otevři Vývojový tester. Název, účel a čtyři číslované kroky jsou vidět před tlačítkem Spustit; běžící svět ještě není zobrazen.
2. Zvol Spustit. Zobrazí se těleso a značka lodě, tick 0 a čas 0 s. Návod zůstane dostupný.
3. Třikrát zvol Provést jeden krok. Očekávej tick 3 a čas 0,05 s; ID a polohy se nezmění.
4. Zvol Reset scénáře. Očekávej tick 0, čas 0 s a úplné původní zobrazení. Opakuj krok a reset několikrát: výsledek musí být stále stejný.
5. Proveď jeden krok → Zpět do menu → Vývojový tester → Spustit. Očekávej nový nezávislý stav s tickem 0 a časem 0 s.

**Úspěch:** všechny očekávané hodnoty souhlasí a předchozí běh neovlivní nové spuštění. Posun času je tick / 60, nikoli čas prohlížeče. Reset znovu vytváří celý svět; návrat do menu zahodí session. Renderer neprovádí změny světa. Scénář nic nezapisuje do běžných světů ani webového úložiště.

**Automatizace:** Vitest kontroluje tick/čas, nezměněné entity, izolaci session/snapshotů a opakovaný reset; Playwright celý průchod včetně shody Canvasu a čistého úložiště. Dostupnost prohlížečů a skutečné výsledky viz HANDOFF.

**Přímá kontrola menu a sestavy (není další herní scénář):** obě volby režimů jsou neaktivní; 2D bez štítku, 2D/3D s Připravujeme. `npm run build` a `npm run preview` zobrazí menu bez testeru. `node tests/check-production.mjs` kontroluje i obsah artefaktu. E2E načítá produkci z `/PaperSpaceProgram/` bez serverového fallbacku. Samostatný Pages build obsahuje tester; finální vzhled a funkční hra se tím neprohlašují za dokončené.


### SYS-001 ve veřejném testovacím buildu (16. 11. 2026)

Po úspěšném workflow je cesta https://moskitogrill.github.io/PaperSpaceProgram/ → Vývojový tester → Spustit. Proveď stejné číslované kroky 1–5 výše: tick 0 → 3 kroky = 0,05 s → úplný reset → nové spuštění od nuly. Menu navíc označuje Veřejná testovací sestava a build ID končí -test. Stav skutečného vzdáleného nasazení viz PROJECT_STATE/HANDOFF. Automatický E2E pro Pages build provádí celý stejný životní cyklus a kontroluje i načítání dynamického tester modulu v podadresáři, chyby stránky a čisté úložiště.

**Uživatelské ověření 16. 11. 2026:** po nasazení veřejné verze uživatel potvrdil, že funguje. Souhrnné potvrzení bez specifikace prohlížeče a jednotlivých kroků; žádný nový problém nehlásí. Automatické výsledky jsou samostatně v HANDOFF.

## ORB-001 — Kruhová dráha

- **Stav:** dostupný lokálně, 16. 11. 2026, chat 03; aktuální změna zatím nenasazena.
- **Režim / účel:** 2D; produkční Keplerův pohyb, kruhová stabilita, čas a fáze.
- **Cesta:** `npm run dev` (zde také `node .tools/package/bin/npm-cli.js run dev`) → adresa Vite → Vývojový tester → ORB-001 → Spustit. Alternativně `npm run build:pages` a `npm run preview -- --outDir dist-pages`.
- **Výchozí stav:** tick 0, planeta na (0,0), μ=3,6e12 m³/s², poloměr 600 km; loď na (1000000,0) m, rychlost (0,1897,366596) m/s, a=1000 km, e=0. Pevná kamera, pouze ruční čas, bez zdrojů/historie/uložení. Izolovaná session.

1. Vyber ORB-001 a přečti čtyři kroky před spuštěním. Canvas je skrytý. Spustit zobrazí loď vpravo a čas 0 s.
2. Provést jeden krok: tick 1, čas přibližně 0,016667 s. +60 s přidá dalších 3600 ticků. Loď postupuje proti směru hodin, vzdálenost stále 1000 km a rychlost přibližně 1897,367 m/s.
3. Reset scénáře → zadej do Posun v sekundách 1655,766 (prohlížeč může vyžadovat desetinnou tečku) → Posunout čas. Loď je vlevo, vzdálenost stále 1000 km. Čas 1655,766667 s.
4. Reset → zadej 3311,529 → Posunout čas. Loď téměř na počátku; skutečný čas 3311,533333 s se liší od periody 3311,529421932 s zaokrouhlením na tick. Není požadován centimetrový návrat z tohoto zaokrouhleného UI vstupu.
5. Zadej záporný interval → Posunout čas. Chyba je vidět a čas/poloha se nezmění. Reset obnoví svět, interval 60 a odstraní chybu.
6. Zpět do menu → Vývojový tester → ORB-001 → Spustit: nový tick 0 a stejné výchozí zobrazení. Seznam scénářů umožní přejít na SYS-001 nebo ORB-002.

**Úspěch:** popsané pohyby/hodnoty, relativní odchylky energie a momentu do 1e-8, stabilní reset bez zápisu úložiště. Automatická přesnost polohy, rychlosti, periody a fáze podle ADR 0004, nikoli podle pixelů. Automatizace: unit a Chromium E2E dev/Pages. Firefox/Safari aktuálně neověřeny. Obraz je provizorní.

## ORB-002 — Eliptická dráha

- **Stav:** dostupný lokálně, 16. 11. 2026, chat 03; aktuální změna zatím nenasazena.
- **Režim / účel:** 2D; správná proměnlivá rychlost a fáze eliptického Keplerova pohybu.
- **Cesta:** `npm run dev` → adresa Vite → Vývojový tester → ORB-002 → Spustit. Stejná lokální Pages alternativa jako ORB-001.
- **Výchozí stav:** stejné těleso a a=1000 km; e=0,3, periapsida 700 km / apoapsida 1300 km od středu. Tick 0, loď (700000,0) m, rychlost (0,2585,674822) m/s, pohyb proti směru hodin. Žádné zdroje/historie/uložení, izolovaný svět, pevná kamera, ruční čas.

1. Před spuštěním přečti návod. Spustit: loď vpravo v periapsidě, vzdálenost 700 km, rychlost přibližně 2585,675 m/s.
2. +60 s: loď se pohne nahoru, vzdálenost roste a rychlost klesá. Není to rovnoměrné objíždění nakreslené elipsy.
3. Reset → zadej 1655,766 → Posunout čas. Loď vlevo poblíž apoapsidy, vzdálenost přibližně 1300 km, rychlost přibližně 1392,286 m/s.
4. Reset → zadej 3311,529 → Posunout čas. Téměř původní poloha a rychlost; stejná perioda jako kruh. Čas zaokrouhlený na tick; platí stejné omezení ručního zadání jako u ORB-001.
5. Záporný posun odmítnut beze změny světa. Reset obnoví tick 0, periapsidu, interval 60 a odstraní chybu. Návrat do menu a nové spuštění opět začnou od nuly.

**Úspěch:** pozorované hodnoty i proměnlivá rychlost, relativní energie/moment ≤1e-8, izolace/reset. Fáze a perioda ověřeny nezávislou RK4 referencí v automatických testech; diagnostika v aplikaci samotná není nezávislým důkazem. Podrobné meze a měření: [experiment](experiments/orbit-03.md). Chromium E2E ověřuje oba buildy; další prohlížeče aktuálně neověřeny. Renderer pouze čte; žádné přepisování běžných světů.

## Uživatelská akceptace ORB-001/002 — 17. 11. 2026

Uživatel potvrdil: „oba scénáře prošli a jsou otestované“. ORB-001 a ORB-002 jsou ručně akceptované. Jde o souhrnné potvrzení obou scénářů bez určení prohlížeče nebo samostatných výsledků jednotlivých kroků. Žádný nový problém nebyl nahlášen. Automatické výsledky zůstávají odděleně doložené v HANDOFF a experimentu; potvrzení neznamená nové ověření SYS-001 ani vzdálené nasazení.

## FLT-001 — Vakuový zážeh a raketová rovnice

- **Stav:** dostupný lokálně, chat 04, 17. 11. 2026; nenasazeno.
- **Režim / účel:** 2D, tah, spotřeba, hmotnost, dohoření a delta-v proti analytické referenci.
- **Cesta:** `npm run dev` → adresa Vite → Vývojový tester → FLT-001 → Spustit.
- **Výchozí stav:** tick 0, poloha a rychlost nulové, orientace 0° doprava, bez gravitace, motor 20 kN/Isp 300 s, suchá hmotnost 1000 kg, palivo 1000 kg, tah a rotace 0. Ruční čas, kamera sleduje loď, bez historie a zápisu úložiště.

1. Před spuštěním přečti návod, potom Spustit: hmotnost 2000 kg, palivo 1000 kg, zbývající delta-v 2039,236 m/s.
2. Nastav tah 100 % tlačítkem nebo polem, ponech rotaci Neutrální, posuň +1 s. Palivo přibližně 993,202 kg, hmotnost 1993,202 kg, loď zrychluje doprava. Skutečný tah 20000 N.
3. Resetuj, nastav 100 %, zadej interval 200 s a Posunout čas. Palivo 0, hmotnost 1000 kg, skutečný tah 0 N, rychlost 2039,236 m/s. Referenční a naměřené delta-v souhlasí s relativní chybou ≤0,1 %.
4. Přidej +1 s: rychlost se nemění. Resetuj, vyber Vlevo a +1 s, potom Neutrální a +1 s: orientace 45°, rotace 30°/s. Zastavit rotaci a +1 s: orientace zůstane 45°.
5. Nastav 100 % a +1 s: rychlost XY nyní směřuje šikmo (viz orientace přídě; referenční skalární srovnání již nehodnotí zatáčený zážeh). Záporný interval odmítne s hláškou bez posunu času. Reset odstraní chybu a obnoví také řízení a interval 1 s.
6. Zpět do menu → tester → FLT-001 → Spustit: znovu čas 0, plná nádrž. Žádný běžný svět se nepřepisuje.

**Očekávaný výsledek:** uvedené hodnoty, nezáporné palivo, směr tahu sleduje příď, setrvačná rotace a úplný reset. Automatizace: unit a Chromium E2E (výsledky v HANDOFF). Přesná čísla experimentu v experiments/flight-04.md.

## FLT-002 — Řízení na referenční orbitě

- **Stav:** dostupný lokálně, chat 04, 17. 11. 2026; nenasazeno.
- **Režim / účel:** 2D, stejná produkční loď a řízení s gravitací.
- **Cesta:** `npm run dev` → Vývojový tester → FLT-002 → Spustit.
- **Výchozí stav:** μ=3,6e12 m³/s², R=600 km, poloha (1000 km,0), rychlost (0,1897,366596) m/s, příď 90°, výška 400 km. Zdroje a motor stejné jako FLT-001, izolace a ruční čas, žádná historie.

1. Spusť scénář: čas 0, palivo 1000 kg, hmotnost 2000 kg, výška 400000 m, příď nahoru.
2. Nastav 100 % a +1 s: palivo 993,202 kg, hmotnost 1993,202 kg, rychlost roste; gravitace současně mění směr rychlosti.
3. Nastav 0 % a +1 s: palivo a hmotnost zůstávají stejné, poloha i rychlost se dále vyvíjejí působením gravitace. HUD ukazuje nulový skutečný tah a motorové zrychlení.
4. Resetuj. Vlevo → +1 s → Neutrální → +1 s: příď 135°, rotace 30°/s. Zastavit rotaci → +1 s: příď stále 135°. Stop při aktivním vstupu Vlevo/Vpravo pouze vynuluje aktuální rotaci, další čas ji znovu roztočí.
5. Reset a nové spuštění obnoví čas, kruhový počáteční stav, orientaci, palivo i nulový tah. Nulový/záporný interval a interval nad 3600 s jsou odmítnuté.

**Očekávaný výsledek:** řízení funguje i s gravitací, volný let nespotřebovává palivo. Raketová rovnice se zde neporovnává přímo s rozdílem velikostí rychlostí. Kamera je detail lodi, nikoli mapa nové dráhy. Povrchové kontakty nejsou součástí scénáře; při dosažení povrchu se posun odmítne. Firefox/Safari/mobil zatím neověřeny.

## Uživatelská akceptace FLT-001/002 — 17. 11. 2026

Uživatel po předání letových scénářů potvrdil „funguje jak má“. Zaznamenáno jako souhrnná ruční akceptace chatu 04 a FLT-001/002, bez určení prohlížeče nebo výsledků jednotlivých kroků. Žádný nový problém nehlásí. Neznamená nové ověření starších scénářů ani nasazení. Automatické výsledky jsou samostatně v HANDOFF.

## TIME-001 — Dvě lodě

- **Stav a režim:** dostupný v dev a lokální Pages, 2D.
- **Účel:** ověřit přepínání řízení, souběžný pohyb a společné omezení warpu.
- **Cesta:** Menu → Vývojový tester → TIME-001 → Spustit.
- **Výchozí stav:** pauza, tick 0, warp 1×, vybraná loď A. Dvě kruhové dráhy o poloměru 1000 a 1250 km kolem referenční planety. Obě lodě mají 1000 kg paliva, nulový tah a neutrální rotaci. Stav a události jsou pouze v paměti scénáře.

1. V pauze vyber **B** a zpět **A**. HUD a kamera sledují vybranou loď, tick zůstává 0 a po návratu se zobrazí původní stav A.
2. Na A zvol **Tah 100 %** a rotaci **Vlevo**. Přepni na **B**, zvol **Pokračovat** a po několika sekundách **Pozastavit**. B se posunula po své dráze a má stále 1000 kg paliva. Po návratu na A uvidíš stejný společný tick, menší množství paliva a změněnou polohu i orientaci. Ovladače ukazují povely ponechané na A.
3. Resetuj, zvol **100×**, pokračuj a přepni na B. Čas dál běží při 100×. Přepni na A, nastav tah 100 % a vrať se na B. Warp klesne na 1×. Zkus na B nastavit 100×, volba zůstane na 1×. Vrať se na A a nastav tah 0 %. Až obě lodě opět poletí analyticky, můžeš 100× zvolit ručně.
4. Zvol **Reset scénáře**. Obnoví se obě lodě, A bude vybraná, čas bude stát na ticku 0 při 1× a seznam událostí bude prázdný.

**Očekávaný výsledek:** výběr lodi mění pohled a příjemce nových povelů. Každá loď pokračuje podle svého uloženého řízení. Při shodných povelech na shodných ticích dávají běhy s přepínáním i bez něj stejný výsledek.

## TIME-002 — Čas, FPS, warp a režimy letu

- **Stav a režim:** dostupný v dev a lokální Pages, 2D.
- **Účel:** porovnat dávkování času a ověřit přechod při zážehu, dohoření a skrytí karty.
- **Cesta:** Menu → Vývojový tester → TIME-002 → Spustit.
- **Výchozí stav:** tick 0, pauza při 1×, kruhová dráha ve vzdálenosti 1000 km, referenční planeta o poloměru 600 km, 2 kg paliva, motor vypnutý, prázdný seznam událostí. Vše v paměti izolovaného scénáře.

1. Zvol **Porovnat FPS a warp**. Každá z kombinací 30/60/144 FPS a 1×/10×/100× vypíše „shoda“ na ticku 720. Samostatné běhy dávkují čas do produkčních hodin, zapnou tah na ticku 120 a vynulují ho na ticku 180. Ruční stav zůstane na ticku 0.
2. Nastav **100×**, zvol **Pokračovat**, pak **Tah 100 %**. Warp klesne na 1×. Seznam uvede numerický režim, jedno dohoření a návrat do analytického režimu. Palivo klesne na 0 kg a rychlost času zůstane 1×.
3. Zvol **Reset scénáře**, potom **Pokračovat**. Přepni na jinou kartu, vrať se a chvíli počkej. Zobrazí se „Karta byla skrytá“ a tick stojí. **Pokračovat** obnoví běh.
4. Reset vrátí tick 0, 2 kg paliva, analytický režim, 1× a prázdný seznam událostí.

## TIME-003 — Bezpečnostní pauza před povrchem

- **Stav a režim:** dostupný v dev a lokální Pages, 2D.
- **Účel:** ověřit odmítnutí nebezpečného warpu a zachování posledního bezpečného stavu.
- **Cesta:** Menu → Vývojový tester → TIME-003 → Spustit.
- **Výchozí stav:** tick 0, pauza při 1×, radius tělesa 600 km, loď 5 km nad povrchem rychlostí 500 m/s přímo dolů, 2 kg paliva, motor vypnutý, prázdná historie.

1. Zvol **100×**. Volba se vrátí na 1× a zazní omezení numerického letu. Zvol **Pokračovat**.
2. Počkej na „Možný kontakt s povrchem“. Tick stojí, výška je kladná, výraz **povrch** je v seznamu jednou a **Pokračovat** je neaktivní. Zapiš tick.
3. Zvol **Reset scénáře** a **Pokračovat** při 1×. Očekávej tentýž poslední bezpečný tick, výšku a důvod pauzy. Reset obnoví výšku 5000 m a tick 0.

### Uživatelská akceptace TIME-002/003 — 22. 11. 2026

Uživatel souhrnně potvrdil, že scénáře vyzkoušel a fungují podle očekávání. Prohlížeč a výsledky jednotlivých kroků neuvedl.

## SAVE-001 — Obnova letu

Dostupný lokálně od 22. 11. 2026, režim 2D, úkol T07. Ověřuje úplný checkpoint a pokračování produkčních simulačních hodin. Cesta je **Menu → Vývojový tester → SAVE-001 → Spustit**.

Výchozí stav je pozastavený na ticku 0 při 1×. A a B obíhají referenční těleso. A má 75 % tahu, B letí analyticky bez tahu. Na ticku 120 se vypne tah A. Referenční běh používá stejné simulační hodiny bez uložení či obnovy.

1. Zvol **Tick 60 → Uložit checkpoint**. A ukazuje 75 % tahu a ubývající palivo. B pokračuje bez spotřeby. Čítač ukazuje jeden provedený povel ze dvou.
2. Zvol **Pokračovat na tick 180**. Čítač ukáže dva povely ze dvou a **Referenční let: shoda**.
3. Zvol **Obnovit checkpoint**. Vrátí se tick 60, pauza při 1× a stav obou lodí z bodu uložení. Znovu pokračuj na tick 180. Výsledek opět ukáže shodu.
4. Zvol **Reset scénáře → Tick 119 → Uložit checkpoint**. Pokračuj na tick 180, obnov checkpoint na ticku 119 a zvol **Tick 120**. Tah A klesne na 0 % a čítač přejde z 1/2 na 2/2. Znovu pokračuj na tick 180 a ověř shodu.

Shoda porovnává celý checkpoint včetně stavu obou lodí, analytických drah, historie a pozice ve frontě povelů. Reset smaže uložení vytvořená v daném běhu a připraví nový izolovaný svět.

## SAVE-002 — Export a bezpečný import

Dostupný lokálně od 22. 11. 2026, režim 2D, úkol T07. Ověřuje oddělený katalog, přenos a ochranu původního světa. Cesta je **Menu → Vývojový tester → SAVE-002 → Spustit**. Výchozí let je stejný jako v SAVE-001, katalog misí je prázdný.

1. Zvol **Tick 60 → Uložit checkpoint → Přidat testovací záznam mise**. Katalog ukáže jeden záznam.
2. Zvol **Tick 119 → Obnovit checkpoint**. Čas se vrátí na tick 60, katalog stále ukáže jeden záznam přidaný po uložení.
3. Zvol **Exportovat JSON**. Vyber stažený soubor a zvol **Importovat jako kopii**. Uvidíš importovanou kopii, tick 60 a jeden záznam.
4. Přejdi v kopii na **Tick 119**. Ulož zvlášť textový soubor s jediným znakem '{' a druhou kopii exportu se změnou horního pole "version" z 1 na 999. Vyber a importuj oba postupně. První odmítne JSON, druhý verzi. Aktivní kopie zůstane na ticku 119 a telemetrie se nezmění.
5. Zvol **Obnovit checkpoint**, pak **Načíst původní uložení**. Kopie i původní uložení jsou čitelné na ticku 60, obě s jedním záznamem. Při přepínání se změní označení světa.
6. Zvol **Reset scénáře**. Vznikne izolovaný svět na ticku 0 s prázdným katalogem. Uložení vytvořená při tomto běhu tester odstraní.

Podklad mise je připravený povel pro budoucí loď. Přehrávání patří do T08. Automatický scénář navíc zkouší chybný odkaz na loď a přeruší transakci při uložení i importu.

## HIST-001 — Dvě souběžné mise

Dostupný lokálně, režim 2D, úkol T08. Uživatel 28. 11. 2026 souhrnně potvrdil ruční průchod. Ověřuje záznam startu a povelů A a jejich nové provedení při řízení B. Cesta je **Menu → Vývojový tester → HIST-001 → Spustit**. Výchozí checkpoint je na ticku 0 a obsahuje pouze B na referenční orbitě. A je připravená pro vložení na vlastní orbitu na ticku 60. Záznam zatím neexistuje.

1. Zvol **Start A na ticku 60**. Objeví se A s tahem 75 %, čítač ukáže jeden start. Zvol **Ukončit zážeh A na ticku 120**. Tah A se vypne.
2. Zvol **Dokončit let a přijmout záznam**. Na ticku 180 je v katalogu jeden přijatý záznam. Zvol **Obnovit checkpoint**. Svět se vrátí na tick 0 s lodí B, čítačem nula a uloženým záznamem A.
3. Zvol **Nastavit tah B na 40 % → Tick 59**. Ve světě je stále jen B. Zvol **Tick 60**. Objeví se jedna A s tahem 75 % a čítač ukáže jeden start.
4. Zvol **Tick 180**. Očekávej **Let A: shoda · B: změněný let** a jeden start A. A dosáhla shodného úplného letového stavu jako v přijatém letu.
5. Zvol **Načíst kopii z JSON → Tick 59 → Tick 60 → Tick 180**, tentokrát bez změny tahu B. Tester načte checkpoint a přijatý záznam z IndexedDB a převede je přes formát JSON v1. Na ticku 59 je ve světě jen B. A se objeví právě jednou na ticku 60. Na ticku 180 očekávej **Let A: shoda · B: původní let**.
6. Zvol **Reset scénáře**. Očekávej tick 0, pouze B a nula přijatých záznamů. Reset odstraní záznam tohoto běhu z oddělené databáze scénáře.

Start zde znamená vložení připravené předdefinované lodi na orbitu. Ovládání je krokové. Produkční simulační hodiny počítají pohyb. Tester porovnává stav A na ticích 60, 120 a 180 a při neshodě vypíše první kontrolní tick a rozdílné hodnoty. Kontrola běží i při přímém skoku na tick 180. Automatický test mění uložený povel tahu a ověřuje hlášení odchylky i jediný start. Přenos uživatelským souborem má samostatný scénář SAVE-002. Řešení konfliktů patří do T09.

Uživatel 29. 11. 2026 souhrnně potvrdil funkčnost doplněného scénáře.

## HIST-002 — Konflikt přehrávané mise

Dostupný lokálně v dev a sestavě Pages, režim 2D, úkol T09. Cesta je **Menu → Vývojový tester → HIST-002 → Spustit**. Izolovaný checkpoint obsahuje jen B na ticku 0 a volný navigační modul. Přijatý záznam A vyžaduje tento modul, startuje na ticku 60 s tahem 75 % a na ticku 120 má zapsaný přechod na 50 %.

1. Zvol **Tick 119**. Očekávej lodě B a A, jeden start A, tah A 75 % a modul přiřazený A.
2. Dvakrát zvol **Naplánovat impuls B na tick 120** a pak **Tick 180**. Očekávej pauzu na ticku 120 při 1×, hlášení o zásahu B, jeden impuls +10 m/s v ose X a tah A 0 %. A zůstane na stejné pozici a starý povel 50 % se neuplatní.
3. Zvol **Převzít A**. Čas zůstane na ticku 120 a řízení se přepne na A. Zvol **Nastavit tah vybrané lodi na 25 % → Tick 180**. A má tah 25 %. Pro průchod s A bez zážehu přeskoč nastavení tahu a očekávej 0 %.
4. Dvakrát zvol **Obnovit checkpoint → Tick 180**. Každá obnova vrátí B na tick 0 a uvolní modul. Na ticku 180 zůstane jen B, čítač startů A je nula a záznam A zůstane zneplatněný. Stejný výsledek ověř volbou **Načíst kopii z JSON → Tick 180**.
5. Zvol **Reset scénáře → Přidělit modul B na ticku 60 → Tick 180**. Očekávej pauzu na ticku 60, pouze B, modul přiřazený B a vysvětlení, proč A neodstartovala. **Převzít A** je nedostupné.
6. Zvol **Pokračovat s B**. Svět doběhne na tick 180 při 1×, bez A. Po **Obnovit checkpoint** nebo **Načíst kopii z JSON** očekávej volný modul a zneplatněný záznam. **Reset scénáře** obnoví výchozí platný záznam.

Zásah je naplánovaný vstup do produkčních simulačních hodin. Přesnou změnu složek rychlosti, kontinuitu polohy, duplicitní události a vlastnictví modulu při pokusu B po startu A ověřují jednotkové testy. Scénář používá krokové řízení a vlastní databázi testeru.
