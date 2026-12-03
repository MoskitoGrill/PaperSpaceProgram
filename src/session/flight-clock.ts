import { TICKS_PER_SECOND, type WorldState } from '../domain/world';
import { coastTo, numericalTick, startCoast, type Coast } from '../sim/hybrid';

export type Warp = 1 | 10 | 100;
export interface FlightCommand { tick: number; throttle: number; steering: -1 | 0 | 1; vesselId?: string }
export interface FlightEvent { tick: number; kind: 'numerický' | 'analytický' | 'dohoření' | 'povrch'; vesselId?: string }
interface VesselSimulation { world: WorldState; coast?: Coast }
export interface FlightCheckpoint {
  vessels: VesselSimulation[];
  commands: FlightCommand[];
  commandIndex: number;
  endTick: number;
  events: FlightEvent[];
  reason: string;
  equipment?: { id: string; vesselId: string }[];
}

export class FlightClock {
  private vessels!: VesselSimulation[];
  private credit = 0;
  private commandIndex = 0;
  private history: FlightEvent[] = [];
  private running = false;
  private warp: Warp = 1;
  private reason = '';
  private equipment: NonNullable<FlightCheckpoint['equipment']> = [];

  constructor(
    private readonly createWorld: () => WorldState,
    private readonly commands: readonly FlightCommand[] = [],
    private readonly endTick = Number.MAX_SAFE_INTEGER,
    private readonly createOtherVessels: () => WorldState[] = () => [],
    private readonly restored?: FlightCheckpoint,
  ) { this.reset(); }

  private get tick(): number { return this.vessels[0]!.world.tick; }
  private get canWarp(): boolean { return this.vessels.every(vessel => vessel.coast); }

  reset(): void {
    this.pause();
    this.warp = 1;
    this.equipment = [];
    if (this.restored) {
      const saved = structuredClone(this.restored);
      this.vessels = saved.vessels;
      this.history = saved.events;
      this.reason = saved.reason;
      this.equipment = saved.equipment ?? [];
      this.commandIndex = saved.commandIndex;
      return;
    }
    const first = this.createWorld();
    const worlds = [first, ...this.createOtherVessels()];
    if (worlds.some(world => world.tick !== first.tick || world.body.id !== first.body.id) ||
        new Set(worlds.map(world => world.vessel.id)).size !== worlds.length) {
      throw new Error('Lodě musí mít unikátní ID a sdílet těleso a čas.');
    }
    if (!Number.isSafeInteger(this.endTick) || this.endTick < first.tick ||
        this.commands.some((command, index) => !Number.isSafeInteger(command.tick) ||
          command.tick < (this.commands[index - 1]?.tick ?? first.tick))) {
      throw new Error('Neplatné pořadí simulačních ticků.');
    }
    this.vessels = worlds.map(world => ({ world, coast: startCoast(world) }));
    this.commandIndex = 0;
    this.history = [];
    this.reason = '';
    this.applyScheduled();
  }

  snapshot() {
    const worlds = this.vessels.map(vessel => structuredClone(vessel.world));
    return { world: worlds[0]!, worlds, events: structuredClone(this.history),
      mode: this.canWarp ? 'analytický' : 'numerický', running: this.running,
      warp: this.warp, reason: this.reason };
  }

  checkpoint(): FlightCheckpoint {
    return structuredClone({ vessels: this.vessels, commands: [...this.commands],
      commandIndex: this.commandIndex, endTick: this.endTick, events: this.history, reason: this.reason,
      ...(this.equipment.length ? { equipment: this.equipment } : {}) });
  }

  static restore(checkpoint: FlightCheckpoint): FlightClock {
    const saved = structuredClone(checkpoint);
    const worlds = saved.vessels.map(vessel => vessel.world);
    const clock = new FlightClock(() => structuredClone(worlds[0]!), saved.commands,
      saved.endTick, () => structuredClone(worlds.slice(1)), saved);
    return clock;
  }

  resume(): void { if (!this.reason) this.running = true; }
  pause(): void { this.running = false; this.credit = 0; }
  setWarp(warp: Warp): void { this.warp = this.canWarp ? warp : 1; }

  equipmentOwner(id: string): string | undefined {
    return this.equipment.find(item => item.id === id)?.vesselId;
  }

  claimEquipment(id: string, vesselId: string): boolean {
    if (!id || id.length > 128 || !this.vessels.some(vessel => vessel.world.vessel.id === vesselId)) {
      throw new Error('Neplatné zařízení nebo loď.');
    }
    const owner = this.equipmentOwner(id);
    if (owner !== undefined) return owner === vesselId;
    this.equipment.push({ id, vesselId });
    return true;
  }

