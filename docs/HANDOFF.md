# Předání mezi chaty

Tento soubor uchovává historii; aktuální stav je v `PROJECT_STATE.md`. Nové zápisy přidávat na konec, důležité opravy starých závěrů výslovně označit. Nezapisovat domnělé schválení ani testy, které neproběhly.

## Šablona zápisu

- Datum, ID úkolu a stav: dokončeno / částečně / blokováno.
- Dohodnutý cíl a schválená rozhodnutí (odkaz na registr).
- Skutečné změny a hlavní soubory.
- Provedené kontroly: příkaz nebo postup, výsledek; odděleně neprovedené kontroly.
- Scénáře: přidaná/změněná ID, dostupnost, kde jsou návody.
- Známé problémy, případné změny formátu dat a omezení.
- Přesný další krok a informace potřebné pro pokračování.

## 16. 11. 2026 – příprava pravidel a výtvarné návaznosti

**Stav:** dokumentační úkol dokončen; žádná herní implementace.

Uživatel upřesnil samostatné 2D a prostorové světy bez převodu save, sdílení základů i výtvarných podkladů, cílové menu s oběma režimy a soukromý tester. Vyžaduje úvodní domluvu každé etapy, přímé scénáře s kroky a předávání kontextu. Přechod vzdálené 2D planety na blízkou prostorovou maketu má být funkční již během prostorového vývoje před finální grafikou.

Přidány AGENTS.md, PROJECT_STATE, HANDOFF, TEST_SCENARIOS, VISUAL_IDENTITY a ADR 0001. Aktualizovány README, technický plán, roadmapa, registr rozhodnutí a Markdown GDD dodatkem z 16. 11. Původní výtvarná kapitola zůstala zachována, DOCX nezměněn. Konkrétní technologie se tím neschvalují.

Kontroly: obsahová kontrola proti GDD §9, kontrola existence relativních Markdown odkazů. Automatické herní testy neexistují; žádné scénáře nejsou spustitelné. Návrhy scénářů v katalogu jsou výslovně plánované.

Další krok: probrat s uživatelem souhrn výtvarné vize, potom připravit zadání jednotlivých chatů. Nezačínat nevyžádaně celý M1 ani generovat finální grafiku.

## 16. 11. 2026 – doplnění etapy editoru úhlových pohledů

**Stav:** dokumentační úkol dokončen. Uživatel požádal o samostatnou etapu těsně před finálním vzhledem: import digitální kresby tužkou/fixou a příprava několika úhlových pohledů. A01 je za D09 a před V01–V02. Kresba na 3D šabloně a snímání určených úhlů je pracovní varianta k dohodě v etapě, nikoli již vybraný algoritmus.

Aktualizovány ROADMAP, VISUAL_IDENTITY, TEST_SCENARIOS (plánovaný ANGLE-001), PROJECT_STATE, DECISIONS a GDD §17.4; přidáno ADR 0002. Starší formulace, že interní generátor je pouze neurčitá pozdější možnost, je tím upřesněna. Veřejná modderská verze zůstává odložená.

Ověření: kontrola návaznosti A01 před V01 a lokálních Markdown odkazů. Žádné herní testy, editor ani spustitelný scénář zatím neexistují. Další krok zůstává příprava zadání chatů po dokončení domluvy; nástroj se nyní neimplementuje.

## 16. 11. 2026 – chat 01: domluva první implementace

**Stav:** dokumentační úkol dokončen, herní implementace nezahájena. Uživatel přijal návrh kostry s upřesněním testeru: relevantní scénáře s názvem, popisem a kroky před spuštěním, skutečné ovládání herních funkcí; běžné menu ověřovat přímo. Přidán požadavek build ID a přehledu hotových funkcí. Primární desktop, počáteční hosting GitHub Pages. Přijat stack pro kostru, nikoli celý obsah staršího technického plánu. Viz ADR 0003.

Vznikly ADR 0003 a přesné kopírovatelné zadání CHAT_02.md s akceptací SYS-001. Sladěny README, PROJECT_STATE, DECISIONS, ROADMAP, TECHNICAL_PLAN, TEST_SCENARIOS a GDD §17.5. T01 zahrnuje minimální stav a ruční krok z T02; real-time/FPS/warp zůstávají pozdější. Veřejný produkční artefakt bez soukromého testeru. Možný budoucí trénink a vztah velikosti/hmotnosti planet pouze zaznamenány k pozdější domluvě.

Kontroly: celý GDD a relevantní dokumentace přečteny, obsahově porovnány. PowerShell kontrola relativních Markdown odkazů ve 14 souborech: OK, žádný chybějící cíl. `git --version`: 2.56.0.windows.1; `git rev-parse --is-inside-work-tree`: složka není repozitář (očekávané zjištění, nic inicializováno). Ověřeny oficiální podklady Vite/Vitest/Playwright a Vite Pages deploy; závislosti nebyly instalovány. Herní testy/build nelze spustit, hra neexistuje. SYS-001 je stále plánovaný; žádný nový dostupný scénář nevznikl.

