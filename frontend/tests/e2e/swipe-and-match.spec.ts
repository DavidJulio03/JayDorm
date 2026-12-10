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

test.describe('Discover ranked compatibility, swipe Like, mutual match celebration, and chat', () => {
  test('ranks Elena Rodriguez first at 95% Match, celebrates mutual match, and opens unlocked chat', async ({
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
    await page.getByLabel(/elizabethtown email/i).fill('maya.bluejay@etown.edu');
    await page.getByRole('button', { name: /send verification code/i }).click();
    await expect(page.getByText('maya.bluejay@etown.edu', { exact: true })).toBeVisible();
    await page.getByLabel(/6-digit verification code/i).fill('123456');
    await page.getByRole('button', { name: /verify & sign in/i }).click();

    await expect(page).toHaveURL(/\/discover$/);
    await expect(page.getByRole('heading', { name: /discover blue jay roommates/i })).toBeVisible();

    const elenaCard = page.getByRole('article', { name: /elena rodriguez roommate profile/i });
    await expect(elenaCard).toBeVisible();
    await expect(elenaCard.getByText('95% Match')).toBeVisible();
    await expect(elenaCard.getByText('Verified @etown.edu')).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    await page.getByRole('button', { name: /^like$/i }).click();

    const modal = page.getByRole('dialog');
    await expect(modal.getByRole('heading', { name: /it's a mutual match!/i })).toBeVisible();
    await expect(modal.getByText('Elena Rodriguez').first()).toBeVisible();
    await expectNoSeriousA11yViolations(page);

    await modal.getByRole('link', { name: /send a message/i }).click();
    await expect(page).toHaveURL(/\/chat\/match-student-maya-patel-peer-elena-myer$/);

    const icebreakerHeading = page.getByRole('heading', { name: /break the ice/i });
    await expect(icebreakerHeading).toBeVisible();

    const icebreakerSection = page.locator('section[aria-label="Suggested icebreakers"]');
    await icebreakerSection.getByRole('button').first().click();

    const composer = page.getByLabel(/message elena rodriguez/i);
    const chosenPrompt = await composer.inputValue();
    expect(chosenPrompt.length).toBeGreaterThan(5);

    await page.getByRole('button', { name: /^send$/i }).click();

    await expect(page.getByRole('log').getByText(chosenPrompt)).toBeVisible();
    await expect(icebreakerHeading).toHaveCount(0);
    await expectNoSeriousA11yViolations(page);
    expect(consoleErrors).toEqual([]);
  });
});
