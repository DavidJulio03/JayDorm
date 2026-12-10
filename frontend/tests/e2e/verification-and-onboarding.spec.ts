import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function waitForSettledTransitions(page: Page) {
  await page.evaluate(async () => {
    const animations = document.getAnimations();
    await Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
  });

  await page.waitForFunction(() => {
    const animatedNodes = document.querySelectorAll('form, form > div');
    return Array.from(animatedNodes).every(
      (node) => Number.parseFloat(window.getComputedStyle(node).opacity) >= 0.99,
    );
  });
}

async function expectNoSeriousA11yViolations(page: Page) {
  await waitForSettledTransitions(page);
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  );
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
}

test.describe('Verification (@etown.edu) and 6-step onboarding E2E', () => {
  test('blocks non-@etown.edu email, verifies OTP, completes 6-step onboarding, and lands on /discover', async ({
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

    await page.goto('/login');

    const emailInput = page.getByLabel(/elizabethtown email/i);
    await emailInput.fill('student@gmail.com');
    await page.getByRole('button', { name: /send verification code/i }).click();
    await expect(page.getByRole('alert').filter({ hasText: /@etown\.edu/i })).toBeVisible();

    await emailInput.fill('jordan.jay@etown.edu');
    await page.getByRole('button', { name: /send verification code/i }).click();

    await expect(page.getByText('jordan.jay@etown.edu', { exact: true })).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    await page.getByLabel(/6-digit verification code/i).fill('123456');
    await page.getByRole('button', { name: /verify & sign in/i }).click();

    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(
      page.getByRole('heading', { name: /set up your blue jay living profile/i }),
    ).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    // Step 1: About You
    await page.getByLabel(/full name/i).fill('Jordan Jay');
    await page.getByLabel(/academic year/i).selectOption('sophomore');
    await page.getByLabel(/major/i).fill('Data Science');
    await page
      .getByLabel(/short bio/i)
      .fill('Clean and calm roommate looking for quiet weeknights near Hoover Library.');
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 2: Sleep Schedule
    await expect(page.getByText(/step 2 of 6/i)).toBeVisible();
    await page.getByRole('radio', { name: /night owl/i }).check();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 3: Cleanliness
    await expect(page.getByText(/step 3 of 6/i)).toBeVisible();
    await page.getByRole('radio', { name: /4\s*[-–]\s*tidy/i }).check();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 4: Noise & Guests
    await expect(page.getByText(/step 4 of 6/i)).toBeVisible();
    await page.getByRole('radio', { name: /quiet/i }).check();
    await page.getByRole('radio', { name: /rarely/i }).check();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 5: Preferred Etown Residence
    await expect(page.getByText(/step 5 of 6/i)).toBeVisible();
    await page.getByRole('button', { name: /myer residence hall/i }).click();
    await page.getByRole('button', { name: /founders residence hall/i }).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Step 6: What Matters Most
    await expect(page.getByText(/step 6 of 6/i)).toBeVisible();
    await expectNoSeriousA11yViolations(page);
    await page.getByRole('button', { name: /finish & find roommates/i }).click();

    await expect(page).toHaveURL(/\/discover$/);
    await expect(page.getByRole('heading', { name: /discover blue jay roommates/i })).toBeVisible();
    await expectNoSeriousA11yViolations(page);
    expect(consoleErrors).toEqual([]);
  });
});
