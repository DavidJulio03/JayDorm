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

## [2026-12-10] Fase 10 — Unificación Dark Glassmorphism y Adopción de `Slider` en toda la App (TDD)

- **Resumen:** Se completó la Ronda 2 de rediseño unificando la estética Dark Glassmorphism (`.glass-panel`, `.glass-surface`, `outline-jay-sky`, `accent-jay-sky` y divisores `border-white/10`) en Landing, Auth, Onboarding, Matches, Chat y Profile. Se reemplazaron los últimos `<input type="range">` nativos por el nuevo componente accesible `<Slider>` en Onboarding (`StepWeights`) y Perfil (`ProfileResidenceWeights`), se rediseñó `ProfilePreviewCard` con estética fotográfica minimalista alineada con Discover, se blindó `Avatar` con `isRenderableImageSrc` para evitar errores al escribir URLs parciales, se corrigió el thumb del switch de pausa (`bg-white`) y se unificó la alineación horizontal de iconos en botones y enlaces CTA.
- **Archivos actualizados:**
  - `src/shared/ui/{avatar,index}.tsx`
  - `src/app/page.tsx`
  - `src/features/auth/components/{login-screen,etown-login-form}.tsx`
  - `src/features/onboarding/{components/onboarding-screen.tsx,components/onboarding-wizard.tsx,steps/*.tsx}`
  - `src/features/matches/components/{matches-workspace,match-list-card}.tsx`
  - `src/features/chat/components/{chat-header,chat-locked-state,icebreaker-bar,chat-message-list,chat-composer,peer-profile-modal}.tsx`
  - `src/features/profile/components/{profile-header,profile-pause-card,profile-habits-form,profile-residence-weights,profile-preview-card}.tsx`
  - `tests/integration/{onboarding,profile}.flow.test.tsx`
  - `docs/{DESIGN_SYSTEM,FILE_CATALOG,README,CHANGELOG}.md`, `docs/features/{auth,onboarding,matches-chat,profile}.md`
- **Verificación:** `pnpm format`, `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e`.

## [2026-12-10] Fase 9 — Rediseño Minimalista de Discover y Retratos Locales (TDD)

- **Resumen:** Se rediseñó `/discover` bajo TDD estricto para eliminar la saturación visual al buscar roommate: la tarjeta principal centra la fotografía universitaria local (`public/avatars/*.png`), nombre, `% Match`, badge `@etown.edu` y 4 mini-cards glass con punto semántico (`Sleep`, `Cleanliness`, `Noise`, `Residence`). El panel lateral permanente fue eliminado trasladando el desglose detallado de 4 dimensiones (`CompatibilityBreakdownPanel`) y biografía dentro del modal `Details`, y los filtros quedaron ocultos de forma colapsable detrás del botón `Filters`.
- **Archivos creados/actualizados:**
  - `public/avatars/{maya,elena,noah,chloe,liam,sofia,ethan}.png`
  - `src/lib/repositories/mock-seed.ts`
  - `src/features/discover/utils/habit-labels.ts`
  - `src/features/discover/components/{candidate-card,swipe-deck,discover-filters-bar,compatibility-breakdown-panel,candidate-detail-modal,match-celebration-modal,discover-workspace}.tsx`
  - `tests/integration/discover.flow.test.tsx`
  - `docs/features/discover.md`, `docs/FILE_CATALOG.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm format`, `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e`.

## [2026-12-10] Fase 8 — Fundaciones Dark Glassmorphism, Fix de `Button` y Nuevo `Slider` (TDD)

