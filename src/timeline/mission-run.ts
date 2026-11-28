import type { WorldState } from '../domain/world';
import { FlightClock, type FlightCheckpoint, type FlightCommand } from '../session/flight-clock';

export interface RecordedMission {
  launch: WorldState;
  commands: FlightCommand[];
}

export class MissionRun {
  readonly clock: FlightClock;
  private launchState?: WorldState;
  private commands: FlightCommand[] = [];
  private commandIndex = 0;
  private launched = false;

  constructor(checkpoint: FlightCheckpoint, private readonly replay?: RecordedMission) {
    this.replay = replay && structuredClone(replay);
    this.clock = FlightClock.restore(checkpoint);
    if (this.replay && this.replay.launch.tick < this.clock.snapshot().world.tick) {
      throw new Error('Záznam vyžaduje checkpoint před startem mise.');
    }
    this.applyReplay();
  }

  launch(world: WorldState): void {
    if (this.replay || this.launchState) throw new Error('Tento průchod už má misi.');
    this.clock.launch(world);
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

  advance(target: number): void {
    this.clock.resume();
    this.clock.setWarp(1);
    let state = this.clock.snapshot();
    while (state.running && state.world.tick < target) {
      const boundary = this.launched ? this.replay?.commands[this.commandIndex]?.tick : this.replay?.launch.tick;
      const ticks = Math.min(target - state.world.tick, (boundary ?? target) - state.world.tick, 60);
      if (ticks <= 0) throw new Error('Neplatné pořadí událostí mise.');
      this.clock.frame(ticks / 60);
      this.applyReplay();
      state = this.clock.snapshot();
    }
    this.clock.pause();
  }

  private applyReplay(): void {
    if (!this.replay) return;
    const tick = this.clock.snapshot().world.tick;
    if (!this.launched && this.replay.launch.tick === tick) {
      this.clock.launch(this.replay.launch);
      this.launched = true;
    }
    while (this.launched && this.replay.commands[this.commandIndex]?.tick === tick) {
      const command = this.replay.commands[this.commandIndex++]!;
      this.clock.control(command.throttle, command.steering, this.replay.launch.vessel.id);
    }
  }
}
