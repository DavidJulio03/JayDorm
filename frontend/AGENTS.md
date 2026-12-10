# AGENTS.md — Constitución Operativa del Frontend de JayDorm

> **JayDorm** es una plataforma de emparejamiento de roommates estilo _swipe_ exclusiva para estudiantes verificados de **Elizabethtown College (`@etown.edu`)**. Los perfiles se ordenan por compatibilidad real de convivencia (horarios de sueño, limpieza, ruido y residencia preferida) y el chat solo se habilita tras un **match mutuo**.

Este documento contiene las **reglas obligatorias** para todo agente de IA y desarrollador que trabaje dentro de `frontend/`. Cualquier cambio que viole estas reglas se considera **incompleto**.

---

## 0. Alcance, Stack e Idioma

- **Alcance exclusivo:** Trabaja únicamente dentro de `frontend/`. No modifiques archivos de `backend/` ni de la raíz sin solicitud explícita del usuario.
- **Gestor de paquetes:** `pnpm` (prohibido mezclar lockfiles de `npm` o `yarn`).
- **Stack técnico:**
  - **Framework:** Next.js (App Router) + React 19
  - **Lenguaje:** TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, cero `any`)
  - **Estilos:** Tailwind CSS v4 (configuración CSS-first con `@theme`)
  - **Animaciones:** Framer Motion (`motion/react` con `<MotionConfig reducedMotion="user">`)
  - **Validación de esquemas:** Zod
  - **Testing & Calidad:** Vitest + React Testing Library + `@testing-library/user-event` + `axe-core` + Playwright (`@axe-core/playwright`) + ESLint (Flat Config) + Prettier (`prettier-plugin-tailwindcss`)
- **Idiomas:**
  - `AGENTS.md`, `docs/` y comunicación técnica del proyecto: **español**.
  - Interfaz de usuario (UI visible al estudiante de Elizabethtown College): **inglés**.

---

## 1. Regla #1 (PRIORIDAD MÁXIMA) — Consulta `docs/` Primero (Docs-First)

1. **Prohibido explorar `src/` a ciegas.** Antes de leer, buscar o editar código fuente, consulta siempre en este orden:
   1. `docs/README.md` (mapa rápido de navegación).
   2. `docs/FILE_CATALOG.md` (qué hace cada archivo, qué exporta y cómo se conecta).
   3. `docs/ARCHITECTURE.md` y `docs/DATA_FLOWS.md` (capas y flujos).
   4. El documento del módulo afectado en `docs/features/*.md`.
2. **Excepción única:** Solo si la información buscada **no existe** en `docs/`, puedes inspeccionar manualmente el código en `src/` o `tests/`.
3. **Obligación tras excepción:** Si tuviste que leer código porque faltaba información en `docs/`, debes documentar de inmediato lo descubierto en `docs/` antes de terminar tu turno.

---

## 2. Regla #2 (PRIMORDIAL — SIN EXCEPCIONES) — Actualizar `docs/` en Todo Cambio

**Absolutamente todo cambio** en `frontend/` (crear, editar, renombrar, mover o eliminar archivos; cambiar flujos de usuario, contratos API, diseño, reglas de negocio, scripts o tests) exige definir con claridad el cambio y actualizar `docs/` **en la misma tarea**, antes de darla por finalizada:

1. **`docs/FILE_CATALOG.md`:** Registra todo archivo creado, eliminado o renombrado indicando su ruta exacta, responsabilidad única, exports principales y conexiones con otros módulos.
2. **Documento de flujo/módulo:** Actualiza `docs/features/<modulo>.md` y, cuando aplique, `docs/DATA_FLOWS.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_CONTRACT.md` o `docs/TESTING_AND_QUALITY.md`.
3. **`docs/CHANGELOG.md`:** Añade una entrada fechada describiendo qué cambió, por qué y qué archivos fueron afectados.

> Un cambio de código sin su actualización sincrónica en `docs/` está **rechazado**. En Fase 2+, el test arquitectónico `tests/architecture/docs-sync.test.ts` fallará automáticamente ante cualquier archivo de `src/` no registrado en `docs/FILE_CATALOG.md`.

---

## 3. Regla #3 — TDD Estricto desde el POV del Usuario Final

**Prohibido crear componentes, páginas, hooks o lógica de negocio sin haber escrito primero sus tests.**

1. **Ciclo obligatorio `Red → Green → Refactor`:**
   - **Red:** Escribe primero los tests describiendo el comportamiento esperado desde el **punto de vista del usuario final** y confirma que fallan antes de escribir la implementación.
   - **Green:** Escribe el código mínimo, limpio y modular necesario para que los tests pasen.
   - **Refactor:** Simplifica, extrae helpers/subcomponentes y mejora legibilidad manteniendo toda la suite en verde.
2. **Prohibido acomodar los tests al código existente:**
   - No testees estados internos de React, nombres de hooks privados, clases CSS arbitrarias ni detalles de implementación.
   - Usa consultas orientadas al usuario (`getByRole`, `getByLabelText`, `getByText`, `getByPlaceholderText`) e interacciones reales con `@testing-library/user-event` (Vitest) o acciones de navegador real (Playwright).
