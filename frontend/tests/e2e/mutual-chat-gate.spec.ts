import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function waitForSettledTransitions(page: Page) {
  await page.evaluate(async () => {
    const animations = document.getAnimations();
    await Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
  });

  await page.waitForFunction(() => {
    const animatedNodes = document.querySelectorAll('main, form, form > div, [role="dialog"]');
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

async function loginAsReturningStudent(page: Page) {
  await page.goto('/login');
  await page.getByLabel(/elizabethtown email/i).fill('maya.bluejay@etown.edu');
  await page.getByRole('button', { name: /send verification code/i }).click();
  await expect(page.getByText('maya.bluejay@etown.edu', { exact: true })).toBeVisible();
  await page.getByLabel(/6-digit verification code/i).fill('123456');
  await page.getByRole('button', { name: /verify & sign in/i }).click();
  await expect(page).toHaveURL(/\/discover$/);
}

test.describe('Mutual chat lock gate, Unmatch revocation, and Profile recalculation/pause E2E', () => {
  test('locks non-mutual chat routes, manages active match & Unmatch, updates Profile ranking & Pause, and logs out', async ({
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

    await loginAsReturningStudent(page);

    // 1. Strict mutual-match chat lock on pending and nonexistent match IDs
    await page.goto('/chat/match-seed-pending');
    await expect(
      page.getByRole('heading', { name: /chat locked until mutual match/i }),
    ).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^send$/i })).toHaveCount(0);
    await expectNoSeriousA11yViolations(page);

    await page.goto('/chat/non-existent-match-999');
    await expect(page.getByRole('heading', { name: /match not found/i })).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);

    // 2. Active mutual matches list, messaging, and Unmatch revocation
    await page.getByRole('link', { name: /back to matches/i }).click();
    await expect(page).toHaveURL(/\/matches$/);
    await expect(page.getByText('Chloe Miller')).toBeVisible();
    await expect(page.getByText('89% Match')).toBeVisible();
    await expect(page.getByText('Ethan Ward')).toHaveCount(0);
    await expectNoSeriousA11yViolations(page);

    await page.getByRole('link', { name: /open chat/i }).click();
    await expect(page).toHaveURL(/\/chat\/match-seed-chloe$/);
    await expect(
      page.getByText('Are you looking at quiet floors in Schlosser or Myer?'),
    ).toBeVisible();

    await page.getByLabel(/message chloe miller/i).fill('Excited to coordinate quiet hours!');
    await page.getByRole('button', { name: /^send$/i }).click();
    await expect(page.getByText('Excited to coordinate quiet hours!')).toBeVisible();

    await page.getByRole('button', { name: /^unmatch$/i }).click();
    const unmatchDialog = page.getByRole('dialog');
    await expect(
      unmatchDialog.getByRole('heading', { name: /unmatch with chloe miller\?/i }),
    ).toBeVisible();
    await unmatchDialog.getByRole('button', { name: /confirm unmatch/i }).click();

    await expect(page.getByRole('heading', { name: /conversation closed/i })).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);

    await page.getByRole('link', { name: /back to matches/i }).click();
    await expect(page).toHaveURL(/\/matches$/);
    await expect(page.getByRole('heading', { name: /no mutual matches yet/i })).toBeVisible();

    // 3. Profile editing -> Discover re-ranking + Pause toggle + Logout
    await page.goto('/profile');
    const emailInput = page.getByLabel(/verified @etown\.edu email/i);
    await expect(emailInput).toHaveValue('maya.bluejay@etown.edu');
    await expect(page.getByRole('article', { name: /discover profile preview/i })).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    await page.getByLabel('Sleep schedule', { exact: true }).selectOption('night-owl');
    const lightSensitive = page.getByRole('checkbox', {
      name: /sensitive to lights or alarms/i,
    });
    if (await lightSensitive.isChecked()) {
      await lightSensitive.uncheck();
    }
    await page.getByLabel(/cleanliness level/i).selectOption('3');
    await page.getByLabel(/noise preference/i).selectOption('social');
    await page.getByLabel(/guests policy/i).selectOption('anytime');

    await page.getByRole('button', { name: /myer residence hall/i }).click();
    await page.getByRole('button', { name: /founders residence hall/i }).click();
    await page.getByRole('button', { name: /vera hackman apartments/i }).click();
    await page.getByRole('button', { name: /save changes/i }).click();

    await expect(page.getByRole('status')).toHaveText(/profile and roommate preferences saved/i);

    const pauseSwitch = page.getByRole('switch', { name: /pause my profile/i });
    await pauseSwitch.click();
    await expect(pauseSwitch).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByText(/your profile is currently hidden from discover/i)).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    await page.goto('/discover');
    const liamCard = page.getByRole('article', { name: /liam okafor roommate profile/i });
    await expect(liamCard).toBeVisible();
    await expect(liamCard.getByText('100% Match')).toBeVisible();

    await page.goto('/profile');
    await page
      .locator('main')
      .getByRole('button', { name: /log out/i })
      .click();
    await expect(page).toHaveURL(/\/login$/);
    expect(consoleErrors).toEqual([]);
  });
});
