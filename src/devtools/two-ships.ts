import { FlightClock, type FlightCommand } from '../session/flight-clock';
import { createFlight } from './scenario';

export function twoShipClock(commands: readonly FlightCommand[] = [], surface = false) {
  const first = () => {
    const world = createFlight(true);
    world.vessel.id = 'A';
    return world;
  };
  const second = () => {
    const world = createFlight(true);
    const radius = surface ? 605000 : 1250000;
    world.vessel = { id: 'B', position: { x: 0, y: radius } };
    world.velocity = surface ? { x: 0, y: -500 } : { x: -Math.sqrt(world.flight!.mu / radius), y: 0 };
    world.flight!.angle = Math.PI;
    return world;
  };
  return new FlightClock(first, commands, undefined, () => [second()]);
}