Další krok: nový chat 02 podle CHAT_02.md, implementovat pouze domluvenou kostru. Git i GitHub uživatel má; URL cílového repozitáře zatím chybí. Při implementaci nejprve zjistit dostupné údaje, připravit lokální výsledek a Pages workflow. Přesné verze/runtime a nasazení nejsou ověřené. Žádný backend ani veřejný trénink se nyní nevytváří. Chat 03 teprve orbitální pohyb.

## 16. 11. 2026 — chat 02: lokální webová kostra a SYS-001

**Stav:** dohodnutá lokální kostra dokončena. Firefox neověřen kvůli hostitelskému prostředí; žádné vzdálené vydání.

Uživatel po předložení návrhu schválil implementaci s úpravou: 2D neaktivní bez Připravujeme, u 2D/3D štítek zůstává. Zveřejnění odložil do funkčního 2D a kompletního vzhledu. Toto novější rozhodnutí je zapsáno v DECISIONS, ADR 0003 a GDD §17.6; nahrazuje očekávání zveřejnění první kostry. Další mechaniky se neschvalují.

**Skutečné změny:** package.json/lockfile, index.html, Vite/TS strict/ESLint/Vitest/Playwright konfigurace; src/domain/world.ts (stav a tick/60), src/sim/step.ts (čistý krok), src/session/session.ts (izolace/snapshot/reset), src/render/world.ts (pouze čtení), src/main.ts a style.css (české menu, build ID/stav), src/devtools (SYS-001 factory a UI s návodem). Přidány unit a E2E testy, statický podadresářový server a kontrola obsahu dist. .gitignore a CI kontrol bez deploy; Git inicializován bez commitu/remote, existující obsah zachován. Aktualizovány README, TEST_SCENARIOS, PROJECT_STATE, HANDOFF, DECISIONS, ADR 0003, GDD, ROADMAP a TECHNICAL_PLAN. Žádná fyzika, ukládání, veřejný trénink ani finální grafika.

**Runtime a instalace:** Node 24.22.1 byl dostupný bez npm. Do ignorované .tools/package staženo npm 12.2.2. Příkazy níže byly skutečně spuštěny jako `node .tools/package/bin/npm-cli.js ...`; běžná instalace Node umožní standardní `npm ...`. Instalace závislostí nejprve selhávala na certifikátu, dokončena s NODE_USE_SYSTEM_CA=1. Vite 8.3.8, TS 6.0.3, Vitest 5.1.0, ESLint 10.15.0, typescript-eslint 8.72.2, Playwright 1.65.1; přesné verze v lockfile. Technické podklady ověřeny na oficiálních Vite/Vitest/Playwright stránkách.

**Skutečně provedené kontroly:**

- `npm run typecheck`: úspěch; zopakováno po úpravě cesty E2E screenshotu.
- `npm run lint`: úspěch; zopakováno po úpravě testu.
- `npm test`: 3/3 úspěch — tick/čas a nehybnost entit, izolace session/snapshotů/fixture a opakovaný reset, neplatný tick.
- `npm run build`: úspěch, Vite sestavil dist. `node tests/check-production.mjs`: úspěch, bez testeru/fixture/diagnostických ovládacích prvků v artefaktu.
- `npm run test:e2e -- --project=chromium`: 2/2 úspěch. První sandboxový pokus byl zastaven po zjištění blokovaných lokálních socketů, úspěšný běh mimo sandbox. Ověřen návod před spuštěním, 3 kroky = 0,05 s, shoda Canvasu, reset, nové spuštění a žádný zápis do localStorage/IndexedDB. Druhý test produkční menu a načtení assetů v /PaperSpaceProgram/ bez SPA fallbacku a bez testeru i při query/hash pokusu.
- Po Firefox pokusu opakován Chromium běh s `--output=test-results/chromium`: 2/2 úspěch. Screenshot sys001.png v příslušné test-results podsložce vizuálně prohlédnut; texty, značky a ovládání čitelné, bez překryvů. Výstupy jsou ignorované Gitem.
- `npm run test:e2e -- --project=firefox`: 2 chyby při launch před otevřením aplikace. Hostitelská validace hlásí mozglue.dll; soubor ve staženém Firefoxu existuje. Firefox není ověřen, není vydáván za funkční ani za aplikační regresi.
- `npm audit --json`: 7 moderate nálezů v dev závislostech ESLintu přes minimatch (GHSA-g3hv-75wg-m249). Vynucený návrh downgradu nebyl použit. Žádné runtime balíčky se do webu nepřidaly.
- PowerShell kontrola relativních Markdown odkazů: OK. `git diff --check`: bez výstupu, má omezenou výpověď před prvním commitem (soubory untracked).

