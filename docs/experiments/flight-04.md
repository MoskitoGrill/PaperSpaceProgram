# Experiment chatu 04 — vakuový zážeh

17. 11. 2026. Produkční RK4, dt=1/60 s, suchá hmotnost 1000 kg, palivo 1000 kg, tah 20000 N, Isp 300 s, g₀=9,80665 m/s², gravitace vypnutá, počáteční rychlost nulová, pevná orientace.

Reprodukce: `node .tools/package/bin/npm-cli.js test -- tests/unit/flight.test.ts --silent=false`.

Nezávislá analytická reference úplného spálení: 300·9,80665·ln(2000/1000) = 2039,2355394714561 m/s.

| Nastavení | Naměřeno m/s | Relativní chyba |
| --- | --- | --- |
| 100 % | 2039,2355394710562 | 1,96128e-13 |
| 37 % | 2039,2355394713368 | 5,85372e-14 |

Oba běhy splňují mez 0,1 %. Test kontroluje také stav po 10 s, přesnou spotřebu podle průtoku, dohoření uvnitř ticku, nulové palivo a nezměněnou rychlost po dalším volném letu. Reference rychlosti se nepočítá produkční funkcí pro HUD. Další testy: rotace/inercie/směr, reset, identické dávkování ticků a 60 s gravitačního letu proti nezávislé analytické Keplerově referenci (odchylka polohy <1 mm). Nejde o důkaz dlouhodobé numerické stability všech drah ani o měření delta-v při zatáčení.
