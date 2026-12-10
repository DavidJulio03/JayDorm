# Catálogo de Archivos — Frontend de JayDorm

> **Regla Zero-Drift:** Todo archivo nuevo, renombrado o eliminado en `frontend/` debe actualizarse aquí en el mismo turno. Los agentes deben consultar este índice antes de buscar código manualmente.

---

## 1. Inventario Real Actual (Fase 5)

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

| Ruta                                                                 | Propósito                                                                                           | Conecta con / Referenciado por                                                                |
| :------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `src/app/globals.css`                                                | Importa Tailwind v4 e instancia tokens `@theme` de Elizabethtown College                            | Importado por `src/app/layout.tsx`; documentado en `docs/DESIGN_SYSTEM.md`                    |
| `src/app/layout.tsx`                                                 | Layout raíz Server Component (`Plus_Jakarta_Sans`, `Inter`, `SessionProvider`, `MotionProvider`)    | Envuelve todas las rutas bajo `src/app/`; usa `src/lib/session/` y `src/shared/motion/`       |
| `src/app/page.tsx`                                                   | Landing inicial pública de JayDorm (`@etown.edu`, pilares, CTA `/login`)                            | Probada en `tests/integration/home.smoke.test.tsx` y `tests/e2e/smoke.spec.ts`                |
| `src/app/(auth)/login/page.tsx`                                      | Ruta pública `/login` con metadatos y `<LoginScreen />`                                             | Delega en `src/features/auth/index.ts`                                                        |
| `src/app/onboarding/page.tsx`                                        | Ruta protegida `/onboarding` con metadatos y `<OnboardingScreen />`                                 | Delega en `src/features/onboarding/index.ts`                                                  |
| `src/app/(main)/protected-shell.tsx`                                 | Wrapper cliente que combina `AuthGate` + `useSession` + `AppShell`                                  | Usado por `src/app/(main)/layout.tsx`; conecta `src/features/auth/`, `lib/` y `shared/`       |
| `src/app/(main)/layout.tsx`                                          | Layout Server Component del grupo protegido `(main)`                                                | Envuelve `/discover` y futuras rutas protegidas con `ProtectedShell`                          |
| `src/app/(main)/discover/page.tsx`                                   | Ruta `/discover` que renderiza `<DiscoverWorkspace />` desde `src/features/discover/`               | Envuelta por `src/app/(main)/layout.tsx`; delega en `src/features/discover/index.ts`          |
| `src/shared/layout/nav-items.ts`                                     | Definición `MAIN_NAV_ITEMS` (`Discover`, `Matches`, `Chat`, `Profile`) e `isNavItemActive`          | Compartido por `sidebar-nav.tsx` y `bottom-nav.tsx`                                           |
| `src/shared/layout/sidebar-nav.tsx`                                  | Barra lateral fija de escritorio (`>= 768px`) con identidad verificada y logout                     | Renderizado por `src/shared/layout/app-shell.tsx`                                             |
| `src/shared/layout/bottom-nav.tsx`                                   | Barra de navegación inferior móvil (`< 768px`) con 4 rutas principales                              | Renderizado por `src/shared/layout/app-shell.tsx`                                             |
| `src/shared/layout/app-shell.tsx`                                    | Shell responsivo (`SidebarNav` + `<main>` + `BottomNav`) desacoplado de sesión                      | Exportado por `src/shared/layout/index.ts`; probado en `app-shell.test.tsx`                   |
| `src/shared/layout/index.ts`                                         | API pública del shell de navegación                                                                 | Consumido por `src/app/(main)/protected-shell.tsx`                                            |
| `src/lib/api/http-client.ts`                                         | Cliente `fetch` tipado `requestJson` y clase `ApiError` contra `NEXT_PUBLIC_API_BASE_URL`           | Usado por `src/lib/repositories/http-repository.ts`                                           |
| `src/lib/repositories/types.ts`                                      | Interfaces `AuthRepository`, `ProfileRepository`, `DiscoverRepository`, `MatchChatRepository`       | Contrato espejo de `docs/API_CONTRACT.md`                                                     |
| `src/lib/repositories/mock-seed.ts`                                  | Semillas Etown (`MOCK_OTP_CODE`, `MOCK_PEERS`, match activo y pendiente iniciales)                  | Consumido por `src/lib/repositories/mock-repository.ts`                                       |
| `src/lib/repositories/mock-storage.ts`                               | Persistencia segura en `localStorage` con respaldo en memoria para modo `mock`                      | Consumido por `src/lib/repositories/mock-repository.ts`                                       |
| `src/lib/repositories/mock-repository.ts`                            | Repositorios `mock` usando reglas puras de `src/domain/`                                            | Probado en `tests/unit/repositories/mock-repository.test.ts`                                  |
| `src/lib/repositories/http-repository.ts`                            | Adaptador HTTP REST completo para `NEXT_PUBLIC_API_MODE=api`                                        | Usa `src/lib/api/http-client.ts`                                                              |
| `src/lib/repositories/index.ts`                                      | Fábrica `getRepositories()` y re-exports públicos de repositorios                                   | Consumido por `src/lib/session/session-context.tsx` y tests                                   |
| `src/lib/session/session-context.tsx`                                | Contexto cliente `SessionProvider` y hook `useSession` para estado de sesión y perfil               | Envuelve la app desde `src/app/layout.tsx`; usado por `features/`                             |
| `src/lib/session/index.ts`                                           | API pública del módulo de sesión                                                                    | Consumido por `app/`, `features/auth/` y `features/onboarding/`                               |
| `src/features/auth/types.ts`                                         | Tipos `AuthStep`, `AuthGateMode` y props de formulario                                              | Usado en `src/features/auth/`                                                                 |
| `src/features/auth/hooks/use-etown-auth.ts`                          | Hook de normalización `@etown.edu`, solicitud/verificación OTP y reenvío                            | Usa `src/domain/student/` y `src/lib/session/`                                                |
| `src/features/auth/components/etown-login-form.tsx`                  | Formulario animado de 2 pasos (`@etown.edu` + OTP de 6 dígitos) con alertas accesibles              | Exportado por `src/features/auth/index.ts`                                                    |
| `src/features/auth/components/auth-gate.tsx`                         | Guardia declarativo por estado de sesión y `onboardingCompleted`                                    | Protege `/login`, `/onboarding` y `(main)`                                                    |
| `src/features/auth/components/login-screen.tsx`                      | Pantalla `/login` con `AuthGate mode="guest-only"` y `EtownLoginForm`                               | Renderizado por `src/app/(auth)/login/page.tsx`                                               |
| `src/features/auth/index.ts`                                         | API pública del feature `auth`                                                                      | Probado en `tests/integration/auth.flow.test.tsx`                                             |
| `src/features/onboarding/types.ts`                                   | Tipos `OnboardingDraft`, `OnboardingStepIndex` y errores por paso                                   | Usado en `src/features/onboarding/`                                                           |
| `src/features/onboarding/utils/onboarding-validation.ts`             | Metadatos de 6 pasos, `toggleResidenceSelection`, validadores y patch a perfil                      | Usa `src/domain/residence/` y `src/domain/compatibility/`                                     |
| `src/features/onboarding/hooks/use-onboarding-wizard.ts`             | Estado del wizard, borrador en `localStorage` y guardado en `useSession`                            | Usado por `onboarding-wizard.tsx`                                                             |
| `src/features/onboarding/steps/step-about-you.tsx`                   | Paso 1: nombre, año académico, major, bio corta y avatar opcional                                   | Renderizado por `onboarding-wizard.tsx`                                                       |
| `src/features/onboarding/steps/step-sleep.tsx`                       | Paso 2: horario de sueño y sensibilidad a luz/alarmas                                               | Renderizado por `onboarding-wizard.tsx`                                                       |
| `src/features/onboarding/steps/step-cleanliness.tsx`                 | Paso 3: escala 1–5 de limpieza y orden en espacios comunes                                          | Renderizado por `onboarding-wizard.tsx`                                                       |
| `src/features/onboarding/steps/step-noise-guests.tsx`                | Paso 4: nivel de ruido preferido y política de visitas                                              | Renderizado por `onboarding-wizard.tsx`                                                       |
| `src/features/onboarding/steps/step-residence.tsx`                   | Paso 5: selección priorizada (máx. 3 o flexible) de residencias de Etown                            | Usa `ETOWN_RESIDENCES` de `src/domain/residence/`                                             |
| `src/features/onboarding/steps/step-weights.tsx`                     | Paso 6: pesos de compatibilidad con presets y cálculo en vivo %                                     | Usa `normalizeWeights` de `src/domain/compatibility/`                                         |
| `src/features/onboarding/components/onboarding-wizard.tsx`           | Contenedor animado con `ProgressBar`, foco en encabezado y navegación por pasos                     | Exportado por `src/features/onboarding/index.ts`                                              |
| `src/features/onboarding/components/onboarding-screen.tsx`           | Pantalla `/onboarding` envuelta en `AuthGate`                                                       | Renderizado por `src/app/onboarding/page.tsx`                                                 |
| `src/features/onboarding/index.ts`                                   | API pública del feature `onboarding`                                                                | Probado en `tests/integration/onboarding.flow.test.tsx`                                       |
| `src/features/discover/types.ts`                                     | Tipos `DiscoverStatus`, `DiscoverFilterState` y mapeadores a `DiscoverFilters`                      | Usado en `src/features/discover/`                                                             |
| `src/features/discover/utils/habit-labels.ts`                        | Mapas legibles de hábitos/dimensiones, etiquetas Etown y `buildHabitChips`                          | Usa `src/domain/residence/`, `src/domain/student/` y `src/domain/compatibility/`              |
| `src/features/discover/hooks/use-discover-deck.ts`                   | Hook cliente de cola ordenada, filtros, swipes optimistas, atajos de teclado y modales              | Usa `src/lib/session/` y `src/domain/`                                                        |
| `src/features/discover/components/discover-filters-bar.tsx`          | Barra de filtros por residencia Etown, año académico y puntaje mínimo con reset                     | Renderizado por `discover-workspace.tsx`                                                      |
| `src/features/discover/components/candidate-card.tsx`                | Tarjeta de perfil con badge `@etown.edu`, `% Match` y chips de 4 dimensiones                        | Renderizado por `swipe-deck.tsx`                                                              |
| `src/features/discover/components/swipe-deck.tsx`                    | Deck interactivo Framer Motion (`drag="x"`, sellos `MATCH`/`PASS`, botones `Pass`/`Details`/`Like`) | Usa `src/shared/motion/` y `candidate-card.tsx`                                               |
| `src/features/discover/components/compatibility-breakdown-panel.tsx` | Panel lateral con desglose numérico y highlights de las 4 dimensiones                               | Renderizado por `discover-workspace.tsx`                                                      |
| `src/features/discover/components/candidate-detail-modal.tsx`        | Modal accesible con bio completa, residencias Etown priorizadas y hábitos detallados                | Usa `Modal` de `src/shared/ui/`                                                               |
| `src/features/discover/components/match-celebration-modal.tsx`       | Modal de celebración de Match Mutuo con acceso directo a `/chat/[matchId]`                          | Usa `Modal` de `src/shared/ui/`                                                               |
| `src/features/discover/components/discover-workspace.tsx`            | Orquestador `/discover` con estados `loading`, `error`, `empty` y layout responsivo                 | Exportado por `src/features/discover/index.ts`                                                |
| `src/features/discover/index.ts`                                     | API pública del feature `discover`                                                                  | Consumido por `src/app/(main)/discover/page.tsx` y `tests/integration/discover.flow.test.tsx` |
| `src/shared/motion/motion-provider.tsx`                              | Wrapper cliente `<MotionConfig reducedMotion="user">` de `motion/react`                             | Usado por `src/app/layout.tsx`                                                                |
| `src/shared/utils/cn.ts`                                             | Helper `cn()` combinando `clsx` y `tailwind-merge`                                                  | Probado en `tests/unit/cn.test.ts`                                                            |
| `src/lib/env.ts`                                                     | Esquema Zod (`parseEnv`, `env`) para `NEXT_PUBLIC_API_MODE` y `NEXT_PUBLIC_API_BASE_URL`            | Probado en `tests/unit/env.test.ts`                                                           |
| `src/domain/residence/residences.ts`                                 | Catálogo oficial de 10 opciones de residencia de Etown y `normalizePreferredResidences`             | Exportado por `src/domain/residence/index.ts`                                                 |
| `src/domain/residence/index.ts`                                      | API pública del dominio de residencias                                                              | Usado por `src/domain/student/` y `src/domain/compatibility/`                                 |
| `src/domain/student/types.ts`                                        | Tipos de estudiante, hábitos de convivencia y perfil público                                        | Exportado por `src/domain/student/index.ts`                                                   |
| `src/domain/student/schemas.ts`                                      | Validación estricta `@etown.edu`, OTP, hábitos, pesos y `toPublicStudentProfile`                    | Probado en `tests/unit/domain/student.test.ts`                                                |
| `src/domain/student/index.ts`                                        | API pública del dominio de estudiante                                                               | Usado por `src/domain/compatibility/` y `src/domain/match/`                                   |
| `src/domain/compatibility/types.ts`                                  | Tipos de desglose de dimensiones y `DiscoverCandidate`                                              | Exportado por `src/domain/compatibility/index.ts`                                             |
| `src/domain/compatibility/scorers.ts`                                | Calculadores puros de sueño, limpieza, ruido e invitados y residencia Etown                         | Usado por `src/domain/compatibility/engine.ts`                                                |
| `src/domain/compatibility/engine.ts`                                 | `normalizeWeights`, `calculateCompatibility` y `rankDiscoverCandidates`                             | Probado en `tests/unit/domain/compatibility.test.ts`                                          |
| `src/domain/compatibility/index.ts`                                  | API pública del motor de compatibilidad                                                             | Consumido por features y tests de dominio                                                     |
| `src/domain/match/types.ts`                                          | Tipos de `MutualMatch`, `ChatMessage`, `SwipeDecision` y elegibilidad                               | Exportado por `src/domain/match/index.ts`                                                     |
| `src/domain/match/rules.ts`                                          | Candado `canOpenMatchChat`, `chatMessageBodySchema` y `buildChatIcebreakers`                        | Probado en `tests/unit/domain/match.test.ts`                                                  |
| `src/domain/match/index.ts`                                          | API pública del dominio de match y chat                                                             | Consumido por futuros módulos `matches` y `chat`                                              |
| `src/shared/motion/presets.ts`                                       | `SPRING_CARD`, `SWIPE_THRESHOLDS`, `getSwipeDirection`, `MATCH_POP`, `getStepTransition`            | Exportado por `src/shared/motion/index.ts`; usado por `src/shared/ui/modal.tsx`               |
| `src/shared/motion/index.ts`                                         | API pública de `MotionProvider` y presets de Framer Motion                                          | Usado por `src/shared/ui/` y probado en `tests/unit/motion-presets.test.ts`                   |
| `src/shared/ui/button.tsx`                                           | Botón accesible con 5 variantes, tamaños e indicador `isLoading`                                    | Exportado por `src/shared/ui/index.ts`; usado por `empty-state.tsx`                           |
| `src/shared/ui/badge.tsx`                                            | Badges `@etown.edu`, `% Match` semántico (`high`/`mid`/`low`), residencia y neutral                 | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/card.tsx`                                             | Contenedor de superficie elevada con tag semántico configurable                                     | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/avatar.tsx`                                           | Avatar con `next/image` (`unoptimized`) y respaldo automático por iniciales                         | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/input.tsx`                                            | Campo de texto con `<label>`, `hint`, `error` (`role="alert"`) y `aria-describedby`                 | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/select.tsx`                                           | Selector accesible con `<label>`, opciones, `hint` y `error`                                        | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/progress-bar.tsx`                                     | Barra de progreso accesible (`role="progressbar"`) para pasos del wizard                            | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/empty-state.tsx`                                      | Estado vacío centrado con título, descripción y acción opcional                                     | Usa `src/shared/ui/button.tsx`; exportado por `src/shared/ui/index.ts`                        |
| `src/shared/ui/skeleton.tsx`                                         | Marcador de carga decorativo (`aria-hidden="true"`)                                                 | Exportado por `src/shared/ui/index.ts`                                                        |
| `src/shared/ui/modal.tsx`                                            | Diálogo animado accesible con cierre `Escape`/backdrop y restauración de foco                       | Usa `src/shared/motion/index.ts`; exportado por `src/shared/ui/index.ts`                      |
| `src/shared/ui/index.ts`                                             | API pública de primitivas del Design System                                                         | Probado en `tests/integration/ui-*.test.tsx`                                                  |

