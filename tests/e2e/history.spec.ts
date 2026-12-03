import { expect, test } from '@playwright/test';

for (const url of ['/', 'http://127.0.0.1:4173/testing/PaperSpaceProgram/']) {
  test(`HIST-001 replays the accepted mission once per restored world · ${url}`, async ({ page }) => {
    await page.goto(url);
    await page.getByRole('button', { name: 'Vývojový tester' }).click();
    await page.getByRole('button', { name: 'HIST-001' }).click();
    await page.getByRole('button', { name: 'Spustit', exact: true }).click();
    const state = page.locator('#hist-state');
    const comparison = page.locator('#hist-compare');
    await expect(state).toContainText('Tick: 0 · Lodi: B · Starty A: 0');
    await page.locator('#launch-a').click();
    await expect(state).toContainText('Tick: 60 · Lodi: B, A · Starty A: 1');
    await page.locator('#stop-a').click();
    await expect(state).toContainText('A: tah 0 %');
    await page.locator('#accept-mission').click();
    await expect(comparison).toHaveText('Přijatý záznam A: 1');

    for (const throttle of [true, false]) {
      await page.locator(throttle ? '#hist-load' : '#rewind').click();
      await expect(state).toContainText('Tick: 0 · Lodi: B · Starty A: 0');
      await expect(comparison).toHaveText('Přijatý záznam A: 1');
      if (throttle) await page.locator('#burn-b').click();
      await page.locator('#hist-59').click();
      await expect(state).toContainText('Tick: 59 · Lodi: B · Starty A: 0');
      await page.locator('#hist-60').click();
      await expect(state).toContainText('Tick: 60 · Lodi: B, A · Starty A: 1');
      await expect(state).toContainText('A: tah 75 %');
      await page.locator('#hist-180').click();
      await expect(state).toContainText('Tick: 180 · Lodi: B, A · Starty A: 1');
      await expect(comparison).toHaveText(`Let A: shoda · B: ${throttle ? 'změněný let' : 'původní let'}`);
      await expect(page.locator('#hist-difference')).toBeHidden();
    }

    await page.evaluate(() => new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('paper-space-program-tester-history', 1);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const database = open.result;
        const transaction = database.transaction('missions', 'readwrite');
        const request = transaction.objectStore('missions').openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) {
            transaction.abort();
            return;
          }
          const records = cursor.value;
          records[0].commands[0].throttle = 0.5;
          cursor.update(records);
        };
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onabort = () => { database.close(); reject(new Error('Testovací úprava záznamu selhala.')); };
      };
    }));
    await page.locator('#hist-load').click();
    await page.locator('#hist-180').click();
    await expect(comparison).toContainText('Let A: neshoda');
    await expect(page.locator('#hist-difference')).toContainText('Tick 60 · A.flight.throttle: očekáváno 0.75, zjištěno 0.5');
    await expect(state).toContainText('Tick: 180 · Lodi: B, A · Starty A: 1');
    await page.locator('#reset').click();
    await expect(state).toContainText('Tick: 0 · Lodi: B · Starty A: 0');
    await expect(comparison).toHaveText('Přijatý záznam A: 0');
  });
}
