import { FlightClock } from '../session/flight-clock';
import { makeSave } from '../persistence/world-save';
import { WorldStore } from '../persistence/world-store';
import { MissionRun } from '../timeline/mission-run';
import { createFlight } from './scenario';

const vessel = (id: string) => {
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

export function showHistory(app: HTMLElement, back: () => void, catalog: () => void): void {
  const checkpoint = new FlightClock(() => vessel('B')).checkpoint();
  const store = new WorldStore('paper-space-program-tester-history');
  const id = crypto.randomUUID();
  let run = new MissionRun(checkpoint);
  let reference: ReturnType<typeof vessel> | undefined;
  let referenceB: ReturnType<typeof vessel> | undefined;
  let stage = 0;
  let replaying = false;

  app.innerHTML = `<header><p class="eyebrow">Vývojový tester · 2D</p><h1>HIST-001 — Dvě souběžné mise</h1></header>
    <section><h2>Postup a očekávané výsledky</h2><ol>
    <li>Spusť scénář. Na ticku 0 je ve světě pouze B.</li>
    <li>Zvol Start A na ticku 60 a Ukončit zážeh A na ticku 120. Potom dokonči let a přijmi záznam na ticku 180.</li>
    <li>Obnov checkpoint. Vrátí se tick 0 a B, přijatý záznam zůstane. Nastav tah B, pak pokračuj na tick 59 a na tick 60. A přibude právě na ticku 60.</li>
    <li>Pokračuj na tick 180. Stav A souhlasí s přijatým letem. Stav B odpovídá novému řízení a liší se od původního letu.</li>
    <li>Obnov checkpoint a zopakuj průchod. A při každém průchodu znovu přibude právě jednou.</li></ol>
    <button id="start">Spustit</button></section>
    <section id="hist-run" hidden><p id="hist-state"></p><p id="hist-compare"></p><div class="actions">
    <button id="launch-a">Start A na ticku 60</button><button id="stop-a">Ukončit zážeh A na ticku 120</button>
    <button id="accept-mission">Dokončit let a přijmout záznam</button><button id="rewind">Obnovit checkpoint</button>
    <button id="burn-b">Nastavit tah B na 40 %</button><button id="hist-59">Tick 59</button>
    <button id="hist-60">Tick 60</button><button id="hist-180">Tick 180</button><button id="reset">Reset scénáře</button>
    </div><p id="hist-status" role="status"></p></section>
    <div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;
  const button = (selector: string) => app.querySelector<HTMLButtonElement>(selector)!;

  const render = () => {
    const { world, worlds } = run.clock.snapshot();
    const a = worlds.find(ship => ship.vessel.id === 'A');
    app.querySelector('#hist-state')!.textContent = `Tick: ${world.tick} · Lodi: ${worlds.map(ship => ship.vessel.id).join(', ')} · Starty A: ${Number(!!a)} · ` +
      worlds.map(ship => `${ship.vessel.id}: tah ${ship.flight!.throttle * 100} %, palivo ${ship.flight!.fuel.toFixed(6)} kg`).join(' · ');
    app.querySelector('#hist-compare')!.textContent = replaying && world.tick === 180
      ? `Let A: ${JSON.stringify(a) === JSON.stringify(reference) ? 'shoda' : 'neshoda'} · B: ${JSON.stringify(world) === JSON.stringify(referenceB) ? 'původní let' : 'změněný let'}`
      : reference ? 'Přijatý záznam A: 1' : 'Přijatý záznam A: 0';
    button('#launch-a').disabled = stage !== 0;
    button('#stop-a').disabled = stage !== 1;
    button('#accept-mission').disabled = stage !== 2;
    button('#rewind').disabled = stage < 3;
    button('#burn-b').disabled = !replaying || world.tick >= 180;
    for (const tick of [59, 60, 180]) button(`#hist-${tick}`).disabled = !replaying || world.tick >= tick;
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
    stage = 1;
  });
  handle('#stop-a', () => {
    run.advance(120);
    run.controlMission(0, 0);
    stage = 2;
  });
  handle('#accept-mission', async () => {
    run.advance(180);
    await store.write(id, makeSave(checkpoint, [{ id: 'mission-A', ...run.accept() }]));
    const state = run.clock.snapshot();
    reference = state.worlds.find(ship => ship.vessel.id === 'A');
    referenceB = state.world;
    stage = 3;
  });
  handle('#rewind', async () => {
    const saved = await store.read(id);
    const mission = saved?.missions[0];
    if (!saved || !mission?.launch) throw new Error('Chybí přijatý záznam mise.');
    run = new MissionRun(saved.checkpoint, { launch: mission.launch, commands: mission.commands });
    replaying = true;
  });
  handle('#burn-b', () => run.clock.control(0.4, 0, 'B'));
  for (const tick of [59, 60, 180]) handle(`#hist-${tick}`, () => run.advance(tick));
  handle('#reset', async () => {
    if (stage === 3) await store.remove([id]);
    run = new MissionRun(checkpoint);
    reference = undefined;
    referenceB = undefined;
    stage = 0;
    replaying = false;
  });
}
