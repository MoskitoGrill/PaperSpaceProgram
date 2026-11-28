import { Session } from '../session/session';
import { createFlight } from './scenario';
import { drawWorld } from '../render/world';
import { G0, remainingDv } from '../sim/flight';
export function showFlight(app: HTMLElement, back: () => void, catalog: () => void, gravity: boolean): void {
  let session: Session | undefined;
  app.innerHTML = `<header><p>Vývojový tester · 2D · dostupný scénář</p><h1>${gravity ? 'FLT-002 — Zážeh na orbitě' : 'FLT-001 — Vakuový referenční zážeh'}</h1><p>Jedna loď, 1000 kg suchá hmotnost + 1000 kg paliva, motor 20 kN, Isp 300 s. ${gravity ? 'Planeta μ=3,6e12, R=600 km; kruhový počátek ve výšce 400 km, příď prograde.' : 'Bez gravitace, počáteční klid, příď vpravo.'} Čas postupuje pouze na povel.</p></header>
  <section><h2>Postup a očekávané výsledky</h2><ol>
  <li>Spustit: čas 0, tah 0 %, palivo 1000 kg, hmotnost 2000 kg.</li>
  <li>${gravity ? 'Nastav tah 100 % a zvol +1 s. Rychlost roste, palivo a hmotnost klesají. Nastav 0 % a posuň +1 s: palivo zůstane stejné, gravitace dál mění rychlost.' : 'Nastav tah 100 %, interval 200 s a Posunout čas. Palivo 0, hmotnost 1000 kg, rychlost přibližně 2039,236 m/s; chyba proti rovnici nejvýše 0,1 %.'}</li>
  <li>Reset. Zvol Vlevo a +1 s, potom Neutrální a +1 s: rotace pokračuje. Zastavit rotaci a +1 s: orientace se nemění. Vpravo roztáčí opačně. Tah sleduje příď.</li>
  <li>Reset obnoví i řízení a interval. Návrat do menu a nové spuštění začnou od nuly.</li></ol><button id="start">Spustit</button></section>
  <section id="running" hidden><h2>Let a HUD</h2><p id="status" role="status"></p><canvas width="640" height="300" aria-label="Loď, příď a směr tahu"></canvas><p id="hud"></p><p id="reference"></p>
  <div class="actions"><label>Tah (%) <input id="throttle" type="number" min="0" max="100" value="0"></label><label>Rotační řízení <select id="steering"><option value="0">Neutrální</option><option value="1">Vlevo</option><option value="-1">Vpravo</option></select></label><button id="zero">0 % (X)</button><button id="full">100 % (Z)</button><button id="stop">Zastavit rotaci</button><label>Posuvník tahu <input id="slider" type="range" min="0" max="100" value="0"></label></div>
  <div class="actions"><button id="tick">Jeden tick</button><button id="second">+1 s</button><label>Posun v sekundách <input id="seconds" type="number" min="0.016666667" max="3600" step="any" value="1"></label><button id="advance">Posunout čas</button><button id="reset">Reset scénáře</button></div><p>Úhel: 0° vpravo, 90° nahoru. Rotační zrychlení ±30°/s². Zastavení rotace je prozatímní pomůcka bez energetiky. Interval nejvýše 3600 s; kontakt s povrchem zatím není podporován.</p><p id="error" role="alert"></p></section><div class="actions"><button id="catalog">Seznam scénářů</button><button id="back">Zpět do menu</button></div>`;
  const input = (id: string) => app.querySelector<HTMLInputElement>(`#${id}`)!;
  const render = () => {
    if (!session) return;
    const w = session.snapshot(), f = w.flight!, speed = Math.hypot(w.velocity!.x, w.velocity!.y), thrust = f.fuel > 0 ? f.maxThrust * f.throttle : 0;
    app.querySelector('#status')!.textContent = `Tick: ${w.tick} · Čas: ${w.tick / 60} s`;
    app.querySelector('#hud')!.textContent = `Rychlost: ${speed.toFixed(3)} m/s · Orientace: ${((f.angle * 180 / Math.PI + 360) % 360).toFixed(2)}° · Rotace: ${(f.angularVelocity * 180 / Math.PI).toFixed(2)}°/s · Nastavený tah: ${(f.throttle * 100).toFixed(1)} % · Skutečný tah: ${thrust.toFixed(1)} N · Palivo: ${f.fuel.toFixed(3)} kg (${(f.fuel / f.initialFuel * 100).toFixed(1)} %) · Hmotnost: ${(f.dryMass + f.fuel).toFixed(3)} kg · Zrychlení od motoru: ${(thrust / (f.dryMass + f.fuel)).toFixed(3)} m/s² · Zbývající ideální Δv: ${remainingDv(f.dryMass, f.fuel, f.isp).toFixed(3)} m/s${gravity ? ` · Výška: ${(Math.hypot(w.vessel.position.x, w.vessel.position.y) - f.radius).toFixed(1)} m` : ''}`;
    const expected = f.isp * G0 * Math.log((f.dryMass + f.initialFuel) / (f.dryMass + f.fuel));
    app.querySelector('#reference')!.textContent = gravity ? 'Změna rychlosti na orbitě zahrnuje gravitaci; raketová rovnice zde není přímou referencí rychlosti.' : `Reference Δv = Isp · g₀ · ln(m₀/m): ${expected.toFixed(6)} m/s · naměřená |v−v₀|: ${speed.toFixed(6)} m/s · relativní rozdíl: ${expected ? (Math.abs(speed - expected) / expected * 100).toFixed(6) : '0'} %. Platí pro pevný směr zážehu; po otáčení tento rozdíl není chybou integrátoru.`;
    drawWorld(app.querySelector('canvas')!, w);
  };
  const attempt = (action: () => void) => { try { action(); app.querySelector('#error')!.textContent = ''; render(); } catch (e) { app.querySelector('#error')!.textContent = (e as Error).message; } };
  const control = (stop = false) => session?.control(Number(input('throttle').value) / 100, Number(input('steering').value), stop);
  const setThrottle = (value: string) => { input('throttle').value = value; input('slider').value = value; attempt(() => control()); };
  input('throttle').onchange = () => setThrottle(input('throttle').value);
  input('slider').oninput = () => setThrottle(input('slider').value);
  input('steering').onchange = () => attempt(() => control());
  app.querySelector<HTMLButtonElement>('#start')!.onclick = () => { session = new Session(() => createFlight(gravity)); app.querySelector<HTMLElement>('#running')!.hidden = false; input('start').hidden = true; render(); };
  app.querySelector<HTMLButtonElement>('#zero')!.onclick = () => setThrottle('0');
  app.querySelector<HTMLButtonElement>('#full')!.onclick = () => setThrottle('100');
  app.querySelector<HTMLButtonElement>('#stop')!.onclick = () => attempt(() => control(true));
  const advance = (ticks: number) => attempt(() => { control(); session?.advance(ticks); });
  app.querySelector<HTMLButtonElement>('#tick')!.onclick = () => advance(1);
  app.querySelector<HTMLButtonElement>('#second')!.onclick = () => advance(60);
  app.querySelector<HTMLButtonElement>('#advance')!.onclick = () => advance(Math.round(Number(input('seconds').value) * 60));
  app.querySelector<HTMLButtonElement>('#reset')!.onclick = () => { session?.reset(); input('throttle').value = input('slider').value = input('steering').value = '0'; input('seconds').value = '1'; app.querySelector('#error')!.textContent = ''; render(); };
  app.querySelector<HTMLButtonElement>('#catalog')!.onclick = () => { session = undefined; catalog(); };
  app.querySelector<HTMLButtonElement>('#back')!.onclick = () => { session = undefined; back(); };
  app.onkeydown = e => { if (!session || (e.target as HTMLElement).matches('input, select, textarea')) return; if (e.key.toLowerCase() === 'x') setThrottle('0'); if (e.key.toLowerCase() === 'z') setThrottle('100'); };
}
