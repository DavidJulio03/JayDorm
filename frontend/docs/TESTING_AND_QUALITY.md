# Testing, TDD y Puertas de Calidad — JayDorm

Este documento regula la estrategia de verificación automatizada de `frontend/`, garantizando TDD real desde el punto de vista del usuario final y cumplimiento continuo de las reglas de [AGENTS.md](../AGENTS.md).

---

## 1. Regla de Oro: TDD desde el POV del Usuario Final

**Ningún componente, hook o página puede crearse antes de escribir sus tests.**

### Ciclo Obligatorio (`Red → Green → Refactor`)

1. **Red:** Escribe el test describiendo qué ve, presiona, escribe o lee el estudiante en pantalla, y ejecuta Vitest confirmando que falla por ausencia de implementación.
2. **Green:** Implementa el código mínimo, limpio y modular para satisfacer la expectativa del usuario.
3. **Refactor:** Extrae subcomponentes, hooks o helpers en `domain/` manteniendo todos los tests y el lint en verde.

### Qué SÍ y Qué NO Testear

| Haz esto (Orientado al Usuario)                                        | Evita esto (Acoplado a Implementación)                       |
| :--------------------------------------------------------------------- | :----------------------------------------------------------- |
| `getByRole('button', { name: /send match/i })`                         | `container.querySelector('.btn-blue-jay')`                   |
| `getByLabelText(/elizabethtown email/i)`                               | Leer o espiar estado interno de `useState`                   |
| `userEvent.type(...)` + verificar mensajes en pantalla                 | Mockear el cálculo de compatibilidad en tests de integración |
| Probar navegación real a `/chat/unknown-id` y validar bloqueo          | Usar snapshots gigantes de DOM completo                      |
| Incluir chequeo `await expectNoA11yViolations(container)` (`axe-core`) | Ignorar etiquetas, roles ARIA o errores de contraste/foco    |

---

## 2. Quality Gate Unificado (`pnpm test`)

En `frontend/package.json`, `pnpm test` ejecuta de forma indivisible estas 4 etapas:

1. **ESLint (`eslint . --max-warnings=0`):**
   - Config Flat (`eslint.config.mjs`) con `eslint-config-next`, `typescript-eslint`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react-hooks`, `eslint-config-prettier` y reglas de calidad:
     - `max-lines`: `["error", { max: 400, skipBlankLines: false, skipComments: false }]`
     - `complexity`: `["error", 12]`
     - `max-depth`: `["error", 3]`
     - `max-params`: `["error", 4]`
     - `@typescript-eslint/no-explicit-any`: `"error"`
     - `no-console`: `["error", { allow: ["warn", "error"] }]`
2. **Formato (`prettier --check .`):**
   - Verifica formato uniforme y orden de clases Tailwind (`prettier-plugin-tailwindcss`).
3. **Typecheck (`tsc --noEmit`):**
   - Compilación estricta (`strict: true`, `noUncheckedIndexedAccess: true`).
4. **Vitest (`vitest run`):**
   - Tests unitarios (`tests/unit/`).
   - Tests de integración de flujos de usuario (`tests/integration/` + `axe-core` vía `tests/setup/a11y.ts`, desactivando `color-contrast` solo en JSDOM mientras Playwright audita contraste real).
   - Tests arquitectónicos (`tests/architecture/`).

---

## 3. Guardias Arquitectónicos Automáticos (`tests/architecture/`)

Para garantizar que las reglas de [AGENTS.md](../AGENTS.md) no dependan solo de buena voluntad, `tests/architecture/` mantiene 3 guardias activos:

| Archivo de Test             | Qué Verifica                                                                                                                                                                                    | Excepciones Permitidas                                                                                        |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| `max-lines.test.ts`         | Que **ningún** archivo en `src/`, `tests/`, `docs/`, `AGENTS.md` ni configuraciones raíz supere **400 líneas físicas**.                                                                         | `.agents/skills/` externas (gestionadas por `skills-lock.json`), `node_modules/`, `.next/`, `pnpm-lock.yaml`. |
| `module-boundaries.test.ts` | Analiza `import` en `src/` verificando: `domain` puro, cero imports cruzados a internals de otros features, y `shared`/`lib` sin dependencias hacia arriba.                                     | Ninguna.                                                                                                      |
| `docs-sync.test.ts`         | Verifica que **cada** archivo `.ts`/`.tsx`/`.css` bajo `src/` esté registrado en [FILE_CATALOG.md](./FILE_CATALOG.md) y que cada carpeta bajo `src/features/` tenga su doc en `docs/features/`. | Ninguna (salvo archivos temporales excluidos explícitamente).                                                 |

---

## 4. Tests End-to-End (`pnpm test:e2e` — Playwright)

Corren sobre navegador real en dos proyectos de viewport:

- **Mobile (`390x844`):** valida gestos/botones en `BottomNav`, swipe de tarjetas y chat móvil.
- **Desktop (`1280x800`):** valida `SidebarNav`, panel lateral de compatibilidad y atajos de teclado (`←`, `→`, `↑`).

### Escenarios E2E Mínimos Obligatorios (Fase 7)

1. `verification-and-onboarding.spec.ts`: rechazo a correo no `@etown.edu`, login exitoso `@etown.edu`, onboarding completo y llegada a Discover.
2. `swipe-and-match.spec.ts`: ordenamiento descendente por `%`, Pass, Like con Match Mutuo, modal de celebración y envío de primer mensaje.
3. `mutual-chat-gate.spec.ts`: bloqueo al acceder directamente a `/chat/[id-sin-match]`, acceso válido a match mutuo, envío de mensaje y revocación tras Unmatch.

---

## 5. Estrategia de Mocks en Tests

- **Framer Motion:** En Vitest (jsdom), `tests/setup/` provee un wrapper ligero que preserva roles, textos, `aria-*` y `onClick`, evitando errores de `IntersectionObserver` o animaciones bloqueadas en tests de flujo.
- **Repositorios:** Los tests de integración usan el repositorio `Mock` con semillas deterministas por escenario (usuario nuevo, estudiante con matches mutuos, cola vacía) para que nunca haya _flakiness_ ni dependencia de red externa.
