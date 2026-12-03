import type { FlightCheckpoint, FlightCommand } from '../session/flight-clock';
import { coastTo } from '../sim/hybrid';
import type { WorldState } from '../domain/world';
import type { MissionConflict } from '../timeline/mission-run';

export interface MissionRecord {
  id: string;
  commands: FlightCommand[];
  launch?: WorldState;
  requiredEquipment?: string;
  invalidation?: MissionConflict;
}

export interface WorldSave {
  format: 'PaperSpaceProgram';
  version: 1;
  simulation: 1;
  mode: '2d';
  checkpoint: FlightCheckpoint;
  missions: MissionRecord[];
}

export const maxSaveBytes = 4 * 1024 * 1024;

export function makeSave(checkpoint: FlightCheckpoint, missions: MissionRecord[]): WorldSave {
  return { format: 'PaperSpaceProgram', version: 1, simulation: 1, mode: '2d', checkpoint, missions };
}

type Fields = Record<string, unknown>;
function requireValid(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const object = (value: unknown): value is Fields => !!value && typeof value === 'object' && !Array.isArray(value);
const id = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 128;
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const tick = (value: unknown): value is number => number(value) && Number.isSafeInteger(value) && value >= 0;
const vector = (value: unknown): value is { x: number; y: number } => object(value) && number(value.x) && number(value.y);
const marker = (value: unknown) => object(value) && id(value.id) && vector(value.position);
const finiteFields = (value: Fields, fields: string[]) => fields.every(key => number(value[key]));
const steering = (value: unknown) => value === -1 || value === 0 || value === 1;
const throttle = (value: unknown) => number(value) && value >= 0 && value <= 1;

function orbit(value: unknown): boolean {
  return object(value) && number(value.mu) && value.mu > 0 && number(value.radius) && value.radius > 0 &&
    number(value.a) && value.a > 0 && number(value.e) && value.e >= 0 && value.e < 1 &&
    number(value.angle) && (value.direction === 1 || value.direction === -1);
}

function validateCommands(value: unknown, vesselIds?: Set<string>): asserts value is FlightCommand[] {
  requireValid(Array.isArray(value), 'Chybí seznam povelů.');
  let previous = 0;
  for (const command of value) {
    requireValid(object(command) && tick(command.tick) && command.tick >= previous &&
      throttle(command.throttle) && steering(command.steering) &&
      (command.vesselId === undefined || (id(command.vesselId) && (!vesselIds || vesselIds.has(command.vesselId)))),
    'Neplatný čas, řízení nebo loď v povelu.');
    previous = command.tick;
  }
}

export function validateSave(value: unknown): asserts value is WorldSave {
  requireValid(object(value) && value.format === 'PaperSpaceProgram', 'Soubor nemá formát PaperSpaceProgram.');
  requireValid(value.version === 1 && value.simulation === 1 && value.mode === '2d',
    'Nepodporovaná verze formátu, simulace nebo režimu.');
  const checkpoint = value.checkpoint;
  requireValid(object(checkpoint) && Array.isArray(checkpoint.vessels) && checkpoint.vessels.length > 0 &&
    tick(checkpoint.endTick) && tick(checkpoint.commandIndex) && Array.isArray(checkpoint.events) &&
    typeof checkpoint.reason === 'string', 'Neplatná hlavička checkpointu.');

  const ids = new Set<string>();
  let first: FlightCheckpoint['vessels'][number]['world'] | undefined;
  for (const vessel of checkpoint.vessels as FlightCheckpoint['vessels']) {
    const world = vessel?.world;
    requireValid(world?.mode === '2d' && tick(world.tick) && world.tick <= checkpoint.endTick &&
      marker(world.body) && marker(world.vessel) && vector(world.velocity) &&
      (world.orbit === undefined || orbit(world.orbit)), 'Neplatný stav světa.');
    const flight = world.flight;
    requireValid(object(flight) && finiteFields(flight, ['dryMass', 'fuel', 'initialFuel', 'maxThrust',
      'isp', 'angle', 'angularVelocity', 'mu', 'radius']) && throttle(flight.throttle) && steering(flight.steering) &&
      flight.dryMass > 0 && flight.isp > 0 && flight.maxThrust >= 0 &&
      flight.fuel >= 0 && flight.fuel <= flight.initialFuel && flight.mu >= 0 &&
      (flight.mu === 0 ? flight.radius >= 0 : flight.radius > 0), 'Neplatný letový stav.');
    first ??= world;
    requireValid(!ids.has(world.vessel.id) && world.tick === first.tick && world.body.id === first.body.id &&
      world.body.position.x === first.body.position.x && world.body.position.y === first.body.position.y &&
      flight.mu === first.flight!.mu && flight.radius === first.flight!.radius, 'Nekonzistentní těleso, čas nebo ID lodí.');
    ids.add(world.vessel.id);

    const coast = vessel.coast;
    if (coast !== undefined) {
      requireValid(object(coast) && orbit(coast.orbit) && tick(coast.tick) && coast.tick <= world.tick &&
        number(coast.mean) && number(coast.angle) && coast.orbit.mu === flight.mu &&
        coast.orbit.radius === flight.radius && coast.orbit.a * (1 - coast.orbit.e) > flight.radius + 0.001 &&
        flight.steering === 0 && (flight.throttle === 0 || flight.fuel === 0), 'Neplatná analytická dráha.');
      const propagated = coastTo(world, coast, world.tick);
      requireValid(Math.hypot(propagated.vessel.position.x - world.vessel.position.x,
        propagated.vessel.position.y - world.vessel.position.y) <= 0.001 &&
        Math.hypot(propagated.velocity!.x - world.velocity.x, propagated.velocity!.y - world.velocity.y) <= 0.000001,
      'Analytická dráha neodpovídá stavu lodi.');
    }
  }

  const current = first!.tick;
  if (checkpoint.equipment !== undefined) {
    const equipmentIds = new Set<string>();
    requireValid(Array.isArray(checkpoint.equipment), 'Neplatný seznam zařízení.');
    for (const item of checkpoint.equipment) {
      requireValid(object(item) && id(item.id) && !equipmentIds.has(item.id) &&
        id(item.vesselId) && ids.has(item.vesselId), 'Neplatné nebo duplicitní vlastnictví zařízení.');
      equipmentIds.add(item.id);
    }
  }
  const cursor = checkpoint.commandIndex;
  validateCommands(checkpoint.commands, ids);
  requireValid(cursor <= checkpoint.commands.length && checkpoint.commands.every((command, index) =>
    index < cursor ? command.tick <= current : command.tick > current), 'Neplatná pozice v seznamu povelů.');
  requireValid(checkpoint.events.every(event => object(event) && number(event.tick) &&
    event.tick >= 0 && event.tick <= current && ['numerický', 'analytický', 'dohoření', 'povrch'].includes(String(event.kind)) &&
    (event.vesselId === undefined ? ids.size === 1 : id(event.vesselId) && ids.has(event.vesselId))),
  'Neplatná historie událostí.');

  requireValid(Array.isArray(value.missions), 'Chybí seznam záznamů misí.');
  const missionIds = new Set<string>();
  for (const mission of value.missions) {
    requireValid(object(mission) && id(mission.id) && !missionIds.has(mission.id), 'Neplatné nebo duplicitní ID mise.');
    missionIds.add(mission.id);
    // Mission vessels may be launched after the checkpoint.
    validateCommands(mission.commands);
    requireValid(mission.requiredEquipment === undefined ||
      (mission.launch !== undefined && id(mission.requiredEquipment)), 'Neplatný požadavek na zařízení.');
    if (mission.invalidation !== undefined) {
      const conflict = mission.invalidation;
      requireValid(object(conflict) && tick(conflict.tick) && id(conflict.sourceId) &&
        (conflict.kind === 'impulse' || (conflict.kind === 'equipment' && mission.requiredEquipment !== undefined)) &&
        object(mission.launch) && tick(mission.launch.tick) && conflict.tick >= mission.launch.tick,
      'Neplatný důvod přerušení mise.');
    }
    if (mission.launch !== undefined) {
      const launch = mission.launch as WorldState;
      validateSave(makeSave({
        vessels: [{ world: launch }], commands: [], commandIndex: 0,
        endTick: Number.MAX_SAFE_INTEGER, events: [], reason: '',
      }, []));
      requireValid(mission.commands.every(command => command.tick >= launch.tick &&
        command.vesselId === launch.vessel.id), 'Povel mise neodpovídá její lodi nebo předchází startu.');
    }
  }
}

export function decodeSave(json: string): WorldSave {
  requireValid(new TextEncoder().encode(json).length <= maxSaveBytes, 'Soubor překračuje limit 4 MiB.');
  let value: unknown;
  try { value = JSON.parse(json); } catch { throw new Error('Soubor neobsahuje platný JSON.'); }
  validateSave(value);
  return value;
}

export function encodeSave(save: WorldSave): string {
  validateSave(save);
  const json = JSON.stringify(save, null, 2);
  requireValid(new TextEncoder().encode(json).length <= maxSaveBytes, 'Export překračuje limit 4 MiB.');
  return json;
}
