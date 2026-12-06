import { test, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import baseline from '../../frontend/src/report-benchmark.json' with { type: 'json' };

test('measure both routes from the workspace to the same verified payment PDF', async ({
  page,
}, info) => {
  await page.request.post('/api/auth/demo', { data: { role: 'administrator' } });
  const measurements = [];
  const reports = [];
  for (const route of ['Reports page', 'Intent workspace']) {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Intent workspace' })).toBeVisible();
    await page.evaluate(() => {
      window.routeSample = { interactions: 0, paths: [location.pathname] };
      const record = () => {
        window.routeSample.interactions++;
        if (!window.routeSample.paths.includes(location.pathname))
          window.routeSample.paths.push(location.pathname);
      };
      document.addEventListener(
        'click',
        (e) => {
          if (e.target.closest('button,a[href]')) record();
        },
        true,
      );
      document.addEventListener(
        'change',
        (e) => {
          if (e.target.matches('select,textarea,input')) record();
        },
        true,
      );
    });
    if (route === 'Reports page') {
      await page.getByRole('button', { name: 'Reports', exact: true }).click();
      await page.getByRole('button', { name: 'Generate report' }).click();
      await page.getByRole('combobox', { name: /^Period/ }).selectOption('yesterday');
      await page.getByLabel('Report type').selectOption('failures');
      await page.getByRole('button', { name: 'Review changes' }).click();
    } else {
      await page
        .getByRole('textbox', { name: 'Your objective' })
        .fill('Find out why payments failed yesterday and generate a report.');
      await page.getByRole('button', { name: 'Plan workflow', exact: true }).click();
    }
    const resultPromise = page.waitForResponse(
      (r) => r.url().endsWith('/execute') && r.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Execute workflow' }).click();
    const run = await (await resultPromise).json();
    expect(run.status).toBe('Completed');
    const link = page.getByRole('link', { name: /Download PDF/ });
    const downloaded = page.waitForEvent('download');
    await link.click();
    expect(await (await downloaded).failure()).toBeNull();
    const report = await (await page.request.get('/api/reports/' + run.results.report.id)).json();
    reports.push(report.rows);
    const sample = await page.evaluate(() => window.routeSample);
    measurements.push({
      route,
      interactions: sample.interactions,
      pages: sample.paths.length,
      actions: run.steps.filter((s) => s.status === 'Verified').length,
      status: run.status,
    });
  }
  expect(reports[0]).toEqual(reports[1]);
  expect(measurements[0].interactions).toBeGreaterThan(measurements[1].interactions);
  await mkdir(info.outputDir, { recursive: true });
  await writeFile(info.outputPath('impact.json'), JSON.stringify(measurements, null, 2) + '\n');
  expect(measurements).toEqual(baseline);
});
