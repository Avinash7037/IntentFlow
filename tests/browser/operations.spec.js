import { test, expect } from '@playwright/test';
async function signin(page, role) {
  await page.request.post('/api/auth/demo', { data: { role } });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Intent workspace' })).toBeVisible();
}
async function save(page) {
  const d = page.getByRole('dialog');
  await d.getByRole('button', { name: 'Review changes' }).click();
  await d.getByRole('button', { name: 'Execute workflow' }).click();
  await d.getByRole('button', { name: 'Approve changes' }).click();
  await expect(d.locator('.runmeta .badge')).toHaveText('Completed');
  await d.getByRole('button', { name: 'Close dialog' }).click();
}
test('merchant catalog changes reach the storefront, checkout and merchant order list', async ({
  page,
}) => {
  await signin(page, 'administrator');
  await page.goto('/products');
  await page.getByRole('button', { name: 'New product' }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Product name').fill('Studio Test Headset');
  await d.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Headphones');
  await d.getByLabel('Price in rupees').fill('2499.50');
  await d.getByLabel('Stock quantity').fill('6');
  await save(page);
  await signin(page, 'customer');
  await page.goto('/profile');
  await page.getByLabel(/Delivery addresses/).fill('42 Market Street');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toContainText('Profile saved');
  await page.goto('/catalog');
  await page.getByRole('textbox', { name: 'Search Storefront' }).fill('Studio Test Headset');
  await page.getByRole('button', { name: 'Studio Test Headset', exact: true }).click();
  await d.getByRole('button', { name: 'Add to cart' }).click();
  await d.getByRole('button', { name: 'Execute workflow' }).click();
  await d.getByRole('button', { name: 'View updated cart' }).click();
  await page.getByRole('button', { name: 'Review checkout' }).click();
  await d.getByRole('button', { name: 'Execute workflow' }).click();
  await d.getByRole('button', { name: 'Approve changes' }).click();
  await expect(d.locator('.runmeta .badge')).toHaveText('Completed');
  const order = (await (await page.request.get('/api/orders')).json()).find((o) =>
    o.items.some((i) => i.name === 'Studio Test Headset'),
  );
  expect(order).toBeTruthy();
  await signin(page, 'manager');
  await page.goto('/orders');
  await page.getByRole('textbox', { name: 'Search Orders' }).fill(order.id);
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(d.getByText('Studio Test Headset')).toBeVisible();
});
test('business pages load and monthly CSV can be downloaded', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await signin(page, 'administrator');
  for (const [path, title] of [
    ['analytics', 'Business overview'],
    ['team', 'Team access'],
    ['suppliers', 'Suppliers'],
    ['payments', 'Payments'],
    ['inventory', 'Inventory'],
    ['history', 'Execution history'],
    ['impact', 'Impact analytics'],
    ['reports', 'Reports'],
  ]) {
    await page.goto('/' + path);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Generate report' }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Format').selectOption('CSV');
  await d.getByRole('button', { name: 'Review changes' }).click();
  await d.getByRole('button', { name: 'Execute workflow' }).click();
  const download = page.waitForEvent('download');
  await d.getByRole('link', { name: /Download CSV/ }).click();
  expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  expect(errors).toEqual([]);
});
