# Feature: Discover — Swipe Deck de Compatibilidad (`discover`)

- **Estado:** `[Implementado — Fase 5]`
- **Ruta:** `/discover` (`src/app/(main)/discover/page.tsx`)
- **Módulo fuente:** `src/features/discover/` + `src/domain/compatibility/` + `src/shared/motion/`

---

## 1. Objetivo desde el POV del Usuario Final

Explorar perfiles verificados de estudiantes `@etown.edu` **ordenados automáticamente del más compatible al menos compatible**, entendiendo en segundos en qué hábitos coinciden y pudiendo dar _Pass_ o _Like_ mediante gesto táctil, botones accesibles o teclado.

---

## 2. Arquitectura Implementada (`src/features/discover/`)

- `index.ts`: expone `DiscoverWorkspace` y tipos públicos (`DiscoverFilterState`, `DiscoverStatus`, `MinScoreFilter`).
- `types.ts`: estado `DiscoverStatus`, filtros tipados (`DiscoverFilterState`) y mapeadores (`toRepositoryFilters`, `hasActiveFilters`).
- `utils/habit-labels.ts`: diccionarios legibles para año académico, sueño, ruido, invitados, limpieza y residencias Etown, junto con `buildHabitChips`.
- `hooks/use-discover-deck.ts`: carga asíncrona con `requestKey` desde `repositories.discover.getCandidates`, gestión de swipes (`submitSwipe`) sin parpadeo ni recarga destructiva, estado de modales y listener de teclado accesible (`ArrowLeft`, `ArrowRight`, `ArrowUp`) inhibido cuando hay modal abierto o foco en controles de formulario.
- `components/discover-workspace.tsx`: coordina cabecera, `DiscoverFiltersBar`, región `aria-live="polite"`, estados (`loading`, `error`, `empty` filtrado/agotado, `ready`) y modales.
- `components/discover-filters-bar.tsx`: selectores accesibles por residencia Etown (excluyendo `no-preference`), año académico y porcentaje mínimo (`All`, `70%+`, `85%+`), con botón `Reset filters`.
- `components/swipe-deck.tsx`: tarjeta superior arrastrable con Framer Motion (`drag="x"`, `useMotionValue`, `useTransform`, `SPRING_CARD`, `getSwipeDirection`), sellos visuales `MATCH` / `PASS`, tarjeta siguiente apilada decorativa (`aria-hidden="true"`), botones (`Pass`, `Details`, `Like`) y ayuda de atajos en escritorio.
- `components/candidate-card.tsx`: ficha principal con avatar, nombre, año/carrera, badge `Verified @etown.edu`, `% Match`, residencias Etown, bio, 4 chips de compatibilidad y botón `View full profile`.
- `components/compatibility-breakdown-panel.tsx`: panel `<aside>` con el desglose porcentual, barras visuales y estado (`Aligned`, `Moderate`, `Difference`) de las 4 dimensiones más la lista de _highlights_ compartidos.
- `components/candidate-detail-modal.tsx`: diálogo accesible (`Modal`) con biografía completa, residencias priorizadas numeradas, hábitos detallados (incluyendo sensibilidad a luz/alarmas) y acciones `Pass` / `Like` / `Close`.
- `components/match-celebration-modal.tsx`: diálogo activado cuando `submitSwipe` devuelve `isMutualMatch: true`, con enlace directo `Send a Message` hacia `/chat/[matchId]` y acción `Keep Exploring`.

---

## 3. Reglas de Negocio y Seguridad UI Verificadas

- **Ordenamiento invariante:** Los candidatos siempre llegan ordenados de mayor a menor `compatibility.totalScore` (recalculado automáticamente cuando cambian filtros, hábitos o pesos propios).
- **Candado estricto de match mutuo:** Un `Like` sin reciprocidad avanza al siguiente candidato sin abrir modal de match ni crear conversación en `/matches`.
- **Accesibilidad motora y WCAG 2 AA:** Todas las acciones disponen de botones explícitos y atajos de teclado seguros; todos los chips y badges usan texto `etown-navy` de alto contraste sobre fondos tintados suaves.
- **Compatibilidad de tests con Motion:** `tests/setup/motion-mock.tsx` provee stubs para `useMotionValue`, `useTransform`, `dragSnapToOrigin` y saneamiento de propiedades `style` en JSDOM.

---

## 4. Casos de Test TDD Verificados (`tests/integration/discover.flow.test.tsx`)

1. Renderiza los candidatos estrictamente ordenados de mayor a menor `% Match` (`95% → 73% → 68% → 44% → 38%`), muestra las 4 dimensiones, agota la cola con enlace a `/matches` y pasa `axe-core`.
2. Hacer clic en `Pass` o presionar `ArrowLeft` descarta la tarjeta actual y avanza sin abrir modales ni crear matches.
3. Hacer clic en `Like` o presionar `ArrowRight` sobre perfiles sin reciprocidad (`Sofia Chen`, `Ethan Ward`) avanza sin desbloquear match mutuo ni chat.
4. Hacer `Like` sobre `Elena Rodriguez` (like recíproco) abre `It's a Mutual Match!` con enlace `/chat/match-student-maya-patel-peer-elena-myer`, pasa `axe-core` y avanza a Noah tras `Keep Exploring`.
5. Abrir detalles (`Details` o `ArrowUp`) muestra bio completa y residencias Etown, bloquea atajos de swipe mientras está abierto, pasa `axe-core` y restaura el foco al botón `Details` al presionar `Escape`.
6. Filtrar por puntaje mínimo, año académico y residencia (`Vera Hackman Apartments`), proteger controles `<select>` contra `ArrowLeft` y restablecer desde `EmptyState` funciona y pasa `axe-core`.
7. Ante fallo de red al cargar la cola, muestra mensaje claro y botón `Try again` que recupera los candidatos correctamente.
