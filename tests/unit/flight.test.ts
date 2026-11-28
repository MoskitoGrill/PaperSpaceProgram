import { describe, it, expect } from 'vitest';
import { Session } from '../../src/session/session';
import { createFlight } from '../../src/devtools/scenario';
import { G0 } from '../../src/sim/flight';
import { propagate } from '../../src/sim/orbit';
describe('flight production simulation', () => {
  it('matches rocket equation through partial and full burns, split exhaustion and coast', () => {
    for (const throttle of [1, 0.37]) {
      const s = new Session(() => createFlight()); s.control(throttle, 0);
      s.advance(600);
      let w = s.snapshot();
      expect(w.flight!.fuel).toBeCloseTo(1000 - throttle * 20000 * 10 / (300 * G0), 8);
      expect(w.velocity!.x).toBeCloseTo(300 * G0 * Math.log(2000 / (1000 + w.flight!.fuel)), 7);
      s.advance(36000); w = s.snapshot();
      const ref = 300 * G0 * Math.log(2), error = Math.abs(w.velocity!.x - ref) / ref;
      console.log({ throttle, expected: ref, measured: w.velocity!.x, relativeError: error });
      expect(error).toBeLessThan(0.001); expect(w.flight!.fuel).toBe(0);
      const before = w.velocity!.x; s.advance(600); expect(s.snapshot().velocity!.x).toBe(before);
    }
  });
  it('preserves inertia, directs thrust, rejects invalid control and resets whole state', () => {
    const s = new Session(() => createFlight()); s.control(0, 1); s.advance(60);
    expect(s.snapshot().flight!.angle).toBeCloseTo(Math.PI / 12, 10);
    s.control(0, 0); s.advance(60); expect(s.snapshot().flight!.angle).toBeCloseTo(Math.PI / 4, 10);
    s.control(1, 0, true); s.advance(60);
    expect(s.snapshot().velocity!.x).toBeCloseTo(s.snapshot().velocity!.y, 8);
    expect(() => s.control(NaN, 0)).toThrow();
    const before = s.snapshot(); expect(() => s.advance(216001)).toThrow(); expect(s.snapshot()).toEqual(before);
    s.reset(); expect(s.snapshot()).toEqual(createFlight());
  });
  it('agrees with independent Kepler gravity reference and batches identical ticks', () => {
    const s = new Session(() => createFlight(true)); s.advance(3600);
    const ref = propagate({ mu: 3.6e12, radius: 600000, a: 1000000, e: 0, angle: 0, direction: 1 }, 60);
    expect(Math.hypot(s.snapshot().vessel.position.x - ref.position.x, s.snapshot().vessel.position.y - ref.position.y)).toBeLessThan(0.001);
    const a = new Session(() => createFlight()), b = new Session(() => createFlight()); a.control(0.6, -1); b.control(0.6, -1);
    a.advance(120); for (let i = 0; i < 120; i++) b.advance(); expect(a.snapshot()).toEqual(b.snapshot());
  });
});
