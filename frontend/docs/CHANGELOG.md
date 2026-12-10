# Changelog — Frontend de JayDorm

> **Regla obligatoria:** Toda modificación en `frontend/` debe registrar aquí una entrada con la fecha, descripción del cambio y lista exacta de archivos creados, actualizados o eliminados.

---

## Formato de Entrada

```markdown
## [YYYY-MM-DD] Título breve del cambio

- **Resumen:** Qué cambió y por qué.
- **Archivos afectados:** Lista de rutas relativas a `frontend/`.
- **Verificación:** Resultado de `pnpm test` / `pnpm test:e2e` / comprobaciones ejecutadas.
```

---

## [2026-12-10] Fase 1 — Gobernanza, Skills y Base Documental

- **Resumen:** Se estableció la arquitectura y documentación base del frontend de JayDorm exclusivo para Elizabethtown College (`@etown.edu`), instalando localmente las skills verificadas mediante `npx skills`, creando la constitución operativa `AGENTS.md` con las reglas estrictas (Docs-First, Zero-Drift en `docs/`, TDD desde el POV del usuario final, límite máximo de 400 líneas y lint integrado en tests) y documentando todos los flujos, contratos, diseño y especificaciones de módulos.
- **Skills instaladas en `.agents/skills/` (registradas en `skills-lock.json`):**
  - `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` (`vercel-labs/agent-skills`)
  - `next-best-practices` (`vercel-labs/openreview`)
  - `frontend-design`, `webapp-testing` (`anthropics/skills`)
  - `tdd` (`mattpocock/skills`)
  - `vitest` (`antfu/skills`)
  - `playwright-best-practices` (`currents-dev/playwright-best-practices-skill`)
  - `tailwind-design-system` (`wshobson/agents`)
  - `framer-motion-animator` (`patricio0312rev/skills`)
  - _(Ya existente: `find-skills` de `vercel-labs/skills`)_
- **Archivos creados/actualizados:**
  - `AGENTS.md`
  - `README.md`
  - `skills-lock.json`
  - `docs/README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/FILE_CATALOG.md`
  - `docs/DATA_FLOWS.md`
  - `docs/DESIGN_SYSTEM.md`
  - `docs/TESTING_AND_QUALITY.md`
  - `docs/API_CONTRACT.md`
  - `docs/CHANGELOG.md`
  - `docs/features/auth.md`
  - `docs/features/onboarding.md`
  - `docs/features/discover.md`
  - `docs/features/matches-chat.md`
  - `docs/features/profile.md`
- **Verificación:** Conteo de líneas `<= 400` verificado en todos los archivos propios de `frontend/`, inventario 1:1 en `docs/FILE_CATALOG.md`, validación de `skills-lock.json` y verificación de alcance exclusivo en `frontend/` con `git status`.

## [2026-12-10] Fase 2 — Base Next.js, Tailwind v4, Framer Motion y Quality Gates

- **Resumen:** Se inicializó el proyecto Next.js 16 + React 19 + TypeScript estricto (`6.0.2`) + Tailwind CSS v4 (`@theme` con tokens oficiales de Elizabethtown College) + Framer Motion (`motion/react` con `MotionConfig reducedMotion="user"`), junto con el pipeline completo `pnpm test` (`eslint --max-warnings=0`, `prettier --check`, `tsc --noEmit`, `vitest run`) y Playwright (`@axe-core/playwright`). Se implementaron bajo ciclo TDD (Red → Green) los tres guardias arquitectónicos (`max-lines`, `module-boundaries`, `docs-sync`), utilidades base (`cn`, `env`) y la landing inicial `/`.
- **Archivos creados/actualizados:**
  - `.gitignore`, `.env.example`, `.prettierignore`, `package.json`, `pnpm-lock.yaml`
  - `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `prettier.config.mjs`, `vitest.config.ts`, `playwright.config.ts`
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
  - `src/shared/motion/motion-provider.tsx`, `src/shared/utils/cn.ts`, `src/lib/env.ts`
  - `tests/setup/vitest.setup.ts`, `tests/setup/motion-mock.tsx`, `tests/setup/a11y.ts`
  - `tests/architecture/max-lines.test.ts`, `tests/architecture/module-boundaries.test.ts`, `tests/architecture/docs-sync.test.ts`
  - `tests/unit/cn.test.ts`, `tests/unit/env.test.ts`, `tests/integration/home.smoke.test.tsx`, `tests/e2e/smoke.spec.ts`
  - `AGENTS.md`, `README.md`, `docs/README.md`, `docs/FILE_CATALOG.md`, `docs/TESTING_AND_QUALITY.md`, `docs/CHANGELOG.md`, `docs/features/*.md`
- **Verificación:** `pnpm test` (lint, format:check, typecheck y Vitest), `pnpm build` y verificación de alcance `git status`.
