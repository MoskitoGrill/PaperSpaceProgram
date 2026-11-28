import { test, expect } from '@playwright/test';
for (const url of ['/', 'http://127.0.0.1:4173/testing/PaperSpaceProgram/']) {
  for (const id of ['FLT-001', 'FLT-002']) test(`${id} controls ${url}`, async ({ page }, info) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(url); await page.getByRole('button', { name: 'Vývojový tester' }).click();
    await page.getByRole('button', { name: id, exact: true }).click();
    await expect(page.locator('canvas')).toBeHidden(); await expect(page.getByRole('listitem')).toHaveCount(4);
    await page.getByRole('button', { name: 'Spustit', exact: true }).click();
    await page.getByLabel('Tah (%)', { exact: true }).fill('100');
    await page.getByLabel('Posun v sekundách').fill(id === 'FLT-001' ? '200' : '1');
    await page.getByRole('button', { name: 'Posunout čas' }).click();
    await expect(page.locator('#hud')).toContainText(id === 'FLT-001' ? '2039.236 m/s' : 'Palivo: 993.202 kg');
    if (id === 'FLT-001') await expect(page.locator('#hud')).toContainText('Skutečný tah: 0.0 N');
    await page.getByRole('button', { name: 'Reset scénáře' }).click();
    await page.getByLabel('Rotační řízení').selectOption('1'); await page.getByRole('button', { name: '+1 s', exact: true }).click();
    await page.getByLabel('Rotační řízení').selectOption('0'); await page.getByRole('button', { name: '+1 s', exact: true }).click();
    await expect(page.locator('#hud')).toContainText('Orientace: ' + (id === 'FLT-001' ? '45.00' : '135.00'));
    await page.getByRole('button', { name: 'Zastavit rotaci' }).click(); await page.getByRole('button', { name: '+1 s', exact: true }).click();
    await expect(page.locator('#hud')).toContainText('Rotace: 0.00');
    await page.getByLabel('Posun v sekundách').fill('-2'); await page.getByRole('button', { name: 'Posunout čas' }).click(); await expect(page.getByRole('alert')).not.toBeEmpty();
    await page.getByRole('button', { name: 'Reset scénáře' }).click(); await expect(page.getByRole('status')).toHaveText('Tick: 0 · Čas: 0 s');
    await page.screenshot({ path: info.outputPath(`${id}.png`), fullPage: true });
    await page.getByRole('button', { name: 'Zpět do menu' }).click(); await page.getByRole('button', { name: 'Vývojový tester' }).click(); await page.getByRole('button', { name: id, exact: true }).click(); await page.getByRole('button', { name: 'Spustit', exact: true }).click();
    await expect(page.locator('#hud')).toContainText('Hmotnost: 2000.000 kg');
    expect(await page.evaluate(() => localStorage.length)).toBe(0); expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0); expect(errors).toEqual([]);
  });
}
