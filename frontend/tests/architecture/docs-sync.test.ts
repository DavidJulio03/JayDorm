import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const FRONTEND_ROOT = path.resolve(__dirname, '../..');
const CATALOG_PATH = path.join(FRONTEND_ROOT, 'docs/FILE_CATALOG.md');

const REQUIRED_ROOT_FILES = [
  'package.json',
  'tsconfig.json',
  'next.config.ts',
  'postcss.config.mjs',
  'eslint.config.mjs',
  'prettier.config.mjs',
  'vitest.config.ts',
  'playwright.config.ts',
];

function collectMatchingFiles(dirPath: string, pattern: RegExp): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const collected: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...collectMatchingFiles(fullPath, pattern));
    } else if (pattern.test(entry.name)) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function getCatalogSectionOne(): string {
  const fullCatalog = fs.readFileSync(CATALOG_PATH, 'utf8');
  const sectionTwoIndex = fullCatalog.indexOf('## 2.');
  return sectionTwoIndex === -1 ? fullCatalog : fullCatalog.slice(0, sectionTwoIndex);
}

describe('architecture: docs/FILE_CATALOG.md stays in sync with code', () => {
  it('registers every src, test, and root config file in Section 1 of FILE_CATALOG.md', () => {
    const sectionOne = getCatalogSectionOne();
    const trackedPaths = [
      ...REQUIRED_ROOT_FILES.map((file) => path.join(FRONTEND_ROOT, file)),
      ...collectMatchingFiles(path.join(FRONTEND_ROOT, 'src'), /\.(ts|tsx|css)$/),
      ...collectMatchingFiles(path.join(FRONTEND_ROOT, 'tests'), /\.(ts|tsx)$/),
    ];

    const missing = trackedPaths
      .filter((absPath) => fs.existsSync(absPath))
      .map((absPath) => path.relative(FRONTEND_ROOT, absPath).replace(/\\/g, '/'))
      .filter((relPath) => !sectionOne.includes(`\`${relPath}\``));

    expect(missing, `Missing from docs/FILE_CATALOG.md Section 1:\n${missing.join('\n')}`).toEqual(
      [],
    );
  });

  it('ensures every folder under src/features has a corresponding spec in docs/features/', () => {
    const featuresDir = path.join(FRONTEND_ROOT, 'src/features');
    if (!fs.existsSync(featuresDir)) {
      return;
    }

    const featureFolders = fs
      .readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    const missingFeatureDocs = featureFolders.filter((featureName) => {
      const docName =
        featureName === 'matches' || featureName === 'chat'
          ? 'matches-chat.md'
          : `${featureName}.md`;
      return !fs.existsSync(path.join(FRONTEND_ROOT, 'docs/features', docName));
    });

    expect(missingFeatureDocs).toEqual([]);
  });
});
