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
  - *(Ya existente: `find-skills` de `vercel-labs/skills`)*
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