**Scénáře:** SYS-001 dostupný pouze v dev, Menu → Vývojový tester → Spustit. Návod je v aplikaci, README a TEST_SCENARIOS. Ostatní ID zůstávají plánované. Reset vytváří nový celý svět, návrat do menu zahazuje session; žádné běžné světy ani body se nevytvářejí/přepisují.

**Omezení:** aplikace není hratelný let. Canvas používá jednoduché tvary a pevnou projekci; mobil/Safari nejsou ověřeny. CI workflow nebylo spuštěno na GitHubu; remote a deploy záměrně nejsou. Veřejná sestava je pouze lokální artefakt, nikoli vydání. Build ID před prvním commitem je 0.1.0+dev.

**Přesné pokračování:** uživatel ručně ověří SYS-001 podle kroků v README a katalogu. Pak nový chat 03: nejprve domluvit model a akceptaci kruhové/eliptické orbity, přidat ORB-001 nad produkční simulací. Nezačínat automatický čas/warp, editor nebo prostorovou fyziku. Před podporou Firefoxu dořešit místní hostitelskou validaci; před zveřejněním nové výslovné rozhodnutí v souladu s funkčním 2D a kompletním vzhledem.

## 16. 11. 2026 — veřejná testovací sestava Pages

Uživatel schválil veřejné pracovní testování a poskytl repozitář MoskitoGrill/PaperSpaceProgram. Nové rozhodnutí v DECISIONS, GDD §17.7 a ADR 0003 nahrazuje odklad zveřejnění pracovní kostry. Herní rozsah zůstává SYS-001.

Změněny vite.config.ts, package.json, src/main.ts (explicitní pages mode a veřejný štítek, oddělené dist-pages), src/devtools/tester.ts (obecný nadpis), .gitignore/ESLint (ignorovat artefakt), tests/serve-production.mjs a tests/e2e/shell.spec.ts (celý životní cyklus i na statické Pages sestavě). Workflow checks.yml po typecheck/lint/unit/obou buildech/kontrole dist/E2E v Chromiu i Firefoxu publikuje pouze dist-pages z main přes oficiální Pages actions; PR nenasazuje. Používá GITHUB_TOKEN s pages/id-token právy pouze v deploy jobu. Dokumentace README, scénáře a stav aktualizovány.

Skutečné lokální kontroly: typecheck OK, lint OK, Vitest 3/3 OK, běžný build OK, node tests/check-production.mjs OK, build:pages OK, Chromium E2E 3/3 OK. E2E testuje krok/reset/nové spuštění, čisté úložiště, nehybný Canvas, načítání Pages chunků v podadresáři a produkci bez testeru. Lokální Firefox neopakován (dřívější chyba hostitele mozglue.dll). Runtime/závislosti se neměnily. Vzdálený main před změnou 1211082, shodný s místním; žádné přepisování historie.

Stav odeslání a vzdáleného nasazení bude přidán po skutečném běhu. Ruční cesta po nasazení: https://moskitogrill.github.io/PaperSpaceProgram/ → Vývojový tester → Spustit, poté stejné kroky SYS-001 v TEST_SCENARIOS. Další funkční etapa nadále orbitální pohyb po domluvě.

**Výsledek vzdáleného nasazení:** commit 7ab95de odeslán na main. Actions run https://github.com/MoskitoGrill/PaperSpaceProgram/actions/runs/43910626545 — checks success, deploy success. Tím se vzdáleně ověřily i Chromium/Firefox E2E na Linuxu (3 testy × 2 prohlížeče). Přímý smoke test veřejného https://moskitogrill.github.io/PaperSpaceProgram/ přes Chromium: PASS, build 0.1.0+7ab95de-test, spuštění tick 0 → 3 kroky/0,05 s → reset → krok/menu/nové spuštění tick 0, žádné pageerror ani HTTP >=400. Dočasný ověřovací skript je v ignorované .tools; produkční testy jsou v tests/e2e. Lokální relativní Markdown odkazy OK a git diff --check OK. Doplnění výsledku je samostatný dokumentační commit [skip ci], ponechává ověřenou nasazenou sestavu 7ab95de beze změny.

## 16. 11. 2026 — uživatelská akceptace a uzavření chatu 02

**Stav: dokončeno.** Uživatel po nasazení a předání ručního postupu potvrdil „funguje“ a požádal o zápis výsledků před přechodem na chat 03. Zapsáno jako souhrnné ruční potvrzení veřejné verze; neodvozujeme z něj konkrétní prohlížeč ani samostatné výsledky každého kroku. Žádný nový problém nebyl nahlášen. Automatické výsledky a nasazený build 7ab95de zůstávají doložené výše.

