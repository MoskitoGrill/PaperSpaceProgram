import { expect, test } from '@playwright/test';

for (const url of ['/', 'http://127.0.0.1:4173/testing/PaperSpaceProgram/']) {
  test(`HIST-002 pauses on conflicts and safely restores the checkpoint · ${url}`, async ({ page }) => {
    await page.goto(url);
    await page.getByRole('button', { name: 'Vývojový tester' }).click();
    await page.getByRole('button', { name: 'HIST-002' }).click();
    await page.getByRole('button', { name: 'Spustit', exact: true }).click();
    const state = page.locator('#conflict-state');
    const reason = page.locator('#conflict-reason');
    await page.locator('#hist-119').click();
    await expect(state).toContainText('Starty A: 1');
    await expect(state).toContainText('Tah A: 75 %');
    await page.locator('#hist-impulse').click();
    await page.locator('#hist-impulse').click();
    await page.locator('#hist-end').click();
    await expect(reason).toContainText('Pauza na ticku 120. Loď B změnila rychlost A.');
    await expect(state).toContainText('Tah A: 0 %');
    await expect(page.locator('#hist-end')).toBeDisabled();
    await page.locator('#take-a').click();
    await expect(state).toContainText('Tick: 120');
    await expect(state).toContainText('Řízení: A');
    await page.locator('#manual-burn').click();
    await page.locator('#hist-end').click();
    await expect(state).toContainText('Tick: 180');
    await expect(state).toContainText('Tah A: 25 %');

    for (const reload of ['#rewind', '#rewind', '#hist-load']) {
      await page.locator(reload).click();
      await expect(state).toContainText('Tick: 0 · Lodi: B · Starty A: 0');
      await expect(state).toContainText('Modul: volný');
      await page.locator('#hist-end').click();
      await expect(state).toContainText('Tick: 180 · Lodi: B · Starty A: 0');
    }

    await page.locator('#reset').click();
    await page.locator('#hist-module').click();
    await page.locator('#hist-end').click();
    await expect(reason).toContainText('Navigační modul používá B.');
    await expect(state).toContainText('Tick: 60 · Lodi: B · Starty A: 0');
    await expect(page.locator('#take-a')).toBeDisabled();
    await page.locator('#keep-b').click();
    await expect(state).toContainText('Tick: 180 · Lodi: B · Starty A: 0');
    await page.locator('#hist-load').click();
    await expect(page.locator('#conflict-record')).toHaveText('Záznam A je zneplatněný.');
    await expect(state).toContainText('Modul: volný');
  });
}
