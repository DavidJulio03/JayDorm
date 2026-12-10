# Feature: Discover — Swipe Deck de Compatibilidad (`discover`)

- **Estado:** `[Planificado — Fase 5]`
- **Ruta:** `/discover`
- **Módulo fuente previsto:** `src/features/discover/` + `src/domain/compatibility/`

---

## 1. Objetivo desde el POV del Usuario Final

Explorar perfiles verificados de estudiantes `@etown.edu` **ordenados automáticamente del más compatible al menos compatible**, entendiendo en segundos en qué hábitos coinciden y pudiendo dar _Pass_ o _Like_ mediante gesto táctil, botones o teclado.

---

## 2. Componentes Previstos

- `DiscoverWorkspace`: coordina cola de candidatos, filtros y panel lateral de compatibilidad en escritorio.
- `SwipeDeck`: apila las tarjetas actuales con Framer Motion (`drag="x"`, rotación proporcional, sellos visuales `MATCH` / `PASS`, salida animada tras superar `SWIPE_THRESHOLDS`).
- `CandidateCard`: muestra foto, nombre, badge verificado `@etown.edu`, año/carrera, `%` de compatibilidad destacado, residencia preferida y resumen de 4 chips (_Sleep, Cleanliness, Noise, Dorm_).
- `CompatibilityBreakdownPanel`: detalla el puntaje por dimensión (`aligned`, `neutral`, `friction`) y _highlights_ compartidos.
- `CandidateDetailModal`: ficha completa con bio completa y hábitos detallados al pulsar _View full profile_ o tecla `↑`.
- `DiscoverFiltersBar`: filtros por residencia preferida, año académico y compatibilidad mínima (`All`, `70%+`, `85%+`).
- `MatchCelebrationModal` (disparado cuando `submitSwipe` devuelve `isMutualMatch: true`).

---

## 3. Reglas de Negocio y Estados UI

- **Ordenamiento invariante:** Los candidatos siempre se muestran ordenados de mayor a menor `compatibility.totalScore` (recalculado cuando cambian filtros o preferencias propias).
- **Accesibilidad motora:** Toda acción de swipe cuenta con botones explícitos (`Pass`, `Details`, `Match`) y atajos de teclado en escritorio (`ArrowLeft`, `ArrowRight`, `ArrowUp`), desactivados cuando un modal está abierto o el foco está en un input.
- **Estados completos:**
  - `loading`: skeletons con dimensiones estables (sin _layout shift_).
  - `ready`: tarjeta activa + siguiente tarjeta pre-renderizada debajo.
  - `empty` (cola agotada o filtros muy estrictos): `EmptyState` con CTA para ajustar filtros o revisar `/matches`.
  - `error`: mensaje claro con botón de reintento.

---

## 4. Casos de Test TDD Obligatorios (Escribir ANTES en Fase 5)

1. Renderiza los candidatos estrictamente ordenados de mayor a menor `%` de compatibilidad y muestra los 4 factores de afinidad.
2. Hacer clic en `Pass` o presionar `ArrowLeft` descarta la tarjeta actual y muestra la siguiente sin abrir chat ni match.
3. Hacer clic en `Like` / `Match` o presionar `ArrowRight` sobre un perfil sin reciprocidad avanza al siguiente candidato sin abrir modal de match.
4. Hacer `Like` sobre un candidato que ya dio `Like` al usuario abre el modal de celebración de **Match Mutuo** con el enlace directo al chat.
5. Abrir y cerrar el modal de detalle (`View details` / `ArrowUp` / `Escape`) muestra la biografía completa y restaura el foco.
6. Aplicar filtros recalcula/filtra la cola y muestra `EmptyState` amigable con opción de limpiar filtros cuando no hay coincidencias.
7. Pasa auditoría `axe-core` (`expectNoA11yViolations`) sin violaciones.