Změny pouze v dokumentaci: PROJECT_STATE (akceptace a uzavření), HANDOFF (tento zápis), TEST_SCENARIOS (potvrzení SYS-001) a nový CHAT_03.md (kopírovatelné zadání úvodní domluvy orbitálního pohybu). Žádný herní kód, nový scénář ani změna numerických rozhodnutí. Chat 03 má nejprve domluvit metodu, ovládání a přesnost, nikoli předpokládat schválení starších návrhů.

Kontroly tohoto zápisu: existence cílových souborů, relativní Markdown odkazy a git diff --check; výsledky ověřeny před commitem. Build ani herní testy se kvůli čistě dokumentační změně neopakovaly. Dokumentace se synchronizuje commitem [skip ci], nasazená sestava se nemění.

## 16. 11. 2026 — chat 03: kruhový a eliptický pohyb

**Stav:** lokální implementace dokončena po výslovném „ok, implementuj prosím“ k návrhu. Bez commitu, push a vzdáleného nasazení; stávající veřejný web touto změnou nezměněn.

**Rozhodnutí:** ADR 0004: analytická Keplerova elipsa, planeta μ=3,6e12 / R=600 km, a=1000 km, e=0/0,3; tick/60 a ruční intervaly. Schválené přesnosti včetně fáze a periody doloženy v experiments/orbit-03.md. Žádná nová finální planeta ani tah/warp schváleny implementací.

**Soubory:** nový src/sim/orbit.ts; domain/world.ts (konfigurace a rychlost), sim/step.ts (explicitní bezpečný interval), session/session.ts (posun), render/world.ts (čtecí projekce), devtools/scenario.ts a tester.ts (izolované ORB-001/002, návod, diagnostika, reset a seznam), main.ts (aktuální stav funkcí). tests/unit/orbit.test.ts obsahuje nezávislou Newtonovu ODE+RK4, konvergenci, fázi, periodu, otočenou/zpětnou dráhu, invariants a session kontroly; tests/e2e/orbit.spec.ts plný životní cyklus v dev/Pages. check-production.mjs rozšířen o orbitální fixture identifikátory. Aktualizovány README, PROJECT_STATE, TEST_SCENARIOS, DECISIONS, GDD, ROADMAP, TECHNICAL_PLAN a toto předání. Závislosti a hosting workflow beze změny.

**Skutečně spuštěno:** typecheck OK, lint OK (zopakovány po finální úpravě); unit 9/9 OK. Nezávislá numerická reference po 100,123 periodách: maxima polohy 0,000164281 m, rychlosti 4,65613e-7 m/s, fáze 2,34686e-10 rad. Zjemnění reference ukázalo změnu ≤0,000224257 m / 5,19060e-7 m/s, pod desetinou rozpočtu. RK4 konvergence poměr 16,636. Perioda nezávislého numerického průletu: relativní rozdíl 1,45507e-12. Energie/moment ≤7,76103e-16. Všechny schválené meze splněny; podrobnosti v experimentu.

Běžný build a build:pages OK; node tests/check-production.mjs OK, tester v dist chybí. První E2E pokus uvnitř sandboxu nerozběhl servery a byl ukončen; povolený běh mimo sandbox Chromium 7/7 OK. Po vizuální kontrole screenshotu ORB-002 doplněn reset číselného vstupu na 60 a E2E kontrola návratu po přibližné periodě. Znovu typecheck/lint/build:pages OK a finální Chromium 7/7 OK (SYS-001 regrese, ORB-001/002 v dev a statické podcestě, produkce bez testeru). Screenshot čitelný, bez překryvů; finální screenshot po resetu již obnovuje i interval. Firefox lokálně neopakován kvůli dřívějšímu hostitelskému problému; aktuální orbity tam ani vzdáleným CI neověřeny. Safari/mobil neověřeny. Kontrola relativních Markdown odkazů a git diff --check provedena při uzavření.

**Ruční pokračování:** `node .tools/package/bin/npm-cli.js run dev` → adresa Vite → Vývojový tester → ORB-001 / ORB-002 → Spustit. +60 s; reset a 1655,766 s (půloběh); reset a 3311,529 s (téměř oběh); záporný interval odmítnout; reset/menu/nové spuštění od nuly. Prohlížeč může chtít desetinnou tečku. Přesný postup a očekávání v TEST_SCENARIOS. SYS-001 zůstává stejný. Ruční čas se zaokrouhluje na tick, proto návrat po zadané přibližné periodě není centimetrový test propagátoru.

**Další úkol:** uživatelská akceptace ORB-001/002, pak samostatně projednat chat 04 (tah, palivo, měnící se hmotnost, orientace, HUD). Nepředjímat integrátor s tahem, hyperboly, bezpečný warp ani editor. Případné vzdálené zveřejnění znamená push na main s existujícím CI; v tomto chatu neprovedeno.

## 17. 11. 2026 — ruční akceptace a uzavření chatu 03

