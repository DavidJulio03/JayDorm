import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const FRONTEND_ROOT = path.resolve(__dirname, '../..');
const MAX_LINES = 400;

const ROOT_FILES_TO_CHECK = [
  'AGENTS.md',
  'README.md',
  'package.json',
  'tsconfig.json',
  'next.config.ts',
  'postcss.config.mjs',
  'eslint.config.mjs',
  'prettier.config.mjs',
  'vitest.config.ts',
  'playwright.config.ts',
];

const DIRS_TO_CHECK = ['src', 'tests', 'docs'];

function collectFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const collected: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function countLines(filePath: string): number {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.length === 0) {
    return 0;
  }
  return content.split(/\r?\n/).length;
}

describe('architecture: max-lines rule (<= 400 lines)', () => {
  it('keeps every source, test, config, and docs file within 400 physical lines', () => {
    const filesToCheck: string[] = [];

    for (const relFile of ROOT_FILES_TO_CHECK) {
      const absFile = path.join(FRONTEND_ROOT, relFile);
      if (fs.existsSync(absFile)) {
        filesToCheck.push(absFile);
      }
    }

    for (const relDir of DIRS_TO_CHECK) {
      filesToCheck.push(...collectFiles(path.join(FRONTEND_ROOT, relDir)));
    }

    const violations = filesToCheck
      .map((filePath) => ({
        file: path.relative(FRONTEND_ROOT, filePath),
        lines: countLines(filePath),
      }))
      .filter((entry) => entry.lines > MAX_LINES);

    const formatted = violations.map((v) => `${v.file}: ${v.lines} lines`).join('\n');
    expect(violations, formatted).toEqual([]);
  });
});
