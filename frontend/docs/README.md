# Documentación del Frontend — JayDorm (`@etown.edu`)

> **Fuente Única de Verdad (SSOT).** Todo agente de IA o desarrollador debe consultar esta carpeta **antes** de leer o modificar código fuente en `src/`, y está obligado a actualizarla ante **cualquier cambio** en el proyecto (ver [AGENTS.md](../AGENTS.md)).

---

## Navegación Rápida para Agentes

| ¿Qué necesitas saber o hacer?                          | Consulta primero este documento                    |
| :----------------------------------------------------- | :------------------------------------------------- |
| Reglas obligatorias, límites y checklist de entrega    | [AGENTS.md](../AGENTS.md)                          |
| Qué hace cada archivo y cómo se conecta con otros      | [FILE_CATALOG.md](./FILE_CATALOG.md)               |
| Capas, fronteras de módulos, Mock vs API y ADRs        | [ARCHITECTURE.md](./ARCHITECTURE.md)               |
| Flujos del usuario paso a paso y algoritmo de afinidad | [DATA_FLOWS.md](./DATA_FLOWS.md)                   |
| Paleta Etown, Tailwind v4 `@theme`, UI y Framer Motion | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)             |
| Protocolo TDD (POV usuario), ESLint/Prettier y tests   | [TESTING_AND_QUALITY.md](./TESTING_AND_QUALITY.md) |
| Contratos JSON/TS esperados de `backend/`              | [API_CONTRACT.md](./API_CONTRACT.md)               |
| Historial cronológico de cambios del proyecto          | [CHANGELOG.md](./CHANGELOG.md)                     |

### Especificación por Módulo Funcional (`docs/features/`)

| Módulo                                     | Ruta(s) Planificada(s)        | Documento                                              |
| :----------------------------------------- | :---------------------------- | :----------------------------------------------------- |
| Autenticación y verificación `@etown.edu`  | `/`, `/login`                 | [features/auth.md](./features/auth.md)                 |
| Onboarding de hábitos y residencia         | `/onboarding`                 | [features/onboarding.md](./features/onboarding.md)     |
| Discover (_swipe deck_ por compatibilidad) | `/discover`                   | [features/discover.md](./features/discover.md)         |
| Matches y Chat condicionado a match mutuo  | `/matches`, `/chat/[matchId]` | [features/matches-chat.md](./features/matches-chat.md) |
| Perfil propio y preferencias               | `/profile`                    | [features/profile.md](./features/profile.md)           |

---

## Protocolo Obligatorio para Agentes

### 1. Lectura (`Docs-First`)

1. Lee esta guía y [FILE_CATALOG.md](./FILE_CATALOG.md) para localizar módulos y conexiones sin escanear `src/` a ciegas.
2. Lee [ARCHITECTURE.md](./ARCHITECTURE.md) y el archivo relevante de `docs/features/` para entender contratos, invariantes y tests requeridos.
3. Solo inspecciona archivos fuente si falta algún detalle en `docs/`, y documenta ese detalle aquí antes de finalizar.

### 2. Escritura (`Zero-Drift`)

Cada modificación en `frontend/` requiere obligatoriamente actualizar en el mismo turno:

- [FILE_CATALOG.md](./FILE_CATALOG.md) si se creó, movió, renombró, eliminó o cambió la interfaz/conexión de cualquier archivo.
- El documento de módulo/flujo correspondiente (`docs/features/*.md`, `DATA_FLOWS.md`, `API_CONTRACT.md`, `DESIGN_SYSTEM.md`, etc.).
- [CHANGELOG.md](./CHANGELOG.md) con un resumen claro del cambio.

---

## Estado Actual del Proyecto

- **Fase actual:** Fase 10 completada (Ronda 2 UI cerrada — Unificación Dark Glassmorphism y Adopción de `Slider`) — Landing, Auth, Onboarding, Discover, Matches, Chat y Profile comparten ahora un sistema visual Dark Glassmorphism uniforme sobre `#05070D`, enlaces/botones con iconos alineados horizontalmente, respaldo seguro de URL en `Avatar` y el control táctil `Slider` en Onboarding y Profile (`ProfilePreviewCard` actualizado con cabecera fotográfica minimalista).
- **Módulos completados (`src/features/`):** `auth`, `onboarding`, `discover`, `matches`, `chat` y `profile` (desacoplados mediante `src/domain/` y repositorios intercambiables `mock` / `http`).
- **Estado de calidad:** Verificado con `pnpm test` (`eslint --max-warnings=0`, `prettier --check .`, `tsc --noEmit`, Vitest + `axe-core` + guardias arquitectónicos), `pnpm build` y Playwright E2E (`desktop-chromium` y `mobile-chromium`).
