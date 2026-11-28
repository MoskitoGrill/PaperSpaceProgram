import { expect, test } from '@playwright/test';

for (const url of ['/', 'http://127.0.0.1:4173/testing/PaperSpaceProgram/']) {
  test(`TIME-002 comparison, burn and visibility ${url}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.getByRole('button', { name: 'Vývojový tester' }).click();
    await page.getByRole('button', { name: 'TIME-002' }).click();
    await page.getByRole('button', { name: 'Spustit', exact: true }).click();
    await page.getByRole('button', { name: 'Porovnat FPS a warp' }).click();
    await expect(page.locator('#comparison')).toContainText(
      'Cíl: tick 720. 30 FPS: 1× shoda, 10× shoda, 100× shoda · 60 FPS: 1× shoda, 10× shoda, 100× shoda · 144 FPS: 1× shoda, 10× shoda, 100× shoda',
    );
    await page.getByLabel('Warp').selectOption('100');
    await page.getByRole('button', { name: 'Pokračovat' }).click();
    await page.getByRole('button', { name: 'Tah 100 %' }).click();
    await expect(page.getByLabel('Warp')).toHaveValue('1');
    await expect(page.locator('#events')).toHaveText(/numerický: .* · dohoření: .* · analytický:/);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(page.locator('#status')).toContainText('Karta byla skrytá');
    await expect(page.getByRole('button', { name: 'Pokračovat' })).toBeEnabled();
    await page.getByRole('button', { name: 'Reset scénáře' }).click();
    await expect(page.locator('#status')).toContainText('Tick: 0');
    await expect(page.locator('#events')).toBeEmpty();
    await page.getByRole('button', { name: 'Seznam scénářů' }).click();
    await expect(page.getByRole('button', { name: 'TIME-003' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('TIME-003 stops on the same tick after reset', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Vývojový tester' }).click();
  await page.getByRole('button', { name: 'TIME-003' }).click();
  await page.getByRole('button', { name: 'Spustit', exact: true }).click();
  await page.getByLabel('Warp').selectOption('100');
  await expect(page.getByLabel('Warp')).toHaveValue('1');
  await page.getByRole('button', { name: 'Pokračovat' }).click();
  await page.clock.runFor(11000);
  await expect(page.locator('#status')).toContainText('Možný kontakt s povrchem');
  const first = await page.locator('#status').textContent();
  await page.getByRole('button', { name: 'Reset scénáře' }).click();
  await page.getByRole('button', { name: 'Pokračovat' }).click();
  await page.clock.runFor(11000);
  await expect(page.locator('#status')).toHaveText(first!);
});
