# ADR 0007 — Dvě lodě a společný čas

Schváleno 22. 11. 2026 pro chat 06.

Výběr lodi v testeru mění HUD, kameru a adresáta budoucích příkazů. Simulace výběr nečte. Ponechaný tah i povel rotace pokračují také po přepnutí na druhou loď.

Hodiny posouvají všechny lodě ke společnému ticku. Každá používá stávající RK4 nebo analytickou propagaci podle vlastního letového stavu. Požadavek na numeriku u kterékoli lodi omezuje svět na 1×. Vyšší warp se volí ručně, jakmile mají všechny lodě bezpečnou analytickou dráhu. Při riziku kontaktu se neuloží žádný z dílčích výsledků pokusu o společný krok.

Alternativou bylo při výběru vypnout tah či rotaci opouštěné lodi nebo přepnout její integrátor podle toho, zda ji hráč sleduje. Tím by se fyzikální výsledek stal závislým na výběru. Další možností byl jednotný numerický krok pro všechny lodě. Použití samostatné analytické dráhy zachovává stávající propagaci klidné lodi i během cizího zážehu.

Prototyp má jedno referenční těleso a dva předem připravené stroje. Setkání, kolize mezi loděmi a ukládání světa patří do navazujících etap.