3. **Cobertura mínima obligatoria por flujo:**
   - Camino feliz completo del usuario.
   - Casos borde, errores y bloqueos de seguridad/negocio (ej. correo distinto de `@etown.edu`, acceso directo a `/chat/[matchId]` sin match mutuo, cola vacía en Discover, errores de red con reintento).
   - Accesibilidad automática (`axe-core` vía `tests/setup/a11y.ts` y `@axe-core/playwright` en E2E) y navegación por teclado.
   - Cumplimiento de buenas prácticas y reglas arquitectónicas (`tests/architecture/`).

---

## 4. Regla #4 — Límite Máximo de 400 Líneas por Archivo

- **Ningún archivo** en `frontend/` (`.ts`, `.tsx`, `.css`, `.mjs`, `.md`, tests) puede superar las **400 líneas físicas**. _(Excepción única: archivos de skills externas de terceros dentro de `.agents/skills/` gestionados por `skills-lock.json` y archivos autogenerados como lockfiles)._
- **Umbral preventivo (300 líneas):** Si un archivo alcanza 300–350 líneas, **detente y modulariza** antes de seguir agregando código:
  - Extrae subcomponentes cohesivos (`components/`).
  - Extrae lógica de estado/efectos a custom hooks (`hooks/use*.ts`).
  - Mueve cálculos puros y transformaciones a `utils/` o `src/domain/`.
  - Separa tipos, esquemas Zod y constantes a archivos dedicados (`types.ts`, `schema.ts`).
- **Doble candado automático (Fase 2+):** ESLint (`max-lines: 400`) **y** `tests/architecture/max-lines.test.ts`.

---

## 5. Regla #5 — Código Simple, Legible, Formateado y Lint Integrado en los Tests

1. **Simplicidad y legibilidad:**
   - Una función = una responsabilidad clara; usa _early returns_ para evitar anidamiento profundo.
   - Límites forzados por ESLint: `complexity <= 12`, `max-depth <= 3`, `max-params <= 4` (usa un objeto de parámetros si necesitas más), cero `any`, cero `@ts-ignore` sin justificación.
   - Nombres descriptivos en inglés para símbolos de código; prohíbe abreviaturas crípticas (`usr`, `msgTxt`, `resData`).
   - Prohibido duplicar lógica: si dos módulos comparten lógica pura de dominio, va a `src/domain/`; si comparten UI genérica, va a `src/shared/ui/`.
2. **Formato uniforme:** Prettier + `prettier-plugin-tailwindcss` obligatorio en todos los archivos.
3. **Lint integrado dentro de los tests (`pnpm test`):**
   - El comando principal `pnpm test` ejecuta el _Quality Gate_ completo en secuencia:
     1. `eslint . --max-warnings=0` (incluye `max-lines`, `jsx-a11y`, hooks, Next.js y TypeScript estricto)
     2. `prettier --check .`
     3. `tsc --noEmit`
     4. `vitest run` (tests de flujo de usuario, dominio, accesibilidad y guardias de `tests/architecture/`)
   - Ninguna tarea se da por válida si `pnpm test` falla en cualquiera de sus etapas. Para E2E en navegador real se ejecuta además `pnpm test:e2e`.

---

## 6. Regla #6 — Arquitectura Modular y Fronteras de Dependencia

Dirección estricta de dependencias (validada por `tests/architecture/module-boundaries.test.ts`):

- `src/app/**` → importa únicamente desde `src/features/*`, `src/shared/*`, `src/lib/*`. Las páginas (`page.tsx`) son wrappers delgados sin lógica de negocio pesada.
- `src/features/<feature>/**` → importa desde `src/domain/*`, `src/shared/*`, `src/lib/*` y sus propios submódulos internos.
  - **Prohibido importar internals de otro feature:** toda interacción entre features ocurre solo mediante su `index.ts` público o elevando piezas comunes a `src/domain/` o `src/shared/`.
- `src/lib/**` → puede importar desde `src/domain/*` y `src/shared/utils/*`. Nunca importa de `src/features/` ni `src/app/`.
- `src/shared/**` → no importa de `src/features/`, `src/app/` ni `src/lib/`.
- `src/domain/**` → **100% puro** (solo TypeScript + Zod). Cero dependencias de React, Next.js, DOM o `fetch`.

---

## 7. Regla #7 — Reglas de Negocio Inviolables de JayDorm y Estándares del Stack