- **Resumen:** Se aplicó el sistema Dark Glassmorphism calibrado a WCAG 2 AA sobre lienzo `#05070D` en `src/app/globals.css` y todas las primitivas `src/shared/ui/` y `src/shared/layout/` (incluyendo `SidebarNav` lateral y dock móvil flotante `BottomNav`). Se corrigió el bug de apilamiento vertical de iconos en `Button` eliminando el `<span>` intermedio no flex, se creó la primitiva accesible `Slider` bajo TDD y se actualizaron divisores/contrastes mínimos en features existentes.
- **Archivos creados/actualizados:**
  - `src/app/globals.css`, `src/app/page.tsx`
  - `src/shared/ui/{avatar,badge,button,card,empty-state,index,input,modal,progress-bar,select,skeleton,slider}.tsx`
  - `src/shared/layout/{app-shell,bottom-nav,sidebar-nav}.tsx`
  - `src/features/{auth,chat,discover,matches,onboarding,profile}/components/*.tsx` (ajustes AA oscuro y divisores `border-white/10`)
  - `tests/integration/{ui-primitives,ui-forms-and-modal}.test.tsx`
  - `docs/{DESIGN_SYSTEM,FILE_CATALOG,README,CHANGELOG}.md`
- **Verificación:** `pnpm format`, `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e`.

## [2026-12-10] Fase 7 — Feature Profile (`/profile`), Suite E2E Completa y Auditoría Final (TDD)

- **Resumen:** Se completó la última fase del plan maestro de frontend implementando el módulo `src/features/profile/` y la ruta `/profile` bajo TDD desde el POV del usuario final, junto con los flujos E2E restantes en Playwright (`swipe-and-match.spec.ts` y `mutual-chat-gate.spec.ts`). El editor de perfil protege el correo `@etown.edu` en modo solo lectura, ofrece vista previa en tiempo real de la tarjeta Discover (`ProfilePreviewCard`), valida identidad/hábitos/pesos/residencias (máx. 3) con Zod recalculando de inmediato `/discover`, incluye el switch accesible **"Pause my profile (I found a roommate)"** preservando matches existentes y cierra sesión hacia `/login`.
- **Archivos creados/actualizados:**
  - `src/features/profile/{index.ts,types.ts,utils/profile-validation.ts,hooks/use-profile-editor.ts,components/profile-header.tsx,components/profile-preview-card.tsx,components/profile-pause-card.tsx,components/profile-residence-weights.tsx,components/profile-habits-form.tsx,components/profile-workspace.tsx}`
  - `src/app/(main)/profile/page.tsx`
  - `tests/integration/profile.flow.test.tsx`, `tests/e2e/swipe-and-match.spec.ts`, `tests/e2e/mutual-chat-gate.spec.ts`
  - `docs/FILE_CATALOG.md`, `docs/features/profile.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm format`, `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e` (4 specs × desktop/mobile con `@axe-core/playwright`).

## [2026-12-10] Fase 6 — Features Matches y Chat Condicionado a Match Mutuo (TDD)

- **Resumen:** Se implementaron los módulos `src/features/matches/` y `src/features/chat/` junto con las rutas `/matches` y `/chat/[matchId]` mediante TDD desde el POV del usuario final. Se garantiza el listado exclusivo de matches mutuos activos en `/matches`, bloqueo estricto sin compositor de mensajes para conversaciones inexistentes, pendientes o cerradas (`ChatLockedState`), _icebreakers_ generados desde afinidades reales, mensajería optimista con validación Zod y reintento ante fallos (`Retry`), vista modal rápida del perfil del roommate y flujo accesible de **Unmatch** con revocación inmediata.
- **Archivos creados/actualizados:**
  - `src/features/matches/{index.ts,types.ts,hooks/use-matches-list.ts,components/match-list-card.tsx,components/matches-workspace.tsx}`
  - `src/features/chat/{index.ts,types.ts,utils/chat-formatters.ts,hooks/use-match-chat.ts,components/chat-locked-state.tsx,components/chat-header.tsx,components/icebreaker-bar.tsx,components/chat-message-list.tsx,components/chat-composer.tsx,components/peer-profile-modal.tsx,components/unmatch-confirm-modal.tsx,components/chat-workspace.tsx}`
  - `src/app/(main)/matches/page.tsx`, `src/app/(main)/chat/[matchId]/page.tsx`
  - `tests/integration/match-chat.flow.test.tsx`
  - `docs/FILE_CATALOG.md`, `docs/features/matches-chat.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm format`, `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e`.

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

