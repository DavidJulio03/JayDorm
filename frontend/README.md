# JayDorm Frontend (`@etown.edu`)

Frontend modular de **JayDorm**, la plataforma de emparejamiento de roommates exclusiva para estudiantes verificados de **Elizabethtown College (`@etown.edu`)**.

## Stack Principal

- **Framework:** Next.js (App Router) + React 19
- **Lenguaje:** TypeScript (`strict`)
- **Estilos:** Tailwind CSS v4 (tokens CSS-first `@theme` con paleta Etown Blue Jays)
- **Animaciones:** Framer Motion (`motion/react`)
- **Validación y Calidad:** Zod, Vitest, React Testing Library, `vitest-axe`, Playwright, ESLint Flat Config y Prettier
- **Gestor de paquetes:** `pnpm`

## Lectura Obligatoria Antes de Contribuir

1. Lee [AGENTS.md](./AGENTS.md) para conocer las reglas estrictas del repositorio (TDD desde el POV del usuario, límite de 400 líneas por archivo, fronteras entre módulos y lint integrado en `pnpm test`).
2. Consulta [docs/README.md](./docs/README.md) y [docs/FILE_CATALOG.md](./docs/FILE_CATALOG.md) antes de inspeccionar o modificar código en `src/`.
3. **Todo cambio requiere actualizar `docs/`** (catálogo de archivos, doc del módulo afectado y `docs/CHANGELOG.md`).

## Estructura de Alto Nivel

```text
frontend/
├── AGENTS.md              # Constitución y reglas obligatorias para agentes IA
├── skills-lock.json       # Registro reproducible de skills locales
├── .agents/skills/        # Skills instaladas vía npx skills
└── docs/                  # Fuente Única de Verdad (arquitectura, flujos, diseño, API y features)
```

*(En Fase 2+ se inicializarán `src/`, `tests/` y la configuración de Next.js/Vitest/Playwright dentro de esta carpeta).*
