import { validateSave, type WorldSave } from './world-save';

interface Revision { current: string; previous?: string }

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function complete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Zápis byl přerušen.'));
  });
}

const stores = ['worlds', 'checkpoints', 'missions'];

export class WorldStore {
  constructor(private readonly databaseName: string) {}

  private open(): Promise<IDBDatabase> {
    const request = indexedDB.open(this.databaseName, 1);
    request.onupgradeneeded = () => {
      for (const store of stores) request.result.createObjectStore(store);
    };
    return result(request);
  }

  async write(worldId: string, save: WorldSave): Promise<void> {
    const candidate = structuredClone(save);
    validateSave(candidate);
    const database = await this.open();
    try {
      const transaction = database.transaction(stores, 'readwrite', { durability: 'strict' });
      const done = complete(transaction);
      const worlds = transaction.objectStore('worlds');
      const checkpoints = transaction.objectStore('checkpoints');
      const missions = transaction.objectStore('missions');
      const lookup = worlds.get(worldId);
      lookup.onsuccess = () => {
        try {
          const old = lookup.result as Revision | undefined;
          const revision = crypto.randomUUID();
          const { missions: records, ...checkpoint } = candidate;
          checkpoints.add(checkpoint, revision);
          missions.add(records, revision);
          worlds.put({ current: revision, previous: old?.current } satisfies Revision, worldId);
          if (old?.previous) {
            checkpoints.delete(old.previous);
            missions.delete(old.previous);
          }
        } catch {
          transaction.abort();
        }
      };
      await done;
    } finally {
      database.close();
    }
  }

  async read(worldId: string, previous = false): Promise<WorldSave | undefined> {
    const database = await this.open();
    try {
      const transaction = database.transaction(stores);
      const manifest = await result<Revision | undefined>(transaction.objectStore('worlds').get(worldId));
      const revision = previous ? manifest?.previous : manifest?.current;
      if (!revision) return undefined;
      const [checkpoint, missions] = await Promise.all([
        result(transaction.objectStore('checkpoints').get(revision)),
        result(transaction.objectStore('missions').get(revision)),
      ]);
      const save: unknown = { ...checkpoint, missions };
      validateSave(save);
      return save;
    } finally {
      database.close();
    }
  }

  async remove(worldIds: string[]): Promise<void> {
    const database = await this.open();
    try {
      const transaction = database.transaction(stores, 'readwrite');
      const done = complete(transaction);
      const worlds = transaction.objectStore('worlds');
      for (const id of worldIds) {
        const lookup = worlds.get(id);
        lookup.onsuccess = () => {
          const manifest = lookup.result as Revision | undefined;
          for (const revision of [manifest?.current, manifest?.previous]) {
            if (!revision) continue;
            transaction.objectStore('checkpoints').delete(revision);
            transaction.objectStore('missions').delete(revision);
          }
          worlds.delete(id);
        };
      }
      await done;
    } finally {
      database.close();
    }
  }
}
