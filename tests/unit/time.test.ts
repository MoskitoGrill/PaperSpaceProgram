import { expect, test } from 'vitest';
import { createFlight } from '../../src/devtools/scenario';
import { runComparison, timeClock } from '../../src/devtools/time';
import { coastTo, numericalTick, startCoast } from '../../src/sim/hybrid';
import { FlightClock } from '../../src/session/flight-clock';

test('fixed target and scheduled commands agree across FPS and warp', () => {
  const reference = runComparison(60, 1);
  expect(reference.world.tick).toBe(720);
  expect(reference.events.map(event => event.kind)).toEqual(['numerický', 'dohoření', 'analytický']);
  expect(reference.events[0]!.tick).toBe(120);
  expect(reference.events[1]!.tick).toBeCloseTo(137.65197, 5);
  for (const fps of [30, 60, 144]) {
    for (const warp of [1, 10, 100] as const) expect(runComparison(fps, warp)).toEqual(reference);
  }
  const clock = timeClock(false, true);
  clock.setWarp(100);
  clock.resume();
  for (let frame = 0; clock.snapshot().running && frame < 1000; frame++) {
    clock.frame([0.002, 0.052, 0.017][frame % 3]!);
  }
  const { world, events, reason } = clock.snapshot();
  expect({ world, events, reason }).toEqual(reference);
});

test('mode handoffs preserve position and velocity with spin, including retrograde coast', () => {
  const clock = timeClock(false);
  clock.setWarp(100);
  clock.resume();
  clock.frame(0.1);
  const before = clock.snapshot().world;
  clock.control(1, 0);
  expect(clock.snapshot()).toMatchObject({ warp: 1, mode: 'numerický' });
  expect(clock.snapshot().world.vessel.position).toEqual(before.vessel.position);
  expect(clock.snapshot().world.velocity).toEqual(before.velocity);
  clock.frame(0.2);
  clock.control(0, 1);
  clock.frame(0.2);
  clock.control(0, 0);
  const world = clock.snapshot().world;
  expect(clock.snapshot().mode).toBe('analytický');
  for (const direction of [1, -1]) {
    const input = { ...world, velocity: { x: world.velocity!.x * direction, y: world.velocity!.y * direction } };
    const coast = startCoast(input)!;
    const result = coastTo(input, coast, input.tick);
    const p = input.vessel.position;
    expect(Math.hypot(result.vessel.position.x - p.x, result.vessel.position.y - p.y)).toBeLessThan(0.001);
    expect(Math.hypot(result.velocity!.x - input.velocity.x, result.velocity!.y - input.velocity.y)).toBeLessThan(1e-6);
    const later = coastTo(input, coast, input.tick + 60);
    expect(later.flight!.angle).toBeCloseTo(input.flight!.angle + input.flight!.angularVelocity, 14);
  }
});

test('unsafe surface interval stops on the same safe tick and reset clears the pause', () => {
  const run = (warp: 1 | 100) => {
    const clock = timeClock(true);
    clock.setWarp(warp);
    clock.resume();
    for (let frame = 0; clock.snapshot().running && frame < 1200; frame++) clock.frame(1 / 60);
    const state = clock.snapshot();
    expect(state.reason).toBe('Možný kontakt s povrchem');
    expect(state.world.tick).toBeGreaterThan(0);
    expect(Math.hypot(state.world.vessel.position.x, state.world.vessel.position.y)).toBeGreaterThan(600000);
    expect(clock.snapshot().warp).toBe(1);
    clock.reset();
    expect(clock.snapshot()).toMatchObject({ world: { tick: 0 }, events: [], running: false, reason: '' });
    return state;
  };
  expect(run(100)).toEqual(run(1));
});

test('surface guard catches grazing and crossing between sample endpoints', () => {
  for (const x of [600000, 599999]) {
    const input = createFlight(true);
    input.vessel.position = { x, y: -3000 };
    input.velocity = { x: 0, y: 600000 };
    expect(Math.hypot(x, -3000)).toBeGreaterThan(600000);
    expect(Math.hypot(x, 7000)).toBeGreaterThan(600000);
    expect(numericalTick(input)).toBeUndefined();
  }
});

test('paused walls do not advance time and long frames bound numerical work', () => {
  const clock = new FlightClock(() => createFlight());
  clock.resume();
  clock.frame(10);
  expect(clock.snapshot().world.tick).toBe(60);
  clock.pause();
  clock.frame(60);
  clock.resume();
  clock.frame(1 / 60);
  expect(clock.snapshot().world.tick).toBe(61);
});