1. **Exclusividad `@etown.edu`:** Solo correos válidos `@etown.edu` (normalizados en minúsculas y sin espacios) pueden iniciar sesión/verificación. Cualquier otro dominio se rechaza con retroalimentación clara.
2. **Compatibilidad transparente y ordenada:** El feed de Discover siempre ordena candidatos de mayor a menor afinidad (`0–100%`) según las 4 dimensiones clave (**horario de sueño, limpieza, ruido y residencia preferida de Elizabethtown College**) ponderadas por las prioridades del usuario, mostrando el desglose explicable.
3. **Candado de chat mutuo:** Ningún usuario puede leer ni enviar mensajes con otro estudiante si no existe un **match mutuo activo** (`status === 'matched'`). Navegar manualmente a `/chat/[matchId]` sin match mutuo debe bloquear la vista de conversación y ofrecer retorno seguro a `/matches`.
4. **Next.js y React:** Server Components por defecto; usa `'use client'` solo en componentes hoja interactivos (gestos, formularios, estado local). Evita _waterfalls_ de fetch y renderizado innecesario.
5. **Tailwind CSS v4:** Usa tokens semánticos definidos en `@theme` (`src/app/globals.css`), enfoque _mobile-first_, utilidad `cn()` para clases condicionales y evita estilos inline arbitrarios (salvo valores dinámicos de animación).
6. **Framer Motion (`motion/react`):** Importa desde `motion/react`, mantén `<MotionConfig reducedMotion="user">` en la raíz, centraliza presets en `src/shared/motion/` y anima únicamente `transform` y `opacity`.

---

## 8. Regla #8 — Commit Obligatorio al Terminar Cada Tarea

**Toda tarea, slice o fase completada debe quedar registrada en un commit atómico en Git antes de darla por finalizada:**

1. **Momento del commit:** Crea el commit únicamente después de haber implementado el cambio, actualizado `docs/` (Regla #2) y verificado que `pnpm test` (y `pnpm build` / `pnpm test:e2e` cuando corresponda) pasan con **0 errores y 0 warnings**.
2. **Prohibido commitear estado roto o incompleto:** Nunca hagas commit con tests fallando, formato pendiente o documentación desactualizada.
3. **Alcance estricto en `frontend/`:** Revisa `git status` antes de commitear y agrega únicamente archivos dentro de `frontend/`, excluyendo secretos (`.env`, `.env.local`) y archivos ajenos a `frontend/`.
4. **Formato del mensaje:** Usa Conventional Commits con Gitmoji coherente con el historial del repositorio (`<tipo>: :<emoji>: <resumen claro en imperativo>`, ej. `feat: :sparkles: ...`, `fix: :bug: ...`, `test: :white_check_mark: ...`, `docs: :memo: ...`, `refactor: :recycle: ...`).
5. **Solo commit local por defecto:** Ejecuta `git commit` automáticamente al terminar cada tarea, pero **no ejecutes `git push`** salvo que el usuario lo solicite explícitamente.

---

## 9. Skills Instaladas en `.agents/skills/`

Antes de ejecutar tareas en su área respectiva, lee el `SKILL.md` correspondiente dentro de `frontend/.agents/skills/`:

| Skill                         | Cuándo usarla                                                                          |
| :---------------------------- | :------------------------------------------------------------------------------------- |
| `tdd`                         | **Siempre** antes de crear o modificar cualquier módulo, componente o test             |
| `vitest`                      | Configuración y escritura de tests unitarios/integración con Vitest                    |
| `playwright-best-practices`   | Escritura y depuración de flujos E2E en `@playwright/test` (móvil y escritorio)        |
| `next-best-practices`         | Rutas App Router, RSC boundaries, metadata, fonts, error handling                      |
| `vercel-react-best-practices` | Prevención de waterfalls, rendimiento de renderizado y bundles                         |
| `vercel-composition-patterns` | Diseño de componentes compuestos y reutilizables sin explosión de props booleans       |
| `tailwind-design-system`      | Tokens `@theme` Tailwind v4, variantes semánticas y diseño responsivo                  |
| `framer-motion-animator`      | Transiciones, springs, `AnimatePresence` y gestos (adaptando imports a `motion/react`) |
| `frontend-design`             | Dirección estética limpia e identidad visual Elizabethtown College                     |
| `web-design-guidelines`       | Auditoría de accesibilidad, contraste, foco y usabilidad UI                            |
| `webapp-testing`              | Opcional para inspección interactiva rápida con scripts Playwright Python locales      |
| `find-skills`                 | Descubrir nuevas skills en `skills.sh` si surge una necesidad nueva                    |

---

## 10. Checklist Pre-Entrega (Definition of Done)

Antes de reportar cualquier tarea como completada, verifica que:

- [ ] Consultaste `docs/` antes de tocar código (`docs-first`).
- [ ] Escribiste los tests desde el POV del usuario final **antes** de crear/modificar componentes (`Red → Green → Refactor`).
- [ ] Todos los archivos creados/editados tienen **<= 400 líneas**.
- [ ] Se respetan las fronteras de dependencias entre `app`, `features`, `domain`, `shared` y `lib`.
- [ ] `pnpm test` pasa con **0 errores y 0 warnings** (ESLint + Prettier + `tsc` + Vitest, incluyendo `tests/architecture/`), y `pnpm test:e2e` pasa cuando haya cambios de UI/rutas.
- [ ] Actualizaste `docs/FILE_CATALOG.md`, el doc de feature/flujo correspondiente y `docs/CHANGELOG.md`.
- [ ] Creaste un commit limpio y atómico en Git (limitado a `frontend/`) con los cambios verificados de la tarea (sin `git push` automático salvo indicación del usuario).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
