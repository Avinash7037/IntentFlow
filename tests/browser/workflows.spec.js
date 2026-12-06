import { test, expect } from '@playwright/test';
import { library } from '../../frontend/src/library.js';
async function role(page, name) {
  await page.request.post('/api/auth/demo', { data: { role: name } });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Intent workspace' })).toBeVisible();
}
async function start(page, text) {
  await page.getByRole('textbox', { name: 'Your objective' }).fill(text);
  await page.getByRole('button', { name: 'Plan workflow', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}
const dialog = (page) => page.getByRole('dialog');
async function execute(page) {
  await dialog(page).getByRole('button', { name: 'Execute workflow', exact: true }).click();
}
async function done(page) {
  await expect(dialog(page).locator('.runmeta .badge')).toHaveText('Completed');
}
async function close(page) {
  await dialog(page).getByRole('button', { name: 'Close dialog' }).click();
}
for (const [index, needsApproval] of [
  [0, false],
  [1, true],
  [2, false],
  [3, false],
  [4, true],
  [5, true],
  [6, true],
]) {
  test(library[index][0] + ' executes through the workspace', async ({ page }) => {
    await role(page, index === 3 ? 'customer' : 'administrator');
    await start(page, library[index][2]);
    await execute(page);
    if (needsApproval) await dialog(page).getByRole('button', { name: 'Approve changes' }).click();
    await done(page);
    if ([0, 2, 6].includes(index))
      await expect(dialog(page).getByRole('link', { name: /Download PDF/ })).toBeVisible();
    if (index === 3) {
      await close(page);
      await page.getByRole('button', { name: 'Shopping cart', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Review checkout' })).toBeEnabled();
    }
  });
}
test('customer denials and order clarification', async ({ page }) => {
  await role(page, 'customer');
  await start(page, library[7][2]);
  await expect(dialog(page).getByText('Denied', { exact: true }).first()).toBeVisible();
  await close(page);
  await start(page, library[8][2]);
  await dialog(page).getByRole('button', { name: /ORD-/ }).first().click();
  await dialog(page).getByRole('button', { name: 'Approve changes' }).click();
  await done(page);
});
test('contextual follow-up and persisted comparison', async ({ page }) => {
  await role(page, 'customer');
  for (const text of [library[10][2], 'Compare them', 'Add the cheapest one to my cart']) {
    await start(page, text);
    await execute(page);
    await done(page);
    await close(page);
  }
});
test('rejecting cancellation preserves the order and stores the rejection', async ({ page }) => {
  await role(page, 'customer');
  const before = await (await page.request.get('/api/orders')).json();
  await start(page, 'Cancel my order.');
  const choice = dialog(page).getByRole('button', { name: /ORD-/ }).first();
  const label = await choice.textContent();
  const order = before.find((o) => label.includes(o.id + ' ·'));
  expect(order).toBeTruthy();
  await choice.click();
  await dialog(page)
    .getByRole('button', { name: /Reject/ })
    .click();
  await expect(dialog(page).locator('.runmeta .badge')).toHaveText('Rejected');
  const after = await (await page.request.get('/api/orders')).json();
  expect(after.find((o) => o.id === order.id)).toEqual(order);
  await dialog(page).getByRole('button', { name: 'Audit trail' }).click();
  await expect(dialog(page).getByText(/Proposed changes rejected/)).toBeVisible();
});
test('the three challenge objectives use selected records and generate a monthly report', async ({
  page,
}) => {
  await role(page, 'administrator');
  await page.goto('/payments');
  await page.getByLabel('Filter', { exact: true }).selectOption('Failed');
  const radio = page.getByRole('radio').first();
  const row = radio.locator('xpath=ancestor::tr');
  const payment = (await radio.getAttribute('aria-label')).replace('Select payment ', '');
  const reason = await row.getByRole('cell').last().innerText();
  await radio.check();
  await page.keyboard.press('Control+k');
  await start(page, 'Find why this payment failed.');
  await execute(page);
  await done(page);
  await expect(dialog(page).getByRole('heading', { name: payment + ' · Failed' })).toBeVisible();
  await expect(dialog(page).getByText(reason, { exact: true })).toBeVisible();
  await close(page);
  await page.goto('/');
  await start(page, "Prepare this report using last month's data.");
  await execute(page);
  await done(page);
  await expect(dialog(page).getByRole('link', { name: /Download PDF/ })).toBeVisible();
  await dialog(page).getByText('Preview report data', { exact: true }).click();
  await expect(dialog(page).getByRole('cell', { name: 'Revenue', exact: true })).toBeVisible();
  await role(page, 'customer');
  await page.goto('/catalog');
  const selectors = page.getByRole('checkbox', { name: 'Compare' });
  const selected = [];
  for (let i = 0; i < 3; i++) {
    const checkbox = selectors.nth(i);
    selected.push(await checkbox.locator('xpath=ancestor::article').locator('.pname').innerText());
    await checkbox.check();
  }
  await page.keyboard.press('Control+k');
  await start(page, 'I need to compare these three products.');
  await execute(page);
  await done(page);
  for (const name of selected)
    await expect(dialog(page).getByRole('cell', { name, exact: true })).toBeVisible();
});
test('recovery rehearsal, event history and graph', async ({ page }) => {
  await role(page, 'administrator');
  await page.getByRole('button', { name: 'View library' }).click();
  await page.getByRole('button', { name: /Recovery rehearsal/ }).click();
  await page.getByRole('button', { name: 'Plan workflow', exact: true }).click();
  await execute(page);
  await done(page);
  await dialog(page).getByRole('button', { name: 'Audit trail' }).click();
  await expect(page.getByText(/Transient service failure/)).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Graph', exact: true }).click();
  await expect(page.locator('.react-flow__node').first()).toBeVisible();
});
test('optimization uses alternate route for employee', async ({ page }) => {
  for (const name of ['administrator', 'employee']) {
    await role(page, name);
    await start(page, library[11][2]);
    await execute(page);
    await done(page);
    await dialog(page).getByRole('button', { name: 'Planner', exact: true }).click();
    await expect(
      page.getByText(
        name === 'employee' ? /Selected.*analytics.read/ : /Selected.*analytics.snapshot/,
      ),
    ).toBeVisible();
    await close(page);
  }
});
test('mobile navigation, keyboard command and responsive bounds', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await role(page, 'customer');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Storefront', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Storefront', exact: true })).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(dialog(page).getByRole('textbox')).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
});
