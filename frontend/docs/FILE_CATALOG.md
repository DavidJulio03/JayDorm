# Catálogo de Archivos — Frontend de JayDorm

> **Regla Zero-Drift:** Todo archivo nuevo, renombrado o eliminado en `frontend/` debe actualizarse aquí en el mismo turno. Los agentes deben consultar este índice antes de buscar código manualmente.

---

## 1. Inventario Real Actual (Fase 2)

### Raíz de `frontend/`, Gobernanza y Configuración

| Ruta                   | Propósito                                                                                  | Conecta con / Referenciado por                                          |
| :--------------------- | :----------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `AGENTS.md`            | Constitución operativa con reglas obligatorias para agentes                                | Leído por todo agente IA; enlazado desde `README.md` y `docs/README.md` |
| `README.md`            | Guía rápida de comandos y estructura para desarrolladores                                  | Referencia `AGENTS.md` y `docs/README.md`                               |
| `skills-lock.json`     | Lockfile v2 de skills externas instaladas mediante `npx skills`                            | Gestionado por `npx skills`; respalda `.agents/skills/`                 |
| `.gitignore`           | Ignora artefactos locales (`node_modules`, `.next`, reportes, env local)                   | Control de versiones Git en `frontend/`                                 |
| `.env.example`         | Plantilla de variables `NEXT_PUBLIC_API_MODE` y `NEXT_PUBLIC_API_BASE_URL`                 | Leído por desarrolladores; validado por `src/lib/env.ts`                |
| `.prettierignore`      | Excluye builds, lockfiles y `.agents/` del formateo Prettier                               | Usado por `pnpm format` y `pnpm format:check`                           |
| `package.json`         | Dependencias y scripts (`dev`, `build`, `test` con lint integrado, `test:e2e`)             | Entrada de tooling Node/`pnpm`; validado por `docs-sync.test.ts`        |
| `pnpm-lock.yaml`       | Lockfile determinista de dependencias `pnpm`                                               | Gestionado por `pnpm`                                                   |
| `tsconfig.json`        | Configuración TypeScript estricta (`strict`, `noUncheckedIndexedAccess`, `@/*`)            | Usado por `pnpm typecheck`, Next.js y ESLint                            |
| `next.config.ts`       | Configuración base de Next.js (`reactStrictMode: true`)                                    | Consumido por `next dev` y `next build`                                 |
| `postcss.config.mjs`   | Habilita `@tailwindcss/postcss` para Tailwind CSS v4                                       | Procesa `src/app/globals.css`                                           |
| `eslint.config.mjs`    | ESLint Flat Config (`next/core-web-vitals`, `next/typescript`, Prettier, `max-lines: 400`) | Ejecutado en `pnpm lint` y `pnpm test`                                  |
| `prettier.config.mjs`  | Reglas Prettier + `prettier-plugin-tailwindcss`                                            | Ejecutado en `pnpm format` y `pnpm format:check`                        |
| `vitest.config.ts`     | Config Vitest (`jsdom`, alias `@/*`, setup y exclusión de `tests/e2e/`)                    | Ejecutado en `pnpm test:unit` y `pnpm test`                             |
| `playwright.config.ts` | Config E2E (`desktop-chromium` 1280x800, `mobile-chromium` 390x844, `webServer`)           | Ejecutado en `pnpm test:e2e`                                            |

### Código Fuente (`src/`)

| Ruta                                    | Propósito                                                                                | Conecta con / Referenciado por                                                        |
| :-------------------------------------- | :--------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `src/app/globals.css`                   | Importa Tailwind v4 e instancia tokens `@theme` de Elizabethtown College                 | Importado por `src/app/layout.tsx`; documentado en `docs/DESIGN_SYSTEM.md`            |
| `src/app/layout.tsx`                    | Layout raíz Server Component (`Plus_Jakarta_Sans`, `Inter`, `MotionProvider`)            | Envuelve todas las rutas bajo `src/app/`; usa `src/shared/motion/motion-provider.tsx` |
| `src/app/page.tsx`                      | Landing inicial pública de JayDorm (`@etown.edu`, pilares, CTA `/login`)                 | Probada en `tests/integration/home.smoke.test.tsx` y `tests/e2e/smoke.spec.ts`        |
| `src/shared/motion/motion-provider.tsx` | Wrapper cliente `<MotionConfig reducedMotion="user">` de `motion/react`                  | Usado por `src/app/layout.tsx`                                                        |
| `src/shared/utils/cn.ts`                | Helper `cn()` combinando `clsx` y `tailwind-merge`                                       | Probado en `tests/unit/cn.test.ts`                                                    |
| `src/lib/env.ts`                        | Esquema Zod (`parseEnv`, `env`) para `NEXT_PUBLIC_API_MODE` y `NEXT_PUBLIC_API_BASE_URL` | Probado en `tests/unit/env.test.ts`                                                   |