**Stav: dokončeno.** Uživatel po vysvětlení změn rychlosti na elipse potvrdil, že ORB-001 i ORB-002 prošly a jsou otestované. Zapsáno jako souhrnná ruční akceptace obou scénářů; konkrétní prohlížeč, jednotlivé kroky ani nové ověření SYS-001 nebyly uvedeny. Žádný nový problém nehlásí. Automatické výsledky z implementace zůstávají doložené v předchozím zápisu.

Aktualizovány pouze PROJECT_STATE (akceptace a další krok), TEST_SCENARIOS (ruční potvrzení) a HANDOFF (tento zápis). Herní kód ani produktová rozhodnutí se nemění; žádný commit/push/nasazení neproveden. Kontrola zápisu: git diff --check; herní testy a build se pro tuto dokumentační změnu neopakují.

Při spouštění z uživatelova PowerShellu nebyl Node v PATH. V této relaci se použil Node z balíčku CodexPrimaryRuntime; konkrétní verzovaná cesta není trvalá instalační záruka. V případě opakování zjistit aktuální cestu nebo použít samostatnou instalaci Node. Tento problém nebránil následné uživatelské akceptaci scénářů.

Další samostatný chat 04: nejprve projednat tah, palivo, hmotnost, orientaci a HUD včetně metody integrace a akceptačních mezí; teprve po domluvě implementovat. Warp, editor, hyperboly ani nové nasazení tím nejsou automaticky schváleny.

## 17. 11. 2026 — chat 04: tah, orientace, palivo a HUD

**Stav:** lokálně dokončeno po uživatelově „proveď“ k předloženému návrhu. Bez commitu/push/nasazení; ruční akceptace FLT čeká.

Rozhodnutí ADR 0005: jedna souměrná tuhá loď, motor 20 kN/Isp 300 s, 1000 kg suchá + 1000 kg paliva, tah 0–100 %, setrvačná rotace ±30°/s², stop rotace jako pomůcka bez energetiky, ruční čas. Žádný warp/editor/atmosféra. Numerické letové scénáře nepřepínají během letu zpět na analytiku; ORB beze změny.

Soubory: src/domain/world.ts (letový stav), sim/flight.ts (RK4, průtok, dohoření), sim/step.ts (pevné kroky), session/session.ts (validované řízení), devtools/scenario.ts a flight.ts a tester.ts (izolované FLT-001/002), render/world.ts (příď/tah, sledování lodě), main.ts (stav funkcí). Unit flight.test.ts, E2E flight.spec.ts a check-production.mjs. Aktualizovány GDD, README, PROJECT_STATE, TEST_SCENARIOS, DECISIONS, ROADMAP, TECHNICAL_PLAN, ADR 0005, experiment flight-04 a toto předání.

Skutečné kontroly: node .tools/package/bin/npm-cli.js run typecheck a lint OK (opakováno po opravách UI); npm test 12/12 OK. Flight test samostatně --silent=false 3/3, maxima relativní chyby úplného zážehu 1,96128e-13 (100 %) / 5,85372e-14 (37 %). Reference 2039,2355394714561 m/s. Testy zahrnují částečné spalování, dohoření a let bez paliva, setrvačnost, dávkování ticků, reset a 60 s gravitace proti Keplerovi. Nezávislá reference je rovnice v testu, nikoli údaj produkčního HUD.

Běžný build + kontrola produkce bez testeru OK, build:pages OK (zopakovaný po opravě duplicit UI). Sandbox E2E nerozběhl servery a byl ukončen. První povolený Chromium běh 5/11 prošel, 6 timeoutů při úvodním načítání; opakování s --workers=1 odhalilo duplicitní ovládání rotace. Opraveny duplicity, finální npm run test:e2e -- --project=chromium --workers=1 mimo sandbox: 11/11 OK. Žádné pageerror/úložiště v nových scénářích, reset a nové spuštění ověřeny v dev i statické Pages podcestě. Screenshot FLT-002 v test-results vizuálně zkontrolován: čitelný bez překryvů. Firefox/Safari/mobil neověřeny; závislosti neměněny. git diff --check po odstranění nadbytečných koncových prázdných řádků OK.

FLT-001/002 mají v katalogu stav, izolovaný počáteční svět, cestu, číslované návody a výsledky. Při rotaci nelze velikost výsledného vektoru rychlosti zaměňovat za ideální motorové delta-v. Povrch není kontakt: chyba odmítne celý časový posun session. Stop rotace při aktivním rotačním vstupu nevypne tento vstup. Maximální ruční letový interval 3600 s chrání synchronní UI.

Další krok: uživatel ověří FLT-001/002 a sdělí případné změny ovládání. Následující etapa teprve domluví reálný čas/bezpečný warp a hybridní přechody. Žádná finální soustava, katalog dílů ani nové vzdálené vydání se tím neprohlašují.

## 17. 11. 2026 — ruční akceptace a uzavření chatu 04

