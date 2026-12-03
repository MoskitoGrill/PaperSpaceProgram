# ADR 0009 — Bezpečné přerušení přehrávané mise

Datum: 29. 11. 2026. Stav: schváleno uživatelem pro HIST-002.

## Rozhodnutí

Živá událost má na stejném ticku přednost před startem a řízením přehrávané mise. V prototypu může B změnit rychlost přehrávané A připraveným impulsem nebo získat jedinečné zařízení potřebné pro start A. Impuls potvrdí nový stav A, ukončí automatický tah a řízenou rotaci a pozastaví svět při 1×. Nedostupné zařízení odmítne start před vložením lodi. Hráč dostane příčinu a tick a může převzít existující A, pokračovat s B nebo obnovit checkpoint.

Události mají stabilní ID v rámci jednoho průchodu. Checkpoint obnoví vlastnictví zařízení a nový průchod začne s čistou evidencí zásahů. Zneplatnění je součástí odděleného katalogu, přežije obnovu původního checkpointu i načtení jeho JSON kopie. HIST-002 zapisuje zneplatnění a stejný bezpečný checkpoint v jedné revizi odděleného úložiště testeru. Formát JSON v1 přijímá starší záznamy bez volitelných polí.

## Alternativy a důsledky

Obnovení původního přehrávání při každém návratu by umožnilo znovu aktivovat zneplatněný záznam. Okamžitý automatický přepočet budoucích misí by vyžadoval širší model závislostí. Prototyp proto uchovává pouze důvod přerušení dotčené mise a ponechá další řízení hráči. Impuls v HIST-002 je připravený vstup. Skutečná detekce setkání a kontaktní fyzika patří do samostatných etap.
