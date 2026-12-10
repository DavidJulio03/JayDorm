# Arquitectura del Frontend — JayDorm

Este documento define la arquitectura modular basada en _features_ de **JayDorm**, sus fronteras estrictas de dependencia y las decisiones técnicas (ADRs) que rigen todo el desarrollo en `frontend/`.

---

## 1. Principios Arquitectónicos

1. **Modularidad por Features (`Feature-Based Modular Architecture`):** Cada dominio funcional del estudiante (`auth`, `onboarding`, `discover`, `matches`, `chat`, `profile`) vive aislado dentro de `src/features/<modulo>/` y expone una API pública explícita mediante su `index.ts`.
2. **Dominio Puro Separado (`src/domain/`):** Las reglas de negocio centrales —validación `@etown.edu`, catálogo de residencias de Elizabethtown College, cálculo de compatibilidad y regla de match mutuo— son funciones puras en TypeScript + Zod sin ninguna dependencia de React, Next.js ni red.
3. **Desacoplamiento del Backend (`Repository Pattern`):** El frontend nunca acopla sus componentes a `fetch` directo ni a detalles de transporte. Todo acceso a datos pasa por interfaces de repositorio en `src/lib/repositories/`, con dos implementaciones intercambiables vía `NEXT_PUBLIC_API_MODE`:
   - `mock`: datos realistas en memoria/almacenamiento local para desarrollo y tests de flujo sin servidor backend.
   - `api`: cliente HTTP tipado contra `backend/` respetando [API_CONTRACT.md](./API_CONTRACT.md).
4. **Rutas Delgadas (`src/app/`):** Los archivos de Next.js App Router solo resuelven layout, metadatos, guards de sesión/onboarding y composición de alto nivel delegando a `src/features/*`.
5. **Server Components por Defecto:** Los layouts, páginas y contenedores estáticos se renderizan en servidor. `'use client'` se limita a componentes hoja con interacción, formularios o gestos de Framer Motion.

---

## 2. Capas y Fronteras de Dependencia

```mermaid
flowchart TD
    APP["src/app/ (Rutas App Router, Layouts, Guards)"] --> FEAT["src/features/* (Modulos via index.ts)"]
    APP --> SHARED["src/shared/ (UI, Motion, Layout, Hooks)"]
    APP --> LIB["src/lib/ (Repositorios, API Client, Env)"]
    FEAT --> DOM["src/domain/ (Modelos puros, Zod, Compatibilidad)"]
    FEAT --> SHARED
    FEAT --> LIB
    LIB --> DOM
    LIB --> UTILS["src/shared/utils/"]
```

### Reglas Estrictas de Importación

| Capa origen           | Puede importar desde                                                                    | Prohibido importar desde                                            |
| :-------------------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `src/domain/**`       | Otros submódulos de `src/domain/`, `zod`                                                | `react`, `next`, `src/shared`, `src/lib`, `src/features`, `src/app` |
| `src/shared/**`       | `react`, `next` (solo `layout/`), `motion/react`, `src/domain` (solo tipos)             | `src/features`, `src/lib`, `src/app`                                |
| `src/lib/**`          | `src/domain/`, `src/shared/utils/`, `zod`                                               | `src/features`, `src/app`                                           |
| `src/features/<A>/**` | `src/domain/`, `src/shared/`, `src/lib/`, internos de `<A>`, `index.ts` de otro feature | Internos profundos de `src/features/<B>/*`, `src/app`               |
| `src/app/**`          | `src/features/*/index.ts`, `src/shared/`, `src/lib/`                                    | Internos privados de features sin pasar por `index.ts`              |

> Estas fronteras se verifican automáticamente en `tests/architecture/module-boundaries.test.ts` (Fase 2+).

---

## 3. Estructura Interna Estándar de un Feature

Cada carpeta dentro de `src/features/<feature>/` sigue la misma anatomía para mantener archivos pequeños (`<= 400` líneas) y predecibles:

```text
src/features/<feature>/
├── index.ts          # Única puerta de exportación pública del módulo
├── components/       # Subcomponentes UI específicos del feature
├── hooks/            # Custom hooks de estado, gestos o conexión a repositorios
├── utils/            # Helpers puros específicos del feature (opcional)
└── types.ts          # Tipos locales de vista (los tipos de negocio van en src/domain/)
```

---

## 4. Estrategia de Protección de Rutas y Estado de Sesión

El acceso a las rutas sigue tres niveles de validación:

1. **Público:** `/` (landing informativa) y `/login` (acceso exclusivo `@etown.edu`). Si ya existe sesión verificada y perfil completo, redirige a `/discover`.
2. **Autenticado sin onboarding completo:** `/onboarding`. Si el usuario intenta ir a `/discover`, `/matches`, `/chat/[matchId]` o `/profile` sin haber completado hábitos y residencia, es redirigido a `/onboarding`.
3. **Área protegida `(main)`:** `/discover`, `/matches`, `/chat/[matchId]`, `/profile`. Además, `/chat/[matchId]` valida obligatoriamente que exista un **match mutuo activo** antes de cargar o renderizar mensajes.

---

## 5. Registro de Decisiones Arquitectónicas (ADRs)

| ID          | Decisión                                                       | Motivo                                                                                                                                                     |
| :---------- | :------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ADR-001** | **Gestor de paquetes `pnpm`**                                  | Disponible nativamente en el entorno, resolución estricta y menor uso de disco.                                                                            |
| **ADR-002** | **UI en inglés; `AGENTS.md` y `docs/` en español**             | El producto se dirige a estudiantes de Elizabethtown College (`@etown.edu`); el equipo de ingeniería trabaja en español.                                   |
| **ADR-003** | **Tema claro editorial por defecto (extensible a dark)**       | Alta legibilidad sobre tarjetas de perfil y contraste óptimo con Etown Blue (`#004B98`), dejando tokens preparados en `@theme` para futura extensión dark. |
| **ADR-004** | **Límite estricto de 400 líneas + Lint dentro de `pnpm test`** | Fuerza modularización temprana y evita que errores de estilo, accesibilidad o arquitectura entren al repositorio.                                          |
| **ADR-005** | **Capa de repositorios `Mock` / `HTTP` desacoplada**           | Permite construir y validar el 100% de flujos TDD y Playwright en `frontend/` de forma independiente a `backend/`.                                         |