**Stav: dokončeno.** Uživatel po předání potvrdil „funguje jak má“. Souhrnná ruční akceptace FLT-001/002 a dohodnutého rozsahu, bez konkrétního prohlížeče či výsledků jednotlivých kroků. Žádný nový problém nenahlášen. Dřívější automatické výsledky zůstávají doložené samostatně.

Změněny pouze PROJECT_STATE (akceptace/další krok), TEST_SCENARIOS (záznam potvrzení) a HANDOFF (tento zápis). Herní kód, schválený rozsah ani hosting se nemění. Žádný commit/push/nasazení. Kontrola: git diff --check; build a herní testy se pro čistě dokumentační zápis neopakovaly.

Další samostatný chat 05: nejprve projednat reálný simulační čas, bezpečný warp a hybridní přechody. Akceptace chatu 04 není schválením jejich konkrétního chování ani pokynem k předčasné implementaci.

## 18. 11. 2026 — chat 05: pevný čas, warp a hybridní let

Uživatel schválil předložený návrh. Implementace je lokální, ruční akceptace čeká. `src/session/flight-clock.ts` řídí rozpočet času, warp, naplánované příkazy, reset a bezpečnostní pauzu. `src/sim/hybrid.ts` přebírá stav mezi RK4 a Keplerovou elipsou a kontroluje celý numerický krok před možným kontaktem. `src/sim/orbit.ts` přijímá fázi v epoše. `src/devtools/time.ts`, tester a menu zpřístupňují izolované TIME-002/003. Starší ruční scénáře nadále používají původní session. Aktualizovány README, GDD, rozhodnutí/ADR 0006, technický plán, roadmapa, projektový stav a katalog. Bez změny závislostí, commitu, push a nasazení.

Ověřeno: typecheck, lint, Vitest 17/17, běžný a Pages build, kontrola dist bez testeru, Chromium E2E 14/14 (mimo sandbox, jeden worker). TIME-002 prošel v dev i lokální statické Pages sestavě, TIME-003 v dev s virtuálními hodinami prohlížeče. Chromium ověřil reakci na simulovanou událost skrytí karty. Ruční přepnutí fyzické karty, Firefox, Safari a mobil v této etapě nezkoušeny.

Při 30/60/144 FPS a 1×/10×/100× byl na ticku 720 stav včetně událostí shodný s referencí 60 FPS / 1×. Totéž pro nepravidelné intervaly 2/52/17 ms při 100×. Vstupy jsou aplikovány na stejných ticích a FPS je dávkování produkčních hodin. Přechod na numeriku nastal v ticku 120 a jediné dohoření v ticku přibližně 137,65197. Test předání pro přímou i zpětnou dráhu prošel mezemi 1 mm a 1 µm/s, včetně zachování setrvačného otáčení. Sestup po vyžádání 100× skončil na stejném ticku a stavu jako 1×, jednotkové kontroly pokryly i tečný dotyk a průlet uvnitř kroku.

Omezení: analytika je pro bezpečné elipsy, numerický únik zůstává nejvýše 1×. Konzervativní kontrola může zastavit při těsném minutí. Fyzická odezva kontaktu, atmosféra, SOI a další lodě jsou mimo tento prototyp. Porovnání FPS nedokládá výkon rendereru ani shodu ručního načasování ovládání. Další krok po uživatelském ověření TIME-002/003: domluva základu modulárního editoru.

## 22. 11. 2026 — místní spuštění testeru ve VS Code

Přidána výchozí úloha Ctrl+Shift+B v `.vscode/tasks.json` a Windows spouštěč `scripts/start-tester.ps1`. Spouštěč použije instalovaný Node nebo Node dodaný s Codexem a požádá Vite o otevření prohlížeče. Cestu doplněnou v README, projektovém stavu a katalogu lze použít se stávajícími scénáři. Herní kód se neměnil.

Ověřeno skutečné spuštění přes Windows PowerShell s PATH bez Node, odpověď serveru HTTP 200, načtení konfigurace úlohy a git diff --check. Při kontrole byl prohlížeč vypnut přepínačem NoOpen. Klávesová zkratka a automatické otevření prohlížeče čekají na ruční ověření ve VS Code. Herní testy se při úpravě spouštění neopakovaly.

## 22. 11. 2026 — ruční akceptace TIME-002/003

Uživatel potvrdil, že scénáře vyzkoušel a fungují. Jde o souhrnné potvrzení bez konkrétního prohlížeče a bez výsledků jednotlivých kroků. Chat 05 je uzavřený. Další etapa je domluva základu modulárního editoru.

Dotaz na klávesnici ověřen v kódu. Herní zkratky X/Z nastavují tah v FLT-001/002. Rotace, pauza a warp se obsluhují přes rozhraní. Pro tento dotaz se herní kód neměnil a herní testy se neopakovaly.

## 22. 11. 2026 — chat 06: dvě lodě a společný warp