## [2026-12-10] Fase 3 — Dominio Puro y Design System UI/Motion (TDD)

- **Resumen:** Se implementaron mediante slices verticales TDD (Red → Green) los cuatro módulos de dominio puro (`residence` con las 10 opciones canónicas de Elizabethtown College, `student` con normalización y validación estricta `@etown.edu`, `compatibility` con ponderación transparente y ranking Discover, y `match` con candado de chat mutuo, esquema de mensajes e icebreakers), junto con los presets GPU-safe de Framer Motion (`shared/motion`) y las 10 primitivas accesibles del Design System (`shared/ui`).
- **Archivos creados/actualizados:**
  - `src/domain/residence/residences.ts`, `src/domain/residence/index.ts`
  - `src/domain/student/types.ts`, `src/domain/student/schemas.ts`, `src/domain/student/index.ts`
  - `src/domain/compatibility/types.ts`, `src/domain/compatibility/scorers.ts`, `src/domain/compatibility/engine.ts`, `src/domain/compatibility/index.ts`
  - `src/domain/match/types.ts`, `src/domain/match/rules.ts`, `src/domain/match/index.ts`
  - `src/shared/motion/presets.ts`, `src/shared/motion/index.ts`
  - `src/shared/ui/button.tsx`, `src/shared/ui/badge.tsx`, `src/shared/ui/card.tsx`, `src/shared/ui/avatar.tsx`, `src/shared/ui/input.tsx`, `src/shared/ui/select.tsx`, `src/shared/ui/progress-bar.tsx`, `src/shared/ui/empty-state.tsx`, `src/shared/ui/skeleton.tsx`, `src/shared/ui/modal.tsx`, `src/shared/ui/index.ts`
  - `tests/unit/domain/residence.test.ts`, `tests/unit/domain/student.test.ts`, `tests/unit/domain/compatibility.test.ts`, `tests/unit/domain/match.test.ts`, `tests/unit/motion-presets.test.ts`
  - `tests/integration/ui-primitives.test.tsx`, `tests/integration/ui-forms-and-modal.test.tsx`
  - `docs/FILE_CATALOG.md`, `docs/DESIGN_SYSTEM.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm test` (ESLint `--max-warnings=0`, Prettier, `tsc --noEmit` y Vitest con guardias arquitectónicos + `axe-core`), `pnpm build` y `pnpm test:e2e`.

## [2026-12-10] Regla #8 — Commit Obligatorio al Finalizar Cada Tarea

- **Resumen:** Se incorporó la Regla #8 en `AGENTS.md` (y su punto correspondiente en el Checklist Pre-Entrega) para exigir un commit atómico en Git limitado a `frontend/` una vez terminada, documentada y verificada cada tarea, siguiendo el formato Conventional Commits + Gitmoji del repositorio y manteniendo `git push` solo bajo solicitud explícita del usuario.
- **Archivos creados/actualizados:**
  - `AGENTS.md`
  - `docs/CHANGELOG.md`
- **Verificación:** `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit` y Vitest con guardias `max-lines`, `module-boundaries` y `docs-sync`).

## [2026-12-10] Fase 5 — Feature Discover (`swipe deck` Ordenado por Compatibilidad)

