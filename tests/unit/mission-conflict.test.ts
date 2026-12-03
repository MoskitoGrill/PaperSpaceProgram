import { expect, it } from 'vitest';
import { historyVessel } from '../../src/devtools/history';
import { decodeSave, encodeSave, makeSave } from '../../src/persistence/world-save';
import { FlightClock } from '../../src/session/flight-clock';
import { MissionRun, type MissionIntervention, type RecordedMission } from '../../src/timeline/mission-run';

const checkpoint = new FlightClock(() => historyVessel('B')).checkpoint();
const record: RecordedMission = {
  launch: { ...historyVessel('A'), tick: 60 },
  commands: [
    { tick: 60, throttle: 0.75, steering: 0, vesselId: 'A' },
    { tick: 120, throttle: 0.5, steering: 0, vesselId: 'A' },
  ],
  requiredEquipment: 'module',
};
const impulse: MissionIntervention = { id: 'impulse', kind: 'impulse', tick: 120, sourceId: 'B', delta: { x: 10, y: 0 } };
const claim: MissionIntervention = { id: 'claim', kind: 'equipment', tick: 60, sourceId: 'B', equipmentId: 'module' };
const shipA = (run: MissionRun) => run.clock.snapshot().worlds.find(ship => ship.vessel.id === 'A');

it('applies one impulse before the recorded command and pauses at the exact tick', () => {
  const reference = new MissionRun(checkpoint, record);
  reference.advance(120);
  expect(shipA(reference)?.flight?.throttle).toBe(0.5);
  const run = new MissionRun(checkpoint, record);
  run.schedule(impulse);
  run.schedule(impulse);
  run.advance(180);
  expect(run.clock.snapshot()).toMatchObject({
    world: { tick: 120 }, running: false, warp: 1,
  });
  expect(run.conflict).toEqual({ tick: 120, kind: 'impulse', sourceId: 'B' });
  expect(run.launchCount).toBe(1);
  expect(shipA(run)?.velocity?.x).toBe(shipA(reference)!.velocity!.x + 10);
  expect(shipA(run)?.velocity?.y).toBe(shipA(reference)!.velocity!.y);
  expect(shipA(run)?.vessel.position).toEqual(shipA(reference)?.vessel.position);
  expect(shipA(run)?.flight?.throttle).toBe(0);
  run.schedule(impulse);
  run.advance(180);
  expect(run.clock.snapshot().world.tick).toBe(120);
  run.acknowledgeConflict();
  run.advance(180);
  expect(run.clock.snapshot().world.tick).toBe(180);
  expect(shipA(run)?.flight?.fuel).toBe(shipA(reference)?.flight?.fuel);
  expect(shipA(run)?.flight?.throttle).toBe(0);

  const saved = decodeSave(encodeSave(makeSave(checkpoint, [{ ...run.replayRecord!, id: 'A' }])));
  for (let i = 0; i < 2; i++) {
    const restored = new MissionRun(saved.checkpoint, { ...saved.missions[0]!, launch: record.launch });
    restored.advance(180);
    expect(restored.launchCount).toBe(0);
    expect(shipA(restored)).toBeUndefined();
    expect(restored.clock.equipmentOwner('module')).toBeUndefined();
  }
});

it('gives the live claim priority at launch and never assigns one module twice', () => {
  const run = new MissionRun(checkpoint, record);
  run.schedule(claim);
  run.schedule(claim);
  run.advance(180);
  expect(run.clock.snapshot()).toMatchObject({ world: { tick: 60 }, running: false, warp: 1 });
  expect(run.conflict).toEqual({ tick: 60, kind: 'equipment', sourceId: 'B' });
  expect(run.launchCount).toBe(0);
  expect(shipA(run)).toBeUndefined();
  expect(run.clock.checkpoint().equipment).toEqual([{ id: 'module', vesselId: 'B' }]);
  const save = decodeSave(encodeSave(makeSave(run.clock.checkpoint(), [])));
  expect(FlightClock.restore(save.checkpoint).equipmentOwner('module')).toBe('B');
  expect(() => encodeSave(makeSave({ ...save.checkpoint, equipment: [
    { id: 'module', vesselId: 'B' }, { id: 'module', vesselId: 'B' },
  ] }, []))).toThrow('vlastnictví zařízení');

  const laterClaim = new MissionRun(checkpoint, record);
  laterClaim.schedule({ ...claim, tick: 61 });
  laterClaim.advance(180);
  expect(laterClaim.conflict).toBeUndefined();
  expect(laterClaim.launchCount).toBe(1);
  expect(laterClaim.clock.equipmentOwner('module')).toBe('A');
});
