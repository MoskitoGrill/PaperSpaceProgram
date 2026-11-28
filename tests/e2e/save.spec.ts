import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

async function openScenario(page: Page, id: string, url: string) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Vývojový tester' }).click();
  await page.getByRole('button', { name: id, exact: true }).click();
  await page.getByRole('button', { name: 'Spustit', exact: true }).click();
}

for (const url of ['/', 'http://127.0.0.1:4173/testing/PaperSpaceProgram/']) {
  test(`SAVE-001 resumes both ships mid-burn and before a scheduled command · ${url}`, async ({ page }) => {
    await openScenario(page, 'SAVE-001', url);
    const state = page.locator('#save-state');
    const comparison = page.locator('#save-comparison');
    for (const tick of [60, 119]) {
      await page.locator(`#tick${tick}`).click();
      await expect(page.locator('#save-vessels')).toContainText('A · Tah 75 %');
      const before = await page.locator('#save-vessels').textContent();
      await page.locator('#checkpoint').click();
      await expect(page.locator('#save-result')).toHaveText('Checkpoint uložen.');
      await page.locator('#tick180').click();
      await expect(comparison).toHaveText('Provedené povely: 2/2 · Referenční let: shoda');
      await page.locator('#restore').click();
      await expect(state).toContainText(`Tick: ${tick} · Pozastaveno · 1×`);
      await expect(page.locator('#save-vessels')).toHaveText(before!);
      await expect(comparison).toHaveText('Provedené povely: 1/2');
      if (tick === 119) {
        await page.locator('#tick120').click();
        await expect(state).toContainText('Tick: 120');
        await expect(comparison).toHaveText('Provedené povely: 2/2');
        await expect(page.locator('#save-vessels')).toContainText('A · Tah 0 %');
      }
      await page.locator('#tick180').click();
      await expect(comparison).toHaveText('Provedené povely: 2/2 · Referenční let: shoda');
      await page.locator('#reset').click();
      await expect(state).toContainText('Tick: 0');
    }
  });

  test(`SAVE-002 preserves mission records and rejects corrupt imports and aborted writes · ${url}`, async ({ page }) => {
    await openScenario(page, 'SAVE-002', url);
    const state = page.locator('#save-state');
    const status = page.locator('#save-result');
    const checkpoint = page.locator('#checkpoint');
    await page.locator('#tick60').click();
    await checkpoint.click();
    await expect(status).toHaveText('Checkpoint uložen.');
    await page.locator('#mission').click();
    await expect(state).toContainText('Záznamy misí: 1');
    await page.locator('#tick119').click();
    await page.locator('#restore').click();
    await expect(state).toContainText('Tick: 60');
    await expect(state).toContainText('Záznamy misí: 1');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#export').click();
    const download = await downloadPromise;
    const json = await readFile(await download.path(), 'utf8');
    expect(JSON.parse(json).missions).toHaveLength(1);
    const input = page.locator('#save-file');
    const importFile = async (contents: string) => {
      await input.setInputFiles({ name: 'world.json', mimeType: 'application/json', buffer: Buffer.from(contents) });
      await page.locator('#import').click();
    };

    await importFile(json);
    await expect(state).toContainText('Importovaná kopie · Záznamy misí: 1');
    await page.locator('#tick119').click();
    const before = await page.locator('#save-vessels').textContent();
    for (const [invalid, error] of [
      ['{', 'platný JSON'],
      [json.replace('"version": 1', '"version": 999'), 'Nepodporovaná verze'],
      [json.replace('"vesselId": "A"', '"vesselId": "chybí"'), 'loď v povelu'],
    ]) {
      await importFile(invalid!);
      await expect(status).toContainText(error!);
      await expect(state).toContainText('Tick: 119');
      await expect(page.locator('#save-vessels')).toHaveText(before!);
    }

    const abortNextPublish = () => page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
        const request = put.call(this, value, key);
        if (this.name === 'worlds') {
          IDBObjectStore.prototype.put = put;
          request.addEventListener('success', () => this.transaction.abort());
        }
        return request;
      };
    });
    await abortNextPublish();
    await checkpoint.click();
    await expect(status).toHaveText('Zápis byl přerušen.');
    await expect(state).toContainText('Tick: 119');
    await abortNextPublish();
    await importFile(json);
    await expect(status).toHaveText('Zápis byl přerušen.');
    await expect(state).toContainText('Tick: 119');
    await expect(page.locator('#save-vessels')).toHaveText(before!);

    await page.locator('#restore').click();
    await expect(state).toContainText('Tick: 60');
    await expect(state).toContainText('Importovaná kopie · Záznamy misí: 1');
    await page.locator('#original').click();
    await expect(state).toContainText('Tick: 60');
    await expect(state).toContainText('Původní svět · Záznamy misí: 1');
  });
}
