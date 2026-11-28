import { FlightClock } from '../session/flight-clock';
import { decodeSave, encodeSave, makeSave, maxSaveBytes, type MissionRecord } from '../persistence/world-save';
import { WorldStore } from '../persistence/world-store';
import { twoShipClock } from './two-ships';

const commands = [
  { tick: 0, throttle: 0.75, steering: 0, vesselId: 'A' },
  { tick: 120, throttle: 0, steering: 0, vesselId: 'A' },
] as const;

function advance(clock: FlightClock, target: number): void {
  clock.resume();
  while (clock.snapshot().world.tick < target && clock.snapshot().running) {
    const remaining = target - clock.snapshot().world.tick;
    clock.frame(Math.min(remaining, 60) / 60);
  }
  clock.pause();
}

export function showSave(app: HTMLElement, back: () => void, catalog: () => void, transfer: boolean): void {
  const id = transfer ? 'SAVE-002' : 'SAVE-001';
  const store = new WorldStore('paper-space-program-tester-saves');
  const reference = twoShipClock(commands);
  advance(reference, 180);
  let clock = twoShipClock(commands);
  let missions: MissionRecord[] = [];
  let original = crypto.randomUUID();
  let worldId = original;
  const storedWorlds = new Set<string>();

  app.innerHTML = `<header><p class="eyebrow">Vývojový tester · 2D</p><h1>${id} — ${transfer ? 'Export a bezpečný import' : 'Obnova letu'}</h1></header>
    <section><h2>Postup a očekávané výsledky</h2><ol>${transfer ? `
      <li>Spusť scénář, přejdi na tick 60, ulož checkpoint a přidej testovací záznam mise.</li>
      <li>Přejdi na tick 119 a obnov checkpoint. Tick se vrátí na 60 a záznam mise zůstane.</li>
      <li>Exportuj JSON, potom jej vyber a importuj. Zobrazí se kopie na ticku 60 s jedním záznamem mise.</li>
      <li>V kopii přejdi na tick 119. Zkus import poškozeného JSON a souboru s verzí 999. Oba pokusy selžou a zůstane tick 119.</li>
      <li>Obnov checkpoint kopie a pak načti původní uložení. Obě načtení ukážou tick 60. Obě uložení mají jeden záznam mise.</li>` : `
      <li>Spusť scénář a zvol Tick 60. Loď A má 75 % tahu. Ulož checkpoint.</li>
      <li>Pokračuj na tick 180. Stav musí souhlasit s referenčním letem. Obnov checkpoint a znovu pokračuj na tick 180. Výsledek musí být stejný.</li>
      <li>Resetuj, zvol Tick 119 a ulož checkpoint. Pokračuj na tick 180, obnov checkpoint, zvol Tick 120 a poté pokračuj na 180. Na ticku 120 se vypne tah a čítač přejde z 1/2 na 2/2. Výsledek opět souhlasí.</li>`}
    </ol><button id="start">Spustit</button></section>
    <section id="running" hidden><h2>Stav světa</h2><p id="save-state"></p><pre id="save-vessels"></pre><p id="save-comparison"></p>
    <div class="actions"><button id="tick60">Tick 60</button><button id="tick119">Tick 119</button>
    <button id="tick120">Tick 120</button>
    <button id="tick180">Pokračovat na tick 180</button><button id="checkpoint">Uložit checkpoint</button>
    <button id="restore">Obnovit checkpoint</button><button id="reset">Reset scénáře</button></div>
    ${transfer ? `<div class="actions"><button id="mission">Přidat testovací záznam mise</button>
    <button id="export">Exportovat JSON</button><label>Soubor světa <input id="save-file" type="file" accept=".json,application/json"></label>
    <button id="import">Importovat jako kopii</button><button id="original">Načíst původní uložení</button></div>` : ''}
    <p id="save-result" role="status"></p></section>
    <div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;

  const button = (selector: string) => app.querySelector<HTMLButtonElement>(selector)!;
  const status = app.querySelector('#save-result')!;
  const running = app.querySelector<HTMLElement>('#running')!;
  const render = () => {
    const state = clock.snapshot();
    const tick = state.world.tick;
    app.querySelector('#save-state')!.textContent =
      `Tick: ${tick} · Pozastaveno · ${state.warp}× · ${worldId === original ? 'Původní svět' : 'Importovaná kopie'} · Záznamy misí: ${missions.length}`;
    app.querySelector('#save-vessels')!.textContent = state.worlds.map(world => {
      const { position } = world.vessel;
      const velocity = world.velocity!;
      return `${world.vessel.id} · Tah ${world.flight!.throttle * 100} % · Palivo ${world.flight!.fuel.toFixed(6)} kg\n` +
        `Poloha ${position.x.toFixed(6)}, ${position.y.toFixed(6)} m · Rychlost ${velocity.x.toFixed(6)}, ${velocity.y.toFixed(6)} m/s`;
    }).join('\n');
    const applied = clock.checkpoint().commandIndex;
    const match = JSON.stringify(clock.checkpoint()) === JSON.stringify(reference.checkpoint());
    app.querySelector('#save-comparison')!.textContent = `Provedené povely: ${applied}/2` +
      (tick === 180 ? ` · Referenční let: ${match ? 'shoda' : 'neshoda'}` : '');
    button('#tick60').disabled = tick >= 60;
    button('#tick119').disabled = tick >= 119;
    button('#tick120').disabled = tick >= 120;
    button('#tick180').disabled = tick >= 180;
  };

  const handle = (selector: string, action: () => string | Promise<string>) => {
    button(selector).onclick = async () => {
      const controls = Array.from(app.querySelectorAll<HTMLButtonElement>('button'));
      controls.forEach(control => { control.disabled = true; });
      try { status.textContent = await action(); }
      catch (error) { status.textContent = error instanceof Error ? error.message : 'Operace selhala.'; }
      finally {
        controls.forEach(control => { control.disabled = false; });
        render();
      }
    };
  };

  button('#start').onclick = () => { running.hidden = false; button('#start').hidden = true; render(); };
  button('#catalog').onclick = catalog;
  button('#back').onclick = back;
  for (const target of [60, 119, 120, 180]) handle(`#tick${target}`, () => { advance(clock, target); return ''; });
  handle('#reset', async () => {
    if (storedWorlds.size) await store.remove([...storedWorlds]);
    storedWorlds.clear();
    clock = twoShipClock(commands);
    missions = [];
    original = crypto.randomUUID();
    worldId = original;
    const file = app.querySelector<HTMLInputElement>('#save-file');
    if (file) file.value = '';
    return 'Výchozí stav scénáře obnoven.';
  });
  handle('#checkpoint', async () => {
    await store.write(worldId, makeSave(clock.checkpoint(), missions));
    storedWorlds.add(worldId);
    return 'Checkpoint uložen.';
  });
  handle('#restore', async () => {
    const saved = await store.read(worldId);
    if (!saved) throw new Error('Tento svět zatím nemá checkpoint.');
    clock = FlightClock.restore(saved.checkpoint);
    missions = saved.missions;
    return 'Checkpoint obnoven.';
  });

  if (transfer) {
    handle('#mission', async () => {
      const recorded = [{ id: 'mission-A', commands: [{ tick: 300, throttle: 0.5, steering: 0, vesselId: 'budoucí-loď' }] }] satisfies MissionRecord[];
      const saved = await store.read(worldId);
      if (!saved) throw new Error('Nejprve ulož checkpoint.');
      await store.write(worldId, makeSave(saved.checkpoint, recorded));
      missions = recorded;
      return 'Podklad mise uložen odděleně od checkpointu.';
    });
    handle('#export', () => {
      const json = encodeSave(makeSave(clock.checkpoint(), missions));
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      link.download = 'paper-space-program-v1.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      return 'Export připraven.';
    });
    handle('#import', async () => {
      const file = app.querySelector<HTMLInputElement>('#save-file')!.files?.[0];
      if (!file) throw new Error('Vyber soubor světa.');
      if (file.size > maxSaveBytes) throw new Error('Soubor překračuje limit 4 MiB.');
      const candidate = decodeSave(await file.text());
      const restored = FlightClock.restore(candidate.checkpoint);
      const copy = crypto.randomUUID();
      await store.write(copy, candidate);
      storedWorlds.add(copy);
      clock = restored;
      missions = candidate.missions;
      worldId = copy;
      return 'Importováno jako kopie.';
    });
    handle('#original', async () => {
      const saved = await store.read(original);
      if (!saved) throw new Error('Původní svět zatím nemá checkpoint.');
      clock = FlightClock.restore(saved.checkpoint);
      missions = saved.missions;
      worldId = original;
      return 'Původní uložení načteno.';
    });
  }
}
