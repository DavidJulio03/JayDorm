import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const FRONTEND_ROOT = path.resolve(__dirname, '../..');
const SRC_ROOT = path.join(FRONTEND_ROOT, 'src');

const DOMAIN_FORBIDDEN_PACKAGES = ['react', 'react-dom', 'next', 'motion', 'framer-motion'];

function collectSourceFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const collected: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function extractSpecifiers(content: string): string[] {
  const specifiers: string[] = [];
  const staticRegex = /\b(?:import|export)\s+[^'"]*?\sfrom\s+['"]([^'"]+)['"]/g;
  const bareImportRegex = /\bimport\s+['"]([^'"]+)['"]/g;
  const dynamicRegex = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

  for (const regex of [staticRegex, bareImportRegex, dynamicRegex]) {
    for (const match of content.matchAll(regex)) {
      if (match[1]) {
        specifiers.push(match[1]);
      }
    }
  }
  return specifiers;
}

function resolveSrcRelativeTarget(sourceFile: string, specifier: string): string | null {
  if (specifier.startsWith('@/')) {
    return specifier.slice(2).replace(/\\/g, '/');
  }
  if (!specifier.startsWith('.')) {
    return null;
  }
  const absTarget = path.resolve(path.dirname(sourceFile), specifier);
  const relToSrc = path.relative(SRC_ROOT, absTarget).replace(/\\/g, '/');
  return relToSrc.startsWith('..') ? null : relToSrc;
}

function isForbiddenPackageForDomain(specifier: string): boolean {
  return DOMAIN_FORBIDDEN_PACKAGES.some(
    (pkg) => specifier === pkg || specifier.startsWith(`${pkg}/`),
  );
}

function isDeepFeatureImport(targetRel: string): boolean {
  const parts = targetRel.split('/');
  if (parts[0] !== 'features' || parts.length <= 2) {
    return false;
  }
  return !(parts.length === 3 && parts[2]?.startsWith('index'));
}

function checkDomainRule(
  sourceRel: string,
  specifier: string,
  targetLayer: string | undefined,
): string | null {
  if (isForbiddenPackageForDomain(specifier)) {
    return `${sourceRel} -> ${specifier} (domain must stay pure without UI/Next deps)`;
  }
  if (targetLayer && targetLayer !== 'domain') {
    return `${sourceRel} -> ${specifier} (domain cannot import ${targetLayer})`;
  }
  return null;
}

function checkFeatureRule(sourceRel: string, specifier: string, targetRel: string): string | null {
  const targetLayer = targetRel.split('/')[0];
  if (targetLayer === 'app') {
    return `${sourceRel} -> ${specifier} (features cannot import app)`;
  }
  const sourceFeature = sourceRel.split('/')[1];
  const targetFeature = targetRel.split('/')[1];
  if (
    targetLayer === 'features' &&
    targetFeature !== sourceFeature &&
    isDeepFeatureImport(targetRel)
  ) {
    return `${sourceRel} -> ${specifier} (cross-feature imports must go through index.ts)`;
  }
  return null;
}

const FORBIDDEN_LAYER_TARGETS: Record<string, readonly string[]> = {
  shared: ['features', 'lib', 'app'],
  lib: ['features', 'app'],
};

function checkLayerBoundary(
  sourceRel: string,
  specifier: string,
  targetRel: string | null,
): string | null {
  const sourceLayer = sourceRel.split('/')[0];
  const targetLayer = targetRel?.split('/')[0];

  if (sourceLayer === 'domain') {
    return checkDomainRule(sourceRel, specifier, targetLayer);
  }
  if (!targetRel || !sourceLayer || !targetLayer) {
    return null;
  }
  if (FORBIDDEN_LAYER_TARGETS[sourceLayer]?.includes(targetLayer)) {
    return `${sourceRel} -> ${specifier} (${sourceLayer} cannot import ${targetLayer})`;
  }
  if (sourceLayer === 'app' && isDeepFeatureImport(targetRel)) {
    return `${sourceRel} -> ${specifier} (app must import features via index.ts)`;
  }
  if (sourceLayer === 'features') {
    return checkFeatureRule(sourceRel, specifier, targetRel);
  }
  return null;
}

describe('architecture: strict layer & feature boundaries', () => {
  it('enforces dependency direction and prohibits cross-feature deep imports', () => {
    const sourceFiles = collectSourceFiles(SRC_ROOT);
    const violations: string[] = [];

    for (const filePath of sourceFiles) {
      const sourceRel = path.relative(SRC_ROOT, filePath).replace(/\\/g, '/');
      const specifiers = extractSpecifiers(fs.readFileSync(filePath, 'utf8'));

      for (const specifier of specifiers) {
        const targetRel = resolveSrcRelativeTarget(filePath, specifier);
        const violation = checkLayerBoundary(sourceRel, specifier, targetRel);
        if (violation) {
          violations.push(violation);
        }
      }
    }

    expect(violations, violations.join('\n')).toEqual([]);
  });
});
