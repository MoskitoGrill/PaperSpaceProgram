import type { WorldState } from '../domain/world';
import { step } from '../sim/step';
export class Session {
  private world: WorldState;
  constructor(private readonly createWorld: () => WorldState) { this.world = createWorld(); }
  snapshot(): WorldState { return structuredClone(this.world); }
  control(throttle: number, steering: number, stop = false): void {
    if (!Number.isFinite(throttle) || throttle < 0 || throttle > 1 || ![-1, 0, 1].includes(steering)) throw new Error('Neplatné řízení.');
    if (this.world.flight) this.world = { ...this.world, flight: { ...this.world.flight, throttle, steering, angularVelocity: stop ? 0 : this.world.flight.angularVelocity } };
  }
  advance(ticks = 1): void { this.world = step(this.world, ticks); }
  reset(): void { this.world = this.createWorld(); }
}
