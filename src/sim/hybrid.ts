import { TICKS_PER_SECOND, type Orbit, type WorldState } from '../domain/world';
import { flightStep, G0 } from './flight';
import { propagate } from './orbit';

export interface Coast {
  orbit: Orbit;
  tick: number;
  mean: number;
  angle: number;
}

export function startCoast(world: WorldState): Coast | undefined {
  const { flight, velocity: v } = world;
  if (!flight?.mu || !v || flight.steering || (flight.throttle > 0 && flight.fuel > 0)) return;
  const { mu, radius } = flight;
  const p = world.vessel.position;
  const r = Math.hypot(p.x, p.y);
  const speedSquared = v.x ** 2 + v.y ** 2;
  const radialProduct = p.x * v.x + p.y * v.y;
  const a = 1 / (2 / r - speedSquared / mu);
  const ex = ((speedSquared - mu / r) * p.x - radialProduct * v.x) / mu;
  const ey = ((speedSquared - mu / r) * p.y - radialProduct * v.y) / mu;
  const e = Math.hypot(ex, ey);
  if (!Number.isFinite(a) || a <= 0 || e >= 1 || a * (1 - e) <= radius + 0.001) return;
  const direction = p.x * v.y - p.y * v.x > 0 ? 1 : -1;
  const eccentric = e < 1e-13 ? 0 : Math.atan2(radialProduct / Math.sqrt(mu * a), 1 - r / a);
  const orbitalAngle = Math.atan2(p.y, p.x) -
    direction * Math.atan2(Math.sqrt(1 - e ** 2) * Math.sin(eccentric), Math.cos(eccentric) - e);
  const orbit = { mu, radius, a, e, angle: orbitalAngle, direction } satisfies Orbit;
  const mean = eccentric - e * Math.sin(eccentric);
  const recovered = propagate(orbit, 0, mean);
  if (Math.hypot(recovered.position.x - p.x, recovered.position.y - p.y) > 0.001 ||
      Math.hypot(recovered.velocity.x - v.x, recovered.velocity.y - v.y) > 0.000001) return;
  return { orbit, tick: world.tick, mean, angle: flight.angle };
}

export function coastTo(world: WorldState, coast: Coast, tick: number): WorldState {
  const flight = world.flight!;
  const elapsed = (tick - coast.tick) / TICKS_PER_SECOND;
  const { position, velocity } = propagate(coast.orbit, elapsed, coast.mean);
  return { ...world, tick, vessel: { ...world.vessel, position }, velocity,
    flight: { ...flight, angle: (coast.angle + flight.angularVelocity * elapsed) % (2 * Math.PI) } };
}

export function numericalTick(world: WorldState): { world: WorldState; burnoutAt?: number } | undefined {
  const flight = world.flight!;
  const dt = 1 / TICKS_PER_SECOND;
  if (flight.mu) {
    const p = world.vessel.position;
    const v = world.velocity!;
    const speedSquared = v.x ** 2 + v.y ** 2;
    const nearest = speedSquared
      ? Math.max(0, Math.min(dt, -(p.x * v.x + p.y * v.y) / speedSquared))
      : 0;
    const thrust = flight.fuel > 0 ? flight.maxThrust * flight.throttle : 0;
    const accelerationBound = flight.mu / flight.radius ** 2 + thrust / flight.dryMass;
    // Until first contact, this bounds deviation from the tangent segment anywhere in the tick.
    const clearance = Math.hypot(p.x + v.x * nearest, p.y + v.y * nearest) - flight.radius;
    if (clearance <= accelerationBound * dt ** 2 / 2 + 1e-6) return;
  }
  const next = flightStep(world, dt);
  const tick = world.tick + 1;
  const burnoutAt = flight.fuel > 0 && next.flight!.fuel === 0
    ? world.tick + TICKS_PER_SECOND * flight.fuel * flight.isp * G0 / (flight.throttle * flight.maxThrust)
    : undefined;
  return { world: { ...next, tick }, burnoutAt };
}
