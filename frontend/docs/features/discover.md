# Feature: Discover — Swipe Deck Minimalista de Compatibilidad (`discover`)

- **Estado:** `[Rediseñado — Fase 9]`
- **Ruta:** `/discover` (`src/app/(main)/discover/page.tsx`)
- **Módulo fuente:** `src/features/discover/` + `src/domain/compatibility/` + `src/shared/motion/`

---

## 1. Objetivo desde el POV del Usuario Final

Explorar perfiles verificados de estudiantes `@etown.edu` **ordenados automáticamente del más compatible al menos compatible** en una interfaz **Dark Glassmorphism inmersiva y sin saturación**: únicamente fotografía protagonista, nombre, `% Match` y 4 mini-cards con los aspectos clave de convivencia (_Sleep_, _Cleanliness_, _Noise_, _Residence_), dejando bio completa, desglose porcentual y filtros detrás de acciones dedicadas (`Details` y `Filters`).

---

## 2. Arquitectura Implementada (`src/features/discover/`)

- `index.ts`: expone `DiscoverWorkspace` y tipos públicos (`DiscoverFilterState`, `DiscoverStatus`, `MinScoreFilter`).
- `types.ts`: estado `DiscoverStatus`, filtros tipados (`DiscoverFilterState`) y mapeadores (`toRepositoryFilters`, `hasActiveFilters`).
- `utils/habit-labels.ts`: diccionarios legibles para año académico, sueño, ruido, invitados, limpieza y residencias Etown, junto con `buildHabitChips` con valores breves (`Early Bird`, `5/5`, `Quiet`, `Myer Hall`).
- `hooks/use-discover-deck.ts`: carga asíncrona con `requestKey` desde `repositories.discover.getCandidates`, gestión de swipes (`submitSwipe`), estado de modales y atajos accesibles (`ArrowLeft`, `ArrowRight`, `ArrowUp`) protegidos cuando hay modal o foco en controles.
- `components/discover-workspace.tsx`: escenario centrado (`max-w-lg`) con cabecera compacta, botón píldora **`Filters`** colapsable (`aria-expanded`, punto indicador cuando hay filtros activos), región `aria-live="polite"`, estados `loading`/`error`/`empty` y modales.
- `components/discover-filters-bar.tsx`: panel desplegable glass con selectores accesibles por residencia Etown, año académico y puntaje mínimo (`All`, `70%+`, `85%+`) + botón `Reset filters`.
- `components/swipe-deck.tsx`: tarjeta superior arrastrable con Framer Motion (`drag="x"`, `useMotionValue`, `useTransform`, `SPRING_CARD`, `getSwipeDirection`), sellos `MATCH` / `PASS`, silueta glass trasera sin texto superpuesto, botones horizontales (`Pass`, `Details`, `Like`) y ayuda de teclado en escritorio.
- `components/candidate-card.tsx`: tarjeta fotográfica minimalista con retrato a borde (`public/avatars/*.png` o respaldo editorial por iniciales), badges flotantes `Verified @etown.edu` y `% Match`, nombre sobre degradado oscuro y 4 mini-cards glass con punto semántico de afinidad.
- `components/compatibility-breakdown-panel.tsx`: sección glass embebida dentro de `CandidateDetailModal` con las 4 dimensiones, barras de progreso, estado y _highlights_ compartidos.
- `components/candidate-detail-modal.tsx`: modal accesible con avatar, año/carrera, bio completa, residencias priorizadas numeradas, hábitos detallados, `CompatibilityBreakdownPanel` y acciones `Pass` / `Like` / `Close`.
- `components/match-celebration-modal.tsx`: diálogo glass de Match Mutuo hacia `/chat/[matchId]` y `Keep Exploring`.

---

## 3. Reglas de Negocio y UX Verificadas

- **Ordenamiento invariante:** Los candidatos siempre llegan ordenados de mayor a menor `compatibility.totalScore` (recalculado automáticamente cuando cambian filtros, hábitos o pesos propios).
- **Cero ruido en tarjeta principal:** La tarjeta de swipe muestra exclusivamente foto, nombre, verificación, `% Match` y las 4 mini-cards clave; el desglose detallado y bio completa viven dentro del modal `Details`, y los filtros se despliegan bajo demanda desde `Filters`.
- **Candado estricto de match mutuo:** Un `Like` sin reciprocidad avanza al siguiente candidato sin abrir modal ni crear conversación en `/matches`.

---

## 4. Casos de Test TDD Verificados (`tests/integration/discover.flow.test.tsx`)

1. Muestra retrato, nombre, `95% Match`, badge `@etown.edu` y las 4 mini-cards (`Sleep`, `Cleanliness`, `Noise`, `Residence`), manteniendo fuera la bio completa y cualquier panel lateral permanente; valida orden descendente (`95 → 73 → 68 → 44 → 38`), fin de deck y `axe-core`.
2. Descarta perfiles mediante `Pass` o `ArrowLeft` sin crear matches ni abrir modales.
3. Envía `Like` o `ArrowRight` sin reciprocidad avanzando sin desbloquear chat mutuo.
4. En match recíproco (`Elena Rodriguez`), abre `It's a Mutual Match!` con enlace `/chat/...`, pasa `axe-core` y avanza con `Keep Exploring`.
5. Al abrir `Details` (`ArrowUp` o botón), muestra bio completa, residencias Etown y `Compatibility Breakdown` de 4 dimensiones; bloquea atajos mientras está abierto, pasa `axe-core` y restaura el foco con `Escape`.
6. Los filtros inician ocultos detrás de `Filters` (`aria-expanded="false"`), se despliegan al hacer clic, protegen `ArrowLeft` dentro de `<select>`, restablecen resultados y pasan `axe-core`.
7. Ante error de carga, muestra `Try again` y recupera los candidatos al reintentar.
