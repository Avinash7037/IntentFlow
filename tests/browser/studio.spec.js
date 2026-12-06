import { test, expect } from '@playwright/test';

test('template filters, editable example, graph inspection and execution history', async ({
  page,
}) => {
  await page.request.post('/api/auth/demo', { data: { role: 'administrator' } });
  await page.goto('/');
  const heading = page.getByRole('heading', { name: 'Intent workspace' });
  await expect(heading).toBeVisible();
  await expect(page.getByRole('button', { name: 'Plan workflow', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'View library' }).click();
  const filter = page.getByRole('combobox', { name: 'Template category' });
  await filter.selectOption('Payments');
  await expect(page.locator('.playbook')).toHaveCount(2);
  await page.getByRole('textbox', { name: 'Find a template' }).fill('no matching objective');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.playbook')).toHaveCount(12);
  await page.getByRole('button', { name: 'Intent workspace', exact: true }).click();
  await page.getByRole('button', { name: 'Use an example' }).click();
  await expect(page.getByRole('textbox', { name: 'Your objective' })).toHaveValue(
    /failed payments/i,
  );
  await page.getByRole('button', { name: 'Plan workflow', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Workflow details' });
  await panel.getByRole('button', { name: 'Graph', exact: true }).click();
  await panel.getByLabel('Inspect an action').selectOption({ index: 1 });
  await expect(panel.getByText('Awaiting execution', { exact: true })).toBeVisible();
  await panel.getByRole('button', { name: 'Overview', exact: true }).click();
  await panel.getByRole('button', { name: 'Execute workflow' }).click();
  await expect(panel.locator('.runmeta .badge')).toHaveText('Completed');
  await expect(panel.getByRole('link', { name: /Download PDF/ })).toBeVisible();
  await panel.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: /Latest execution/ }).click();
  await expect(panel.locator('.runmeta .badge')).toHaveText('Completed');
});

test('workspace fits desktop and phone in both themes', async ({ page }, info) => {
  await page.request.post('/api/auth/demo', { data: { role: 'administrator' } });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Intent workspace' })).toBeVisible();
  await page.locator('.engine-visual img').evaluate((image) => image.decode());
  for (const [label, width, height] of [
    ['desktop', 1440, 960],
    ['phone', 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['light', 'dark']) {
      if ((await page.locator('html').getAttribute('data-theme')) !== theme)
        await page.getByRole('button', { name: 'Toggle color theme' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({
        path: info.outputPath(label + '-' + theme + '.png'),
        fullPage: true,
      });
    }
  }
});
