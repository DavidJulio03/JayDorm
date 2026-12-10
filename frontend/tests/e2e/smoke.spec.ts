import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Home landing smoke', () => {
  test('renders JayDorm landing cleanly without console errors or a11y violations', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { name: /jaydorm/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /get started/i })).toBeVisible();

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    const seriousViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(seriousViolations).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
