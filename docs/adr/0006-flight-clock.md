# ADR 0006 — Simulační čas, warp a přechody letu

Schváleno 18. 11. 2026 pro jednolodní 2D prototyp. Tick je celé číslo a numerický krok zůstává 1/60 s. Session přijímá uplynulý reálný čas a převádí jej podle aktuálního warpu. Na snímek provede nejvýše 60 numerických ticků a zbytek práce odloží. Pauza zahodí zbylý reálný rozpočet. Skrytí karty pozastaví let až do ručního pokračování.

Analytické rychlosti jsou 1×/10×/100×. Před skokem je k dispozici elipsa odvozená z okamžitého stavu s ukotvením v konkrétním ticku a fází. Periapsida musí být alespoň 1 mm nad povrchem. Změna režimu ověřuje rekonstrukci do 1 mm a 1 µm/s. Zážeh nebo řízená rotace aktivuje numeriku a vrací warp na 1×. Setrvačná rotace bez řízení může pokračovat analyticky. Bezpečný návrat k analytice vyšší rychlost sám neobnoví.

Analytický posun omezuje nejbližší naplánovaný tick příkazu. Příkazy na stejném ticku mají pořadí vstupního seznamu. Živé ovládání účinkuje na aktuální dosažené hranici ticku po zpracování dostupného času v rámci rozpočtu. Dohoření dělí krok v původním RK4 a zaznamená se v dílčím čase. Bez bezpečné elipsy se používá numerický režim nejvýše 1×.

Před numerickým krokem se kontroluje nejmenší vzdálenost podél tečné úsečky. Odchylku od úsečky do případného kontaktu omezuje horní mez gravitace na povrchu a maximální okamžité zrychlení tahu při suché hmotnosti. Při možném průniku se zachová poslední potvrzený tick a vyvolá pauza. Konzervativní mez může vyvolat pauzu i při těsném minutí povrchu. Kontaktní fyzika, atmosféra, SOI a setkání více lodí vyžadují vlastní pozdější pravidla.
