import { decodeSave, encodeSave, makeSave, type WorldSave } from '../persistence/world-save';
import { WorldStore } from '../persistence/world-store';
import { FlightClock } from '../session/flight-clock';
import { MissionRun } from '../timeline/mission-run';
import { historyVessel } from './history';

const equipmentId = 'Navigační modul';

export function showHistoryConflict(app: HTMLElement, back: () => void, catalog: () => void): void {
  const checkpoint = new FlightClock(() => historyVessel('B')).checkpoint();
  const original = new MissionRun(checkpoint);
  original.advance(60);
  original.launch({ ...historyVessel('A'), tick: 60 });
  original.controlMission(0.75, 0);
  original.advance(120);
  original.controlMission(0.5, 0);
  original.advance(180);
  const initial = makeSave(checkpoint, [{ ...original.accept(), id: 'mission-A', requiredEquipment: equipmentId }]);
  const store = new WorldStore('paper-space-program-tester-history-conflict');
  const id = crypto.randomUUID();
  let run: MissionRun;
  let active = 'B';
  let persisted = false;
  let impulseQueued = false;

  app.innerHTML = `<header><p class="eyebrow">Vývojový tester · 2D</p><h1>HIST-002 — Konflikt přehrávané mise</h1></header>
    <section><h2>Postup a očekávané výsledky</h2><ol>
    <li>Spusť scénář a zvol Tick 119. A odstartuje jednou a má tah 75 %.</li>
    <li>Dvakrát zvol Naplánovat impuls B na tick 120 a pak Tick 180. Svět se zastaví na ticku 120 po jediném impulsu +10 m/s v ose X. Tah A klesne na 0 %.</li>
    <li>Převezmi A a posuň čas na tick 180. Starý povel tahu se neprovede. Dvakrát obnov checkpoint a po každé obnově pokračuj na tick 180. A už neodstartuje.</li>
    <li>Resetuj scénář. Zvol Přidělit modul B na ticku 60 a Tick 180. Na ticku 60 zůstane jen B s modulem a hra ohlásí odmítnutý start A.</li>
    <li>Obnov checkpoint nebo načti kopii z JSON. Modul je volný, zneplatněná A se už nespustí.</li></ol>
    <button id="start">Spustit</button></section>
    <section id="conflict-run" hidden><p id="conflict-state"></p><p id="conflict-record"></p>
    <p id="conflict-reason" role="status"></p><p id="conflict-error" role="alert"></p>
    <div class="actions">
    <button id="hist-module">Přidělit modul B na ticku 60</button>
    <button id="hist-119">Tick 119</button><button id="hist-impulse">Naplánovat impuls B na tick 120</button>
    <button id="hist-end">Tick 180</button><button id="take-a">Převzít A</button>
    <button id="keep-b">Pokračovat s B</button><button id="manual-burn">Nastavit tah vybrané lodi na 25 %</button>
    <button id="rewind">Obnovit checkpoint</button><button id="hist-load">Načíst kopii z JSON</button>
    <button id="reset">Reset scénáře</button></div></section>
    <div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;
  const button = (selector: string) => app.querySelector<HTMLButtonElement>(selector)!;

  const restore = (save: WorldSave) => {
    const mission = save.missions[0]!;
    if (!mission.launch) throw new Error('Chybí start mise A.');
    run = new MissionRun(save.checkpoint, { ...mission, launch: mission.launch });
    active = 'B';
    impulseQueued = false;
    persisted = !!mission.invalidation;
  };

  const saveConflict = async () => {
    const record = run.replayRecord!;
    if (!record.invalidation || persisted) return;
    await store.write(id, makeSave(checkpoint, [{ ...record, id: 'mission-A' }]));
    persisted = true;
  };

  const render = () => {
    if (!run) return;
    const { world, worlds, warp } = run.clock.snapshot();
    const a = worlds.find(ship => ship.vessel.id === 'A');
    const { conflict, replayRecord } = run;
    app.querySelector('#conflict-state')!.textContent =
      `Tick: ${world.tick} · Lodi: ${worlds.map(ship => ship.vessel.id).join(', ')} · Starty A: ${run.launchCount} · Řízení: ${active} · ${warp}× · Modul: ${run.clock.equipmentOwner(equipmentId) ?? 'volný'}` +
      (a ? ` · Tah A: ${a.flight!.throttle * 100} % · Rychlost A v ose X: ${a.velocity!.x.toFixed(6)} m/s` : '');
    app.querySelector('#conflict-record')!.textContent = replayRecord?.invalidation
      ? 'Záznam A je zneplatněný.' : impulseQueued ? 'Impuls B naplánovaný na tick 120.' : 'Záznam A je připravený k přehrání.';
    app.querySelector('#conflict-reason')!.textContent = !conflict ? '' : conflict.kind === 'impulse'
      ? `Pauza na ticku ${conflict.tick}. Loď ${conflict.sourceId} změnila rychlost A.`
      : `Pauza na ticku ${conflict.tick}. A nemůže odstartovat. Navigační modul používá ${conflict.sourceId}.`;
    button('#hist-module').disabled = world.tick >= 60 || !!replayRecord?.invalidation;
    button('#hist-119').disabled = world.tick >= 119 || !!conflict;
    button('#hist-impulse').disabled = world.tick !== 119 || !a || !!replayRecord?.invalidation;
    button('#hist-end').disabled = world.tick >= 180 || !!conflict;
    button('#take-a').disabled = !conflict || !a;
    button('#keep-b').disabled = !conflict;
    button('#manual-burn').disabled = !!conflict;
  };

  const handle = (selector: string, action: () => void | Promise<void>) => {
    button(selector).onclick = async () => {
      const controls = Array.from(app.querySelectorAll<HTMLButtonElement>('button'));
      const disabled = controls.map(control => control.disabled);
      controls.forEach(control => { control.disabled = true; });
      const error = app.querySelector('#conflict-error')!;
      try {
        await action();
        error.textContent = '';
      } catch (failure) {
        error.textContent = failure instanceof Error ? failure.message : 'Operace selhala.';
      } finally {
        controls.forEach((control, index) => { control.disabled = disabled[index]!; });
        render();
      }
    };
  };

  const reset = async () => {
    await store.write(id, initial);
    restore(initial);
  };
  const reload = async (json: boolean) => {
    await saveConflict();
    const saved = await store.read(id);
    if (!saved) throw new Error('Chybí uložený checkpoint.');
    restore(json ? decodeSave(encodeSave(saved)) : saved);
  };
  const advance = (tick: number) => async () => {
    run.advance(tick);
    await saveConflict();
  };
  handle('#start', async () => {
    await reset();
    button('#start').hidden = true;
    app.querySelector<HTMLElement>('#conflict-run')!.hidden = false;
  });
  handle('#reset', reset);
  handle('#rewind', () => reload(false));
  handle('#hist-load', () => reload(true));
  handle('#hist-119', advance(119));
  handle('#hist-end', advance(180));
  handle('#hist-module', () => run.schedule({ id: 'module-B', tick: 60, kind: 'equipment', sourceId: 'B', equipmentId }));
  handle('#hist-impulse', () => {
    run.schedule({ id: 'impulse-B-A', tick: 120, kind: 'impulse', sourceId: 'B', delta: { x: 10, y: 0 } });
    impulseQueued = true;
  });
  handle('#take-a', async () => {
    await saveConflict();
    active = 'A';
    run.acknowledgeConflict();
  });
  handle('#keep-b', async () => {
    await saveConflict();
    active = 'B';
    run.acknowledgeConflict();
    run.advance(180);
  });
  handle('#manual-burn', () => run.clock.control(0.25, 0, active));
  button('#catalog').onclick = catalog;
  button('#back').onclick = back;
}
