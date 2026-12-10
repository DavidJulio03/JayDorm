# JayDorm Frontend (`@etown.edu`)

Frontend modular de **JayDorm**, la plataforma de emparejamiento de roommates exclusiva para estudiantes verificados de **Elizabethtown College (`@etown.edu`)**.

## Stack Principal

- **Framework:** Next.js 16 (App Router) + React 19
- **Lenguaje:** TypeScript (`strict`, `noUncheckedIndexedAccess`)
- **Estilos:** Tailwind CSS v4 (tokens CSS-first `@theme` con paleta Etown Blue Jays)
- **Animaciones:** Framer Motion (`motion/react` con `reducedMotion="user"`)
- **Validación y Calidad:** Zod, Vitest, React Testing Library, `axe-core`, Playwright (`@axe-core/playwright`), ESLint Flat Config y Prettier
- **Gestor de paquetes:** `pnpm`

## Comandos Rápidos

```bash
pnpm install        # Instala dependencias
pnpm dev            # Inicia servidor de desarrollo en http://localhost:3000
pnpm test           # Quality Gate completo: lint + format:check + typecheck + vitest
pnpm test:e2e       # Ejecuta suite E2E con Playwright (desktop y mobile)
pnpm build          # Compila build de producción Next.js
```

## Lectura Obligatoria Antes de Contribuir

1. Lee [AGENTS.md](./AGENTS.md) para conocer las reglas estrictas del repositorio (TDD desde el POV del usuario, límite de 400 líneas por archivo, fronteras entre módulos y lint integrado en `pnpm test`).
2. Consulta [docs/README.md](./docs/README.md) y [docs/FILE_CATALOG.md](./docs/FILE_CATALOG.md) antes de inspeccionar o modificar código en `src/`.
3. **Todo cambio requiere actualizar `docs/`** (catálogo de archivos, doc del módulo afectado y `docs/CHANGELOG.md`).

## Estructura de Alto Nivel

```text
frontend/
├── AGENTS.md              # Constitución y reglas obligatorias para agentes IA
├── docs/                  # Fuente Única de Verdad (arquitectura, flujos, diseño, API y features)
├── src/                   # Código fuente modular (app, domain, features, shared, lib)
├── tests/                 # Suite TDD (architecture, unit, integration, e2e, setup)
└── .agents/skills/        # Skills instaladas vía npx skills (skills-lock.json)
```
