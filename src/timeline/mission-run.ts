import type { WorldState } from '../domain/world';
import { FlightClock, type FlightCheckpoint, type FlightCommand } from '../session/flight-clock';

export interface RecordedMission {
  launch: WorldState;
  commands: FlightCommand[];
  requiredEquipment?: string;
  invalidation?: MissionConflict;
}

export type MissionConflict = {
  tick: number;
  kind: 'impulse' | 'equipment';
  sourceId: string;
};

export type MissionIntervention = { id: string; tick: number; sourceId: string } & (
  { kind: 'impulse'; delta: { x: number; y: number } } |
  { kind: 'equipment'; equipmentId: string }
);

export class MissionRun {
  readonly clock: FlightClock;
  private launchState?: WorldState;
  private commands: FlightCommand[] = [];
  private commandIndex = 0;
  private launches = 0;
  private interventions: MissionIntervention[] = [];
  private handled = new Set<string>();
  private pending?: MissionConflict;

  get conflict(): MissionConflict | undefined {
    return this.pending && { ...this.pending };
  }

  get replayRecord(): RecordedMission | undefined {
    return this.replay && structuredClone(this.replay);
  }

  get launchCount(): number {
    return this.launches;
  }

  constructor(checkpoint: FlightCheckpoint, private readonly replay?: RecordedMission) {
    this.replay = replay && structuredClone(replay);
    this.clock = FlightClock.restore(checkpoint);
    if (this.replay && !this.replay.invalidation && this.replay.launch.tick < this.clock.snapshot().world.tick) {
      throw new Error('Záznam vyžaduje checkpoint před startem mise.');
    }
    this.applyReplay();
  }

  launch(world: WorldState): void {
    if (this.replay || this.launchState) throw new Error('Tento průchod už má misi.');
    this.clock.launch(world);
    this.launches += 1;
    this.launchState = structuredClone(world);
  }

  controlMission(throttle: number, steering: -1 | 0 | 1): void {
    if (this.replay || !this.launchState) throw new Error('Misi lze zaznamenat až po startu.');
    const vesselId = this.launchState.vessel.id;
    this.clock.control(throttle, steering, vesselId);
    this.commands.push({ tick: this.clock.snapshot().world.tick, throttle, steering, vesselId });
  }

  accept(): RecordedMission {
    if (!this.launchState) throw new Error('Chybí start mise.');
    return structuredClone({ launch: this.launchState, commands: this.commands });
  }

  schedule(intervention: MissionIntervention): void {
    if (this.handled.has(intervention.id) || this.interventions.some(item => item.id === intervention.id)) return;
    if (!Number.isSafeInteger(intervention.tick) || intervention.tick <= this.clock.snapshot().world.tick) {
      throw new Error('Zásah musí být naplánovaný na budoucí tick.');
    }
    this.interventions.push(structuredClone(intervention));
    this.interventions.sort((a, b) => a.tick - b.tick);
  }

  acknowledgeConflict(): void {
    this.pending = undefined;
  }

  private invalidate(kind: MissionConflict['kind'], tick: number, sourceId: string): void {
    const conflict = { kind, tick, sourceId };
    this.replay!.invalidation = conflict;
    this.pending = conflict;
    this.clock.pause();
    this.clock.setWarp(1);
  }

  advance(target: number): void {
    if (this.pending) return;
    this.clock.resume();
    this.clock.setWarp(1);
    let state = this.clock.snapshot();
    while (state.running && state.world.tick < target) {
      const replayTick = this.replay?.invalidation ? undefined :
        this.launches ? this.replay?.commands[this.commandIndex]?.tick : this.replay?.launch.tick;
      const boundary = Math.min(target, replayTick ?? target, this.interventions[0]?.tick ?? target);
      const ticks = Math.min(boundary - state.world.tick, 60);
      if (ticks <= 0) throw new Error('Neplatné pořadí událostí mise.');
      this.clock.frame(ticks / 60);
      this.applyReplay();
      state = this.clock.snapshot();
    }
    this.clock.pause();
  }

  private applyReplay(): void {
    const tick = this.clock.snapshot().world.tick;
    while (this.interventions[0]?.tick === tick) {
      const intervention = this.interventions.shift()!;
      if (intervention.kind === 'equipment') {
        this.clock.claimEquipment(intervention.equipmentId, intervention.sourceId);
      } else if (this.replay && !this.replay.invalidation && this.launches) {
        this.clock.interruptWithImpulse(intervention.sourceId, this.replay.launch.vessel.id, intervention.delta);
        this.invalidate('impulse', tick, intervention.sourceId);
      }
      this.handled.add(intervention.id);
    }

    if (!this.replay || this.replay.invalidation) return;
    if (!this.launches && this.replay.launch.tick === tick) {
      const equipment = this.replay.requiredEquipment;
      const owner = equipment && this.clock.equipmentOwner(equipment);
      if (owner) {
        this.invalidate('equipment', tick, owner);
        return;
      }
      this.clock.launch(this.replay.launch);
      if (equipment) this.clock.claimEquipment(equipment, this.replay.launch.vessel.id);
      this.launches += 1;
    }
    while (this.launches && this.replay.commands[this.commandIndex]?.tick === tick) {
      const command = this.replay.commands[this.commandIndex++]!;
      this.clock.control(command.throttle, command.steering, this.replay.launch.vessel.id);
    }
  }
}
