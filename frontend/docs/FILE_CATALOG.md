# Catálogo de Archivos — Frontend de JayDorm

> **Regla Zero-Drift:** Todo archivo nuevo, renombrado o eliminado en `frontend/` debe actualizarse aquí en el mismo turno. Los agentes deben consultar este índice antes de buscar código manualmente.

---

## 1. Inventario Real Actual (Fase 1)

### Raíz de `frontend/` y Gobernanza

| Ruta | Propósito | Conecta con / Referenciado por |
| :--- | :--- | :--- |
| `AGENTS.md` | Constitución operativa con reglas obligatorias para agentes (Docs-First, Zero-Drift, TDD, `<= 400` líneas, lint integrado) | Leído por todo agente IA; enlazado desde `README.md` y `docs/README.md` |
| `README.md` | Guía rápida de entrada y estructura para desarrolladores humanos | Referencia `AGENTS.md` y `docs/README.md` |
| `skills-lock.json` | Lockfile v2 de skills externas instaladas mediante `npx skills` | Gestionado por CLI `npx skills`; respalda `.agents/skills/` |

### Documentación Base (`docs/`)

| Ruta | Propósito | Conecta con / Referenciado por |
| :--- | :--- | :--- |
| `docs/README.md` | Índice maestro y guía de navegación rápida para agentes | Enlazado desde `AGENTS.md` y `README.md` |
| `docs/ARCHITECTURE.md` | Capas modulares, fronteras de importación, patrón Repository y ADRs | Consultado antes de diseñar o mover archivos; validado en Fase 2+ |
| `docs/FILE_CATALOG.md` | Inventario único de todos los archivos, responsabilidades y conexiones | Validado por `tests/architecture/docs-sync.test.ts` (Fase 2+) |
| `docs/DATA_FLOWS.md` | Diagramas y paso a paso de los 6 flujos críticos del estudiante | Referenciado por todos los docs de `docs/features/` |
| `docs/DESIGN_SYSTEM.md` | Tokens Etown en Tailwind v4 `@theme`, tipografía, UI compartida y Framer Motion | Guía de implementación para `src/app/globals.css`, `src/shared/ui/` y `src/shared/motion/` |
| `docs/TESTING_AND_QUALITY.md` | Protocolo TDD desde POV usuario, reglas ESLint/Prettier y guardias | Define el pipeline `pnpm test` y `pnpm test:e2e` |
| `docs/API_CONTRACT.md` | Contratos TS/REST frontend ↔ backend, catálogo de residencias y modo `mock` | Fuente para `src/domain/` y `src/lib/repositories/` |
| `docs/CHANGELOG.md` | Bitácora cronológica obligatoria de cada cambio en `frontend/` | Actualizado en cada tarea completada |
| `docs/features/auth.md` | Especificación de acceso exclusivo `@etown.edu` y verificación OTP | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md` |
| `docs/features/onboarding.md` | Especificación del wizard de 6 pasos (hábitos, residencia y pesos) | Conecta con `DATA_FLOWS.md`, `DESIGN_SYSTEM.md` |
| `docs/features/discover.md` | Especificación del *swipe deck* ordenado por compatibilidad | Conecta con `DATA_FLOWS.md`, `DESIGN_SYSTEM.md` |
| `docs/features/matches-chat.md` | Especificación de match mutuo, bloqueo de chat y mensajería | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md` |
| `docs/features/profile.md` | Especificación de edición de perfil, recálculo de afinidad y pausa | Conecta con `DATA_FLOWS.md`, `API_CONTRACT.md` |

### Skills Instaladas (`.agents/skills/` — Gestionadas por `skills-lock.json`)

> Cada paquete bajo `.agents/skills/<nombre>/` contiene su `SKILL.md` principal y carpetas auxiliares (`rules/`, `references/`, `scripts/` o `examples/` según el paquete). No se editan manualmente.