**Stav:** lokálně dokončeno, ruční akceptace čeká. Uživatel schválil pokračující povely po změně výběru a společný warp podle všech lodí. Rozhodnutí je v ADR 0007, GDD §17.11 a registru rozhodnutí.

FlightClock posouvá lodě po společném ticku a každé ponechává její analytickou dráhu nebo numerický krok. Příkazy mohou adresovat loď podle ID. Vybranou loď drží rozhraní testeru mimo simulaci. Rizikový krok se odmítne pro všechny lodě a událost identifikuje ohroženou loď. TIME-001 má dva předem připravené stroje, návod před spuštěním a úplný reset. Katalog obsahuje číslované zkoušky přepnutí, současného pohybu, rotace a warpu.

**Ověření:** typecheck a lint prošly, Vitest 19/19, oba buildy a kontrola produkce bez testeru prošly. Chromium E2E 15/15 mimo sandbox v jednom workeru, na náhradním dev portu kvůli obsazenému 5173. TIME-001 v dev porovnal zobrazený stav obou lodí a události při stejných povelech s přepínáním a bez přepínání. Jednotkové testy ověřily společný tick, nezávislé řízení, hranici naplánovaného příkazu a odmítnutí celého kroku při riziku kontaktu B. Firefox, Safari, mobil, ruční průchod a průchod TIME-001 v lokální Pages podcestě v této etapě neproběhly.

**Omezení a pokračování:** jedno referenční těleso, detail jedné vybrané lodi, bez interakcí mezi loděmi a ukládání. Bez commitu, push a nasazení. Po ruční akceptaci TIME-001 následuje domluva základu modulárního editoru.

## 22. 11. 2026 — ruční akceptace TIME-001

Uživatel potvrdil, že TIME-001 funguje. Jde o souhrnné potvrzení jediného nového scénáře chatu 06 bez výsledků jednotlivých kroků. TIME-002/003 patří k předchozí etapě. Změna je dokumentační, herní kontroly se neopakovaly. Další samostatná etapa je domluva základu modulárního editoru.

## 22. 11. 2026 — T07: checkpoint, obnova a verzovaný přenos

Uživatel schválil předložený formát, obnovu v pauze při 1× a import jako novou kopii. Implementace je lokální. FlightClock ukládá stav obou lodí včetně analytických epoch, historii událostí a plán povelů s kurzorem. world-save.ts validuje JSON v1 a world-store.ts zapisuje v jedné transakci revizi checkpointu, samostatný katalog podkladů misí a ukazatel revize. Tester a menu přidávají SAVE-001/002. Postupy jsou v TEST_SCENARIOS, architektura v ADR 0008.

Ověřeno: typecheck a lint prošly, Vitest 19/19, běžný build i build:pages a kontrola běžného dist bez testeru prošly. Závěrečné Chromium E2E 19/19 včetně SAVE-001/002 v dev a ve statické Pages podcestě. Obnova na ticku 60 a 119 dospěla na ticku 180 ke shodnému checkpointu s referencí. Na ticku 120 se tah A vypnul a čítač přešel z 1/2 na 2/2. Import odmítl poškozený JSON, nepodporovanou verzi a neznámou loď v čekajícím povelu. Test přerušil skutečnou transakci po zápisu ukazatele při uložení i importu a potvrdil, že aktivní stav, checkpoint kopie i původní uložení jsou dál dostupné. Výchozí dev port 5173 byl obsazený. E2E prošlo mimo sandbox na náhradním portu s jedním workerem. Dočasná konfigurace byla odstraněna.

Ruční akceptace čeká. Firefox, Safari a mobil v T07 neověřeny. Tester omezuje soubor na 4 MiB a nová session má vlastní ID. Přenos mezi session je přes JSON. Bez commitu, push a nasazení. Navazuje ověření uživatelem a T08, v němž se připravený katalog začne využívat k záznamu a přehrávání mise.

## 22. 11. 2026 — ruční akceptace T07

Uživatel po předání souhrnně potvrdil funkčnost SAVE-001/002. Konkrétní prohlížeč a výsledky jednotlivých kroků neuvedl. T07 je uzavřený a navazuje samostatné projednání T08 a scénáře HIST-001. Aktualizovány projektový stav, roadmapa a předání. Herní kód se neměnil.

## 22. 11. 2026 — T08: záznam startu a souběžné přehrání

Uživatel schválil navržený rozsah HIST-001. FlightClock umožňuje vložit loď s jedinečným ID na potvrzeném ticku. MissionRun zaznamená počáteční stav A a provedené povely, při obnově přehraje start a povely přes produkční hodiny. Formát JSON v1 umí volitelně uložit stav při startu v záznamu mise. Starší podklad T07 bez stavu startu zůstává čitelný. Přijatý záznam je v odděleném katalogu IndexedDB a každá obnova vytvoří nový kurzor přehrávání.

