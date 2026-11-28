import { expect, test } from 'vitest';
import { twoShipClock } from '../../src/devtools/two-ships';

test('both ships advance on the same tick and retain independent commands', () => {
  const clock = twoShipClock([{ tick: 120, vesselId: 'B', throttle: 0, steering: 1 }]);
  const initial = clock.snapshot();
  clock.setWarp(100);
  clock.resume();
  clock.frame(0.02);
  const boundary = clock.snapshot();
  expect(boundary.worlds.map(world => world.tick)).toEqual([120, 120]);
  expect(boundary.warp).toBe(1);
  clock.control(1, 0, 'A');
  clock.frame(1);
  const { worlds: [a, b] } = clock.snapshot();
  expect(a!.tick).toBe(180);
  expect(b!.tick).toBe(180);
  expect(a!.flight!.fuel).toBeLessThan(initial.world.flight!.fuel);
  expect(b!.flight!.fuel).toBe(initial.worlds[1]!.flight!.fuel);
  expect(b!.flight!.angle).not.toBe(initial.worlds[1]!.flight!.angle);
  expect(b!.vessel.position).not.toEqual(initial.worlds[1]!.vessel.position);
  clock.reset();
  expect(clock.snapshot()).toEqual(initial);
});

test('surface safety for B commits no partial tick for A', () => {
  const clock = twoShipClock([], true);
  clock.setWarp(100);
  expect(clock.snapshot().warp).toBe(1);
  clock.resume();
  let previous = clock.snapshot();
  for (let i = 0; i < 660; i++) {
    clock.frame(1 / 60);
    const next = clock.snapshot();
    if (!next.running) {
      expect(next.reason).toBe('Možný kontakt s povrchem · loď B');
      expect(next.worlds).toEqual(previous.worlds);
      expect(next.events.at(-1)).toEqual({ kind: 'povrch', vesselId: 'B', tick: next.world.tick });
      return;
    }
    previous = next;
  }
  throw new Error('Očekávána bezpečnostní pauza.');
});