| Ruta (`SKILL.md`) | Origen | Uso Principal |
| :--- | :--- | :--- |
| `.agents/skills/find-skills/SKILL.md` | `vercel-labs/skills` | Descubrimiento y evaluación de nuevas skills en `skills.sh` |
| `.agents/skills/tdd/SKILL.md` | `mattpocock/skills` | Disciplina TDD Red → Green → Refactor (con `mocking.md`, `tests.md`) |
| `.agents/skills/vitest/SKILL.md` | `antfu/skills` | Configuración, mocking y APIs de Vitest (`references/`) |
| `.agents/skills/playwright-best-practices/SKILL.md` | `currents-dev/playwright-best-practices-skill` | Arquitectura E2E, locators resilientes y a11y (`core/`, `advanced/`, `architecture/`) |
| `.agents/skills/next-best-practices/SKILL.md` | `vercel-labs/openreview` | Convenciones App Router, RSC boundaries y routing Next.js (18 guías `.md`) |
| `.agents/skills/vercel-react-best-practices/SKILL.md` | `vercel-labs/agent-skills` | Eliminación de waterfalls, rendimiento y bundles (`rules/`) |
| `.agents/skills/vercel-composition-patterns/SKILL.md` | `vercel-labs/agent-skills` | Composición escalable de componentes React 19 (`rules/`) |
| `.agents/skills/tailwind-design-system/SKILL.md` | `wshobson/agents` | Tailwind CSS v4 `@theme`, design tokens y variantes (`references/`) |
| `.agents/skills/framer-motion-animator/SKILL.md` | `patricio0312rev/skills` | Springs, `AnimatePresence`, gestos y reduced motion |
| `.agents/skills/frontend-design/SKILL.md` | `anthropics/skills` | Dirección visual editorial limpia y tipografía intencional |
| `.agents/skills/web-design-guidelines/SKILL.md` | `vercel-labs/agent-skills` | Auditoría de accesibilidad y lineamientos UI (`references/`) |
| `.agents/skills/webapp-testing/SKILL.md` | `anthropics/skills` | Inspección interactiva auxiliar con scripts Playwright (`scripts/`, `examples/`) |

---

## 2. Arquitectura de Código Planificada `[Planificado — Fase 2+]`

Las siguientes rutas **aún no existen** y se registrarán en la Sección 1 conforme se creen bajo TDD en las Fases 2 a 7:

- **Configuración raíz `[Planificado]`:** `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `prettier.config.mjs`, `vitest.config.ts`, `playwright.config.ts`.
- **Rutas Next.js (`src/app/`) `[Planificado]`:** `layout.tsx`, `globals.css`, `page.tsx`, `(auth)/login/page.tsx`, `onboarding/page.tsx`, `(main)/layout.tsx`, `(main)/discover/page.tsx`, `(main)/matches/page.tsx`, `(main)/chat/[matchId]/page.tsx`, `(main)/profile/page.tsx`.
- **Dominio puro (`src/domain/`) `[Planificado]`:** `student/` (validación `@etown.edu` + Zod), `residence/` (9 residencias de Elizabethtown College + `no-preference`), `compatibility/` (motor de score 0–100% y desglose), `match/` (estado de match mutuo y regla de acceso al chat).
- **Features (`src/features/`) `[Planificado]`:** `auth/`, `onboarding/`, `discover/`, `matches/`, `chat/`, `profile/` (cada uno con `index.ts`, `components/`, `hooks/`, `types.ts`).
- **Compartidos (`src/shared/`) `[Planificado]`:** `ui/`, `motion/`, `layout/`, `hooks/`, `utils/`.
- **Infraestructura (`src/lib/`) `[Planificado]`:** `env.ts`, `api/`, `repositories/` (`mock` y `http`).
- **Tests (`tests/`) `[Planificado]`:** `setup/`, `architecture/` (`max-lines.test.ts`, `module-boundaries.test.ts`, `docs-sync.test.ts`), `integration/*.flow.test.tsx`, `e2e/*.spec.ts`.