- **Resumen:** Se implementó el módulo completo `src/features/discover/` y la ruta `/discover` mediante TDD desde el POV del usuario final, con ordenamiento estricto descendente por `% Match`, gestos táctiles con Framer Motion (`drag="x"`, `useMotionValue`, `useTransform`, `SPRING_CARD`), botones accesibles (`Pass`, `Details`, `Like`), atajos de teclado protegidos (`ArrowLeft`, `ArrowRight`, `ArrowUp`), panel lateral de desglose en 4 dimensiones, barra de filtros por residencia Etown/año/puntaje mínimo, modal accesible de perfil completo con restauración de foco, modal de celebración de Match Mutuo hacia `/chat/[matchId]`, y soporte de `MotionValue`/`useTransform` en `tests/setup/motion-mock.tsx`.
- **Archivos creados/actualizados:**
  - `src/features/discover/{index.ts,types.ts,utils/habit-labels.ts,hooks/use-discover-deck.ts}`
  - `src/features/discover/components/{discover-workspace,discover-filters-bar,swipe-deck,candidate-card,compatibility-breakdown-panel,candidate-detail-modal,match-celebration-modal}.tsx`
  - `src/app/(main)/discover/page.tsx`
  - `tests/setup/motion-mock.tsx`, `tests/integration/discover.flow.test.tsx`
  - `docs/FILE_CATALOG.md`, `docs/features/discover.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm test` (ESLint `--max-warnings=0`, Prettier `--check .`, `tsc --noEmit`, Vitest con `axe-core` y guardias arquitectónicos), `pnpm build` y `pnpm test:e2e`.

## [2026-12-10] Fase 4 — Repositorios (Mock/HTTP), AppShell, Auth `@etown.edu` y Onboarding (TDD)

- **Resumen:** Se implementó la capa desacoplada de repositorios (`mock` con persistencia segura y `http` tipado contra `docs/API_CONTRACT.md`), `SessionProvider` en el layout raíz, el shell de navegación responsivo (`AppShell`, `SidebarNav`, `BottomNav`), el flujo completo de verificación exclusiva `@etown.edu` + OTP (`/login` y `AuthGate` para rutas protegidas) y el wizard guiado de onboarding de 6 pasos (`/onboarding`). También se estabilizó la caché por tag en `tests/setup/motion-mock.tsx` para evitar desmontajes durante escritura controlada en tests de formularios animados, se configuró el reporter de Playwright en `playwright.config.ts` (`[['list'], ['html', { open: 'never' }]]`) y se ajustó `--color-match-high` a `#047857` para garantizar contraste WCAG 2 AA sobre botones `match`.
- **Archivos creados/actualizados:**
  - `playwright.config.ts`, `src/app/globals.css`, `docs/DESIGN_SYSTEM.md`
  - `src/lib/api/http-client.ts`, `src/lib/repositories/{types,mock-seed,mock-storage,mock-repository,http-repository,index}.ts`, `src/lib/session/{session-context.tsx,index.ts}`
  - `src/shared/layout/{nav-items.ts,sidebar-nav.tsx,bottom-nav.tsx,app-shell.tsx,index.ts}`
  - `src/features/auth/{types.ts,hooks/use-etown-auth.ts,components/etown-login-form.tsx,components/auth-gate.tsx,components/login-screen.tsx,index.ts}`
  - `src/features/onboarding/{types.ts,utils/onboarding-validation.ts,hooks/use-onboarding-wizard.ts,steps/*.tsx,components/onboarding-wizard.tsx,components/onboarding-screen.tsx,index.ts}`
  - `src/app/layout.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/onboarding/page.tsx`, `src/app/(main)/{layout.tsx,protected-shell.tsx,discover/page.tsx}`
  - `tests/setup/motion-mock.tsx`, `tests/unit/repositories/mock-repository.test.ts`, `tests/integration/{app-shell.test.tsx,auth.flow.test.tsx,onboarding.flow.test.tsx}`, `tests/e2e/verification-and-onboarding.spec.ts`
  - `docs/FILE_CATALOG.md`, `docs/features/{auth,onboarding}.md`, `docs/README.md`, `docs/CHANGELOG.md`
- **Verificación:** `pnpm test` (ESLint `--max-warnings=0`, Prettier, `tsc --noEmit` y Vitest con `axe-core` + guardias arquitectónicos), `pnpm build` y `pnpm test:e2e` en desktop y mobile.
