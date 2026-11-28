# ADR 0005 — tah a orientace předdefinované lodi

Datum: 17. 11. 2026. Stav: schváleno uživatelem („proveď“ po předložení chování a ovládání).

Jedna tuhá souměrná loď, osový motor 20 kN, Isp 300 s, suchá hmotnost 1000 kg a palivo 1000 kg. Tah 0–100 %, spotřeba T/(Isp·g₀), g₀=9,80665 m/s², hmotnost suchá+palivo. Řízení ±30°/s², setrvačná rotace, explicitní zastavení rotace bez energetiky. Parametry jsou testovací, nikoli finální katalog. Symetrická nádrž nepřesouvá těžiště.

RK4 v SI při 60 krocích/s, rozdělení kroku při dohoření. Nové letové scénáře používají numeriku i při vypnutém motoru; ORB-001/002 zachovávají analytiku. Alternativa hybridního přepínání odložena do další etapy. Ruční tick/+1 s/interval (nejvýše 3600 s), žádný automatický běh ani warp. X/Z nastaví nulový/plný tah mimo textová pole. Řízení rotace je trvalá volba Vlevo/Neutrální/Vpravo. Stop rotace nevypíná zvolený rotační vstup.

FLT-001: vakuum bez gravitace a počáteční rychlosti; pevný směr. Relativní chyba delta-v proti Isp·g₀·ln(m₀/m) ≤0,1 %, žádné záporné palivo. FLT-002: stejná loď na kruhové orbitě známé referenční planety; gravitační příspěvek nelze zaměňovat za motorové delta-v. Numerický klidný úsek ověřen proti Keplerově referenci. Kamera sleduje loď; není to nová orbitální mapa. Povrch není implementován, zasažení povrchu odmítne celý posun session s hláškou.

Důsledky: žádný editor, staging, atmosféra, SAS/RCS systém, energetika, ukládání ani hyperbolický analytický propagátor. Oba izolované scénáře mají reset a návody před spuštěním. Viz TEST_SCENARIOS a experiments/flight-04.md.
