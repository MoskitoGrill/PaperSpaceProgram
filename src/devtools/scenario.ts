import type { WorldState } from '../domain/world';
import { propagate } from '../sim/orbit';
export function createFlight(gravity = false): WorldState {
  return { mode: '2d', tick: 0, body: { id: 'flt-body', position: { x: 0, y: 0 } }, vessel: { id: 'flt-vessel', position: { x: gravity ? 1000000 : 0, y: 0 } }, velocity: { x: 0, y: gravity ? Math.sqrt(3.6e12 / 1000000) : 0 }, flight: { dryMass: 1000, fuel: 1000, initialFuel: 1000, maxThrust: 20000, isp: 300, throttle: 0, steering: 0, angle: gravity ? Math.PI / 2 : 0, angularVelocity: 0, mu: gravity ? 3.6e12 : 0, radius: gravity ? 600000 : 0 } };
}
export function createOrb(e: number): WorldState {
  const orbit = { mu: 3.6e12, radius: 600_000, a: 1_000_000, e, angle: 0, direction: 1 as const };
  const state = propagate(orbit, 0);
  return { mode: '2d', tick: 0, orbit, body: { id: 'orb-body', position: { x: 0, y: 0 } }, vessel: { id: 'orb-vessel', position: state.position }, velocity: state.velocity };
}
export function createSys001(): WorldState {
  return { mode: '2d', tick: 0, body: { id: 'sys001-body', position: { x: 70, y: 0 } }, vessel: { id: 'sys001-vessel', position: { x: 300, y: 50 } } };
}