  interruptWithImpulse(sourceId: string, vesselId: string, delta: { x: number; y: number }): void {
    const vessel = this.vessels.find(item => item.world.vessel.id === vesselId);
    if (!vessel?.world.velocity || sourceId === vesselId ||
        !this.vessels.some(item => item.world.vessel.id === sourceId)) {
      throw new Error('Impuls vyžaduje dvě různé lodě.');
    }
    const velocity = { x: vessel.world.velocity.x + delta.x, y: vessel.world.velocity.y + delta.y };
    if (!Number.isFinite(velocity.x) || !Number.isFinite(velocity.y) || (!delta.x && !delta.y)) {
      throw new Error('Neplatný impuls.');
    }
    vessel.world = { ...vessel.world, velocity };
    vessel.coast = undefined;
    this.control(0, 0, vesselId);
    this.pause();
    this.setWarp(1);
  }

  launch(world: WorldState): void {
    const first = this.vessels[0]!.world;
    const body = first.body;
    if (!world.flight || !world.velocity || world.tick !== this.tick ||
        world.body.id !== body.id || world.body.position.x !== body.position.x ||
        world.body.position.y !== body.position.y ||
        world.flight.mu !== first.flight?.mu || world.flight.radius !== first.flight.radius ||
        this.vessels.some(vessel => vessel.world.vessel.id === world.vessel.id)) {
      throw new Error('Start vyžaduje novou loď ve stejném světě a ticku.');
    }
    const launched = structuredClone(world);
    if (this.vessels.length === 1) {
      this.history = this.history.map(event => ({ ...event, vesselId: first.vessel.id }));
    }
    this.vessels.push({ world: launched, coast: startCoast(launched) });
    if (!this.canWarp) this.warp = 1;
  }

  control(throttle: number, steering: -1 | 0 | 1, vesselId = this.vessels[0]!.world.vessel.id): void {
    if (!Number.isFinite(throttle) || throttle < 0 || throttle > 1 || ![-1, 0, 1].includes(steering)) {
      throw new Error('Neplatné řízení.');
    }
    const vessel = this.vessels.find(item => item.world.vessel.id === vesselId);
    if (!vessel) throw new Error('Neznámá loď.');
    vessel.world = { ...vessel.world, flight: { ...vessel.world.flight!, throttle, steering } };
    this.updateMode(vessel);
  }

  private record(kind: FlightEvent['kind'], world: WorldState, tick = world.tick): void {
    this.history.push(this.vessels.length > 1 ? { tick, kind, vesselId: world.vessel.id } : { tick, kind });
  }

  private updateMode(vessel: VesselSimulation): void {
    const flight = vessel.world.flight!;
    const active = flight.steering || (flight.throttle > 0 && flight.fuel > 0);
    if (vessel.coast && active) {
      vessel.coast = undefined;
      this.warp = 1;
      this.record('numerický', vessel.world);
    } else if (!vessel.coast && !active) {
      vessel.coast = startCoast(vessel.world);
      if (vessel.coast) this.record('analytický', vessel.world);
    }
  }

  private applyScheduled(): void {
    while (this.commands[this.commandIndex]?.tick === this.tick) {
      const command = this.commands[this.commandIndex++]!;
      this.control(command.throttle, command.steering, command.vesselId);
    }
  }

  frame(elapsedSeconds: number): void {
    if (!this.running || !Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return;
    this.credit += elapsedSeconds * TICKS_PER_SECOND;
    let numericalBudget = 60;
    while (this.tick < this.endTick) {
      const available = Math.floor(this.credit * this.warp + 1e-8);
      if (available < 1) return;
      const rate = this.warp;
      if (this.canWarp) {
        const boundary = this.commands[this.commandIndex]?.tick ?? this.endTick;
        const ticks = Math.min(available, boundary - this.tick, this.endTick - this.tick);
        const target = this.tick + ticks;
        for (const vessel of this.vessels) vessel.world = coastTo(vessel.world, vessel.coast!, target);
        this.credit = Math.max(0, this.credit - ticks / rate);
      } else {
        if (numericalBudget-- === 0) return;
        const target = this.tick + 1;
        const steps = this.vessels.map(({ world, coast }) =>
          coast ? { world: coastTo(world, coast, target), burnoutAt: undefined } : numericalTick(world));
        const blocked = steps.indexOf(undefined);
        if (blocked !== -1) {
          const world = this.vessels[blocked]!.world;
          this.record('povrch', world);
          this.reason = this.vessels.length > 1
            ? `Možný kontakt s povrchem · loď ${world.vessel.id}`
            : 'Možný kontakt s povrchem';
          this.pause();
          return;
        }
        this.credit = Math.max(0, this.credit - 1);
        for (const [index, vessel] of this.vessels.entries()) {
          const next = steps[index]!;
          vessel.world = next.world;
          if (next.burnoutAt !== undefined) this.record('dohoření', next.world, next.burnoutAt);
          if (!vessel.coast) this.updateMode(vessel);
        }
      }
      this.applyScheduled();
    }
    this.reason = 'Cílový tick';
    this.pause();
  }
}