Typecheck, lint, Vitest 19/19, oba buildy, kontrola dist bez testeru a Chromium E2E 21/21 prošly. HIST-001 prošel v dev na náhradním portu a ve statické lokální Pages sestavě. Test ověřil nepřítomnost A na ticku 59, jeden start na ticku 60, shodu úplného stavu A na ticku 180 i rozdíl v B po změně tahu. Druhý průchod obnovil stejný bod a A znovu spustil právě jednou. Reset obnovil prázdný katalog. SAVE-001/002 prošly regresí. Dočasná konfigurace E2E byla odstraněna.

Ruční akceptace čeká. Firefox, Safari, mobil a dlouhé mise se nezkoušely. Start je vložení předdefinované lodi na orbitu a scénář používá krokové řízení při 1×. Bez commitu, push a nasazení. Další etapa je projednat T09 a přesné chování při zásahu do přehrávané mise.

## 28. 11. 2026 — ruční akceptace T08

Uživatel potvrdil, že HIST-001 ručně vyzkoušel a funguje. T08 je uzavřený. V dalším chatu navazuje projednání T09 a scénáře HIST-002 pro bezpečné přerušení přehrávání při zásahu do mise A. Aktualizovány projektový stav, roadmapa, katalog scénářů a předání. Herní kód se neměnil a herní testy se neopakovaly.

## 29. 11. 2026 — HIST-001, ověření načtení a diagnostika odchylek

Po schválení návrhu přibyla v testeru volba **Načíst kopii z JSON**. Načte dřívější checkpoint i přijatou misi A z izolované IndexedDB, provede převod přes JSON v1 a vytvoří nový průchod. Referenční stav A se pro diagnostiku uchovává v otevřeném scénáři na ticích 60, 120 a 180. První neshoda ukáže tick a rozdílné hodnoty. Let počítají produkční hodiny. Čítač startů se zvyšuje po úspěšném vložení lodi.

Prošly typecheck, lint, Vitest 19/19, běžný a Pages build, kontrola produkce bez testeru a Chromium E2E 21/21. V dev i v lokální Pages sestavě E2E ověřil načtení JSON s novým řízením B, obnovu přímo z IndexedDB, A na ticku 60 právě jednou a přesnou shodu A. Poté změnil uložený povel na 50 % a ověřil diagnostiku tahu na ticku 60 i při přímém přechodu do ticku 180. E2E běžel mimo sandbox na náhradním portu 5191 kvůli obsazenému 5173.

Načtení kopie probíhá uvnitř otevřeného scénáře. Přenos souborem zůstává v SAVE-002. Firefox, Safari, mobil ani dlouhé mise nebyly v tomto doplnění ověřeny. Bez nasazení. Navazuje projednání T09 a HIST-002.

## 29. 11. 2026 — ruční akceptace doplněného HIST-001

Uživatel souhrnně potvrdil funkčnost doplněného HIST-001. Prohlížeč a výsledky jednotlivých kroků neuvedl. Aktualizovány stav projektu, katalog scénářů a předání. Herní testy se při dokumentační změně neopakovaly. Další etapa je projednání T09 a HIST-002.

## 29. 11. 2026 — HIST-002: bezpečné přerušení přehrávání

Uživatel schválil chování popsané v ADR 0009. MissionRun vyhodnocuje živou událost před přehráním stejného ticku a deduplikuje události podle ID. FlightClock potvrdí impuls, zneaktivní řízení A a vrátí svět do pauzy při 1×. Nedostupné zařízení zabrání vložení A. Vlastnictví zařízení patří do checkpointu, důvod zneplatnění do katalogu záznamů. HIST-002 ukládá zneplatnění atomicky se stejným bezpečným checkpointem v databázi testeru. Volby umožní převzít existující A, pokračovat s B a obnovit checkpoint. Návod je v TEST_SCENARIOS.

Skutečně spuštěno: typecheck a lint prošly, Vitest 21/21, běžný a Pages build i kontrola dist bez testeru prošly. Chromium E2E 23/23 v dev a lokální Pages sestavě. Pokryty oba konflikty, obě volby řízení, dva návraty, načtení JSON, reset a regrese HIST-001 a SAVE-001/002. Jednotkové testy ověřily přesnou změnu rychlosti, nulový další odběr paliva, duplicitní doručení před a po zásahu a přednost vlastnictví zařízení na ticku 60 oproti pokusu B po startu A. Porty 5173 a 5191 byly pro test obsazené. Závěrečné E2E proběhlo mimo sandbox na portu 5327.

Čeká uživatelská akceptace. Firefox, Safari a mobil neověřeny. Impuls je připravený zásah, scénář běží po krocích při 1×. Detekce skutečných setkání a průchod s třetí misí zůstávají samostatné. Bez nasazení. Po ruční akceptaci navazuje rozšířené ověření T10 pro A+B+C.
