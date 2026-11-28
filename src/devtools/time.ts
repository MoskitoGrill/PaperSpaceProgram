import { FlightClock, type Warp } from '../session/flight-clock';
import { drawWorld } from '../render/world';
import { createFlight } from './scenario';
import { twoShipClock } from './two-ships';

const target = 720;

export function timeClock(surface: boolean, scheduled = false) {
  return new FlightClock(() => {
    const world = createFlight(true);
    world.flight!.fuel = world.flight!.initialFuel = 2;
    if (surface) {
      world.vessel.position = { x: 605000, y: 0 };
      world.velocity = { x: -500, y: 0 };
    }
    return world;
  }, scheduled ? [{ tick: 120, throttle: 1, steering: 0 }, { tick: 180, throttle: 0, steering: 0 }] : [],
  scheduled ? target : undefined);
}

export function runComparison(fps: number, warp: Warp) {
  const clock = timeClock(false, true);
  clock.setWarp(warp);
  clock.resume();
  for (let frame = 0; frame < fps * 13; frame++) {
    clock.frame(1 / fps);
  }
  const { world, events, reason } = clock.snapshot();
  return { world, events, reason };
}

export function showTime(app: HTMLElement, back: () => void, catalog: () => void, surface: boolean, multiple = false): void {
  app.innerHTML = `<header><p>Vývojový tester · 2D · dostupný scénář</p>
    <h1>${multiple ? 'TIME-001 — Dvě lodě' : surface ? 'TIME-003 — Hranice povrchu' : 'TIME-002 — Čas a přechody letu'}</h1></header>
    <section><h2>Postup a očekávané výsledky</h2><ol>${multiple
      ? '<li>Zvol Spustit a přepni z A na B a zpět. Tick i údaje A zůstanou stejné.</li><li>Nastav A tah 100 %, vyber B a pokračuj. Po pár sekundách pozastav. Obě lodě změnily polohu, palivo kleslo pouze A.</li><li>Resetuj, zvol 100× a pokračuj. Přepnutí warp nezmění. Nastav A tah 100 % a vyber B. Warp klesne na 1× a požadavek 100× se odmítne. Reset obnoví obě lodě.</li>'
      : surface
      ? '<li>Zvol Spustit, 100× a Pokračovat. Sestup poběží při 1× a zastaví před povrchem.</li><li>Resetuj a zvol Pokračovat při 1×. Pauza nastane na stejném ticku a ze stejného důvodu.</li>'
      : '<li>Zvol Spustit a Porovnat FPS a warp. Všech devět běhů skončí na ticku 720 se stejným stavem a událostmi.</li><li>Zvol 100×, Pokračovat a ihned Tah 100 %. Warp klesne na 1×, následuje jedno dohoření a návrat do analytiky.</li><li>Resetuj a spusť při 1×. Přepni kartu a vrať se. Čas zůstane pozastavený do ručního pokračování.</li>'}
    </ol><button id="start">Spustit</button></section>
    <section id="running" hidden><p id="status" role="status"></p><canvas width="640" height="300" aria-label="Poloha lodě"></canvas>
    <p id="events"></p><div class="actions"><button id="toggle">Pokračovat</button>
    <label>Warp <select id="warp"><option value="1">1×</option><option value="10">10×</option><option value="100">100×</option></select></label>
    ${multiple ? '<label>Řízená loď <select id="ship"><option>A</option><option>B</option></select></label><label>Tah (%) <select id="throttle"><option>0</option><option>100</option></select></label><label>Rotace <select id="steering"><option value="0">Neutrální</option><option value="1">Vlevo</option><option value="-1">Vpravo</option></select></label>'
      : surface ? '' : '<button id="burn">Tah 100 %</button><button id="compare">Porovnat FPS a warp</button>'}
    <button id="reset">Reset scénáře</button></div><p id="comparison" role="status"></p></section>
    <div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;
  const find = <T extends HTMLElement>(id: string) => app.querySelector<T>(`#${id}`)!;
  const clock = multiple ? twoShipClock() : timeClock(surface);
  let selected = 'A';
  const canvas = app.querySelector('canvas')!;
  let last: number | undefined;
  let frame: number;
  let notice = '';
  const render = () => {
    const { world: first, worlds, mode, running, warp, reason, events } = clock.snapshot();
    const world = multiple ? worlds.find(item => item.vessel.id === selected)! : first;
    const p = world.vessel.position;
    find('status').textContent = `Tick: ${world.tick} · ${mode} · ${warp}× · ${running ? 'běží' : reason || notice || 'pauza'} · výška ${(Math.hypot(p.x, p.y) - world.flight!.radius).toFixed(3)} m · palivo ${world.flight!.fuel.toFixed(3)} kg`;
    if (multiple) {
      const flight = world.flight!;
      find('status').textContent += ` · loď ${selected} · poloha (${p.x.toFixed(3)}, ${p.y.toFixed(3)}) m · příď ${(flight.angle * 180 / Math.PI).toFixed(2)}°`;
      find<HTMLSelectElement>('ship').value = selected;
      find<HTMLSelectElement>('throttle').value = String(flight.throttle * 100);
      find<HTMLSelectElement>('steering').value = String(flight.steering);
    }
    find('events').textContent = events.map(event => `${event.vesselId ? `Loď ${event.vesselId} · ` : ''}${event.kind}: ${event.tick.toFixed(4)}`).join(' · ');
    find('toggle').textContent = running ? 'Pozastavit' : 'Pokračovat';
    find<HTMLButtonElement>('toggle').disabled = !!reason;
    find<HTMLSelectElement>('warp').value = String(warp);
    drawWorld(canvas, world);
  };
  const catchUp = () => {
    if (last !== undefined && clock.snapshot().running) {
      const now = performance.now();
      clock.frame(Math.max(0, now - last) / 1000);
      last = now;
    }
  };
  const animate = () => {
    if (clock.snapshot().running && !document.hidden) {
      catchUp();
      render();
      if (clock.snapshot().running) frame = requestAnimationFrame(animate);
    }
  };
  const pause = () => { cancelAnimationFrame(frame); last = undefined; clock.pause(); };
  const visibility = () => {
    if (document.hidden && clock.snapshot().running) { pause(); notice = 'Karta byla skrytá'; render(); }
  };
  document.addEventListener('visibilitychange', visibility);
  const leave = (next: () => void) => {
    pause();
    document.removeEventListener('visibilitychange', visibility);
    next();
  };
  find('start').onclick = () => { find('running').hidden = false; find('start').hidden = true; render(); };
  find('toggle').onclick = () => {
    if (clock.snapshot().running) { catchUp(); pause(); }
    else { notice = ''; last = performance.now(); clock.resume(); frame = requestAnimationFrame(animate); }
    render();
  };
  find<HTMLSelectElement>('warp').onchange = event => {
    catchUp();
    const requested = Number((event.target as HTMLSelectElement).value) as Warp;
    clock.setWarp(requested);
    notice = clock.snapshot().warp === requested ? '' : 'Numerický let omezen na 1×';
    render();
  };
  find('reset').onclick = () => { pause(); clock.reset(); selected = 'A'; notice = ''; find('comparison').textContent = ''; render(); };
  find('catalog').onclick = () => leave(catalog);
  find('back').onclick = () => leave(back);
  if (multiple) {
    const ship = find<HTMLSelectElement>('ship');
    const throttle = find<HTMLSelectElement>('throttle');
    const steering = find<HTMLSelectElement>('steering');
    ship.onchange = () => { selected = ship.value; render(); };
    const control = () => {
      catchUp();
      clock.control(Number(throttle.value) / 100, Number(steering.value) as -1 | 0 | 1, selected);
      render();
    };
    throttle.onchange = control;
    steering.onchange = control;
  } else if (!surface) {
    find('burn').onclick = () => { catchUp(); clock.control(1, 0); render(); };
    find('compare').onclick = () => {
      const reference = JSON.stringify(runComparison(60, 1));
      const rows = [30, 60, 144].map(fps => `${fps} FPS: ${([1, 10, 100] as const).map(warp =>
        `${warp}× ${JSON.stringify(runComparison(fps, warp)) === reference ? 'shoda' : 'rozdíl'}`).join(', ')}`);
      find('comparison').textContent = `Cíl: tick ${target}. ${rows.join(' · ')}`;
    };
  }
}
