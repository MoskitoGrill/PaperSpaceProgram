import { FlightClock } from '../session/flight-clock';
import { decodeSave, encodeSave, makeSave, type WorldSave } from '../persistence/world-save';
import { WorldStore } from '../persistence/world-store';
import { MissionRun } from '../timeline/mission-run';
import { createFlight } from './scenario';

export const historyVessel = (id: string) => {
  const world = createFlight(true);
  world.vessel.id = id;
  if (id === 'B') {
    const radius = 1_250_000;
    world.vessel.position = { x: 0, y: radius };
    world.velocity = { x: -Math.sqrt(world.flight!.mu / radius), y: 0 };
    world.flight!.angle = Math.PI;
  }
  return world;
};
const vessel = historyVessel;

function differences(expected: unknown, actual: unknown, path = 'A'): string[] {
  if (expected === actual) return [];
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object') {
    const fields = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    return [...fields].flatMap(field => differences(
      (expected as Record<string, unknown>)[field],
      (actual as Record<string, unknown>)[field],
      `${path}.${field}`,
    ));
  }
  return [`${path}: očekáváno ${String(expected)}, zjištěno ${String(actual)}`];
}

export function showHistory(app: HTMLElement, back: () => void, catalog: () => void): void {
  const checkpoint = new FlightClock(() => vessel('B')).checkpoint();
  const store = new WorldStore('paper-space-program-tester-history');
  const id = crypto.randomUUID();
  let run = new MissionRun(checkpoint);
  const reference = new Map<number, ReturnType<typeof vessel>>();
  let referenceB: ReturnType<typeof vessel> | undefined;
  let mismatch = '';
  let stage = 0;
  let replaying = false;

  app.innerHTML = `<header><p class="eyebrow">Vývojový tester · 2D</p><h1>HIST-001 — Dvě souběžné mise</h1></header>
    <section><h2>Postup a očekávané výsledky</h2><ol>
    <li>Spusť scénář. Na ticku 0 je ve světě pouze B.</li>
    <li>Zvol Start A na ticku 60 a Ukončit zážeh A na ticku 120. Potom dokonči let a přijmi záznam na ticku 180.</li>
    <li>Obnov checkpoint. Vrátí se tick 0 a B, přijatý záznam zůstane. Nastav tah B, pak pokračuj na tick 59 a na tick 60. A přibude právě na ticku 60.</li>
    <li>Pokračuj na tick 180. Stav A souhlasí s přijatým letem. Stav B odpovídá novému řízení a liší se od původního letu.</li>
    <li>Zvol Načíst kopii z JSON a zopakuj průchod. Načte se uložený checkpoint i záznam A. A se objeví právě jednou a na ticku 180 očekávej shodu.</li></ol>
    <button id="start">Spustit</button></section>
    <section id="hist-run" hidden><p id="hist-state"></p><p id="hist-compare"></p><div class="actions">
    <button id="launch-a">Start A na ticku 60</button><button id="stop-a">Ukončit zážeh A na ticku 120</button>
    <button id="accept-mission">Dokončit let a přijmout záznam</button><button id="rewind">Obnovit checkpoint</button>
    <button id="hist-load">Načíst kopii z JSON</button>
    <button id="burn-b">Nastavit tah B na 40 %</button><button id="hist-59">Tick 59</button>
    <button id="hist-60">Tick 60</button><button id="hist-180">Tick 180</button><button id="reset">Reset scénáře</button>
    </div><p id="hist-difference" role="status" hidden></p><p id="hist-status" role="status"></p></section>
    <div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;
  const button = (selector: string) => app.querySelector<HTMLButtonElement>(selector)!;

  const render = () => {
    const { world, worlds } = run.clock.snapshot();
    app.querySelector('#hist-state')!.textContent = `Tick: ${world.tick} · Lodi: ${worlds.map(ship => ship.vessel.id).join(', ')} · Starty A: ${run.launchCount} · ` +
      worlds.map(ship => `${ship.vessel.id}: tah ${ship.flight!.throttle * 100} %, palivo ${ship.flight!.fuel.toFixed(6)} kg`).join(' · ');
    app.querySelector('#hist-compare')!.textContent = replaying && world.tick === 180
      ? `Let A: ${mismatch ? 'neshoda' : 'shoda'} · B: ${JSON.stringify(world) === JSON.stringify(referenceB) ? 'původní let' : 'změněný let'}`
      : stage === 3 ? 'Přijatý záznam A: 1' : 'Přijatý záznam A: 0';
    const detail = app.querySelector<HTMLElement>('#hist-difference')!;
    detail.hidden = !mismatch;
    detail.textContent = mismatch;
    button('#launch-a').disabled = stage !== 0;
    button('#stop-a').disabled = stage !== 1;
    button('#accept-mission').disabled = stage !== 2;
    button('#rewind').disabled = stage < 3;
    button('#hist-load').disabled = stage < 3;
    button('#burn-b').disabled = !replaying || world.tick >= 180;
    for (const tick of [59, 60, 180]) button(`#hist-${tick}`).disabled = !replaying || world.tick >= tick;
  };

  const shipA = () => run.clock.snapshot().worlds.find(ship => ship.vessel.id === 'A');
  const remember = (tick: number) => reference.set(tick, shipA()!);
  const restore = (saved: WorldSave | undefined) => {
    const mission = saved?.missions[0];
    if (!saved || !mission?.launch) throw new Error('Chybí přijatý záznam mise.');
    run = new MissionRun(saved.checkpoint, { launch: mission.launch, commands: mission.commands });
    mismatch = '';
    replaying = true;
  };

  const handle = (selector: string, action: () => void | Promise<void>) => {
    button(selector).onclick = async () => {
      const controls = Array.from(app.querySelectorAll<HTMLButtonElement>('button'));
      controls.forEach(control => { control.disabled = true; });
      const status = app.querySelector('#hist-status')!;
      try {
        await action();
        status.textContent = '';
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : 'Operace selhala.';
      } finally {
        controls.forEach(control => { control.disabled = false; });
        render();
      }
    };
  };

  button('#start').onclick = () => {
    app.querySelector<HTMLElement>('#hist-run')!.hidden = false;
    button('#start').hidden = true;
    render();
  };
  button('#catalog').onclick = catalog;
  button('#back').onclick = back;
  handle('#launch-a', () => {
    run.advance(60);
    run.launch({ ...vessel('A'), tick: 60 });
    run.controlMission(0.75, 0);
    remember(60);
    stage = 1;
  });
  handle('#stop-a', () => {
    run.advance(120);
    run.controlMission(0, 0);
    remember(120);
    stage = 2;
  });
  handle('#accept-mission', async () => {
    run.advance(180);
    await store.write(id, makeSave(checkpoint, [{ id: 'mission-A', ...run.accept() }]));
    const state = run.clock.snapshot();
    remember(180);
    referenceB = state.world;
    stage = 3;
  });
  handle('#rewind', async () => restore(await store.read(id)));
  handle('#hist-load', async () => {
    const saved = await store.read(id);
    if (!saved) throw new Error('Chybí uložený checkpoint.');
    restore(decodeSave(encodeSave(saved)));
  });
  handle('#burn-b', () => run.clock.control(0.4, 0, 'B'));
  for (const tick of [59, 60, 180]) handle(`#hist-${tick}`, () => {
    for (const boundary of [60, 120, 180]) {
      if (boundary > tick || boundary <= run.clock.snapshot().world.tick) continue;
      run.advance(boundary);
      if (run.clock.snapshot().world.tick !== boundary) return;
      const fields = differences(reference.get(boundary), shipA());
      if (!mismatch && fields.length) mismatch = `Tick ${boundary} · ${fields.join(' · ')}`;
    }
    if (run.clock.snapshot().world.tick < tick) run.advance(tick);
  });
  handle('#reset', async () => {
    if (stage === 3) await store.remove([id]);
    run = new MissionRun(checkpoint);
    reference.clear();
    referenceB = undefined;
    mismatch = '';
    stage = 0;
    replaying = false;
  });
}