### Suite de Verificación y Arquitectura (`tests/`)

| Ruta                                              | Propósito                                                                                   | Conecta con / Referenciado por                         |
| :------------------------------------------------ | :------------------------------------------------------------------------------------------ | :----------------------------------------------------- |
| `tests/setup/vitest.setup.ts`                     | Registra `jest-dom`, `cleanup`, mocks de `next/font/google` y `motion/react`                | Cargado por `vitest.config.ts`                         |
| `tests/setup/motion-mock.tsx`                     | Mock accesible de `motion/react` con caché por tag para preservar identidad y foco en JSDOM | Importado por `tests/setup/vitest.setup.ts`            |
| `tests/setup/a11y.ts`                             | Helper `expectNoA11yViolations` usando `axe-core` en JSDOM                                  | Importado por `tests/integration/*.test.tsx`           |
| `tests/architecture/max-lines.test.ts`            | Guardia automático que falla si algún archivo propio excede 400 líneas                      | Ejecutado en `pnpm test:unit` y `pnpm test`            |
| `tests/architecture/module-boundaries.test.ts`    | Valida dirección estricta de dependencias y fronteras entre features                        | Ejecutado en `pnpm test:unit` y `pnpm test`            |
| `tests/architecture/docs-sync.test.ts`            | Exige registro 1:1 de archivos en este catálogo y specs en `docs/features/`                 | Lee `docs/FILE_CATALOG.md` y escanea `src/` y `tests/` |
| `tests/unit/cn.test.ts`                           | Tests unitarios de fusión y resolución de clases Tailwind                                   | Cubre `src/shared/utils/cn.ts`                         |
| `tests/unit/env.test.ts`                          | Tests unitarios de validación de variables de entorno con Zod                               | Cubre `src/lib/env.ts`                                 |
| `tests/unit/repositories/mock-repository.test.ts` | Tests unitarios del contrato `Mock`: auth `@etown.edu`, Discover ordenado y candado de chat | Cubre `src/lib/repositories/`                          |
| `tests/unit/domain/residence.test.ts`             | Tests de catálogo Etown, validación y normalización de residencias                          | Cubre `src/domain/residence/`                          |
| `tests/unit/domain/student.test.ts`               | Tests de normalización `@etown.edu`, OTP, hábitos, pesos y vista pública                    | Cubre `src/domain/student/`                            |
| `tests/unit/domain/compatibility.test.ts`         | Tests de pesos, 4 dimensiones de compatibilidad y ranking Discover                          | Cubre `src/domain/compatibility/`                      |
| `tests/unit/domain/match.test.ts`                 | Tests de candado de match mutuo, validación de mensajes e icebreakers                       | Cubre `src/domain/match/`                              |
| `tests/unit/motion-presets.test.ts`               | Tests de umbrales swipe, `getSwipeDirection` y propiedades GPU-safe                         | Cubre `src/shared/motion/`                             |
| `tests/integration/home.smoke.test.tsx`           | Test de flujo/a11y desde POV usuario para la landing `/`                                    | Cubre `src/app/page.tsx` y `tests/setup/a11y.ts`       |
| `tests/integration/ui-primitives.test.tsx`        | Tests de interacción y a11y para `Button`, `Badge`, `Card`, `Avatar`, etc.                  | Cubre `src/shared/ui/` y `tests/setup/a11y.ts`         |
| `tests/integration/ui-forms-and-modal.test.tsx`   | Tests de `Input`, `Select` y ciclo completo de foco/cierre en `Modal`                       | Cubre `src/shared/ui/` y `tests/setup/a11y.ts`         |
| `tests/integration/app-shell.test.tsx`            | Tests de `AppShell`, `SidebarNav`, `BottomNav`, `aria-current` y a11y                       | Cubre `src/shared/layout/` y `tests/setup/a11y.ts`     |
| `tests/integration/auth.flow.test.tsx`            | Tests de flujo `@etown.edu`, OTP, errores, redirecciones y `AuthGate` + a11y                | Cubre `src/features/auth/`                             |
| `tests/integration/onboarding.flow.test.tsx`      | Tests de wizard 6 pasos, validaciones, límite de 3 residencias Etown y a11y                 | Cubre `src/features/onboarding/`                       |
| `tests/integration/discover.flow.test.tsx`        | Tests de ordenamiento `% Match`, Pass/Like, Match Mutuo, detalle `Escape`, filtros y a11y   | Cubre `src/features/discover/`                         |
| `tests/e2e/smoke.spec.ts`                         | Test E2E Playwright + `@axe-core/playwright` sobre `/`                                      | Ejecutado en `pnpm test:e2e`                           |
| `tests/e2e/verification-and-onboarding.spec.ts`   | Test E2E Playwright + `@axe-core/playwright` de `/login` → `/onboarding` → `/discover`      | Ejecutado en `pnpm test:e2e`                           |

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

## 2. Arquitectura de Código Planificada `[Planificado — Fase 6+]`

Las siguientes rutas **aún no existen** y se registrarán en la Sección 1 conforme se creen bajo TDD en las Fases 6 y 7:

- **Rutas adicionales Next.js (`src/app/`) `[Planificado]`:** `(main)/matches/page.tsx`, `(main)/chat/[matchId]/page.tsx`, `(main)/profile/page.tsx`.
- **Features (`src/features/`) `[Planificado]`:** `matches/`, `chat/`, `profile/` (cada uno con `index.ts`, `components/`, `hooks/`, `types.ts`).
- **Tests funcionales y E2E `[Planificado]`:** `tests/integration/{match-chat,profile}.flow.test.tsx`, `tests/e2e/swipe-and-match.spec.ts`, `tests/e2e/mutual-chat-gate.spec.ts`.