### Suite de Verificación y Arquitectura (`tests/`)

| Ruta                                           | Propósito                                                                    | Conecta con / Referenciado por                         |
| :--------------------------------------------- | :--------------------------------------------------------------------------- | :----------------------------------------------------- |
| `tests/setup/vitest.setup.ts`                  | Registra `jest-dom`, `cleanup`, mocks de `next/font/google` y `motion/react` | Cargado por `vitest.config.ts`                         |
| `tests/setup/motion-mock.tsx`                  | Mock accesible de `motion/react` preservando roles y atributos en JSDOM      | Importado por `tests/setup/vitest.setup.ts`            |
| `tests/setup/a11y.ts`                          | Helper `expectNoA11yViolations` usando `axe-core` en JSDOM                   | Importado por `tests/integration/*.test.tsx`           |
| `tests/architecture/max-lines.test.ts`         | Guardia automático que falla si algún archivo propio excede 400 líneas       | Ejecutado en `pnpm test:unit` y `pnpm test`            |
| `tests/architecture/module-boundaries.test.ts` | Valida dirección estricta de dependencias y fronteras entre features         | Ejecutado en `pnpm test:unit` y `pnpm test`            |
| `tests/architecture/docs-sync.test.ts`         | Exige registro 1:1 de archivos en este catálogo y specs en `docs/features/`  | Lee `docs/FILE_CATALOG.md` y escanea `src/` y `tests/` |
| `tests/unit/cn.test.ts`                        | Tests unitarios de fusión y resolución de clases Tailwind                    | Cubre `src/shared/utils/cn.ts`                         |
| `tests/unit/env.test.ts`                       | Tests unitarios de validación de variables de entorno con Zod                | Cubre `src/lib/env.ts`                                 |
| `tests/integration/home.smoke.test.tsx`        | Test de flujo/a11y desde POV usuario para la landing `/`                     | Cubre `src/app/page.tsx` y `tests/setup/a11y.ts`       |
| `tests/e2e/smoke.spec.ts`                      | Test E2E Playwright + `@axe-core/playwright` sobre `/`                       | Ejecutado en `pnpm test:e2e`                           |

### Documentación Base (`docs/`)

