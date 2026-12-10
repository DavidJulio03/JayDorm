import axe from 'axe-core';
import { expect } from 'vitest';

export async function expectNoA11yViolations(container: HTMLElement): Promise<void> {
  const results = await axe.run(container, {
    rules: {
      // JSDOM cannot compute CSS variables or real painted contrast; Playwright audits contrast.
      'color-contrast': { enabled: false },
    },
  });

  const summary = results.violations
    .map((violation) => {
      const targets = violation.nodes.map((node) => node.target.join(', ')).join(' | ');
      return `[${violation.impact ?? 'unknown'}] ${violation.id}: ${violation.help} (${targets})`;
    })
    .join('\n');

  expect(results.violations, summary).toHaveLength(0);
}
