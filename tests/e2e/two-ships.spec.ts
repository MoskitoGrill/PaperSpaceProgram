import { expect, test } from '@playwright/test';

test('TIME-001 switching leaves both ships on the same flight', async ({ page }) => {
  const start = new Date('2026-11-22T10:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto('/');
  await page.getByRole('button', { name: 'Vývojový tester' }).click();
  await page.getByRole('button', { name: 'TIME-001' }).click();
  await page.getByRole('button', { name: 'Spustit', exact: true }).click();
  const ship = page.getByLabel('Řízená loď');
  const warp = page.getByLabel('Warp');
  const status = page.locator('#status');
  const toggle = page.locator('#toggle');
  const initialA = await status.textContent();
  await ship.selectOption('B');
  const initialB = await status.textContent();
  await expect(status).toContainText('Tick: 0');
  await expect(status).toContainText('loď B');
  await ship.selectOption('A');
  await expect(status).toHaveText(initialA!);

  async function fly(switchDuringFlight: boolean) {
    await warp.selectOption('100');
    await toggle.dispatchEvent('click');
    await page.clock.runFor(100);
    if (switchDuringFlight) await ship.selectOption('B');
    await expect(warp).toHaveValue('100');
    await ship.selectOption('A');
    await page.getByLabel('Tah (%)').selectOption('100');
    await page.getByLabel('Rotace').selectOption('1');
    if (switchDuringFlight) await ship.selectOption('B');
    await expect(warp).toHaveValue('1');
    await page.clock.runFor(1000);
    await toggle.dispatchEvent('click');
    await ship.selectOption('A');
    const a = await status.textContent();
    await ship.selectOption('B');
    const b = await status.textContent();
    expect(a).toContain('palivo 993.202 kg');
    expect(b).toContain('palivo 1000.000 kg');
    expect(b).not.toContain(initialB!.split('poloha ')[1]);
    return [a, b, await page.locator('#events').textContent()];
  }

  const reference = await fly(false);
  await page.getByRole('button', { name: 'Reset scénáře' }).click();
  await expect(status).toHaveText(initialA!);
  expect(await fly(true)).toEqual(reference);
});