| Ruta                            | Propósito                                                                   | Conecta con / Referenciado por                                         |
| :------------------------------ | :-------------------------------------------------------------------------- | :--------------------------------------------------------------------- |
| `docs/README.md`                | Índice maestro, estado del proyecto y protocolo de consulta/escritura       | Enlazado desde `AGENTS.md` y `README.md`                               |
| `docs/ARCHITECTURE.md`          | Capas modulares, fronteras de importación, patrón Repository y ADRs         | Validado por `tests/architecture/module-boundaries.test.ts`            |
| `docs/FILE_CATALOG.md`          | Inventario único de archivos, responsabilidades y conexiones                | Validado por `tests/architecture/docs-sync.test.ts`                    |
| `docs/DATA_FLOWS.md`            | Diagramas y paso a paso de los 6 flujos críticos del estudiante             | Referenciado por todos los docs de `docs/features/`                    |
| `docs/DESIGN_SYSTEM.md`         | Tokens Etown en Tailwind v4 `@theme`, tipografía, UI compartida y Motion    | Guía de `src/app/globals.css`, `src/shared/ui/` y `src/shared/motion/` |
| `docs/TESTING_AND_QUALITY.md`   | Protocolo TDD desde POV usuario, reglas ESLint/Prettier y guardias          | Define `pnpm test` y `pnpm test:e2e`                                   |
| `docs/API_CONTRACT.md`          | Contratos TS/REST frontend ↔ backend, catálogo de residencias y modo `mock` | Fuente para `src/domain/` y `src/lib/repositories/`                    |
| `docs/CHANGELOG.md`             | Bitácora cronológica obligatoria de cada cambio en `frontend/`              | Actualizado en cada tarea completada                                   |
| `docs/features/auth.md`         | Especificación de acceso exclusivo `@etown.edu` y verificación OTP          | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md`                         |
| `docs/features/onboarding.md`   | Especificación del wizard de 6 pasos (hábitos, residencia y pesos)          | Conecta con `DATA_FLOWS.md`, `DESIGN_SYSTEM.md`                        |
| `docs/features/discover.md`     | Especificación del _swipe deck_ ordenado por compatibilidad                 | Conecta con `DATA_FLOWS.md`, `DESIGN_SYSTEM.md`                        |
| `docs/features/matches-chat.md` | Especificación de match mutuo, bloqueo de chat y mensajería                 | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md`                         |
| `docs/features/profile.md`      | Especificación de edición de perfil, recálculo de afinidad y pausa          | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md`                         |

### Skills Instaladas (`.agents/skills/` — Gestionadas por `skills-lock.json`)

| Ruta (`SKILL.md`)                                     | Origen                                         | Uso Principal                                               |
| :---------------------------------------------------- | :--------------------------------------------- | :---------------------------------------------------------- |
| `.agents/skills/find-skills/SKILL.md`                 | `vercel-labs/skills`                           | Descubrimiento y evaluación de nuevas skills en `skills.sh` |
| `.agents/skills/tdd/SKILL.md`                         | `mattpocock/skills`                            | Disciplina TDD Red → Green → Refactor                       |
| `.agents/skills/vitest/SKILL.md`                      | `antfu/skills`                                 | Configuración, mocking y APIs de Vitest                     |
| `.agents/skills/playwright-best-practices/SKILL.md`   | `currents-dev/playwright-best-practices-skill` | Arquitectura E2E, locators resilientes y a11y               |
| `.agents/skills/next-best-practices/SKILL.md`         | `vercel-labs/openreview`                       | Convenciones App Router, RSC boundaries y routing Next.js   |
| `.agents/skills/vercel-react-best-practices/SKILL.md` | `vercel-labs/agent-skills`                     | Eliminación de waterfalls, rendimiento y bundles            |
| `.agents/skills/vercel-composition-patterns/SKILL.md` | `vercel-labs/agent-skills`                     | Composición escalable de componentes React 19               |
| `.agents/skills/tailwind-design-system/SKILL.md`      | `wshobson/agents`                              | Tailwind CSS v4 `@theme`, design tokens y variantes         |
| `.agents/skills/framer-motion-animator/SKILL.md`      | `patricio0312rev/skills`                       | Springs, `AnimatePresence`, gestos y reduced motion         |
| `.agents/skills/frontend-design/SKILL.md`             | `anthropics/skills`                            | Dirección visual editorial limpia y tipografía intencional  |
| `.agents/skills/web-design-guidelines/SKILL.md`       | `vercel-labs/agent-skills`                     | Auditoría de accesibilidad y lineamientos UI                |
| `.agents/skills/webapp-testing/SKILL.md`              | `anthropics/skills`                            | Inspección interactiva auxiliar con scripts Playwright      |

---

## 2. Arquitectura de Código Planificada `[Planificado — Fase 3+]`

Las siguientes rutas **aún no existen** y se registrarán en la Sección 1 conforme se creen bajo TDD en las Fases 3 a 7:

- **Rutas adicionales Next.js (`src/app/`) `[Planificado]`:** `(auth)/login/page.tsx`, `onboarding/page.tsx`, `(main)/layout.tsx`, `(main)/discover/page.tsx`, `(main)/matches/page.tsx`, `(main)/chat/[matchId]/page.tsx`, `(main)/profile/page.tsx`.
- **Dominio puro (`src/domain/`) `[Planificado]`:** `student/` (validación `@etown.edu` + Zod), `residence/` (9 residencias de Elizabethtown College + `no-preference`), `compatibility/` (motor de score 0–100% y desglose), `match/` (estado de match mutuo y regla de acceso al chat).
- **Features (`src/features/`) `[Planificado]`:** `auth/`, `onboarding/`, `discover/`, `matches/`, `chat/`, `profile/` (cada uno con `index.ts`, `components/`, `hooks/`, `types.ts`).
- **Compartidos adicionales (`src/shared/`) `[Planificado]`:** `ui/`, `motion/` (presets de swipe y transiciones), `layout/`, `hooks/`.
- **Infraestructura adicional (`src/lib/`) `[Planificado]`:** `api/`, `repositories/` (`mock` y `http`).
- **Tests funcionales y E2E `[Planificado]`:** `tests/integration/*.flow.test.tsx`, `tests/e2e/verification-and-onboarding.spec.ts`, `tests/e2e/swipe-and-match.spec.ts`, `tests/e2e/mutual-chat-gate.spec.ts`.
