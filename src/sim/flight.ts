import type { WorldState } from '../domain/world';
export const G0 = 9.80665;
export const remainingDv = (dry: number, fuel: number, isp: number): number => isp * G0 * Math.log((dry + fuel) / dry);
// RK4 integrates Cartesian motion, fuel and planar attitude together.
// Exhaustion splits a tick so the engine never burns unavailable propellant.
export function flightStep(world: WorldState, dt: number): WorldState {
  const f = world.flight!, p = world.vessel.position, v = world.velocity!;
  const flow = f.throttle * f.maxThrust / (f.isp * G0);
  const burning = flow > 0 && f.fuel > 0;
  const h = burning ? Math.min(dt, f.fuel / flow) : dt;
  const y = [p.x, p.y, v.x, v.y, f.fuel, f.angle, f.angularVelocity];
  const derivative = (s: number[]): number[] => {
    const r = Math.hypot(s[0]!, s[1]!);
    if (f.mu && r <= f.radius) throw new Error('Loď dosáhla povrchu; kontakt zatím není implementován. Resetuj scénář.');
    const gravity = f.mu ? -f.mu / r ** 3 : 0;
    const acceleration = burning ? f.throttle * f.maxThrust / (f.dryMass + Math.max(0, s[4]!)) : 0;
    return [s[2]!, s[3]!, gravity * s[0]! + acceleration * Math.cos(s[5]!), gravity * s[1]! + acceleration * Math.sin(s[5]!), burning ? -flow : 0, s[6]!, f.steering * Math.PI / 6];
  };
  const add = (k: number[], scale: number) => y.map((a, i) => a + k[i]! * scale);
  const k1 = derivative(y), k2 = derivative(add(k1, h / 2)), k3 = derivative(add(k2, h / 2)), k4 = derivative(add(k3, h));
  const z = y.map((a, i) => a + h / 6 * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
  const next: WorldState = { ...world, vessel: { ...world.vessel, position: { x: z[0]!, y: z[1]! } }, velocity: { x: z[2]!, y: z[3]! }, flight: { ...f, fuel: burning && h === f.fuel / flow ? 0 : Math.max(0, z[4]!), angle: z[5]! % (2 * Math.PI), angularVelocity: z[6]! } };
  return h < dt ? flightStep(next, dt - h) : next;
}
