# Feature: Onboarding de Convivencia (`onboarding`)

- **Estado:** `[Implementado — Fase 4 | Dark Glassmorphism + Slider — Fase 10]`
- **Ruta:** `/onboarding` (`src/app/onboarding/page.tsx`)
- **Módulos fuente:** `src/features/onboarding/` (`index.ts`, `types.ts`, `utils/onboarding-validation.ts`, `hooks/use-onboarding-wizard.ts`, `steps/*.tsx`, `components/{onboarding-wizard,onboarding-screen}.tsx`), `src/domain/residence/` y `src/domain/compatibility/`

---

## 1. Objetivo desde el POV del Usuario Final

Recoger en menos de 2 minutos los datos académicos, hábitos reales de convivencia y preferencia de residencia en Elizabethtown College para alimentar el motor de compatibilidad antes de entrar a Discover.

---

## 2. Pasos del Wizard (6 Pasos)

1. **About You:** Nombre completo, año académico (`Freshman`–`Grad`), carrera (_major_), bio corta y selección/URL de avatar.
2. **Sleep Schedule:** Madrugador (`early-bird`), intermedio (`balanced`), nocturno (`night-owl`) + toggle _"Sensitive to lights/alarms after quiet hours"_.
3. **Cleanliness:** Escala visual `1` a `5` con descripciones concretas de convivencia.
4. **Noise & Guests:** Nivel de ruido preferido (`quiet`, `moderate`, `social`) y política de visitas (`rarely`, `weekends`, `anytime`).
5. **Preferred Etown Residence:** Hasta 3 residencias ordenadas del catálogo oficial (`Brinser`, `Founders`, `Myer`, `Ober`, `Royer`, `Schlosser`, `Vera Hackman`, `The Quads`, `Campus Houses`, o `No preference`).
6. **What Matters Most (`weights`):** Priorización de los 4 criterios mediante el componente `<Slider>` de `@/shared/ui` (con pistas `aria-describedby`, píldora `%` y presets con estado activo resaltado).

---

## 3. Reglas de UX y Animación

- Tarjetas interactivas de selección (sueño, limpieza, ruido/visitas y residencias Etown) unificadas en Dark Glassmorphism (`rounded-2xl`, borde activo luminoso `border-jay-sky/55` y controles `accent-jay-sky` con validación segura de URL de avatar en `Avatar`).
- Barra de progreso visible (`Step X of 6`) y botones claros `Back` / `Continue` / `Finish & Find Roommates` con alineación horizontal directa de iconos.
- Transición direccional suave entre pasos con `AnimatePresence` (respetando `reducedMotion="user"`).
- Validación por paso antes de avanzar (ej. nombre, año y carrera obligatorios en Paso 1; al menos 1 opción de residencia en Paso 5).
- Persistencia parcial en borrador local para no perder avances ante recarga accidental.
- Si el usuario ya completó onboarding, visitar `/onboarding` redirige a `/discover` (la edición posterior vive en `/profile`).

---

## 4. Casos de Test TDD Implementados (`tests/integration/onboarding.flow.test.tsx` + E2E)

1. Bloquea avanzar del Paso 1 si faltan campos obligatorios mostrando errores vinculados por campo.
2. Permite navegar hacia adelante y atrás conservando las selecciones previas de sueño, limpieza y ruido.
3. Muestra las residencias reales de Elizabethtown College y respeta el límite máximo de 3 selecciones priorizadas (o `No preference`).
4. Al completar el Paso 6, guarda `onboardingCompleted: true` y redirige al usuario a `/discover`.
5. Mantiene accesibilidad completa (`axe-core` vía `expectNoA11yViolations`) en controles de radio/escala, etiquetas y foco al cambiar de paso.
